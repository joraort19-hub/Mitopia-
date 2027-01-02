-- Mitopía 35.1 · Vuelven la rueda de la Torre Dona y la del Carrito de la suerte
--
-- La 32.0 las quitó de las páginas y la 35.0 las cerró aquí. Es la misma `rueda_girar` de la 35.0, con su blindaje, para las tres:
-- tres vueltas al día en cada una, aunque se pidan a la vez. Los pesos son los de herramientas/portal/src/economia/rueda.js.
--
-- Se puede correr de nuevo y no borra nada.

create or replace function public.rueda_girar(p_rueda text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := mitopia_hoy(); n int; r numeric; o int := 0; i int;
        -- de cada cien giros, cuántos caen en cada gajo: la Torre Dona da más comida y el Carrito, más pinceles
        w int[] := case p_rueda when 'dulce' then array[18, 12, 34, 8, 12, 8, 6, 2]
                                when 'aurora' then array[20, 14, 12, 10, 12, 24, 6, 2]
                                else array[22, 18, 18, 10, 14, 10, 6, 2] end;
        premio jsonb := mitopia_ajuste('palancas')->'rueda';
        doble boolean := mitopia_doble('ruedas');
        mp int[] := array[(premio->>0)::int, (premio->>1)::int, 0, (premio->>2)::int, 0, 0, (premio->>3)::int, (premio->>4)::int];
        gana int;
        coms text[] := array['manzana', 'pescado', 'galleta', 'taco', 'sushi', 'pastel', 'baya', 'ramen', 'coco', 'chocolate', 'pan', 'algodon', 'sopa', 'te', 'mango', 'huevo', 'caramelo', 'tomate', 'fresa', 'maiz', 'zanahoria', 'calabaza', 'florluna', 'ensalada', 'elote', 'pastelfresa', 'jugo', 'tartamoras', 'algadulce', 'panvolcan', 'chocolatecumbre', 'fideosneon', 'datilesmiel', 'heladoastro', 'coctelselva', 'ambrosiauvas', 'pandemuerto', 'malvaviscos', 'sopapantano', 'galletatuerca', 'galletabarco', 'bollovapor', 'geodadulce', 'jugobaobab', 'gomitasbloque', 'huevodino', 'galletasletras', 'sopacampamento', 'manzanacaramelo', 'tartalavanda', 'pandatil', 'tementa', 'bollobruma', 'pescadococo', 'aguacoco', 'empanadamar', 'paletalago', 'perlasazucar', 'gelatinamar', 'panferia', 'jugouva', 'chocohumo', 'panhorno', 'castanas', 'galletajengibre', 'gelatinalimon', 'hamburguesaveg', 'heladoarcoiris', 'nectarflor', 'panpetalo', 'tebrumadorada', 'mielsilvestre', 'aceitunasdulces', 'panhigo', 'capsulacomida', 'ensaladaflotante', 'dulcecometa', 'jengibre', 'ponche', 'baston', 'rosca', 'galletaluna', 'colacion', 'tejocote', 'cana', 'frijol', 'calabaza_dulce', 'fantasma_dulce', 'manzana_luna'];
        pins text[] := array['marmol', 'dulce', 'juguete', 'bosque', 'pantano'];
        tipo text := null; obj text := null; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_rueda is null or p_rueda not in ('arbol', 'dulce', 'aurora') then raise exception 'Esa rueda no existe' using errcode = '22023'; end if;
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
