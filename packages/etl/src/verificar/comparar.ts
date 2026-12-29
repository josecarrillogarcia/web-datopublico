/**
 * Compara un JSON publicado con el mismo JSON generado de nuevo desde la fuente.
 */
type Json = any;

export type Estado = 'calza' | 'fuente-nueva' | 'no-calza';
export type Comparacion = { estado: Estado; detalle: string[]; versionPublicada?: string; versionFuente?: string };

/** Campos que dicen de qué versión de la fuente salió cada archivo. */
export function versionDe(d: Json): string | undefined {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return undefined;
  if (d.archivoActualizado) return String(d.archivoActualizado);
  if (d.archivosActualizados?.ultimo) return String(d.archivosActualizados.ultimo);
  if (d.fecha && d.hora) return `${d.fecha} ${d.hora}`;
  if (d.versionBase) return String(d.versionBase);
  return undefined;
}

const CAMPOS_DE_VERSION = new Set(['archivoActualizado', 'archivosActualizados', 'fecha', 'hora', 'versionBase']);

/** Lista las rutas donde los dos JSON difieren, hasta `maximo`. */
export function diferencias(a: Json, b: Json, maximo = 8, ruta = '', out: string[] = []): string[] {
  if (out.length >= maximo) return out;
  if (typeof a === 'number' && typeof b === 'number') {
    // Los enteros (pesos, conteos) deben ser idénticos; los decimales, casi.
    const distintos = Number.isInteger(a) && Number.isInteger(b) ? a !== b : Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
    if (distintos) out.push(`${ruta || '(raíz)'}: publicado ${a}, fuente ${b}`);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) out.push(`${ruta}: publicado tiene ${a.length} elementos, fuente ${b.length}`);
    for (let i = 0; i < Math.min(a.length, b.length) && out.length < maximo; i++) diferencias(a[i], b[i], maximo, `${ruta}[${i}]`, out);
    return out;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (out.length >= maximo) break;
      if (!ruta && CAMPOS_DE_VERSION.has(k)) continue;
      const r = ruta ? `${ruta}.${k}` : k;
      if (!(k in a)) out.push(`${r}: está en la fuente y no en lo publicado`);
      else if (!(k in b)) out.push(`${r}: está publicado y ya no viene en la fuente`);
      else diferencias(a[k], b[k], maximo, r, out);
    }
    return out;
  }
  if (a !== b) out.push(`${ruta || '(raíz)'}: publicado ${JSON.stringify(a)}, fuente ${JSON.stringify(b)}`);
  return out;
}

/**
 * Si los números son iguales, calza. Si difieren y la fuente tiene una versión
 * más nueva, la fuente se actualizó después de publicar (aviso). Si difieren
 * con la misma versión, algo cambió en lo publicado o en el cálculo (falla).
 */
export function comparar(publicado: Json, fuente: Json, versionPublicada = versionDe(publicado), versionFuente = versionDe(fuente)): Comparacion {
  const detalle = diferencias(publicado, fuente);
  if (detalle.length === 0) return { estado: 'calza', detalle, versionPublicada, versionFuente };
  const masNueva = versionPublicada && versionFuente && versionFuente > versionPublicada;
  return { estado: masNueva ? 'fuente-nueva' : 'no-calza', detalle, versionPublicada, versionFuente };
}
