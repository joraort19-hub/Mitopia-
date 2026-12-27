-- ============================================================
--  Mitopía · Botellas al mar
--  (uso de objetos O8, aprobado por JROV el 27 de diciembre de 2026)
--
--  En el muelle de Ciudad Coralina, un jugador lanza al mar un objeto de su colección para que otro lo pesque.
--
--  1) `botellas`: las botellas que están en el mar y las que ya alguien pescó.
--  2) `botella_lanzar`: el objeto sale de la partida guardada de quien lo lanza (el servidor revisa que lo tenga)
--     y queda en el mar.
--  3) `botella_pescar`: quien ya lanzó la suya recibe la botella de otro jugador, de rareza parecida y que no sea
--     de un objeto que ya tiene. Si en el mar no hay ninguna así, contesta «vacía» y el sitio le da la botella de
--     un habitante de Mitopía.
--  4) `botellas_noticias`: a quien lanzó, le cuenta quién pescó sus botellas (una sola vez por botella).
--
--  Una botella no lleva texto escrito por nadie: su nota es un número, y el sitio lo cambia por una de sus frases.
--  Lleva, eso sí, la historia de la pieza (viajes, duelos, si salió añeja): el sitio que la recibe la revisa
--  renglón por renglón contra sus propias listas antes de guardarla.
--
--  Va antes que el sitio de esta versión: el sitio anterior no usa nada de esto, y el nuevo, mientras estas reglas
--  no estén puestas, manda las botellas a los habitantes de Mitopía.
--  No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores.
-- ============================================================

-- ---------- 1) Las botellas ----------
create table if not exists public.botellas (
  id       bigint generated always as identity primary key,
  de       uuid not null references public.perfiles(id) on delete cascade,
  objeto   text not null check (objeto ~ '^[a-z0-9_-]{1,48}$'),
  nivel    smallint not null check (nivel between 1 and 11),                  -- la rareza del objeto, del 1 al 11
  nota     smallint not null default 0 check (nota between 0 and 12),         -- 0: sin nota; las frases las tiene el sitio
  historia jsonb not null default '{}'::jsonb check (jsonb_typeof(historia) = 'object' and pg_column_size(historia) <= 6000),
  lanzada  timestamptz not null default now(),
  para     uuid references public.perfiles(id) on delete set null,
  pescada  timestamptz,
  vista    boolean not null default false,                                     -- quien la lanzó ya supo que la pescaron
  constraint botellas_no_la_propia check (para is null or para <> de)
);
create index if not exists botellas_en_el_mar on public.botellas (nivel, lanzada) where pescada is null;
create index if not exists botellas_de   on public.botellas (de, lanzada desc);
create index if not exists botellas_para on public.botellas (para, pescada desc);
alter table public.botellas enable row level security;
-- Nadie la lee ni la escribe directamente: todo pasa por las funciones de abajo.
revoke all on public.botellas from anon, authenticated;

-- Quien tiene la cuenta en pausa no lanza botellas (la misma regla que los regalos y los trueques).
create or replace trigger zz_suspension before insert on public.botellas for each row execute function public.mitopia_suspension();
-- Quien tiene la partida en revisión tampoco, si el servidor ya trae esa regla (llegó con el Centro de mando).
do $$ begin
  if to_regprocedure('public.mitopia_en_revision()') is not null then
    create or replace trigger zz_congelado before insert on public.botellas for each row execute function public.mitopia_en_revision();
  end if;
end $$;

-- Las botellas que un jugador puede lanzar, y las que puede pescar, en 24 horas. El sitio deja 3 por día de
-- calendario; aquí caben dos días seguidos, para que quien juega de noche y de madrugada no tope con el servidor.
create or replace function public.botellas_tope() returns int
language sql immutable set search_path = public as $$ select 6 $$;
revoke all on function public.botellas_tope() from public, anon, authenticated;

