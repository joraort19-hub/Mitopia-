# Cómo habla Mitopía

La guía de voz de todo lo que se lee en el sitio: páginas, avisos, noticias, nombres de objetos y textos para lectores de
pantalla. La versión corta, para quien juega, está en la página **Guía de estilo** (`acerca.html?hoja=estilo#como-habla`).

El revisor (`python3 aplica.py revisa`) cuida lo que una máquina puede ver; esas reglas están en `datos/guia.json`, cada una
con sus excepciones y su porqué. El cierre de cada versión lo corre solo. El tono, la claridad y que algo sea verdad los
cuida quien escribe.

## 1. El tono

- **De tú**, nunca de usted. Cercano, claro y con cariño, como se le habla a una amistad.
- Frases cortas. Primero lo que importa; después, el detalle.
- Nunca un regaño ni una culpa: «Te faltan 200 MP», no «No tienes suficiente dinero».
- Cada personaje puede tener su manera de hablar (un tendero, una leyenda), pero también habla de tú.
- El mismo trato para todas las personas: sin suponer si es él o ella, ni su edad.

| Así | Así no |
|---|---|
| ¡Hola! Qué gusto verte. | ¡Bienvenida a mi tienda! |
| Te damos la bienvenida. | Bienvenido, amigo. |
| Te atiende Pompón Dulce. | Tu vendedora, Pompón Dulce |
| Siéntate, ya va tu sopa. | Siéntese usted. |

## 2. Quien vive contigo es un Mitpet

Con mayúscula y en masculino: el Mitpet, un Mitpet, los Mitpets, tu Mitpet está contento. Si tiene nombre, mejor su nombre.

El lema es uno y se escribe siempre igual: «Cuida a un Mitpet y descubre su mundo» (`../originalidad/datos/identidad.json`).

«Criatura» se queda solo donde no habla de tu Mitpet:

- cuando se le explica a alguien de fuera: «cuidar criaturas, los Mitpets»;
- nombres propios: Criaturas del frío, Refugio de las Criaturas del frío, Carrusel de criaturas en caja de música;
- seres que no son Mitpets, en una historia o en un dibujo.

## 3. Mitopuntos y números

- En una frase, **Mitopuntos**. Después de una cifra, **MP**: «1,500 MP». Nunca «M». Las monedas son
  solo las que se dibujan (el pozo de monedas de la Rama que Regala).
- Los miles llevan coma: 10,000. Los porcentajes, espacio: 5 %.
- Ordinales con punto: 1.º, 2.ª, 1.er lugar.

## 4. Fechas y horas

| Dónde | Así |
|---|---|
| En una frase o una noticia | 27 de diciembre, 7:12 a. m. |
| En una tabla o una lista corta | 27 dic, 7:12 a. m. |
| Si no es de este año | 27 de diciembre de 2025 |

Siempre en la hora de Mitopía, de 12 horas, con «a. m.» y «p. m.» sin partirse entre renglones. Nada de «2026-12-27» ni «07:12 HM»:
eso es para el código. En JavaScript lo dice `MITOPIA_VOZ` (`dia`, `hora`, `diaYHora`, `enTabla`; está en pref.js); en Python,
`../paquetes/comun/fechas.py`.

## 5. Los lugares

| Con artículo | Sin artículo |
|---|---|
| el Centro de Mitopía, la Caldera de Engranes, la Ciudad de los Héroes, el Oasis Espejismo | Aldea Aurora, Ciudad Coralina, Isla Draco, Pueblo Cempasúchil, Villa Dulce |

- El artículo va con minúscula y se junta: «del Centro de Mitopía», «al Oasis Espejismo».
- El conjunto de tierras es **el mapa del mundo**. Cada una es una **tierra**, no una región ni una isla (salvo Isla Draco, que así se llama).
- En una frase que se arma sola, el artículo lo pone `MITOPIA_VOZ.lugar` o `../paquetes/comun/lugares.py`; no se escribe a mano.

## 6. Una palabra para cada cosa

| Se dice | No se dice |
|---|---|
| juego, Salón de juegos | minijuego |
| icono | ícono |
| dispositivo | aparato (salvo un invento de la historia) |
| Supermercado | Mercado |
| Centro de Mitopía | Isla del Gran Árbol, Mitopía Central |
| Baúl de las mareas | Curiosidades |
| Nebulo, Pipín | Nébulo, Pipin |
| Normal, Poco común, Raro, Muy raro… | Común |

Las cosas se llaman como dice su letrero. Los nombres de las tiendas están en `../surtido/datos/tiendas.json`; los de
las tierras, en `tierras` de `datos.*.js`.

## 7. Los nombres de objetos

Con minúscula después de la primera palabra: «Capa de terciopelo carmesí». Los nombres propios la conservan: «Espejo de
agua del Gran Árbol». El adjetivo concuerda con el objeto: «Mochila cohete coralina»,
«Mochila con alitas glaseadas». Un pincel lleva su tema como nombre propio: «Pincel Nieve».

## 8. Los signos

- Preguntas y exclamaciones abren y cierran: ¿…?, ¡…!
- Citas entre «comillas angulares». Los puntos suspensivos son un solo signo: …
- Sin raya (—) a media frase: coma, punto o dos puntos. En las historias de los secretos sí se usa, para decir quién habla.

## 9. Avisos y errores

Qué pasó, qué pasó con lo suyo y qué hacer, con un botón que lo resuelva: «Se fue la señal. Lo que ya tenías guardado sigue en
su lugar. **Reintentar**». Nada de códigos ni de «Error». Cómo se pone un aviso: `../avisos-y-errores/LEEME.md`.

## 10. Lo que contó otra época se queda como estaba

Las noticias de antes de la 24.5 dicen «criatura», «minijuego» y los nombres de entonces: cuentan lo que pasó. No se reescriben.
En la base de datos también quedan textos guardados con el nombre de antes; se corrigen al
mostrarlos (`MITOPIA_VOZ.conArticulos`), no ahí.
