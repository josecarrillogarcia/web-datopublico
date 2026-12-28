import { FormularioContenido } from "@/components/admin/FormularioContenido"
import { fichaVacia } from "@/lib/contenidos"

export default function NuevoPage() {
    return <FormularioContenido tipo="estudios" inicial={fichaVacia("estudios")} />
}
