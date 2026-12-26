import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras en salud" }

export default function SaludPage() {
    return (
        <ComprasSection
            titulo="Compras en salud"
            descripcion="Órdenes de compra de hospitales, servicios de salud y otros organismos del sector, según Mercado Público."
            sector="Salud"
        />
    )
}
