-- ============================================================
--  Mitopía v27.1 · Moderación que responde y silencio general
--  (mejora 30, aprobada por JROV el 27 de diciembre de 2026)
--
--  1) Cada reporte recibe una respuesta. Quien reportó la ve en el Reglamento, y la respuesta sobrevive aunque la
--     cuenta reportada se elimine.
--  2) El Centro de mando ve los reportes como una cola: primero el que más ha esperado, con los tiempos de respuesta.
--  3) Silencio general: mientras dura, nadie puede escribir texto que lean otros (Plaza, muros, chat de los clubes,
--     notas de regalos y trueques, lemas). Jugar, regalar sin nota y saludar con gestos sigue funcionando. La
--     administración sí puede escribir, para explicar qué pasa.
--
--  Va antes que el sitio de esta versión: el sitio anterior sigue funcionando con estas reglas puestas.
--  Se puede repetir sin perder datos.
-- ============================================================

-- ---------- 1) La respuesta a un reporte ----------
alter table public.reportes add column if not exists sobre_nick      text;
alter table public.reportes add column if not exists respuesta       text;
alter table public.reportes add column if not exists atendido_en     timestamptz;
alter table public.reportes add column if not exists respuesta_vista timestamptz;

-- Si la cuenta reportada se elimina, el reporte se queda: a quien avisó también se le contesta entonces.
alter table public.reportes alter column sobre drop not null;
alter table public.reportes drop constraint if exists reportes_sobre_fkey;
alter table public.reportes add constraint reportes_sobre_fkey foreign key (sobre) references public.perfiles(id) on delete set null;
create index if not exists reportes_de    on public.reportes (de, creado desc);
create index if not exists reportes_sobre on public.reportes (sobre);

-- Un reporte siempre es sobre alguien, y guarda su nombre por si después ya no está.
create or replace function public.mitopia_reporte_nuevo() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.sobre is null then raise exception 'Falta decir a quién reportas.' using errcode = 'P0001'; end if;
  if new.sobre = new.de then raise exception 'No puedes reportarte a ti.' using errcode = 'P0001'; end if;
  new.sobre_nick := (select nick from perfiles where id = new.sobre);
  return new;
end $$;
revoke all on function public.mitopia_reporte_nuevo() from public, anon, authenticated;
create or replace trigger aa_reporte_nuevo before insert on public.reportes for each row execute function public.mitopia_reporte_nuevo();
update public.reportes r set sobre_nick = p.nick from public.perfiles p where p.id = r.sobre and r.sobre_nick is null;

-- Las respuestas que se pueden mandar. El Centro de mando las ofrece y quien reportó las lee con estas palabras.
create or replace function public.mitopia_respuestas() returns table (clave text, titulo text, texto text)
language sql immutable set search_path = public as $$
  values
    ('gracias',   'Ya lo revisamos',      'Gracias, ya lo revisamos. Avisar también es cuidar Mitopía.'),
    ('medidas',   'Tomamos medidas',      'Gracias por avisar. Lo revisamos y tomamos medidas. Por respeto a todos no contamos cuáles.'),
    ('sin_falta', 'No encontramos falta', 'Gracias por avisar. Lo revisamos y esta vez no encontramos una falta al Reglamento. Si vuelve a pasar, avísanos otra vez.');
$$;
revoke all on function public.mitopia_respuestas() from public, anon, authenticated;

-- Lo que ve quien reportó: sus reportes de los últimos 90 días y qué se le contestó.
create or replace function public.mis_reportes() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (
    select r.id, coalesce(p.nick, r.sobre_nick) as sobre, r.motivo, r.creado, r.atendido, r.atendido_en, s.texto as respuesta,
           r.atendido and r.respuesta_vista is null as nueva
    from reportes r left join perfiles p on p.id = r.sobre left join mitopia_respuestas() s on s.clave = r.respuesta
    where r.de = auth.uid() and r.creado > now() - interval '90 days'
    order by r.creado desc limit 30) x;
$$;

create or replace function public.mis_reportes_vistos() returns void
language sql security definer set search_path = public as $$
  update reportes set respuesta_vista = now() where de = auth.uid() and atendido and respuesta_vista is null;
$$;

-- ---------- 2) La cola en el Centro de mando ----------
-- Primero lo pendiente, del que más ha esperado al más nuevo; después lo ya contestado, de lo más reciente a lo más viejo.
create or replace function public.adm_reportes(p_todos boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.atendido, case when x.atendido then null else x.creado end, x.atendido_en desc), '[]'::json) from (
    select r.id, r.motivo, r.texto, r.creado, r.atendido, r.atendido_en, r.respuesta, r.sobre,
           coalesce(s.nick, r.sobre_nick) as sobre_nick, d.nick as de_nick
    from reportes r left join perfiles s on s.id = r.sobre left join perfiles d on d.id = r.de
    where p_todos or not r.atendido
    order by r.atendido, case when r.atendido then null else r.creado end, r.atendido_en desc limit 100) x);
end $$;

-- Cuántos esperan, desde cuándo, y cuánto se tardó en contestar (la mitad de los reportes esperó eso o menos).
create or replace function public.adm_reportes_tiempos() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select json_build_object(
    'pendientes',  count(*) filter (where not atendido),
    'mas_antiguo', min(creado) filter (where not atendido),
    'contestados', count(*) filter (where atendido_en > now() - interval '30 days'),
    'espera_s',    percentile_cont(0.5) within group (order by extract(epoch from atendido_en - creado))
                     filter (where atendido_en > now() - interval '30 days'),
    'respuestas',  (select json_agg(m) from mitopia_respuestas() m)) from reportes);
end $$;

