"use client"

import { useState } from "react"
import { entero } from "@/lib/formato"

export interface Punto { desde: string; valor: number }
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

const diaMes = (iso: string) => `${Number(iso.slice(8, 10))} de ${MESES[Number(iso.slice(5, 7)) - 1]}`

/** Dos años de una serie semanal, superpuestos semana a semana. */
export function LineaSemanal({ anterior, actual, titulo }: { anterior: Punto[]; actual: Punto[]; titulo: string }) {
    const [semana, setSemana] = useState<number | null>(null)
    const largo = Math.max(anterior.length, actual.length)
    const paso = 40_000
    const techo = Math.ceil(Math.max(...anterior.map((p) => p.valor), ...actual.map((p) => p.valor)) / paso) * paso
    // Posiciones en porcentaje: el gráfico se estira y los textos conservan su tamaño.
    const x = (i: number) => (i / (largo - 1)) * 100
    const y = (v: number) => 100 - (v / techo) * 100
    const trazo = (puntos: Punto[]) => puntos.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(p.valor).toFixed(2)}`).join("")
    const anios = [anterior[0].desde.slice(0, 4), actual[actual.length - 1].desde.slice(0, 4)]
    const inicioDeMes = actual.flatMap((p, i) => (Number(p.desde.slice(8, 10)) <= 7 && i > 0 ? [{ i, mes: Number(p.desde.slice(5, 7)) - 1 }] : []))

    const mover = (evento: React.PointerEvent<HTMLDivElement>) => {
        const caja = evento.currentTarget.getBoundingClientRect()
        const i = Math.round(((evento.clientX - caja.left) / caja.width) * (largo - 1))
        setSemana(Math.min(largo - 1, Math.max(0, i)))
    }
    const visible = semana ?? actual.length - 1

    return (
        <figure>
            <figcaption className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground mb-2">
                <span className="flex items-center gap-2"><span className="w-4 h-0.5 bg-primary" />{anios[1]}{actual[visible] && <>: <span className="font-mono text-foreground">{entero.format(actual[visible].valor)}</span></>}</span>
                <span className="flex items-center gap-2"><span className="w-4 h-0.5 bg-muted-foreground/60" />{anios[0]}{anterior[visible] && <>: <span className="font-mono text-foreground">{entero.format(anterior[visible].valor)}</span></>}</span>
                <span>Semana del {diaMes((actual[visible] ?? anterior[visible]).desde)}</span>
            </figcaption>
            <div className="pl-14 pr-2 pt-2 pb-6">
                <div className="relative h-56 md:h-72 touch-pan-y" role="img" aria-label={titulo} onPointerMove={mover} onPointerLeave={() => setSemana(null)}>
                    {Array.from({ length: techo / paso + 1 }, (_, k) => k * paso).map((v) => (
                        <div key={v} className="absolute inset-x-0 border-t" style={{ top: `${y(v)}%` }}>
                            <span className="absolute right-full mr-2 -translate-y-1/2 whitespace-nowrap font-mono text-[11px] text-muted-foreground">{v ? `${v / 1000} mil` : 0}</span>
                        </div>
                    ))}
                    {inicioDeMes.filter((_, k) => k % 2 === 0).map(({ i, mes }) => (
                        <span key={i} className="absolute top-full mt-1.5 -translate-x-1/2 text-[11px] text-muted-foreground" style={{ left: `${x(i)}%` }}>{MESES[mes]}</span>
                    ))}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
                        <path d={trazo(anterior)} fill="none" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-muted-foreground/60" />
                        <path d={trazo(actual)} fill="none" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-primary" />
                    </svg>
                    {semana !== null && <div className="absolute inset-y-0 border-l border-muted-foreground/60" style={{ left: `${x(semana)}%` }} />}
                    {[{ punto: anterior[visible], color: "bg-muted-foreground" }, { punto: actual[visible], color: "bg-primary" }].map(({ punto, color }) => punto && (
                        <span key={color} className={`absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${color}`} style={{ left: `${x(visible)}%`, top: `${y(punto.valor)}%` }} />
                    ))}
                </div>
            </div>
        </figure>
    )
}
