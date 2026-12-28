-- Mitopía v28.4 · El taller: los dibujos que JROV sube desde el Centro de mando.
--
-- Un dibujo llega a un almacén privado («taller») y espera ahí, sin que nadie más lo vea. Al aprobarlo, sus tamaños finales
-- se copian al almacén público («dibujos») y `mundo_vigente()` avisa qué archivo del sitio cambia por cuál. Retirarlo
-- devuelve el dibujo de antes. Solo la administración puede subir, aprobar o retirar.
--
-- No borra datos. Se puede correr varias veces. Córrelo ANTES de publicar la v28.4 del sitio; el sitio anterior sigue
-- funcionando igual, porque no lee la clave nueva de `mundo_vigente()`.

create table if not exists public.dibujos (
  pieza       text primary key check (pieza ~ '^[a-z0-9][a-z0-9_-]{1,89}$'),
  nombre      text not null check (char_length(nombre) between 1 and 120),
  archivo     text not null default '' check (char_length(archivo) <= 160),        -- cómo se llamaba en su computadora
  original    text not null check (original ~ '^[a-z0-9_-]+/[a-z0-9-]+\.(webp|png)$'),
  ancho       int  not null check (ancho between 16 and 8192),
  alto        int  not null check (alto between 16 and 8192),
  subido      timestamptz not null default now(),
  por_aprobar boolean not null default true,
  aprobado    timestamptz,
  vigente     jsonb,                                                              -- { original, archivo, ancho, alto } del último aprobado
  muestras    jsonb not null default '{}'::jsonb                                  -- { archivo del sitio: su lugar en «dibujos» }
);
comment on table public.dibujos is 'Dibujos que JROV sube desde el Centro de mando. Solo se leen y se cambian con las funciones adm_dibujo*.';
alter table public.dibujos enable row level security;
revoke all on public.dibujos from public, anon, authenticated;

-- ---------- Los dos almacenes ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('taller',  'taller',  false, 15728640, array['image/webp', 'image/png']),
  ('dibujos', 'dibujos', true,   6291456, array['image/webp', 'image/png'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "taller: solo la administración" on storage.objects;
create policy "taller: solo la administración" on storage.objects for all to authenticated
  using (bucket_id in ('taller', 'dibujos') and (select public.es_admin()))
  with check (bucket_id in ('taller', 'dibujos') and (select public.es_admin()));

-- ---------- Las órdenes del Centro de mando ----------
create or replace function public.adm_dibujos() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(d order by d.subido desc), '[]'::json) from dibujos d);
end $$;

-- Llegó un dibujo. Si la pieza ya tenía uno aprobado, ese sigue a la vista hasta que se apruebe el nuevo.
-- Devuelve la ruta del que estaba esperando, para quitarlo del almacén; la del aprobado se queda.
create or replace function public.adm_dibujo_guarda(p_pieza text, p_nombre text, p_archivo text, p_original text, p_ancho int, p_alto int) returns json
language plpgsql security definer set search_path = public as $$
declare v_antes text;
begin
  perform mitopia_exige_admin();
  if split_part(p_original, '/', 1) <> p_pieza then
    raise exception 'El dibujo no está en la carpeta de su pieza' using errcode = '22023'; end if;
  select original into v_antes from dibujos where pieza = p_pieza and original is distinct from vigente->>'original';
  insert into dibujos (pieza, nombre, archivo, original, ancho, alto)
  values (p_pieza, p_nombre, left(coalesce(p_archivo, ''), 160), p_original, p_ancho, p_alto)
  on conflict (pieza) do update set nombre = excluded.nombre, archivo = excluded.archivo, original = excluded.original,
    ancho = excluded.ancho, alto = excluded.alto, subido = now(), por_aprobar = true;
  return json_build_object('sobra', nullif(v_antes, p_original));
end $$;

