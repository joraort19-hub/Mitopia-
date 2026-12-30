-- Mitopía v30.3 · Los cuatro temas que dibujó JROV (Retazos, Noche de cine, Maquinitas y Cielo de globos) en el Centro de mando.
--
-- La lista de temas queda en un solo lugar, mitopia_es_tema(): de ahí la toman el tema para todos, su tabla y los eventos.
-- Si el sitio todavía no tiene uno de la lista, pinta el principal.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v27.1.2-centro.sql.

create or replace function public.mitopia_es_tema(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p in ('principal', 'bosque', 'aurora', 'real', 'nevada', 'nochebuena', 'jengibre', 'retazos', 'cine', 'maquinitas', 'globos', 'clasico', 'auto'), false);
$$;

alter table public.tema_global drop constraint if exists tema_global_piel_check;
alter table public.tema_global add constraint tema_global_piel_check check (public.mitopia_es_tema(piel));

-- JROV pone o quita el tema (p_piel vacío = quitarlo; p_horas 0 = hasta que lo quite)
create or replace function public.adm_tema(p_piel text, p_modo text default 'forzar', p_horas int default 0) returns json
language plpgsql security definer set search_path = public as $$
declare v text := btrim(coalesce(p_piel, ''));
begin
  perform mitopia_exige_admin();
  update tema_global set hasta = now() where hasta is null or hasta > now();
  if v = '' then return json_build_object('ok', true, 'tema', null); end if;
  if not mitopia_es_tema(v) then raise exception 'Tema desconocido' using errcode = '22023'; end if;
  insert into tema_global(piel, modo, hasta) values (v, case when p_modo = 'omision' then 'omision' else 'forzar' end,
    case when coalesce(p_horas, 0) > 0 then now() + make_interval(hours => least(p_horas, 24 * 60)) end);
  return json_build_object('ok', true, 'tema', tema_vigente());
end $$;

-- Los permisos de siempre.
revoke all on function public.mitopia_es_tema(text) from public, anon, authenticated;
revoke all on function public.adm_tema(text, text, int) from public, anon;
grant execute on function public.adm_tema(text, text, int) to authenticated;