-- Contestar un reporte lo saca de la cola. Sin decir cuál, la respuesta es la de siempre: «Gracias, ya lo revisamos».
drop function if exists public.adm_atender_reporte(bigint);
create or replace function public.adm_atender_reporte(p_id bigint, p_respuesta text default 'gracias') returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  if not exists (select 1 from mitopia_respuestas() where clave = p_respuesta) then
    raise exception 'Esa respuesta no existe' using errcode = '22023'; end if;
  update reportes set atendido = true, atendido_en = now(), respuesta = p_respuesta where id = p_id and not atendido;
  return json_build_object('ok', found);
end $$;

-- Eliminar una cuenta es la medida más seria: contesta los reportes que había sobre ella.
create or replace function public.adm_eliminar_jugador(p_id uuid, p_confirma text, p_motivo text default '')
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_nick text;
begin
  perform mitopia_exige_admin();
  if p_id = auth.uid() then raise exception 'No puedes eliminar tu propia cuenta' using errcode = 'P0001'; end if;
  if exists (select 1 from admins where id = p_id) then raise exception 'No se puede eliminar una cuenta de administración' using errcode = 'P0001'; end if;
  select nick into v_nick from perfiles where id = p_id;
  if v_nick is null then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if coalesce(p_confirma, '') <> v_nick then raise exception 'Para eliminar escribe el nombre exacto del jugador' using errcode = 'P0001'; end if;
  insert into eliminados(id, nick, por, motivo) values (p_id, v_nick, auth.uid(), left(coalesce(p_motivo, ''), 160))
  on conflict (id) do update set cuando = now(), por = excluded.por, motivo = excluded.motivo;
  update reportes set atendido = true, atendido_en = now(), respuesta = 'medidas' where sobre = p_id and not atendido;
  delete from auth.users where id = p_id;
  return json_build_object('ok', true, 'nick', v_nick);
end $$;

-- ---------- 3) Silencio general ----------
create table if not exists public.silencios (
  id      bigint generated always as identity primary key,
  motivo  text not null default '' check (char_length(motivo) <= 160),   -- lo leen los jugadores
  desde   timestamptz not null default now(),
  hasta   timestamptz                                                    -- sin fecha: hasta que se quite
);
alter table public.silencios enable row level security;
revoke all on public.silencios from anon, authenticated;

-- Cualquiera lo consulta, tenga cuenta o no: el silencio vigente, o nada.
create or replace function public.silencio_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('motivo', motivo, 'desde', desde, 'hasta', hasta)
  from silencios where hasta is null or hasta > now() order by id desc limit 1;
$$;

-- Lo revisa cada lugar donde se escribe. El disparador dice en qué columna va el texto.
create or replace function public.mitopia_silencio() returns trigger
language plpgsql security definer set search_path = public as $$
declare escrito text := btrim(coalesce(to_jsonb(new) ->> tg_argv[0], '')); s public.silencios;
begin
  if escrito = '' then return new; end if;
  if tg_op = 'UPDATE' and escrito = btrim(coalesce(to_jsonb(old) ->> tg_argv[0], '')) then return new; end if;
  select * into s from silencios where hasta is null or hasta > now() order by id desc limit 1;
  if not found or es_admin() then return new; end if;
  if tg_argv[0] = 'nota' then
    raise exception 'Mitopía está en silencio y por ahora no se mandan notas. Envíalo sin nota.' using errcode = 'P0001'; end if;
  raise exception 'Mitopía está en silencio: por ahora nadie puede escribir%.',
    coalesce(' (hasta el ' || to_char(s.hasta at time zone 'America/Mexico_City', 'DD/MM/YYYY HH24:MI') || ')', '') using errcode = 'P0001';
end $$;
revoke all on function public.mitopia_silencio() from public, anon, authenticated;

-- «aa_» para que corra antes que los límites y los filtros: el motivo que lee el jugador es el silencio.
create or replace trigger aa_silencio before insert on public.muro          for each row execute function public.mitopia_silencio('texto');
create or replace trigger aa_silencio before insert on public.club_mensajes for each row execute function public.mitopia_silencio('texto');
create or replace trigger aa_silencio before insert on public.plaza         for each row when (new.tipo = 'msg') execute function public.mitopia_silencio('texto');
create or replace trigger aa_silencio before insert on public.regalos       for each row execute function public.mitopia_silencio('nota');
create or replace trigger aa_silencio before insert on public.trueques      for each row execute function public.mitopia_silencio('nota');
create or replace trigger aa_silencio before insert or update of lema on public.perfiles for each row execute function public.mitopia_silencio('lema');

-- Poner el silencio (p_minutos 0 = hasta que se quite). Uno nuevo sustituye al que hubiera.
create or replace function public.adm_silenciar(p_minutos int default 0, p_motivo text default '') returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  update silencios set hasta = now() where hasta is null or hasta > now();
  insert into silencios(motivo, hasta) values (left(btrim(coalesce(p_motivo, '')), 160),
    case when coalesce(p_minutos, 0) > 0 then now() + make_interval(mins => least(p_minutos, 30 * 24 * 60)) end);
  return silencio_vigente();
end $$;

create or replace function public.adm_quitar_silencio() returns void
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  update silencios set hasta = now() where hasta is null or hasta > now();
end $$;

-- ---------- Permisos ----------
do $$ declare f text; begin
  foreach f in array array['mis_reportes()', 'mis_reportes_vistos()', 'adm_reportes(boolean)', 'adm_reportes_tiempos()', 'adm_atender_reporte(bigint, text)',
    'adm_eliminar_jugador(uuid, text, text)', 'adm_silenciar(int, text)', 'adm_quitar_silencio()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on function public.silencio_vigente() from public;
grant execute on function public.silencio_vigente() to anon, authenticated;
