/** Temporada de incendios forestales por región, desde el informe diario de Conaf. */

/** Temporada actual, temporada anterior a la misma fecha y promedio de cinco temporadas a la misma fecha. */
export interface Comparado { actual: number; anterior: number; promedio: number }
export interface FilaIncendios { nombre: string; incendios: Comparado; hectareas: Comparado }
export interface ResumenIncendios {
  fuente: string;
  temporada: string;
  temporadaAnterior: string;
  /** Fecha y hora de Chile que informa Conaf: "2026-12-28" y "21:15". */
  fecha: string;
  hora: string;
  total: FilaIncendios;
  regiones: FilaIncendios[];
}

const limpio = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

/** "(+240%) 5" → 5. Conaf usa punto decimal; una celda vacía es cero. */
function numero(celda: string): number {
  const texto = celda.replace(/\([^)]*\)/g, '').trim();
  if (texto === '') return 0;
  if (!/^\d+(\.\d+)?$/.test(texto)) throw new Error(`Número inesperado: "${celda}"`);
  return Number(texto);
}

export function resumirIncendios(html: string, fuente: string): ResumenIncendios {
  const momento = /Fecha:\s*(\d\d)-(\d\d)-(\d{4})\s*Hora\s*(\d\d:\d\d)/.exec(limpio(html));
  const temporada = /Incendios Forestales\s*(\d{4})-(\d{4})/.exec(limpio(html));
  const inicio = html.indexOf('RESUMEN ACUMULADO');
  if (!momento || !temporada || inicio < 0) throw new Error('El informe de Conaf cambió de formato.');

  // Después de esta tabla viene otra, por provincia.
  const filas = [...html.slice(inicio, html.indexOf('</table>', inicio)).matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)]
    .map(([, fila]) => [...fila.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((c) => limpio(c[1])))
    .filter((c) => c.length === 8 && c[0] !== '' && !c[0].includes('actual'))
    .map((c): FilaIncendios => ({
      nombre: c[0],
      incendios: { actual: numero(c[1]), anterior: numero(c[2]), promedio: numero(c[3]) },
      hectareas: { actual: numero(c[5]), anterior: numero(c[6]), promedio: numero(c[7]) },
    }));
  const total = filas.find((f) => f.nombre === 'Total');
  const regiones = filas.filter((f) => f !== total);
  if (!total || new Set(regiones.map((r) => r.nombre)).size !== 16 || regiones.length !== 16) {
    throw new Error(`Se esperaban 16 regiones y un total; llegaron ${regiones.length} regiones.`);
  }
  for (const medida of ['incendios', 'hectareas'] as const) {
    for (const periodo of ['actual', 'anterior', 'promedio'] as const) {
      const suma = regiones.reduce((s, r) => s + r[medida][periodo], 0);
      if (Math.abs(suma - total[medida][periodo]) > 1) {
        throw new Error(`Las regiones suman ${suma} en ${medida} (${periodo}) y el total dice ${total[medida][periodo]}.`);
      }
    }
  }
  const [, desde, hasta] = temporada;
  return {
    fuente,
    temporada: `${desde}-${hasta}`,
    temporadaAnterior: `${Number(desde) - 1}-${Number(hasta) - 1}`,
    fecha: `${momento[3]}-${momento[2]}-${momento[1]}`,
    hora: momento[4],
    total,
    regiones,
  };
}
