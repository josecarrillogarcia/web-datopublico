/**
 * Cálculo del resumen mensual de compras públicas. Lo comparten la carga
 * (packages/etl) y el panel de administración (apps/web): al incluir o excluir
 * una orden en el panel, los totales se recalculan con estas mismas reglas.
 */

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

interface DatosMes {
  mes: string;
  desde: string;
  hasta: string;
  parcial: boolean;
  fuente: string;
  archivoActualizado: string;
  cancelacionSolicitada: number;
}

export interface ResumenMes extends DatosMes {
  porSector: Ranking[];
  grupos: Record<string, Grupo>;
  excluidas: { codigo: string; organismo: string; motivo: string; montoInformado: number; moneda: string }[];
}

/** Suma de órdenes con el mismo organismo, sector y modalidad. */
export interface Fila {
  organismoId: string;
  sector: string;
  educacion: boolean;
  modalidad: string;
  monto: number;
  ordenes: number;
}

/** Todo el mes, salvo las órdenes que una persona debe revisar. */
export interface BaseMes extends DatosMes {
  organismos: Record<string, string>;
  filas: Fila[];
  /** Las diez órdenes mayores de cada grupo, sin las que están en revisión. */
  mayores: Record<string, OrdenDestacada[]>;
}

export type Decision = 'pendiente' | 'incluir' | 'excluir';

export interface OrdenEnRevision {
  codigo: string;
  nombre: string;
  organismoId: string;
  organismo: string;
  sector: string;
  educacion: boolean;
  modalidad: string;
  proveedor: string;
  fecha: string;
  monto: number;
  moneda: string;
  montoOriginal: number;
  decision: Decision;
  motivo: string | null;
}

export const TODOS = 'todos';
export const EDUCACION = 'Educación';
export const MAXIMO = 10;

const redondear = (r: Ranking): Ranking => ({ ...r, monto: Math.round(r.monto) });
const porMonto = (a: { monto: number }, b: { monto: number }) => b.monto - a.monto;

function agrupar(filas: Fila[], clave: (f: Fila) => string, nombre: (clave: string) => string): Ranking[] {
  const suma = new Map<string, Ranking>();
  for (const fila of filas) {
    const k = clave(fila);
    const actual = suma.get(k) ?? { nombre: nombre(k), monto: 0, ordenes: 0 };
    actual.monto += fila.monto;
    actual.ordenes += fila.ordenes;
    suma.set(k, actual);
  }
  return [...suma.values()].map(redondear).sort(porMonto);
}

/** Las órdenes pendientes cuentan como incluidas: el panel no deja publicar mientras existan. */
export function calcularResumen(base: BaseMes, revision: OrdenEnRevision[]): ResumenMes {
  const { organismos, filas, mayores, ...datos } = base;
  const incluidas = revision.filter((o) => o.decision !== 'excluir');
  const nombres: Record<string, string> = { ...organismos };
  for (const o of incluidas) nombres[o.organismoId] ??= o.organismo;

  const todas: Fila[] = [
    ...filas,
    ...incluidas.map((o) => ({
      organismoId: o.organismoId, sector: o.sector, educacion: o.educacion, modalidad: o.modalidad, monto: o.monto, ordenes: 1,
    })),
  ];

  const resumirGrupo = (grupo: string, pertenece: (f: { sector: string; educacion: boolean }) => boolean): Grupo => {
    const delGrupo = todas.filter(pertenece);
    const destacadas: OrdenDestacada[] = [
      ...(mayores[grupo] ?? []),
      ...incluidas.filter(pertenece).map(({ codigo, nombre, organismo, proveedor, fecha, monto }) => ({
        codigo, nombre, organismo, proveedor, fecha, monto,
      })),
    ];
    return {
      ordenes: delGrupo.reduce((n, f) => n + f.ordenes, 0),
      monto: Math.round(delGrupo.reduce((n, f) => n + f.monto, 0)),
      organismos: new Set(delGrupo.map((f) => f.organismoId)).size,
      porModalidad: agrupar(delGrupo, (f) => f.modalidad, (k) => k),
      topOrganismos: agrupar(delGrupo, (f) => f.organismoId, (k) => nombres[k]).slice(0, MAXIMO),
      mayoresOrdenes: destacadas.sort(porMonto).slice(0, MAXIMO).map((o) => ({ ...o, monto: Math.round(o.monto) })),
    };
  };

  const porSector = agrupar(todas, (f) => f.sector, (k) => k);
  const grupos: Record<string, Grupo> = {
    [TODOS]: resumirGrupo(TODOS, () => true),
    [EDUCACION]: resumirGrupo(EDUCACION, (f) => f.educacion),
  };
  for (const { nombre } of porSector) grupos[nombre] = resumirGrupo(nombre, (f) => f.sector === nombre);

  return {
    ...datos,
    porSector,
    grupos,
    excluidas: revision.filter((o) => o.decision === 'excluir').map((o) => ({
      codigo: o.codigo,
      organismo: o.organismo,
      motivo: o.motivo ?? '',
      montoInformado: o.montoOriginal,
      moneda: o.moneda,
    })),
  };
}
