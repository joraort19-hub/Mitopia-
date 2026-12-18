-- Mitopía v25.1 · Blindaje de la base de datos (revisión de seguridad del 18 de diciembre de 2026).
-- No borra datos ni tablas. Se puede correr varias veces. Córrelo después de todos los archivos anteriores.
--
--  1) Las funciones auxiliares fijan su search_path (nadie puede colarles otra función con el mismo nombre).
--  2) Las funciones de disparador ya no se pueden llamar desde fuera.
--  3) Permisos mínimos: fuera los permisos sobrantes de `eliminados`; quien no tiene cuenta ya no puede leer
--     perfiles, muros ni récords directamente (las tablas públicas se sirven con funciones); las tablas nuevas
--     nacen sin permisos para el público.
--  4) Tiempo real: solo la Plaza se publica (antes también partidas, alertas, reportes, regalos…, aunque las
--     reglas por fila ya impedían leerlas).
--  5) Textos: el muro, la Plaza y el lema pasan por el mismo filtro del chat de clubes (sin groserías, datos
--     personales, enlaces ni contraseñas), ahora también en el servidor.
--  6) Nombres: el nombre de una cuenta ya no se puede cambiar por otro y no se pueden crear cuentas que se
--     hagan pasar por el equipo (JROV, admin, moderador, soporte, Mitopía oficial…).
--  7) La ficha de cuenta que acompaña a la partida tiene tamaño máximo.

-- 1) search_path fijo en todas las funciones de public que aún no lo tenían
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as firma, p.prosrc ~* '\m(crypt|gen_salt|digest|hmac|gen_random_bytes|uuid_generate_v[0-9])\s*\(' as usa_ext
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f'
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}'::text[])) c where c like 'search_path=%')
  loop
    execute format('alter function %s set search_path = %s', f.firma, case when f.usa_ext then 'public, extensions' else 'public' end);
  end loop;
end $$;

-- 3) permisos mínimos
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table public.eliminados from anon;
    revoke select on table public.perfiles, public.muro, public.records from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on table public.eliminados from authenticated;
  end if;
  -- las tablas y secuencias que se creen después nacen sin permisos para el público
  if exists (select 1 from pg_roles where rolname = 'anon') and exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'alter default privileges in schema public revoke all on tables from anon, authenticated';
    execute 'alter default privileges in schema public revoke all on sequences from anon, authenticated';
  end if;
end $$;

-- 4) tiempo real: solo la Plaza (el portal no escucha ninguna otra tabla)
do $$
declare t record;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    for t in select schemaname, tablename from pg_publication_tables
             where pubname = 'supabase_realtime' and schemaname = 'public' and tablename <> 'plaza'
    loop
      execute format('alter publication supabase_realtime drop table %I.%I', t.schemaname, t.tablename);
    end loop;
  end if;
end $$;

-- 5) el filtro de textos también en el muro, la Plaza y el lema
create or replace function public.mitopia_texto_reglas() returns trigger
language plpgsql security definer set search_path = public as $$
declare t text; mal text;
begin
  if tg_table_name = 'plaza' then
    if new.tipo = 'gesto' then               -- un gesto solo lleva el nombre del gesto
      if new.texto not in ('saludo', 'abrazo', 'corazon', 'estrella') then raise exception 'Ese gesto no existe.' using errcode = 'P0001'; end if;
      return new;
    elsif new.tipo <> 'msg' then             -- llegadas y despedidas no llevan texto
      new.texto := ''; return new;
    end if;
    t := new.texto;
  elsif tg_table_name = 'muro' then
    t := new.texto;
  else
    return new;
  end if;
  mal := mitopia_texto_problema(t);
  if mal = 'groserias' then raise exception 'Ese mensaje tiene palabras que no se permiten en Mitopía. Escríbelo de otra forma, con cariño.' using errcode = 'P0001';
  elsif mal in ('datos', 'enlace') then raise exception 'Por tu seguridad no se pueden compartir teléfonos, correos, direcciones, escuelas, apellidos, enlaces ni redes sociales, ni quedar de verse en persona.' using errcode = 'P0001';
  elsif mal = 'clave' then raise exception 'Nunca compartas tu contraseña con nadie, ni siquiera con amigos.' using errcode = 'P0001';
  elsif mal = 'spam' then raise exception 'Demasiadas letras repetidas. Escribe tu mensaje de otra forma.' using errcode = 'P0001';
  elsif mal = 'vacio' then raise exception 'Escribe algo antes de enviar.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.mitopia_texto_reglas() from public;

create or replace trigger yy_texto before insert on public.muro for each row execute function public.mitopia_texto_reglas();
create or replace trigger yy_texto before insert on public.plaza for each row execute function public.mitopia_texto_reglas();

-- 6) reglas del perfil: nombre fijo, nombres del equipo reservados, lema limpio
create or replace function public.mitopia_nick_reservado(p text) returns boolean
language sql immutable set search_path = public as $$
  select n ~ '(jrov|^admin|admin$|administra|moderador|soporte|^staff|staff$|mitopiaoficial|equipomitopia|equipodemitopia|oficialmitopia)'
      or n in ('mitopia', 'sistema', 'oficial', 'mod', 'mods', 'donsabio', 'elgranarbol')
  from (select regexp_replace(translate(lower(coalesce(p, '')), 'áéíóúüñ013457@$!|', 'aeiouunoieastasii'), '[^a-z]', '', 'g') as n) x;
$$;
revoke all on function public.mitopia_nick_reservado(text) from public;

create or replace function public.mitopia_perfil_reglas() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.nick := old.nick;                       -- el nombre de la cuenta no cambia después de creada
  elsif mitopia_nick_reservado(new.nick) and not exists (select 1 from admins where id = new.id)
        and not exists (select 1 from perfiles where id = new.id) then   -- una cuenta que ya existía conserva su nombre
    raise exception 'Ese nombre está reservado para el equipo de Mitopía. Elige otro nombre.' using errcode = 'P0001';
  end if;
  if coalesce(new.lema, '') <> '' and (tg_op = 'INSERT' or new.lema is distinct from old.lema) then
    new.lema := btrim(regexp_replace(regexp_replace(new.lema, '[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e<>]', ' ', 'g'), '\s+', ' ', 'g'));
    if new.lema <> '' and mitopia_texto_problema(new.lema) is not null then
      raise exception 'Ese lema no se puede usar: sin groserías, datos personales, enlaces ni redes sociales.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.mitopia_perfil_reglas() from public;

create or replace trigger perfiles_reglas before insert or update on public.perfiles for each row execute function public.mitopia_perfil_reglas();

-- 7) la ficha de cuenta que viaja con la partida es pequeña
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'partidas_cuenta_tam' and conrelid = 'public.partidas'::regclass) then
    alter table public.partidas add constraint partidas_cuenta_tam check (cuenta is null or pg_column_size(cuenta) <= 4000);
  end if;
end $$;

-- 2) las funciones de disparador y las auxiliares nuevas no se llaman desde fuera (los disparadores siguen funcionando igual)
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as firma from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prorettype = 'trigger'::regtype
  loop
    execute format('revoke all on function %s from public', f.firma);
    if exists (select 1 from pg_roles where rolname = 'anon') then execute format('revoke all on function %s from anon', f.firma); end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then execute format('revoke all on function %s from authenticated', f.firma); end if;
  end loop;
end $$;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on function public.mitopia_nick_reservado(text) from anon; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then revoke all on function public.mitopia_nick_reservado(text) from authenticated; end if;
end $$;
