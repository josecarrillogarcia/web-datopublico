import type { Metadata } from "next"
import { UrgenciasDashboard } from "@/components/visualizations/UrgenciasDashboard"

export const metadata: Metadata = {
    title: "¿Cómo están las urgencias?",
    description: "Atenciones de urgencia de la red pública por semana, causa y región, según el Ministerio de Salud.",
}

export default function UrgenciasPage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">¿Cómo están las urgencias?</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Cada día, los hospitales y servicios de urgencia públicos informan cuántas atenciones hicieron y por qué. Comparamos la última semana completa con la misma de hace un año.
                </p>
            </div>
            <UrgenciasDashboard />
        </div>
    )
}
