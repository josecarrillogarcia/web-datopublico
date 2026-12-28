"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { BarraNiveles, LeyendaNiveles } from "@/components/visualizations/NivelesSimce"
import { cambio, entero, pesos } from "@/lib/formato"
import type { DatosComuna } from "@/lib/comunas"

const PRUEBAS = [
    ["lect4b", "4° básico, lectura"], ["mate4b", "4° básico, matemática"],
    ["lect8b", "8° básico, lectura"], ["mate8b", "8° básico, matemática"],
    ["lect2m", "II medio, lectura"], ["mate2m", "II medio, matemática"],
]
/** Con pocos casos, un porcentaje cambia mucho por azar. */
const MINIMO_RESPIRATORIAS = 50
const MINIMO_LICITACIONES = 20

function Dato({ valor, texto }: { valor: string; texto: string }) {
    return (
        <div>
            <div className="text-2xl font-mono font-bold">{valor}</div>
            <p className="text-sm text-muted-foreground mt-1">{texto}</p>
        </div>
    )
}

interface Props {
    comunas: DatosComuna[]
    regiones: string[]
    semana: string
    anioSimce: number
    anioFondo: number
    periodoLicitaciones: string
}

export function BuscadorComuna({ comunas, regiones, semana, anioSimce, anioFondo, periodoLicitaciones }: Props) {
    const [codigo, setCodigo] = useState(13101)
    const c = comunas.find((x) => x.codigo === codigo)!
    const simce = PRUEBAS.filter(([clave]) => c.simce[clave])

    return (
        <div className="space-y-6">
            <div className="max-w-md">
                <label htmlFor="comuna" className="block text-sm font-medium mb-2">Elige tu comuna</label>
                <select
                    id="comuna"
                    value={codigo}
                    onChange={(e) => setCodigo(Number(e.target.value))}
                    className="w-full h-12 rounded-md border bg-card px-3 text-base focus-visible:outline-2 focus-visible:outline-primary"
                >
                    {regiones.map((region) => (
                        <optgroup key={region} label={region}>
                            {comunas.filter((x) => x.region === region).map((x) => <option key={x.codigo} value={x.codigo}>{x.nombre}</option>)}
                        </optgroup>
                    ))}
                </select>
            </div>

            <h2 className="text-3xl" aria-live="polite">{c.nombre} <span className="text-lg text-muted-foreground font-sans">Región: {c.region}</span></h2>

            <div className="grid gap-6 lg:grid-cols-2 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Educación</CardTitle>
                        <CardDescription>Resultados Simce {anioSimce} de los colegios de la comuna, de cada 100 estudiantes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {simce.length > 0 ? (
                            <>
                                <LeyendaNiveles />
                                <ul className="mt-3 divide-y">
                                    {simce.map(([clave, nombre]) => {
                                        const [insuficiente, elemental, adecuado] = c.simce[clave]
                                        return <BarraNiveles key={clave} nombre={nombre} niveles={{ insuficiente, elemental, adecuado }} />
                                    })}
                                </ul>
                            </>
                        ) : <p className="text-muted-foreground">La Agencia de Calidad de la Educación no informa resultados para esta comuna.</p>}
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Urgencias</CardTitle>
                            <CardDescription>Atenciones en los servicios públicos que están en la comuna, semana del {semana}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {c.urgencias ? (
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Dato valor={entero.format(c.urgencias[0])} texto="atenciones de urgencia" />
                                    <Dato
                                        valor={entero.format(c.urgencias[1])}
                                        texto={`por causas respiratorias${c.urgencias[2] >= MINIMO_RESPIRATORIAS ? `: ${cambio(c.urgencias[1], c.urgencias[2])} que un año antes` : ""}`}
                                    />
                                </div>
                            ) : <p className="text-muted-foreground">Ningún servicio de urgencia de esta comuna informó atenciones esa semana.</p>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Fondo Común Municipal</CardTitle>
                            <CardDescription>Plata que las comunas juntan y se reparte entre ellas, con más peso para las que tienen menos ingresos.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {c.fondo
                                ? <Dato valor={pesos(c.fondo[1])} texto={`recibió en ${anioFondo}: ${cambio(c.fondo[1], c.fondo[0])} que en ${anioFondo - 1}, sin descontar inflación`} />
                                : <p className="text-muted-foreground">La Tesorería no informa un monto para esta comuna.</p>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Compras de la municipalidad</CardTitle>
                            <CardDescription>Licitaciones públicas adjudicadas, {periodoLicitaciones}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {c.licitaciones ? (
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Dato valor={entero.format(c.licitaciones[0])} texto="licitaciones adjudicadas" />
                                    <Dato
                                        valor={entero.format(c.licitaciones[1])}
                                        texto={`con un solo oferente${c.licitaciones[0] >= MINIMO_LICITACIONES ? `: ${entero.format((c.licitaciones[1] / c.licitaciones[0]) * 100)} de cada 100` : ""}. No prueba una irregularidad`}
                                    />
                                </div>
                            ) : <p className="text-muted-foreground">No encontramos licitaciones adjudicadas por esta municipalidad en el periodo.</p>}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
