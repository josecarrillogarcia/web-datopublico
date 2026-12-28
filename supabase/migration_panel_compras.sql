-- Panel de compras públicas (/admin/compras). Ejecutar después de migration_permisos.sql.
--
-- compras_meses y compras_revision guardan el borrador y solo las ve el equipo.
-- compras_publicadas tiene lo que lee la web. Nadie escribe directo en las
-- tablas: todo pasa por las funciones de abajo, que comprueban el rol y dejan
-- registro en audit_logs.

begin;

create table if not exists public.compras_meses (
  mes text primary key check (mes ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  base jsonb not null,
  -- Sube con cada carga o decisión. Al publicar se compara, para que nadie
  -- publique totales calculados con datos que ya cambiaron.
  version integer not null default 1,
  cargado_en timestamptz not null default now()
);

create table if not exists public.compras_revision (
  mes text not null references public.compras_meses (mes) on delete cascade,
  codigo text not null,
  orden jsonb not null,
  decision text not null default 'pendiente' check (decision in ('pendiente', 'incluir', 'excluir')),
  motivo text,
  decidido_por uuid references auth.users (id) on delete set null,
  decidido_en timestamptz,
  primary key (mes, codigo),
  check (decision <> 'excluir' or length(trim(coalesce(motivo, ''))) > 0)
);

create table if not exists public.compras_publicadas (
  mes text primary key references public.compras_meses (mes),
  resumen jsonb not null,
  version integer not null,
  publicado_en timestamptz not null default now()
);

alter table public.compras_meses enable row level security;
alter table public.compras_revision enable row level security;
alter table public.compras_publicadas enable row level security;

revoke all on public.compras_meses, public.compras_revision, public.compras_publicadas from anon, authenticated;
grant select on public.compras_meses, public.compras_revision to authenticated;
grant select on public.compras_publicadas to anon, authenticated;

drop policy if exists "Editores ven borradores" on public.compras_meses;
create policy "Editores ven borradores" on public.compras_meses for select to authenticated
  using (public.has_role(auth.uid(), 'editor'));
drop policy if exists "Editores ven la revisión" on public.compras_revision;
create policy "Editores ven la revisión" on public.compras_revision for select to authenticated
  using (public.has_role(auth.uid(), 'editor'));
drop policy if exists "Leer compras publicadas" on public.compras_publicadas;
create policy "Leer compras publicadas" on public.compras_publicadas for select using (true);

-- La usa la carga mensual. Reemplaza el borrador del mes y conserva las
-- decisiones de una persona, salvo que haya cambiado el monto de la orden.
-- No toca compras_publicadas.
create or replace function public.guardar_borrador_compras(p_base jsonb, p_revision jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_mes text := p_base ->> 'mes';
begin
  insert into public.compras_meses (mes, base) values (v_mes, p_base)
  on conflict (mes) do update
    set base = excluded.base, version = public.compras_meses.version + 1, cargado_en = now();

  delete from public.compras_revision r
  where r.mes = v_mes
    and not exists (select 1 from jsonb_array_elements(p_revision) o where o ->> 'codigo' = r.codigo);

  insert into public.compras_revision as r (mes, codigo, orden, decision, motivo)
  select v_mes, o ->> 'codigo', o - 'decision' - 'motivo', o ->> 'decision', o ->> 'motivo'
  from jsonb_array_elements(p_revision) o
  on conflict (mes, codigo) do update set
    orden = excluded.orden,
    decision = case when r.decidido_en is not null and r.orden -> 'monto' = excluded.orden -> 'monto'
      then r.decision else excluded.decision end,
    motivo = case when r.decidido_en is not null and r.orden -> 'monto' = excluded.orden -> 'monto'
      then r.motivo else excluded.motivo end,
    decidido_por = case when r.orden -> 'monto' = excluded.orden -> 'monto' then r.decidido_por end,
    decidido_en = case when r.orden -> 'monto' = excluded.orden -> 'monto' then r.decidido_en end;
end;
$$;

create or replace function public.decidir_orden_compras(p_mes text, p_codigo text, p_decision text, p_motivo text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.has_role(auth.uid(), 'editor') then
    raise exception 'No tienes permiso para revisar compras.';
  end if;

  -- Primero el mes: así dos personas no se cruzan con una publicación.
  update public.compras_meses set version = version + 1 where mes = p_mes;
  update public.compras_revision set
    decision = p_decision,
    motivo = case when p_decision = 'excluir' then trim(p_motivo) end,
    decidido_por = case when p_decision <> 'pendiente' then auth.uid() end,
    decidido_en = case when p_decision <> 'pendiente' then now() end
  where mes = p_mes and codigo = p_codigo;
  if not found then raise exception 'La orden % no está en revisión.', p_codigo; end if;

  insert into public.audit_logs (user_id, action, entity, entity_id, details)
  values (auth.uid(), 'update', 'compras_orden', p_codigo,
    jsonb_build_object('mes', p_mes, 'decision', p_decision, 'motivo', p_motivo));
end;
$$;

create or replace function public.publicar_compras(p_mes text, p_version integer, p_resumen jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_version integer;
begin
  if not public.has_role(auth.uid(), 'editor') then
    raise exception 'No tienes permiso para publicar compras.';
  end if;

  select version into v_version from public.compras_meses where mes = p_mes for update;
  if v_version is null then raise exception 'No hay datos de %.', p_mes; end if;
  if v_version <> p_version or p_resumen ->> 'mes' is distinct from p_mes then
    raise exception 'Los datos cambiaron mientras los revisabas. Actualiza la página e inténtalo de nuevo.';
  end if;
  if exists (select 1 from public.compras_revision where mes = p_mes and decision = 'pendiente') then
    raise exception 'Quedan órdenes por revisar.';
  end if;

  insert into public.compras_publicadas (mes, resumen, version) values (p_mes, p_resumen, p_version)
  on conflict (mes) do update
    set resumen = excluded.resumen, version = excluded.version, publicado_en = now();

  insert into public.audit_logs (user_id, action, entity, entity_id)
  values (auth.uid(), 'publish', 'compras_mes', p_mes);
end;
$$;

create or replace function public.bajar_compras(p_mes text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.has_role(auth.uid(), 'editor') then
    raise exception 'No tienes permiso para bajar compras.';
  end if;
  delete from public.compras_publicadas where mes = p_mes;
  if not found then raise exception '% no está publicado.', p_mes; end if;
  insert into public.audit_logs (user_id, action, entity, entity_id)
  values (auth.uid(), 'unpublish', 'compras_mes', p_mes);
end;
$$;

create or replace function public.borrar_compras(p_mes text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Solo un administrador puede borrar un mes.';
  end if;
  if exists (select 1 from public.compras_publicadas where mes = p_mes) then
    raise exception 'Primero baja el mes de la web.';
  end if;
  delete from public.compras_meses where mes = p_mes;
  if not found then raise exception 'No hay datos de %.', p_mes; end if;
  insert into public.audit_logs (user_id, action, entity, entity_id)
  values (auth.uid(), 'delete', 'compras_mes', p_mes);
end;
$$;

revoke execute on function
  public.guardar_borrador_compras(jsonb, jsonb),
  public.decidir_orden_compras(text, text, text, text),
  public.publicar_compras(text, integer, jsonb),
  public.bajar_compras(text),
  public.borrar_compras(text)
from public, anon, authenticated;
grant execute on function public.guardar_borrador_compras(jsonb, jsonb) to service_role;
grant execute on function
  public.decidir_orden_compras(text, text, text, text),
  public.publicar_compras(text, integer, jsonb),
  public.bajar_compras(text),
  public.borrar_compras(text)
to authenticated;

commit;
