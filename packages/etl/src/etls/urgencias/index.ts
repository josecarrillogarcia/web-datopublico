/**
 * Descarga las atenciones de urgencia de este año y del anterior y resume la última semana completa.
 * Uso: npm run etl:urgencias -- 2026        Necesita el comando `unzip`.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { descargar, leerZip } from '../../lib/comandos.js';
import { LectorUrgencias } from './resumen.js';

const BASE = 'https://repositoriodeis.minsal.cl/SistemaAtencionesUrgencia/AtencionesUrgencia';
const DESTINO = fileURLToPath(new URL('../../../../../apps/web/src/data/urgencias/', import.meta.url));

const anio = Number(process.argv[2]);
if (!Number.isInteger(anio) || anio < 2024) throw new Error('Indica el año: npm run etl:urgencias -- 2026');

const carpeta = await mkdtemp(join(tmpdir(), 'urgencias-'));
try {
  const lector = new LectorUrgencias();
  let actualizado: string | null = null;
  for (const a of [anio - 1, anio]) {
    const ruta = join(carpeta, `${a}.zip`);
    actualizado = await descargar(`${BASE}${a}.zip`, ruta);
    await leerZip(ruta, 'windows-1252', (texto) => lector.escribir(texto));
    lector.terminar();
  }
  if (!actualizado) throw new Error('El DEIS no informa cuándo actualizó el archivo.');
  const { resumen, comunas } = lector.resumir({ fuente: 'https://deis.minsal.cl/#datosabiertos', archivoActualizado: actualizado });
  await writeFile(`${DESTINO}resumen.json`, JSON.stringify(resumen, null, 1) + '\n');
  await writeFile(`${DESTINO}comunas.json`, JSON.stringify(comunas) + '\n');
  console.log(`${resumen.desde} a ${resumen.hasta}, ${resumen.establecimientos} establecimientos, ${Object.keys(comunas).length} comunas`);
  resumen.causas.forEach((c) => console.log(`  ${c.nombre}: ${c.atenciones} (${c.anterior})`));
} finally {
  await rm(carpeta, { recursive: true, force: true });
}
