import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { calcularResumen, type BaseMes, type OrdenEnRevision, type ResumenMes } from "@datopublico/compras"
import { PanelCompras, type MesDelPanel } from "@/components/admin/PanelCompras"
import { COMPRAS_DESDE_PANEL } from "@/lib/features"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Compras públicas · Admin" }

export default async function AdminComprasPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect("/login")

    const [perfil, meses, revision, publicadas] = await Promise.all([
        supabase.from("profiles").select("role").eq("id", user.id).single(),
        supabase.from("compras_meses").select("mes, base, version, cargado_en").order("mes", { ascending: false }),
        supabase.from("compras_revision").select("mes, orden, decision, motivo"),
        supabase.from("compras_publicadas").select("mes, resumen, version, publicado_en"),
    ])
    const rol = perfil.data?.role
    if (rol !== "admin" && rol !== "editor") redirect("/unauthorized")

    const error = meses.error ?? revision.error ?? publicadas.error
    if (error) {
        return (
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl tracking-tight">Compras públicas</h1>
                <p className="mt-4 text-destructive">No se pudieron leer los datos: {error.message}</p>
            </div>
        )
    }

    const datos: MesDelPanel[] = meses.data!.map((m) => {
        const ordenes = revision.data!
            .filter((r) => r.mes === m.mes)
            .map((r) => ({ ...r.orden, decision: r.decision, motivo: r.motivo }) as OrdenEnRevision)
            .sort((a, b) => b.monto - a.monto)
        const resumen = calcularResumen(m.base as BaseMes, ordenes)
        const publicada = publicadas.data!.find((p) => p.mes === m.mes)
        const enWeb = publicada?.resumen as ResumenMes | undefined
        return {
            mes: m.mes,
            version: m.version,
            cargadoEn: m.cargado_en,
            hasta: resumen.hasta,
            parcial: resumen.parcial,
            archivoActualizado: resumen.archivoActualizado,
            monto: resumen.grupos.todos.monto,
            cantidad: resumen.grupos.todos.ordenes,
            ordenes,
            publicado: publicada && enWeb ? {
                en: publicada.publicado_en,
                monto: enWeb.grupos.todos.monto,
                cantidad: enWeb.grupos.todos.ordenes,
                alDia: publicada.version === m.version,
            } : null,
        }
    })

    return <PanelCompras meses={datos} esAdmin={rol === "admin"} conectado={COMPRAS_DESDE_PANEL} />
}
