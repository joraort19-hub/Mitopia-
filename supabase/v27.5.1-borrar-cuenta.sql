-- ============================================================
--  Mitopía · Borrar mi cuenta
--  (propuesta P2 de «Mitopía más profesional», aprobada por JROV el 27 de diciembre de 2026)
--
--  1) `borrar_mi_cuenta`: quien juega borra su propia cuenta en línea. El servidor pide el nombre exacto, que haya
--     entrado con su contraseña hace un momento y, si es una cuenta familiar, el PIN del adulto. Se va todo: perfil,
--     partida, copias, muro, mensajes, regalos, récords, retos y su lugar en el club.
--  2) Lo que NO se pierde al borrarse una cuenta, la borre su dueño o la administración:
--     - lo que otra persona le había ofrecido en un trueque: el trueque se cierra y lo ofrecido regresa a su dueño;
--     - los reportes que mandó sobre alguien más, que se quedan sin su nombre para que se puedan atender;
--     - el club, si queda alguien en él. Si se queda vacío se quita, como cuando el último miembro se sale.
--
--  Va antes que el sitio de esta versión: el sitio anterior no usa nada de esto. Mientras no se corra, el botón «Borrar
--  mi cuenta» avisa que no se pudo y no borra nada, ni en el servidor ni en el dispositivo.
--  No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores.
-- ============================================================

-- ---------- 1) Lo de los demás se queda ----------
alter table public.trueques alter column para drop not null;
alter table public.trueques drop constraint if exists trueques_para_fkey;
alter table public.trueques add constraint trueques_para_fkey foreign key (para) references public.perfiles(id) on delete set null;

alter table public.reportes alter column de drop not null;
alter table public.reportes drop constraint if exists reportes_de_fkey;
alter table public.reportes add constraint reportes_de_fkey foreign key (de) references public.perfiles(id) on delete set null;

-- Igual que antes (v23.9), pero un trueque cuya otra persona ya no está sigue en la lista de quien lo propuso.
create or replace function public.mis_trueques() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', t.id, 'yo_propuse', t.de = auth.uid(),
           'otro', coalesce(case when t.de = auth.uid() then pp.nick else pd.nick end, 'Alguien que ya no está'),
           'otro_id', case when t.de = auth.uid() then t.para else t.de end,
           'da', t.da, 'pide', t.pide, 'nota', t.nota,
           'estado', case when t.estado = 'abierto' and t.creado < now() - interval '48 hours' then 'vencido' else t.estado end,
           'creado', t.creado, 'vence', t.creado + interval '48 hours') order by t.creado desc), '[]'::json)
  from trueques t join perfiles pd on pd.id = t.de left join perfiles pp on pp.id = t.para
  where (t.de = auth.uid() or t.para = auth.uid()) and t.creado > now() - interval '14 days'
$$;

-- ---------- 2) Quitar una cuenta ----------
-- La única manera de quitar una cuenta: la usan quien borra la suya y la administración. Al irse de auth.users se van
-- solas todas las tablas que apuntan al perfil (on delete cascade).
create or replace function public.mitopia_quita_cuenta(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_club bigint;
begin
  update trueques set estado = 'rechazado', cerrado = now() where para = p_id and estado = 'abierto';
  select club into v_club from club_miembros where jugador = p_id;
  delete from auth.users where id = p_id;
  delete from clubes where id = v_club and not exists (select 1 from club_miembros where club = v_club);
end $$;

-- ---------- 3) Quien juega borra la suya ----------
-- Con cuánta anticipación, a lo mucho, se escribió la contraseña. El sitio la pide justo antes de llamar a la función:
-- así, quien encuentra una sesión abierta en un dispositivo ajeno no puede borrar la cuenta.
create or replace function public.mitopia_acaba_de_entrar(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select last_sign_in_at > now() - interval '10 minutes' from auth.users where id = p_id), false);
$$;

-- Contesta {ok: true} o por qué no: «clave» (hay que volver a escribir la contraseña), «falta_pin» (es una cuenta
-- familiar) o «pin» (no es ése; los intentos se cuentan, por eso contesta en vez de fallar: un error no los guardaría).
create or replace function public.borrar_mi_cuenta(p_confirma text, p_pin text default null) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); v_nick text;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if es_admin() then raise exception 'La cuenta de administración no se borra desde aquí.' using errcode = 'P0001'; end if;
  select nick into v_nick from perfiles where id = yo;
  if v_nick is null then raise exception 'Esta cuenta ya no está en el mundo en línea.' using errcode = 'P0001'; end if;
  if btrim(coalesce(p_confirma, '')) <> v_nick then
    raise exception 'El nombre no coincide. Escríbelo igual que en tu cuenta, con mayúsculas y espacios.' using errcode = 'P0001'; end if;
  if not mitopia_acaba_de_entrar(yo) then return json_build_object('ok', false, 'motivo', 'clave'); end if;
  if exists (select 1 from familiar where jugador = yo) then
    if coalesce(p_pin, '') = '' then return json_build_object('ok', false, 'motivo', 'falta_pin'); end if;
    if not mitopia_pin_ok(yo, p_pin) then return json_build_object('ok', false, 'motivo', 'pin'); end if;
  end if;
  perform mitopia_quita_cuenta(yo);
  return json_build_object('ok', true);
end $$;

-- ---------- 4) La administración, por el mismo camino ----------
-- Igual que en v27.1.1, salvo la última línea antes de contestar.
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
  perform mitopia_quita_cuenta(p_id);
  return json_build_object('ok', true, 'nick', v_nick);
end $$;

-- ---------- Permisos ----------
do $$ declare f text; begin
  -- piezas internas: nadie las llama desde el navegador
  foreach f in array array['mitopia_quita_cuenta(uuid)', 'mitopia_acaba_de_entrar(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['borrar_mi_cuenta(text, text)', 'mis_trueques()', 'adm_eliminar_jugador(uuid, text, text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
