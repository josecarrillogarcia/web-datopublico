import type { Metadata } from "next"
import { IncendiosDashboard } from "@/components/visualizations/IncendiosDashboard"

export const metadata: Metadata = {
    title: "Incendios y bosques",
    description: "Cómo viene la temporada de incendios forestales, cuánto se gasta en combatirlos y cuánto bosque tiene Chile, según Conaf, DIPRES y ChileCompra.",
}

export default function IncendiosPage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">Incendios y bosques</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Cómo viene la temporada de incendios forestales, cuánto gasta el Estado en combatirlos y cuánto bosque hay en cada región.
                </p>
            </div>
            <IncendiosDashboard />
        </div>
    )
}
