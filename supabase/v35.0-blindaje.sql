-- Mitopía 35.0 · Blindaje de la base
-- Lo que enseñó la revisión por fuerza bruta (herramientas/blindaje): cada función con datos raros, y la misma acción
-- pedida muchas veces a la vez.
--   1) Una partida con datos rotos ya no se guarda, y las que hubiera ya no detienen ni los regalos ni el Centro de mando.
--   2) El nombre del jugador y su Mitpet pasan por el mismo filtro que los mensajes.
--   3) Los topes («tres vueltas al día», «diez trueques») valen aunque se pidan muchas cosas en el mismo instante.
--   4) Dos trueques cruzados ya no se esperan uno al otro, y la primera partida guardada desde dos aparatos no da error.
--   5) Salen las dos ruedas que cerraron en la v32.0, que el servidor todavía dejaba girar.
--   6) Índices, llaves y reglas de lectura que pedían los asesores de Supabase.
-- Se puede correr de nuevo: no borra nada de nadie. Va después de v34.0-coleccion.sql.

-- ---------- Piezas ----------
-- Cuántas piezas hay de algo en una partida: un entero de 0 a mil millones, venga como venga escrito.
create or replace function public.mitopia_piezas(p jsonb) returns int
language sql immutable set search_path = public as $$
  select case when jsonb_typeof(p) = 'number' then floor(least(greatest((p #>> '{}')::numeric, 0), 1000000000))::int else 0 end;
$$;

-- Una partida que el servidor puede leer sin tropezar. Lo que falte se acepta (una partida vieja); lo que esté, con su forma.
create or replace function public.mitopia_partida_sana(p jsonb) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(jsonb_typeof(p) = 'object'
    and jsonb_typeof(p->'pets') = 'array'
    and jsonb_typeof(p->'coins') = 'number' and (p->>'coins')::numeric between 0 and 1e15
    and coalesce(jsonb_typeof(p->'inv'), 'object') = 'object'
    and coalesce(jsonb_typeof(p->'brushes'), 'object') = 'object'
    and coalesce(jsonb_typeof(p->'owned'), 'array') = 'array'
    and coalesce(jsonb_typeof(p->'galeria'), 'array') = 'array', false);
$$;

-- Los topes se cuentan y después se anota: sin fila, veinte pedidos a la vez cuentan lo mismo y pasan todos.
-- La fila es de cada jugador y de cada cosa, y se suelta sola al terminar.
create or replace function public.mitopia_de_uno_en_uno(p_que text) returns void
language sql security definer set search_path = public as $$
  select pg_advisory_xact_lock(hashtextextended(p_que || ':' || coalesce(auth.uid()::text, ''), 0));
$$;

create or replace function public.mitopia_total_inv(d jsonb) returns bigint
language sql immutable as $$
  select coalesce(sum(mitopia_cantidad(v)), 0)::bigint
  from jsonb_each(case when jsonb_typeof(d->'inv') = 'object' then d->'inv' else '{}'::jsonb end) as t(k, v);
$$;

-- ---------- La partida ----------
-- Un salto raro de Mitopuntos o de objetos se guarda, pero queda anotado para revisarlo.
create or replace function public.mitopia_revisa_salto(p_yo uuid, p_antes jsonb, p_ahora jsonb, p_desde timestamptz) returns void
language plpgsql security definer set search_path = public as $$
declare medida jsonb := mitopia_ajuste('alertas');
        minutos numeric := greatest(1, extract(epoch from now() - p_desde) / 60);
        -- (v22.2) los Mitopuntos valen ×100: una partida de antes se compara ya multiplicada
        por int := case when coalesce(p_antes->>'eco', '') <> '100' and coalesce(p_ahora->>'eco', '') = '100' then 100 else 1 end;
        dm bigint := mitopia_cantidad(p_ahora->'coins') - mitopia_cantidad(p_antes->'coins') * por;
        di bigint := mitopia_total_inv(p_ahora) - mitopia_total_inv(p_antes);
begin
  if dm > (medida->>'salto_base')::numeric + (medida->>'salto_minuto')::numeric * minutos
     or di > (medida->>'objetos_base')::numeric + (medida->>'objetos_minuto')::numeric * minutos then
    insert into alertas(jugador, tipo, detalle) values (p_yo, 'salto', jsonb_build_object('monedas', dm, 'objetos', di, 'minutos', round(minutos)));
  end if;
end $$;

-- Veinte alertas iguales al día bastan para revisar a alguien; así nadie llena la tabla.
create or replace function public.mitopia_alertas_tope() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from alertas where jugador = new.jugador and tipo = new.tipo and creado > now() - interval '1 day') >= 20 then return null; end if;
  return new;
end $$;
create or replace trigger aa_tope before insert on public.alertas for each row execute function public.mitopia_alertas_tope();

create or replace function public.guardar_partida(p_datos jsonb, p_cuenta jsonb, p_version integer, p_dispositivo text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not mitopia_partida_sana(p_datos) then
    raise exception 'Partida con forma inválida' using errcode = '22023'; end if;
  if (p_cuenta->>'nick') is null or lower(p_cuenta->>'nick') is distinct from (select lower(nick) from perfiles where id = yo) then
    raise exception 'La cuenta no coincide con el perfil' using errcode = '22023'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then
    if p_version is distinct from 0 then return json_build_object('ok', false, 'version', 0); end if;
    insert into partidas(id, datos, cuenta, version, dispositivo) values (yo, p_datos, p_cuenta, 1, left(coalesce(p_dispositivo,''), 60))
      on conflict (id) do nothing;
    if not found then                                     -- otro aparato guardó la primera en ese mismo instante
      return (select json_build_object('ok', false, 'version', version, 'actualizado', actualizado) from partidas where id = yo); end if;
    perform mitopia_revisa_salto(yo, '{"eco": 100}'::jsonb, p_datos, (select creado from perfiles where id = yo));
    perform mitopia_anota_libro(yo, p_datos->'libro'->'dias');
    return json_build_object('ok', true, 'version', 1);
  end if;
  if fila.version is distinct from p_version then return json_build_object('ok', false, 'version', fila.version, 'actualizado', fila.actualizado); end if;
  perform mitopia_revisa_salto(yo, fila.datos, p_datos, fila.actualizado);
  if p_datos->'libro'->'dias' is distinct from fila.datos->'libro'->'dias' then perform mitopia_anota_libro(yo, p_datos->'libro'->'dias'); end if;
  update partidas set datos = p_datos, cuenta = p_cuenta, version = fila.version + 1, actualizado = now(), dispositivo = left(coalesce(p_dispositivo,''), 60) where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1);
end $$;

create or replace function public.mitopia_acredita(p_yo uuid, p_mp bigint, p_tipo text, p_obj text, p_n int)
returns json language plpgsql security definer set search_path = public as $$
declare fila public.partidas; d jsonb; k text;
begin
  select * into fila from partidas where id = p_yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  if jsonb_typeof(d->'brushes') is distinct from 'object' then d := jsonb_set(d, '{brushes}', '{}'::jsonb); end if;
  if p_obj is not null and coalesce(p_n, 0) > 0 then
    k := case p_tipo when 'pin' then 'brushes' else 'inv' end;
    d := jsonb_set(d, array[k, p_obj], to_jsonb(mitopia_piezas(d->k->p_obj) + p_n));
  end if;
  if coalesce(p_mp, 0) <> 0 then d := jsonb_set(d, '{coins}', to_jsonb(mitopia_cantidad(d->'coins') + p_mp)); end if;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = p_yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'coins', d->'coins', 'inv', d->'inv', 'brushes', d->'brushes');
end $$;

create or replace function public.mitopia_pon(p_yo uuid, p_cosas jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare fila public.partidas; d jsonb; x jsonb;
begin
  select * into fila from partidas where id = p_yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos; if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  for x in select * from jsonb_array_elements(p_cosas) loop
    d := jsonb_set(d, array['inv', x->>'o'], to_jsonb(mitopia_piezas(d->'inv'->(x->>'o')) + (x->>'n')::int));
  end loop;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = p_yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'coins', d->'coins', 'inv', d->'inv', 'brushes', d->'brushes');
end $$;

create or replace function public.mitopia_quita(p_yo uuid, p_cosas jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare fila public.partidas; d jsonb; x jsonb; tiene int;
begin
  select * into fila from partidas where id = p_yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  for x in select * from jsonb_array_elements(p_cosas) loop
    tiene := mitopia_piezas(d->'inv'->(x->>'o'));
    if tiene < (x->>'n')::int then raise exception 'No tienes suficientes en tu partida guardada' using errcode = 'P0001'; end if;
    d := case when tiene - (x->>'n')::int > 0 then jsonb_set(d, array['inv', x->>'o'], to_jsonb(tiene - (x->>'n')::int)) else d #- array['inv', x->>'o'] end;
  end loop;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = p_yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'coins', d->'coins', 'inv', coalesce(d->'inv', '{}'::jsonb), 'brushes', d->'brushes');
end $$;

create or replace function public.mundo_migrar(p_datos jsonb, p_tz int default 360) returns json
language plpgsql security definer set search_path = public as $$
declare p jsonb := p_datos; yo uuid := auth.uid(); m public.mundo_jugador; l timestamp := mitopia_local(p_tz); hoy text; k text; v text; i int;
        tie text[] := mitopia_tierras(); lug text[] := mitopia_tierras() || 'central'::text;
        vfama jsonb := '{}'; fn jsonb := '{}'; o jsonb; hz jsonb := '{}'; tv jsonb := '{}'; mis jsonb := '{}'; col jsonb := '{}';
        req text[][] := array[['central-2','central-2'],['draco-2','heroes-1'],['aurora-1','oasis-2'],['cempasuchil-2','central-0']];
        vnoche text := mitopia_noche(l, p_tz); jt jsonb;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from partidas where id = yo) then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  insert into mundo_jugador(jugador, tz) values (yo, greatest(-840, least(840, coalesce(p_tz, 360)))) on conflict do nothing;
  select * into m from mundo_jugador where jugador = yo for update;
  if m.migrado is not null then return (mitopia_mundo_json(m) || jsonb_build_object('pc', mitopia_coleccion_pc(yo)))::json; end if;
  if jsonb_typeof(p) is distinct from 'object' then p := '{}'; end if;
  hoy := to_char(l::date, 'YYYY-MM-DD');
  jt := '{"vuelohada":1,"memoplaza":1,"rebotecoco":1,"trineo":1,"patinaje":1,"juguetes":1,"lava":1,"vagoneta":1,"meteoritos":1,"nado":1,"coro":1,"rebotelago":1,"calaveritas":1,"fantasmas":1,"espiritus":1,"guardianes":1,"ascenso":1,"luciernagas":1,"petalos":1,"ritmo":1,"torre":1,"pelota":1,"saltos":1,"coco":1,"memorama":1,"asteroides":1,"dunas":1}';
  -- fama: tope de 200 por tierra; los niveles que salen ya se cuentan como cobrados
  foreach k in array tie loop
    v := p->'fama'->>k;
    if v ~ '^[0-9]{1,7}$' and v::int > 0 then
      vfama := vfama || jsonb_build_object(k, least(v::int, 200)); fn := fn || jsonb_build_object(k, mitopia_fama_nivel(least(v::int, 200)));
    end if;
    if (p->'tierras'->>k) ~ '^[0-9]{1,9}$' and (p->'tierras'->>k)::int > 0 then tv := tv || jsonb_build_object(k, 1); end if;
  end loop;
  -- hallazgos válidos (10 lugares × 3 secretos)
  if jsonb_typeof(p->'hz') = 'object' then
    for k in select jsonb_object_keys(p->'hz') loop
      if split_part(k, '-', 1) = any(lug) and split_part(k, '-', 2) in ('0','1','2') and k ~ '^[a-z]+-[0-2]$' then hz := hz || jsonb_build_object(k, hoy); end if;
    end loop;
  end if;
  -- capítulos del misterio: solo si sus pistas también pasaron y en orden
  for i in 0..3 loop
    exit when not ((p->'mis') ? i::text);
    exit when not (hz ? req[i + 1][1] and hz ? req[i + 1][2]);
    exit when i = 3 and (select count(*) from jsonb_object_keys(tv)) < 9;
    mis := mis || jsonb_build_object(i::text, hoy);
  end loop;
  if (select count(*) from jsonb_object_keys(mis)) = 4 and (p->'mis') ? 'fin' then mis := mis || jsonb_build_object('fin', hoy); end if;
  for i in 0..3 loop if (p->'col') ? i::text then col := col || jsonb_build_object(i::text, hoy); end if; end loop;
  -- lo de hoy (para que no se cobre dos veces el mismo día)
  o := '{}'; foreach k in array tie loop if p->'visD'->>k = hoy then o := o || jsonb_build_object(k, hoy); end if; end loop; m.vis_d := o;
  o := '{}'; foreach k in array tie loop if p->'propD'->>k = hoy then o := o || jsonb_build_object(k, hoy); end if; end loop; m.prop_d := o;
  o := '{}'; foreach k in array lug loop if p->'vis'->>k = hoy then o := o || jsonb_build_object(k, hoy); end if; end loop; m.viajeros := o;
  o := '{}'; if jsonb_typeof(p->'jueD') = 'object' then for k in select jsonb_object_keys(p->'jueD') loop if jt ? k and p->'jueD'->>k = hoy then o := o || jsonb_build_object(k, hoy); end if; end loop; end if; m.jue_d := o;
  o := '{}'; if jsonb_typeof(p->'fi') = 'object' then for k in select jsonb_object_keys(p->'fi') loop if k ~ '^[a-z]{3,10}[0-9]{4}$' then o := o || jsonb_build_object(k, hoy); end if; end loop; end if; m.fiestas := o;
  update mundo_jugador set fama = vfama, fama_n = fn, vis_d = m.vis_d, prop_d = m.prop_d, jue_d = m.jue_d, viajeros = m.viajeros, fiestas = m.fiestas,
    noche = case when vnoche is not null and p->>'noche' = vnoche then vnoche else '' end,
    misterio = mis, coleccion = col, hallazgos = hz, tierras = tv, migrado = now(), actualizado = now()
  where jugador = yo returning * into m;
  if coalesce(p->>'tit', '') <> '' and (p->>'tit') = any(mitopia_titulos(m)) then update mundo_jugador set titulo = p->>'tit' where jugador = yo returning * into m; end if;
  return (mitopia_mundo_json(m) || jsonb_build_object('pc', mitopia_coleccion_pc(yo)))::json;
end $$;

-- ---------- Regalos y premios ----------
create or replace function public.enviar_regalo(p_para uuid, p_objeto text, p_cantidad int, p_nota text default '')
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; tiene int; n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_para = yo then raise exception 'No puedes regalarte a ti' using errcode = 'P0001'; end if;
  if p_cantidad is null or p_cantidad not between 1 and 5 or p_objeto is null or p_objeto !~ '^[a-z0-9_-]{1,40}$' then raise exception 'Regalo inválido' using errcode = '22023'; end if;
  if not exists (select 1 from perfiles where id = p_para) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  tiene := mitopia_piezas(fila.datos->'inv'->p_objeto);
  if tiene < p_cantidad then raise exception 'No tienes suficientes en tu partida guardada' using errcode = 'P0001'; end if;
  select count(*) into n from regalos where de = yo and creado > now() - interval '1 day';
  if n >= 15 then raise exception 'Ya enviaste 15 regalos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  update partidas set
    datos = case when tiene - p_cantidad > 0 then jsonb_set(datos, array['inv', p_objeto], to_jsonb(tiene - p_cantidad)) else datos #- array['inv', p_objeto] end,
    version = version + 1, actualizado = now()
  where id = yo;
  insert into regalos(de, para, objeto, cantidad, nota) values (yo, p_para, p_objeto, p_cantidad, left(coalesce(p_nota,''), 80));
  perform mitopia_aporta(yo, 'regalos');
  return json_build_object('ok', true, 'version', fila.version + 1, 'quedan', tiene - p_cantidad);
end $$;

create or replace function public.reclamar_regalos() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; r record; d jsonb; lista jsonb := '[]'::jsonb;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos; if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  for r in update regalos set reclamado = now() where para = yo and reclamado is null returning objeto, cantidad loop
    d := jsonb_set(d, array['inv', r.objeto], to_jsonb(mitopia_piezas(d->'inv'->r.objeto) + r.cantidad));
    lista := lista || jsonb_build_object('objeto', r.objeto, 'cantidad', r.cantidad);
  end loop;
  if jsonb_array_length(lista) = 0 then return json_build_object('ok', true, 'version', fila.version, 'regalos', lista); end if;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'regalos', lista, 'inv', d->'inv');