create or replace function public.mitopia_muestras_validas(p_pieza text, p jsonb) returns boolean
language sql immutable set search_path = public as $$
  select jsonb_typeof(p) = 'object'
    and (select count(*) from jsonb_object_keys(p)) <= 12
    and not exists (select 1 from jsonb_each(p) m
      where m.key !~ '^img/[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*\.(webp|png|svg)$'
         or jsonb_typeof(m.value) <> 'string'
         or m.value #>> '{}' !~ '^[a-z0-9_-]+/[a-z0-9-]+\.(webp|png)$'
         or split_part(m.value #>> '{}', '/', 1) <> p_pieza);
$$;

-- Aprobar. Con muestras, el dibujo sale en su lugar; sin ellas, queda guardado para la versión que estrene su lugar.
create or replace function public.adm_dibujo_aprueba(p_pieza text, p_muestras jsonb default '{}'::jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare v dibujos;
begin
  perform mitopia_exige_admin();
  if not mitopia_muestras_validas(p_pieza, p_muestras) then
    raise exception 'Alguno de los archivos del dibujo no es válido' using errcode = '22023'; end if;
  select * into v from dibujos where pieza = p_pieza for update;
  if not found then raise exception 'Ese dibujo ya no está en el taller' using errcode = 'P0001'; end if;
  update dibujos set por_aprobar = false, aprobado = now(), muestras = p_muestras,
    vigente = jsonb_build_object('original', v.original, 'archivo', v.archivo, 'ancho', v.ancho, 'alto', v.alto) where pieza = p_pieza;
  return json_build_object(
    'original', nullif(v.vigente->>'original', v.original),
    'muestras', (select coalesce(json_agg(value), '[]'::json) from jsonb_each_text(v.muestras)
                 where value not in (select value from jsonb_each_text(p_muestras))));
end $$;

-- Descartar el que espera. Si la pieza ya tenía uno aprobado, ese se queda como estaba; si no, la pieza vuelve a faltar.
create or replace function public.adm_dibujo_descarta(p_pieza text) returns json
language plpgsql security definer set search_path = public as $$
declare v dibujos;
begin
  perform mitopia_exige_admin();
  select * into v from dibujos where pieza = p_pieza and por_aprobar for update;
  if not found then return json_build_object('original', null); end if;
  if v.vigente is null then
    delete from dibujos where pieza = p_pieza;
  else
    update dibujos set por_aprobar = false, original = v.vigente->>'original', archivo = v.vigente->>'archivo',
      ancho = (v.vigente->>'ancho')::int, alto = (v.vigente->>'alto')::int where pieza = p_pieza;
  end if;
  return json_build_object('original', v.original);
end $$;

-- Retirar: vuelve el dibujo de antes. Devuelve lo que hay que quitar de cada almacén.
create or replace function public.adm_dibujo_retira(p_pieza text) returns json
language plpgsql security definer set search_path = public as $$
declare v dibujos;
begin
  perform mitopia_exige_admin();
  delete from dibujos where pieza = p_pieza returning * into v;
  if v.pieza is null then return json_build_object('originales', '[]'::json, 'muestras', '[]'::json); end if;
  return json_build_object('originales', (select json_agg(distinct o) from unnest(array[v.original, v.vigente->>'original']) o where o is not null),
    'muestras', (select coalesce(json_agg(value), '[]'::json) from jsonb_each_text(v.muestras)));
end $$;

-- ---------- Lo que pregunta el sitio ----------
create or replace function public.mitopia_dibujos_vigentes() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(m.key, m.value), '{}'::jsonb) from dibujos d, jsonb_each(d.muestras) m where d.aprobado is not null;
$$;

create or replace function public.mundo_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'hora',          now(),
    'silencio',      silencio_vigente(),
    'aviso',         aviso_vigente(),
    'tema',          tema_vigente(),
    'mantenimiento', mantenimiento_vigente(),
    'apagados',      mitopia_ajuste('apagados'),
    'palancas',      mitopia_ajuste('palancas'),
    'destacados',    mitopia_ajuste('destacados'),
    'doble',         (select json_build_object('juegos', bool_or(datos->>'en' in ('juegos', 'ambos')), 'ruedas', bool_or(datos->>'en' in ('ruedas', 'ambos')), 'hasta', max(hasta))
                      from eventos where tipo = 'doble' and now() >= desde and now() < hasta having count(*) > 0),
    'dibujos',       mitopia_dibujos_vigentes());
$$;

-- ---------- Permisos ----------
do $$ declare f text; begin
  foreach f in array array['mitopia_muestras_validas(text, jsonb)', 'mitopia_dibujos_vigentes()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['adm_dibujos()', 'adm_dibujo_guarda(text, text, text, text, int, int)', 'adm_dibujo_aprueba(text, jsonb)', 'adm_dibujo_descarta(text)', 'adm_dibujo_retira(text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  execute 'revoke all on function public.mundo_vigente() from public';
  execute 'grant execute on function public.mundo_vigente() to anon, authenticated';
end $$;
