import { FormularioContenido } from "@/components/admin/FormularioContenido"
import { fichaVacia } from "@/lib/contenidos"

export default function NuevoPage() {
    return <FormularioContenido tipo="noticias" inicial={fichaVacia("noticias")} />
}