end $$;

create or replace function public.reclamar_premios() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; r record; d jsonb; lista jsonb := '[]'::jsonb; mp bigint := 0; k text;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  if jsonb_typeof(d->'brushes') is distinct from 'object' then d := jsonb_set(d, '{brushes}', '{}'::jsonb); end if;
  if jsonb_typeof(d->'owned') is distinct from 'array' then d := jsonb_set(d, '{owned}', '[]'::jsonb); end if;
  for r in update premios set reclamado = now() where para = yo and reclamado is null returning mitopuntos, tipo, objeto, cantidad, nota loop
    mp := mp + r.mitopuntos;
    if r.objeto is not null and r.cantidad > 0 then
      k := case r.tipo when 'pin' then 'brushes' else 'inv' end;
      if r.tipo = 'acc' then
        if not (d->'owned') ? r.objeto then d := jsonb_set(d, '{owned}', (d->'owned') || to_jsonb(r.objeto)); end if;
      else
        d := jsonb_set(d, array[k, r.objeto], to_jsonb(mitopia_piezas(d->k->r.objeto) + r.cantidad));
      end if;
    end if;
    lista := lista || jsonb_build_object('mitopuntos', r.mitopuntos, 'tipo', r.tipo, 'objeto', r.objeto, 'cantidad', r.cantidad, 'nota', r.nota);
  end loop;
  if jsonb_array_length(lista) = 0 then return json_build_object('ok', true, 'version', fila.version, 'premios', lista); end if;
  d := jsonb_set(d, '{coins}', to_jsonb(mitopia_cantidad(d->'coins') + mp));
  update partidas set datos = d, version = version + 1, actualizado = now() where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'premios', lista,
    'coins', d->'coins', 'inv', d->'inv', 'brushes', d->'brushes', 'owned', d->'owned');
