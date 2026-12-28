import nombres from "@/data/comunas.json"
import fondo from "@/data/fondo-comun/2025.json"
import licitaciones from "@/data/licitaciones/comunas.json"
import simce from "@/data/simce/comunas.json"
import urgencias from "@/data/urgencias/comunas.json"

type PorCodigo<T> = Record<string, T | undefined>

export const REGIONES: [number, string][] = [
    [15, "Arica y Parinacota"], [1, "Tarapacá"], [2, "Antofagasta"], [3, "Atacama"], [4, "Coquimbo"], [5, "Valparaíso"],
    [13, "Metropolitana"], [6, "O'Higgins"], [7, "Maule"], [16, "Ñuble"], [8, "Biobío"], [9, "La Araucanía"],
    [14, "Los Ríos"], [10, "Los Lagos"], [11, "Aysén"], [12, "Magallanes"],
]

export const FONDO_COMUN = { anio: fondo.anio, fuente: fondo.fuente, archivoActualizado: fondo.archivoActualizado, total: fondo.total }

export interface DatosComuna {
    codigo: number
    nombre: string
    region: string
    /** Porcentaje [insuficiente, elemental, adecuado] por prueba y grado, p. ej. "lect4b". */
    simce: Record<string, number[]>
    /** [atenciones, respiratorias, respiratorias un año antes] de la última semana. */
    urgencias?: number[]
    /** [año anterior, año del informe], en pesos. */
    fondo?: number[]
    /** [adjudicadas, con un solo oferente] */
    licitaciones?: number[]
}

const region = new Map(REGIONES)

export const COMUNAS: DatosComuna[] = nombres
    .map(({ codigo, nombre }) => ({
        codigo,
        nombre,
        region: region.get(Math.floor(codigo / 1000))!,
        simce: Object.fromEntries(
            Object.entries(simce as Record<string, PorCodigo<number[]>>).flatMap(([clave, datos]) => {
                const valor = datos[codigo]
                return valor ? [[clave, valor]] : []
            })
        ),
        urgencias: (urgencias as PorCodigo<number[]>)[codigo],
        fondo: (fondo.comunas as PorCodigo<number[]>)[codigo],
        licitaciones: (licitaciones as PorCodigo<number[]>)[codigo],
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
