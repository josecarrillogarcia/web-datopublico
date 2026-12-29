import type { Metadata } from "next"
import { FutbolDashboard } from "@/components/visualizations/FutbolDashboard"

export const metadata: Metadata = {
    title: "La plata del fútbol",
    description: "Ingresos, resultados y deudas de las sociedades que administran Colo-Colo, la U y la UC, y los clubes que la CMF sancionó por no informar a tiempo.",
}

export default function FutbolPage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">La plata del fútbol</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Cuánto ganan, cuánto deben y cuánto pierden los clubes que administran sociedades anónimas, según lo que informan a la CMF.
                </p>
            </div>
            <FutbolDashboard />
        </div>
    )
}
