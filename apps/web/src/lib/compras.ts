import noviembre2026 from "@/data/compras/2026-11.json"
import diciembre2026 from "@/data/compras/2026-12.json"

/** Resúmenes que genera `npm run etl:compras`, del más reciente al más antiguo. */
export const MESES = [diciembre2026, noviembre2026] as unknown as ResumenMes[]

export interface Ranking { nombre: string; monto: number; ordenes: number }

export interface OrdenDestacada {
    codigo: string
    nombre: string
    organismo: string
    proveedor: string
    fecha: string
    monto: number
}

export interface Grupo {
    ordenes: number
    monto: number
    organismos: number
    porModalidad: Ranking[]
    topOrganismos: Ranking[]
    mayoresOrdenes: OrdenDestacada[]
}

export interface ResumenMes {
    mes: string
    desde: string
    hasta: string
    parcial: boolean
    fuente: string
    archivoActualizado: string
    porSector: Ranking[]
    grupos: Record<string, Grupo>
    excluidas: { codigo: string; organismo: string; motivo: string; montoInformado: number; moneda: string }[]
    cancelacionSolicitada: number
}
