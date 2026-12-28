'use server'

import { revalidatePath } from "next/cache"
import { calcularResumen, type BaseMes, type Decision, type OrdenEnRevision } from "@datopublico/compras"
import { createClient } from "@/lib/supabase/server"

/*
 * El rol se comprueba en la base (supabase/migration_panel_compras.sql): cada
 * función rechaza a quien no corresponda, aunque llame a la acción directamente.
 */

type Resultado = { error?: string }

function actualizarPaginas() {
    for (const ruta of ["/admin/compras", "/datos/compras", "/datos/salud", "/datos/educacion"]) revalidatePath(ruta)
}

async function ejecutar(funcion: string, parametros: Record<string, unknown>): Promise<Resultado> {
    const supabase = await createClient()
    const { error } = await supabase.rpc(funcion, parametros)
    if (error) return { error: error.message }
    actualizarPaginas()
    return {}
}

export async function decidirOrden(mes: string, codigo: string, decision: Decision, motivo: string): Promise<Resultado> {
    if (decision === "excluir" && !motivo.trim()) return { error: "Escribe el motivo: se muestra en la web." }
    return ejecutar("decidir_orden_compras", { p_mes: mes, p_codigo: codigo, p_decision: decision, p_motivo: motivo })
}

/** `version` es la que la persona tenía en pantalla: si los datos cambiaron, la base lo rechaza. */
export async function publicarMes(mes: string, version: number): Promise<Resultado> {
    const supabase = await createClient()
    const [{ data: guardado }, { data: revision }] = await Promise.all([
        supabase.from("compras_meses").select("base").eq("mes", mes).single(),
        supabase.from("compras_revision").select("orden, decision, motivo").eq("mes", mes),
    ])
    if (!guardado || !revision) return { error: "No se pudieron leer los datos del mes." }
    const ordenes = revision.map((r) => ({ ...r.orden, decision: r.decision, motivo: r.motivo }) as OrdenEnRevision)
    const resumen = calcularResumen(guardado.base as BaseMes, ordenes)
    return ejecutar("publicar_compras", { p_mes: mes, p_version: version, p_resumen: resumen })
}

export async function bajarMes(mes: string): Promise<Resultado> {
    return ejecutar("bajar_compras", { p_mes: mes })
}

export async function borrarMes(mes: string): Promise<Resultado> {
    return ejecutar("borrar_compras", { p_mes: mes })
}
