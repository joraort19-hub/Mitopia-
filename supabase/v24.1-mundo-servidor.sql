-- ============================================================
--  Mitopía v24.1 · El mundo vivo en el servidor, estatuas para todos y chat de los clubes
--  1) La fama, los viajeros, las noches especiales, las fiestas, el misterio del Gran Árbol y la
--     Gran Colección se validan en el servidor: él decide si toca premio y lo pone en la partida.
--     Lo que cada jugador ya tenía en su dispositivo se pasa UNA sola vez (mundo_migrar), sin pagar
--     nada de nuevo y con topes razonables.
--  2) Estatuas de la Plaza visibles para todos (nombre, criatura, título), con enlace al perfil.
--  3) Chat de texto libre dentro de cada club, con filtro en el servidor (groserías, teléfonos,
--     correos, direcciones, enlaces, redes sociales y contraseñas), límite de mensajes por minuto,
--     reportes (dos reportes lo ocultan solos), suspensiones, moderación desde el Centro de mando
--     y apagado desde la cuenta familiar (apagado de entrada en las cuentas familiares).
--  Necesita v23.9 y v24.0. Aplicar después de ellas. Se puede volver a ejecutar sin perder datos.
--  No borra tablas ni políticas.
-- ============================================================

-- ---------- Utilidades ----------
-- Hash FNV-1a de 32 bits: el navegador usa exactamente el mismo, así la hora dorada y los viajeros
-- del día coinciden en los dos lados.
create or replace function public.mitopia_fnv(s text) returns bigint
language plpgsql immutable as $$
declare h bigint := 2166136261; i int;
begin
  for i in 1..coalesce(length(s), 0) loop
    h := ((h # ascii(substr(s, i, 1))) * 16777619) % 4294967296;
  end loop;
  return h;
end $$;

-- Hora local del jugador: p_tz es getTimezoneOffset() del navegador (minutos; México = 360)
create or replace function public.mitopia_local(p_tz int) returns timestamp
language sql stable as $$
  select (now() at time zone 'UTC') - make_interval(mins => greatest(-840, least(840, coalesce(p_tz, 360))))
$$;

create or replace function public.mitopia_tierras() returns text[]
language sql immutable as $$ select array['isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis'] $$;

-- Hora dorada de una tierra en una fecha (de 9 a 20 h)
create or replace function public.mitopia_hora_dorada(p_fecha date, p_k text) returns int
language sql immutable as $$ select 9 + (mitopia_fnv('hd' || to_char(p_fecha, 'YYYY-MM-DD') || p_k) % 12)::int $$;

-- Los 3 viajeros del día: [{k: lugar, v: viajero 0..7, x, y}]
create or replace function public.mitopia_viajeros(p_fecha date) returns jsonb
language plpgsql immutable as $$
declare lug text[] := mitopia_tierras() || 'central'::text; vs int[] := array[0,1,2,3,4,5,6,7]; f text := to_char(p_fecha, 'YYYY-MM-DD');
        r jsonb := '[]'::jsonb; i int; a int; b int;
begin
  for i in 0..2 loop
    a := 1 + (mitopia_fnv('vis' || f || 'l' || i) % array_length(lug, 1))::int;
    b := 1 + (mitopia_fnv('vis' || f || 'v' || i) % array_length(vs, 1))::int;
    r := r || jsonb_build_object('k', lug[a], 'v', vs[b],
      'x', 12 + (mitopia_fnv('vis' || f || 'x' || i) % 7200) / 100.0, 'y', 30 + (mitopia_fnv('vis' || f || 'y' || i) % 4500) / 100.0);
    lug := lug[1:a-1] || lug[a+1:]; vs := vs[1:b-1] || vs[b+1:];
  end loop;
  return r;
end $$;

-- Fiesta de una fecha: {id, k (tierra), com (comida), clave}
create or replace function public.mitopia_fiesta(p_fecha date) returns jsonb
language plpgsql immutable as $$
declare md text := to_char(p_fecha, 'MM-DD'); f text[];
        fi text[][] := array[
          ['anio','12-31','01-02','ambrosiauvas','isla'], ['reyes','01-05','01-06','rosca','dulce'],
          ['amistad','02-13','02-14','chocolate','dulce'], ['primavera','03-20','03-21','nectarflor','isla'],
          ['ninez','04-29','04-30','heladoarcoiris','heroes'], ['verano','06-20','06-21','aguacoco','coralina'],
          ['patria','09-15','09-16','elote','heroes'], ['otono','09-22','09-23','calabaza','caldera'],
          ['muertos','10-31','11-02','pandemuerto','cempasuchil'], ['posadas','12-16','12-23','ponche','aurora'],
          ['navidad','12-24','12-25','baston','aurora']];
        i int; y int := extract(year from p_fecha)::int;
begin
  for i in 1..array_length(fi, 1) loop
    if (fi[i][2] <= fi[i][3] and md between fi[i][2] and fi[i][3]) or (fi[i][2] > fi[i][3] and (md >= fi[i][2] or md <= fi[i][3])) then
      return jsonb_build_object('id', fi[i][1], 'com', fi[i][4], 'k', fi[i][5],
        'clave', fi[i][1] || (case when fi[i][2] > fi[i][3] and md <= fi[i][3] then y - 1 else y end)::text);
    end if;
  end loop;
  return null;
end $$;

-- Noche especial a una hora local: devuelve la fecha de la noche ('YYYY-MM-DD') o null
create or replace function public.mitopia_noche(p_l timestamp, p_tz int) returns text
language plpgsql immutable as $$
declare hh int := extract(hour from p_l)::int; fn date; md text; edad numeric; t timestamp;
begin
  if not (hh >= 19 or hh < 6) then return null; end if;
  fn := (p_l - interval '6 hours')::date; md := to_char(fn, 'MM-DD');
  if md = any(array['01-03','04-22','05-06','08-12','08-13','10-21','11-17','12-13','12-14','12-22','12-21','06-21']) then return to_char(fn, 'YYYY-MM-DD'); end if;
  t := fn + time '23:00' + make_interval(mins => greatest(-840, least(840, coalesce(p_tz, 360))));
  edad := mod(mod((extract(epoch from t - timestamp '2000-01-06 18:14') / 86400)::numeric, 29.530588853) + 29.530588853, 29.530588853);
  if abs(edad - 14.765) < 1 then return to_char(fn, 'YYYY-MM-DD'); end if;
  return null;
end $$;

-- ============================================================
--  1) El mundo vivo de cada jugador
-- ============================================================
create table if not exists public.mundo_jugador (
  jugador    uuid primary key references public.perfiles(id) on delete cascade,
  fama       jsonb not null default '{}'::jsonb,   -- {tierra: puntos}
  fama_n     jsonb not null default '{}'::jsonb,   -- {tierra: nivel ya premiado}
  vis_d      jsonb not null default '{}'::jsonb,   -- {tierra: fecha de la última visita con fama}
  prop_d     jsonb not null default '{}'::jsonb,   -- {tierra: fecha de la última propina de hora dorada}
  jue_d      jsonb not null default '{}'::jsonb,   -- {juego: fecha}
  viajeros   jsonb not null default '{}'::jsonb,   -- {lugar: fecha del saludo}
  fiestas    jsonb not null default '{}'::jsonb,   -- {clave: fecha}
  noche      text  not null default '',
  misterio   jsonb not null default '{}'::jsonb,   -- {"0".."3": fecha, "fin": fecha}
  coleccion  jsonb not null default '{}'::jsonb,   -- {"0".."3": fecha}
  hallazgos  jsonb not null default '{}'::jsonb,   -- {"lugar-i": fecha}
  tierras    jsonb not null default '{}'::jsonb,   -- {tierra: 1} tierras visitadas alguna vez
  titulo     text  not null default '' check (char_length(titulo) <= 60),
  estatua    boolean not null default true,
  tz         int,
  tz_cambio  timestamptz,
  migrado    timestamptz,
  actualizado timestamptz not null default now()
);
alter table public.mundo_jugador enable row level security;
revoke all on public.mundo_jugador from anon, authenticated;

create or replace function public.mitopia_fama_nivel(v int) returns int
language sql immutable as $$ select case when v >= 900 then 4 when v >= 420 then 3 when v >= 180 then 2 when v >= 60 then 1 else 0 end $$;

-- Gran Colección calculada en el servidor (0 a 100)
create or replace function public.mitopia_coleccion_pc(p_yo uuid) returns numeric
language plpgsql stable security definer set search_path = public as $$
declare d jsonb; m public.mundo_jugador; s numeric := 0; n int;
        coms text[] := array['manzana','pescado','galleta','taco','sushi','pastel','baya','ramen','coco','chocolate','ambrosia','pan','algodon','sopa','te','mango','huevo','caramelo','tomate','fresa','maiz','zanahoria','calabaza','florluna','ensalada','elote','pastelfresa','tamal','jugo','tartamoras','algadulce','panvolcan','chocolatecumbre','fideosneon','datilesmiel','heladoastro','coctelselva','ambrosiauvas','pandemuerto','malvaviscos','sopapantano','galletatuerca','galletabarco','bollovapor','geodadulce','jugobaobab','gomitasbloque','huevodino','galletasletras','sopacampamento','manzanacaramelo','tartalavanda','pandatil','tementa','bollobruma','pescadococo','aguacoco','empanadamar','paletalago','perlasazucar','gelatinamar','panferia','jugouva','chocohumo','panhorno','castanas','galletajengibre','gelatinalimon','hamburguesaveg','heladoarcoiris','nectarflor','panpetalo','tebrumadorada','mielsilvestre','aceitunasdulces','panhigo','capsulacomida','ensaladaflotante','dulcecometa','jengibre','ponche','baston','rosca','galletaluna','nectar','colacion','tejocote','cana','frijol','calabaza_dulce','fantasma_dulce','manzana_luna'];
        pins text[] := array['marmol','dulce','juguete','bosque','pantano','reliquia','origami','agua','oleo','vapor','espectro','abisal','dimensional','muneca','peluche','tropical','nieve','abuelito','bebe','pirata','navideno','brujas','sigilo','hada','villano','faraon','prehistorico','sanvalentin','real','marino','aniversario'];
        esp text[] := array['aeris','ardita','aria','aullo','boti','brinco','brotin','burbu','celeste','chispita','croac','draco','flamas','ignis','jabato','keta','kipo','krok','lanitas','melenas','mono','nebulo','nutro','peco','pelusa','pelusi','pintas','pip','pipin','plumas','pogu','pompon','rino','ruge','ruko','rulito','siseo','tilo','trompo','velo','zafir','zarpon','zen','zig','zumbis'];
begin
  select datos into d from partidas where id = p_yo;
  select * into m from mundo_jugador where jugador = p_yo;
  if d is null then return 0; end if;
  -- sabores probados
  select count(*) into n from jsonb_each_text(case when jsonb_typeof(d->'clasico'->'m236'->'sab') = 'object' then d->'clasico'->'m236'->'sab' else '{}'::jsonb end) e
    where e.key = any(coms) and e.value ~ '^[0-9.]+$' and e.value::numeric > 0;
  s := s + least(1, n / array_length(coms, 1)::numeric);
  -- pinceles
  select count(*) into n from jsonb_each_text(case when jsonb_typeof(d->'brushes') = 'object' then d->'brushes' else '{}'::jsonb end) e
    where e.key = any(pins) and e.value ~ '^[0-9.]+$' and e.value::numeric > 0;
  s := s + least(1, n / array_length(pins, 1)::numeric);
  -- accesorios
  select count(distinct x) into n from jsonb_array_elements_text(case when jsonb_typeof(d->'owned') = 'array' then d->'owned' else '[]'::jsonb end) x where x ~ '^[a-z0-9_-]{1,40}$';
  s := s + least(1, n / 2083.0);
  -- especies adoptadas
  select count(distinct p->>'species') into n from jsonb_array_elements(case when jsonb_typeof(d->'pets') = 'array' then d->'pets' else '[]'::jsonb end) p
    where jsonb_typeof(p) = 'object' and p->>'species' = any(esp);
  s := s + least(1, n / array_length(esp, 1)::numeric);
  if m.jugador is not null then
    s := s + least(1, (select count(*) from jsonb_object_keys(m.hallazgos)) / 30.0);
    s := s + least(1, coalesce((select sum(least(4, greatest(0, value::int))) from jsonb_each_text(m.fama_n)), 0) / 36.0);
    s := s + least(1, (select count(*) from jsonb_object_keys(m.misterio) k where k in ('0','1','2','3','fin')) / 5.0);
  end if;
  return round(s / 7 * 100, 2);
end $$;
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;

-- Títulos que el jugador ya se ganó
create or replace function public.mitopia_titulos(m public.mundo_jugador) returns text[]
language plpgsql immutable as $$
declare r text[] := '{}'; nom jsonb := '{"isla":"Isla del Gran Árbol","aurora":"Aldea Aurora","caldera":"Caldera de Engranes","coralina":"Ciudad Coralina","cempasuchil":"Pueblo Cempasúchil","draco":"Isla Draco","dulce":"Villa Dulce","heroes":"Ciudad de los Héroes","oasis":"Oasis Espejismo"}';
        k text; t text[] := array['bronce','plata','oro','diamante']; i int;
begin
  foreach k in array mitopia_tierras() loop
    if coalesce((m.fama_n->>k)::int, 0) >= 4 then r := r || ('Leyenda de ' || (nom->>k)); end if;
  end loop;
  if m.misterio ? 'fin' then r := r || 'Guardián del Gran Árbol'::text; end if;
  for i in 0..3 loop if m.coleccion ? i::text then r := r || ('Coleccionista de ' || t[i + 1]); end if; end loop;
  return r;
end $$;

-- Estado para el navegador (con los mismos nombres que usa la partida: c.clasico.m240)
create or replace function public.mitopia_mundo_json(m public.mundo_jugador) returns jsonb
language sql immutable as $$
  select jsonb_build_object('migrado', m.migrado is not null, 'fama', m.fama, 'famaN', m.fama_n, 'visD', m.vis_d, 'propD', m.prop_d,
    'jueD', m.jue_d, 'vis', m.viajeros, 'fi', m.fiestas, 'noche', m.noche, 'mis', m.misterio, 'col', m.coleccion, 'hz', m.hallazgos,
    'tierras', m.tierras, 'tit', m.titulo, 'estatua', m.estatua)
$$;

create or replace function public.mundo_estado() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); m public.mundo_jugador;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into m from mundo_jugador where jugador = yo;
  if not found then return json_build_object('migrado', false); end if;
  return (mitopia_mundo_json(m) || jsonb_build_object('pc', mitopia_coleccion_pc(yo)))::json;
