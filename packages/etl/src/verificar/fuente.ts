/**
 * npm run verificar:fuente [conjuntos...]: vuelve a bajar cada archivo oficial,
 * lo procesa con el mismo ETL en una carpeta aparte y compara el resultado con
 * lo publicado en apps/web/src/data. No cambia nada de lo publicado.
 *
 * Sin argumentos revisa todos. Termina con error si algo no calza o si una
 * fuente no se pudo descargar; si la fuente solo se actualizó después de
 * publicar, lo avisa sin error, porque basta con volver a correr el ETL.
 */
import { spawn } from 'node:child_process';
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { comparar, versionDe } from './comparar.js';
import { DATOS } from './index.js';

type Corrida = { conjunto: string; argumentos: string[]; archivos: string[]; principal: string };

const ETL = fileURLToPath(new URL('../etls/', import.meta.url));
const meses = async (sub: string) =>
  (await readdir(join(DATOS, sub))).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 7)).sort();

/** Qué ETL correr, con qué argumentos, para regenerar cada archivo publicado. */
async function corridas(): Promise<Corrida[]> {
  const leer = async (rel: string) => JSON.parse(await readFile(join(DATOS, rel), 'utf8'));
  const urgencias = await leer('urgencias/resumen.json');
  return [
    ...(await meses('compras')).map((m) => ({ conjunto: 'compras', argumentos: [m], archivos: [`compras/${m}.json`], principal: `compras/${m}.json` })),
    ...(await meses('presupuesto')).map((m) => ({ conjunto: 'presupuesto', argumentos: [m], archivos: [`presupuesto/${m}.json`], principal: `presupuesto/${m}.json` })),
    ...(await meses('licitaciones')).map((m) => ({ conjunto: 'licitaciones', argumentos: [m], archivos: [`licitaciones/${m}.json`, 'licitaciones/comunas.json'], principal: `licitaciones/${m}.json` })),
    { conjunto: 'incendios', argumentos: [], archivos: ['incendios/temporada.json'], principal: 'incendios/temporada.json' },
    { conjunto: 'urgencias', argumentos: [String(urgencias.hasta).slice(0, 4)], archivos: ['urgencias/resumen.json', 'urgencias/comunas.json'], principal: 'urgencias/resumen.json' },
    { conjunto: 'simce', argumentos: [], archivos: ['simce/2025.json', 'simce/comunas.json'], principal: 'simce/2025.json' },
    { conjunto: 'fondo-comun', argumentos: [], archivos: ['fondo-comun/2025.json'], principal: 'fondo-comun/2025.json' },
  ];
}

function correr(conjunto: string, argumentos: string[], salida: string): Promise<{ ok: boolean; log: string }> {
  return new Promise((ok) => {
    const p = spawn(process.execPath, ['--import', 'tsx', join(ETL, conjunto, 'index.ts'), ...argumentos], {
      env: { ...process.env, DATOS_SALIDA: salida },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let log = '';
    p.stdout.on('data', (d) => (log += d));
    p.stderr.on('data', (d) => (log += d));
    p.on('close', (codigo) => ok({ ok: codigo === 0, log }));
  });
}

const pedidos = process.argv.slice(2);
const salida = await mkdtemp(join(tmpdir(), 'verificar-fuente-'));
let fallas = 0;
let avisos = 0;
try {
  // Copia lo publicado, para que los ETL encuentren sus carpetas y lo que no regeneran.
  await cp(DATOS, salida, { recursive: true });
  for (const c of (await corridas()).filter((c) => pedidos.length === 0 || pedidos.includes(c.conjunto))) {
    const nombre = [c.conjunto, ...c.argumentos].join(' ');
    const r = await correr(c.conjunto, c.argumentos, salida);
    if (!r.ok) {
      fallas++;
      const lineas = r.log.split('\n').map((l) => l.trim()).filter(Boolean);
      const error =
        lineas.find((l) => /^\[cause\]|HTTP \d{3}/.test(l)) ??
        lineas.find((l) => /^\w*Error:/.test(l)) ??
        lineas.at(-1) ??
        'sin detalle';
      console.log(`✗ ${nombre}: no se pudo regenerar desde la fuente. ${error}`);
      continue;
    }
    const principalPublicado = JSON.parse(await readFile(join(DATOS, c.principal), 'utf8'));
    const principalFuente = JSON.parse(await readFile(join(salida, c.principal), 'utf8'));
    for (const archivo of c.archivos) {
      const publicado = JSON.parse(await readFile(join(DATOS, archivo), 'utf8'));
      const fuente = JSON.parse(await readFile(join(salida, archivo), 'utf8'));
      const res = comparar(publicado, fuente, versionDe(principalPublicado), versionDe(principalFuente));
      if (res.estado === 'calza') {
        console.log(`✓ ${archivo}: calza con la fuente (${res.versionPublicada ?? 'sin versión'}).`);
      } else if (res.estado === 'fuente-nueva') {
        avisos++;
        console.log(`! ${archivo}: la fuente se actualizó (${res.versionFuente}) después de lo publicado (${res.versionPublicada}). Vuelve a correr el ETL.`);
        res.detalle.slice(0, 3).forEach((d) => console.log(`  ${d}`));
      } else {
        fallas++;
        console.log(`✗ ${archivo}: no calza con la fuente, que sigue en la misma versión (${res.versionFuente ?? 'sin versión'}).`);
        res.detalle.forEach((d) => console.log(`  ${d}`));
      }
    }
  }
} finally {
  await rm(salida, { recursive: true, force: true });
}
console.log(`\n${fallas} cosas no calzan, ${avisos} fuentes se actualizaron después de publicar.`);
if (fallas > 0) process.exitCode = 1;
