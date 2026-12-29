import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Carpeta donde los ETL escriben los JSON de la web. Por defecto es
 * apps/web/src/data; con DATOS_SALIDA escriben en otra carpeta, que es como el
 * verificador vuelve a generar los datos desde la fuente sin tocar lo publicado.
 * Conserva la barra final de `ruta`, porque varios ETL concatenan el nombre.
 */
export function datos(ruta: string): string {
  const base = process.env.DATOS_SALIDA || fileURLToPath(new URL('../../../../apps/web/src/data/', import.meta.url));
  const final = join(base, ruta);
  return ruta.endsWith('/') && !final.endsWith('/') ? `${final}/` : final;
}
