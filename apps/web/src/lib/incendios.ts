import bosques from "@/data/incendios/bosques.json"
import historia from "@/data/incendios/historia.json"
import temporada from "@/data/incendios/temporada.json"

/** Informe diario de Conaf que descarga `npm run etl:incendios`. Regiones de norte a sur. */
export const TEMPORADA = temporada

/** Temporadas completas (1 de julio a 30 de junio), de la más antigua a la más reciente. */
export const HISTORIA = historia

/** Incendios de 200 hectáreas o más de la temporada con más superficie quemada, según la misma planilla. */
export const PEOR_TEMPORADA = { temporada: "2016-2017", incendios: 5_274, hectareas: 570_197, grandes: 147, hectareasGrandes: 546_678 }

/** De las hectáreas quemadas entre las temporadas 2004-2005 y 2023-2024, qué parte se quemó en enero y febrero. */
export const PARTE_ENERO_FEBRERO = 0.744

/** Catastro de Conaf, en hectáreas. */
export const BOSQUES = bosques

/** Programa de Manejo del Fuego de Conaf (partida 13, capítulo 05, programa 03), en pesos y sin pagos de deuda. */
export const PRESUPUESTO_FUEGO = {
    fuente: "https://www.dipres.gob.cl/597/w3-multipropertyvalues-25910-37782.html",
    hasta: "octubre de 2026",
    aprobado: 129_610_639_000,
    vigente: 172_318_741_000,
    gastado: 119_159_393_000,
    personal: 33_677_000_000,
    bienesYServicios: 85_301_000_000,
}

/** Órdenes de compra de Conaf enviadas entre diciembre de 2025 y noviembre de 2026, sin las que tienen cancelación solicitada. */
export const COMPRAS_CONAF = {
    fuente: "https://datos-abiertos.chilecompra.cl/descargas",
    periodo: "diciembre de 2025 a noviembre de 2026",
    ordenes: 8_317,
    monto: 143_202_534_632,
    /** Las que mencionan helicópteros, aviones o aeronaves: arriendo, operación, repuestos y seguros. */
    aeronaves: { ordenes: 133, monto: 67_534_828_315 },
}
