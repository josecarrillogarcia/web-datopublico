/**
 * Descarga doce meses de licitaciones de ChileCompra y deja el resumen en la web.
 * Uso: npm run etl:licitaciones -- 2026-08   (último mes; toma también los once anteriores)
 *
 * Conviene dejar pasar unos cuatro meses: antes, muchas licitaciones siguen sin
 * resultado. No usa claves ni base de datos. Necesita el comando `unzip`.
 */

import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { LectorLicitaciones, porMunicipalidad, resumirLicitaciones, type Licitacion } from './resumen.js';

const BASE = 'https://transparenciachc.blob.core.windows.net/lic-da';
const FUENTE = 'https://datos-abiertos.chilecompra.cl/descargas';
const DESTINO = fileURLToPath(new URL('../../../../../apps/web/src/data/licitaciones/', import.meta.url));

async function leerMes(mes: string) {
  const [anio, numero] = mes.split('-');
  const url = `${BASE}/${anio}-${Number(numero)}.zip`; // La fuente nombra los meses sin cero inicial.
  const carpeta = await mkdtemp(join(tmpdir(), 'licitaciones-'));
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok || !respuesta.body) throw new Error(`HTTP ${respuesta.status} al descargar ${url}`);
    const modificado = respuesta.headers.get('last-modified');
    if (!modificado) throw new Error(`La fuente no informa cuándo se actualizó ${url}`);
    const ruta = join(carpeta, 'mes.zip');
    await pipeline(Readable.fromWeb(respuesta.body as never), createWriteStream(ruta));

    const lector = new LectorLicitaciones();
    const decodificador = new TextDecoder('windows-1252');
    const unzip = spawn('unzip', ['-p', ruta], { stdio: ['ignore', 'pipe', 'inherit'] });
    const salida = new Promise<number | null>((ok, error) => {
      unzip.on('close', ok);
      unzip.on('error', error);
    });
    for await (const parte of unzip.stdout) lector.escribir(decodificador.decode(parte as Buffer, { stream: true }));
    const codigo = await salida;
    if (codigo !== 0) throw new Error(`unzip terminó con código ${codigo}: archivo dañado o incompleto.`);
    return { ...lector.terminar(), actualizado: new Date(modificado).toISOString() };
  } finally {
    await rm(carpeta, { recursive: true, force: true });
  }
}

const ultimo = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(process.argv[2] ?? '');
if (!ultimo) throw new Error('Indica el último mes: npm run etl:licitaciones -- 2026-08');
const meses = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(Number(ultimo[1]), Number(ultimo[2]) - 12 + i, 1)).toISOString().slice(0, 7)
);

const licitaciones = new Map<string, Licitacion>();
const fechas: string[] = [];
let descartadasPorDano = 0;
for (const mes of meses) {
  const archivo = await leerMes(mes);
  for (const l of archivo.licitaciones) {
    if (licitaciones.has(l.codigo)) throw new Error(`${l.codigo} aparece en dos meses.`);
    licitaciones.set(l.codigo, l);
  }
  fechas.push(archivo.actualizado);
  descartadasPorDano += archivo.descartadas;
  console.log(`${mes}: ${archivo.licitaciones.length} licitaciones, ${archivo.descartadas} descartadas por filas dañadas`);
}
fechas.sort();

const resumen = resumirLicitaciones([...licitaciones.values()], {
  desde: meses[0],
  hasta: meses[11],
  fuente: FUENTE,
  archivosActualizados: { primero: fechas[0], ultimo: fechas[11] },
  descartadasPorDano,
});
await writeFile(`${DESTINO}${meses[11]}.json`, JSON.stringify(resumen, null, 1) + '\n');
await writeFile(`${DESTINO}comunas.json`, JSON.stringify(porMunicipalidad([...licitaciones.values()])) + '\n');
console.log(`${resumen.adjudicadas} adjudicadas, ${resumen.unOferente} con un solo oferente (${((resumen.unOferente / resumen.adjudicadas) * 100).toFixed(1)}%)`);
