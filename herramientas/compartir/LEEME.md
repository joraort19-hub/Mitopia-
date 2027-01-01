# La imagen para compartir (v34.2)

`compartir.jpg` es lo que sale al mandar un enlace de Mitopía por chat: el letrero de Bosque dorado, con cinco Mitpets, en el claro del
bosque. Se arma con dibujos de JROV; aquí no se dibuja nada.

## Los pasos

| Paso | Qué hace |
|---|---|
| `letrero` | recorta el letrero de su estandarte y lo deja en `recursos/letrero.webp`; solo si cambia el estandarte |
| `tarjeta` | arma `compartir.jpg`, de 1200 × 630, como dice `datos/tarjeta.json` |
| `paginas` | le pone a cada página la dirección completa de la imagen, sus medidas y su descripción |
| `cierre` | la noticia, la versión y la copia sin conexión |

```
pip install -r requirements.txt
python3 -I aplica.py tarjeta && python3 -I aplica.py paginas
python3 ../originalidad/compara.py <carpeta de referencias> --anota
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Todos se pueden volver a correr: si ya está hecho, no tocan nada.

## Para cambiarla

- **Otros Mitpets, otro lugar u otro tamaño:** `datos/tarjeta.json`. `alto` es el del Mitpet, `centro` y `suelo` dicen dónde se para. Si cambia
  quién sale, también cambia la `descripcion`. Conviene elegir dibujos sin mancha blanca bajo los pies, porque el pasto es oscuro.
- **Otro letrero:** los puntos de `datos/letrero.json` van sobre la tinta de la orilla, en medidas del estandarte grande. De dónde se
  saca ese estandarte está en `cambios/letrero.py`.
- **Otro dominio:** `sitio`, en `datos/tarjeta.json`.

La dirección termina con la huella de la imagen (`compartir.jpg?v=…`). Así, cuando cambia el dibujo, los chats lo piden otra vez en vez de
enseñar el que tenían guardado. En un mensaje ya enviado puede quedarse el de antes: eso lo decide cada chat.

## Pruebas

Están contadas en `pruebas/__init__.py`.
