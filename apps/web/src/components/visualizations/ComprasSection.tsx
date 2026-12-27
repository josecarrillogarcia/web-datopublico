import { ComprasDashboard } from "@/components/visualizations/ComprasDashboard"
import { leerMeses } from "@/lib/compras"

interface ComprasSectionProps {
    titulo: string
    descripcion: string
    sector?: string
}

export async function ComprasSection({ titulo, descripcion, sector }: ComprasSectionProps) {
    const meses = await leerMeses()

    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">{titulo}</h1>
                <p className="text-lg text-muted-foreground mt-3">{descripcion}</p>
            </div>
            {meses.length > 0
                ? <ComprasDashboard meses={meses} sectorInicial={sector} />
                : <p className="text-muted-foreground">Por ahora no hay meses publicados.</p>}
        </div>
    )
}
