# Encender el Mundo en línea de Mitopía

Con esto, todas las personas que entren a Mitopía (en GitHub Pages o en cualquier otro lugar) se ven entre sí, platican en la Plaza en vivo, se dejan mensajes en sus muros, se mandan regalos y compiten en el Salón de la fama mundial. Además, cada partida se guarda en la nube y sigue a su dueño a cualquier teléfono o computadora.

GitHub Pages solo sirve archivos; la parte compartida la pone **Supabase**, que tiene un plan gratuito. Son unos 10 minutos y solo se hace una vez.

> **Actualización v25.1 (blindaje):** ejecuta, en este orden y después de todos los archivos anteriores, `supabase/v25.0-coleccion.sql` y `supabase/v25.1-seguridad.sql` (no borran datos y se pueden ejecutar encima). El segundo fija el `search_path` de las funciones, quita permisos sobrantes, deja de leer perfiles, muros y récords sin cuenta, publica en tiempo real solo la Plaza, pasa el muro, la Plaza y el lema por el filtro de textos, reserva los nombres del equipo y hace que el nombre de una cuenta no se pueda cambiar. Desde entonces las tablas nuevas nacen sin permisos para el público: cada tabla nueva debe dar sus permisos de forma explícita.
>
> **Actualización v22.4 (Centro de mando):** ejecuta `supabase/v22.4-mando.sql` (no borra nada). Ver «Administrar».
>
> **Actualización v22.2 (Mitopuntos y Gran Tablero):** si ya tenías Supabase encendido, vuelve a ejecutar completo el archivo `supabase/mitopia.sql` en el SQL Editor (se puede ejecutar encima, no borra nada). Agrega la tabla `tablero_premios` y las funciones `tablero_premio` y `tablero_cobrar`, y ajusta los límites de récords y alertas a la escala de los Mitopuntos (×100).

## 1. Crear el proyecto

1. Entra a <https://supabase.com> y pulsa **Start your project**. Puedes entrar con tu cuenta de GitHub.
2. Pulsa **New project**.
   - **Name:** `Mitopia`
   - **Database password:** pulsa *Generate a password* y guárdala en un lugar seguro. Mitopía no la necesita, pero Supabase sí.
   - **Region:** la más cercana a tus jugadores (por ejemplo, una de Estados Unidos si la mayoría está en México).
3. Pulsa **Create new project** y espera uno o dos minutos.

## 2. Crear las tablas y las reglas de seguridad

1. En el menú de la izquierda, abre **SQL Editor** y pulsa **New query**.
2. Abre el archivo [`supabase/mitopia.sql`](supabase/mitopia.sql) de este repositorio, copia todo su contenido y pégalo.
3. Pulsa **Run**. Debe decir *Success*. Si lo vuelves a ejecutar no se borra nada.

Esto crea los perfiles públicos, los muros, los regalos, el salón de la fama, la Plaza, las partidas guardadas en la nube y los reportes, con reglas para que cada quien solo pueda escribir lo suyo y con límites contra el abuso.

> Si ya lo habías ejecutado con la versión 21.0, vuelve a pegar y ejecutar el archivo completo: agrega lo nuevo de la 21.1 sin borrar nada.

## 3. Ajustar el inicio de sesión

1. Abre **Authentication** y luego **Sign In / Providers** (en algunas versiones se llama *Providers → Email*).
2. Deja **Email** activado.
3. **Desactiva "Confirm email"** y guarda. Mitopía crea las cuentas en línea a partir del nombre de jugador, sin pedir un correo real, así que no hay correo que confirmar.

## 4. Revisar el tiempo real

Abre **Realtime → Settings** y confirma que **Allow public access** esté activado (así viene de fábrica). Es lo que permite la presencia y la charla en vivo.

El archivo SQL ya agrega la tabla `plaza` a la publicación de tiempo real. Para comprobarlo: **Database → Publications → supabase_realtime** debe mostrar `plaza` activada. Si no aparece, actívala ahí.

## 5. Copiar las dos claves a Mitopía

1. Pulsa el botón **Connect** arriba en tu proyecto (o ve a **Project Settings → API Keys** y **Data API**).
2. Copia la **Project URL** (algo como `https://abcdefghijklmnop.supabase.co`).
3. Copia la **Publishable key** (empieza con `sb_publishable_`). Si tu proyecto muestra la clave *anon* (empieza con `eyJ`), también sirve.
4. En GitHub, abre el archivo `social-config.js` del repositorio, pulsa el lápiz ✏️ para editarlo y pega los dos valores entre las comillas:

```js
window.MITOPIA_SOCIAL = {
  url: "https://abcdefghijklmnop.supabase.co",
  clave: "sb_publishable_xxxxxxxxxxxxxxxx",
  dominio: "jugadores.mitopia.app"
};
```

5. Pulsa **Commit changes**. En uno o dos minutos GitHub Pages publica el cambio.

> ⚠️ Nunca pegues la clave **secret** ni la **service_role**. Esas dan control total de la base de datos. La *publishable* sí es pública por diseño: las reglas del paso 2 son las que protegen los datos.

## 6. Probarlo

1. Abre tu Mitopía publicada (con `https://`).
2. Entra con tu cuenta. La primera vez, Mitopía conecta tu cuenta al mundo en línea con tu misma contraseña y sube tu partida a la nube.
3. Abajo a la izquierda aparece un aviso con un punto verde: **"1 en línea"**.
4. Ábrelo en otro teléfono o en otro navegador con otra cuenta: los dos se verán.
5. En un tercer navegador, entra con la **primera** cuenta: Mitopía trae tu partida desde la nube, con tus monedas, mochila, casa y criaturas.

Las cuentas que ya existían antes de esta versión se conectan solas la próxima vez que la persona entre con su contraseña, o desde **Comunidad → Mundo en línea**.

