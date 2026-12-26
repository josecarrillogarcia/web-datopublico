import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras públicas" }

export default function ComprasPage() {
    return (
        <ComprasSection
            titulo="Compras públicas"
            descripcion="Las últimas órdenes de compra del Estado que registramos desde Mercado Público, por organismo y sector."
        />
    )
}
