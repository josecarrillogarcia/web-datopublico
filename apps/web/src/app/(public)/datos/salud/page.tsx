import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras en salud" }

export default function SaludPage() {
    return (
        <ComprasSection
            titulo="Compras en salud"
            descripcion="Órdenes de compra del sector salud registradas en Mercado Público."
            sector="Salud"
        />
    )
}
