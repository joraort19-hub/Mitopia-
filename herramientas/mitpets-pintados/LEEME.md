# Mitpets pintados (v34.1)

Los dibujos en que JROV pintó a un Mitpet con un pincel, y el cierre de la 34.1. Cada uno reemplaza a la pintura hecha con código de esa
pareja de especie y pincel; las demás siguen como estaban hasta que llegue su dibujo.

## Los pasos

| Paso | Qué hace |
|---|---|
| `dibujos` | limpia cada dibujo, lo lleva a `img/especies/pintados/`, calcula su caja para los cuatro motores y lo suma a la Enciclopedia |
| `cierre` | la noticia, la versión y la copia sin conexión |

```
pip install -r requirements.txt
python3 aplica.py dibujos --jrov <la carpeta con sus PNG>        # --solo keta-bebe ruko-sigilo: nada más esos
python3 ../originalidad/compara.py <carpeta de referencias> --anota
python3 -I aplica.py cierre --fecha AAAA-MM-DD --hora HH:MM
```

Los dos se pueden volver a correr: si ya está hecho, no tocan nada. Los originales no están en este repositorio.

## Cuando llegan más dibujos

1. Se miran todos: el nombre del archivo a veces no es el de quien sale en el dibujo. En la 34.1, «Flamas bebe» era Draco y «Keta
   reliquia» traía el acabado del pincel de Mármol.
2. Se anotan en `datos/dibujos.json`: «<especie>-<pincel>» y el nombre del archivo. Las claves son las del motor (`abisal` es
   el pincel de Cristal, `muneca` el de Muñeco, `real` el de Realeza, `sanvalentin` el de Enamorados).
3. Se corre `dibujos`. Dice cuáles quedaron «en otra pose»: esos se acomodan por el cuerpo y hay que mirarlos junto al de siempre.
4. Se corre la comparación de originalidad, las pruebas y `../ilustraciones/pruebas/completas.cjs`.

Cómo se limpia un dibujo está en `cambios/limpieza.py`; cómo se decide su lugar, en `cambios/acomodo.py`.

## Pruebas

Están contadas en `pruebas/__init__.py`.
