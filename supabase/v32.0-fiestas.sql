-- Mitopía v32.0 · Doce fiestas, una por mes (JROV las pidió el 30-dic-2026)
--
-- mitopia_fiesta() dice qué fiesta cae en una fecha: su clave, la comida que regala y la tierra donde la fama vale el doble. La
-- misma lista, con sus cuentos y sus objetos, está en herramientas/portal/src/datos/fiestas.json; una prueba cuida que no se separen.
-- El objeto lo pone en la colección el sitio, cuando esta función ya dio el regalo por bueno.
--
-- No borra nada: quien ya recibió el regalo de Navidad de este año lo sigue teniendo anotado. Se puede correr varias veces.
-- Córrelo después de v24.1-mundo-servidor.sql.
create or replace function public.mitopia_fiesta(p_fecha date) returns jsonb
language plpgsql immutable set search_path = public as $$
declare md text := to_char(p_fecha, 'MM-DD');
        y int := extract(year from p_fecha)::int;
        i int;
        -- clave, primer día, último día, comida y tierra
        fi text[][] := array[
          ['anio', '12-31', '01-06', 'rosca', 'dulce'],
          ['amistad', '02-13', '02-14', 'chocolate', 'dulce'],
          ['primavera', '03-20', '03-21', 'nectarflor', 'isla'],
          ['ninez', '04-29', '04-30', 'heladoarcoiris', 'heroes'],
          ['huevos', '05-15', '05-16', 'huevo', 'draco'],
          ['verano', '06-20', '06-21', 'aguacoco', 'coralina'],
          ['inventos', '07-17', '07-18', 'galletatuerca', 'caldera'],
          ['estrellas', '08-12', '08-13', 'dulcecometa', 'oasis'],
          ['patria', '09-15', '09-16', 'elote', 'heroes'],
          ['otono', '10-10', '10-11', 'calabaza', 'isla'],
          ['muertos', '10-31', '11-02', 'pandemuerto', 'cempasuchil'],
          ['navidad', '12-16', '12-25', 'ponche', 'aurora']];
begin
  for i in 1..array_length(fi, 1) loop
    if (fi[i][2] <= fi[i][3] and md between fi[i][2] and fi[i][3]) or (fi[i][2] > fi[i][3] and (md >= fi[i][2] or md <= fi[i][3])) then
      return jsonb_build_object('id', fi[i][1], 'com', fi[i][4], 'k', fi[i][5],
        -- la que cruza el año se anota con el año en que empezó
        'clave', fi[i][1] || (case when fi[i][2] > fi[i][3] and md <= fi[i][3] then y - 1 else y end)::text);
    end if;
  end loop;
  return null;
end $$;