end $$;

-- ---------- Lo que los demás ven de ti ----------
create or replace function public.mitopia_nick_feo(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(mitopia_texto_problema(p) in ('groserias', 'datos', 'enlace'), false);
$$;

-- El Mitpet que acompaña a alguien, solo con lo que hace falta para dibujarlo (lo mismo que limpiaPet en en-linea.js).
create or replace function public.mitopia_criatura_limpia(p jsonb) returns jsonb
language plpgsql immutable set search_path = public as $$
declare limpia jsonb; nombre text; k text;
begin
  if jsonb_typeof(p) is distinct from 'object' or coalesce(p->>'species', '') !~ '^[a-z0-9_-]{1,40}$' then return null; end if;
  nombre := left(btrim(regexp_replace(regexp_replace(coalesce(p->>'name', ''), '[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e<>&"''`]', '', 'g'), '\s+', ' ', 'g')), 16);
  if nombre = '' or mitopia_nick_feo(nombre) then nombre := 'Mitpet'; end if;
  limpia := jsonb_build_object('species', p->>'species', 'name', nombre, 'acc', '{}'::jsonb, 'needs', '{"h": 80, "e": 80, "f": 80, "l": 80}'::jsonb, 'born', 0,
    'cheeks', coalesce(p->'cheeks' = 'true'::jsonb, false),
    'size',  case when jsonb_typeof(p->'size')  = 'number' then least(1.4, greatest(0.6, (p->>'size')::numeric))  else 1 end,
    'build', case when jsonb_typeof(p->'build') = 'number' then least(1.4, greatest(0.6, (p->>'build')::numeric)) else 1 end);
  foreach k in array array['c1', 'c2', 'c3', 'eye'] loop
    if p->>k ~ '^#[0-9a-fA-F]{3,8}$' then limpia := limpia || jsonb_build_object(k, p->>k); end if;
  end loop;
  foreach k in array array['pattern', 'eyes', 'mouth', 'persona'] loop
    if p->>k ~ '^[a-z0-9_-]{1,40}$' then limpia := limpia || jsonb_build_object(k, p->>k); end if;
  end loop;
  return limpia;
end $$;

create or replace function public.mitopia_perfil_reglas() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.nick := old.nick;                       -- el nombre de la cuenta no cambia después de creada
  elsif not exists (select 1 from perfiles where id = new.id) then       -- una cuenta que ya existía conserva su nombre
    if mitopia_nick_reservado(new.nick) and not exists (select 1 from admins where id = new.id) then
      raise exception 'Ese nombre está reservado para el equipo de Mitopía. Elige otro nombre.' using errcode = 'P0001'; end if;
    if mitopia_nick_feo(new.nick) then
      raise exception 'Ese nombre no se puede usar en Mitopía: sin groserías, teléfonos ni enlaces. Elige otro nombre.' using errcode = 'P0001'; end if;
  end if;
  -- lo que los demás ven de ti: el Mitpet que te acompaña y la página donde andas
  new.criatura := mitopia_criatura_limpia(new.criatura);
  if new.pagina !~ '^[a-z0-9_-]{0,40}$' then new.pagina := ''; end if;
  if coalesce(new.lema, '') <> '' and (tg_op = 'INSERT' or new.lema is distinct from old.lema) then
    new.lema := btrim(regexp_replace(regexp_replace(new.lema, '[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e<>]', ' ', 'g'), '\s+', ' ', 'g'));
    if new.lema <> '' and mitopia_texto_problema(new.lema) is not null then
      raise exception 'Ese lema no se puede usar: sin groserías, datos personales, enlaces ni redes sociales.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

create or replace function public.nombre_libre(p_nick text) returns boolean
language sql stable security definer set search_path = public as $$
  select not mitopia_nick_reservado(p_nick) and not mitopia_nick_feo(p_nick) and not exists (select 1 from perfiles where lower(nick) = lower(btrim(p_nick)));
$$;

-- ---------- Topes que valen aunque se pida todo a la vez ----------
create or replace function public.mitopia_limites() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if tg_table_name = 'muro' then
    perform mitopia_de_uno_en_uno('muro');
    select count(*) into n from public.muro where de = new.de and creado > now() - interval '30 seconds';
    if n >= 2 then raise exception 'Espera un poquito antes de escribir otra vez.' using errcode = 'P0001'; end if;
    select count(*) into n from public.muro where de = new.de and creado > now() - interval '1 day';
    if n >= 60 then raise exception 'Ya escribiste mucho hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
    new.creado := now();
  elsif tg_table_name = 'regalos' then
    select count(*) into n from public.regalos where de = new.de and creado > now() - interval '1 day';
    if n >= 15 then raise exception 'Ya enviaste 15 regalos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
    new.creado := now(); new.reclamado := null;
  elsif tg_table_name = 'reportes' then
    perform mitopia_de_uno_en_uno('reportes');
    select count(*) into n from public.reportes where de = new.de and creado > now() - interval '1 hour';
    if n >= 10 then raise exception 'Demasiados reportes seguidos.' using errcode = 'P0001'; end if;
    new.creado := now();
  elsif tg_table_name = 'records' then
    if tg_op = 'UPDATE' and new.puntos <= old.puntos then return null; end if;  -- solo se guarda si mejora
    new.fecha := now();
  elsif tg_table_name = 'perfiles' then
    if tg_op = 'UPDATE' then new.creado := old.creado; end if;
    new.visto := now();
  end if;
  return new;
end $$;

create or replace function public.plaza_reglas() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  new.creado := now();
  perform mitopia_de_uno_en_uno('plaza');
  if new.tipo in ('msg','gesto') then
    select count(*) into n from plaza where de = new.de and tipo in ('msg','gesto') and creado > now() - interval '20 seconds';
    if n >= 6 then raise exception 'Un momentito: respira y vuelve a intentarlo.' using errcode = 'P0001'; end if;
  else
    select count(*) into n from plaza where de = new.de and creado > now() - interval '5 seconds' and tipo in ('hola','aqui');
    if n >= 3 then return null; end if;
  end if;
  delete from plaza where creado < now() - interval '10 minutes';
  return new;
end $$;

create or replace function public.iniciar_juego(p_juego text) returns uuid
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int; s uuid;
begin
  if yo is null or p_juego is null or p_juego !~ '^[a-z0-9_-]{1,30}$' then raise exception 'Inválido' using errcode = '22023'; end if;
  perform mitopia_de_uno_en_uno('juego');
  if mitopia_apagado('juego:' || p_juego) then raise exception 'Este juego está cerrado por ahora. Vuelve más tarde.' using errcode = 'P0001'; end if;
  select count(*) into n from juegos_sesiones where jugador = yo and inicio > now() - interval '1 minute';
  if n >= 6 then raise exception 'Demasiadas partidas seguidas' using errcode = 'P0001'; end if;
  delete from juegos_sesiones where jugador = yo and inicio < now() - interval '1 day';
  insert into juegos_sesiones(jugador, juego) values (yo, p_juego) returning id into s;
  return s;
end $$;

create or replace function public.registrar_record(p_sesion uuid, p_puntos integer, p_talento text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; tope numeric; categoria text := coalesce(p_talento, ''); medida jsonb := mitopia_ajuste('alertas');
begin
  if not mitopia_es_talento(categoria) then raise exception 'Talento inválido' using errcode = '22023'; end if;
  select * into s from juegos_sesiones where id = p_sesion and jugador = yo for update;
  if not found or s.usada then return json_build_object('ok', false, 'motivo', 'sesion'); end if;
  update juegos_sesiones set usada = true where id = p_sesion;
  seg := extract(epoch from now() - s.inicio);
  tope := least(1000000, (medida->>'record_segundo')::numeric * seg + (medida->>'record_base')::numeric);
  -- La Escalada no entra por aquí: su marca sale de repetir el registro (escalada_registrar).
  if p_puntos is null or seg < 3 or seg > 3600 or p_puntos < 0 or p_puntos > tope or s.juego = 'escalada' then
    insert into alertas(jugador, tipo, detalle) values (yo, 'record', json_build_object('juego', s.juego, 'puntos', p_puntos, 'segundos', round(seg))::jsonb);
    return json_build_object('ok', false, 'motivo', 'imposible');
  end if;
  return (jsonb_build_object('ok', true) || mitopia_anota_marca(yo, s.juego, categoria, p_puntos)::jsonb)::json;
end $$;

create or replace function public.reto_lanzar(p_para uuid, p_juego text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); m int; n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_de_uno_en_uno('reto');
  if p_para = yo then raise exception 'No puedes retarte a ti' using errcode = 'P0001'; end if;
  if p_juego is null or p_juego !~ '^[a-z0-9_-]{1,30}$' or p_juego = 'tablero' then raise exception 'Juego inválido' using errcode = '22023'; end if;
  if not exists (select 1 from perfiles where id = p_para) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'retos') then raise exception 'Los retos están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if mitopia_familiar(p_para, 'retos') then raise exception 'Ese jugador no recibe retos.' using errcode = 'P0001'; end if;
  select greatest(coalesce((select puntos from records_semana where jugador = yo and juego = p_juego and semana = mitopia_semana() and talento = ''), 0),
                  coalesce((select puntos from records where jugador = yo and juego = p_juego and talento = ''), 0)) into m;
  if m <= 0 then raise exception 'Primero juega ese juego sin talento para tener una marca que superar.' using errcode = 'P0001'; end if;
  if exists (select 1 from retos where de = yo and para = p_para and juego = p_juego and estado = 'abierto' and vence > now()) then
    raise exception 'Ya le mandaste ese reto. Espera su respuesta.' using errcode = 'P0001'; end if;
  select count(*) into n from retos where de = yo and creado > now() - interval '1 day';
  if n >= 5 then raise exception 'Ya mandaste 5 retos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  insert into retos(de, para, juego, meta) values (yo, p_para, p_juego, m);
  return json_build_object('ok', true, 'meta', m);
end $$;

create or replace function public.buzon_enviar(p_tipo text, p_tema text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_tipo is null or p_tema is null then raise exception 'Elige qué nos quieres decir' using errcode = '22023'; end if;
  perform mitopia_de_uno_en_uno('buzon');
  if (select count(*) from buzon where jugador = auth.uid() and creado > now() - interval '1 day') >= 5 then
    raise exception 'Ya dejaste 5 recados hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  insert into buzon(jugador, tipo, tema) values (auth.uid(), p_tipo, p_tema);
  return json_build_object('ok', true);
end $$;

create or replace function public.deja_opinion(p_entendio text, p_facil text, p_volveria text, p_gusto text default '', p_confundio text default '',
  p_aparato text default 'otro', p_ancho int default 0, p_hizo text[] default '{}', p_version text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  if num_nulls(p_entendio, p_facil, p_volveria, p_aparato) > 0 then raise exception 'Faltó contestar una pregunta.' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('opiniones'));
  -- es una prueba con pocas personas: cien al día sobran, y así nadie llena la tabla
  if (select count(*) from opiniones where creada > now() - interval '1 day') >= 100 then
    raise exception 'Hoy ya llegaron muchas opiniones. Vuelve mañana.' using errcode = 'P0001'; end if;
  insert into opiniones(entendio, facil, volveria, gusto, confundio, aparato, ancho, hizo, version)
  values (p_entendio, p_facil, p_volveria, mitopia_sin_senas(p_gusto), mitopia_sin_senas(p_confundio), p_aparato, greatest(0, least(coalesce(p_ancho, 0), 10000)),
          (select coalesce(array_agg(paso), '{}') from unnest(array['adopta', 'come', 'tierra', 'juega', 'cuenta']) paso where paso = any(p_hizo)),
          coalesce(substring(p_version from '^\d{1,3}\.\d{1,3}'), ''));
end $$;

create or replace function public.club_crear(p_nombre int, p_apellido int, p_lema int, p_insignia int, p_color int) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); w json := club_palabras(); nom text; nuevo bigint;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_de_uno_en_uno('club');
  if not exists (select 1 from perfiles where id = yo) then raise exception 'Primero entra al Mundo en línea' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'plaza') then raise exception 'Los clubes están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if exists (select 1 from club_miembros where jugador = yo) then raise exception 'Ya estás en un club. Sal de él para crear otro.' using errcode = 'P0001'; end if;
  if num_nulls(p_nombre, p_apellido, p_lema, p_insignia, p_color) > 0 or p_nombre not between 1 and 16 or p_apellido not between 1 and 16 or p_lema not between 1 and 8 or p_insignia not between 1 and 12 or p_color not between 1 and 8 then
    raise exception 'Elige el nombre, el lema, la insignia y el color de las listas' using errcode = '22023'; end if;
  if (select count(*) from club_creados where jugador = yo and creado > now() - interval '1 day') >= 2 then
    raise exception 'Ya creaste 2 clubes hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  nom := 'Las ' || (w->'nombres'->>(p_nombre - 1)) || ' ' || (w->'apellidos'->>(p_apellido - 1));
  if exists (select 1 from clubes where nombre = nom) then raise exception 'Ya existe un club con ese nombre. Elige otra combinación.' using errcode = 'P0001'; end if;
  insert into clubes(nombre, lema, insignia, color, creador) values (nom, p_lema, p_insignia, p_color, yo) returning id into nuevo;
  insert into club_miembros(jugador, club) values (yo, nuevo);
  insert into club_creados(jugador) values (yo);
  return json_build_object('ok', true, 'club', mitopia_club_json(nuevo));
