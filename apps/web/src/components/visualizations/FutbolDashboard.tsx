import Link from "next/link"
import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { cambio, enlace, fecha, pesos } from "@/lib/formato"
import { CONSULTA_CMF, OBLIGACIONES_CMF, SANCIONES, SOCIEDADES } from "@/lib/futbol"
import { ReportarError } from "@/components/layout/ReportarError"

const externo = { target: "_blank", rel: "noopener noreferrer", className: enlace }

/** "Ganancia de $5.095 millones" o "Pérdida de $730 millones". */
const resultado = (n: number) => (n < 0 ? `Pérdida de ${pesos(-n)}` : `Ganancia de ${pesos(n)}`)
const enLista = (nombres: string[]) => (nombres.length < 2 ? nombres.join("") : `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`)

function Titulo({ children }: { children: ReactNode }) {
    return <h2 className="text-2xl tracking-tight pt-6">{children}</h2>
}

function Fuente({ children }: { children: ReactNode }) {
    return <p className="font-mono text-xs text-muted-foreground">Fuente: {children}</p>
}

function Anual() {
    return (
        <table className="w-full min-w-[40rem] text-sm">
            <thead>
                <tr className="border-b text-left">
                    <th className="py-2 font-medium">Club</th>
                    <th className="py-2 pl-3 font-medium text-right">Ingresos 2025</th>
                    <th className="py-2 pl-3 font-medium text-right">Ingresos 2024</th>
                    <th className="py-2 pl-3 font-medium">Resultado 2025</th>
                    <th className="py-2 pl-3 font-medium">Resultado 2024</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {SOCIEDADES.map((s) => (
                    <tr key={s.rut}>
                        <td className="py-2">
                            {s.club}
                            <span className="block text-xs text-muted-foreground">{s.sociedad}</span>
                        </td>
                        <td className="py-2 pl-3 font-mono text-right">{pesos(s.anual[2025].ingresos)}</td>
                        <td className="py-2 pl-3 font-mono text-right text-muted-foreground">{pesos(s.anual[2024].ingresos)}</td>
                        <td className="py-2 pl-3 font-mono">{resultado(s.anual[2025].resultado)}</td>
                        <td className="py-2 pl-3 font-mono text-muted-foreground">{resultado(s.anual[2024].resultado)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

function Balance() {
    return (
        <table className="w-full min-w-[34rem] text-sm">
            <thead>
                <tr className="border-b text-left">
                    <th className="py-2 font-medium">Club</th>
                    <th className="py-2 pl-3 font-medium text-right">Lo que debe (pasivos)</th>
                    <th className="py-2 pl-3 font-medium text-right">Patrimonio</th>
                    <th className="py-2 pl-3 font-medium text-right">Caja</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {SOCIEDADES.map((s) => (
                    <tr key={s.rut}>
                        <td className="py-2">{s.club}</td>
                        <td className="py-2 pl-3 font-mono text-right">{pesos(s.anual[2025].pasivos)}</td>
                        <td className="py-2 pl-3 font-mono text-right">{pesos(s.anual[2025].patrimonio)}</td>
                        <td className="py-2 pl-3 font-mono text-right">{pesos(s.anual[2025].efectivo)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

function Septiembre() {
    return (
        <table className="w-full min-w-[40rem] text-sm">
            <thead>
                <tr className="border-b text-left">
                    <th className="py-2 font-medium">Club</th>
                    <th className="py-2 pl-3 font-medium text-right">Ingresos 2026</th>
                    <th className="py-2 pl-3 font-medium text-right">Mismo período 2025</th>
                    <th className="py-2 pl-3 font-medium">Resultado 2026</th>
                    <th className="py-2 pl-3 font-medium">Mismo período 2025</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {SOCIEDADES.map((s) => (
                    <tr key={s.rut}>
                        <td className="py-2">{s.club}</td>
                        <td className="py-2 pl-3 font-mono text-right">{pesos(s.septiembre[2026].ingresos)}</td>
                        <td className="py-2 pl-3 font-mono text-right text-muted-foreground">{pesos(s.septiembre[2025].ingresos)}</td>
                        <td className="py-2 pl-3 font-mono">{resultado(s.septiembre[2026].resultado)}</td>
                        <td className="py-2 pl-3 font-mono text-muted-foreground">{resultado(s.septiembre[2025].resultado)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

function Fichas({ cual }: { cual: "fuenteAnual" | "fuenteSeptiembre" }) {
    return (
        <>
            {SOCIEDADES.map((s, i) => (
                <span key={s.rut}>
                    {i > 0 && " · "}
                    <a href={s[cual]} {...externo}>{s.sociedad}</a>
                </span>
            ))}
        </>
    )
}

export function FutbolDashboard() {
    const [mayor] = SOCIEDADES.toSorted((a, b) => b.anual[2025].ingresos - a.anual[2025].ingresos)
    const conPerdida2025 = SOCIEDADES.filter((s) => s.anual[2025].resultado < 0).map((s) => s.club)
    const subieron2026 = SOCIEDADES.filter((s) => s.septiembre[2026].ingresos > s.septiembre[2025].ingresos).map((s) => s.club)
    const notas = SOCIEDADES.flatMap((s) => (s.nota ? [s.nota] : []))
    const consulta = fecha(CONSULTA_CMF)

    return (
        <div className="space-y-6">
            <p className="text-xl leading-relaxed max-w-3xl">
                En 2025, {mayor.club} fue el club con más ingresos de los tres: {pesos(mayor.anual[2025].ingresos)}, {cambio(mayor.anual[2025].ingresos, mayor.anual[2024].ingresos)} que en 2024.{" "}
                {conPerdida2025.length > 0 ? `${enLista(conPerdida2025)} cerró el año con pérdida.` : "Los tres cerraron el año con ganancia."}
            </p>
            <p className="max-w-3xl leading-relaxed">
                Estos tres clubes los administran sociedades anónimas que tienen acciones en la bolsa. Por eso entregan sus estados financieros a la Comisión para el Mercado Financiero (CMF) cada tres meses, y la CMF los publica.
            </p>

            <Titulo>El año 2025</Titulo>
            <Card>
                <CardHeader>
                    <CardTitle>Ingresos y resultado de cada año</CardTitle>
                    <CardDescription>Ingresos de la actividad del club, como entradas, televisión y auspicios. El resultado es lo que queda después de todos los gastos e impuestos.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto"><Anual /></CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Cómo quedaron al 31 de diciembre de 2025</CardTitle>
                    <CardDescription>Los pasivos son todo lo que la sociedad debe: a bancos, proveedores, jugadores, otros clubes y el fisco. La caja es el efectivo disponible ese día.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto"><Balance /></CardContent>
            </Card>
            {notas.map((n) => (
                <p key={n} className="max-w-3xl text-sm text-muted-foreground">{n}</p>
            ))}
            <Fuente>CMF, estados financieros a diciembre de 2025: <Fichas cual="fuenteAnual" /> · consultados el {consulta}</Fuente>

            <Titulo>2026, de enero a septiembre</Titulo>
            <p className="max-w-3xl leading-relaxed">
                {subieron2026.length === 0
                    ? "Ninguno de los tres tuvo más ingresos que en los mismos meses de 2025."
                    : `${enLista(subieron2026)} ${subieron2026.length === 1 ? "fue el único que tuvo" : "tuvieron"} más ingresos que en los mismos meses de 2025.`}{" "}
                El año todavía no termina, así que estas cifras no se comparan con las del año completo.
            </p>
            <Card>
                <CardHeader>
                    <CardTitle>Nueve meses contra nueve meses</CardTitle>
                    <CardDescription>Acumulado del 1 de enero al 30 de septiembre de cada año.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto"><Septiembre /></CardContent>
            </Card>
            <Fuente>CMF, estados financieros a septiembre de 2026: <Fichas cual="fuenteSeptiembre" /> · consultados el {consulta}</Fuente>

            <Titulo>Los clubes que no entregaron a tiempo</Titulo>
            <p className="max-w-3xl leading-relaxed">
                Todos los clubes profesionales, aunque no estén en la bolsa, deben enviar a la CMF su balance anual dentro de los cuatro meses siguientes al cierre del año, y un informe cada tres meses. Estos son los que la CMF sancionó por no hacerlo a tiempo.
            </p>
            {SANCIONES.map((s) => (
                <Card key={s.fecha}>
                    <CardHeader>
                        <CardTitle>Sancionados el {fecha(s.fecha)}</CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="py-2 font-medium">Sociedad</th>
                                    <th className="py-2 pl-3 font-medium">Sanción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {s.clubes.map((c) => (
                                    <tr key={c.nombre}>
                                        <td className="py-2">{c.nombre}</td>
                                        <td className="py-2 pl-3 font-mono">{c.sancion}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                    <CardContent className="pt-0">
                        <Fuente>CMF, <a href={s.fuente} {...externo}>comunicado del {fecha(s.fecha)}</a></Fuente>
                    </CardContent>
                </Card>
            ))}
            <Fuente>CMF, <a href={OBLIGACIONES_CMF} {...externo}>qué deben informar las organizaciones deportivas profesionales</a></Fuente>

            <p className="text-sm text-muted-foreground max-w-3xl">
                Las cifras son las que cada sociedad informó a la CMF, sin ajustes por inflación. <Link href="/metodologia#futbol" className={enlace}>Ver la metodología</Link>.
            </p>
            <ReportarError tablero="La plata del fútbol" periodo="estados financieros a septiembre de 2026" />
        </div>
    )
}
