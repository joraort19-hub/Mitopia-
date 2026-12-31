// Lo que comparten las pruebas de navegador de «Avisos que no se enciman y errores con salida»: abrir una página con
// una cuenta, una nube de mentira y ciertas preferencias, y medir que nada se encime ni tape algo que se usa.
const fs = require('node:fs');
const path = require('node:path');
const { abrePagina, cuentaDePrueba } = require('../../juegos3d/prueba/arnes.cjs');

const YO = 'Prueba224';
const PANTALLAS = {
  'celular chico': { ancho: 360, alto: 640, celular: true },
  celular: { ancho: 390, alto: 844, celular: true },
  'celular acostado': { ancho: 844, alto: 390, celular: true },
  tableta: { ancho: 768, alto: 1024, celular: true },
  'tableta acostada': { ancho: 1024, alto: 768, celular: true },
  laptop: { ancho: 1280, alto: 720, celular: false },
  computadora: { ancho: 1440, alto: 900, celular: false },
  'pantalla ancha': { ancho: 1920, alto: 1080, celular: false },
};

const NUBE_FALSA = fs.readFileSync(path.resolve(__dirname, '..', '..', 'prueba-nube', 'sb-falso.js'), 'utf8');

/**
 * Corre en la página antes que el sitio: contesta lo que en-linea.js le pregunta a Supabase. `nube` dice qué contesta y,
 * para probar fallas, qué función o tabla contesta con un error (`fallan`: { nombre: mensaje }, o «tabla:select» para
 * que falle solo al leer, o «*» para que falle todo), cuál no contesta nunca (`cuelgan`: [nombre]), que la cuenta no esté conectada (`sinSesion`)
 * o que JROV ya encendió clubes, trueques, retos y metas, que de fábrica están en pausa (`todoAbierto`).
 * Lo que falla deja de fallar cuando la prueba vacía `window.__fallan`.
 */
function ponLaNube(nube) {
  const YO_ID = '11111111-1111-4111-8111-111111111111';
  const gente = (nube.gente || []).map((nick, i) => ({ id: `22222222-2222-4222-8222-${String(i).padStart(12, '0')}`, nick }));
  const usuario = { id: YO_ID, user_metadata: { nick: nube.yo } };
  if (!nube.sinSesion) localStorage.setItem('mitopia_nube', JSON.stringify({ access_token: 'x', user: usuario }));
  if (nube.todoAbierto) localStorage.setItem('mitopia_mundo', JSON.stringify({ t: Date.now(), m: { hora: new Date().toISOString(), apagados: [] } }));
  const funciones = {
    mis_premios: () => nube.premio || [],
    mis_reportes: () => nube.respuestas || [],
    familiar_estado: () => ({ activo: false }),
    ...Object.fromEntries(Object.entries(nube.contestan || {}).map(([funcion, dato]) => [funcion, () => dato])),
  };
  const tablas = {
    perfiles: (pregunta) => (pregunta.op === 'select' ? gente : null),
    regalos: () => null,
  };
  window.__fallan = nube.fallan || {};
  window.__sb = async (que, dato) => {
    const nombre = que === 'rpc' ? dato.name : que === 'q' ? dato.t : que;
    if ((nube.cuelgan || []).includes(nombre)) return new Promise(() => {});
    const mensaje = window.__fallan[nombre] || window.__fallan[`${nombre}:${dato && dato.op}`] || window.__fallan['*'];
    if (mensaje) return { data: null, error: { message: mensaje } };
    if (que === 'rpc') return { data: (funciones[dato.name] || (() => null))(), error: null };
    if (que === 'q') return { data: (tablas[dato.t] || (() => null))(dato), count: dato.t === 'regalos' ? nube.regalos || 0 : 0, error: null };
    if (que === 'track') {
      const estado = { [YO_ID]: [{ nick: nube.yo, nivel: 1, p: dato.meta.p, t: dato.meta.t, u: dato.meta.u }] };
      for (const uno of gente) estado[uno.id] = [{ nick: uno.nick, nivel: 7, pet: null, p: dato.meta.p, t: dato.meta.t, u: dato.meta.u }];
      setTimeout(() => window.__sbev(dato.cid, 'sync', estado), 0);
    }
    return { error: null };
  };
}

