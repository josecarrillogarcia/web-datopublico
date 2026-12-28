import type { Metadata } from "next"
import { PresupuestoDashboard } from "@/components/visualizations/PresupuestoDashboard"
import { PRESUPUESTO } from "@/lib/presupuesto"

export const metadata: Metadata = {
    title: "¿Dónde va la plata?",
    description: "Cuánto ha gastado cada ministerio en el año, en qué y qué parte de su presupuesto lleva, según DIPRES.",
}

export default function PresupuestoPage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">¿Dónde va la plata?</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Cuánto ha gastado cada ministerio este año, en qué y qué parte de su presupuesto lleva, según la Dirección de Presupuestos.
                </p>
            </div>
            <PresupuestoDashboard resumen={PRESUPUESTO} />
        </div>
    )
}
