/**
 * Resumen mensual de órdenes de compra a partir del archivo de Datos Abiertos
 * de ChileCompra. El archivo trae una fila por ítem; el monto total se repite
 * en cada fila de una misma orden, así que cada orden se cuenta una sola vez.
 */

import { EXCLUIDAS_POR_REVISION } from './revision.js';

export interface Orden {
  codigo: string;
  nombre: string;
  estado: string;
  fechaEnvio: string;
  montoClp: number;
  moneda: string;
  montoOriginal: number;
  sector: string;
  organismoId: string;
  organismo: string;
  proveedor: string;
  modalidad: string;
}

export interface Ranking { nombre: string; monto: number; ordenes: number }

export interface OrdenDestacada {
  codigo: string;
  nombre: string;
  organismo: string;
  proveedor: string;
  fecha: string;
  monto: number;
}

export interface Grupo {
  ordenes: number;
  monto: number;
  organismos: number;
  porModalidad: Ranking[];
  topOrganismos: Ranking[];
  mayoresOrdenes: OrdenDestacada[];
}

export interface ResumenMes {
  mes: string;
  desde: string;
  hasta: string;
  parcial: boolean;
  fuente: string;
  archivoActualizado: string;
  porSector: Ranking[];
  grupos: Record<string, Grupo>;
  excluidas: { codigo: string; organismo: string; motivo: string; montoInformado: number; moneda: string }[];
  cancelacionSolicitada: number;
}

const COLUMNAS = [
  'Codigo', 'Nombre', 'Estado', 'FechaEnvio', 'MontoTotalOC_PesosChilenos', 'TipoMonedaOC',
  'MontoTotalOC', 'sector', 'CodigoOrganismoPublico', 'OrganismoPublico', 'NombreProveedor',
  'EsTratoDirecto', 'EsCompraAgil', 'ProcedenciaOC', 'CodigoAbreviadoTipoOC',
] as const;
type Columna = (typeof COLUMNAS)[number];

/** "1234,56" y "2e+10" → número. Lanza un error si no es un número. */
export function leerMonto(texto: string): number {
  const valor = Number(texto.trim().replace(',', '.'));
  if (texto.trim() === '' || !Number.isFinite(valor)) throw new Error(`Monto ilegible: "${texto}"`);
  return valor;
}

const sinTildes = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const limpiar = (texto: string) => texto.replace(/\s+/g, ' ').trim();

/** Por ahora Dato Público no cubre el Congreso Nacional (ver /metodologia#conflictos). */
export function esCongreso(organismo: string): boolean {
  return /\bSENADO\b|CAMARA DE DIPUTAD|CONGRESO NACIONAL|PARLAMENTARI/.test(sinTildes(organismo));
}

/**
 * El archivo no trae un sector Educación. Se arma con el nombre del organismo.
 * Las compras educativas hechas por un municipio quedan en Municipalidades.
 */
export function esEducacion(organismo: string): boolean {
  const nombre = sinTildes(limpiar(organismo));
  if (/MUNICIP|ORQUESTAS/.test(nombre)) return false;
  return /EDUCACI|UNIVERSIDAD|AUXILIO ESCOLAR|JARDINES INFANTILES|FORMACION TECNICA/.test(nombre);
}

export function nombreSector(sector: string): string {
  const limpio = limpiar(sector);
  if (limpio === '' || limpio === 'NA') return 'Sin sector informado';
  if (limpio === 'Gob. Central, Universidades') return 'Gobierno central y universidades';
  if (limpio === 'FFAA') return 'Fuerzas Armadas y de Orden';
  // Sin el Congreso, lo que queda en este sector es el Poder Judicial y órganos afines.
  if (limpio === 'Legislativo y judicial') return 'Judicial';
  return limpio;
}

export function modalidad(agil: string, trato: string, procedencia: string, tipo: string): string {
  if (agil === 'Si') return 'Compra ágil';
  if (trato === 'Si') return 'Trato directo';
  if (tipo === 'CM' || /convenio marco/i.test(procedencia)) return 'Convenio marco';
  if (/licitaci/i.test(procedencia)) return 'Licitación';
  return 'Otras';
}

/** Convierte filas del archivo en órdenes únicas. */
export class LectorOrdenes {
  readonly ordenes = new Map<string, Orden>();
  private indice: Record<Columna, number> | null = null;
  private ancho = 0;