end $$;
revoke all on function public.mundo_estado() from public, anon;
grant execute on function public.mundo_estado() to authenticated;

-- Pasa lo que ya había en el dispositivo, una sola vez y sin pagar nada de nuevo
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
    if (p->'tierras'->>k) ~ '^[0-9]+$' and (p->'tierras'->>k)::int > 0 then tv := tv || jsonb_build_object(k, 1); end if;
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
revoke all on function public.mundo_migrar(jsonb, int) from public, anon;
grant execute on function public.mundo_migrar(jsonb, int) to authenticated;

-- Todas las acciones del mundo vivo pasan por aquí. El servidor revisa la regla y pone el premio.
--   visita <tierra> · juego <id> · viajero <lugar> · estrella · fiesta · misterio <cap>:<respuesta>
--   plantar · coleccion <0-3> · titulo <texto> · hallazgo <lugar-i> · estatua <0|1>
create or replace function public.mundo_accion(p_accion text, p_arg text default '', p_tz int default 360) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); m public.mundo_jugador; vtz int; cant int := 0; l timestamp; hoy date; hs text; hh int;
        tie text[] := mitopia_tierras(); lug text[] := mitopia_tierras() || 'central'::text;
        mp bigint := 0; tipo text; obj text; n int := 0; xp int := 0; avisos jsonb := '[]'; extra jsonb := '{}';
        k text; v int; nv int; fi jsonb; doble boolean; res jsonb; pc numeric; i int; r int;
        fpr int[] := array[0, 3000, 8000, 15000, 30000]; fnom text[] := array['Visitante','Conocido','Vecino','Querido','Leyenda'];
        jt jsonb := '{"vuelohada":"isla","memoplaza":"isla","rebotecoco":"isla","trineo":"aurora","patinaje":"aurora","juguetes":"aurora","lava":"caldera","vagoneta":"caldera","meteoritos":"caldera","nado":"coralina","coro":"coralina","rebotelago":"coralina","calaveritas":"cempasuchil","fantasmas":"cempasuchil","espiritus":"cempasuchil","guardianes":"draco","ascenso":"draco","luciernagas":"draco","petalos":"dulce","ritmo":"dulce","torre":"dulce","pelota":"heroes","saltos":"heroes","coco":"heroes","memorama":"oasis","asteroides":"oasis","dunas":"oasis"}';
        coms text[] := array['manzana','pescado','galleta','taco','sushi','pastel','baya','ramen','coco','chocolate','ambrosia','pan','algodon','sopa','te','mango','huevo','caramelo','tomate','fresa','maiz','zanahoria','calabaza','florluna','ensalada','elote','pastelfresa','tamal','jugo','tartamoras','algadulce','panvolcan','chocolatecumbre','fideosneon','datilesmiel','heladoastro','coctelselva','ambrosiauvas','pandemuerto','malvaviscos','sopapantano','galletatuerca','galletabarco','bollovapor','geodadulce','jugobaobab','gomitasbloque','huevodino','galletasletras','sopacampamento','manzanacaramelo','tartalavanda','pandatil','tementa','bollobruma','pescadococo','aguacoco','empanadamar','paletalago','perlasazucar','gelatinamar','panferia','jugouva','chocohumo','panhorno','castanas','galletajengibre','gelatinalimon','hamburguesaveg','heladoarcoiris','nectarflor','panpetalo','tebrumadorada','mielsilvestre','aceitunasdulces','panhigo','capsulacomida','ensaladaflotante','dulcecometa','jengibre','ponche','baston','rosca','galletaluna','nectar','colacion','tejocote','cana','frijol','calabaza_dulce','fantasma_dulce','manzana_luna'];
        req text[][] := array[['central-2','central-2'],['draco-2','heroes-1'],['aurora-1','oasis-2'],['cempasuchil-2','central-0']];
        resp int[] := array[0, 1, 1, 1]; ct int[] := array[15, 35, 60, 90]; cmp int[] := array[5000, 15000, 40000, 100000];
        cnom text[] := array['bronce','plata','oro','diamante'];
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from partidas where id = yo) then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  select * into m from mundo_jugador where jugador = yo for update;
  if not found or m.migrado is null then raise exception 'Primero hay que pasar tu mundo vivo al servidor. Recarga la página.' using errcode = 'P0001'; end if;
  -- zona horaria: se puede cambiar una vez por semana (así nadie salta de día para cobrar dos veces)
  vtz := greatest(-840, least(840, coalesce(p_tz, 360)));
  if m.tz is null then update mundo_jugador set tz = vtz where jugador = yo; m.tz := vtz;
  elsif m.tz <> vtz and (m.tz_cambio is null or m.tz_cambio < now() - interval '7 days') then
    update mundo_jugador set tz = vtz, tz_cambio = now() where jugador = yo; m.tz := vtz;
  end if;
  l := mitopia_local(m.tz); hoy := l::date; hs := to_char(hoy, 'YYYY-MM-DD'); hh := extract(hour from l)::int;
  fi := mitopia_fiesta(hoy); p_arg := coalesce(p_arg, '');

  if p_accion in ('visita', 'juego', 'viajero', 'hallazgo') then
    -- quién gana fama y cuánta
    if p_accion = 'visita' then
      k := p_arg; if not k = any(tie) then raise exception 'Esa tierra no existe' using errcode = '22023'; end if;
      m.tierras := m.tierras || jsonb_build_object(k, 1);
      if m.vis_d->>k is distinct from hs then
        m.vis_d := m.vis_d || jsonb_build_object(k, hs); n := case when hh = mitopia_hora_dorada(hoy, k) then 20 else 10 end;
      end if;
      if hh = mitopia_hora_dorada(hoy, k) and m.prop_d->>k is distinct from hs then
        m.prop_d := m.prop_d || jsonb_build_object(k, hs); mp := mp + 2000;
        avisos := avisos || jsonb_build_object('ic', 'sol', 't', 'propina', 'k', k, 'mp', 2000);
      end if;
    elsif p_accion = 'juego' then
      if not jt ? p_arg then raise exception 'Ese juego no existe' using errcode = '22023'; end if;
      k := jt->>p_arg;
      if m.jue_d->>p_arg is distinct from hs then m.jue_d := m.jue_d || jsonb_build_object(p_arg, hs); n := 6; end if;
    elsif p_accion = 'viajero' then
      if not p_arg = any(lug) then raise exception 'Ese lugar no existe' using errcode = '22023'; end if;
      select e.value into res from jsonb_array_elements(mitopia_viajeros(hoy)) e where e.value->>'k' = p_arg;
      if res is null then raise exception 'Hoy no hay visitas por aquí. Mira en «Mundo vivo» dónde andan los viajeros.' using errcode = 'P0001'; end if;
      if m.viajeros->>p_arg = hs then raise exception 'Ya saludaste a este viajero hoy. ¡Mañana pasa alguien más!' using errcode = 'P0001'; end if;
      m.viajeros := m.viajeros || jsonb_build_object(p_arg, hs);
      tipo := 'com'; obj := coms[1 + floor(random() * array_length(coms, 1))::int]; cant := 1; mp := mp + 1500; xp := 2;
      extra := jsonb_build_object('viajero', (res->>'v')::int);
      if p_arg <> 'central' then k := p_arg; n := 10; end if;
    else
      if p_arg !~ '^[a-z]+-[0-2]$' or not split_part(p_arg, '-', 1) = any(lug) then raise exception 'Ese secreto no existe' using errcode = '22023'; end if;
      if not m.hallazgos ? p_arg then
        m.hallazgos := m.hallazgos || jsonb_build_object(p_arg, hs);
        if split_part(p_arg, '-', 1) <> 'central' then k := split_part(p_arg, '-', 1); n := 15; end if;
      end if;
    end if;
    if n > 0 and k is not null then
      doble := fi is not null and fi->>'k' = k; n := n * (case when doble then 2 else 1 end);
      v := coalesce((m.fama->>k)::int, 0) + n; m.fama := m.fama || jsonb_build_object(k, v); nv := mitopia_fama_nivel(v);
      extra := extra || jsonb_build_object('fama', n, 'tierra', k, 'doble', doble);
      if nv > coalesce((m.fama_n->>k)::int, 0) then
        m.fama_n := m.fama_n || jsonb_build_object(k, nv); mp := mp + fpr[nv + 1];
        avisos := avisos || jsonb_build_object('ic', 'estrella', 't', 'nivel', 'k', k, 'nivel', nv, 'nombre', fnom[nv + 1], 'mp', fpr[nv + 1]);
      end if;
    end if;

  elsif p_accion = 'estrella' then
    k := mitopia_noche(l, m.tz);
    if k is null then raise exception 'La estrella ya se fue. Vuelve en una noche especial.' using errcode = 'P0001'; end if;
    if m.noche = k then raise exception 'Ya pediste tu deseo de esta noche.' using errcode = 'P0001'; end if;
    m.noche := k; mp := 3000; xp := 2;

  elsif p_accion = 'fiesta' then
    if fi is null then raise exception 'Hoy no hay fiesta. Mira el calendario en «Mundo vivo».' using errcode = 'P0001'; end if;
    if m.fiestas ? (fi->>'clave') then raise exception 'Ya recibiste el regalo de esta fiesta. ¡Que la disfrutes!' using errcode = 'P0001'; end if;
    m.fiestas := m.fiestas || jsonb_build_object(fi->>'clave', hs); tipo := 'com'; obj := fi->>'com'; cant := 2; mp := 5000; xp := 3;
    extra := jsonb_build_object('fiesta', fi->>'id');

  elsif p_accion = 'misterio' then
    if p_arg !~ '^[0-3]:[0-2]$' then raise exception 'Respuesta inválida' using errcode = '22023'; end if;
    i := split_part(p_arg, ':', 1)::int; r := split_part(p_arg, ':', 2)::int;
    if m.misterio ? i::text then raise exception 'Ya resolviste este capítulo.' using errcode = 'P0001'; end if;
    if i > 0 and not m.misterio ? (i - 1)::text then raise exception 'Primero resuelve el capítulo anterior.' using errcode = 'P0001'; end if;
    if not (m.hallazgos ? req[i + 1][1] and m.hallazgos ? req[i + 1][2]) or (i = 3 and (select count(*) from jsonb_object_keys(m.tierras)) < 9) then
      raise exception 'Todavía te faltan pistas para este capítulo.' using errcode = 'P0001'; end if;
    if r <> resp[i + 1] then raise exception 'Mmm, no es eso. Vuelve a leer la historia con calma y elige otra vez.' using errcode = 'P0001'; end if;
    m.misterio := m.misterio || jsonb_build_object(i::text, hs); mp := 10000; xp := 4; extra := jsonb_build_object('cap', i);

  elsif p_accion = 'plantar' then
    if m.misterio ? 'fin' then raise exception 'La semilla ya está plantada. ¡El Gran Árbol florece gracias a ti!' using errcode = 'P0001'; end if;
    if not (m.misterio ?& array['0','1','2','3']) then raise exception 'Primero resuelve los cuatro capítulos del misterio.' using errcode = 'P0001'; end if;
    m.misterio := m.misterio || jsonb_build_object('fin', hs); mp := 50000; tipo := 'com'; obj := 'ambrosia'; cant := 3; xp := 10;
    avisos := avisos || jsonb_build_object('ic', 'arbol', 't', 'guardian', 'mp', 50000);

  elsif p_accion = 'coleccion' then
    if p_arg !~ '^[0-3]$' then raise exception 'Ese premio no existe.' using errcode = '22023'; end if;
    i := p_arg::int;
    if m.coleccion ? p_arg then raise exception 'Ya cobraste ese premio.' using errcode = 'P0001'; end if;
    -- (el cálculo usa la partida guardada: se sube antes de llamar)
    update mundo_jugador set fama_n = m.fama_n, hallazgos = m.hallazgos, misterio = m.misterio where jugador = yo;
    pc := mitopia_coleccion_pc(yo);
    if pc < ct[i + 1] - 0.5 then raise exception 'Te falta llegar al % %% de la Gran Colección (llevas %).', ct[i + 1], round(pc) using errcode = 'P0001'; end if;
    m.coleccion := m.coleccion || jsonb_build_object(p_arg, hs); mp := cmp[i + 1]; xp := 3; extra := jsonb_build_object('nivel', cnom[i + 1]);

  elsif p_accion = 'titulo' then
    if p_arg <> '' and not p_arg = any(mitopia_titulos(m)) then raise exception 'Ese título todavía no es tuyo.' using errcode = 'P0001'; end if;
    m.titulo := p_arg;

  elsif p_accion = 'estatua' then
    if p_arg not in ('0', '1') then raise exception 'Valor inválido' using errcode = '22023'; end if;
    m.estatua := p_arg = '1';

  else
    raise exception 'Esa acción no existe' using errcode = '22023';
  end if;

  update mundo_jugador set fama = m.fama, fama_n = m.fama_n, vis_d = m.vis_d, prop_d = m.prop_d, jue_d = m.jue_d, viajeros = m.viajeros,
    fiestas = m.fiestas, noche = m.noche, misterio = m.misterio, coleccion = m.coleccion, hallazgos = m.hallazgos, tierras = m.tierras,
    titulo = m.titulo, estatua = m.estatua, actualizado = now()
  where jugador = yo returning * into m;
  res := jsonb_build_object('ok', true);
  if mp > 0 or obj is not null then res := mitopia_acredita(yo, mp, tipo, obj, cant)::jsonb; end if;
  return (res || extra || jsonb_build_object('mp', mp, 'objeto', obj, 'n', cant, 'xp', xp,
    'avisos', avisos, 'estado', mitopia_mundo_json(m)))::json;
