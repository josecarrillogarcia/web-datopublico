-- Permisos de la base de datopublico.cl. Se puede ejecutar más de una vez.
-- No borra ni cambia filas: solo reemplaza las políticas de acceso.

begin;

-- 'writer' < 'editor' < 'admin'. Sin perfil, devuelve false.
create or replace function public.has_role(user_id uuid, required_role text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((
    select case p.role
      when 'admin' then true
      when 'editor' then required_role in ('editor', 'writer', 'member', 'user')
      when 'writer' then required_role in ('writer', 'member', 'user')
      when 'member' then required_role in ('member', 'user')
      when 'user' then required_role = 'user'
      else false
    end
    from public.profiles p where p.id = has_role.user_id
  ), false);
$$;

-- Las políticas se suman entre sí: si queda una antigua más amplia, manda esa.
-- Por eso se quitan todas las de estas tablas antes de crear las nuevas.
do $$
declare
  tabla text;
  politica record;
begin
  foreach tabla in array array[
    'profiles', 'noticias', 'estudios', 'contact_messages', 'site_settings', 'audit_logs',
    'datos_mercadopublico', 'licitaciones', 'proveedores', 'organismos'
  ] loop
    if to_regclass('public.' || tabla) is null then continue; end if;
    execute format('alter table public.%I enable row level security', tabla);
    for politica in select policyname from pg_policies where schemaname = 'public' and tablename = tabla loop
      execute format('drop policy %I on public.%I', politica.policyname, tabla);
    end loop;
  end loop;

  -- Perfiles: cada persona ve el suyo; solo un admin ve los demás y cambia roles.
  -- La fila la crea el disparador handle_new_user, no el navegador.
  create policy "Ver el perfil propio o, si es admin, todos" on public.profiles
    for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
  create policy "Solo admin cambia perfiles" on public.profiles
    for update to authenticated
    using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

  if to_regclass('public.noticias') is not null then
    create policy "Leer noticias publicadas" on public.noticias for select using (is_published);
    create policy "El equipo gestiona noticias" on public.noticias for all to authenticated
      using (public.has_role(auth.uid(), 'writer')) with check (public.has_role(auth.uid(), 'writer'));
  end if;

  if to_regclass('public.estudios') is not null then
    create policy "Leer estudios publicados" on public.estudios for select using (is_published);
    create policy "Editores gestionan estudios" on public.estudios for all to authenticated
      using (public.has_role(auth.uid(), 'editor')) with check (public.has_role(auth.uid(), 'editor'));
  end if;

  if to_regclass('public.contact_messages') is not null then
    create policy "Enviar un mensaje" on public.contact_messages for insert to anon, authenticated
      with check (status = 'unread' and length(name) <= 200 and length(email) <= 320
        and length(subject) <= 300 and length(message) <= 10000);
    create policy "Editores leen mensajes" on public.contact_messages for select to authenticated
      using (public.has_role(auth.uid(), 'editor'));
    create policy "Editores marcan mensajes" on public.contact_messages for update to authenticated
      using (public.has_role(auth.uid(), 'editor')) with check (public.has_role(auth.uid(), 'editor'));
  end if;

  if to_regclass('public.site_settings') is not null then
    create policy "Leer configuración" on public.site_settings for select using (true);
    create policy "Solo admin cambia configuración" on public.site_settings for update to authenticated
      using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
  end if;

  if to_regclass('public.audit_logs') is not null then
    create policy "Solo admin lee el registro" on public.audit_logs for select to authenticated
      using (public.has_role(auth.uid(), 'admin'));
    create policy "El equipo anota lo que hace" on public.audit_logs for insert to authenticated
      with check (user_id = auth.uid() and public.has_role(auth.uid(), 'writer'));
  end if;

  -- Tablas de la carga antigua: quedan cerradas, sin política. No tienen montos
  -- confiables y la web ya no las lee.
end $$;

-- Imágenes: antes podía subir cualquier persona con sesión.
drop policy if exists "Authenticated Upload" on storage.objects;
drop policy if exists "El equipo sube imágenes" on storage.objects;
create policy "El equipo sube imágenes" on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and public.has_role(auth.uid(), 'writer'));

commit;
