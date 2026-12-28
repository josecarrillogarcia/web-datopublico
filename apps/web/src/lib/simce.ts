import simce2025 from "@/data/simce/2025.json"

export interface Niveles { insuficiente: number; elemental: number; adecuado: number }
export interface ResultadoSimce {
    grado: string
    prueba: string
    promedio: number
    estudiantes: number
    niveles: Niveles
    porGrupo: ({ grupo: string } & Niveles)[]
    historia: { anio: number; promedio: number }[]
}

/** Resumen que genera `npm run etl:simce`. */
export const SIMCE: { anio: number; fuente: string; versionBase: string; resultados: ResultadoSimce[] } = simce2025
