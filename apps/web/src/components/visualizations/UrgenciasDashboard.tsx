import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { LineaSemanal } from "@/components/visualizations/LineaSemanal"
import { cambio, enlace, entero, fecha, rango } from "@/lib/formato"
import { URGENCIAS, causa, type Cambio } from "@/lib/urgencias"
import { ReportarError } from "@/components/layout/ReportarError"

function Tabla({ filas, columna }: { filas: Cambio[]; columna: string }) {
    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="border-b text-left">
                    <th className="py-2 font-medium">{columna}</th>
                    <th className="py-2 pl-3 font-medium text-right">Atenciones</th>
                    <th className="py-2 pl-3 font-medium text-right">Frente a un año antes</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {filas.map((f) => (
                    <tr key={f.nombre}>
                        <td className="py-2">{f.nombre}</td>
                        <td className="py-2 pl-3 font-mono text-right">{entero.format(f.atenciones)}</td>
                        <td className="py-2 pl-3 text-right whitespace-nowrap">{cambio(f.atenciones, f.anterior)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

/** Semanas de respiratorias del año en curso y del anterior, alineadas por el mismo día de la semana. */
function seriesRespiratorias() {
    const puntos = URGENCIAS.semanas.map((s) => ({ desde: s.desde, valor: s.respiratorias }))
    const corte = puntos.length - puntos.filter((p) => p.desde >= `${URGENCIAS.hasta.slice(0, 4)}-01-05`).length
    const actual = puntos.slice(corte)
    return { actual, anterior: puntos.slice(corte - 52, corte) }
}

export function UrgenciasDashboard() {
    const u = URGENCIAS
    const total = causa("Todas las atenciones")
    const respiratorias = causa("Respiratorias")
    const influenza = causa("Influenza")
    const semana = rango(u.desde, u.hasta)
    const indicadores = [
        { nombre: "Atenciones de urgencia", valor: total },
        { nombre: "Por causas respiratorias", valor: respiratorias },
        { nombre: "Por influenza", valor: influenza },
    ]

    return (
        <div className="space-y-6">
            <p className="text-xl leading-relaxed max-w-3xl">
                En la semana del {semana}, {entero.format((respiratorias.atenciones / total.atenciones) * 100)} de cada 100 atenciones de urgencia fueron por causas respiratorias. Son {cambio(respiratorias.atenciones, respiratorias.anterior)} que en la misma semana del año anterior.
            </p>

            <div className="grid gap-4 md:grid-cols-3">
                {indicadores.map((i) => (
                    <Card key={i.nombre}>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">{i.nombre}</CardTitle></CardHeader>
                        <CardContent>
                            <div className="text-2xl font-mono font-bold">{entero.format(i.valor.atenciones)}</div>
                            <p className="text-xs text-muted-foreground mt-1">{cambio(i.valor.atenciones, i.valor.anterior)}: hace un año fueron {entero.format(i.valor.anterior)}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Urgencias respiratorias, semana a semana</CardTitle>
                    <CardDescription>Pasa el cursor o el dedo por el gráfico para ver cada semana.</CardDescription>
                </CardHeader>
                <CardContent><LineaSemanal {...seriesRespiratorias()} titulo="Atenciones de urgencia respiratorias por semana, este año y el anterior" /></CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Por qué se consulta</CardTitle>
                        <CardDescription>Algunas causas están dentro de otras: influenza y neumonía son parte de las respiratorias.</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto"><Tabla columna="Causa" filas={u.causas.filter((c) => c.nombre !== "Todas las atenciones").sort((a, b) => b.atenciones - a.atenciones)} /></CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Respiratorias por región</CardTitle>
                        <CardDescription>De norte a sur.</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto"><Tabla columna="Región" filas={u.regiones} /></CardContent>
                </Card>
            </div>

            <div className="space-y-2 text-sm text-muted-foreground max-w-3xl">
                <p>
                    Son atenciones, no personas: alguien que consulta dos veces cuenta dos veces. Incluye {entero.format(u.establecimientos)} hospitales y servicios de urgencia de la red pública; no incluye clínicas privadas. Los establecimientos pueden corregir sus datos después.{" "}
                    <Link href="/metodologia#urgencias" className={enlace}>Ver la metodología</Link>.
                </p>
                <p className="font-mono text-xs">
                    Fuente: DEIS, Ministerio de Salud, <a href={u.fuente} target="_blank" rel="noopener noreferrer" className={enlace}>Atenciones de urgencia</a> · Semana del {semana} · Archivo actualizado el {fecha(u.archivoActualizado)}
                </p>
                <ReportarError tablero="Urgencias" periodo={semana} />
            </div>
        </div>
    )
}
