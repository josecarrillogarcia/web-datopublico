import { createClient } from "@supabase/supabase-js"
import type { ResumenMes } from "@datopublico/compras"
import noviembre2026 from "@/data/compras/2026-11.json"
import diciembre2026 from "@/data/compras/2026-12.json"
import { COMPRAS_DESDE_PANEL } from "@/lib/features"

/** Resúmenes que genera `npm run etl:compras`, del más reciente al más antiguo. */
const MESES_DEL_REPOSITORIO = [diciembre2026, noviembre2026] as unknown as ResumenMes[]

/** Meses publicados, del más reciente al más antiguo. */
export async function leerMeses(): Promise<ResumenMes[]> {
    if (!COMPRAS_DESDE_PANEL) return MESES_DEL_REPOSITORIO

    // Sin cookies, para que la página se pueda guardar en caché.
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
    const { data, error } = await supabase
        .from("compras_publicadas")
        .select("resumen")
        .order("mes", { ascending: false })
    // Con un error, Next sigue mostrando la última página que funcionó.
    if (error) throw new Error(`No se pudieron leer las compras publicadas: ${error.message}`)
    return data.map((fila) => fila.resumen as ResumenMes)
}