## Cómo funciona la partida en la nube

- **Se guarda sola.** Cada cambio (comprar, jugar, alimentar, decorar) se sube a los pocos segundos. Mirar páginas no cuenta como cambio.
- **Te sigue a cualquier dispositivo.** En un teléfono nuevo, entra con tu nombre y contraseña: Mitopía busca la cuenta en la nube y trae la partida completa.
- **Si jugaste en dos lugares a la vez**, por ejemplo uno sin internet, Mitopía te muestra las dos (nivel, monedas y criaturas) y te pregunta cuál conservar. Si el otro dispositivo no tenía cambios propios, se actualiza solo, sin preguntar.
- **Solo su dueño la ve.** Nadie más puede leer ni escribir la partida de otra persona.

## Qué verifica el servidor

- **Regalos:** el objeto sale de la partida guardada en la nube. Si no lo tienes, el servidor rechaza el regalo. Quien lo recibe lo suma a su partida en la nube al abrir su buzón.
- **Récords:** el servidor anota la hora en que empiezas cada juego. Al terminar, rechaza el récord si llegó demasiado rápido, si la partida duró más de una hora, si los puntos son imposibles para el tiempo jugado o si se intenta usar dos veces la misma partida.
- **Plaza en vivo:** cada mensaje se guarda con la cuenta que lo envió, y el nombre que ven los demás sale del perfil verificado. Nadie puede escribir en nombre de otra persona. Los mensajes se borran solos a los 10 minutos y hay un límite de mensajes por minuto.
- **Cofre del Gran Tablero:** el premio del día (10,000 a 100,000 Mitopuntos) lo sortea el servidor, una sola vez por cuenta y por día (hora de la Ciudad de México). Si se intenta cobrar dos veces, se rechaza y queda anotado en **alertas**.
- **Saltos raros:** si una partida sube de golpe muchísimas Mitopuntos u objetos, el servidor lo anota en la tabla **alertas** para que lo revises.

## Qué se comparte y qué no

| Se comparte con todos | Solo lo ve su dueño | Se queda en el dispositivo |
|---|---|---|
| Nombre de jugador, criatura principal, nivel y número de criaturas | La partida completa: monedas, mochila, casa, tiendas y criaturas | La contraseña (solo viaja convertida en una llave cifrada) |
| Lema, mensajes de muro, regalos enviados y récords | | |
| Mensajes de la Plaza (durante 10 minutos) y en qué página anda cada quien mientras está conectado | | |

## Administrar

**Desde v22.4 casi todo esto se hace en el Centro de mando de Mitopía.** Entra con la cuenta JROV y toca 5 veces seguidas el reloj «Horario Mitopía» de la cabecera. Ahí están el resumen del mundo, los jugadores (con ficha, pausa y premios), las alertas, los reportes, los mensajes, los récords y el aviso para todo el mundo.

Cómo se protege: el sitio público no guarda ninguna contraseña ni hash de JROV. La contraseña se convierte en una llave, Supabase la revisa, y cada función `adm_*` pregunta al servidor `es_admin()`, que solo responde que sí para las cuentas de la tabla `admins`. Para instalarlo en un proyecto nuevo, corre `supabase/v22.4-mando.sql` y después, en el SQL Editor (no en el repositorio), agrega el id de la cuenta de JROV: `insert into public.admins(id) values ('<id>');`.

Lo de abajo sigue sirviendo si prefieres hacerlo directo en Supabase:

- **Reportes:** Supabase → **Table Editor → reportes**. Ahí ves quién reportó a quién y por qué.
- **Alertas:** Table Editor → **alertas**. Ahí aparecen los saltos raros de Mitopuntos u objetos y los récords que el servidor rechazó, con la cuenta y el detalle.
- **Corregir una partida:** Table Editor → **partidas**, busca la fila por id y edita `datos`. Suma 1 a `version` para que el dispositivo de esa persona traiga la corrección.
- **Borrar un mensaje de muro:** Table Editor → **muro**, selecciona la fila y bórrala.
- **Expulsar a alguien:** Authentication → **Users**, busca el usuario (el perfil en la tabla *perfiles* tiene el mismo id) y pulsa *Delete user*. Se borran también su perfil, sus mensajes y sus regalos.
- **Alguien olvidó o cambió su contraseña:** si una persona cambia su contraseña de Mitopía en su dispositivo, su cuenta en línea ya no coincide. Borra su usuario en Authentication → Users y la próxima vez que entre se crea de nuevo (pierde su muro, sus récords en línea y la copia de su partida en la nube; la partida de su dispositivo se queda y se vuelve a subir).

## Límites del plan gratuito

- Unas 200 conexiones al mismo tiempo en tiempo real, y una base de datos de 500 MB, que alcanza para muchísimos jugadores.
- Un proyecto gratuito **se pausa si pasa una semana sin uso**. Se reactiva desde el panel de Supabase con un clic.
- Detalles actuales: <https://supabase.com/pricing> y <https://supabase.com/docs/guides/realtime/limits>.

## Límites honestos

- **Los juegos corren en el dispositivo.** El servidor cronometra cada partida y rechaza puntos imposibles, pero alguien muy hábil podría jugar con un programa que simule toques. Los récords absurdos quedan fuera; los muy buenos pero posibles se aceptan.
- **La partida la arma el dispositivo.** Si alguien edita su partida a mano, el servidor no puede saber si esas monedas se ganaron de verdad. Lo que sí hace es anotar los saltos grandes en **alertas**, y los regalos solo salen de lo que ya está en la nube. Para premios con valor real haría falta mover toda la economía al servidor.
- **Hace falta internet para cambiar de dispositivo.** Sin conexión se juega igual; la partida se sube cuando vuelve el internet.
