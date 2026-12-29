import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import type { Ministerio, Montos, Parte, ResumenPresupuesto } from "@/lib/presupuesto"
import { ReportarError } from "@/components/layout/ReportarError"

const entero = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const enlace = "text-primary underline underline-offset-4 hover:no-underline"

/** En Chile, un billón es un millón de millones. */
function pesos(monto: number) {
    if (monto >= 1e12) return `$${decimal.format(monto / 1e12)} billones`
    if (monto >= 1e10) return `$${entero.format(monto / 1e9)} mil millones`
    return `$${entero.format(monto / 1e6)} millones`
}

const avance = (m: Montos) => (m.ejecutado / m.vigente) * 100
const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-")

function nombreMes(mes: number) {
    return new Date(Date.UTC(2026, mes - 1, 15)).toLocaleDateString("es-CL", { month: "long", timeZone: "UTC" })
}

function Desglose({ titulo, partes }: { titulo: string; partes: Parte[] }) {
    return (
        <div>
            <h3 className="font-sans text-sm font-semibold mb-2">{titulo}</h3>
            <ul className="divide-y text-sm">
                {partes.map((p, i) => (
                    <li key={`${i}-${p.nombre}`} className="py-2 flex items-baseline justify-between gap-4">
                        <span className="min-w-0 break-words">{p.nombre}</span>
                        <span className="font-mono whitespace-nowrap">{pesos(p.monto)}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

function Fila({ ministerio: m, mayor, mes }: { ministerio: Ministerio; mayor: number; mes: string }) {
    return (
        <li>
            <details className="group">
                <summary className="cursor-pointer list-none py-4 [&::-webkit-details-marker]:hidden">
                    <div className="flex items-baseline justify-between gap-4">
                        <span className="min-w-0 break-words">{m.nombre}</span>
                        <span className="flex items-center gap-2 font-mono text-sm whitespace-nowrap">
                            {pesos(m.ejecutado)}
                            <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                        </span>
                    </div>
                    <div className="mt-2 h-2" aria-hidden="true">
                        <div className="h-full min-w-1 rounded-r-[4px] bg-primary/25" style={{ width: `${(m.vigente / mayor) * 100}%` }}>
                            <div className="h-full rounded-r-[4px] bg-primary" style={{ width: `${Math.min(avance(m), 100)}%` }} />
                        </div>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                        {entero.format(avance(m))}% de su presupuesto de {pesos(m.vigente)}
                    </p>
                </summary>
                <div className="pb-6 space-y-5">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Desglose titulo="En qué se gastó" partes={m.porTipo} />
                        <Desglose titulo="Programas con más gasto" partes={m.programas} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        El presupuesto aprobado para el año era de {pesos(m.aprobado)}. Con los cambios hechos hasta {mes}, es de {pesos(m.vigente)}.
                        {m.ejecutadoUsd > 0 && ` Además gastó US$${entero.format(m.ejecutadoUsd / 1e6)} millones, que DIPRES informa aparte y no están sumados aquí.`}
                    </p>
                </div>
            </details>
        </li>
    )
}

export function PresupuestoDashboard({ resumen }: { resumen: ResumenPresupuesto }) {
    const { total, tesoroPublico, ministerios, anio, mes } = resumen
    const periodo = `enero a ${nombreMes(mes)} de ${anio}`
    const mayor = Math.max(...ministerios.map((m) => m.vigente))
    const tresPrimeros = ministerios.slice(0, 3)
    const parteTres = (tresPrimeros.reduce((suma, m) => suma + m.ejecutado, 0) / total.ejecutado) * 100

    const indicadores = [
        { nombre: "Gasto acumulado", valor: pesos(total.ejecutado), detalle: `De ${periodo}` },
        { nombre: "Presupuesto del año", valor: pesos(total.vigente), detalle: "Con los cambios hechos hasta ahora" },
        { nombre: "Avance", valor: `${entero.format(avance(total))}%`, detalle: `Con un gasto parejo iría en ${entero.format((mes / 12) * 100)}%` },
    ]

    return (
        <div className="space-y-6">
            <p className="text-xl leading-relaxed max-w-3xl">
                De cada $100 que gastaron estas instituciones, ${entero.format(parteTres)} fueron a {tresPrimeros.map((m) => m.nombre).join(", ").replace(/, ([^,]*)$/, " y $1")}.
            </p>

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

            <Card>
                <CardHeader>
                    <CardTitle>Gasto por ministerio</CardTitle>
                    <CardDescription>
                        La barra completa es el presupuesto del año y la parte más intensa, lo gastado. Abre cada uno para ver el detalle.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="divide-y">
                        {ministerios.map((m) => <Fila key={m.codigo} ministerio={m} mayor={mayor} mes={nombreMes(mes)} />)}
                    </ul>
                </CardContent>
            </Card>

            <div className="space-y-2 text-sm text-muted-foreground max-w-3xl">
                <p>
                    La lista incluye también instituciones que no son ministerios, como el Poder Judicial y los gobiernos regionales. No están el Congreso Nacional ni el Tesoro Público, que lleva {pesos(tesoroPublico.ejecutado)} en intereses de la deuda, subsidios y otros gastos generales del Estado.
                </p>
                <p>
                    Un avance alto o bajo no es bueno ni malo por sí solo: hay gastos que se concentran en ciertos meses. Las cifras pueden cambiar en informes posteriores.{" "}
                    <Link href="/metodologia#presupuesto" className={enlace}>Ver la metodología</Link>.
                </p>
                <p className="font-mono text-xs">
                    Fuente: Dirección de Presupuestos, <a href={resumen.fuente} target="_blank" rel="noopener noreferrer" className={enlace}>Ejecución presupuestaria {anio}</a> · Gasto de {periodo}, en pesos de cada mes · Archivo actualizado el {fecha(resumen.archivoActualizado)}
                </p>
                <ReportarError tablero="Presupuesto" periodo={periodo} />
            </div>
        </div>
    )
}
