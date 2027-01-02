# Mitopía de puertas abiertas (v33.0)

JROV aprobó el 30 de diciembre de 2026 las propuestas 9 a 15, 28 y 29 de la revisión total; de la 9 a la 15, «tu toma las decisiones en esto en
base a el conocimiento de mis preferencias que ya tienes». Lo que se busca: que cualquiera llegue, entienda y se quede.

| Propuesta | Qué quedó | Dónde se cambia |
|---|---|---|
| 9 Sin cuenta se abre todo | mapas, interiores, personajes, juegos y tiendas; la cuenta solo guarda en línea | `../portal/src/cuenta/visita.js` |
| 9 El mapa, a la vista | cada tierra abre con su mapa: los botones de la Aventura y del puesto bajan debajo del dibujo y arriba quedan en la tira «Ir a» | `cambios/tierras.py`, `recursos/tierras.css` |
| 10 Adoptar primero | la portada lleva al Refugio; al crear la cuenta, la partida se va completa | `../portal/src/cuenta/` |
| 11 Nueve Mitpets para empezar | uno por tierra; los otros 25 se hacen amigos con huellas | `../portal/src/datos/amistades.json`, `mitpet/amistades.js` |
| 12 Cabecera a menos de la mitad | dos renglones, con un dibujo por tema | `recursos/cabecera.css` |
| 13 Un aviso a la vez | el primer día, solo la guía; después, uno por visita | `../portal/src/nucleo/avisos.js` |
| 14 Portada en cinco segundos | la escena, el lema y «Adoptar un Mitpet» | `datos/escena.json`, `recursos/portada.*` |
| 15 Prueba con 10 a 20 personas | `index.html?prueba=1` pregunta; el Centro de mando enseña lo que contaron | `../portal/src/cuenta/prueba.js`, `recursos/mando-prueba.js` |
| 28 Letra | Fredoka para títulos, Nunito para leer; cinco tamaños (`--tam-1` a `--tam-5`), el menor de 14 px | `recursos/letra.css` |
| 29 La mitad del peso | copias a la medida y una copia sin red que solo guarda lo que se usa | `cambios/peso.py`, `recursos/copia.sw.js` |

## Quién es quién

- **De visita**: `cuentaId` vale `'visita'`, nunca vacío. Su partida se guarda en el dispositivo igual que las demás; `tieneCuenta()` dice si
  hay una cuenta de verdad. Se puede borrar en Ajustes, con confirmación.
- Piden cuenta solo las partes que son con otras personas: la Plaza, los clubes, los trueques, la tabla del torneo, votar, los reportes, la
  Cuenta familiar y elegir tierra en La Fronda. La lista completa está en `pruebas/visita.cjs` (`PIDEN_CUENTA`).
- Una página que necesita cuenta no manda a Entrar: enseña qué se hace ahí y ofrece crearla.

## Los nueve y los veinticinco

`amistades.json` dice de qué tierra es cada especie; la primera de cada lista es la que espera en el Refugio. Las demás piden 6, 15 y 30 huellas:
una por cada lugar nuevo que se conoce de su tierra, por cada día que se visita su mapa y por cada nivel que se termina de su Aventura. El día de su especie cualquiera la puede adoptar. Quien ya la tiene la
conserva, y su especie cuenta como amiga.

## Si sumas algo

- **Un objeto**: además de `img/objetos/acc-<id>.webp` necesita su copia chica en `img/objetos/chicos/`. La hace `peso`.
- **Un puesto**: su copia chica, en `img/puestos/chicos/`, también la hace `peso`.
- **Un mapa, un fondo, un puesto o un Mitpet que cambia de dibujo**: `peso --de-nuevo` rehace las copias, y `../velocidad/aplica.py imagenes --de-nuevo`, las ligeras (`.avif`). Sin eso se sigue viendo el de antes.
- **Un estilo**: los tamaños de letra salen de `--tam-1` a `--tam-5`. Correr `letra` convierte cualquier otro al más cercano.
- **Un aviso**: se apunta con `apuntaElAviso` y espera su turno. Nada se abre solo.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py cabecera
python3 -I aplica.py refugio
python3 -I aplica.py portada      # con --sin-escena, si no hay que volver a pintar la imagen
python3 -I aplica.py tierras
python3 -I aplica.py prueba
python3 -I aplica.py letra
python3 -I aplica.py peso         # con --de-nuevo, rehace todas las copias (unos diez minutos)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Correr un paso dos veces deja lo mismo que correrlo una. `portada` y `peso` usan Pillow, y `portada`, además, NumPy. Antes de publicar se aplica en
el servidor `supabase/v33.0-puertas-abiertas.sql`, donde se guarda lo que contesta la prueba; se borra solo a los 180 días.

**Para montarla sobre otra versión**: fundir su rama, volver a correr la lista y después `aplica.py menu` de `../hojas` y `paginas` de `../confianza`.

## Las pruebas

| Qué revisa | Cómo se corre |
|---|---|
| todas las páginas de visita, sin mandar a Entrar | `node pruebas/visita.cjs` |
| el camino de quien llega por primera vez, y que ese día nadie más le hable | `node pruebas/llegada.cjs [--fotos carpeta]` |
| la cabecera con los seis temas, la letra de 14 px, que nada ensanche la página en 320 px y lo que baja una primera visita | `node pruebas/medidas.cjs [cabecera\|letra\|ancho\|peso]` |
| la copia sin red | `node --test pruebas/copia.test.mjs` |
| lo que guarda la prueba, en un Postgres local | `python3 pruebas/servidor.py` |
| lo mismo, visto desde el Centro de mando | `python3 pruebas/opiniones_nube.py` |
