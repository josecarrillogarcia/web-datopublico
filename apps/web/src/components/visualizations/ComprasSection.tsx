import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ComprasDashboard, OrdenCompra } from "@/components/visualizations/ComprasDashboard"
import { Button } from "@/components/ui/Button"

interface ComprasSectionProps {
    titulo: string
    descripcion: string
    sector?: string
}

/** Página de compras públicas. Sin datos, muestra un aviso en vez de cifras. */
export async function ComprasSection({ titulo, descripcion, sector }: ComprasSectionProps) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('datos_mercadopublico')
        .select('codigo, fecha, organismo, monto, moneda, estado, tipo, descripcion, sector, proveedor_rut, proveedor_nombre')
        .order('fecha', { ascending: false })
        .limit(2000)

    if (error) {
        console.error("Error al consultar compras públicas:", error)
    }

    const compras = (data ?? []) as OrdenCompra[]

    return (
        <div className="container mx-auto py-12 px-4">
            <div className="mb-8 max-w-2xl">
                <h1 className="text-4xl tracking-tight">{titulo}</h1>
                <p className="text-lg text-muted-foreground mt-3">{descripcion}</p>
            </div>

            {compras.length > 0 ? (
                <ComprasDashboard initialData={compras} defaultSector={sector} />
            ) : (
                <div className="border rounded-xl bg-card p-8 md:p-10 max-w-2xl" role="status">
                    <h2 className="text-2xl mb-3">Estos datos no están disponibles por ahora</h2>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                        Tenemos un problema con nuestra base de datos de compras públicas. Preferimos no mostrar cifras antes que mostrar cifras que no podemos respaldar. Mientras tanto, puedes consultar la fuente original en Mercado Público.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <Button asChild>
                            <a href="https://www.mercadopublico.cl" target="_blank" rel="noopener noreferrer">Ir a Mercado Público</a>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/metodologia">Ver la metodología</Link>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
