/**
 * Compras públicas: descarga los archivos mensuales de órdenes de compra de
 * Datos Abiertos de ChileCompra y guarda un resumen por mes para la web.
 *
 *   npm run etl:compras -- 2026-11 2026-12
 *
 * No usa claves ni base de datos. Necesita el comando `unzip`.
 */

import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { LectorCsv } from '../../lib/csv.js';
import { LectorOrdenes, esCongreso, resumirMes } from './resumen.js';
import { EXCLUIDAS_POR_REVISION } from './revision.js';

const BASE = 'https://transparenciachc.blob.core.windows.net/oc-da';
const DESTINO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../apps/web/src/data/compras');

async function leerZip(ruta: string): Promise<LectorOrdenes> {
  const ordenes = new LectorOrdenes();
  const csv = new LectorCsv((fila) => ordenes.leer(fila));
  const decodificador = new TextDecoder('windows-1252');
  const unzip = spawn('unzip', ['-p', ruta], { stdio: ['ignore', 'pipe', 'inherit'] });
  const salida = new Promise<number | null>((ok, error) => {
    unzip.on('close', ok);
    unzip.on('error', error);
  });
  for await (const parte of unzip.stdout) csv.escribir(decodificador.decode(parte as Buffer, { stream: true }));
  const codigo = await salida;
  if (codigo !== 0) throw new Error(`unzip terminó con código ${codigo}: archivo dañado o incompleto.`);
  csv.terminar();
  return ordenes;
}

async function procesar(mes: string): Promise<void> {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error(`Mes inválido: ${mes}. Usa AAAA-MM.`);
  const [anio, numero] = mes.split('-');
  const url = `${BASE}/${anio}-${Number(numero)}.zip`; // La fuente nombra los meses sin cero inicial.
  const carpeta = await mkdtemp(join(tmpdir(), 'compras-'));
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok || !respuesta.body) throw new Error(`HTTP ${respuesta.status} al descargar ${url}`);
    const modificado = respuesta.headers.get('last-modified');
    if (!modificado) throw new Error(`La fuente no informa cuándo se actualizó ${url}`);
    const ruta = join(carpeta, 'mes.zip');
    await pipeline(Readable.fromWeb(respuesta.body as never), createWriteStream(ruta));

    const { ordenes } = await leerZip(ruta);
    const lista = [...ordenes.values()];
    const resumen = resumirMes(mes, lista, {
      fuente: url,
      archivoActualizado: new Date(modificado).toISOString(),
    });
    await writeFile(join(DESTINO, `${mes}.json`), JSON.stringify(resumen, null, 1) + '\n');

    console.log(`\n${mes}: ${resumen.grupos.todos.ordenes} órdenes, $${(resumen.grupos.todos.monto / 1e6).toFixed(0)} millones, hasta ${resumen.hasta}`);
    console.log('Revisar órdenes grandes en otra moneda:');
    lista
      .filter((o) => o.moneda !== 'CLP' && o.montoClp > 1e9 && !EXCLUIDAS_POR_REVISION[o.codigo] && !esCongreso(o.organismo))
      .sort((a, b) => b.montoClp - a.montoClp)
      .forEach((o) => console.log(`  ${o.codigo} ${o.moneda} ${o.montoOriginal} = $${(o.montoClp / 1e6).toFixed(0)} MM | ${o.organismo} | ${o.nombre.slice(0, 90)}`));
  } finally {
    await rm(carpeta, { recursive: true, force: true });
  }
}

const meses = process.argv.slice(2);
if (meses.length === 0) throw new Error('Indica al menos un mes: npm run etl:compras -- 2026-11');
for (const mes of meses) await procesar(mes);
