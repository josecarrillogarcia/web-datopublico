import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras públicas" }

export default function ComprasPage() {
    return (
        <ComprasSection
            titulo="Compras públicas"
            descripcion="Qué compra el Estado, a quién y por cuánto, según las órdenes de compra de Mercado Público."
        />
    )
}
