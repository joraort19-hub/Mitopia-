-- ============================================================
--  Mitopía v23.1 · Tema del portal para todos (lo fija JROV)
--  Desde el Centro de mando, JROV puede poner un tema para todo el mundo,
--  por ejemplo en un evento. Dos modos:
--    'forzar'  = todos lo ven, aunque hayan elegido otro (al terminar,
--                cada quien vuelve al suyo);
--    'omision' = solo lo ven quienes no han elegido tema.
--  Se valida EN EL SERVIDOR: solo las cuentas de `admins` pueden cambiarlo.
--  Se puede repetir sin perder datos; no borra tablas, políticas ni disparadores.
-- ============================================================

create table if not exists public.tema_global (
  id      bigint generated always as identity primary key,
  piel    text not null check (piel in ('principal', 'bosque', 'aurora', 'real', 'nevada', 'nochebuena', 'jengibre', 'clasico', 'auto')),
  modo    text not null default 'forzar' check (modo in ('forzar', 'omision')),
  desde   timestamptz not null default now(),
  hasta   timestamptz,
  creado  timestamptz not null default now()
);
create index if not exists tema_global_creado on public.tema_global (creado desc);
alter table public.tema_global enable row level security;
revoke all on public.tema_global from anon, authenticated;

-- cualquiera lo lee (tenga cuenta o no): solo el tema vigente, nada más
create or replace function public.tema_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'piel', piel, 'modo', modo, 'hasta', hasta)
  from tema_global where desde <= now() and (hasta is null or hasta > now()) order by creado desc limit 1;
$$;
revoke all on function public.tema_vigente() from public;
grant execute on function public.tema_vigente() to anon, authenticated;

-- JROV pone o quita el tema (p_piel vacío = quitarlo; p_horas 0 = hasta que lo quite)
create or replace function public.adm_tema(p_piel text, p_modo text default 'forzar', p_horas int default 0) returns json
language plpgsql security definer set search_path = public as $$
declare v text := btrim(coalesce(p_piel, ''));
begin
  perform mitopia_exige_admin();
  update tema_global set hasta = now() where hasta is null or hasta > now();
  if v = '' then return json_build_object('ok', true, 'tema', null); end if;
  if v not in ('principal', 'bosque', 'aurora', 'real', 'nevada', 'nochebuena', 'jengibre', 'clasico', 'auto') then
    raise exception 'Tema desconocido' using errcode = '22023';
  end if;
  insert into tema_global(piel, modo, hasta) values (v, case when p_modo = 'omision' then 'omision' else 'forzar' end,
    case when coalesce(p_horas, 0) > 0 then now() + make_interval(hours => least(p_horas, 24 * 60)) end);
  return json_build_object('ok', true, 'tema', tema_vigente());
end $$;

create or replace function public.adm_temas() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (select id, piel, modo, desde, hasta, creado from tema_global order by creado desc limit 10) x);
end $$;

revoke all on function public.adm_tema(text, text, int) from public, anon;
grant execute on function public.adm_tema(text, text, int) to authenticated;
revoke all on function public.adm_temas() from public, anon;
grant execute on function public.adm_temas() to authenticated;
