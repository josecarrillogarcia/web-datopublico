/** Cuenta cuántas empresas compiten en cada licitación pública de ChileCompra. */

import { buscarComuna } from '../../lib/comunas.js';
import { LectorCsv } from '../../lib/csv.js';
import { esCongreso, nombreSector } from '../compras/resumen.js';

export interface Licitacion {
  codigo: string;
  estado: string;
  tipo: string;
  sector: string;
  organismo: string;
  rubros: Set<string>;
  /** RUT distintos que presentaron una oferta, aunque después se rechazara. */
  oferentes: Set<string>;
}

export interface Grupo {
  nombre: string;
  adjudicadas: number;
  unOferente: number;
}

export interface ResumenLicitaciones {
  desde: string;
  hasta: string;
  fuente: string;
  /** Fecha del archivo mensual que lleva más tiempo sin actualizarse y del más reciente. */
  archivosActualizados: { primero: string; ultimo: string };
  /** Licitaciones públicas con al menos una oferta: el archivo no trae las que no recibieron ninguna. */
  conOferta: number;
  adjudicadas: number;
  /** Recibieron ofertas, pero ninguna se aceptó. */
  desiertas: number;
  /** Cerradas a ofertas y todavía sin resultado. */
  sinResultado: number;
  /** Revocadas y suspendidas. */
  detenidas: number;
  unOferente: number;
  descartadasPorDano: number;
  porOferentes: { nombre: string; licitaciones: number }[];
  porTamano: Grupo[];
  porSector: Grupo[];
  porRubro: Grupo[];
}

const COLUMNAS = [
  'Link', 'CodigoExterno', 'Tipo de Adquisicion', 'Estado', 'NombreOrganismo', 'sector', 'RutProveedor', 'Rubro1',
] as const;
type Columna = (typeof COLUMNAS)[number];

