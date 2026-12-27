const numeroCl = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 })
const decimalCl = new Intl.NumberFormat("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const numero = (valor: number) => numeroCl.format(valor)

/** Bajo los $100 millones lleva un decimal, para que no se pierda el detalle. */
export function millones(monto: number) {
    const valor = monto / 1e6
    return `$${valor < 100 ? decimalCl.format(valor) : numeroCl.format(valor)} millones`
}

export const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-")

export function nombreMes(mes: string) {
    const nombre = new Date(`${mes}-15T12:00:00Z`).toLocaleDateString("es-CL", { month: "long", timeZone: "UTC" })
    return `${nombre.charAt(0).toUpperCase()}${nombre.slice(1)} de ${mes.slice(0, 4)}`
}

export const urlOrden = (codigo: string) =>
    `https://www.mercadopublico.cl/PurchaseOrder/Modules/PO/DetailsPurchaseOrder.aspx?codigoOC=${encodeURIComponent(codigo)}`