end $$;

create or replace function public.club_unirse(p_club bigint) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_de_uno_en_uno('club');
  if not exists (select 1 from perfiles where id = yo) then raise exception 'Primero entra al Mundo en línea' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'plaza') then raise exception 'Los clubes están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if exists (select 1 from club_miembros where jugador = yo) then raise exception 'Ya estás en un club. Sal de él para unirte a otro.' using errcode = 'P0001'; end if;
  perform 1 from clubes where id = p_club for update;
  if not found then raise exception 'Ese club no existe' using errcode = 'P0001'; end if;
  if (select count(*) from club_miembros where club = p_club) >= 20 then raise exception 'Ese club ya está lleno (20 de 20).' using errcode = 'P0001'; end if;
  insert into club_miembros(jugador, club) values (yo, p_club);
  return json_build_object('ok', true, 'club', mitopia_club_json(p_club));
end $$;

create or replace function public.club_chat_enviar(p_texto text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); cl bigint; t text; mal text; nid bigint;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_de_uno_en_uno('chat');
  select club into cl from club_miembros where jugador = yo;
  if cl is null then raise exception 'Primero únete a un club.' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'chat') then raise exception 'El chat de los clubes está apagado por la cuenta familiar.' using errcode = 'P0001'; end if;
  t := btrim(regexp_replace(regexp_replace(coalesce(p_texto, ''), '[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e<>]', ' ', 'g'), '\s+', ' ', 'g'));
  if t = '' then raise exception 'Escribe algo antes de enviar.' using errcode = 'P0001'; end if;
  if char_length(t) > 200 then raise exception 'El mensaje es muy largo (máximo 200 letras).' using errcode = 'P0001'; end if;
  mal := mitopia_texto_problema(t);
  if mal = 'groserias' then raise exception 'Ese mensaje tiene palabras que no se permiten en Mitopía. Escríbelo de otra forma, con cariño.' using errcode = 'P0001';
  elsif mal in ('datos', 'enlace') then raise exception 'Por tu seguridad no se pueden compartir teléfonos, correos, direcciones, escuelas, apellidos, enlaces ni redes sociales, ni quedar de verse en persona.' using errcode = 'P0001';
  elsif mal = 'clave' then raise exception 'Nunca compartas tu contraseña con nadie, ni siquiera con amigos.' using errcode = 'P0001';
  elsif mal = 'spam' then raise exception 'Demasiadas letras repetidas. Escribe tu mensaje de otra forma.' using errcode = 'P0001';
  end if;
  if (select count(*) from club_mensajes where de = yo and creado > now() - interval '1 minute') >= 5 then
    raise exception 'Vas muy rápido. Espera un momentito antes de escribir otra vez.' using errcode = 'P0001'; end if;
  if (select count(*) from club_mensajes where de = yo and creado > now() - interval '1 day') >= 300 then
    raise exception 'Ya escribiste muchos mensajes hoy. ¡Mañana sigues platicando!' using errcode = 'P0001'; end if;
  if exists (select 1 from club_mensajes where de = yo and club = cl and lower(texto) = lower(t) and creado > now() - interval '2 minutes') then
    raise exception 'Ya enviaste ese mensaje.' using errcode = 'P0001'; end if;
  delete from club_mensajes where creado < now() - interval '30 days';
  insert into club_mensajes(club, de, texto) values (cl, yo, t) returning id into nid;
  return json_build_object('ok', true, 'id', nid, 'texto', t);
