-- Mitopía v32.0 · Lo social se enciende por etapas (idempotente; se corre después de v31.0-trenza.sql)
--
-- Clubes, trueques, retos y la meta de la comunidad salen en pausa hasta que haya con quién: JROV los enciende uno por uno desde
-- el Centro de mando. Aquí no se borra nada: lo que alguien tenga pendiente se puede cobrar, cancelar o rechazar en pausa.
--   1) Tres interruptores nuevos: «clubes», «retos» y «metas».
--   2) De fábrica, los cuatro están en pausa. Vale mientras nadie haya guardado otra cosa en el Centro.
--   3) El servidor también los respeta: en pausa nadie propone, reta, funda, entra ni platica en un club.

-- ---------- 1) Qué se puede apagar ----------
create or replace function public.mitopia_es_interruptor(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p in ('plaza', 'trueques', 'regalos', 'registro', 'clubes', 'retos', 'metas') or p ~ '^juego:[a-z0-9_-]{1,30}$', false);
$$;

-- ---------- 2) Lo de fábrica (igual que en v27.1.2, menos «apagados») ----------
create or replace function public.mitopia_de_fabrica(p_clave text) returns jsonb
language sql immutable set search_path = public as $$
  select case p_clave
    -- «rueda»: los cinco premios en Mitopuntos, del más chico al más grande. «interes» va en por ciento al día.
    when 'palancas'      then '{"tope": 150000, "interes": 1, "interes_max": 50000, "rueda": [5000, 10000, 25000, 50000, 100000]}'
    when 'alertas'       then '{"salto_base": 2000000, "salto_minuto": 200000, "objetos_base": 200, "objetos_minuto": 20, "record_base": 2000, "record_segundo": 150}'
    -- la misma lista está en herramientas/centro/recursos/mundo.pref.js, para cuando el servidor no contesta
    when 'apagados'      then '["clubes", "trueques", "retos", "metas"]'
    when 'mantenimiento' then '{"activo": false}'
    when 'destacados'    then '{}'
  end::jsonb;
$$;

-- ---------- 3) Cada tabla respeta su interruptor ----------
create or replace function public.mitopia_interruptor() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- quien ya tiene cuenta guarda su perfil con «insert … on conflict»: eso no es registrarse
  if tg_argv[0] = 'registro' and exists (select 1 from perfiles where id = (to_jsonb(new)->>'id')::uuid) then return new; end if;
  if mitopia_apagado(tg_argv[0]) then
    raise exception '%', case tg_argv[0]
      when 'plaza'    then 'La Plaza está cerrada por ahora. Vuelve más tarde.'
      when 'regalos'  then 'Los regalos están en pausa por ahora. Vuelve más tarde.'
      when 'trueques' then 'Los trueques abren cuando haya más gente en Mitopía.'
      when 'retos'    then 'Los retos abren cuando haya más gente en Mitopía.'
      when 'clubes'   then 'Los clubes abren cuando haya más gente en Mitopía.'
      else 'Por ahora no se pueden crear cuentas nuevas. Vuelve más tarde.' end using errcode = 'P0001';
  end if;
  return new;
end $$;

create or replace trigger ab_interruptor before insert on public.retos         for each row execute function public.mitopia_interruptor('retos');
create or replace trigger ab_interruptor before insert on public.clubes        for each row execute function public.mitopia_interruptor('clubes');
create or replace trigger ab_interruptor before insert on public.club_miembros for each row execute function public.mitopia_interruptor('clubes');
create or replace trigger ab_interruptor before insert on public.club_mensajes for each row execute function public.mitopia_interruptor('clubes');

-- ---------- Permisos: piezas internas, nadie las llama desde el navegador ----------
do $$ declare f text; begin
  foreach f in array array['mitopia_de_fabrica(text)', 'mitopia_es_interruptor(text)', 'mitopia_interruptor()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
