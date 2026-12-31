// Abre todas las páginas y dice qué texto no se distingue del fondo que de verdad tiene detrás.
//   node herramientas/cimientos/pruebas/noche_navegador.cjs [--dia] [--visita] [--piel cine] [--ancho 390] [--parte 1/4] [página.html …]
// Con --visita se ve como quien llega sin cuenta; con --piel, con ese tema en vez del principal. Con --parte se reparte entre varios procesos (cada uno tarda alrededor de un minuto).
const { abreNavegador, abrePagina, cuentaDePrueba, lasPaginas } = require('../../juegos3d/prueba/arnes.cjs');

const MINIMO = 2.6;                                   // contraste con el que un letrero grande todavía se lee; menos es no verlo
const A_LA_VEZ = 3;
const SIN_PORTAL = /^(404|sin-conexion|mando)/;       // la noche la pone el portal

const argumento = (nombre, siFalta) => {
  const lugar = process.argv.indexOf(nombre);
  return lugar > 0 ? process.argv[lugar + 1] : siFalta;
};
const deDia = process.argv.includes('--dia'), deVisita = process.argv.includes('--visita'), piel = argumento('--piel', '');
const ancho = Number(argumento('--ancho', 1280));
const [parte, partes] = argumento('--parte', '1/1').split('/').map(Number);
const pedidas = process.argv.slice(2).filter((uno) => uno.includes('.html'));

