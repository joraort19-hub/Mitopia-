# Los acabados (v28.5)

JROV mandó el 28 de diciembre de 2026 una captura de la ventana «¡Comprado!»: el objeto debía verse más grande y sobraban los fondos
cuadrados con un corazón en medio. Pidió además revisar todo el sitio con esos ojos. Aquí está lo que salió de ese recorrido.

## Los pasos, en el orden en que se corren

```
python3 -I aplica.py ventanas
python3 -I aplica.py tarjetas
python3 -I aplica.py paginas
(cd ../portal && npm run arma)
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Los tres primeros cambian las hojas de estilos y se pueden repetir: la segunda vez dicen «sin cambios». Lo que escribe el HTML está en
`../portal/src`. No hay SQL en esta versión. **Para montarlo sobre otra**: fundir su rama, quedarse con *sus* hojas donde choquen y
volver a correr la lista.

## Cómo se enseña un objeto

Las cuatro funciones viven en `../portal/src/partida/objetos.js` y ninguna le pone marco:

| Función | Dónde | Qué hace |
|---|---|---|
| `pieza(tipo, id)` | tarjetas | el objeto con la luz de su rareza detrás |
| `piezaEnGrande(tipo, id)` | ventanas | lo mismo con su dibujo grande, si lo tiene |
| `piezaCon(dibujo, rareza)` | lo que no está en el catálogo, como los cofres | la misma luz detrás de cualquier dibujo |
| `dibujoDeCerca(id)` | la lupa | solo el dibujo grande y su resplandor |

El tamaño lo manda `--lado` en la hoja de estilos: 200 px en una ventana, 120 en un celular acostado, 96 y 84 en una tarjeta, 64 en
la vista compacta y 52 en la lista. Una pantalla nueva solo dice su `--lado`; no hay que volver a pintar nada. `.marco-obj` queda para
lo que no es un objeto: portadas de juegos, tiendas y casas.

## Qué se quitó, y por qué

- La bolsa con el sello de corazón, el tendero asomado y el listón «Raro» de las ventanas: tapaban lo comprado o repetían lo que ya
  dicen la luz y el texto.
- La vajilla dibujada debajo de cada comida, que ya viene servida en su dibujo.
- La gráfica de crecimiento del Mitpet: en su lugar están sus tres etapas.
- Los adornos sin dibujo: el árbol de donaciones, el chorro de la Piscina, el tintero del libro de visitas y las rayas de las tablas.

Los estilos jubilados están en `JUBILADAS`, en cada paso. Una prueba cuida que no regresen.

## Dos errores que no eran de estilo

- Cuatro páginas cuentan o entregan objetos nada más abrir y el catálogo les llegaba después. La Gran Colección decía «Accesorios 0 de
  0», la estatua de la Plaza salía un nivel abajo y las puertas de adviento con objeto daban comida. Ahora traen `datos-obj.*.js` antes
  que `portal.js` (`CON_CATALOGO`, en `cambios/paginas.py`).
- La vista de lista no alcanzaba a los mostradores: en celular quedaban como una fila de lado, con el precio cortado.

## Pruebas

```
python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
export NODE_PATH=/opt/node-tools/node_modules
node pruebas/compra.cjs   [--parte 1/3] [--solo bazar] [--capturas <carpeta>]
node pruebas/tarjetas.cjs [--parte 1/3]
node pruebas/ventanas.cjs [--parte 1/3]
node pruebas/paginas.cjs  [--parte 1/3]
```

Cada una abre el sitio en computadora, celular y, donde importa, celular acostado. Partidas en tres y a la vez tardan un minuto. Todas
fallan con la 28.4: si dejaran de hacerlo, ya no estarían cuidando nada.