end $$;
revoke all on function public.mundo_accion(text, text, int) from public, anon;
grant execute on function public.mundo_accion(text, text, int) to authenticated;

-- ============================================================
--  2) Estatuas de la Plaza (las ve todo el mundo)
-- ============================================================
create or replace function public.estatuas_plaza() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.nivel_col desc, x.visto desc), '[]'::json) from (
    select p.id, p.nick, p.nivel, p.criatura, p.visto, m.titulo,
           (select max(k::int) from jsonb_object_keys(m.coleccion) k where k in ('0','1','2','3')) as nivel_col
    from mundo_jugador m join perfiles p on p.id = m.jugador
    where m.estatua and m.coleccion ? '0' and p.criatura is not null
      and not exists (select 1 from suspensiones s where s.jugador = p.id and s.hasta > now())
      and not mitopia_familiar(p.id, 'plaza')
    order by p.visto desc limit 40) x
$$;
revoke all on function public.estatuas_plaza() from public, anon;
grant execute on function public.estatuas_plaza() to authenticated;

-- Lo del mundo vivo que se muestra en el perfil de cualquier jugador
create or replace function public.mundo_perfil(p_id uuid) returns json
language sql stable security definer set search_path = public as $$
  select coalesce((select json_build_object('titulo', m.titulo, 'estatua', m.estatua and m.coleccion ? '0',
      'nivel_col', (select max(k::int) from jsonb_object_keys(m.coleccion) k where k in ('0','1','2','3')),
      'leyendas', (select count(*) from jsonb_each_text(m.fama_n) e where e.value::int >= 4),
      'guardian', m.misterio ? 'fin', 'hallazgos', (select count(*) from jsonb_object_keys(m.hallazgos)))
    from mundo_jugador m where m.jugador = p_id and m.migrado is not null), '{}'::json)
