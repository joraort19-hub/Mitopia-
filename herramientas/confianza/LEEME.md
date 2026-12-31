# Confianza, familias y novedades (v27.5)

JROV aprobó el 27 de diciembre de 2026 seis de las veinte propuestas para hacer a Mitopía más profesional: P1 Aviso de
privacidad verdadero, P2 Borrar mi cuenta, P3 Términos de uso, P4 Licencia que protege los dibujos, P16 Página para
familias y P17 Novedades ordenadas. Aquí está cómo quedaron y cómo se cambian.

| Dónde | Qué hay |
|---|---|
| `privacidad.html` | qué se guarda, para qué, quién lo ve, cuánto dura y cómo se borra |
| `terminos.html` | el trato: edades, cuenta, lo que se escribe, los dibujos, cambios y cierre |
| `ayuda.html?hoja=familias` | lo que una persona adulta quiere saber antes de decir que sí |
| Ajustes, al final | «Borrar mi cuenta» |
| Crear cuenta | la casilla de edad o permiso, con los Términos y el Aviso |
| Portada | una cinta que avisa, una sola vez, que hay textos nuevos (solo a quien ya tenía cuenta) |
| `noticias.html`, `heraldo-AAAA-MM.html`, `noticias.html?hoja=novedades` | El Heraldo por meses y lo que trajo cada versión en un renglón |
| `LICENSE`, `README.md`, `creditos` en Acerca de | el código, con licencia MIT; los dibujos, personajes, música, historias y nombres, con todos los derechos reservados |

## Los pasos, en el orden en que se corren

```
python3 aplica.py paginas      # Aviso, Términos, Familias, sus enlaces y los textos que contaban otra cosa
python3 aplica.py cuenta       # borrar la cuenta y el permiso al crearla
python3 aplica.py novedades    # El Heraldo por meses y «Qué hay de nuevo»
python3 aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM    # noticia, versión y copia sin conexión (siempre al final)
```

Correr un paso dos veces deja lo mismo que correrlo una. Cada archivo de `cambios/` dice arriba qué deja en el sitio.
`LICENSE` y `README.md` se escribieron a mano.

Para traer una versión de abajo: fundir su rama, quedarse con sus archivos del sitio donde choquen y volver a correr los
cuatro pasos.

## Los tres datos que faltan

`datos/responsable.json` guarda el nombre, el correo de contacto y el domicilio de quien responde por los datos. El 27 de
diciembre JROV contestó «ninguno por el momento» sobre el domicilio, y no ha dado los otros dos. Mientras falten:

- El Aviso dice que lo hace y lo cuida JROV, y no promete contestar por correo.
- No queda ningún hueco a la vista, y `cierre` recuerda cuáles faltan.
- La ley mexicana de datos personales pide la identidad y el domicilio del responsable en el Aviso. Conviene darlos antes
  de que Mitopía crezca, y que un abogado revise los tres textos.

Para sumarlos: escribirlos en ese archivo, correr `paginas` y `cierre`. Son datos personales: solo se escriben ahí cuando
JROV diga que quiere hacerlos públicos.

Si cambia lo que dicen los textos, se cambian también, en `datos/textos.json`, la fecha y `que_cambio`, una o dos frases: la portada
vuelve a avisar y lo dice.

## Antes de publicar el sitio: Supabase

Después de los archivos de la v26.9 y la v27.1 (ver `../centro/LEEME.md`), uno a la vez y en este orden:

1. `supabase/v27.5.1-borrar-cuenta.sql`. Va **antes** que el sitio. Sin él, «Borrar mi cuenta» avisa que no se pudo y no
   borra nada, ni en el servidor ni en el dispositivo.
2. `supabase/v27.5.2-notas.sql`. No depende del sitio.

Ninguno borra datos y los dos se pueden correr varias veces.

## Decisiones que conviene conocer

- **Borrar es todo o nada.** Primero se comprueba la contraseña en el dispositivo, después borra el servidor y al final
  se olvida la cuenta aquí. Si algo falla en medio, no se borra nada. Una cuenta familiar pide el PIN del adulto.
- **Lo de los demás se queda.** Un trueque abierto se cierra y lo ofrecido regresa a su dueño; un reporte que mandó la
  cuenta borrada se conserva sin su nombre; el club sigue si queda alguien.
- **Edades:** de visita juega cualquiera; de 13 a 17 años hace falta permiso; con menos de 13, la cuenta la crea la
  persona adulta. La casilla no guarda la edad de nadie, solo qué versión de los textos se aceptó.
- **Los Términos prometen dos cosas** que hay que cumplir: avisar en la portada cuando cambien, y avisar con tiempo si un
  día Mitopía cierra, para que cada quien baje su partida.
- **La licencia no es retroactiva.** Quien haya copiado el repositorio antes, cuando todo decía MIT, puede alegar que
  conserva ese permiso sobre aquella copia.
- **El Heraldo se ordena solo.** `../paquetes/pasos/heraldo.py` corre en el cierre de cada versión. El resumen de una
  versión sale de su noticia; los que se dicen mejor con otras palabras están en `../paquetes/datos/novedades.json`.
- **Los enlaces viejos siguen sirviendo:** `noticias.html#n26-5` lleva a su mes y abre esa noticia.

## Un arreglo de paso

El modo «Alto contraste» de Ajustes venía de la v22 con dos fallas que se vieron al revisar estas páginas: a los botones
de color les quitaba el fondo, así que su letra blanca quedaba sobre blanco, y de noche dejaba letra negra sobre fondo
oscuro. Lo corrige el bloque «contraste» de `pieles.css` (`recursos/contraste.pieles.css`, paso `paginas`), que vale para
todo Mitopía.

## Las pruebas

Desde esta carpeta:

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"    # los pasos y lo que prometen los textos
python3 pruebas/borrar_servidor.py                               # las reglas de Supabase, en un Postgres local
python3 pruebas/notas_servidor.py
python3 pruebas/cuenta_nube.py [carpeta]                         # navegador y servidor juntos
python3 pruebas/novedades_navegador.py [carpeta]                 # navegador, sin servidor
python3 pruebas/contraste_navegador.py                           # que todo se lea en alto contraste, de día y de noche
```

Las del servidor y la nube necesitan lo mismo que `../centro/LEEME.md`: un Postgres local, `playwright`,
`psycopg2-binary` y Chrome.
