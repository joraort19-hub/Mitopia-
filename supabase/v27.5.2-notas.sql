-- ============================================================
--  Mitopía · Las notas de regalos y trueques pasan por el filtro
--  (va con la página para familias, propuesta P16, aprobada por JROV el 27 de diciembre de 2026)
--
--  Los muros, la Plaza, el lema y el chat de los clubes ya revisaban lo que se escribe (v24.1 y v25.1). La nota de un
--  regalo o de un trueque, no: era el único texto libre que le llegaba a otra persona sin revisar. Desde aquí se le
--  aplican las mismas reglas y los mismos avisos. Si la nota no pasa, el regalo o el trueque no sale y nada se descuenta.
--
--  No depende del sitio: se puede correr antes o después. No borra datos y se puede correr varias veces.
-- ============================================================

-- Igual que en v25.1, con las notas.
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
  elsif tg_table_name in ('regalos', 'trueques') then
    new.nota := btrim(regexp_replace(regexp_replace(new.nota, '[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e<>]', ' ', 'g'), '\s+', ' ', 'g'));
    if new.nota = '' then return new; end if;    -- la nota es opcional
    t := new.nota;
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
revoke all on function public.mitopia_texto_reglas() from public, anon, authenticated;

create or replace trigger yy_texto before insert on public.regalos  for each row execute function public.mitopia_texto_reglas();
create or replace trigger yy_texto before insert on public.trueques for each row execute function public.mitopia_texto_reglas();
