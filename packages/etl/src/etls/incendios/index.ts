/**
 * Descarga el informe diario de incendios forestales de Conaf.
 * Uso: npm run etl:incendios
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resumirIncendios } from './resumen.js';

const INFORME = 'https://www.conaf.cl/mapas-incendios-forestales/ocurrencia-nacional.htm';
const DESTINO = fileURLToPath(new URL('../../../../../apps/web/src/data/incendios/temporada.json', import.meta.url));

const respuesta = await fetch(INFORME);
if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status} al descargar ${INFORME}`);
const resumen = resumirIncendios(await respuesta.text(), INFORME);
await writeFile(DESTINO, JSON.stringify(resumen, null, 2) + '\n');
console.log(`${resumen.fecha} ${resumen.hora}: ${resumen.total.incendios.actual} incendios, ${resumen.total.hectareas.actual} hectáreas`);
