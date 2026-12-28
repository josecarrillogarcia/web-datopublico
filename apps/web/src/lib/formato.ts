export const entero = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 })
export const enlace = "text-primary underline underline-offset-4 hover:no-underline"

/** "2026-12-14T…" → "14-12-2026" */
export const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-")

/** "14 al 20 de diciembre de 2026", o con ambos meses si la semana los cruza. */
export function rango(desde: string, hasta: string) {
    const partes = (iso: string) => {
        const dia = new Date(`${iso}T00:00:00Z`)
        return { dia: dia.getUTCDate(), mes: dia.toLocaleDateString("es-CL", { month: "long", timeZone: "UTC" }), anio: dia.getUTCFullYear() }
    }
    const [a, b] = [partes(desde), partes(hasta)]
    return `${a.dia}${a.mes === b.mes ? "" : ` de ${a.mes}`} al ${b.dia} de ${b.mes} de ${b.anio}`
}

/** Cambio porcentual en palabras: "31% más", "6% menos", "casi igual". */
export function cambio(actual: number, anterior: number) {
    const porcentaje = Math.round((actual / anterior - 1) * 100)
    if (porcentaje === 0) return "casi igual"
    return `${entero.format(Math.abs(porcentaje))}% ${porcentaje > 0 ? "más" : "menos"}`
}

/** En Chile, un billón es un millón de millones. */
export function pesos(monto: number) {
    if (monto >= 1e12) return `$${(monto / 1e12).toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} billones`
    return `$${entero.format(monto / 1e6)} millones`
}
