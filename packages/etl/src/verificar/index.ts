/**
 * npm run verificar: revisa todos los JSON publicados y lista lo que no calza.
 * Termina con error si encuentra algo, para que GitHub lo marque antes de unir.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  type Hallazgo, Revision, codigosComunas, verificarCompras, verificarCorrecciones, verificarFondoComun, verificarIncendios,
  verificarLicitaciones, verificarPresupuesto, verificarSimce, verificarUrgencias,
} from './reglas.js';

export const DATOS = fileURLToPath(new URL('../../../../apps/web/src/data', import.meta.url));

async function archivos(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await archivos(p)));
    else if (e.name.endsWith('.json')) out.push(p);
  }
  return out.sort();
}

export async function verificarTodo(dir = DATOS, hoy = new Date()): Promise<{ revisados: string[]; hallazgos: Hallazgo[] }> {
  const comunas = new Set<number>(JSON.parse(await readFile(join(dir, 'comunas.json'), 'utf8')).map((c: { codigo: number }) => c.codigo));
  const revisados: string[] = [];
  const hallazgos: Hallazgo[] = [];
  for (const p of await archivos(dir)) {
    const rel = relative(dir, p).replaceAll('\\', '/');
    const r = new Revision(rel);
    let d: any;
    try {
      d = JSON.parse(await readFile(p, 'utf8'));
    } catch (e) {
      r.falla('json', `no se puede leer: ${(e as Error).message}`);
      hallazgos.push(...r.hallazgos);
      continue;
    }
    const [conjunto, nombre] = rel.includes('/') ? rel.split('/') : ['', rel];
    if (rel === 'correcciones.json') verificarCorrecciones(r, d, hoy);
    else if (rel === 'comunas.json') {
      if (d.length !== 346) r.falla('comunas', `hay ${d.length} comunas, no 346`);
    } else if (conjunto === 'compras') verificarCompras(r, d, hoy);
    else if (conjunto === 'presupuesto') verificarPresupuesto(r, d, hoy);
    else if (conjunto === 'incendios') verificarIncendios(r, rel, d, hoy);
    else if (conjunto === 'urgencias' && nombre === 'resumen.json') verificarUrgencias(r, d, hoy);
    else if (conjunto === 'licitaciones' && nombre !== 'comunas.json') verificarLicitaciones(r, d);
    else if (conjunto === 'simce' && nombre !== 'comunas.json') verificarSimce(r, d);
    else if (conjunto === 'fondo-comun') verificarFondoComun(r, d, comunas);
    else if (nombre === 'comunas.json' && conjunto === 'simce') for (const v of Object.values<Record<string, unknown>>(d)) codigosComunas(r, v, comunas);
    else if (nombre === 'comunas.json') codigosComunas(r, d, comunas);
    else r.falla('sin reglas', 'este archivo no tiene reglas de verificación; agrégalas en verificar/reglas.ts');
    revisados.push(rel);
    hallazgos.push(...r.hallazgos);
  }
  return { revisados, hallazgos };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { revisados, hallazgos } = await verificarTodo();
  console.log(`Revisé ${revisados.length} archivos de datos.`);
  if (hallazgos.length === 0) {
    console.log('Todo calza.');
  } else {
    console.log(`${hallazgos.length} cosas no calzan:`);
    for (const h of hallazgos) console.log(`- ${h.archivo} · ${h.regla}: ${h.detalle}`);
    process.exitCode = 1;
  }
}
