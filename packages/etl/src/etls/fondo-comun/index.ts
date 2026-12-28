/**
 * Descarga el Fondo Común Municipal repartido a cada comuna.
 * Uso: npm run etl:fondo-comun        Necesita el comando `unzip`.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { descargar, ejecutar } from '../../lib/comandos.js';
import { leerHoja, leerTextos, resumirFondo } from './resumen.js';

const ANIO = 2025;
const PLANILLA = 'https://web.tesoreria.cl/wp-content/uploads/2026/03/Datos_IFC_Cierre_2025.xlsx';
const HOJA = 'FCM comunas';
const DESTINO = fileURLToPath(new URL('../../../../../apps/web/src/data/fondo-comun/', import.meta.url));

const carpeta = await mkdtemp(join(tmpdir(), 'fondo-comun-'));
try {
  const ruta = join(carpeta, 'planilla.xlsx');
  await descargar(PLANILLA, ruta);
  const leer = async (parte: string) => (await ejecutar('unzip', ['-p', ruta, `xl/${parte}`], { maxBuffer: 2 ** 26 })).stdout;
  // El sitio no informa la fecha del archivo; la planilla guarda la de su última edición.
  const editada = /<dcterms:modified[^>]*>([^<]+)</.exec((await ejecutar('unzip', ['-p', ruta, 'docProps/core.xml'])).stdout)?.[1];
  if (!editada) throw new Error('La planilla no trae su fecha de edición.');
  const id = new RegExp(`<sheet name="${HOJA}"[^>]*r:id="(\\w+)"`).exec(await leer('workbook.xml'))?.[1];
  const relacion = (await leer('_rels/workbook.xml.rels')).match(/<Relationship [^>]*>/g)?.find((r) => r.includes(`Id="${id}"`));
  const hoja = relacion && /Target="([^"]+)"/.exec(relacion)?.[1];
  if (!hoja) throw new Error(`La planilla no trae la hoja "${HOJA}".`);
  const celdas = leerHoja(await leer(hoja), leerTextos(await leer('sharedStrings.xml')));
  const fondo = resumirFondo(celdas, { anio: ANIO, fuente: PLANILLA, archivoActualizado: editada });
  await writeFile(`${DESTINO}${ANIO}.json`, JSON.stringify(fondo) + '\n');
  console.log(`${Object.keys(fondo.comunas).length} comunas, $${(fondo.total.actual / 1e6).toFixed(0)} millones`);
} finally {
  await rm(carpeta, { recursive: true, force: true });
}