$$;
revoke all on function public.mundo_perfil(uuid) from public, anon;
grant execute on function public.mundo_perfil(uuid) to authenticated;

-- ============================================================
--  3) Chat de los clubes
-- ============================================================
-- Cuenta familiar: el chat empieza apagado
alter table public.familiar add column if not exists sin_chat boolean not null default true;

create or replace function public.mitopia_familiar(p_id uuid, p_que text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select case p_que when 'trueques' then sin_trueques when 'retos' then sin_retos when 'muro' then sin_muro
                   when 'plaza' then sin_plaza when 'chat' then sin_chat or sin_plaza end
                   from familiar where jugador = p_id), false)
$$;
revoke all on function public.mitopia_familiar(uuid, text) from public, anon, authenticated;

create or replace function public.familiar_estado() returns json
language sql stable security definer set search_path = public as $$
  select coalesce((select json_build_object('activo', true, 'sin_trueques', sin_trueques, 'sin_retos', sin_retos, 'sin_muro', sin_muro,
                    'sin_plaza', sin_plaza, 'sin_chat', sin_chat, 'minutos', minutos) from familiar where jugador = auth.uid()), json_build_object('activo', false))
$$;
revoke all on function public.familiar_estado() from public, anon;
grant execute on function public.familiar_estado() to authenticated;