/** Cada registro empieza con su número y el enlace a la ficha; un campo puede traer saltos de línea. */
const INICIO_REGISTRO = /\r?\n(?=\d+;"http:\/\/www\.mercadopublico\.cl\/)/;
const MINIMO_POR_RUBRO = 500;

function separar(registro: string): string[] | null {
  const filas: string[][] = [];
  const csv = new LectorCsv((fila) => filas.push(fila));
  try {
    csv.escribir(registro);
    csv.terminar();
  } catch {
    return null;
  }
  return filas.length === 1 ? filas[0] : null;
}

/**
 * Junta las filas de cada licitación. Algunos archivos traen registros dañados
 * en el origen (marzo de 2026), así que cada registro se lee por separado y una
 * licitación con alguna fila dañada se descarta completa: le faltarían oferentes.
 */
export class LectorLicitaciones {
  private readonly todas = new Map<string, Licitacion>();
  private readonly danadas = new Set<string>();
  private indice: Record<Columna, number> | null = null;
  private ancho = 0;
  private pendiente = '';

  escribir(texto: string): void {
    this.pendiente += texto;
    const registros = this.pendiente.split(INICIO_REGISTRO);
    this.pendiente = registros.pop()!;
    registros.forEach((r) => this.leer(r));
  }

  terminar(): { licitaciones: Licitacion[]; descartadas: number } {
    this.pendiente.split(INICIO_REGISTRO).forEach((r) => this.leer(r));
    this.pendiente = '';
    const licitaciones = [...this.todas.values()].filter((l) => !this.danadas.has(l.codigo));
    const descartadas = this.todas.size - licitaciones.length;
    if (descartadas > this.todas.size * 0.05) {
      throw new Error(`${descartadas} de ${this.todas.size} licitaciones tienen filas dañadas: revisar el archivo.`);
    }
    return { licitaciones, descartadas };
  }

  private leer(registro: string): void {
    const fila = separar(registro);
    if (!this.indice) {
      if (!fila) throw new Error('No se pudo leer el encabezado del archivo de ChileCompra.');
      const indice = {} as Record<Columna, number>;
      for (const columna of COLUMNAS) {
        indice[columna] = fila.indexOf(columna);
        if (indice[columna] === -1) throw new Error(`Falta la columna ${columna} en el archivo de ChileCompra.`);
      }
      this.indice = indice;
      this.ancho = fila.length;
      return;
    }
    const ix = this.indice;
    const enlace = /idLicitacion=([^"]*)"/.exec(registro)?.[1] ?? '';
    if (!fila || fila.length !== this.ancho || fila[ix.CodigoExterno] !== enlace) {
      this.danadas.add(enlace);
      return;
    }

    const v = (columna: Columna) => fila[ix[columna]].replace(/\s+/g, ' ').trim();
    const codigo = v('CodigoExterno');
    let licitacion = this.todas.get(codigo);
    if (!licitacion) {
      licitacion = {
        codigo,
        estado: v('Estado'),
        tipo: v('Tipo de Adquisicion'),
        sector: nombreSector(v('sector')),
        organismo: v('NombreOrganismo'),
        rubros: new Set(),
        oferentes: new Set(),
      };
      this.todas.set(codigo, licitacion);
    }
    const rubro = v('Rubro1');
    if (rubro !== '' && rubro !== 'NA') licitacion.rubros.add(rubro);
    const rut = v('RutProveedor');
    if (rut !== '' && rut !== 'NA') licitacion.oferentes.add(rut);
  }
}

const TAMANOS: Record<string, string> = {
  L1: 'Menos de 100 UTM',
  LE: 'De 100 a 1.000 UTM',
  LP: 'De 1.000 a 5.000 UTM',
  LQ: 'De 1.000 a 5.000 UTM',
  LR: 'Más de 5.000 UTM',
};
const ORDEN_TAMANOS = [...new Set(Object.values(TAMANOS)), 'Otros tipos'];

export function tamano(tipo: string): string {
  const sigla = /\(([A-Z0-9]+)\)$/.exec(tipo)?.[1] ?? '';
  return TAMANOS[sigla] ?? 'Otros tipos';
}

const TRAMOS: [string, (n: number) => boolean][] = [
  ['1 oferente', (n) => n === 1],
  ['2 oferentes', (n) => n === 2],
  ['3 a 5 oferentes', (n) => n >= 3 && n <= 5],
  ['6 a 10 oferentes', (n) => n >= 6 && n <= 10],
  ['Más de 10 oferentes', (n) => n > 10],
];

function agrupar(licitaciones: Licitacion[], claves: (l: Licitacion) => Iterable<string>): Grupo[] {
  const grupos = new Map<string, Grupo>();
  for (const licitacion of licitaciones) {
    for (const nombre of claves(licitacion)) {
      const grupo = grupos.get(nombre) ?? { nombre, adjudicadas: 0, unOferente: 0 };
      grupo.adjudicadas += 1;
      if (licitacion.oferentes.size === 1) grupo.unOferente += 1;
      grupos.set(nombre, grupo);
    }
  }
  return [...grupos.values()].sort((a, b) => b.unOferente / b.adjudicadas - a.unOferente / a.adjudicadas);
}

const enMinusculas = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();

export function resumirLicitaciones(
  todas: Licitacion[],
  origen: Pick<ResumenLicitaciones, 'desde' | 'hasta' | 'fuente' | 'archivosActualizados' | 'descartadasPorDano'>
): ResumenLicitaciones {
  // En las privadas el organismo invita a unos pocos proveedores: no son comparables.
  const publicas = todas.filter((l) => !/privada/i.test(l.tipo) && !esCongreso(l.organismo));
  const conOferta = publicas.filter((l) => l.oferentes.size > 0);
  const contar = (estado: RegExp) => conOferta.filter((l) => estado.test(l.estado)).length;
  const conResultado = publicas.filter((l) => l.estado === 'Adjudicada');
  const sinOferentes = conResultado.find((l) => l.oferentes.size === 0);
  if (sinOferentes) throw new Error(`${sinOferentes.codigo} figura adjudicada y sin oferentes.`);

  const resumen: ResumenLicitaciones = {
    ...origen,
    conOferta: conOferta.length,
    adjudicadas: conResultado.length,
    desiertas: contar(/^Desierta/),
    sinResultado: contar(/^Cerrada/),
    detenidas: contar(/^(Revocada|Suspendida)/),
    unOferente: conResultado.filter((l) => l.oferentes.size === 1).length,
    porOferentes: TRAMOS.map(([nombre, cabe]) => ({
      nombre,
      licitaciones: conResultado.filter((l) => cabe(l.oferentes.size)).length,
    })),
    porTamano: agrupar(conResultado, (l) => [tamano(l.tipo)])
      .sort((a, b) => ORDEN_TAMANOS.indexOf(a.nombre) - ORDEN_TAMANOS.indexOf(b.nombre)),
    porSector: agrupar(conResultado, (l) => [l.sector]),
    porRubro: agrupar(conResultado, (l) => l.rubros)
      .filter((g) => g.adjudicadas >= MINIMO_POR_RUBRO)
      .map((g) => ({ ...g, nombre: enMinusculas(g.nombre) })),
  };
  const conEstado = resumen.adjudicadas + resumen.desiertas + resumen.sinResultado + resumen.detenidas;
  if (conEstado !== conOferta.length) throw new Error('Hay licitaciones con un estado desconocido.');
  return resumen;
}

/** [adjudicadas, con un solo oferente] de cada municipalidad, por código de comuna. Sin corporaciones ni asociaciones. */
export function porMunicipalidad(todas: Licitacion[]): Record<number, [number, number]> {
  const salida: Record<number, [number, number]> = {};
  for (const l of todas) {
    if (l.estado !== 'Adjudicada' || /privada/i.test(l.tipo)) continue;
    const nombre = /^(?:I\.? |ILUSTRE )?MUNICIPALIDAD (?:DE LA COMUNA )?(?:DE )?(.+?)(?: DEPTO COMUNAL)?$/i.exec(l.organismo)?.[1];
    if (!nombre) continue;
    const comuna = buscarComuna(nombre) ?? buscarComuna(nombre.replace(/^LAS /i, '')) ?? buscarComuna(nombre.replace(/PAIN$/i, 'PAINE'));
    if (!comuna) throw new Error(`Municipalidad desconocida: ${l.organismo}`);
    const cuenta = (salida[comuna.codigo] ??= [0, 0]);
    cuenta[0] += 1;
    if (l.oferentes.size === 1) cuenta[1] += 1;
  }
  return salida;
}
