/* Centro de mando · la mesa del ilustrador: abre un dibujo, lo mide, dice si algo le falta y saca los tamaños que usa el
   sitio. Todo pasa en este navegador; aquí no se sube nada. La usa mando-arte.js.
   Fuente: herramientas/taller/recursos/mando-arte-mesa.js */
(function () {
  "use strict";

  const PARA_MEDIR = 1024;          // lado de la copia chica en la que se buscan los huecos y las orillas
  const CASI_NADA = 12;             // por debajo de esta opacidad (de 255) es el fondo
  const PINTADO = 128;              // por encima, es dibujo
  const TOCA_LA_ORILLA = 0.015;     // parte de un lado que tiene que estar pintada para decir que el dibujo lo toca
  const SIN_FONDO = 0.02;           // parte transparente que basta para saber que el fondo se quitó
  const OTRA_FORMA = 0.05;          // cuánto puede cambiar la proporción sin que las cosas se muevan de su sitio
  const AIRE = 0.04;                // margen de un dibujo centrado en su cuadro
  const CALIDAD = 0.9, CALIDAD_DEL_ORIGINAL = 0.95;
  const SE_ABREN = ["image/png", "image/webp", "image/jpeg"];

  function lienzo(ancho, alto) {
    const hoja = document.createElement("canvas");
    hoja.width = Math.max(1, Math.round(ancho));
    hoja.height = Math.max(1, Math.round(alto));
    return hoja;
  }
  function pinta(hoja, imagen, de, en) {
    const pincel = hoja.getContext("2d");
    pincel.imageSmoothingEnabled = true;
    pincel.imageSmoothingQuality = "high";
    pincel.drawImage(imagen, de.x, de.y, de.ancho, de.alto, en.x, en.y, en.ancho, en.alto);
    return hoja;
  }

  /* ---------- medir ---------- */
  function alfas(imagen, ancho, alto) {
    const hoja = lienzo(ancho, alto), pincel = hoja.getContext("2d", { willReadFrequently: true });
    pincel.drawImage(imagen, 0, 0, hoja.width, hoja.height);
    return { ancho: hoja.width, alto: hoja.height, puntos: pincel.getImageData(0, 0, hoja.width, hoja.height).data };
  }
  /* dónde empieza y termina el dibujo, cuánto fondo transparente tiene y qué orillas toca */
  function mide(imagen, ancho, alto) {
    const chico = Math.min(1, PARA_MEDIR / Math.max(ancho, alto)), copia = alfas(imagen, ancho * chico, alto * chico);
    let izquierda = copia.ancho, derecha = -1, arriba = copia.alto, abajo = -1, huecos = 0;
    const pintados = { arriba: 0, derecha: 0, abajo: 0, izquierda: 0 };
    for (let y = 0, punto = 3; y < copia.alto; y++) {
      for (let x = 0; x < copia.ancho; x++, punto += 4) {
        const alfa = copia.puntos[punto];
        if (alfa <= CASI_NADA) { huecos++; continue; }
        if (x < izquierda) izquierda = x;
        if (x > derecha) derecha = x;
        if (y < arriba) arriba = y;
        abajo = y;
        if (alfa < PINTADO) continue;
        if (y === 0) pintados.arriba++;
        if (y === copia.alto - 1) pintados.abajo++;
        if (x === 0) pintados.izquierda++;
        if (x === copia.ancho - 1) pintados.derecha++;
      }
    }
    const largo = { arriba: copia.ancho, abajo: copia.ancho, izquierda: copia.alto, derecha: copia.alto };
    /* un punto de la copia más por cada lado: ahí caben los bordes suaves que al reducir ya no se ven */
    const x = Math.max(0, (izquierda - 1) / copia.ancho * ancho), y = Math.max(0, (arriba - 1) / copia.alto * alto);
    return {
      vacio: derecha < 0,
      huecos: huecos / (copia.ancho * copia.alto),
      orillas: Object.keys(pintados).filter(lado => pintados[lado] > largo[lado] * TOCA_LA_ORILLA),
      contorno: { x: x, y: y, ancho: Math.min(ancho, (derecha + 2) / copia.ancho * ancho) - x, alto: Math.min(alto, (abajo + 2) / copia.alto * alto) - y }
    };
  }

  /** Abre un archivo o un Blob. Falla con un mensaje para leer si no es un dibujo. */
  async function abre(archivo) {
    if (SE_ABREN.indexOf(archivo.type) < 0) throw new Error("No es un dibujo que el navegador sepa abrir: tiene que ser PNG, WebP o JPG.");
    let imagen;
    try { imagen = await createImageBitmap(archivo); } catch (e) { throw new Error("El archivo no se pudo abrir. Vuelve a exportarlo como PNG."); }
    return Object.assign({ imagen: imagen, tipo: archivo.type, ancho: imagen.width, alto: imagen.height }, mide(imagen, imagen.width, imagen.height));
  }

  /* ---------- revisar ---------- */
  const EN_LISTA = new Intl.ListFormat("es", { type: "conjunction" });
  const medida = lados => lados.map(lado => Math.round(lado).toLocaleString("es-MX")).join(" × ");
  function mayorSalida(pieza) { return Math.max.apply(null, [0].concat(Object.values(pieza.archivos || {}))); }

  /** Lo que hay que saber antes de aprobar: [{ grave, dice }]. Con algo grave no se puede aprobar. */
  function revisa(dibujo, pieza) {
    const notas = [], anota = (grave, dice) => notas.push({ grave: grave, dice: dice });
    if (dibujo.vacio) { anota(true, "El dibujo está vacío: todo es transparente."); return notas; }
    const lleno = pieza.fondo === "lleno", largo = Math.max(dibujo.ancho, dibujo.alto), pide = Math.max(pieza.lienzo[0], pieza.lienzo[1]);
    if (!lleno && dibujo.huecos < SIN_FONDO) anota(true, "Le falta el fondo transparente: se vería dentro de un cuadro.");
    if (lleno && dibujo.huecos > SIN_FONDO) anota(false, "Tiene partes transparentes, y este dibujo va de orilla a orilla. Por ahí se verá el color de la página.");
    if (!lleno && !pieza.orillas && dibujo.orillas.length) anota(false, "Toca la orilla de " + EN_LISTA.format(dibujo.orillas) + ". Revisa que no esté cortado por ahí.");
    const util = lleno ? dibujo.ancho : Math.max(dibujo.contorno.ancho, dibujo.contorno.alto), saldra = mayorSalida(pieza);
    if (saldra && util < saldra * 0.5) anota(true, "Es muy chico: mide " + medida([dibujo.ancho, dibujo.alto]) + " y se vería borroso.");
    else if (util < saldra || largo < pide * 0.5) anota(false, "Mide " + medida([dibujo.ancho, dibujo.alto]) + ". La medida pedida es " + medida(pieza.lienzo) + ", para que se vea nítido.");
    if (lleno) {
      const cambio = Math.abs(dibujo.ancho / dibujo.alto / (pieza.lienzo[0] / pieza.lienzo[1]) - 1);
      if (cambio > OTRA_FORMA) anota(true, "Tiene otra forma: mide " + medida([dibujo.ancho, dibujo.alto]) + " y su lugar es de " + medida(pieza.lienzo) + ". Las cosas quedarían movidas.");
    }
    return notas;
  }

  /* ---------- sacar los tamaños ---------- */
  function aArchivo(hoja, calidad) {
    const saca = tipo => new Promise((listo, falla) => hoja.toBlob(foto => foto ? listo(foto) : falla(new Error("El navegador no pudo preparar el dibujo. Prueba con Chrome.")), tipo, calidad));
    /* Safari no sabe escribir WebP y entrega un PNG: también sirve, solo pesa más */
    return saca("image/webp");
  }
  /* a la mitad las veces que haga falta y luego al tamaño justo: así las líneas finas no se rompen */
  function reducida(imagen, de, ancho, alto) {
    let origen = imagen, tramo = de;
    while (tramo.ancho > ancho * 2 && tramo.alto > alto * 2) {
      const mitad = { x: 0, y: 0, ancho: Math.round(tramo.ancho / 2), alto: Math.round(tramo.alto / 2) };
      origen = pinta(lienzo(mitad.ancho, mitad.alto), origen, tramo, mitad);
      tramo = mitad;
    }
    return { origen: origen, tramo: tramo };
  }
  function acomodada(dibujo, acomodo, lado) {
    const todo = { x: 0, y: 0, ancho: dibujo.ancho, alto: dibujo.alto }, de = acomodo === "lleno" ? todo : dibujo.contorno;
    const largo = acomodo === "lleno" ? de.ancho : Math.max(de.ancho, de.alto), cabe = acomodo === "cuadro" ? lado * (1 - 2 * AIRE) : lado;
    const escala = Math.min(1, cabe / largo), ancho = Math.max(1, Math.round(de.ancho * escala)), alto = Math.max(1, Math.round(de.alto * escala));
    const lista = reducida(dibujo.imagen, de, ancho, alto), cuadro = acomodo === "cuadro" ? Math.round(largo * escala / (1 - 2 * AIRE)) : 0;
    const hoja = lienzo(cuadro || ancho, cuadro || alto);
    return pinta(hoja, lista.origen, lista.tramo, { x: (hoja.width - ancho) / 2, y: (hoja.height - alto) / 2, ancho: ancho, alto: alto });
  }

  /** Un tamaño del dibujo. `acomodo`: «ras» (sin aire alrededor; `lado` es el más largo), «cuadro» (centrado) o «lleno» (`lado` es el ancho). */
  function saca(dibujo, acomodo, lado) { return aArchivo(acomodada(dibujo, acomodo, lado), CALIDAD); }

  /** El dibujo entero, sin recortar, para guardarlo en el taller. */
  function original(dibujo, lado) {
    const escala = Math.min(1, lado / Math.max(dibujo.ancho, dibujo.alto));
    return aArchivo(acomodada(dibujo, "lleno", dibujo.ancho * escala), CALIDAD_DEL_ORIGINAL);
  }

  window.MITOPIA_MESA = { abre: abre, revisa: revisa, saca: saca, original: original, medida: medida, SE_ABREN: SE_ABREN };
})();
