/**
 * Descarga los resultados Simce 2025 y los promedios de años anteriores.
 * Uso: npm run etl:simce        Necesita el comando `bsdtar` (paquete libarchive-tools).
 */
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { descargar, ejecutar } from '../../lib/comandos.js';
import { GRADOS, PRUEBAS, leerCsv, porComuna, resumirGrado, type Fila, type Grado, type Prueba } from './resumen.js';

const SITIO = 'https://informacionestadistica.agenciaeducacion.cl';
/** Identificadores de "Simce AAAA - Todos los grados" en el sitio de la Agencia. */
const ARCHIVOS: Record<number, string> = {
  2023: 'be3f54a6-c5cb-4dc6-ba1d-4b142d3a817d;1.0',
  2024: '077d27a6-56de-4df1-b296-71234b080271;1.0',
  2025: '1ba2ac5c-17ff-40d7-8b9a-7c90bcef3cdf;1.0',
};
const ANIO = 2025;
const DESTINO = fileURLToPath(new URL('../../../../../apps/web/src/data/simce/', import.meta.url));

async function abrir(anio: number, carpeta: string): Promise<(grado: Grado, tabla: 'rbd' | 'comuna') => Promise<Fila[] | null>> {
  const ruta = join(carpeta, `${anio}.rar`);
  await descargar(`${SITIO}/rest/archivo/obtener?uuid=${encodeURIComponent(ARCHIVOS[anio])}`, ruta);
  const base = join(carpeta, String(anio));
  const abrirRar = async (rar: string, destino: string) => {
    await mkdir(destino);
    await ejecutar('bsdtar', ['-xf', rar, '-C', destino]);
  };
  await abrirRar(ruta, base);
  const listar = async () => (await readdir(base, { recursive: true })).map((r) => join(base, r));
  for (const interior of (await listar()).filter((r) => r.endsWith('.rar'))) {
    await abrirRar(interior, `${interior}-abierto`);
  }
  const rutas = await listar();
  return async (grado, tabla) => {
    const csv = rutas.find((r) => new RegExp(`simce${grado}${anio}_${tabla}_[^/]*\\.csv$`).test(r));
    return csv ? leerCsv(new TextDecoder('windows-1252').decode(await readFile(csv))) : null;
  };
}

const carpeta = await mkdtemp(join(tmpdir(), 'simce-'));
try {
  const anios = await Promise.all(Object.keys(ARCHIVOS).map(async (a) => [Number(a), await abrir(Number(a), carpeta)] as const));
  const actual = anios.find(([a]) => a === ANIO)![1];
  const resultados = [];
  const comunas: Record<string, ReturnType<typeof porComuna>> = {};
  let version = '';
  for (const grado of Object.keys(GRADOS) as Grado[]) {
    const filas = await actual(grado, 'rbd');
    const filasComuna = await actual(grado, 'comuna');
    if (!filas || !filasComuna) throw new Error(`Falta ${GRADOS[grado]} en el archivo de ${ANIO}.`);
    version = [version, filas[0].fecha_bbdd].sort().at(-1)!;
    const anteriores: Record<number, Fila[]> = {};
    for (const [anio, tabla] of anios) {
      const previas = anio === ANIO ? null : await tabla(grado, 'rbd');
      if (previas) anteriores[anio] = previas;
    }
    for (const prueba of Object.keys(PRUEBAS) as Prueba[]) {
      resultados.push(resumirGrado(filas, grado, prueba, anteriores));
      comunas[`${prueba}${grado}`] = porComuna(filasComuna, grado, prueba);
    }
  }
  const resumen = {
    anio: ANIO,
    fuente: `${SITIO}/#/bases`,
    versionBase: version.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'),
    resultados,
  };
  await writeFile(`${DESTINO}${ANIO}.json`, JSON.stringify(resumen, null, 1) + '\n');
  await writeFile(`${DESTINO}comunas.json`, JSON.stringify(comunas) + '\n');
  resultados.forEach((r) => console.log(r.grado, r.prueba, r.promedio, r.niveles, r.historia));
} finally {
  await rm(carpeta, { recursive: true, force: true });
}
