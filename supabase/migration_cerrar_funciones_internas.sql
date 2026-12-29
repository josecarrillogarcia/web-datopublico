-- Cierra funciones internas que hoy cualquiera puede llamar por la API (/rest/v1/rpc/...).
-- No cambia tablas, políticas ni datos. Se puede deshacer con los GRANT del final.
-- Aplicada en producción el 2026-12-28.

begin;

-- 1. handle_new_user: solo la usa el trigger on_auth_user_created de auth.users.
--    El trigger sigue funcionando sin este permiso.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. is_active_member: ninguna política, vista, función ni pantalla de la web la usa.
--    Queda solo para service_role (los ETL).
revoke execute on function public.is_active_member(uuid) from public, anon, authenticated;

-- 3. has_role: todas las políticas que la usan son para usuarios con sesión,
--    así que la necesitan "authenticated", pero no las visitas anónimas.
revoke execute on function public.has_role(uuid, text) from public, anon;
grant execute on function public.has_role(uuid, text) to authenticated;

commit;

-- Para deshacer:
-- grant execute on function public.handle_new_user() to anon, authenticated;
-- grant execute on function public.is_active_member(uuid) to anon, authenticated;
-- grant execute on function public.has_role(uuid, text) to anon;