-- ---------- 2) Lanzar ----------
-- Contesta { ok, version } y la partida guardada queda sin ese objeto. Con la cuenta familiar sin intercambios
-- contesta { ok: false, motivo: 'familiar' } y no cambia nada: el sitio manda esa botella a un habitante.
create or replace function public.botella_lanzar(p_objeto text, p_nivel int, p_nota int default 0, p_historia jsonb default '{}'::jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; d jsonb; n int;
        nota int := coalesce(p_nota, 0); historia jsonb := coalesce(p_historia, '{}'::jsonb);
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_objeto is null or p_objeto !~ '^[a-z0-9_-]{1,48}$' or p_nivel is null or p_nivel not between 1 and 11
     or nota not between 0 and 12 or jsonb_typeof(historia) <> 'object' or pg_column_size(historia) > 6000 then
    raise exception 'Esa botella no se puede lanzar' using errcode = '22023';
  end if;
  if mitopia_familiar(yo, 'trueques') then return json_build_object('ok', false, 'motivo', 'familiar'); end if;
  select count(*) into n from botellas where de = yo and lanzada > now() - interval '1 day';
  if n >= botellas_tope() then raise exception 'Ya lanzaste muchas botellas hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  if jsonb_typeof(d->'owned') is distinct from 'array' or not (d->'owned') ? p_objeto then
    raise exception 'Ese objeto no está en tu partida guardada' using errcode = 'P0001';
  end if;
  d := jsonb_set(d, '{owned}', (d->'owned') - p_objeto);
  if jsonb_typeof(d->'galeria') = 'array' then d := jsonb_set(d, '{galeria}', (d->'galeria') - p_objeto); end if;
  insert into botellas(de, objeto, nivel, nota, historia) values (yo, p_objeto, p_nivel, nota, historia);
  update partidas set datos = d, version = version + 1, actualizado = now() where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1);
end $$;
revoke all on function public.botella_lanzar(text, int, int, jsonb) from public, anon;
grant execute on function public.botella_lanzar(text, int, int, jsonb) to authenticated;

-- ---------- 3) Pescar ----------
-- `p_nivel` es la rareza de la botella que el jugador lanzó: el mar le devuelve una parecida (a lo más dos niveles
-- de distancia), primero la más cercana y, entre iguales, la que lleva más tiempo en el agua.
-- Contesta { ok, version, botella: { objeto, nivel, nota, historia, de, lanzada } } y la partida guardada queda con
-- ese objeto; o { ok, vacia: true } si no hay botella para él (no hay ninguna parecida, o ya pescó tantas como
-- lanzó). Nadie pesca más botellas de las que ha lanzado.
create or replace function public.botella_pescar(p_nivel int)
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; d jsonb; b public.botellas; lanzadas int; pescadas int; n int;
        vacia constant json := json_build_object('ok', true, 'vacia', true);
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_nivel is null or p_nivel not between 1 and 11 then raise exception 'Esa botella no se puede pescar' using errcode = '22023'; end if;
  if mitopia_familiar(yo, 'trueques') then return json_build_object('ok', false, 'motivo', 'familiar'); end if;
  select count(*) into lanzadas from botellas where de = yo;
  select count(*) into pescadas from botellas where para = yo;
  if pescadas >= lanzadas then return vacia; end if;
  select count(*) into n from botellas where para = yo and pescada > now() - interval '1 day';
  if n >= botellas_tope() then return vacia; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  if jsonb_typeof(d->'owned') is distinct from 'array' then d := jsonb_set(d, '{owned}', '[]'::jsonb); end if;
  select * into b from botellas t
   where t.pescada is null and t.de <> yo and abs(t.nivel - p_nivel) <= 2 and not (d->'owned') ? t.objeto
   order by abs(t.nivel - p_nivel), t.lanzada, t.id
   limit 1 for update skip locked;
  if not found then return vacia; end if;
  update botellas set para = yo, pescada = now() where id = b.id;
  d := jsonb_set(d, '{owned}', (d->'owned') || to_jsonb(b.objeto));
  update partidas set datos = d, version = version + 1, actualizado = now() where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'botella', json_build_object(
    'objeto', b.objeto, 'nivel', b.nivel, 'nota', b.nota, 'historia', b.historia,
    'de', (select nick from perfiles where id = b.de), 'lanzada', b.lanzada));
end $$;
revoke all on function public.botella_pescar(int) from public, anon;
grant execute on function public.botella_pescar(int) to authenticated;

-- ---------- 4) Las noticias del mar ----------
-- Contesta { en_el_mar: cuántas botellas de otros esperan en el agua, pescadas: [{ objeto, por }] } con las
-- botellas del jugador que alguien pescó desde la última vez que preguntó. `por` es el nombre de quien la pescó
-- (null si esa cuenta ya no existe).
create or replace function public.botellas_noticias()
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); pescadas json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  with nuevas as (
    update botellas set vista = true where de = yo and pescada is not null and not vista
    returning objeto, para, pescada
  )
  select coalesce(json_agg(json_build_object('objeto', n.objeto, 'por', (select nick from perfiles where id = n.para)) order by n.pescada), '[]'::json)
    into pescadas from nuevas n;
  return json_build_object('en_el_mar', (select count(*) from botellas where pescada is null and de <> yo), 'pescadas', pescadas);
end $$;
revoke all on function public.botellas_noticias() from public, anon;
grant execute on function public.botellas_noticias() to authenticated;
