import { ComprasDashboard } from "@/components/visualizations/ComprasDashboard"
import { MESES } from "@/lib/compras"

interface ComprasSectionProps {
    titulo: string
    descripcion: string
    sector?: string
}

export function ComprasSection({ titulo, descripcion, sector }: ComprasSectionProps) {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">{titulo}</h1>
                <p className="text-lg text-muted-foreground mt-3">{descripcion}</p>
            </div>
            <ComprasDashboard meses={MESES} sectorInicial={sector} />
        </div>
    )
}
