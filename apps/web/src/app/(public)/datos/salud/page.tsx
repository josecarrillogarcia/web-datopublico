import type { Metadata } from "next"
import { ComprasSection } from "@/components/visualizations/ComprasSection"

export const metadata: Metadata = { title: "Compras en salud" }

/** Publicar en el panel actualiza la página al instante; esto es un respaldo. */
export const revalidate = 3600

export default function SaludPage() {
    return (
        <ComprasSection
            titulo="Compras en salud"
            descripcion="Órdenes de compra de hospitales, servicios de salud y otros organismos del sector, según Mercado Público."
            sector="Salud"
        />
    )
}
