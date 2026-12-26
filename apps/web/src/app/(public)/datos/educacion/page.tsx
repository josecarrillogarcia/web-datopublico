import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras en educación" }

export default function EducacionPage() {
    return (
        <ComprasSection
            titulo="Compras en educación"
            descripcion="Órdenes de compra del sector educación registradas en Mercado Público."
            sector="Educación"
        />
    )
}