end $$;

create or replace function public.botella_lanzar(p_objeto text, p_nivel int, p_nota int default 0, p_historia jsonb default '{}'::jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; d jsonb; n int;
        nota int := coalesce(p_nota, 0); historia jsonb := coalesce(p_historia, '{}'::jsonb);
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_de_uno_en_uno('botella');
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

create or replace function public.tablero_premio(p_lugar int) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := (now() at time zone 'America/Mexico_City')::date; f public.tablero_premios;
        w int[]; n numeric; i int := 1; premios int[] := array[10000, 20000, 50000, 80000, 100000];
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into f from tablero_premios where jugador = yo and dia = hoy;
  if found then return json_build_object('premio', f.premio, 'cobrado', f.cobrado, 'nuevo', false); end if;
  p_lugar := greatest(1, least(4, coalesce(p_lugar, 4)));
  w := case p_lugar when 1 then array[30, 30, 22, 12, 6] when 2 then array[42, 30, 16, 8, 4] when 3 then array[48, 30, 13, 6, 3] else array[52, 30, 11, 5, 2] end;
  n := random() * 100;
  while i < 5 and n >= w[i] loop n := n - w[i]; i := i + 1; end loop;
  insert into tablero_premios(jugador, dia, premio, lugar) values (yo, hoy, premios[i], p_lugar) on conflict (jugador, dia) do nothing;
  if not found then                                       -- dos pestañas a la vez: vale el que salió primero
    return (select json_build_object('premio', premio, 'cobrado', cobrado, 'nuevo', false) from tablero_premios where jugador = yo and dia = hoy); end if;
  return json_build_object('premio', premios[i], 'cobrado', false, 'nuevo', true);
end $$;

create or replace function public.rueda_girar(p_rueda text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := mitopia_hoy(); n int; r numeric; o int := 0; i int;
        w int[] := array[22, 18, 18, 10, 14, 10, 6, 2];    -- de cada cien giros, cuántos caen en cada gajo
        premio jsonb := mitopia_ajuste('palancas')->'rueda';
        doble boolean := mitopia_doble('ruedas');
        mp int[] := array[(premio->>0)::int, (premio->>1)::int, 0, (premio->>2)::int, 0, 0, (premio->>3)::int, (premio->>4)::int];
        gana int;
        coms text[] := array['manzana', 'pescado', 'galleta', 'taco', 'sushi', 'pastel', 'baya', 'ramen', 'coco', 'chocolate', 'pan', 'algodon', 'sopa', 'te', 'mango', 'huevo', 'caramelo', 'tomate', 'fresa', 'maiz', 'zanahoria', 'calabaza', 'florluna', 'ensalada', 'elote', 'pastelfresa', 'jugo', 'tartamoras', 'algadulce', 'panvolcan', 'chocolatecumbre', 'fideosneon', 'datilesmiel', 'heladoastro', 'coctelselva', 'ambrosiauvas', 'pandemuerto', 'malvaviscos', 'sopapantano', 'galletatuerca', 'galletabarco', 'bollovapor', 'geodadulce', 'jugobaobab', 'gomitasbloque', 'huevodino', 'galletasletras', 'sopacampamento', 'manzanacaramelo', 'tartalavanda', 'pandatil', 'tementa', 'bollobruma', 'pescadococo', 'aguacoco', 'empanadamar', 'paletalago', 'perlasazucar', 'gelatinamar', 'panferia', 'jugouva', 'chocohumo', 'panhorno', 'castanas', 'galletajengibre', 'gelatinalimon', 'hamburguesaveg', 'heladoarcoiris', 'nectarflor', 'panpetalo', 'tebrumadorada', 'mielsilvestre', 'aceitunasdulces', 'panhigo', 'capsulacomida', 'ensaladaflotante', 'dulcecometa', 'jengibre', 'ponche', 'baston', 'rosca', 'galletaluna', 'colacion', 'tejocote', 'cana', 'frijol', 'calabaza_dulce', 'fantasma_dulce', 'manzana_luna'];
        pins text[] := array['marmol', 'dulce', 'juguete', 'bosque', 'pantano'];
        tipo text := null; obj text := null; res json;
begin
  -- solo queda la Rueda del Gran Árbol: la de la Torre Dona y la del Carrito cerraron en la v32.0
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_rueda is distinct from 'arbol' then raise exception 'Esa rueda no existe' using errcode = '22023'; end if;
  if not exists (select 1 from partidas where id = yo) then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  insert into ruedas_giros(jugador, dia, rueda, n) values (yo, hoy, p_rueda, 1)
    on conflict (jugador, dia, rueda) do update set n = ruedas_giros.n + 1 where ruedas_giros.n < 3
    returning ruedas_giros.n into n;
  if n is null then raise exception 'Ya diste tus 3 vueltas de hoy en esta rueda. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  r := random() * 100;
  for i in 1..8 loop
    if r < w[i] then o := i - 1; exit; end if;
    r := r - w[i];
  end loop;
  if o = 2 then tipo := 'com'; obj := coms[1 + floor(random() * array_length(coms, 1))::int]; end if;
  if o = 5 then tipo := 'pin'; obj := pins[1 + floor(random() * array_length(pins, 1))::int]; end if;
  gana := mp[o + 1] * case when doble then 2 else 1 end;
  res := mitopia_acredita(yo, gana, tipo, obj, case when obj is null then 0 else 1 end);
  update ruedas_giros set ultimo = jsonb_build_object('o', o, 'objeto', obj, 'mp', gana) where jugador = yo and dia = hoy and rueda = p_rueda;
  return (res::jsonb || jsonb_build_object('o', o, 'tipo', tipo, 'objeto', obj, 'mp', gana, 'doble', doble, 'n', n, 'quedan', 3 - n))::json;
end $$;

-- ---------- Trueques ----------
create or replace function public.mitopia_vence_trueques() returns void
language sql security definer set search_path = public as $$
  update trueques set estado = 'vencido', cerrado = now() where id in (
    select id from trueques where estado = 'abierto' and creado < now() - interval '48 hours' for update skip locked);
$$;

create or replace function public.trueque_proponer(p_para uuid, p_da jsonb, p_pide jsonb, p_nota text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_de_uno_en_uno('trueque');
  if p_para = yo then raise exception 'No puedes hacer un trueque contigo' using errcode = 'P0001'; end if;
  if not coalesce(mitopia_cosas_ok(p_da) and mitopia_cosas_ok(p_pide), false) then raise exception 'Elige de 1 a 3 cosas de cada lado (de 1 a 5 de cada una)' using errcode = '22023'; end if;
  if not exists (select 1 from perfiles where id = p_para) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'trueques') then raise exception 'Los trueques están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if mitopia_familiar(p_para, 'trueques') then raise exception 'Ese jugador no recibe trueques.' using errcode = 'P0001'; end if;
  perform mitopia_vence_trueques();
  select count(*) into n from trueques where de = yo and estado = 'abierto';
  if n >= 5 then raise exception 'Ya tienes 5 trueques esperando respuesta.' using errcode = 'P0001'; end if;
  select count(*) into n from trueques where de = yo and creado > now() - interval '1 day';
  if n >= 10 then raise exception 'Ya propusiste 10 trueques hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  res := mitopia_quita(yo, p_da);   -- lo que ofreces sale de tu partida y queda en depósito
  insert into trueques(de, para, da, pide, nota) values (yo, p_para, p_da, p_pide, left(coalesce(p_nota, ''), 80));
  return res;
end $$;

create or replace function public.trueque_responder(p_id bigint, p_acepta boolean) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); t public.trueques; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_vence_trueques();
  select * into t from trueques where id = p_id and para = yo for update;
  if not found then raise exception 'Ese trueque no existe' using errcode = 'P0001'; end if;
  if t.estado <> 'abierto' then raise exception 'Ese trueque ya se cerró' using errcode = 'P0001'; end if;
  if p_acepta is not true then
    update trueques set estado = 'rechazado', cerrado = now() where id = p_id;
    return json_build_object('ok', true, 'estado', 'rechazado');
  end if;
  if mitopia_familiar(yo, 'trueques') then raise exception 'Los trueques están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  perform mitopia_quita(yo, t.pide);
  res := mitopia_pon(yo, t.da);
  update trueques set estado = 'aceptado', cerrado = now() where id = p_id;
  -- siempre en el mismo orden: dos trueques cruzados no se esperan uno al otro
  perform mitopia_aporta(least(yo, t.de), 'trueques'); perform mitopia_aporta(greatest(yo, t.de), 'trueques');
  return (res::jsonb || jsonb_build_object('estado', 'aceptado'))::json;
end $$;

-- ---------- Centro de mando: una partida rota no lo detiene ----------
create or replace function public.adm_jugadores(p_busca text default ''::text, p_orden text default 'visto'::text, p_limite integer default 60)
returns json language plpgsql stable security definer set search_path to 'public' as $function$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x), '[]'::json) from (
    select p.id, p.nick, p.nivel, p.criaturas, p.creado, p.visto, p.criatura,
           mitopia_cantidad(x.datos->'coins') as mitopuntos, x.version, x.actualizado, x.dispositivo,
           s.hasta as suspendido, s.motivo, coalesce(s.bloqueo, false) as bloqueado,
           (select count(*) from alertas a where a.jugador = p.id and not a.revisada) as alertas,
           (select count(*) from reportes r where r.sobre = p.id and not r.atendido) as reportes,
           exists (select 1 from admins ad where ad.id = p.id) as admin
    from perfiles p
    left join partidas x on x.id = p.id
    left join suspensiones s on s.jugador = p.id and s.hasta > now()
    where coalesce(p_busca, '') = '' or p.nick ilike '%' || replace(replace(p_busca, '%', ''), '_', '') || '%'
    order by case when p_orden = 'mitopuntos' then mitopia_cantidad(x.datos->'coins') end desc nulls last,
             case when p_orden = 'nivel' then p.nivel end desc,
             case when p_orden = 'nuevos' then p.creado end desc,
             p.visto desc
    limit greatest(1, least(coalesce(p_limite, 60), 200))) x);
