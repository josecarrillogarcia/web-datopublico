import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { BarraNiveles, LeyendaNiveles } from "@/components/visualizations/NivelesSimce"
import { enlace, entero, fecha } from "@/lib/formato"
import { SIMCE } from "@/lib/simce"
import { ReportarError } from "@/components/layout/ReportarError"

const buscar = (grado: string, prueba: string) => SIMCE.resultados.find((r) => r.grado === grado && r.prueba === prueba)!

export function SimceDashboard() {
    const { resultados, anio } = SIMCE
    const media = buscar("II medio", "Matemática")
    const [bajo, alto] = [media.porGrupo[0], media.porGrupo[4]]
    const conHistoria = resultados.filter((r) => r.historia.length > 0)
    const anios = [...conHistoria[0].historia.map((h) => h.anio), anio]

    return (
        <div className="space-y-6">
            <p className="text-xl leading-relaxed max-w-3xl">
                En matemática de II medio, {entero.format(media.niveles.insuficiente)} de cada 100 estudiantes quedaron en el nivel más bajo. Llegaron al más alto {entero.format(bajo.adecuado)} de cada 100 en los colegios del grupo socioeconómico bajo y {entero.format(alto.adecuado)} de cada 100 en los del alto.
            </p>

            <Card>
                <CardHeader>
                    <CardTitle>Dónde queda cada grado</CardTitle>
                    <CardDescription>De cada 100 estudiantes que rindieron en {anio}, cuántos hay en cada nivel de aprendizaje.</CardDescription>
                </CardHeader>
                <CardContent>
                    <LeyendaNiveles />
                    <ul className="mt-3 grid gap-x-10 md:grid-cols-2">
                        {resultados.map((r) => <BarraNiveles key={r.grado + r.prueba} nombre={`${r.grado}, ${r.prueba.toLowerCase()}`} niveles={r.niveles} />)}
                    </ul>
                    <p className="mt-4 text-sm text-muted-foreground max-w-3xl">
                        «Adecuado» significa que el estudiante logró lo que se espera para su grado; «elemental», que lo logró en parte; «insuficiente», que no demuestra los conocimientos más básicos.
                    </p>
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2 items-start">
                {["4° básico", "II medio"].map((grado) => (
                    <Card key={grado}>
                        <CardHeader>
                            <CardTitle>Matemática de {grado}, según el grupo del colegio</CardTitle>
                            <CardDescription>La Agencia clasifica cada colegio por la educación y los ingresos de las familias.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <LeyendaNiveles />
                            <ul className="mt-3 divide-y">
                                {buscar(grado, "Matemática").porGrupo.map((g) => <BarraNiveles key={g.grupo} nombre={`Grupo ${g.grupo.toLowerCase()}`} niveles={g} />)}
                            </ul>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Puntaje promedio</CardTitle>
                    <CardDescription>La Agencia no considera estadísticamente significativos los cambios entre 2024 y {anio}. En 8° básico no hay prueba en 2023 ni 2024.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <table className="w-full max-w-2xl text-sm">
                        <thead>
                            <tr className="border-b text-left">
                                <th className="py-2 font-medium">Prueba</th>
                                {anios.map((a) => <th key={a} className="py-2 pl-4 font-mono font-medium text-right">{a}</th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {resultados.map((r) => (
                                <tr key={r.grado + r.prueba}>
                                    <td className="py-2">{r.grado}, {r.prueba.toLowerCase()}</td>
                                    {anios.map((a) => (
                                        <td key={a} className="py-2 pl-4 font-mono text-right">
                                            {a === anio ? r.promedio : r.historia.find((h) => h.anio === a)?.promedio ?? "–"}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            <Card className="border-primary/40">
                <CardHeader><CardTitle>Lo que viene: la PAES</CardTitle></CardHeader>
                <CardContent className="max-w-3xl leading-relaxed">
                    Los resultados de la prueba de admisión a la universidad se publican el <a href="https://demre.cl/noticias/2026-04-08-difusion-calendario-admision-2027" target="_blank" rel="noopener noreferrer" className={enlace}>4 de enero de 2027 a las 8:00</a>. Los sumaremos a esta sección cuando el DEMRE libere sus datos abiertos.
                </CardContent>
            </Card>

            <div className="space-y-2 text-sm text-muted-foreground max-w-3xl">
                <p>
                    El Simce mide lectura y matemática, no todo lo que hace un colegio. Por eso no publicamos listas de establecimientos. Puedes ver los resultados de tu comuna en <Link href="/datos/comunas" className={enlace}>Tu comuna</Link>.{" "}
                    <Link href="/metodologia#simce" className={enlace}>Ver la metodología</Link>.
                </p>
                <p className="font-mono text-xs">
                    Fuente: Agencia de Calidad de la Educación, <a href={SIMCE.fuente} target="_blank" rel="noopener noreferrer" className={enlace}>bases de datos Simce {anio}</a> · Versión del {fecha(SIMCE.versionBase)}
                </p>
                <ReportarError tablero="Simce" periodo={String(anio)} />
            </div>
        </div>
    )
}
