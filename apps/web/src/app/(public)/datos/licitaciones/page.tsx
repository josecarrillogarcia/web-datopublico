import type { Metadata } from "next"
import { LicitacionesDashboard } from "@/components/visualizations/LicitacionesDashboard"
import { LICITACIONES } from "@/lib/licitaciones"

export const metadata: Metadata = {
    title: "¿Quién compite?",
    description: "En cuántas licitaciones públicas del Estado se presentó un solo oferente, por sector, tamaño y rubro, según ChileCompra.",
}

export default function LicitacionesPage() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">¿Quién compite?</h1>
                <p className="text-lg text-muted-foreground mt-3">
                    Cuando el Estado licita, los proveedores presentan ofertas y el organismo elige. Contamos cuántos se presentan en cada licitación pública.
                </p>
            </div>
            <LicitacionesDashboard resumen={LICITACIONES} />
        </div>
    )
}