end $function$;

-- 3) Comidas especiales (Ambrosía y Néctar estelar): ya no salen en las ruedas ni con los viajeros.
do $$
declare f text; n text;
begin
  foreach n in array array['rueda_girar', 'mundo_accion'] loop
    select pg_get_functiondef(p.oid) into f from pg_proc p where p.proname = n and p.pronamespace = 'public'::regnamespace;
    if f is not null and (position('''ambrosia'', ' in f) > 0 or position('''nectar'', ' in f) > 0 or position('''ambrosia'',' in f) > 0 or position('''nectar'',' in f) > 0) then
      f := replace(replace(f, '''ambrosia'', ', ''), '''nectar'', ', '');
      f := replace(replace(f, '''ambrosia'',', ''), '''nectar'',', '');
      f := replace(f, 'obj := ''ambrosia''; cant := 3;', 'obj := ''ambrosia''; cant := 1;');
      execute f;
    end if;
  end loop;
end $$;

create or replace function public.adm_resumen() returns json
language plpgsql stable security definer set search_path = public as $$
declare hoy date := (now() at time zone 'America/Mexico_City')::date;
begin
  perform mitopia_exige_admin();
  return json_build_object(
    'jugadores',   (select count(*) from perfiles),
    'ahora',       (select count(*) from perfiles where visto > now() - interval '10 minutes'),
    'hoy',         (select count(*) from perfiles where visto > now() - interval '1 day'),
    'semana',      (select count(*) from perfiles where visto > now() - interval '7 days'),
    'nuevos_hoy',  (select count(*) from perfiles where creado > now() - interval '1 day'),
    'partidas',    (select count(*) from partidas),
    'mitopuntos',  (select coalesce(sum(mitopia_cantidad(datos->'coins')), 0) from partidas),
    'regalos_hoy', (select count(*) from regalos where creado > now() - interval '1 day'),
    'mensajes_hoy',(select count(*) from muro where creado > now() - interval '1 day'),
    'records',     (select count(*) from records),
    'alertas',     (select count(*) from alertas where not revisada),
    'reportes',    (select count(*) from reportes where not atendido),
    'suspendidos', (select count(*) from suspensiones where hasta > now()),
    'premios',     (select count(*) from premios where reclamado is null),
    'tablero',     (select json_build_object('partidas', count(*), 'mitopuntos', coalesce(sum(premio), 0)) from tablero_premios where dia = hoy),
    'aviso',       aviso_vigente(),
    'serie',       (select json_agg(json_build_object('dia', g::date,
                      'nuevos', (select count(*) from perfiles where (creado at time zone 'America/Mexico_City')::date = g::date)) order by g)
                    from generate_series(hoy - 13, hoy, interval '1 day') g),
    'juegos',      (select coalesce(json_agg(x), '[]'::json) from (select juego, count(distinct jugador) jugadores, max(puntos) mejor from records group by juego order by count(distinct jugador) desc, juego limit 8) x));
end $$;

-- ---------- Lo que pedían los asesores de Supabase ----------
-- Las reglas de lectura preguntan una sola vez quién eres, no una por renglón.
alter policy "muro: borrar lo propio"     on public.muro     using (de = (select auth.uid()) or para = (select auth.uid()));
alter policy "muro: escribir como uno"    on public.muro     with check (de = (select auth.uid()));
alter policy "partidas: solo la propia"   on public.partidas using (id = (select auth.uid()));
alter policy "perfiles: crear el propio"  on public.perfiles with check (id = (select auth.uid()));
alter policy "perfiles: editar el propio" on public.perfiles using (id = (select auth.uid())) with check (id = (select auth.uid()));
alter policy "plaza: escribir como uno"   on public.plaza    with check (de = (select auth.uid()));
alter policy "regalos: ver los míos"      on public.regalos  using (de = (select auth.uid()) or para = (select auth.uid()));
alter policy "reportes: enviar"           on public.reportes with check (de = (select auth.uid()));

-- Un índice por cada lista que se busca por jugador (y que Postgres recorre entera al borrar una cuenta).
create index if not exists alertas_jugador           on public.alertas(jugador, tipo, creado desc);
create index if not exists club_premios_jugador      on public.club_premios(jugador);
create index if not exists club_reportes_de          on public.club_reportes(de);
create index if not exists clubes_creador            on public.clubes(creador);
create index if not exists comunidad_aportes_jugador on public.comunidad_aportes(jugador);
create index if not exists comunidad_premios_jugador on public.comunidad_premios(jugador);
create index if not exists muro_de                   on public.muro(de, creado desc);
create index if not exists plaza_de                  on public.plaza(de, creado desc);
create index if not exists regalos_de                on public.regalos(de, creado desc);

alter table public.club_creados add column if not exists id bigint generated always as identity primary key;

-- ---------- Permisos ----------
-- Piezas internas: nadie las llama desde el navegador.
do $$ declare f text; begin
  foreach f in array array['mitopia_piezas(jsonb)', 'mitopia_partida_sana(jsonb)', 'mitopia_de_uno_en_uno(text)', 'mitopia_revisa_salto(uuid, jsonb, jsonb, timestamptz)',
    'mitopia_alertas_tope()', 'mitopia_nick_feo(text)', 'mitopia_criatura_limpia(jsonb)', 'mitopia_total_inv(jsonb)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
-- Con cuenta: el resumen del Mundo en línea y la regla de quién sale en las tablas. Sin cuenta, nadie los pide.
revoke all on function public.mitopia_resumen(), public.mitopia_fuera_de_tablas(uuid) from public, anon;
grant execute on function public.mitopia_resumen(), public.mitopia_fuera_de_tablas(uuid) to authenticated;
