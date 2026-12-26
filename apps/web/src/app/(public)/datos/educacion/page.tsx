import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras en educación" }

export default function EducacionPage() {
    return (
        <ComprasSection
            titulo="Compras en educación"
            descripcion="Órdenes de compra de servicios locales de educación, universidades estatales y otros organismos educativos, según Mercado Público. No incluye las compras de los municipios."
            sector="Educación"
        />
    )
}
