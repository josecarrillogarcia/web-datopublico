/**
 * Descarga el catálogo del Laboratorio Ambiental de la Dirección General de Aguas (DGA): análisis de agua de río
 * en el Maipo y el Mapocho, con los metales del seguimiento de Los Bronces. Lo mide el Estado, con laboratorio acreditado.
 * Uso: npm run etl:agua-dga
 * Guarda apps/web/src/data/agua/laboratorio-dga.json. No publica nada: la página que lo use se decide aparte.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { fetchWithRetry } from '../../lib/http.js';
import { SITIO, combinar, leerCatalogo, type BaseLaboratorio, type CatalogoFuente } from './resumen.js';

const URL_CATALOGO = `${SITIO}api/datos/informes.json`;
const CARPETA = fileURLToPath(new URL('../../../../../apps/web/src/data/agua/', import.meta.url));
const DESTINO = `${CARPETA}laboratorio-dga.json`;

const catalogo = JSON.parse(await fetchWithRetry(URL_CATALOGO, { timeout: 120_000 })) as CatalogoFuente;
const nueva: BaseLaboratorio = {
  fuente: 'Dirección General de Aguas (DGA), Laboratorio Ambiental, informes de ensayo',
  sitio: SITIO,
  ...leerCatalogo(catalogo),
};

let anterior: BaseLaboratorio | null = null;
try {
  anterior = JSON.parse(await readFile(DESTINO, 'utf8')) as BaseLaboratorio;
} catch (error) {
  if ((error as { code?: string }).code !== 'ENOENT') throw error;
}

const { base, nuevos, retirados } = combinar(nueva, anterior);
await mkdir(CARPETA, { recursive: true });
await writeFile(DESTINO, JSON.stringify(base) + '\n');

const sinNumero = base.mediciones.filter((m) => m.valor === null).length;
console.log(`Catálogo generado ${base.generado}: ${base.informes.length} informes, ${base.estaciones.length} estaciones, ${base.mediciones.length} mediciones (${sinNumero} sin número).`);
if (nuevos.length) console.log(`  Informes nuevos: ${nuevos.join(', ')}`);
if (retirados.length) console.log(`  Ya no están en el catálogo de la DGA (se conservan): ${retirados.join(', ')}`);