create or replace function public.familiar_guardar(p_pin text, p_ajustes jsonb, p_nuevo_pin text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare yo uuid := auth.uid(); ok boolean;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if jsonb_typeof(p_ajustes) is distinct from 'object' then raise exception 'Ajustes inválidos' using errcode = '22023'; end if;
  if not exists (select 1 from familiar where jugador = yo) then
    if coalesce(p_pin, '') !~ '^[0-9]{4,6}$' then raise exception 'El PIN debe tener de 4 a 6 números' using errcode = 'P0001'; end if;
    insert into familiar(jugador, pin) values (yo, crypt(p_pin, gen_salt('bf')));
  else
    ok := mitopia_pin_ok(yo, p_pin);
    if not ok then return json_build_object('ok', false, 'motivo', 'pin'); end if;
    if p_nuevo_pin is not null then
      if p_nuevo_pin !~ '^[0-9]{4,6}$' then raise exception 'El PIN debe tener de 4 a 6 números' using errcode = 'P0001'; end if;
      update familiar set pin = crypt(p_nuevo_pin, gen_salt('bf')) where jugador = yo;
    end if;
  end if;
  update familiar set
    sin_trueques = coalesce((p_ajustes->>'sin_trueques')::boolean, sin_trueques),
    sin_retos    = coalesce((p_ajustes->>'sin_retos')::boolean, sin_retos),
    sin_muro     = coalesce((p_ajustes->>'sin_muro')::boolean, sin_muro),
    sin_plaza    = coalesce((p_ajustes->>'sin_plaza')::boolean, sin_plaza),
    sin_chat     = coalesce((p_ajustes->>'sin_chat')::boolean, sin_chat),
    minutos      = greatest(0, least(600, coalesce((p_ajustes->>'minutos')::int, minutos))),
    actualizado  = now()
  where jugador = yo;
  return json_build_object('ok', true, 'estado', familiar_estado());
end $$;
revoke all on function public.familiar_guardar(text, jsonb, text) from public, anon;
grant execute on function public.familiar_guardar(text, jsonb, text) to authenticated;

-- Filtro de texto: devuelve el motivo del problema o null si el mensaje está bien
create or replace function public.mitopia_texto_problema(p text) returns text
language plpgsql immutable as $$
declare t text := lower(coalesce(p, '')); n text; c text; j text;
        feo text := '\m(put[oa]s?|putit[oa]s?|putaz\w*|pendej\w*|pndj\w*|cabr[oa]n\w*|cabrones|ching\w*|verga|vergas|vergazo\w*|verguero|vrg|mierd\w*|culer[oa]s?|culo|culos|maric(a|as|on|ones|ona|onas|onazo)|joto\w*|zorra\w*|perra|perras|pinche\w*|mamon\w*|mamad\w*|ojete\w*|idiota\w*|estupid\w*|imbecil\w*|pito|pitos|panocha\w*|carajo|gilipoll\w*|follar|cojer|coger|cogida|sexo|sexy|sexual\w*|porno?|porn\w*|desnud\w*|encuerad\w*|tetas|chichis|pene|vagina|nalgas|retrasad\w*|naco|nacos|nigg\w*|fuck\w*|fck|fuk|shit\w*|bitch\w*|asshole\w*|dick|dicks|pussy|cunt|whore|slut|bastard\w*|motherf\w*|wtf|stfu|ptm|ptmr|alv|hdp|hdtpm|ctm|chtm|mmgv|matate|muerete|suicidate)\M';
begin
  if btrim(t) = '' then return 'vacio'; end if;
  -- contraseñas
  if t ~ '\m(contraseña|contrasena|password|passwd|pass)\M' then return 'clave'; end if;
  -- enlaces
  if t ~ '(https?:|www\.|discord\.gg|bit\.ly)' or t ~ '[a-z0-9-]\.(com|net|org|mx|io|gg|ly|me|tv|app|xyz|info|co|es|link|site|online|store)\M' then return 'enlace'; end if;
  -- correos y usuarios de redes
  if t ~ '[a-z0-9._%+-]+\s*(@|\(at\)|\[at\])\s*[a-z0-9-]+' or t ~ '@[a-z0-9_.]{2,}' or t ~ '\marroba\M' then return 'datos'; end if;
  -- teléfonos: 7 o más dígitos aunque vengan separados
  if regexp_replace(t, '[0-9][0-9.,\s]*\s*(mp|pts|puntos|mitopuntos)\M', ' ', 'g') ~ '([0-9][^0-9a-záéíóúñ]{0,3}){7,}' then return 'datos'; end if;
  -- redes sociales y formas de contacto fuera de Mitopía
  if t ~ '\m(whats ?app|wasap|wsp|telegram|instagram|insta|snapchat|snap|tiktok|tik tok|discord|facebook|messenger|kik|onlyfans|gmail|hotmail|outlook|e-?mail|mi correo|telefono|teléfono|celular|cel)\M' then return 'datos'; end if;
  -- direcciones, escuela, apellidos y encuentros en persona
  if t ~ '\m(calle|avenida|av|colonia|col|fraccionamiento|fracc|mz|lote|codigo postal|código postal)\M[^0-9]{0,25}[0-9]{1,5}' or t ~ '\mc\.? ?p\.? ?[0-9]{5}'
     or t ~ '\m(vivo en|mi casa (esta|está) en|mi direcci(o|ó)n|mi domicilio|mi escuela (es|se llama)|voy a la escuela|mi apellido|me apellido|mi nombre completo|en persona|ven a mi casa|vamos a mi casa)\M' then return 'datos'; end if;
  -- groserías (también escritas con números, acentos, letras repetidas o separadas)
  n := translate(t, 'áéíóúüñ0134 57@$', 'aeiouunoiea stas');
  n := regexp_replace(n, '([a-z])[._*\-]+(?=[a-z])', '\1', 'g');
  c := regexp_replace(n, '(.)\1+', '\1', 'g');
  j := regexp_replace(n, '\m([a-z]) (?=[a-z]\M)', '\1', 'g');
  if n ~ feo or c ~ feo or j ~ feo then return 'groserias'; end if;
  if t ~ '(.)\1{11,}' then return 'spam'; end if;
  return null;
end $$;

create table if not exists public.club_mensajes (
  id       bigint generated always as identity primary key,
  club     bigint not null references public.clubes(id) on delete cascade,
  de       uuid not null references public.perfiles(id) on delete cascade,
  texto    text not null check (char_length(texto) between 1 and 200),
  creado   timestamptz not null default now(),
  oculto   boolean not null default false,
  reportes int not null default 0
);
create index if not exists club_mensajes_club on public.club_mensajes (club, id desc);
create index if not exists club_mensajes_de on public.club_mensajes (de, creado desc);
alter table public.club_mensajes enable row level security;
revoke all on public.club_mensajes from anon, authenticated;
create or replace trigger zz_suspension before insert on public.club_mensajes for each row execute function public.mitopia_suspension();

create table if not exists public.club_reportes (
  mensaje  bigint not null references public.club_mensajes(id) on delete cascade,
  de       uuid not null references public.perfiles(id) on delete cascade,
  creado   timestamptz not null default now(),
  primary key (mensaje, de)
);
alter table public.club_reportes enable row level security;
revoke all on public.club_reportes from anon, authenticated;

create or replace function public.club_chat(p_desde bigint default 0) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); cl bigint;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select club into cl from club_miembros where jugador = yo;
  if cl is null then return json_build_object('ok', false, 'motivo', 'sin_club'); end if;
  if mitopia_familiar(yo, 'chat') then return json_build_object('ok', false, 'motivo', 'familiar'); end if;
  return json_build_object('ok', true, 'mensajes', (select coalesce(json_agg(x order by x.id), '[]'::json) from (
    select k.id, k.texto, k.creado, k.de, p.nick, k.de = yo as mio, k.oculto
    from club_mensajes k join perfiles p on p.id = k.de
    where k.club = cl and k.id > coalesce(p_desde, 0) and k.creado > now() - interval '7 days' and (not k.oculto or k.de = yo)
    order by k.id desc limit 60) x),
    'pausa', (select to_char(hasta at time zone 'America/Mexico_City', 'DD/MM/YYYY HH24:MI') from suspensiones where jugador = yo and hasta > now()));
