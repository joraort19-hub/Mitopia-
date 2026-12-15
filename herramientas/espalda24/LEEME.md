# Objetos de espalda con arte de JROV (v24.2)

- `capas.py` junta las capas de las hojas 9–12; `corta.py` recorta las 336 celdas (OCR del nombre) → `celdas2.json`.
- Regla de JROV: solo se cambia el dibujo cuando el nombre coincide exacto (más «Capa de ondas glitch», mal leída por el OCR). 227 reemplazos; 105 nombres que no existían son objetos nuevos (`e24_*`).
- `espalda.py` (parte de las copias originales en /root/w/v242/bak): íconos en `accesorios-espalda-0/1.webp`, arte en `img/objetos/arte/<id>.webp`, catálogo con los nuevos (tienda y rareza según su material: origami/glaseado/pixelado y «Mochila con … color …» en la Boutique; cromado, cuarzo, bioluminiscente, ocaso, orbital, coralino, hada, escarcha, farol y laca = Mega raro en el Bazar; glitch, holográfico y prismático = Legendario; nebular = Ultra legendario).
- `caja.py`: dónde se dibuja cada familia en la criatura (alas abiertas detrás, mochilas asomando por el hombro, globos arriba a la derecha…).
- `boutique.py`: tarjetas nuevas en boutique-espalda-1/2/3.html.
- `inject.py` + `n242.js`: el motor dibuja el arte (precargado como data URL) en lugar del vector viejo.
