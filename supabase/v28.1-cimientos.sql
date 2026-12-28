-- Mitopía v28.1 · Cimientos: conteos para saber dónde se quedan los que llegan, qué juego se repite y qué página nadie
-- abre, y la Carta de Mitopía en el Buzón.
--
-- Sigue sin haber dónde decir quién: la tabla «conteos» es día, clave y cuántos. Lo nuevo son más claves:
--   embudo:mudanza1 … mudanza6   los pasos de la mudanza, el recorrido de la primera hora
--   embudo:semana                quien volvió una semana después de llegar, o más tarde
--   termina:<juego>              una partida que llegó al final
--   repite:<juego>               quien ya lo había jugado y lo empieza otra vez
--   pagina:<página>              una página que alguien abrió
-- Los conteos se borran a los 400 días: alcanza para comparar con el mismo mes del año anterior.
--
-- No borra nada de los jugadores. Se puede correr varias veces. Córrelo después de todos los archivos anteriores y antes
-- de publicar la v28.1 del sitio: sin él, el servidor descarta las claves nuevas y el Buzón no recibe el tema de la Carta.

-- Los pasos de quien llega, en orden. Los que anota el sitio (conteos.js) y los que enseña el Centro de mando.
create or replace function public.mitopia_pasos_de_quien_llega() returns text[]
language sql immutable set search_path = public as $$
  select array['llega', 'cuenta', 'adopta', 'juega', 'regresa', 'semana',
               'mudanza1', 'mudanza2', 'mudanza3', 'mudanza4', 'mudanza5', 'mudanza6'];
$$;

create or replace function public.mitopia_es_conteo(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(case when p like 'embudo:%' then substr(p, 8) = any (mitopia_pasos_de_quien_llega())
                       else p ~ '^(juego|termina|repite|lugar|tienda|pagina):[a-z0-9_-]{1,40}$' end, false);
$$;

-- Los pasos del embudo se suman al día en que la persona llegó (p_llegada), no al día en que dio el paso.
create or replace function public.anota_conteos(p_claves text[], p_llegada date default null) returns void
language plpgsql security definer set search_path = public as $$
declare hoy date := mitopia_hoy(); llegada date := case when p_llegada between hoy - 60 and hoy + 1 then p_llegada else hoy end;
begin
  if coalesce(cardinality(p_claves), 0) not between 1 and 20 then return; end if;
  insert into conteos(dia, clave, n)
  select case when c like 'embudo:%' then llegada else hoy end, c, 1
  from (select distinct unnest(p_claves) c) x
  where mitopia_es_conteo(c)
    -- 900 claves distintas al día: caben todas las páginas, lugares, tiendas y juegos, y no caben inventos sin fin
    and ((select count(*) from conteos where dia = hoy) < 900 or exists (select 1 from conteos where dia = hoy and clave = c))
  on conflict (dia, clave) do update set n = least(conteos.n + 1, 10000000);
  delete from conteos where dia < hoy - 400;
end $$;

-- De los que llegaron en esos días, cuántos dieron cada paso.
create or replace function public.adm_embudo(p_dias int default 30) returns json
language plpgsql stable security definer set search_path = public as $$
declare desde date := mitopia_hoy() - greatest(1, least(coalesce(p_dias, 30), 90));
begin
  perform mitopia_exige_admin();
  return (select json_agg(json_build_object('paso', paso, 'n', (select coalesce(sum(c.n), 0) from conteos c where c.clave = 'embudo:' || paso and c.dia > desde)) order by i)
          from unnest(mitopia_pasos_de_quien_llega()) with ordinality u(paso, i));
end $$;

-- ---------- El Buzón recibe recados sobre la Carta de Mitopía ----------
alter table public.buzon drop constraint if exists buzon_tema_check;
alter table public.buzon add constraint buzon_tema_check
  check (tema in ('juegos', 'tierras', 'mitpets', 'plaza', 'tiendas', 'clubes', 'mapa', 'celular', 'carta'));

-- ---------- Permisos: los mismos de antes ----------
revoke all on function public.mitopia_pasos_de_quien_llega() from public, anon, authenticated;
revoke all on function public.mitopia_es_conteo(text) from public, anon, authenticated;
revoke all on function public.anota_conteos(text[], date) from public;
grant execute on function public.anota_conteos(text[], date) to anon, authenticated;
revoke all on function public.adm_embudo(int) from public, anon;
grant execute on function public.adm_embudo(int) to authenticated;
