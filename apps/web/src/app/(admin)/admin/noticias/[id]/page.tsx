import { notFound } from "next/navigation"
import { FormularioContenido } from "@/components/admin/FormularioContenido"
import { desdeBase } from "@/lib/contenidos"
import { createClient } from "@/lib/supabase/server"

export default async function EditarPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data } = await supabase.from("noticias").select("*").eq("id", id).single()
    if (!data) notFound()
    return <FormularioContenido key={id} tipo="noticias" inicial={desdeBase("noticias", data)} />
}
