import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import type { Grupo, ResumenLicitaciones } from "@/lib/licitaciones"
import { ReportarError } from "@/components/layout/ReportarError"

const entero = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 })
const enlace = "text-primary underline underline-offset-4 hover:no-underline"
const RUBROS_VISIBLES = 8

const porcentaje = (parte: number, total: number) => `${entero.format((parte / total) * 100)}%`
const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-")

function nombreMes(periodo: string) {
    return new Date(`${periodo}-15T00:00:00Z`).toLocaleDateString("es-CL", { month: "long", year: "numeric", timeZone: "UTC" })
}

function Barra({ nombre, parte, total, detalle }: { nombre: string; parte: number; total: number; detalle: string }) {
    return (
        <li className="py-3">
            <div className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 break-words">{nombre}</span>
                <span className="font-mono text-sm whitespace-nowrap">{porcentaje(parte, total)}</span>
            </div>
            <div className="mt-2 h-2 rounded-r-[4px] bg-primary/15" aria-hidden="true">
                <div className="h-full min-w-1 rounded-r-[4px] bg-primary" style={{ width: `${(parte / total) * 100}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">{detalle}</p>
        </li>
    )
}

function Grupos({ grupos }: { grupos: Grupo[] }) {
    return (
        <ul className="divide-y">
            {grupos.map((g) => (
                <Barra
                    key={g.nombre}
                    nombre={g.nombre}
                    parte={g.unOferente}
                    total={g.adjudicadas}
                    detalle={`${entero.format(g.unOferente)} de ${entero.format(g.adjudicadas)} licitaciones`}
                />
            ))}
        </ul>
    )
}

export function LicitacionesDashboard({ resumen: r }: { resumen: ResumenLicitaciones }) {
    const periodo = `${nombreMes(r.desde)} a ${nombreMes(r.hasta)}`
    const tresOMas = r.porOferentes.slice(2).reduce((suma, t) => suma + t.licitaciones, 0)

    const indicadores = [
        { nombre: "Licitaciones adjudicadas", valor: entero.format(r.adjudicadas), detalle: `Publicadas de ${periodo}` },
        { nombre: "Con un solo oferente", valor: porcentaje(r.unOferente, r.adjudicadas), detalle: `${entero.format(r.unOferente)} licitaciones` },
        { nombre: "Con tres o más oferentes", valor: porcentaje(tresOMas, r.adjudicadas), detalle: `${entero.format(tresOMas)} licitaciones` },
    ]

    return (
        <div className="space-y-6">
            <p className="text-xl leading-relaxed max-w-3xl">
                En {entero.format((r.unOferente / r.adjudicadas) * 100)} de cada 100 licitaciones públicas adjudicadas se presentó un solo oferente: el organismo no tuvo con quién comparar.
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

            <Card className="border-primary/40">
                <CardHeader><CardTitle>Un solo oferente no prueba una irregularidad</CardTitle></CardHeader>
                <CardContent className="max-w-3xl leading-relaxed">
                    Puede ser un producto que vende una sola empresa, una zona apartada o un plazo corto. El dato sirve para hacer preguntas, no para acusar.
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Cuántos se presentan</CardTitle>
                        <CardDescription>Licitaciones adjudicadas, según su número de oferentes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="divide-y">
                            {r.porOferentes.map((t) => (
                                <Barra key={t.nombre} nombre={t.nombre} parte={t.licitaciones} total={r.adjudicadas} detalle={`${entero.format(t.licitaciones)} licitaciones`} />
                            ))}
                        </ul>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Según el tamaño</CardTitle>
                        <CardDescription>Parte de las licitaciones de cada tamaño con un solo oferente.</CardDescription>
                    </CardHeader>
                    <CardContent><Grupos grupos={r.porTamano} /></CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Según quién compra</CardTitle>
                        <CardDescription>Parte de las licitaciones de cada sector con un solo oferente.</CardDescription>
                    </CardHeader>
                    <CardContent><Grupos grupos={r.porSector} /></CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Según qué se compra</CardTitle>
                        <CardDescription>Los rubros con mayor parte de licitaciones con un solo oferente, entre los que tienen al menos 500.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Grupos grupos={r.porRubro.slice(0, RUBROS_VISIBLES)} />
                        <details className="group border-t">
                            <summary className="cursor-pointer list-none py-4 flex items-center gap-2 text-sm font-medium text-primary [&::-webkit-details-marker]:hidden">
                                Ver los otros {r.porRubro.length - RUBROS_VISIBLES} rubros
                                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                            </summary>
                            <Grupos grupos={r.porRubro.slice(RUBROS_VISIBLES)} />
                        </details>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-2 text-sm text-muted-foreground max-w-3xl">
                <p>
                    Otras {entero.format(r.conOferta - r.adjudicadas)} licitaciones recibieron ofertas y no están en estos porcentajes: {entero.format(r.desiertas)} se declararon desiertas, {entero.format(r.sinResultado)} siguen sin resultado y {entero.format(r.detenidas)} fueron revocadas o suspendidas. El archivo no trae las que no recibieron ninguna oferta.
                </p>
                <p>
                    No incluye licitaciones privadas, tratos directos ni compras del Congreso Nacional.{" "}
                    <Link href="/metodologia#licitaciones" className={enlace}>Ver la metodología</Link>.
                </p>
                <p className="font-mono text-xs">
                    Fuente: Dirección ChileCompra, <a href={r.fuente} target="_blank" rel="noopener noreferrer" className={enlace}>Datos Abiertos, licitaciones</a> · Publicadas de {periodo} · Archivos actualizados entre el {fecha(r.archivosActualizados.primero)} y el {fecha(r.archivosActualizados.ultimo)}
                </p>
                <ReportarError tablero="Licitaciones" periodo={periodo} />
            </div>
        </div>
    )
}
