"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select"
import type { Ranking, ResumenMes } from "@/lib/compras"

interface ComprasDashboardProps {
    meses: ResumenMes[]
    sectorInicial?: string
}

const numero = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const enlace = "text-primary underline underline-offset-4 hover:no-underline"

/** Bajo los $100 millones lleva un decimal, para que no se pierda el detalle. */
function millones(monto: number) {
    const valor = monto / 1e6
    return `$${valor < 100 ? decimal.format(valor) : numero.format(valor)} millones`
}

const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-")

function nombreMes(mes: string) {
    const nombre = new Date(`${mes}-15T12:00:00Z`).toLocaleDateString("es-CL", { month: "long", timeZone: "UTC" })
    return `${nombre.charAt(0).toUpperCase()}${nombre.slice(1)} de ${mes.slice(0, 4)}`
}

const urlOrden = (codigo: string) =>
    `https://www.mercadopublico.cl/PurchaseOrder/Modules/PO/DetailsPurchaseOrder.aspx?codigoOC=${encodeURIComponent(codigo)}`

function Barras({ datos }: { datos: Ranking[] }) {
    const mayor = Math.max(...datos.map((d) => d.monto))
    return (
        <ol className="space-y-4">
            {datos.map((d) => (
                <li key={d.nombre}>
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                        <span className="break-words min-w-0">{d.nombre}</span>
                        <span className="font-mono whitespace-nowrap">{millones(d.monto)}</span>
                    </div>
                    <div className="mt-1.5 h-2" aria-hidden="true">
                        <div className="h-full min-w-0.5 rounded-r-[4px] bg-primary" style={{ width: `${(d.monto / mayor) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{numero.format(d.ordenes)} {d.ordenes === 1 ? "orden" : "órdenes"}</p>
                </li>
            ))}
        </ol>
    )
}

export function ComprasDashboard({ meses, sectorInicial = "todos" }: ComprasDashboardProps) {
    const [mes, setMes] = useState(meses[0].mes)
    const [sector, setSector] = useState(sectorInicial)

    const resumen = meses.find((m) => m.mes === mes) ?? meses[0]
    const grupo = resumen.grupos[sector]
    const periodo = `${fecha(resumen.desde)} al ${fecha(resumen.hasta)}`

    const indicadores = [
        { nombre: "Monto en órdenes", valor: millones(grupo.monto), detalle: "Pesos chilenos, con impuestos" },
        { nombre: "Órdenes de compra", valor: numero.format(grupo.ordenes), detalle: "Enviadas a proveedores en el periodo" },
        { nombre: "Organismos", valor: numero.format(grupo.organismos), detalle: "Instituciones que compraron" },
    ]

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
                <Select value={mes} onValueChange={setMes}>
                    <SelectTrigger className="w-full sm:w-[260px]" aria-label="Mes"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {meses.map((m) => (
                            <SelectItem key={m.mes} value={m.mes}>{nombreMes(m.mes)}{m.parcial && " (parcial)"}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={sector} onValueChange={setSector}>
                    <SelectTrigger className="w-full sm:w-[320px]" aria-label="Sector"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="todos">Todos los sectores</SelectItem>
                        {resumen.porSector.map((s) => <SelectItem key={s.nombre} value={s.nombre}>{s.nombre}</SelectItem>)}
                        <SelectItem value="Educación">Educación (según el organismo)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {resumen.parcial && (
                <p className="border-l-2 border-primary pl-4 text-muted-foreground" role="status">
                    {nombreMes(resumen.mes)} está incompleto: incluye órdenes hasta el {fecha(resumen.hasta)}. No lo compares con un mes cerrado.
                </p>
            )}

            <div className="grid gap-4 md:grid-cols-3">
                {indicadores.map((i) => (
                    <Card key={i.nombre}>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">{i.nombre}</CardTitle></CardHeader>
                        <CardContent>
                            <div className="text-2xl font-mono font-bold">{i.valor}</div>
                            <p className="text-xs text-muted-foreground mt-1">{i.detalle}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Organismos con mayor monto</CardTitle>
                        <CardDescription>Los diez primeros, {periodo}</CardDescription>
                    </CardHeader>
                    <CardContent><Barras datos={grupo.topOrganismos} /></CardContent>
                </Card>
                <div className="space-y-4">
                    {sector === "todos" && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Monto por sector</CardTitle>
                                <CardDescription>Según la clasificación de ChileCompra</CardDescription>
                            </CardHeader>
                            <CardContent><Barras datos={resumen.porSector} /></CardContent>
                        </Card>
                    )}
                    <Card>
                        <CardHeader>
                            <CardTitle>Cómo se compró</CardTitle>
                            <CardDescription>Monto por modalidad de compra</CardDescription>
                        </CardHeader>
                        <CardContent><Barras datos={grupo.porModalidad} /></CardContent>
                    </Card>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Las diez órdenes de mayor monto</CardTitle>
                    <CardDescription>El código abre la orden en Mercado Público</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Órdenes de mayor monto">
                        <table className="w-full min-w-[720px] text-sm">
                            <thead className="text-left text-muted-foreground">
                                <tr className="border-b">
                                    <th className="py-2 pr-4 font-medium">Orden</th>
                                    <th className="py-2 pr-4 font-medium">Organismo</th>
                                    <th className="py-2 pr-4 font-medium">Proveedor</th>
                                    <th className="py-2 pr-4 font-medium">Fecha</th>
                                    <th className="py-2 font-medium text-right">Monto</th>
                                </tr>
                            </thead>
                            <tbody>
                                {grupo.mayoresOrdenes.map((o) => (
                                    <tr key={o.codigo} className="border-b last:border-0 align-top">
                                        <td className="py-3 pr-4 font-mono whitespace-nowrap">
                                            <a href={urlOrden(o.codigo)} target="_blank" rel="noopener noreferrer" className={enlace}>{o.codigo}</a>
                                        </td>
                                        <td className="py-3 pr-4">{o.organismo}</td>
                                        <td className="py-3 pr-4">{o.proveedor}</td>
                                        <td className="py-3 pr-4 font-mono whitespace-nowrap">{fecha(o.fecha)}</td>
                                        <td className="py-3 font-mono whitespace-nowrap text-right">{millones(o.monto)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {resumen.excluidas.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Órdenes que dejamos fuera</CardTitle>
                        <CardDescription>
                            El monto publicado parece tener un error de moneda. No están en los totales de ningún sector hasta que se aclare.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3 text-sm">
                            {resumen.excluidas.map((o) => (
                                <li key={o.codigo}>
                                    <a href={urlOrden(o.codigo)} target="_blank" rel="noopener noreferrer" className={`font-mono ${enlace}`}>{o.codigo}</a>
                                    {" · "}{o.organismo}{" · "}
                                    <span className="font-mono">{numero.format(o.montoInformado)} {o.moneda === "CLF" ? "UF" : o.moneda}</span>
                                    <span className="block text-muted-foreground">{o.motivo}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}

            <div className="space-y-2 text-sm text-muted-foreground max-w-3xl">
                <p>
                    Una orden de compra es un compromiso con un proveedor, no un pago. Los montos son los que informa cada organismo y pueden tener otros errores de origen. No incluimos al Congreso Nacional.{" "}
                    <Link href="/metodologia" className={enlace}>Ver la metodología</Link>.
                </p>
                <p className="font-mono text-xs">
                    Fuente: Dirección ChileCompra, <a href={resumen.fuente} className={enlace}>Datos Abiertos</a> · Órdenes del {periodo} · Archivo actualizado el {fecha(resumen.archivoActualizado)}
                </p>
            </div>
        </div>
    )
}
