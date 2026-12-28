import octubre2026 from "@/data/presupuesto/2026-10.json"

export interface Montos { aprobado: number; vigente: number; ejecutado: number }
export interface Parte { nombre: string; monto: number }

export interface Ministerio extends Montos {
    codigo: string
    nombre: string
    ejecutadoUsd: number
    porTipo: Parte[]
    programas: Parte[]
}

export interface ResumenPresupuesto {
    anio: number
    mes: number
    fuente: string
    archivoActualizado: string
    total: Montos
    tesoroPublico: Montos
    ministerios: Ministerio[]
}

/** Resumen que genera `npm run etl:presupuesto`. */
export const PRESUPUESTO: ResumenPresupuesto = octubre2026
