/** Resume los resultados Simce por grado, grupo socioeconómico y comuna. Nunca publica establecimientos. */

export type Fila = Record<string, string>;
export const GRADOS = { '4b': '4° básico', '8b': '8° básico', '2m': 'II medio' } as const;
export type Grado = keyof typeof GRADOS;
export const PRUEBAS = { lect: 'Lectura', mate: 'Matemática' } as const;
export type Prueba = keyof typeof PRUEBAS;
const GRUPOS = ['Bajo', 'Medio bajo', 'Medio', 'Medio alto', 'Alto'];

/** Porcentaje de estudiantes en cada nivel de aprendizaje. */
export interface Niveles { insuficiente: number; elemental: number; adecuado: number }
export interface Resultado {
  grado: string;
  prueba: string;
  promedio: number;
  estudiantes: number;
  niveles: Niveles;
  porGrupo: ({ grupo: string } & Niveles)[];
  /** Promedios de años anteriores con la misma prueba. */
  historia: { anio: number; promedio: number }[];
}

const decimal = (n: number) => Math.round(n * 10) / 10;
const numero = (texto: string | undefined) =>
  texto === undefined || texto.trim() === '' ? null : Number(texto.replace(',', '.'));

export function leerCsv(texto: string): Fila[] {
  const [encabezado, ...lineas] = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l !== '');
  const columnas = encabezado.split(';');
  return lineas.map((linea) => {
    const valores = linea.split(';');
    if (valores.length !== columnas.length) throw new Error(`Fila con ${valores.length} columnas; se esperaban ${columnas.length}.`);
    return Object.fromEntries(columnas.map((c, i) => [c, valores[i]]));
  });
}

/** Promedio por estudiante: cada establecimiento pesa según cuántos rindieron. */
function ponderado(filas: Fila[], columna: string, alumnos: string): { valor: number; estudiantes: number } {
  let suma = 0;
  let estudiantes = 0;
  for (const fila of filas) {
    const valor = numero(fila[columna]);
    const n = numero(fila[alumnos]);
    if (valor === null || !n) continue;
    suma += valor * n;
    estudiantes += n;
  }
  if (estudiantes === 0) throw new Error(`Sin datos en ${columna}.`);
  return { valor: suma / estudiantes, estudiantes };
}

function niveles(filas: Fila[], prueba: Prueba, grado: Grado): Niveles {
  const nivel = (sigla: string) =>
    decimal(ponderado(filas, `palu_eda_${sigla}_${prueba}${grado}_rbd`, `nalu_${prueba}${grado}_rbd`).valor);
  const n = { insuficiente: nivel('ins'), elemental: nivel('ele'), adecuado: nivel('ade') };
  const total = n.insuficiente + n.elemental + n.adecuado;
  if (Math.abs(total - 100) > 0.5) throw new Error(`Los niveles de ${prueba} ${grado} suman ${total}.`);
  return n;
}

export function resumirGrado(filas: Fila[], grado: Grado, prueba: Prueba, anteriores: Record<number, Fila[]>): Resultado {
  const promedio = (f: Fila[]) => ponderado(f, `prom_${prueba}${grado}_rbd`, `nalu_${prueba}${grado}_rbd`);
  const actual = promedio(filas);
  return {
    grado: GRADOS[grado],
    prueba: PRUEBAS[prueba],
    promedio: Math.round(actual.valor),
    estudiantes: actual.estudiantes,
    niveles: niveles(filas, prueba, grado),
    porGrupo: GRUPOS.map((grupo, i) => ({
      grupo,
      ...niveles(filas.filter((f) => f.cod_grupo === String(i + 1)), prueba, grado),
    })),
    historia: Object.entries(anteriores).map(([anio, f]) => ({ anio: Number(anio), promedio: Math.round(promedio(f).valor) })),
  };
}

/** [insuficiente, elemental, adecuado] por código de comuna. Omite las que la Agencia no informa. */
export function porComuna(filas: Fila[], grado: Grado, prueba: Prueba): Record<number, [number, number, number]> {
  const salida: Record<number, [number, number, number]> = {};
  for (const fila of filas) {
    const valores = ['ins', 'ele', 'ade'].map((s) => numero(fila[`palu_eda_${s}_${prueba}${grado}_com`]));
    if (valores.some((v) => v === null)) continue;
    salida[Number(fila.cod_com)] = valores as [number, number, number];
  }
  return salida;
}
