import type { MetadataRoute } from "next"
import { LEGISLATIVO_ACTIVO, NOTICIAS_Y_ESTUDIOS_ACTIVOS } from "@/lib/features"

const SITIO = "https://datopublico.cl"

/** Páginas públicas. Las secciones apagadas en lib/features.ts no se listan. */
const PAGINAS = [
    "",
    "/datos/compras",
    "/datos/licitaciones",
    "/datos/presupuesto",
    "/datos/salud",
    "/datos/urgencias",
    "/datos/educacion",
    "/datos/simce",
    "/datos/comunas",
    "/datos/incendios",
    "/contingencia",
    "/metodologia",
    "/nosotros",
    "/socios",
    "/contacto",
    "/terminos",
    "/privacidad",
    "/correcciones",
    "/servicios",
    "/financiamiento",
    ...(LEGISLATIVO_ACTIVO ? ["/datos/legislativo"] : []),
    ...(NOTICIAS_Y_ESTUDIOS_ACTIVOS ? ["/noticias", "/estudios"] : []),
]

export default function sitemap(): MetadataRoute.Sitemap {
    return PAGINAS.map((ruta) => ({ url: `${SITIO}${ruta}` }))
}
