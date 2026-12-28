export interface Tema {
    id: string
    /** Día en que consultamos el dato. */
    fecha: string
    titulo: string
    noticia: string
    dato: string
    cifras: { valor: string; texto: string }[]
    contexto: string
    fuente: { texto: string; href: string }
    noticias: { medio: string; titulo: string; fecha: string; href: string }[]
    seguir: { texto: string; href: string }
}

/**
 * Temas de contingencia, del más nuevo al más antiguo. Cada uno es una foto de su fecha:
 * las cifras no cambian cuando se actualizan las otras páginas.
 */
export const TEMAS_DE_CONTINGENCIA: Tema[] = [
    {
        id: "virus-respiratorios",
        fecha: "2026-12-27",
        titulo: "¿Hay más virus respiratorios que hace un año?",
        noticia: "El Ministerio de Salud y el Instituto de Salud Pública (ISP) informaron en diciembre un alza de virus respiratorios, sobre todo de influenza A.",
        dato: "Sí, y se nota en las urgencias públicas. En la semana del 14 al 20 de diciembre de 2026 hubo 31% más atenciones respiratorias que en la misma semana de 2025.",
        cifras: [
            { valor: "98.376", texto: "atenciones por causas respiratorias; hace un año fueron 75.079" },
            { valor: "4.216", texto: "atenciones por influenza, más del doble que las 1.958 de hace un año" },
            { valor: "4%", texto: "más atenciones de urgencia en total, por cualquier causa" },
        ],
        contexto: "Aun así, está lejos del máximo del año: en la semana del 8 al 14 de junio hubo 156.000 atenciones respiratorias.",
        fuente: { texto: "DEIS, Ministerio de Salud, atenciones de urgencia de la red pública", href: "https://repositoriodeis.minsal.cl/SistemaAtencionesUrgencia/AtencionesUrgencia2026.zip" },
        noticias: [
            { medio: "Cooperativa", titulo: "Minsal reportó inusual alza de circulación de virus respiratorios", fecha: "2026-12-18", href: "https://www.cooperativa.cl/noticias/pais/salud/enfermedades-respiratorias/minsal-reporto-inusual-alza-de-circulacion-de-virus-respiratorios/2026-12-18/161654.html" },
            { medio: "BioBioChile", titulo: "Rinovirus e Influenza A lideran: ISP reporta alza de virus respiratorios previo a inicio del verano", fecha: "2026-12-15", href: "https://www.biobiochile.cl/noticias/nacional/chile/2026/12/15/rinovirus-e-influenza-a-lideran-isp-reporta-alza-de-virus-respiratorios-previo-a-inicio-del-verano.shtml" },
        ],
        seguir: { texto: "Ver las urgencias semana a semana", href: "/datos/urgencias" },
    },
    {
        id: "fondo-comun-municipal",
        fecha: "2026-12-27",
        titulo: "¿Cuánto pesa la baja del Fondo Común Municipal?",
        noticia: "Alcaldes alertaron que en 2026 recibirán menos plata de la proyectada. La Subsecretaría de Desarrollo Regional (Subdere) lo atribuye a una menor recaudación de contribuciones, permisos de circulación y patentes.",
        dato: "Lo que faltaría en tres municipios, según informaron los medios, equivale a entre 3% y 6% de lo que cada uno recibió en 2025. No encontramos todavía montos oficiales por comuna para 2026.",
        cifras: [
            { valor: "5%", texto: "Puente Alto: faltarían cerca de $4.000 millones; en 2025 recibió $86.068 millones" },
            { valor: "6%", texto: "Cerro Navia: faltarían $1.400 millones; en 2025 recibió $22.403 millones" },
            { valor: "3%", texto: "Peñalolén: faltarían unos $500 millones; en 2025 recibió $19.871 millones" },
        ],
        contexto: "El fondo repartió $2,7 billones entre las 346 comunas en 2025. Lo que falta se mide contra una proyección, así que no significa necesariamente que reciban menos que el año pasado.",
        fuente: { texto: "Tesorería General de la República, Informe de Financiamiento Comunal, cierre 2025", href: "https://web.tesoreria.cl/wp-content/uploads/2026/03/Datos_IFC_Cierre_2025.xlsx" },
        noticias: [
            { medio: "BioBioChile", titulo: "Alcaldes alertan reducción del Fondo Común Municipal: algunos recibirían hasta $4 mil millones menos", fecha: "2026-12-22", href: "https://www.biobiochile.cl/noticias/nacional/chile/2026/12/22/alcaldes-alertan-reduccion-del-fondo-comun-municipal-algunos-recibirian-hasta-4-mil-millones-menos.shtml" },
            { medio: "Pauta", titulo: "Fondo Común Municipal: las comunas que se verían afectadas por menores transferencias", fecha: "2026-12-22", href: "https://www.pauta.cl/actualidad/2026/12/22/fondo-comun-municipal-las-comunas-que-se-verian-afectadas-por-menores-transferencias.html" },
        ],
        seguir: { texto: "Ver cuánto recibió tu comuna", href: "/datos/comunas" },
    },
]
