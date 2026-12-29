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
    otraFuente?: { texto: string; href: string }
    noticias: { medio: string; titulo: string; fecha: string; href: string }[]
    /** Página nuestra con más detalle, si existe. */
    seguir?: { texto: string; href: string }
}

/**
 * Temas de contingencia, del más nuevo al más antiguo. Cada uno es una foto de su fecha:
 * las cifras no cambian cuando se actualizan las otras páginas.
 */
export const TEMAS_DE_CONTINGENCIA: Tema[] = [
    {
        id: "muertes-en-el-transito",
        fecha: "2026-12-28",
        titulo: "¿Cuántas personas mueren en el tránsito?",
        noticia: "Carabineros informó 17 personas fallecidas en accidentes de tránsito durante el fin de semana largo de Navidad.",
        dato: "En 2026 han muerto casi cuatro personas al día. Son menos que en 2025, pero el problema no se limita a los fines de semana largos.",
        cifras: [
            { valor: "1.372", texto: "personas fallecidas en 2026, hasta el 23 de diciembre" },
            { valor: "1.479", texto: "personas fallecidas en 2025, hasta la misma fecha" },
            { valor: "7%", texto: "menos que en 2025: son 107 muertes menos" },
        ],
        contexto: "El total de 2026 es anterior al fin de semana de Navidad y no incluye esas 17 muertes. Los datos de este año todavía pueden cambiar, porque Carabineros los está validando.",
        fuente: { texto: "Conaset, reporte diario de fallecidos, con datos de Carabineros", href: "https://www.conaset.cl/reporte-diario/" },
        noticias: [
            { medio: "Meganoticias", titulo: "Balance por accidentes de tránsito en Navidad: Confirman 17 personas fallecidas y más de 200 lesionadas", fecha: "2026-12-28", href: "https://www.meganoticias.cl/nacional/539678-balance-carabineros-fallecidos-accidentes-transito-fin-de-semana-largo-navidad-28-12-2026.html" },
            { medio: "G5 Noticias", titulo: "17 fallecidos en accidentes de tránsito y 172 detenidos durante el fin de semana de Navidad", fecha: "2026-12-28", href: "https://g5noticias.cl/2026/12/28/17-fallecidos-en-accidentes-de-transito-y-172-detenidos-durante-el-fin-de-semana-de-navidad/" },
        ],
    },
    {
        id: "incendios-forestales",
        fecha: "2026-12-28",
        titulo: "¿Cómo viene la temporada de incendios forestales?",
        noticia: "El 26 de diciembre hubo alerta roja en la comuna de Navidad, en O'Higgins, por un incendio forestal. Un día antes, un balance de Conaf mostraba menos incendios que en la temporada pasada.",
        dato: "Hasta ahora, mucho más tranquila que la anterior. Al 28 de diciembre se han quemado 1.522 hectáreas, 86% menos que a la misma fecha de la temporada 2025-2026.",
        cifras: [
            { valor: "854", texto: "incendios en la temporada 2026-2027; a la misma fecha de la anterior iban 1.963" },
            { valor: "1.522", texto: "hectáreas afectadas; en la temporada anterior iban 10.701" },
            { valor: "93%", texto: "menos hectáreas que el promedio de los últimos cinco años a esta fecha" },
        ],
        contexto: "No pasa igual en todas partes. En Coquimbo se han quemado 369 hectáreas, cuatro veces las 92 de la temporada anterior, y en Los Lagos 82, casi el triple que las 30 de entonces. El verano recién empieza y las cifras pueden cambiar rápido.",
        fuente: { texto: "Conaf, informe diario estadístico, 28-12-2026 a las 16:20", href: "https://www.conaf.cl/mapas-incendios-forestales/ocurrencia-nacional.htm" },
        seguir: { texto: "Ver la temporada completa, región por región", href: "/datos/incendios" },
        noticias: [
            { medio: "BioBioChile", titulo: "Senapred declara Alerta Roja para la comuna de Navidad en O'Higgins por incendio forestal", fecha: "2026-12-26", href: "https://www.biobiochile.cl/noticias/nacional/region-de-ohiggins/2026/12/26/senapred-declara-alerta-roja-para-la-comuna-de-navidad-en-ohiggins-por-incendio-forestal.shtml" },
            { medio: "El Periodista", titulo: "Incendios forestales disminuyen un 58% en Chile", fecha: "2026-12-25", href: "https://www.elperiodista.cl/2026/12/incendios-forestales-disminuyen-un-58-en-chile/" },
        ],
    },
    {
        id: "vacuna-sarampion",
        fecha: "2026-12-28",
        titulo: "¿Cuántos niños tienen pendiente la vacuna contra el sarampión?",
        noticia: "Aysén lidera la vacunación de refuerzo contra el sarampión, según datos del Programa Nacional de Inmunizaciones difundidos el 24 de diciembre. El Ministerio de Salud llama a poner las vacunas al día antes de viajar al extranjero.",
        dato: "Cerca de 131 mil niños de hasta 6 años no tenían las dos dosis a comienzos de diciembre. A fines de octubre eran más de 140 mil.",
        cifras: [
            { valor: "131 mil", texto: "niños de hasta 6 años sin las dos dosis, según el Ministerio de Salud" },
            { valor: "2", texto: "dosis contempla el calendario: a los 12 y a los 36 meses" },
            { valor: "59 mil", texto: "casos en las Américas, y 87 muertes, según la Organización Panamericana de la Salud" },
        ],
        contexto: "Chile no tiene transmisión propia de sarampión desde 1993. En 2026 se habían confirmado tres casos, todos importados, hasta fines de octubre.",
        fuente: { texto: "Ministerio de Salud, 7-12-2026", href: "https://www.minsal.cl/minsal-advierte-riesgos-de-viajar-al-extranjero-sin-estar-vacunado-contra-el-sarampion/" },
        otraFuente: { texto: "Ministerio de Salud, 28-10-2026", href: "https://www.minsal.cl/minsal-busco-y-vacuno-a-mas-de-44-mil-ninos-y-ninas-contra-el-sarampion-y-llama-a-vacunar-a-mas-de-140-mil-con-su-esquema-pendiente/" },
        noticias: [
            { medio: "Radio 45 Sur", titulo: "Región lidera vacunación contra el sarampión en Chile y Salud realiza operativo en el Teletón de Coyhaique", fecha: "2026-12-24", href: "https://radio45sur.cl/2026/12/24/region-lidera-vacunacion-contra-el-sarampion-en-chile-y-salud-realiza-operativo-en-el-teleton-de-coyhaique/" },
        ],
    },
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