  leer(fila: string[]): void {
    if (!this.indice) {
      const indice = {} as Record<Columna, number>;
      for (const columna of COLUMNAS) {
        indice[columna] = fila.indexOf(columna);
        if (indice[columna] === -1) throw new Error(`Falta la columna ${columna} en el archivo de ChileCompra.`);
      }
      this.indice = indice;
      this.ancho = fila.length;
      return;
    }
    if (fila.length !== this.ancho) {
      throw new Error(`Fila con ${fila.length} columnas; se esperaban ${this.ancho}.`);
    }
    const ix = this.indice;
    const v = (columna: Columna) => fila[ix[columna]];
    const codigo = v('Codigo');
    if (this.ordenes.has(codigo)) return;

    this.ordenes.set(codigo, {
      codigo,
      nombre: limpiar(v('Nombre')),
      estado: v('Estado'),
      fechaEnvio: v('FechaEnvio').slice(0, 10),
      montoClp: leerMonto(v('MontoTotalOC_PesosChilenos')),
      moneda: v('TipoMonedaOC'),
      montoOriginal: leerMonto(v('MontoTotalOC')),
      sector: nombreSector(v('sector')),
      organismoId: v('CodigoOrganismoPublico'),
      organismo: limpiar(v('OrganismoPublico')),
      proveedor: limpiar(v('NombreProveedor')),
      modalidad: modalidad(v('EsCompraAgil'), v('EsTratoDirecto'), v('ProcedenciaOC'), v('CodigoAbreviadoTipoOC')),
    });
  }
}

function ranking(ordenes: Orden[], clave: (o: Orden) => string, nombre: (o: Orden) => string): Ranking[] {
  const suma = new Map<string, Ranking>();
  for (const orden of ordenes) {
    const k = clave(orden);
    const actual = suma.get(k) ?? { nombre: nombre(orden), monto: 0, ordenes: 0 };
    actual.monto += orden.montoClp;
    actual.ordenes += 1;
    suma.set(k, actual);
  }
  return [...suma.values()]
    .map((r) => ({ ...r, monto: Math.round(r.monto) }))
    .sort((a, b) => b.monto - a.monto);
}

function resumirGrupo(ordenes: Orden[]): Grupo {
  return {
    ordenes: ordenes.length,
    monto: Math.round(ordenes.reduce((suma, o) => suma + o.montoClp, 0)),
    organismos: new Set(ordenes.map((o) => o.organismoId)).size,
    porModalidad: ranking(ordenes, (o) => o.modalidad, (o) => o.modalidad),
    topOrganismos: ranking(ordenes, (o) => o.organismoId, (o) => o.organismo).slice(0, 10),
    mayoresOrdenes: [...ordenes].sort((a, b) => b.montoClp - a.montoClp).slice(0, 10).map((o) => ({
      codigo: o.codigo,
      nombre: o.nombre,
      organismo: o.organismo,
      proveedor: o.proveedor,
      fecha: o.fechaEnvio,
      monto: Math.round(o.montoClp),
    })),
  };
}

/** Último día con actividad normal: el archivo suele traer unas pocas órdenes del día en curso. */
function ultimoDiaCompleto(ordenes: Orden[]): string {
  const porDia = new Map<string, number>();
  for (const o of ordenes) porDia.set(o.fechaEnvio, (porDia.get(o.fechaEnvio) ?? 0) + 1);
  const dias = [...porDia.keys()].sort();
  return dias.filter((d) => porDia.get(d)! >= 10).at(-1) ?? dias.at(-1)!;
}

export function resumirMes(
  mes: string,
  todas: Orden[],
  origen: { fuente: string; archivoActualizado: string }
): ResumenMes {
  const delMes = todas.filter((o) => !esCongreso(o.organismo));
  if (delMes.length === 0) throw new Error(`El archivo de ${mes} no trae órdenes.`);
  const fueraDeMes = delMes.find((o) => !o.fechaEnvio.startsWith(mes));
  if (fueraDeMes) throw new Error(`La orden ${fueraDeMes.codigo} es del ${fueraDeMes.fechaEnvio}, no de ${mes}.`);

  const excluidas = delMes.filter((o) => EXCLUIDAS_POR_REVISION[o.codigo]);
  const ordenes = delMes.filter(
    (o) => !EXCLUIDAS_POR_REVISION[o.codigo] && o.estado !== 'Cancelacion solicitada'
  );

  const [anio, numeroMes] = mes.split('-').map(Number);
  const finDeMes = `${mes}-${new Date(Date.UTC(anio, numeroMes, 0)).getUTCDate()}`;
  const parcial = origen.archivoActualizado.slice(0, 10) <= finDeMes;

  const porSector = ranking(ordenes, (o) => o.sector, (o) => o.sector);
  const grupos: Record<string, Grupo> = {
    todos: resumirGrupo(ordenes),
    'Educación': resumirGrupo(ordenes.filter((o) => esEducacion(o.organismo))),
  };
  for (const { nombre } of porSector) grupos[nombre] = resumirGrupo(ordenes.filter((o) => o.sector === nombre));

  return {
    mes,
    desde: `${mes}-01`,
    hasta: parcial ? ultimoDiaCompleto(ordenes) : finDeMes,
    parcial,
    ...origen,
    porSector,
    grupos,
    excluidas: excluidas.map((o) => ({
      codigo: o.codigo,
      organismo: o.organismo,
      motivo: EXCLUIDAS_POR_REVISION[o.codigo],
      montoInformado: o.montoOriginal,
      moneda: o.moneda,
    })),
    cancelacionSolicitada: delMes.filter((o) => o.estado === 'Cancelacion solicitada').length,
  };
}