end $$;
revoke all on function public.club_chat(bigint) from public, anon;
grant execute on function public.club_chat(bigint) to authenticated;

create or replace function public.club_chat_enviar(p_texto text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); cl bigint; t text; mal text; nid bigint;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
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
revoke all on function public.club_chat_enviar(text) from public, anon;
grant execute on function public.club_chat_enviar(text) to authenticated;

create or replace function public.club_chat_borrar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  delete from club_mensajes where id = p_id and de = yo;
  get diagnostics n = row_count;
  return json_build_object('ok', n = 1);
end $$;
revoke all on function public.club_chat_borrar(bigint) from public, anon;
grant execute on function public.club_chat_borrar(bigint) to authenticated;

-- Reportar un mensaje: llega al Centro de mando; con dos reportes de personas distintas se oculta solo
create or replace function public.club_chat_reportar(p_id bigint, p_motivo text default 'otro') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); k public.club_mensajes; cl bigint; nr int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_motivo not in ('groserias','datos_personales','acoso','spam','otro') then p_motivo := 'otro'; end if;
  select * into k from club_mensajes where id = p_id;
  select club into cl from club_miembros where jugador = yo;
  if k.id is null or cl is distinct from k.club then raise exception 'Ese mensaje ya no está.' using errcode = 'P0001'; end if;
  if k.de = yo then raise exception 'No puedes reportar tu propio mensaje (puedes borrarlo).' using errcode = 'P0001'; end if;
  insert into club_reportes(mensaje, de) values (p_id, yo) on conflict do nothing;
  if not found then return json_build_object('ok', true, 'repetido', true); end if;
  insert into reportes(de, sobre, motivo, texto)
    values (yo, k.de, p_motivo, left('Chat del club «' || (select nombre from clubes where id = k.club) || '»: ' || k.texto, 300));
  select count(*) into nr from club_reportes where mensaje = p_id;
  update club_mensajes set reportes = nr, oculto = oculto or nr >= 2 where id = p_id;
  return json_build_object('ok', true, 'oculto', nr >= 2);
