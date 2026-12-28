import type { Niveles } from "@/lib/simce"
import { entero } from "@/lib/formato"

const NIVELES = [
    { clave: "insuficiente", nombre: "Insuficiente", color: "bg-primary" },
    { clave: "elemental", nombre: "Elemental", color: "bg-primary/50" },
    { clave: "adecuado", nombre: "Adecuado", color: "bg-primary/20" },
] as const

export function LeyendaNiveles() {
    return (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            {NIVELES.map((n) => (
                <li key={n.clave} className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-[3px] ${n.color}`} aria-hidden="true" />{n.nombre}
                </li>
            ))}
        </ul>
    )
}

/** Barra de 100 estudiantes, repartidos en los tres niveles de aprendizaje. */
export function BarraNiveles({ nombre, niveles }: { nombre: string; niveles: Niveles }) {
    return (
        <li className="py-3">
            <p className="mb-2">{nombre}</p>
            <div className="flex gap-0.5 h-3" aria-hidden="true">
                {NIVELES.map((n) => (
                    <div key={n.clave} className={`first:rounded-l-[4px] last:rounded-r-[4px] ${n.color}`} style={{ width: `${niveles[n.clave]}%` }} title={`${n.nombre}: ${entero.format(niveles[n.clave])}%`} />
                ))}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
                {NIVELES.map((n, i) => (
                    <span key={n.clave}>{i > 0 && " · "}{n.nombre} <span className="font-mono text-foreground">{entero.format(niveles[n.clave])}%</span></span>
                ))}
            </p>
        </li>
    )
}
