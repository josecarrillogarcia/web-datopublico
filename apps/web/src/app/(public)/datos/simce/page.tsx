import type { Metadata } from "next"
import { SimceDashboard } from "@/components/visualizations/SimceDashboard"

export const metadata: Metadata = {
    title: "¿Cuánto aprenden?",
    description: "Resultados Simce 2025 de lectura y matemática por grado y grupo socioeconómico, según la Agencia de Calidad de la Educación.",
}

export default function SimcePage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">¿Cuánto aprenden?</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    El Simce muestra cuántos estudiantes logran lo que se espera en lectura y matemática. Aquí están los resultados de 2025, por grado y por grupo socioeconómico.
                </p>
            </div>
            <SimceDashboard />
        </div>
    )
}
