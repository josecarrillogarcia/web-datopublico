import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras en educación" }

/** Publicar en el panel actualiza la página al instante; esto es un respaldo. */
export const revalidate = 3600

export default function EducacionPage() {
    return (
        <ComprasSection
            titulo="Compras en educación"
            descripcion="Órdenes de compra de servicios locales de educación, universidades estatales y otros organismos educativos, según Mercado Público. No incluye las compras de los municipios."
            sector="Educación"
        />
    )
}
