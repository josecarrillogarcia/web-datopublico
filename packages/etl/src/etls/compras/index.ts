/**
 * Compras públicas: descarga los archivos mensuales de órdenes de compra de
 * Datos Abiertos de ChileCompra y guarda un resumen por mes para la web.
 *
 *   npm run etl:compras -- 2026-11 2026-12          guarda un JSON por mes en la web
 *   npm run etl:compras -- --panel 2026-11 2026-12  deja borradores en /admin/compras
 *
 * Con --panel necesita SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY. Sin meses, usa
 * el actual y el anterior, en hora de Chile. Necesita el comando `unzip`.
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
import { calcularResumen } from '@datopublico/compras';
import { guardarBorrador } from './panel.js';
import { LectorOrdenes, prepararMes } from './resumen.js';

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
    const { base, revision } = prepararMes(mes, [...ordenes.values()], {
      fuente: url,
      archivoActualizado: new Date(modificado).toISOString(),
    });
    if (alPanel) {
      await guardarBorrador(base, revision);
    } else {
      await writeFile(join(DESTINO, `${mes}.json`), JSON.stringify(calcularResumen(base, revision), null, 1) + '\n');
    }

    const total = calcularResumen(base, revision).grupos.todos;
    const pendientes = revision.filter((o) => o.decision === 'pendiente');
    console.log(`\n${mes}: ${total.ordenes} órdenes, $${(total.monto / 1e6).toFixed(0)} millones, hasta ${base.hasta}. ${pendientes.length} órdenes por revisar.`);
    if (!alPanel) {
      for (const o of pendientes) {
        console.log(`  ${o.codigo} ${o.moneda} ${o.montoOriginal} = $${(o.monto / 1e6).toFixed(0)} MM | ${o.organismo} | ${o.nombre.slice(0, 90)}`);
      }
    }
  } finally {
    await rm(carpeta, { recursive: true, force: true });
  }
}

function mesesRecientes(): string[] {
  const [anio, mes] = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' }).split('-').map(Number);
  const anterior = mes === 1 ? [anio - 1, 12] : [anio, mes - 1];
  return [anterior, [anio, mes]].map(([a, m]) => `${a}-${String(m).padStart(2, '0')}`);
}

const argumentos = process.argv.slice(2);
const alPanel = argumentos.includes('--panel');
const pedidos = argumentos.filter((a) => a !== '--panel');
for (const mes of pedidos.length > 0 ? pedidos : mesesRecientes()) await procesar(mes);
