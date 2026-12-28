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

/**
 * Órdenes que se dejan fuera de los totales porque el monto informado parece
 * tener un error de moneda en la fuente. No se corrige el dato: la página las
 * lista con su motivo. Estas son las ya conocidas; las nuevas se deciden en el
 * panel, en /admin/compras.
 */
const MONEDA = 'El monto figura en UF, pero su tamaño calza con pesos.';

export const EXCLUIDAS_POR_REVISION: Record<string, string> = {
  '4058-318-SE26': MONEDA, // Lonquimay, seguros de inmuebles y vehículos
  '4058-357-SE26': MONEDA, // Lonquimay, seguros de inmuebles y vehículos
  '766406-4-SE26': MONEDA, // Poder Judicial, bidones de agua, septiembre
  '766406-5-SE26': MONEDA, // Poder Judicial, bidones de agua, octubre
  '766406-6-SE26': MONEDA, // Poder Judicial, bidones de agua, noviembre
};

/** Montos en pesos desde los que una orden se revisa antes de sumarla. */
export const UMBRAL_PESOS = 10e9;
export const UMBRAL_OTRA_MONEDA = 1e9;

const enPesos = (monto: number) => `$${new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 }).format(monto)}`;

/** Explica a quien revisa por qué la orden está en la lista y qué comparar. */
export function explicarRevision(o: Pick<OrdenEnRevision, 'moneda' | 'montoOriginal'>): { razon: string; pregunta: string } {
  if (o.moneda === 'CLP') {
    return {
      razon: `Supera los ${enPesos(UMBRAL_PESOS / 1e6)} millones. Suele ser una compra grande real.`,
      pregunta: '¿Mercado Público muestra el mismo monto?',
    };
  }
  const moneda = o.moneda === 'CLF' ? 'UF' : o.moneda === 'USD' ? 'dólares' : o.moneda;
  return {
    razon: `Está en ${moneda} y supera los ${enPesos(UMBRAL_OTRA_MONEDA / 1e6)} millones. A veces la fuente anota pesos como si fueran ${moneda}.`,
    pregunta: `Si fueran pesos, serían solo ${enPesos(o.montoOriginal)}. ¿Cuál de los dos montos calza con lo que se compró?`,
  };
}