/** Preferencias guardadas (letra, noche, tema…), antes de que pref.js las lea. */
function ponLasPreferencias(preferencias) {
  localStorage.setItem('mitopia_pref', JSON.stringify({ ...JSON.parse(localStorage.getItem('mitopia_pref') || '{}'), ...preferencias }));
}

const llamada = (funcion, dato) => ({ content: `(${funcion})(${JSON.stringify(dato)})` });

/**
 * Abre una página del sitio. `pantalla` es el nombre de una de PANTALLAS; con `visita` no hay cuenta; `nube` conecta la
 * cuenta a una nube de mentira ({ gente, regalos, premio, respuestas, contestan, fallan, cuelgan }); `preferencias` es
 * lo de Ajustes; `prepara` y `hasta` son los de abrePagina (para cortar peticiones y para mirar la página mientras carga).
 */
function abre(navegador, ruta, { pantalla = 'laptop', visita = false, nube = null, preferencias = null, densidad = 1, antes = [], retoca = {}, prepara = null, hasta = 'load' } = {}) {
  const guiones = [].concat(antes);
  if (preferencias) guiones.push(llamada(ponLasPreferencias, preferencias));
  if (nube) guiones.push({ content: NUBE_FALSA }, llamada(ponLaNube, { yo: YO, ...nube }));
  return abrePagina(navegador, ruta, { ...PANTALLAS[pantalla], estado: visita ? undefined : cuentaDePrueba(), densidad, antes: guiones, retoca, prepara, hasta });
}

/** La página ya se ve (pref.js la tiene escondida mientras el portal la dibuja) y llegaron sus primeras tarjetas. */
async function esperaLaPagina(pagina, luego = 700) {
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'), null, { timeout: 20000 });
  await pagina.waitForTimeout(luego);
}

/** Cierra una por una las ventanas abiertas (cartas, premios), como lo haría quien juega. */
async function cierraLasVentanas(pagina) {
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const cerro = await pagina.evaluate(() => {
      const abiertas = [...document.querySelectorAll('.dlg,.premio-jrov')], ventana = abiertas.pop();
      const boton = ventana && (ventana.querySelector('.dlg-cab button') || ventana.querySelector('.btn.gris'));
      if (boton) boton.click();
      return !!boton;
    });
    if (!cerro) return;
    await pagina.waitForTimeout(120);
  }
}

/** Quita las tarjetas que estén a la vista, para mirar lo demás. */
async function quitaLasTarjetas(pagina) {
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const quedan = await pagina.evaluate(() => {
      const tarjetas = [...document.querySelectorAll('.ra-lista > *')];
      tarjetas.forEach((tarjeta) => window.MITOPIA_AVISOS.quita(tarjeta));
      return tarjetas.length;
    });
    if (!quedan) return;
    await pagina.waitForTimeout(330);
  }
}

/**
 * Lo que está mal acomodado en este momento, como lista de frases. Se mide con los rectángulos de cada cosa y no con el
 * código del rincón: si él se equivoca, aquí se ve. Revisa que
 *   - nada de lo que flota toque a otra cosa que flota, ni a la barra de abajo;
 *   - todo lo que flota quepa entero en la pantalla y su texto no se corte;
 *   - la pastilla de conexión, tu Mitpet y su globo no tapen algo que se toca, y los dos primeros tampoco un texto;
 *   - con una ventana abierta solo se vea esa ventana, entera y con sus botones a la vista;
 *   - la página no se pueda arrastrar de lado.
 */
