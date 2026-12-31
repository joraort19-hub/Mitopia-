// Prueba de navegador del nombre nuevo de la tierra del centro (v26.4), con el sitio tal como se publica:
//   · las páginas que arman texto con el nombre dicen «Centro de Mitopía» y en ninguna se ve el nombre viejo;
//   · la página del Centro lleva su subtítulo y, en un celular, se parte entre una frase y la otra;
//   · ningún título ni miga se sale de la pantalla, en computadora ni en celular;
//   · en el mapa del mundo, tocar el Centro lleva a su página.
//
//   NODE_PATH=<donde esté playwright> node nombre.cjs
const { ORIGEN, abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const NUEVO = 'Centro de Mitopía';
// El nombre viejo entero o «la Isla» suelta. No cuentan las otras islas ni la cita «Isla del Gran Árbol» de la noticia.
const VIEJO = /(?<!«)Isla del Gran Árbol|\b(?:la|La) Isla\b(?! Draco| Errante| del Puerto Blanco| del Gran)/;
const PANTALLAS = [
  { nombre: 'computadora', ancho: 1280, alto: 800, celular: false },
  { nombre: 'celular', ancho: 390, alto: 844, celular: true },
  { nombre: 'celular angosto', ancho: 320, alto: 640, celular: true },
];
// Las páginas donde el nombre llega de un lugar distinto: escrito en la página, puesto por portal.js, por
// lugares.js, por el menú (marco.*.js) o por las tablas de datos.
const PAGINAS = [
  'isla.html', 'aventura.html?hoja=isla', 'mapa.html', 'juegos.html', 'juego.html?hoja=vuelohada', 'juego.html?hoja=escalada', 'arbol.html', 'arbol.html?hoja=mirador',
  'puesto.html?t=isla', 'album.html?hoja=pasaporte', 'album.html', 'diarias.html?hoja=encargos', 'expediciones.html', 'foto.html', 'foto.html?hoja=fondos', 'album.html',
  'tiendas.html?hoja=boutique', 'tiendas.html?hoja=mercado', 'cocina.html', 'banco.html?en=isla-banco', 'noticias.html', 'ajustes.html', 'index.html',
];

/** Abre una página con la cuenta de prueba y espera a que se vea: el portal la muestra cuando terminó de armarla. */
async function abreYEspera(navegador, ruta, pantalla) {
  const abierta = await abrePagina(navegador, ruta, { ...pantalla, estado: cuentaDePrueba() });
  await abierta.pagina.waitForSelector('#contenido', { state: 'visible', timeout: 20000 });
  await apartaLosAvisos(abierta.pagina);
  return abierta;
}

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

/** Todo lo que una persona ve o le leen en la página: el texto, los letreros de las imágenes y los de los botones. */
const LO_QUE_SE_LEE = () => {
  const letreros = [...document.querySelectorAll('[alt],[title],[aria-label]')].flatMap((e) => ['alt', 'title', 'aria-label'].map((a) => e.getAttribute(a) || ''));
  return [document.title, document.body.innerText, ...letreros].join('\n');
};

/** Los títulos y las migas que se salen de su lugar o de la pantalla. Desde la v27.0 las migas van en un renglón y, si
    no caben, se recortan con puntos suspensivos (el nombre completo va en el título, justo abajo): eso no es salirse. */
const LO_QUE_SE_SALE = () => [...document.querySelectorAll('.titulo-pag h1,.titulo-pag p,.migas a,.migas span')]
  .filter((e) => e.getClientRects().length)
  .filter((e) => {
    const caja = e.getBoundingClientRect(), conPuntos = getComputedStyle(e).textOverflow === 'ellipsis';
    return caja.left < -1 || caja.right > window.innerWidth + 1 || (!conPuntos && e.scrollWidth > e.clientWidth + 2);
  })
  .map((e) => e.tagName.toLowerCase() + ' «' + e.textContent.trim().slice(0, 50) + '»');

/** Los renglones en los que se parte el subtítulo de la página del Centro. */
const RENGLONES_DEL_SUBTITULO = () => {
  const alturas = [...document.querySelectorAll('.titulo-pag .junto')].map((e) => Math.round(e.getBoundingClientRect().top));
  return { mitades: alturas.length, renglones: new Set(alturas).size, partidas: [...document.querySelectorAll('.titulo-pag .junto')].filter((e) => e.getClientRects().length > 1).length };
};

async function revisaPagina(navegador, ruta, pantalla) {
  const donde = `${ruta} (${pantalla.nombre})`;
  const { pagina, errores, cierra } = await abreYEspera(navegador, ruta, pantalla);
  try {
    const texto = await pagina.evaluate(LO_QUE_SE_LEE);
    const viejo = VIEJO.exec(texto);
    revisa(!viejo, `${donde}: sigue el nombre viejo: «${viejo && texto.slice(Math.max(0, viejo.index - 40), viejo.index + 50).replace(/\n/g, ' ')}»`);
    const seSale = await pagina.evaluate(LO_QUE_SE_SALE);
    revisa(!seSale.length, `${donde}: se sale de la pantalla ${seSale.join(', ')}`);
    revisa(!errores.length, `${donde}: consola: ${errores.slice(0, 2).join(' | ')}`);
    if (ruta === 'isla.html') {
      revisa((await pagina.textContent('.titulo-pag h1')) === NUEVO, `${donde}: el título no es «${NUEVO}»`);
      const { mitades, renglones, partidas } = await pagina.evaluate(RENGLONES_DEL_SUBTITULO);
      revisa(mitades === 2 && partidas === 0, `${donde}: el subtítulo se parte a media frase`);
      revisa(renglones === (pantalla.celular ? 2 : 1), `${donde}: el subtítulo ocupa ${renglones} renglones`);
    }
    return texto.includes(NUEVO);
  } finally {
    await cierra();
  }
}

/** Toca la placa del centro en el mapa del mundo, como lo haría una persona. */
async function tocaElCentro(navegador, pantalla) {
  const { pagina, cierra } = await abreYEspera(navegador, 'mapa.html', pantalla);
  try {
    await pagina.evaluate(() => document.querySelector('.mapa').scrollIntoView({ block: 'center', behavior: 'instant' }));
    const punto = await pagina.evaluate((nombre) => {
      const zona = [...document.querySelectorAll('area[shape=rect]')].find((area) => area.alt.startsWith(nombre));
      const mapa = document.querySelector('img[usemap="#m-mundo"]').getBoundingClientRect(), [x0, y0, x1, y1] = zona.coords.split(',').map(Number);
      return { x: mapa.left + (x0 + x1) / 2, y: mapa.top + (y0 + y1) / 2 };
    }, NUEVO);
    await Promise.all([pagina.waitForURL(ORIGEN + '/isla.html*', { timeout: 20000 }), pagina.mouse.click(punto.x, punto.y)]);
  } catch (error) {
    fallas.push(`mapa.html (${pantalla.nombre}): tocar el Centro no lleva a su página: ${String(error).slice(0, 160)}`);
  } finally {
    await cierra();
  }
}

(async () => {
  const navegador = await abreNavegador();
  const loNombran = new Set();
  for (const pantalla of PANTALLAS) {
    for (const ruta of PAGINAS) if (await revisaPagina(navegador, ruta, pantalla)) loNombran.add(ruta);
    await tocaElCentro(navegador, pantalla);
  }
  await navegador.close();
  const callan = PAGINAS.filter((ruta) => !loNombran.has(ruta));
  revisa(callan.length === 0, 'estas páginas deberían nombrar al Centro y no lo hacen: ' + callan.join(', '));
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : `OK: «${NUEVO}» en ${PAGINAS.length} páginas y ${PANTALLAS.length} pantallas, sin rastro del nombre viejo`);
  process.exit(fallas.length ? 1 : 0);
})();
