import resumen from "@/data/urgencias/resumen.json"
import { REGIONES } from "@/lib/comunas"

export interface Cambio { nombre: string; atenciones: number; anterior: number }
export interface Semana { desde: string; total: number; respiratorias: number; influenza: number }
export interface ResumenUrgencias {
    fuente: string
    archivoActualizado: string
    desde: string
    hasta: string
    anteriorDesde: string
    establecimientos: number
    causas: Cambio[]
    semanas: Semana[]
    regiones: Cambio[]
}

/** Resumen que genera `npm run etl:urgencias`. */
export const URGENCIAS: ResumenUrgencias = {
    ...resumen,
    // De norte a sur.
    regiones: REGIONES.map(([, nombre]) => resumen.regiones.find((r) => r.nombre === nombre)!),
}

export function causa(nombre: string): Cambio {
    const encontrada = URGENCIAS.causas.find((c) => c.nombre === nombre)
    if (!encontrada) throw new Error(`Causa desconocida: ${nombre}`)
    return encontrada
}
