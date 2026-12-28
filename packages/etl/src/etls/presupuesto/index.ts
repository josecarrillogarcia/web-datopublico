/**
 * Descarga la ejecución presupuestaria de DIPRES y deja el resumen en la web.
 * Uso: npm run etl:presupuesto -- 2026-10
 */

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { leerLineas, resumirPresupuesto } from './resumen.js';

const SITIO = 'https://www.dipres.gob.cl/597';
/** Página "Ejecución Total" de cada año. DIPRES le da un número nuevo a cada una. */
const PAGINAS: Record<string, string> = { '2026': `${SITIO}/w3-multipropertyvalues-25910-37782.html` };
const PERIODOS = [
  'a Enero', 'a Febrero', 'Primer Trimestre', 'a Abril', 'a Mayo', 'Segundo Trimestre',
  'a Julio', 'a Agosto', 'Tercer Trimestre', 'a Octubre', 'a Noviembre', 'Cuarto Trimestre',
];
const DESTINO = fileURLToPath(new URL('../../../../../apps/web/src/data/presupuesto/', import.meta.url));

async function descargar(url: string): Promise<Response> {
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status} al descargar ${url}`);
  return respuesta;
}

function buscarXml(pagina: string, periodo: string, moneda: 'Pesos' | 'Dólares'): string {
  const titulo = pagina.indexOf(`${periodo} [${moneda}]`);
  const enlace = titulo === -1 ? null : /articles-\d+_doc_xml\.xml/.exec(pagina.slice(titulo));
  if (!enlace) throw new Error(`DIPRES no lista "${periodo} [${moneda}]".`);
  return `${SITIO}/${enlace[0]}`;
}

const periodo = process.argv[2] ?? '';
const partes = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodo);
if (!partes) throw new Error('Indica el último mes: npm run etl:presupuesto -- 2026-10');
const anio = Number(partes[1]);
const mes = Number(partes[2]);
const pagina = PAGINAS[partes[1]];
if (!pagina) throw new Error(`Falta la página de DIPRES para ${anio} en PAGINAS.`);

const indice = await (await descargar(pagina)).text();
const enPesos = await descargar(buscarXml(indice, PERIODOS[mes - 1], 'Pesos'));
const enDolares = await descargar(buscarXml(indice, PERIODOS[mes - 1], 'Dólares'));
const modificado = enPesos.headers.get('last-modified');
if (!modificado) throw new Error('DIPRES no informa cuándo actualizó el archivo.');

const resumen = resumirPresupuesto(
  leerLineas(await enPesos.text(), anio, mes),
  leerLineas(await enDolares.text(), anio, mes),
  { anio, mes, fuente: pagina, archivoActualizado: new Date(modificado).toISOString() }
);
await writeFile(`${DESTINO}${periodo}.json`, JSON.stringify(resumen, null, 1) + '\n');

const avance = (m: { aprobado: number; ejecutado: number }) => `${((m.ejecutado / m.aprobado) * 100).toFixed(1)}%`;
console.log(`${periodo}: $${(resumen.total.ejecutado / 1e12).toFixed(2)} billones, ${avance(resumen.total)} de la ley aprobada`);
console.log('Comparar con el informe mensual de DIPRES (avance sobre la ley aprobada):');
resumen.ministerios.forEach((m) => console.log(`  ${m.codigo} ${m.nombre}: ${avance(m)}`));
