-- Mitopía v24.3 · Gran Colección del servidor al día con el catálogo nuevo:
-- 2,332 accesorios (2,083 + 105 de espalda de v24.2 + 144 de v24.3) y 46 especies (Gordis).
-- Solo reemplaza la función (sin DROP); se puede correr varias veces.
-- Gran Colección calculada en el servidor (0 a 100)
create or replace function public.mitopia_coleccion_pc(p_yo uuid) returns numeric
language plpgsql stable security definer set search_path = public as $$
declare d jsonb; m public.mundo_jugador; s numeric := 0; n int;
        coms text[] := array['manzana','pescado','galleta','taco','sushi','pastel','baya','ramen','coco','chocolate','ambrosia','pan','algodon','sopa','te','mango','huevo','caramelo','tomate','fresa','maiz','zanahoria','calabaza','florluna','ensalada','elote','pastelfresa','tamal','jugo','tartamoras','algadulce','panvolcan','chocolatecumbre','fideosneon','datilesmiel','heladoastro','coctelselva','ambrosiauvas','pandemuerto','malvaviscos','sopapantano','galletatuerca','galletabarco','bollovapor','geodadulce','jugobaobab','gomitasbloque','huevodino','galletasletras','sopacampamento','manzanacaramelo','tartalavanda','pandatil','tementa','bollobruma','pescadococo','aguacoco','empanadamar','paletalago','perlasazucar','gelatinamar','panferia','jugouva','chocohumo','panhorno','castanas','galletajengibre','gelatinalimon','hamburguesaveg','heladoarcoiris','nectarflor','panpetalo','tebrumadorada','mielsilvestre','aceitunasdulces','panhigo','capsulacomida','ensaladaflotante','dulcecometa','jengibre','ponche','baston','rosca','galletaluna','nectar','colacion','tejocote','cana','frijol','calabaza_dulce','fantasma_dulce','manzana_luna'];
        pins text[] := array['marmol','dulce','juguete','bosque','pantano','reliquia','origami','agua','oleo','vapor','espectro','abisal','dimensional','muneca','peluche','tropical','nieve','abuelito','bebe','pirata','navideno','brujas','sigilo','hada','villano','faraon','prehistorico','sanvalentin','real','marino','aniversario'];
        esp text[] := array['aeris','ardita','aria','aullo','boti','brinco','brotin','burbu','celeste','chispita','croac','draco','gordis','flamas','ignis','jabato','keta','kipo','krok','lanitas','melenas','mono','nebulo','nutro','peco','pelusa','pelusi','pintas','pip','pipin','plumas','pogu','pompon','rino','ruge','ruko','rulito','siseo','tilo','trompo','velo','zafir','zarpon','zen','zig','zumbis'];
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
  s := s + least(1, n / 2332.0);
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
