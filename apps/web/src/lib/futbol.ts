/**
 * Cuentas de las sociedades que administran Colo-Colo, la U y la UC, tal como
 * las informaron a la CMF. Copiadas a mano de la ficha de información
 * financiera de cada sociedad el 29-12-2026. Montos en pesos (la CMF los
 * publica en miles de pesos). Estados financieros consolidados, norma IFRS.
 */

export const CONSULTA_CMF = "2026-12-29"

/** Ficha de la CMF con los estados financieros de la sociedad. */
const ficha = (rut: number, mes: string, anio: number) =>
    `https://www.cmfchile.cl/institucional/mercados/entidad.php?auth=&send=&mercado=V&rut=${rut}&rut_inc=&grupo=0&tipoentidad=RVEMI&vig=VI&mm=${mes}&aa=${anio}&tipo=C&orig=lista&control=svs&tipo_norma=IFRS&pestania=3`

interface Anio { ingresos: number; resultado: number; pasivos: number; patrimonio: number; efectivo: number }
interface Parcial { ingresos: number; resultado: number }

export interface Sociedad {
    club: string
    sociedad: string
    rut: string
    /** Año completo, según los estados financieros a diciembre de 2025 (el año 2024 es su comparativo). */
    anual: { 2024: Anio; 2025: Anio }
    /** Enero a septiembre, según los estados financieros a septiembre de 2026. */
    septiembre: { 2025: Parcial; 2026: Parcial; pasivos: number; patrimonio: number }
    fuenteAnual: string
    fuenteSeptiembre: string
    nota?: string
}

const miles = (n: number) => n * 1000

export const SOCIEDADES: Sociedad[] = [
    {
        club: "Colo-Colo",
        sociedad: "Blanco y Negro S.A.",
        rut: "99.589.230-8",
        anual: {
            2024: { ingresos: miles(47_333_779), resultado: miles(668_407), pasivos: miles(35_721_412), patrimonio: miles(15_967_102), efectivo: miles(3_435_024) },
            2025: { ingresos: miles(41_086_116), resultado: miles(5_094_890), pasivos: miles(31_323_425), patrimonio: miles(21_052_644), efectivo: miles(676_050) },
        },
        septiembre: {
            2025: { ingresos: miles(33_038_753), resultado: miles(2_440_000) },
            2026: { ingresos: miles(28_930_689), resultado: miles(-1_250_433) },
            pasivos: miles(29_121_351),
            patrimonio: miles(19_802_212),
        },
        fuenteAnual: ficha(99589230, "12", 2025),
        fuenteSeptiembre: ficha(99589230, "09", 2026),
    },
    {
        club: "Universidad de Chile",
        sociedad: "Azul Azul S.A.",
        rut: "76.838.140-2",
        anual: {
            2024: { ingresos: miles(24_057_808), resultado: miles(1_244_260), pasivos: miles(21_718_570), patrimonio: miles(9_258_980), efectivo: miles(2_024_494) },
            2025: { ingresos: miles(35_541_164), resultado: miles(590_681), pasivos: miles(18_141_351), patrimonio: miles(9_849_661), efectivo: miles(826_414) },
        },
        septiembre: {
            2025: { ingresos: miles(28_779_932), resultado: miles(1_549_056) },
            2026: { ingresos: miles(22_133_653), resultado: miles(1_100_730) },
            pasivos: miles(20_341_975),
            patrimonio: miles(10_950_391),
        },
        fuenteAnual: ficha(76838140, "12", 2025),
        fuenteSeptiembre: ficha(76838140, "09", 2026),
    },
    {
        club: "Universidad Católica",
        sociedad: "Cruzados S.A.D.P.",
        rut: "76.072.469-6",
        anual: {
            2024: { ingresos: miles(20_709_083), resultado: miles(-1_353_760), pasivos: miles(48_475_978), patrimonio: miles(20_459_667), efectivo: miles(807_202) },
            2025: { ingresos: miles(25_431_014), resultado: miles(-729_845), pasivos: miles(60_903_888), patrimonio: miles(26_232_856), efectivo: miles(1_712_282) },
        },
        septiembre: {
            2025: { ingresos: miles(16_551_024), resultado: miles(-890_898) },
            2026: { ingresos: miles(29_092_167), resultado: miles(2_404_421) },
            pasivos: miles(57_485_481),
            patrimonio: miles(29_293_487),
        },
        fuenteAnual: ficha(76072469, "12", 2025),
        fuenteSeptiembre: ficha(76072469, "09", 2026),
        nota: "En sus estados a septiembre de 2026, Cruzados muestra el cierre de 2025 con otras cifras: $60.248 millones de pasivos y $26.889 millones de patrimonio. Aquí dejamos las que informó en diciembre.",
    },
]

/** Clubes que la CMF sancionó por no entregar a tiempo su información financiera. Multas en UF. */
export const SANCIONES = [
    {
        fecha: "2026-07-03",
        fuente: "https://www.cmfchile.cl/cmf/prensa/Comunicados/111595:CMF-sanciona-a-seis-Organizaciones-Deportivas-Profesionales-por-infringir-sus-deberes-de-informacion-continua",
        clubes: [
            { nombre: "Trasandino S.A.D.P.", sancion: "Censura" },
            { nombre: "Lilas S.A.D.P.", sancion: "Multa de 180 UF" },
            { nombre: "Club Deportivo San Marcos de Arica S.A.D.P.", sancion: "Multa de 60 UF" },
            { nombre: "Club Deportivo Barnechea S.A.D.P.", sancion: "Multa de 120 UF" },
            { nombre: "Club Deportes Temuco S.A.D.P.", sancion: "Multa de 120 UF" },
            { nombre: "Audax Italiano La Florida S.A.D.P.", sancion: "Multa de 60 UF" },
        ],
    },
    {
        fecha: "2025-11-14",
        fuente: "https://www.cmfchile.cl/cmf/prensa/Comunicados/100580:CMF-sanciona-a-siete-Organizaciones-Deportivas-Profesionales-por-infringir-sus-deberes-de-informacion-continua",
        clubes: [
            { nombre: "Club Deportivo Barnechea S.A.D.P.", sancion: "Multa de 190 UF" },
            { nombre: "Club Deportes Provincial Ovalle S.A.D.P.", sancion: "Censura" },
            { nombre: "Deportes Melipilla S.A.D.P.", sancion: "Multa de 190 UF" },
            { nombre: "Lilas S.A.D.P.", sancion: "Multa de 90 UF" },
            { nombre: "Limachinos S.A.D.P.", sancion: "Multa de 90 UF" },
            { nombre: "Deportes Magallanes S.A.D.P.", sancion: "Multa de 190 UF" },
            { nombre: "Club Deportivo San Marcos de Arica S.A.D.P.", sancion: "Multa de 130 UF" },
        ],
    },
]

/** Qué deben entregar a la CMF las organizaciones deportivas profesionales (Ley 20.019 y NCG 201). */
export const OBLIGACIONES_CMF = "https://www.cmfchile.cl/educa/621/w3-propertyvalue-1078.html"