function loMalAcomodado() {
  const HOLGURA = 1.5;                        // lo que se perdona por redondeo, en px
  const males = [];
  const caja = (elemento) => elemento.getBoundingClientRect();
  const seVe = (elemento) => {
    const orilla = caja(elemento);
    return orilla.width > 0 && orilla.height > 0 && elemento.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const seTocan = (una, otra) => una.left < otra.right - HOLGURA && una.right > otra.left + HOLGURA && una.top < otra.bottom - HOLGURA && una.bottom > otra.top + HOLGURA;
  const nombre = (elemento) => `${elemento.id ? `#${elemento.id}` : `.${[...elemento.classList].join('.') || elemento.tagName.toLowerCase()}`} «${(elemento.textContent || elemento.alt || '').trim().replace(/\s+/g, ' ').slice(0, 40)}»`;
  const pantalla = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const cabeEn = (una, otra) => una.left >= otra.left - HOLGURA && una.right <= otra.right + HOLGURA && una.top >= otra.top - HOLGURA && una.bottom <= otra.bottom + HOLGURA;

  // --- lo que flota
  const rincon = document.getElementById('rincon-avisos'), barra = document.getElementById('abajo');
  const DEL_RINCON = '.ra-lista > *, .ra-globo, .nube-pildora, .nube-panel, #comp';
  const flotan = rincon ? [...rincon.querySelectorAll(DEL_RINCON)].filter(seVe) : [];
  for (const elemento of document.querySelectorAll('body *')) {
    if ((rincon && rincon.contains(elemento)) || elemento === barra || getComputedStyle(elemento).position !== 'fixed' || !seVe(elemento)) continue;
    const orilla = caja(elemento), decora = getComputedStyle(elemento).pointerEvents === 'none' || elemento.matches('[aria-modal],dialog,.dlg,.premio-jrov,#menu-total');
    if (!decora && orilla.bottom > 0 && orilla.top < innerHeight) flotan.push(elemento);
  }
  if (barra && seVe(barra)) flotan.push(barra);
  flotan.forEach((uno, i) => flotan.slice(i + 1).forEach((otro) => {
    if (!uno.contains(otro) && !otro.contains(uno) && seTocan(caja(uno), caja(otro))) males.push(`${nombre(uno)} se encima con ${nombre(otro)}`);
  }));
  for (const elemento of flotan) {
    if (!cabeEn(caja(elemento), pantalla)) males.push(`${nombre(elemento)} se sale de la pantalla`);
    if (elemento !== barra && elemento.matches('.ra-tarjeta,.ra-globo,.nube-panel') && elemento.scrollWidth > elemento.clientWidth + HOLGURA) males.push(`${nombre(elemento)} tiene texto cortado`);
  }

  // --- lo que no debe tapar
  const SE_TOCA = 'a[href],button,input:not([type=hidden]),select,textarea,summary,area,iframe,canvas,video,[role=button]';
  const deLaPagina = (elemento) => !(rincon && rincon.contains(elemento)) && !(barra && barra.contains(elemento)) && !elemento.closest('[aria-modal]');
  const chicos = flotan.filter((elemento) => elemento.matches('.nube-pildora,#comp,.ra-globo'));
  // con la lista abierta o con el foco del teclado encima, la pastilla se queda: alguien la está usando
  if (chicos.length && !rincon.querySelector('[aria-expanded=true],:focus-visible')) {
    const seTapa = (zona, centro) => {        // el recorte de un contenedor con scroll no cuenta: se pregunta qué hay de verdad en ese punto
      const debajo = document.elementsFromPoint(centro.x, centro.y).filter((elemento) => !rincon.contains(elemento));
      return debajo[0];
    };
    const centroComun = (una, otra) => ({
      x: (Math.max(una.left, otra.left) + Math.min(una.right, otra.right)) / 2,
      y: (Math.max(una.top, otra.top) + Math.min(una.bottom, otra.bottom)) / 2,
    });
    const seTocanDeLaPagina = [...document.querySelectorAll(SE_TOCA)].filter((elemento) => deLaPagina(elemento) && elemento.tagName !== 'AREA' && seVe(elemento));
    const textos = [], camina = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (camina.nextNode()) {
      const nodo = camina.currentNode;
      if (nodo.nodeValue.trim() && deLaPagina(nodo.parentElement) && !nodo.parentElement.closest('script,style,noscript')) textos.push(nodo);
    }
    for (const chico of chicos) {
      const zona = caja(chico);
      for (const elemento of seTocanDeLaPagina) {
        const orilla = caja(elemento);
        if (!seTocan(zona, orilla)) continue;
        const debajo = seTapa(zona, centroComun(zona, orilla));
        if (debajo && elemento.contains(debajo)) males.push(`${nombre(chico)} tapa el botón ${nombre(elemento)}`);
      }
      if (chico.matches('.ra-globo')) continue;
      for (const nodo of textos) {
        const tramo = document.createRange();
        tramo.selectNodeContents(nodo);
        for (const renglon of tramo.getClientRects()) {
          if (!seTocan(zona, renglon) || !seVe(nodo.parentElement)) continue;
          if (seTapa(zona, centroComun(zona, renglon)) === nodo.parentElement) males.push(`${nombre(chico)} tapa el texto «${nodo.nodeValue.trim().slice(0, 40)}»`);
        }
      }
    }
  }

  // --- las ventanas
  const ventanas = [...document.querySelectorAll('[aria-modal="true"],dialog[open]')].filter(seVe);
  if (ventanas.length > 1) males.push(`hay ${ventanas.length} ventanas a la vez: ${ventanas.map(nombre).join(' y ')}`);
  if (ventanas.length && rincon && flotan.some((elemento) => rincon.contains(elemento))) males.push('con una ventana abierta se ven avisos');
  for (const ventana of ventanas) {
    for (const boton of ventana.querySelectorAll('.dlg-pie .btn,.dlg-cab button,.premio-caja .btn')) {
      const orilla = caja(boton), encima = document.elementFromPoint((orilla.left + orilla.right) / 2, (orilla.top + orilla.bottom) / 2);
      if (!encima || !(boton.contains(encima) || encima.contains(boton))) males.push(`el botón ${nombre(boton)} de la ventana no se puede tocar`);
    }
  }

  const sobra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (sobra > 1) males.push(`la página se arrastra de lado ${sobra} px`);
  return [...new Set(males)];
}

/**
 * Lo que está mal con la página ya quieta: lo que se ve mal se vuelve a mirar un momento después, porque el rincón se
 * acomoda cuando la página deja de moverse (0.14 s, y 0.22 s lo que tarda en desvanecerse lo que se quita).
 */
async function mide(pagina) {
  const males = await pagina.evaluate(loMalAcomodado);
  if (!males.length) return males;
  await pagina.waitForTimeout(700);
  return pagina.evaluate(loMalAcomodado);
}

/** Mide la página de arriba abajo, con una parada cada `paso` partes de pantalla. */
async function mideAlDeslizar(pagina, { paso = 0.45, tope = 14 } = {}) {
  const males = new Set();
  const { alto, pantalla } = await pagina.evaluate(() => ({ alto: document.documentElement.scrollHeight, pantalla: innerHeight }));
  let paradas = 0;
  for (let y = 0; paradas < tope; y += Math.round(pantalla * paso), paradas++) {
    await pagina.evaluate((donde) => scrollTo({ top: donde, behavior: 'instant' }), y);
    await pagina.waitForTimeout(400);
    for (const mal of await mide(pagina)) males.add(`${mal} (a ${y} px)`);
    if (y + pantalla >= alto) { paradas++; break; }
  }
  await pagina.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await pagina.waitForTimeout(430);
  return { males: [...males], paradas };
}

const argumento = (nombre) => {
  const lugar = process.argv.indexOf(nombre);
  return lugar > 0 ? process.argv[lugar + 1] : '';
};

module.exports = { PANTALLAS, YO, abre, esperaLaPagina, cierraLasVentanas, quitaLasTarjetas, mide, mideAlDeslizar, argumento };
