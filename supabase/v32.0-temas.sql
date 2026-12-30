-- Mitopía v32.0 · Seis temas (JROV los pidió el 30-dic-2026): Bosque dorado, Retazos, Noche de cine, Maquinitas, Cielo de globos y
-- Navidad nevada. Salen Aurora, Real, Clásico, Nochebuena, Casita de jengibre y la clave «principal», que ya nada mandaba.
-- La lista sigue en un solo lugar, mitopia_es_tema(): de ahí la toman el tema para todos, su tabla y los eventos.
--
-- Quien tenía elegido uno de los que salen ve el principal. No borra datos. Se puede correr varias veces. Córrelo después de
-- v30.3-temas.sql.

-- Antes de quitar las claves: un tema para todos que se quede sin dibujo termina hoy.
update public.tema_global set hasta = now()
 where piel not in ('bosque', 'retazos', 'cine', 'maquinitas', 'globos', 'nevada', 'auto') and (hasta is null or hasta > now());

create or replace function public.mitopia_es_tema(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p in ('bosque', 'retazos', 'cine', 'maquinitas', 'globos', 'nevada', 'auto'), false);
$$;

-- El historial conserva los temas de antes: la regla vale para lo que se escriba desde hoy.
alter table public.tema_global drop constraint if exists tema_global_piel_check;
alter table public.tema_global add constraint tema_global_piel_check check (public.mitopia_es_tema(piel)) not valid;

revoke all on function public.mitopia_es_tema(text) from public, anon, authenticated;
