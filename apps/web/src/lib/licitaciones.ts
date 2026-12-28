import agosto2026 from "@/data/licitaciones/2026-08.json"

export interface Grupo { nombre: string; adjudicadas: number; unOferente: number }

export interface ResumenLicitaciones {
    desde: string
    hasta: string
    fuente: string
    archivosActualizados: { primero: string; ultimo: string }
    conOferta: number
    adjudicadas: number
    desiertas: number
    sinResultado: number
    detenidas: number
    unOferente: number
    descartadasPorDano: number
    porOferentes: { nombre: string; licitaciones: number }[]
    porTamano: Grupo[]
    porSector: Grupo[]
    porRubro: Grupo[]
}

/** Resumen que genera `npm run etl:licitaciones`. */
export const LICITACIONES: ResumenLicitaciones = agosto2026
