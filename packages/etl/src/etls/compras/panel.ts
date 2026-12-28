/** Deja un mes como borrador en el panel. Nunca publica ni cambia lo publicado. */

import type { BaseMes, OrdenEnRevision } from '@datopublico/compras';
import { getSupabasePrimary } from '../../config/supabase.js';

export async function guardarBorrador(base: BaseMes, revision: OrdenEnRevision[]): Promise<void> {
  // Una sola función en la base: se guarda todo el mes o nada.
  const { error } = await getSupabasePrimary().rpc('guardar_borrador_compras', { p_base: base, p_revision: revision });
  if (error) throw new Error(`No se pudo guardar ${base.mes} en el panel: ${error.message}`);
}