end $$;
revoke all on function public.club_chat_reportar(bigint, text) from public, anon;
grant execute on function public.club_chat_reportar(bigint, text) to authenticated;

-- ---------- Centro de mando ----------
create or replace function public.adm_chat(p_solo_reportados boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.reportes > 0 desc, x.creado desc), '[]'::json) from (
    select k.id, k.texto, k.creado, k.oculto, k.reportes, k.de, p.nick as de_nick, c.nombre as club
    from club_mensajes k left join perfiles p on p.id = k.de left join clubes c on c.id = k.club
    where (k.reportes > 0 or not coalesce(p_solo_reportados, false)) and k.creado > now() - interval '14 days'
    order by k.reportes > 0 desc, k.creado desc limit 150) x);
end $$;
revoke all on function public.adm_chat(boolean) from public, anon;
grant execute on function public.adm_chat(boolean) to authenticated;

create or replace function public.adm_chat_mostrar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  delete from club_reportes where mensaje = p_id;
  update club_mensajes set oculto = false, reportes = 0 where id = p_id;
  return json_build_object('ok', found);
end $$;
revoke all on function public.adm_chat_mostrar(bigint) from public, anon;
grant execute on function public.adm_chat_mostrar(bigint) to authenticated;

create or replace function public.adm_borrar_mensaje(p_donde text, p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  if p_donde = 'plaza' then delete from plaza where id = p_id;
  elsif p_donde = 'muro' then delete from muro where id = p_id;
  elsif p_donde = 'club' then delete from club_mensajes where id = p_id;
  else raise exception 'Lugar inválido' using errcode = '22023'; end if;
  get diagnostics n = row_count;
  return json_build_object('ok', n = 1);
end $$;
revoke all on function public.adm_borrar_mensaje(text, bigint) from public, anon;
grant execute on function public.adm_borrar_mensaje(text, bigint) to authenticated;