/** Corre en la página: [{ donde, dice, contraste }] de los textos que quedan por debajo de `minimo`. */
function loQueNoSeLee(minimo) {
  const numeros = (color) => (color.match(/[\d.]+/g) || []).map(Number);
  const canales = (color) => {
    const [rojo, verde, azul, opacidad = 1] = numeros(color);
    if (/^color\(srgb/.test(color)) return [rojo * 255, verde * 255, azul * 255, opacidad];
    return /^rgb/.test(color) ? [rojo, verde, azul, opacidad] : null;
  };
  const luz = ([rojo, verde, azul]) => {
    const [r, v, a] = [rojo, verde, azul].map((canal) => canal / 255).map((canal) => (canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * v + 0.0722 * a;
  };
  const encima = (capa, fondo) => [0, 1, 2].map((canal) => capa[canal] * capa[3] + fondo[canal] * (1 - capa[3])).concat(1);
  /** Las capas de fondo de un estilo, sin las franjas de adorno: un toldo de 13 px arriba de la tarjeta no está detrás del texto. */
  const capasDeFondo = (estilo) => {
    const medidas = estilo.backgroundSize.split(', '), repite = estilo.backgroundRepeat.split(', ');
    const sinToldo = estilo.backgroundImage.replace(/linear-gradient\((rgba?\([^)]*\)|color\([^)]*\)) 0px, \1 (?:1?\d|2[0-4])px, /g, 'linear-gradient(');
    return sinToldo.split(/,\s*(?=(?:repeating-)?(?:linear|radial|conic)-gradient\(|url\()/)
      .filter((_, lugar) => repite[lugar % repite.length] !== 'no-repeat' || !/ \d+(\.\d+)?px$/.test(medidas[lugar % medidas.length])).join(', ');
  };
  // El fondo que se ve detrás de un texto: las capas de sus padres hasta la primera que tapa. Un degradado cuenta por su
  // color medio; con un dibujo detrás no hay forma de saberlo y ese texto no se juzga.
  const sobreUnDibujo = (elemento) => {
    const letras = elemento.getBoundingClientRect();
    return [...elemento.parentElement?.children || []].some((hermano) => {
      const dibujo = hermano.localName === 'img' && hermano.getBoundingClientRect();
      return dibujo && dibujo.left <= letras.left && dibujo.right >= letras.right && dibujo.top <= letras.top && dibujo.bottom >= letras.bottom;
    });
  };
  const fondoDe = (elemento) => {
    const capas = [];
    for (let padre = elemento; padre; padre = padre.parentElement) {
      const estilo = getComputedStyle(padre);
      if (estilo.position === 'absolute' && sobreUnDibujo(padre)) return null;
      if (estilo.borderImageSource !== 'none') return null;          // los temas pintados pieza por pieza
      const imagen = capasDeFondo(estilo);
      const colores = (imagen.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).map(canales).filter(Boolean);
      if (imagen.includes('url(') && !colores.length) return null;
      if (colores.length) capas.push([0, 1, 2, 3].map((canal) => colores.reduce((suma, color) => suma + color[canal], 0) / colores.length));
      const liso = canales(estilo.backgroundColor);
      if (liso && liso[3]) capas.push(liso);
      if (capas.some((capa) => capa[3] > 0.97)) break;
    }
    return capas.reverse().reduce((fondo, capa) => encima(capa, fondo), [255, 255, 255, 1]);
  };
  const hallados = [], textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (textos.nextNode()) {
    const dice = textos.currentNode.textContent.trim(), elemento = textos.currentNode.parentElement;
    if (dice.length < 2 || elemento.closest('script, style, noscript, svg, option, .salto')) continue;
    if (!elemento.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const estilo = getComputedStyle(elemento), color = canales(estilo.color), fondo = fondoDe(elemento);
    // La sombra es el contorno de las letras blancas sobre los botones de color: con ella se leen.
    if (!color || !color[3] || !fondo || estilo.textShadow !== 'none') continue;
    const [clara, oscura] = [luz(encima(color, fondo)), luz(fondo)].sort((una, otra) => otra - una), contraste = (clara + 0.05) / (oscura + 0.05);
    if (contraste >= minimo) continue;
    const conClase = elemento.closest('[class]') || elemento;
    hallados.push({ donde: `${elemento.localName} en ${conClase.localName}.${[...conClase.classList].join('.')}`, dice: dice.slice(0, 40), contraste: contraste.toFixed(1) });
  }
  return hallados;
}

/** Corre antes que el código del sitio: fija de día o de noche, sin importar la hora de Mitopía, y el tema. */
const ponLaHora = `(() => { try {
  const preferencias = JSON.parse(localStorage.getItem('mitopia_pref') || '{}');
  localStorage.setItem('mitopia_pref', JSON.stringify({ ...preferencias, noche: '${deDia ? 'no' : 'si'}'${piel && `, piel: '${piel}'`} }));
} catch { /* un marco sin memoria propia */ } })()`;

(async () => {
  const todas = pedidas.length ? pedidas : lasPaginas().filter((pagina) => !SIN_PORTAL.test(pagina));
  const pendientes = todas.filter((_, lugar) => lugar % partes === parte - 1), revisadas = pendientes.length;
  const navegador = await abreNavegador(), fallas = new Map();
  const sinDibujos = (contexto) => contexto.route(/\.(webp|png|jpg)$/, (peticion) => peticion.abort());

  const revisa = async (ruta) => {
    const { pagina, cierra } = await abrePagina(navegador, ruta, { ancho, alto: 900, celular: ancho < 600, estado: deVisita ? undefined : cuentaDePrueba(), antes: ponLaHora, prepara: sinDibujos });
    await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
    await pagina.waitForTimeout(1300);                // lo que se pinta después de mostrarse la página
    for (const { donde, dice, contraste } of await pagina.evaluate(loQueNoSeLee, MINIMO)) {
      const falla = fallas.get(donde) || { dice, contraste, rutas: new Set() };
      falla.rutas.add(ruta);
      fallas.set(donde, falla);
    }
    await cierra();
  };
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (pendientes.length) await revisa(pendientes.shift()); }));
  await navegador.close();

  for (const [donde, { dice, contraste, rutas }] of fallas) console.error(`✗ ${donde}: «${dice}» (${contraste}) en ${[...rutas].slice(0, 4).join(', ')}${rutas.size > 4 ? ` y ${rutas.size - 4} más` : ''}`);
  console.log(`${fallas.size ? '✗' : '✓'} ${deDia ? 'de día' : 'de noche'}${deVisita ? ', de visita' : ''}${piel && `, tema ${piel}`} · ${ancho} px · ${revisadas} páginas`);
  process.exitCode = fallas.size ? 1 : 0;
})();
