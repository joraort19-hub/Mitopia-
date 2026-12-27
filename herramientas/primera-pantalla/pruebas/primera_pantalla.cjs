// Prueba de punta a punta de «Lo primero que se ve en el celular», con el sitio tal como se publica:
//   · cabecera: en celular la página empieza arriba, el mapa cabe en la primera pantalla, la barra de abajo enciende
//     la pestaña de donde estás y «Menú» abre la hoja con las ocho secciones; en computadora sigue el listón;
//   · moverse: tiras cortas, las tierras empiezan con su Aventura y su puesto, y los lugares están en el Mapa del sitio;
//   · portada: con cuenta, tu Mitpet y las tres tarjetas de hoy arriba del Heraldo; de visita, la portada de siempre;
//     el aviso de la app solo se ofrece donde el aparato puede darlo y deja escrito lo pendiente;
//   · mudanza: escena en su lugar, tira en las demás páginas, festejo con su premio, final con regalo (mueble o
//     mochila, según haya «tesoros») y la mudanza guardada para después;
//   · instante: el marco de la página anterior se pone antes de que el portal pinte, el retrato no parpadea, la
//     página siguiente se pide al tocar el enlace (nunca una acción) y el enlace tocado queda hundido.
//
//   NODE_PATH=<donde esté playwright> node pruebas/primera_pantalla.cjs [--solo <mejora>] [carpeta para las capturas]
const fs = require('fs');
const path = require('path');
const { ORIGEN, abreNavegador, abrePagina, soloGuardaLaPrueba, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const CELULAR = { ancho: 390, alto: 780, celular: true };
const ANGOSTO = { ancho: 360, alto: 640, celular: true };
const COMPUTADORA = { ancho: 1280, alto: 800 };
const DEDO = 44;                          // pixeles que debe medir lo que se toca en un celular
const DONDE_EMPEZABA_EL_CONTENIDO = 370;  // en la v26.7, a 390 px de ancho
const LA_FRANJA = 66;                     // a 390 px de ancho: la del tema principal, Bosque dorado, mide 65
const MAXIMO_EN_LA_TIRA = 6;              // cinco destinos y, en las tierras del celular, su Aventura y su puesto
const PESTANAS = { conCuenta: ['Inicio', 'Criatura', 'Mochila', 'Mapa', 'Menú'], deVisita: ['Inicio', 'Mapa', 'Juegos', 'Entrar', 'Menú'] };
const SECCIONES_DEL_MENU = 8;
const TIERRAS = 9;
const PREMIO_DE_UN_PASO = 2000, PREMIO_DEL_FINAL = 10000;
const MOCHILA_DE_REGALO = 'e24_hoja_menta', MUEBLE_DE_REGALO = 'm24_baul_de_viaje';
const UNA_HORA = 36e5;

const argumentos = process.argv.slice(2);
const solo = argumentos.includes('--solo') ? argumentos[argumentos.indexOf('--solo') + 1] : null;
const carpetaDeCapturas = argumentos.filter((uno, i) => !uno.startsWith('--') && argumentos[i - 1] !== '--solo')[0];
const capturas = carpetaDeCapturas && path.resolve(carpetaDeCapturas);
const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };
const iguales = (uno, otro) => JSON.stringify(uno) === JSON.stringify(otro);

async function captura(pagina, nombre) {
  if (!capturas) return;
  fs.mkdirSync(capturas, { recursive: true });
  await pagina.screenshot({ path: path.join(capturas, nombre + '.png') });
}

/** Va a otra página del sitio y espera a que el portal la haya mostrado. */
async function va(pagina, ruta, { conAvisos = false } = {}) {
  await pagina.goto(new URL(ruta, ORIGEN + '/').href);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'), null, { timeout: 15000 });
  if (!conAvisos) await apartaLosAvisos(pagina);
  await despideAlVendedor(pagina);
}

/** El vendedor ambulante llega a ciertas horas y empuja lo que sigue: se despide con su «×», de un golpe porque puede irse solo. */
const despideAlVendedor = (pagina) => pagina.evaluate(() => {
  const cerrar = document.querySelector('#ambulante > button');
  if (cerrar) cerrar.click();
});

/** Cambia la partida guardada: `cambio` es el cuerpo de una función que recibe la partida `c` (y `dato`). */
function cambiaLaPartida(pagina, cambio, dato = null) {
  return pagina.evaluate(([cuerpo, valor]) => {
    const M = window.MITOPIA_CLASICA, id = localStorage.getItem('mitopia_sesion'), c = M.lee(id);
    const dice = new Function('c', 'dato', cuerpo)(c, valor);
    M.escribe(id, c);
    return dice;
  }, [cambio, dato]);
}

const leeLaPartida = (pagina, que) => pagina.evaluate((cuerpo) => {
  const M = window.MITOPIA_CLASICA;
  return new Function('c', cuerpo)(M.lee(localStorage.getItem('mitopia_sesion')));
}, que);

/** La cuenta de prueba como alguien que ya pasó la primera hora: sin recorrido, sin guía y sin cartas pendientes. */
const DE_VETERANO = 'c.clasico.tour=1;c.clasico.m236=c.clasico.m236||{};c.clasico.m236.guia={ini:1,p:6,fin:1};c.clasico.cartas=c.clasico.cartas||{};';

/** La misma cuenta recién llegada: `dato` es su guía (en qué paso de la mudanza va), con lo cumplido ya festejado. */
const RECIEN_LLEGADA = 'c.level=1;c.xp=0;c.clasico.visitas=2;c.clasico.tour=undefined;c.stats.comidas=0;c.stats.games=0;c.clasico.visTie={};c.clasico.visTieD={};' +
  'c.clasico.m236=c.clasico.m236||{};c.clasico.m236.ruedasTot=0;c.clasico.m236.misTot=0;c.clasico.m236.rs=99;c.clasico.cuarto={};c.clasico.m236.guia=dato;c.clasico.mirado={festejo:dato.p};';

/** Abre el sitio con la cuenta de prueba y deja la partida como diga `cambio`. */
async function abreConCuenta(navegador, medidas, cambio, dato = null, opciones = {}) {
  const abierta = await abrePagina(navegador, 'ayuda.html', { ...medidas, estado: cuentaDePrueba(), ...opciones });
  await soloGuardaLaPrueba(abierta.pagina);
  await cambiaLaPartida(abierta.pagina, cambio, dato);
  return abierta;
}

/** De un selector: dónde empieza (contando lo deslizado), cuánto mide y si se ve. */
const mide = (pagina, selector) => pagina.evaluate((cual) => {
  const elemento = document.querySelector(cual);
  if (!elemento) return null;
  const caja = elemento.getBoundingClientRect();
  return { arriba: Math.round(caja.top + scrollY), abajo: Math.round(caja.bottom + scrollY), alto: Math.round(caja.height), ancho: Math.round(caja.width), seVe: elemento.getClientRects().length > 0 && getComputedStyle(elemento).visibility !== 'hidden' };
}, selector);

const seVe = async (pagina, selector) => { const medida = await mide(pagina, selector); return !!medida && medida.seVe; };
const sinDesbordar = (pagina) => pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

const laBarra = (pagina) => pagina.evaluate(() => {
  const barra = document.querySelector('#abajo');
  if (!barra || !barra.getClientRects().length) return null;
  const caja = barra.getBoundingClientRect(), encendidas = [...barra.querySelectorAll('[aria-current="page"]')];
  return {
    pestanas: [...barra.querySelectorAll('a')].map((pestana) => pestana.textContent.trim()),
    encendidas: encendidas.map((pestana) => pestana.textContent.trim()),
    pegadaAbajo: getComputedStyle(barra).position === 'fixed' && Math.abs(innerHeight - caja.bottom) <= 1,
    chica: Math.min(...[...barra.querySelectorAll('a')].map((pestana) => Math.min(pestana.getBoundingClientRect().width, pestana.getBoundingClientRect().height))),
    arriba: Math.round(caja.top),
  };
});

const laTira = (pagina) => pagina.evaluate(() => [...document.querySelectorAll('.ir-a a')].filter((enlace) => enlace.getClientRects().length).map((enlace) => enlace.textContent.trim()));

/** Los enlaces y botones de la primera pantalla que no se pueden tocar porque el estandarte les queda encima. */
const loQueTapaElEstandarte = (pagina) => pagina.evaluate(() => {
  const estandarte = document.querySelector('.estandarte');
  return [...document.querySelectorAll('a,button')].filter((uno) => {
    if (estandarte.contains(uno) || !uno.getClientRects().length) return false;
    const caja = uno.getBoundingClientRect(), encima = document.elementFromPoint(caja.left + caja.width / 2, caja.top + caja.height / 2);
    return !!encima && estandarte.contains(encima);
  }).map((uno) => uno.textContent.trim().slice(0, 40));
});

// ------------------------------------------------------------ 1. cabecera que se recoge

async function revisaLaCabecera(navegador) {
  const { pagina, errores, cierra } = await abreConCuenta(navegador, CELULAR, DE_VETERANO);

  await va(pagina, 'criatura.html');
  const contenido = await mide(pagina, '#contenido'), barra = await laBarra(pagina);
  revisa(contenido.arriba <= DONDE_EMPEZABA_EL_CONTENIDO / 2, `en celular el contenido empieza arriba (antes en ${DONDE_EMPEZABA_EL_CONTENIDO}): ${contenido.arriba}`);
  revisa(!(await seVe(pagina, '#tira')), 'en celular el listón de ocho menús ya no va arriba');
  revisa((await mide(pagina, '.estandarte')).alto <= LA_FRANJA, `fuera de la portada el estandarte es una franja: ${JSON.stringify(await mide(pagina, '.estandarte'))}`);
  revisa(barra && iguales(barra.pestanas, PESTANAS.conCuenta), `la barra de abajo lleva a ${PESTANAS.conCuenta.join(', ')}: ${JSON.stringify(barra)}`);
  revisa(barra && iguales(barra.encendidas, ['Criatura']), `en el perfil queda encendida «Criatura»: ${JSON.stringify(barra && barra.encendidas)}`);
  revisa(barra && barra.pegadaAbajo && barra.chica >= DEDO, `la barra va pegada abajo y el dedo alcanza cada pestaña: ${JSON.stringify(barra)}`);
  revisa(await sinDesbordar(pagina), 'el perfil no se desborda a lo ancho');
  revisa(iguales(await loQueTapaElEstandarte(pagina), []), `el estandarte no tapa nada de lo que sigue: ${JSON.stringify(await loQueTapaElEstandarte(pagina))}`);
  await captura(pagina, 'cabecera-perfil');

  await va(pagina, 'isla.html');
  const mapa = await mide(pagina, 'img[usemap]'), enLaIsla = await laBarra(pagina);
  revisa(mapa && enLaIsla && mapa.abajo <= enLaIsla.arriba, `el mapa del Centro cabe entero en la primera pantalla, arriba de la barra: ${JSON.stringify(mapa)} barra en ${enLaIsla && enLaIsla.arriba}`);
  revisa(enLaIsla && iguales(enLaIsla.encendidas, ['Mapa']), `en una tierra queda encendida «Mapa»: ${JSON.stringify(enLaIsla && enLaIsla.encendidas)}`);
  await captura(pagina, 'cabecera-centro');

  // la hoja del menú
  await pagina.tap('#abre-menu');
  const hoja = await pagina.evaluate(() => {
    const menu = document.querySelector('#menu-total');
    return menu && {
      dialogo: menu.getAttribute('role') === 'dialog' && menu.getAttribute('aria-modal') === 'true',
      secciones: [...menu.querySelectorAll('details.menu-seccion > summary')].map((titulo) => titulo.textContent.trim()),
      abiertas: menu.querySelectorAll('details[open]').length,
      buscador: !!menu.querySelector('form[action="buscar.html"] input[type=search]'),
      cuenta: [...menu.querySelectorAll('.menu-cuenta a')].map((boton) => boton.textContent.trim()),
      cubre: menu.getBoundingClientRect().height >= innerHeight - 1,
      fondoQuieto: document.documentElement.classList.contains('menu-completo'),
      avisa: document.querySelector('#abre-menu').getAttribute('aria-expanded'),
      foco: document.activeElement && document.activeElement.id,
    };
  });
  revisa(hoja && hoja.dialogo && hoja.cubre && hoja.fondoQuieto, `«Menú» abre una hoja que cubre la página: ${JSON.stringify(hoja)}`);
  revisa(hoja && hoja.secciones.length === SECCIONES_DEL_MENU && hoja.abiertas === 0, `con las ${SECCIONES_DEL_MENU} secciones del listón, plegadas: ${JSON.stringify(hoja && hoja.secciones)}`);
  revisa(hoja && hoja.buscador && iguales(hoja.cuenta, ['Mi cuenta', 'Salir']), `con el buscador y los botones de la cuenta: ${JSON.stringify(hoja && hoja.cuenta)}`);
  revisa(hoja && hoja.avisa === 'true' && hoja.foco === 'cierra-menu', `el botón dice que está abierta y el foco entra a la hoja: ${JSON.stringify(hoja && [hoja.avisa, hoja.foco])}`);
  await pagina.tap('#menu-total details:nth-of-type(3) > summary');
  await pagina.tap('#menu-total details:nth-of-type(5) > summary');
  const seccion = await pagina.evaluate(() => {
    const abiertas = [...document.querySelectorAll('#menu-total details[open]')];
    const enlaces = abiertas.length ? [...abiertas[0].querySelectorAll('a')].filter((enlace) => enlace.getClientRects().length) : [];
    return { abiertas: abiertas.map((una) => una.querySelector('summary').textContent.trim()), enlaces: enlaces.length, chico: Math.min(...enlaces.map((enlace) => enlace.getBoundingClientRect().height)) };
  });
  revisa(seccion.abiertas.length === 1 && seccion.abiertas[0] === hoja.secciones[4], `las secciones se abren de una en una: ${JSON.stringify(seccion.abiertas)}`);
  revisa(seccion.enlaces >= 4 && seccion.chico >= DEDO - 4, `y la abierta muestra sus enlaces al alcance del dedo: ${JSON.stringify(seccion)}`);
  await captura(pagina, 'cabecera-menu');
  await pagina.tap('#menu-total details:nth-of-type(1) > summary');        // la más larga, y arriba de la que sigue
  await pagina.tap('#menu-total details:nth-of-type(5) > summary');
  const trasPlegarLaDeArriba = await pagina.evaluate(async () => {
    await new Promise((dibujado) => requestAnimationFrame(() => requestAnimationFrame(dibujado)));
    const deLaHoja = (cual) => document.querySelector('#menu-total ' + cual).getBoundingClientRect();
    return { nombre: Math.round(deLaHoja('details[open] > summary').top), cabecera: Math.round(deLaHoja('.menu-cab').bottom), barra: Math.round(document.querySelector('#abajo').getBoundingClientRect().top) };
  });
  revisa(trasPlegarLaDeArriba.nombre >= trasPlegarLaDeArriba.cabecera && trasPlegarLaDeArriba.nombre < trasPlegarLaDeArriba.barra,
    `al abrir una sección se pliega la de arriba y su nombre sigue a la vista: ${JSON.stringify(trasPlegarLaDeArriba)}`);
  await pagina.keyboard.press('Escape');
  const cerrada = await pagina.evaluate(() => ({ hoja: !!document.querySelector('#menu-total'), fondo: document.documentElement.classList.contains('menu-completo'), foco: document.activeElement && document.activeElement.id, avisa: document.querySelector('#abre-menu').getAttribute('aria-expanded') }));
  revisa(iguales(cerrada, { hoja: false, fondo: false, foco: 'abre-menu', avisa: 'false' }), `Escape la cierra y devuelve el foco al botón: ${JSON.stringify(cerrada)}`);
  await pagina.tap('#abre-menu');
  await pagina.tap('#cierra-menu');
  revisa(!(await pagina.$('#menu-total')), '«Cerrar» también la cierra');

  // la portada conserva su estandarte grande; un juego y la entrada van sin barra
  await va(pagina, 'index.html');
  revisa((await mide(pagina, '.estandarte')).alto >= 120, `la portada conserva su estandarte grande: ${JSON.stringify(await mide(pagina, '.estandarte'))}`);
  revisa(iguales((await laBarra(pagina)).encendidas, ['Inicio']), 'en la portada queda encendida «Inicio»');
  await va(pagina, 'juego-trineo.html');
  revisa((await laBarra(pagina)) === null, 'una página de juego va sin barra de abajo: el juego ocupa la pantalla');
  revisa(errores.length === 0, 'cabecera en celular sin errores: ' + errores.join(' | '));
  await cierra();

  // de visita
  const deVisita = await abrePagina(navegador, 'juegos.html', CELULAR);
  await va(deVisita.pagina, 'juegos.html');
  const barraDeVisita = await laBarra(deVisita.pagina);
  revisa(barraDeVisita && iguales(barraDeVisita.pestanas, PESTANAS.deVisita) && iguales(barraDeVisita.encendidas, ['Juegos']), `de visita la barra lleva a ${PESTANAS.deVisita.join(', ')} y enciende «Juegos»: ${JSON.stringify(barraDeVisita)}`);
  await deVisita.pagina.tap('#abre-menu');
  const cuentaDeVisita = await deVisita.pagina.evaluate(() => [...document.querySelectorAll('#menu-total .menu-cuenta a')].map((boton) => boton.textContent.trim()));
  revisa(iguales(cuentaDeVisita, ['Entrar', 'Crear cuenta']), `de visita el menú ofrece entrar o crear la cuenta: ${JSON.stringify(cuentaDeVisita)}`);
  await captura(deVisita.pagina, 'cabecera-visita-menu');
  for (const ruta of ['mapa.html', 'ayuda.html', 'juegos.html']) {
    await va(deVisita.pagina, ruta);
    const tapados = await loQueTapaElEstandarte(deVisita.pagina);
    revisa(tapados.length === 0, `de visita, en ${ruta} el estandarte no tapa las migas ni los botones de sonido: ${JSON.stringify(tapados)}`);
  }
  await va(deVisita.pagina, 'entrar.html');
  revisa((await laBarra(deVisita.pagina)) === null, 'al entrar o crear la cuenta no hay barra: taparía el formulario');
  revisa(deVisita.errores.length === 0, 'cabecera de visita sin errores: ' + deVisita.errores.join(' | '));
  await deVisita.cierra();

  // pantalla angosta y computadora
  const angosta = await abreConCuenta(navegador, ANGOSTO, DE_VETERANO);
  for (const ruta of ['index.html', 'criatura.html', 'isla.html', 'tienda.html']) {
    await va(angosta.pagina, ruta);
    const suBarra = await laBarra(angosta.pagina);
    revisa(await sinDesbordar(angosta.pagina), `${ruta} no se desborda a 360 px de ancho`);
    revisa(suBarra && suBarra.chica >= DEDO, `${ruta} a 360 px: cada pestaña de la barra mide lo que un dedo: ${JSON.stringify(suBarra)}`);
  }
  await angosta.cierra();

  const ancha = await abreConCuenta(navegador, COMPUTADORA, DE_VETERANO);
  await va(ancha.pagina, 'criatura.html');
  revisa((await laBarra(ancha.pagina)) === null && (await seVe(ancha.pagina, '#tira')), 'en computadora sigue el listón de arriba y no hay barra de abajo');
  revisa((await ancha.pagina.locator('#tira > div > button').count()) === SECCIONES_DEL_MENU, `el listón conserva sus ${SECCIONES_DEL_MENU} menús`);
  revisa(ancha.errores.length === 0, 'cabecera en computadora sin errores: ' + ancha.errores.join(' | '));
  await captura(ancha.pagina, 'cabecera-computadora');
  await ancha.cierra();
}

// ------------------------------------------------------------ 2. un solo sistema para moverse

/** Ciudad Coralina trae un botón grande más que las otras tierras (las botellas al mar): dónde quedó. */
async function abreLaTierraConBotonExtra(pagina) {
  await va(pagina, 'ciudad-coralina.html');
  return { tira: await laTira(pagina), enLaTira: (await laTira(pagina)).includes('Botellas al mar'), botonGrande: await seVe(pagina, 'p.puesto243 a[href="botellas.html"]') };
}

async function revisaElMoverse(navegador) {
  const { pagina, errores, cierra } = await abreConCuenta(navegador, CELULAR, DE_VETERANO);

  for (const ruta of ['criatura.html', 'mochila.html', 'diarias.html', 'ayuda.html', 'tienda.html', 'juegos.html', 'banco.html', 'jardin.html', 'isla.html', 'ciudad-dulce.html']) {
    await va(pagina, ruta);
    const tira = await laTira(pagina), actuales = await pagina.locator('.ir-a a[aria-current="page"]').count();
    revisa(tira.length >= 2 && tira.length <= MAXIMO_EN_LA_TIRA, `${ruta}: la tira «Ir a» es corta (hasta ${MAXIMO_EN_LA_TIRA}): ${JSON.stringify(tira)}`);
    revisa(new Set(tira).size === tira.length && actuales <= 1, `${ruta}: sin destinos repetidos y con una sola página marcada: ${JSON.stringify(tira)}`);
  }

  await va(pagina, 'jardin.html');
  const delJardin = await pagina.evaluate(() => { const actual = document.querySelector('.ir-a a[aria-current="page"]'); return actual && [actual.textContent.trim(), actual === actual.parentNode.lastElementChild]; });
  revisa(delJardin && delJardin[0] === 'Jardín' && delJardin[1], `una página que no es destino fijo de su lugar se suma al final de su tira: ${JSON.stringify(delJardin)}`);

  await va(pagina, 'ciudad-aurora.html');
  const deAurora = await laTira(pagina);
  revisa(iguales(deAurora.slice(0, 2), ['★ Aventura', 'Puesto']), `en celular la tira de una tierra empieza con su Aventura y su puesto: ${JSON.stringify(deAurora)}`);
  const letreros = await pagina.evaluate(() => new Set([...document.querySelectorAll('map area[href]')].filter((letrero) => letrero.alt).map((letrero) => letrero.getAttribute('href'))).size);
  const bajoElMapa = await pagina.evaluate(() => ({ nube: document.querySelectorAll('.lista-zonas').length, enlaces: [...document.querySelectorAll('p.mas-lugares a')].map((enlace) => [enlace.getAttribute('href'), enlace.textContent.trim()]) }));
  revisa(bajoElMapa.nube === 0 && iguales(bajoElMapa.enlaces, [['sitio.html#lugares-aurora', 'Todos los lugares de Aldea Aurora, en lista']]), `bajo el mapa queda un solo enlace al Mapa del sitio: ${JSON.stringify(bajoElMapa)}`);
  await captura(pagina, 'moverse-tierra');
  const deCoralina = await abreLaTierraConBotonExtra(pagina);
  revisa(deCoralina.enLaTira && !deCoralina.botonGrande, `un botón grande que suma otro módulo (las botellas al mar de Ciudad Coralina) también pasa a la tira en el celular: ${JSON.stringify(deCoralina)}`);
  await va(pagina, 'ciudad-aurora.html');
  await pagina.tap('p.mas-lugares a');
  await pagina.waitForURL(/sitio\.html#lugares-aurora$/);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  await apartaLosAvisos(pagina);
  const caja = await pagina.evaluate(() => {
    const suCaja = document.querySelector('#lugares-aurora');
    return suCaja && { titulo: suCaja.querySelector('h2').textContent, lugares: suCaja.querySelectorAll('li a').length, cajas: document.querySelectorAll('.lugares-de').length, aLaVista: suCaja.getBoundingClientRect().top < innerHeight };
  });
  revisa(caja && caja.titulo === 'Lugares de Aldea Aurora' && caja.lugares === letreros, `y lleva a la caja de la tierra, con todos sus letreros (${letreros}): ${JSON.stringify(caja)}`);
  revisa(caja && caja.cajas === TIERRAS && caja.aLaVista, `el Mapa del sitio tiene una caja por tierra (${TIERRAS}) y abre en la que pediste: ${JSON.stringify(caja)}`);
  revisa(await sinDesbordar(pagina), 'el Mapa del sitio no se desborda en celular');
  await captura(pagina, 'moverse-mapa-del-sitio');
  revisa(errores.length === 0, 'moverse en celular sin errores: ' + errores.join(' | '));
  await cierra();

  const ancha = await abreConCuenta(navegador, COMPUTADORA, DE_VETERANO);
  await va(ancha.pagina, 'ciudad-aurora.html');
  const enAncha = await laTira(ancha.pagina);
  revisa(!enAncha.includes('★ Aventura') && !enAncha.includes('Puesto') && enAncha.length >= 2, `en computadora la Aventura y el puesto siguen en sus botones grandes, no en la tira: ${JSON.stringify(enAncha)}`);
  revisa((await seVe(ancha.pagina, 'p.av-entrada a')) && (await seVe(ancha.pagina, 'p.puesto243 a')), 'y los botones grandes de la Aventura y del puesto siguen arriba del mapa');
  const coralinaAncha = await abreLaTierraConBotonExtra(ancha.pagina);
  revisa(!coralinaAncha.enLaTira && coralinaAncha.botonGrande, `en computadora las botellas al mar siguen en su botón grande: ${JSON.stringify(coralinaAncha)}`);
  revisa(ancha.errores.length === 0, 'moverse en computadora sin errores: ' + ancha.errores.join(' | '));
  await ancha.cierra();
}

// ------------------------------------------------------------ 3. portada «Hoy en Mitopía» y el aviso de la app

/** Para pasar en `antes`: un aparato que sí puede avisar (la app instalada en Android), con lo que pide guardado en la pestaña. */
function aparatoQueAvisa() {
  const pedidos = () => JSON.parse(sessionStorage.getItem('__avisos') || '{"permiso":"default","registros":[],"quitados":[]}');
  const anota = (cambio) => { const estado = pedidos(); cambio(estado); sessionStorage.setItem('__avisos', JSON.stringify(estado)); };
  window.PeriodicSyncManager = function PeriodicSyncManager() {};
  const deVerdad = window.matchMedia.bind(window);
  window.matchMedia = (consulta) => (/display-mode:\s*standalone/.test(consulta) ? { matches: true, media: consulta, addEventListener() {}, removeEventListener() {} } : deVerdad(consulta));
  Object.defineProperty(Notification, 'permission', { get: () => pedidos().permiso });
  Notification.requestPermission = () => { anota((estado) => { estado.permiso = 'granted'; }); return Promise.resolve('granted'); };
  const registro = { periodicSync: {
    register: (etiqueta, opciones) => { anota((estado) => estado.registros.push([etiqueta, opciones.minInterval])); return Promise.resolve(); },
    unregister: (etiqueta) => { anota((estado) => estado.quitados.push(etiqueta)); return Promise.resolve(); },
  } };
  Object.defineProperty(navigator.serviceWorker, 'ready', { get: () => Promise.resolve(registro) });
}

const loPendiente = (pagina) => pagina.evaluate(async () => {
  if (!(await caches.has('avisos-de-hoy'))) return null;
  const guardado = await (await caches.open('avisos-de-hoy')).match('__avisos-de-hoy');
  return guardado ? (await guardado.json()).pendientes : null;
});

async function revisaLaPortada(navegador) {
  const { pagina, errores, cierra } = await abreConCuenta(navegador, CELULAR, DE_VETERANO);
  await va(pagina, 'index.html');
  const hoy = await pagina.evaluate(() => {
    const caja = document.querySelector('#hoy'), retrato = caja.querySelector('.hoy-mitpet img[data-criatura]');
    return {
      seVe: !caja.hidden && caja.getClientRects().length > 0,
      titulo: caja.querySelector('#hoy-titulo').textContent,
      retrato: retrato && { listo: retrato.hasAttribute('data-listo2'), pintado: /^(blob|data):/.test(retrato.src), lado: Math.round(retrato.getBoundingClientRect().width) },
      tarjetas: [...caja.querySelectorAll('.hoy-tarjeta')].map((tarjeta) => ({ que: tarjeta.dataset.que, va: tarjeta.getAttribute('href'), rotulo: tarjeta.querySelector('em').textContent, titulo: tarjeta.querySelector('b').textContent, detalle: tarjeta.querySelector('small').textContent, alto: Math.round(tarjeta.getBoundingClientRect().height) })),
      abajoDeLasTarjetas: Math.round(caja.querySelector('.hoy-tarjetas').getBoundingClientRect().bottom),
      arribaDelHeraldo: caja.compareDocumentPosition(document.querySelector('#heraldo-tuyo')) & Node.DOCUMENT_POSITION_FOLLOWING,
      destacados: (() => { const hueco = document.querySelector('#destacados-hoy'); return hueco && [hueco.hidden, hueco.previousElementSibling && hueco.previousElementSibling.id]; })(),
      sonido: !!caja.querySelector('.hoy-cab .sonidos'),
      mision: window.MITOPIA_V236.misiones().filter((una) => !una.hecha)[0] || null,
      nombre: window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).pets[0].name,
    };
  });
  const barra = await laBarra(pagina);
  revisa(hoy.seVe && hoy.titulo.includes(hoy.nombre), `con cuenta, la portada abre con tu Mitpet y cómo está: ${JSON.stringify(hoy.titulo)}`);
  revisa(hoy.retrato && hoy.retrato.listo && hoy.retrato.pintado && hoy.retrato.lado >= 110, `su retrato va en grande y pintado: ${JSON.stringify(hoy.retrato)}`);
  revisa(iguales(hoy.tarjetas.map((tarjeta) => tarjeta.que), ['volvio', 'espera', 'sigue']), `con tres tarjetas: lo que volvió, lo que te espera y dónde te quedaste: ${JSON.stringify(hoy.tarjetas.map((tarjeta) => tarjeta.que))}`);
  revisa(hoy.tarjetas.every((tarjeta) => /\.html/.test(tarjeta.va) && tarjeta.rotulo && tarjeta.titulo && tarjeta.detalle && tarjeta.alto >= DEDO), `cada tarjeta dice algo y lleva a su página: ${JSON.stringify(hoy.tarjetas)}`);
  revisa(barra && hoy.abajoDeLasTarjetas <= barra.arriba, `en celular el Mitpet y las tres tarjetas caben en la primera pantalla: tarjetas hasta ${hoy.abajoDeLasTarjetas}, barra en ${barra && barra.arriba}`);
  revisa(!!hoy.arribaDelHeraldo, 'el Heraldo queda un escalón abajo de «Hoy en Mitopía»');
  revisa(hoy.destacados && hoy.destacados[0] === true && hoy.destacados[1] === 'hoy', `el hueco de los destacados del Centro de mando va debajo y escondido mientras nadie lo llene: ${JSON.stringify(hoy.destacados)}`);
  revisa(hoy.sonido, 'los botones de sonido de la portada van en el encabezado de «Hoy», sin renglón propio');
  if (hoy.mision) {
    const espera = hoy.tarjetas[1];
    revisa(espera.titulo === hoy.mision.texto && espera.va === hoy.mision.pagina, `«lo que te espera» es la misión que sigue: ${JSON.stringify(espera)} / ${JSON.stringify(hoy.mision)}`);
  }
  revisa(!(await pagina.$('.hoy-avisos')), 'donde el aparato no puede avisar, la portada no ofrece avisos');
  revisa(await sinDesbordar(pagina), 'la portada no se desborda en celular');
  await captura(pagina, 'portada-celular');

  // la partida mueve las tarjetas: una expedición en camino, ventas en la caja y una Aventura a medias
  await cambiaLaPartida(pagina, 'c.pets[1].exp={tie:"aurora",fin:Date.now()+dato*2,ini:Date.now()};c.tienda=c.tienda||{stock:{},caja:0,ventas:[],ultima:Date.now(),creada:Date.now(),nombre:"Tienda de prueba",saludo:"Pásale",desc:"",lista:"",diseno:"clasica",tendero:0};c.tienda.caja=12500;c.clasico.aventuras={aurora:[3,2]};c.clasico.hoy={aventura:"aurora"};', UNA_HORA);
  await va(pagina, 'index.html');
  const movidas = await pagina.evaluate(() => [...document.querySelectorAll('#hoy .hoy-tarjeta')].map((tarjeta) => [tarjeta.getAttribute('href'), tarjeta.querySelector('b').textContent, tarjeta.querySelector('small').textContent]));
  revisa(movidas[0][0] === 'tienda-caja.html' && /12,500 Mitopuntos/.test(movidas[0][2]), `las ventas de tu tienda salen en «lo que volvió»: ${JSON.stringify(movidas[0])}`);
  revisa(movidas[2][0] === 'aventura-aurora.html' && /Sigue el nivel 3 · llevas 5 de 30/.test(movidas[2][2]), `«dónde te quedaste» es la Aventura que dejaste a medias: ${JSON.stringify(movidas[2])}`);
  await cambiaLaPartida(pagina, 'c.tienda.caja=0;');
  await va(pagina, 'index.html');
  const enCamino = await pagina.evaluate(() => { const tarjeta = document.querySelector('#hoy .hoy-tarjeta'); return [tarjeta.getAttribute('href'), tarjeta.querySelector('em').textContent, tarjeta.querySelector('small').textContent]; });
  revisa(enCamino[0] === 'expediciones.html' && enCamino[1] === 'En camino' && /Vuelve de Aldea Aurora en (2 h|1 h \d+ min)/.test(enCamino[2]), `sin nada en las manos, dice quién viene en camino y cuánto falta: ${JSON.stringify(enCamino)}`);
  await pagina.tap('#hoy .hoy-tarjeta[data-que="sigue"]');
  await pagina.waitForURL(/aventura-aurora\.html/);
  revisa(true, 'la tarjeta lleva a su página');

  // Ajustes, donde el aparato no puede avisar
  await va(pagina, 'ajustes.html');
  const recuadro = await pagina.evaluate(() => { const suyo = document.querySelector('fieldset#avisos-de-hoy'); return suyo && { dice: suyo.textContent, boton: !!suyo.querySelector('button'), instalar: !!suyo.querySelector('a[href="instalar.html"]') }; });
  revisa(recuadro && !recuadro.boton && recuadro.instalar && /solo funciona en la app instalada en un celular Android/.test(recuadro.dice), `Ajustes dice la verdad: los avisos solo existen en la app instalada en Android: ${JSON.stringify(recuadro)}`);
  revisa(errores.length === 0, 'portada con cuenta sin errores: ' + errores.join(' | '));
  await cierra();

  // de visita: la portada de siempre
  const deVisita = await abrePagina(navegador, 'index.html', CELULAR);
  await va(deVisita.pagina, 'index.html');
  revisa(!(await seVe(deVisita.pagina, '#hoy')) && !(await seVe(deVisita.pagina, '#destacados-hoy')), 'de visita no sale «Hoy en Mitopía»: la portada es la de siempre');
  revisa(deVisita.errores.length === 0, 'portada de visita sin errores: ' + deVisita.errores.join(' | '));
  await captura(deVisita.pagina, 'portada-visita');
  await deVisita.cierra();

  // cuenta sin Mitpet: la portada invita al Refugio
  const sinMitpet = await abreConCuenta(navegador, CELULAR, RECIEN_LLEGADA + 'c.pets=[];c.active=0;', { ini: 1, p: 0 });
  await va(sinMitpet.pagina, 'index.html');
  const invitacion = await sinMitpet.pagina.evaluate(() => { const caja = document.querySelector('#hoy'); return { seVe: !caja.hidden, titulo: caja.querySelector('#hoy-titulo').textContent, va: caja.querySelector('.hoy-dice a').getAttribute('href'), tarjetas: caja.querySelectorAll('.hoy-tarjeta').length }; });
  revisa(iguales(invitacion, { seVe: true, titulo: 'Tu Mitpet te espera en el Refugio', va: 'adoptar.html', tarjetas: 0 }), `sin Mitpet todavía, la portada invita al Refugio: ${JSON.stringify(invitacion)}`);
  revisa(sinMitpet.errores.length === 0, 'portada sin Mitpet sin errores: ' + sinMitpet.errores.join(' | '));
  await captura(sinMitpet.pagina, 'portada-sin-mitpet');
  await sinMitpet.cierra();

  // computadora
  const ancha = await abreConCuenta(navegador, COMPUTADORA, DE_VETERANO);
  await va(ancha.pagina, 'index.html');
  const enAncha = await ancha.pagina.evaluate(() => { const tarjetas = [...document.querySelectorAll('#hoy .hoy-tarjeta')].map((tarjeta) => tarjeta.getBoundingClientRect()); return { cuantas: tarjetas.length, enFila: tarjetas.every((caja) => Math.abs(caja.top - tarjetas[0].top) < 2), dentro: tarjetas.every((caja) => caja.right <= innerWidth) }; });
  revisa(enAncha.cuantas === 3 && enAncha.enFila && enAncha.dentro, `en computadora las tres tarjetas van en una fila: ${JSON.stringify(enAncha)}`);
  revisa(ancha.errores.length === 0, 'portada en computadora sin errores: ' + ancha.errores.join(' | '));
  await captura(ancha.pagina, 'portada-computadora');
  await ancha.cierra();

  // un aparato que sí puede avisar: la invitación, encender, lo pendiente y apagar
  const conAvisos = await abreConCuenta(navegador, CELULAR, DE_VETERANO + 'c.pets[1].exp={tie:"aurora",fin:Date.now()+dato*2,ini:Date.now()};c.clasico.jardin=[{t:Date.now()},null];', UNA_HORA, { antes: aparatoQueAvisa });
  await va(conAvisos.pagina, 'index.html');
  const invita = await conAvisos.pagina.evaluate(() => { const renglon = document.querySelector('#hoy .hoy-avisos'); return renglon && [...renglon.querySelectorAll('button')].map((boton) => boton.textContent); });
  revisa(iguales(invita, ['Sí, avísame', 'Ahora no']), `donde el aparato sí puede, la portada pregunta una vez si quieres avisos: ${JSON.stringify(invita)}`);
  revisa((await loPendiente(conAvisos.pagina)) === null, 'antes de decir que sí no queda nada escrito para avisar');
  await conAvisos.pagina.tap('#hoy .hoy-avisos [data-avisos="si"]');
  await conAvisos.pagina.waitForFunction(() => /^Listo: te aviso/.test(document.querySelector('#hoy .hoy-avisos').textContent), null, { timeout: 5000 }).catch(() => { /* lo dice la revisión que sigue */ });
  const encendido = await conAvisos.pagina.evaluate(() => ({ dice: document.querySelector('#hoy .hoy-avisos').textContent, elegido: JSON.parse(localStorage.getItem('mitopia_pref') || '{}').avisosDeHoy, pedidos: JSON.parse(sessionStorage.getItem('__avisos')) }));
  const pendientes = await loPendiente(conAvisos.pagina);
  revisa(encendido.elegido === true && /^Listo: te aviso/.test(encendido.dice), `al decir que sí quedan encendidos y lo dice: ${JSON.stringify(encendido)}`);
  revisa(iguales(encendido.pedidos.registros, [['avisos-de-hoy', 3 * UNA_HORA]]) && encendido.pedidos.permiso === 'granted', `pide permiso y la revisión periódica, cada tres horas como mínimo: ${JSON.stringify(encendido.pedidos)}`);
  revisa(pendientes && iguales(pendientes.map((uno) => uno.pagina), ['expediciones.html', 'jardin.html']) && pendientes.every((uno) => uno.cuando > Date.now() && uno.titulo && uno.texto),
    `y deja escrito lo pendiente (la expedición y la planta), lo más próximo primero: ${JSON.stringify(pendientes)}`);
  await va(conAvisos.pagina, 'index.html');
  revisa(!(await conAvisos.pagina.$('.hoy-avisos')), 'ya elegido, la portada no vuelve a preguntar');
  await va(conAvisos.pagina, 'ajustes.html');
  const ajustes = () => conAvisos.pagina.evaluate(() => { const suyo = document.querySelector('fieldset#avisos-de-hoy'); return [suyo.querySelector('b').textContent, suyo.querySelector('button').textContent]; });
  revisa(iguales(await ajustes(), ['encendidos', 'Apagar avisos']), `Ajustes dice que están encendidos y deja apagarlos: ${JSON.stringify(await ajustes())}`);
  await conAvisos.pagina.tap('#avisos-de-hoy button');
  await conAvisos.pagina.waitForFunction(() => document.querySelector('#avisos-de-hoy b').textContent === 'apagados', null, { timeout: 5000 }).catch(() => { /* lo dice la revisión que sigue */ });
  const apagado = await conAvisos.pagina.evaluate(() => ({ elegido: JSON.parse(localStorage.getItem('mitopia_pref') || '{}').avisosDeHoy, quitados: JSON.parse(sessionStorage.getItem('__avisos')).quitados }));
  revisa(iguales(await ajustes(), ['apagados', 'Encender avisos']) && apagado.elegido === false && iguales(apagado.quitados, ['avisos-de-hoy']) && (await loPendiente(conAvisos.pagina)) === null,
    `al apagarlos se quita la revisión y se borra lo pendiente: ${JSON.stringify(apagado)}`);
  await va(conAvisos.pagina, 'index.html');
  revisa(!(await conAvisos.pagina.$('.hoy-avisos')), 'quien dijo que no, no vuelve a ver la pregunta en la portada');
  revisa(conAvisos.errores.length === 0, 'avisos sin errores: ' + conAvisos.errores.join(' | '));
  await conAvisos.cierra();
}

// ------------------------------------------------------------ 4. la mudanza de tu Mitpet

const laMudanza = async (pagina) => {
  // el retrato se pinta un instante después que la tarjeta (su lugar ya está apartado): se le espera antes de mirar
  await pagina.waitForSelector('aside.mudanza .mud-mitpet img[data-listo2]', { timeout: 4000 }).catch(() => { /* sin Mitpet o sin tarjeta: lo dice quien revisa */ });
  return pagina.evaluate(LEE_LA_MUDANZA);
};
const LEE_LA_MUDANZA = () => {
  const tarjeta = document.querySelector('aside.mudanza');
  if (!tarjeta) return null;
  const retrato = tarjeta.querySelector('.mud-mitpet img[data-criatura]'), globo = document.querySelector('#rincon-avisos .ra-globo'), caja = tarjeta.getBoundingClientRect();
  return {
    clase: tarjeta.className.replace('mudanza ', ''),
    encabezado: tarjeta.querySelector('.mud-cab').textContent,
    titulo: tarjeta.querySelector('h3').textContent,
    dice: [...tarjeta.querySelectorAll('.mud-dice')].map((uno) => uno.textContent),
    botones: [...tarjeta.querySelectorAll('a.btn')].map((boton) => [boton.getAttribute('href'), boton.textContent.trim()]),
    retrato: !!retrato && retrato.hasAttribute('data-listo2'),
    hechos: tarjeta.querySelectorAll('.mud-pasos .hecho').length,
    arriba: Math.round(caja.top + scrollY), alto: Math.round(caja.height),
    dentro: caja.left >= 0 && caja.right <= innerWidth,
    globoTapa: !!globo && globo.getClientRects().length > 0,
    conMudanza: document.body.classList.contains('con-mudanza'),
  };
};

const laGuia = (pagina) => leeLaPartida(pagina, 'return {guia:c.clasico.m236.guia,monedas:c.coins,cuarto:c.clasico.cuarto,mochila:c.owned.indexOf("e24_hoja_menta")>=0}');

/** portal.js como si el sitio todavía no les diera uso a los accesorios: sin la señal que la mudanza consulta. */
function sinLosTesoros(portal) {
  const SENAL = 'return !!window.MITOPIA_TESOROS;';
  if (!portal.includes(SENAL)) throw new Error('portal.js ya no consulta la señal de los tesoros como la prueba espera');
  return portal.replace(SENAL, 'return false;');
}

async function revisaLaMudanza(navegador) {
  // paso 2 pendiente: darle de comer
  const { pagina, errores, cierra } = await abreConCuenta(navegador, CELULAR, RECIEN_LLEGADA, { ini: 1, p: 1 });
  await va(pagina, 'mochila.html', { conAvisos: true });
  const escena = await laMudanza(pagina), nombre = await leeLaPartida(pagina, 'return c.pets[c.active|0].name');
  revisa(escena && escena.clase === 'mud-escena' && escena.encabezado === `La mudanza de ${nombre} · paso 2 de 6`, `en el lugar del paso sale la escena de la mudanza: ${JSON.stringify(escena)}`);
  revisa(escena && escena.retrato && escena.dice.length === 1 && escena.hechos === 1, `con el Mitpet, lo que pide y los pasos cumplidos: ${JSON.stringify(escena)}`);
  revisa(escena && escena.conMudanza && !escena.globoTapa && escena.dentro, `y el globo del compañero ya no tapa el texto de la guía: ${JSON.stringify(escena)}`);
  const empieza = await mide(pagina, '.mudanza ~ *');
  revisa(escena && escena.arriba + escena.alto <= 560, `en celular la escena deja ver la página en la primera pantalla (antes el contenido empezaba en 817): termina en ${escena && escena.arriba + escena.alto}`);
  revisa(!!empieza, 'la página sigue debajo de la escena');
  revisa(!(await pagina.$('.sabio236')) && !(await pagina.$('#recorrido')), 'ya no salen la tarjeta de Don Sabio ni el recorrido de bienvenida');
  await captura(pagina, 'mudanza-escena');

  await va(pagina, 'criatura.html', { conAvisos: true });
  const tira = await laMudanza(pagina);
  revisa(tira && tira.clase === 'mud-tira' && iguales(tira.botones.map((boton) => boton[0]), ['mochila.html']) && tira.alto <= 84, `en otra página la mudanza es un renglón que lleva a su lugar: ${JSON.stringify(tira)}`);
  await captura(pagina, 'mudanza-tira');

  await va(pagina, 'index.html', { conAvisos: true });
  const enPortada = await pagina.evaluate(() => { const tarjeta = document.querySelector('#hoy .hoy-tarjeta[data-que="sigue"]'); return { clase: tarjeta.className, va: tarjeta.getAttribute('href'), rotulo: tarjeta.querySelector('em').textContent, suelta: !!document.querySelector('aside.mudanza') }; });
  revisa(enPortada.clase.includes('de-mudanza') && enPortada.va === 'mochila.html' && enPortada.rotulo === 'La mudanza · paso 2 de 6' && !enPortada.suelta, `en la portada el paso es la tercera tarjeta de «Hoy»: ${JSON.stringify(enPortada)}`);
  await captura(pagina, 'mudanza-portada');

  // guardarla para después y retomarla desde Misiones del día
  await va(pagina, 'mochila.html', { conAvisos: true });
  await pagina.tap('.mudanza .mud-guarda');
  revisa(!(await pagina.$('aside.mudanza')) && (await laGuia(pagina)).guia.oculta === 1, 'la × la guarda para después');
  await va(pagina, 'criatura.html', { conAvisos: true });
  revisa(!(await pagina.$('aside.mudanza')), 'guardada, no vuelve a salir en las páginas');
  await va(pagina, 'misiones.html', { conAvisos: true });
  const recuadro = await pagina.evaluate(() => { const boton = document.querySelector('#guia236'); return boton && [boton.textContent.trim(), boton.closest('.caja').querySelector('h2').textContent.trim()]; });
  revisa(recuadro && recuadro[0] === 'Seguir con la mudanza' && /La mudanza de tu Mitpet$/.test(recuadro[1]), `Misiones del día la ofrece otra vez: ${JSON.stringify(recuadro)}`);
  await Promise.all([pagina.waitForNavigation(), pagina.tap('#guia236')]);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  revisa(!!(await laMudanza(pagina)) && !(await laGuia(pagina)).guia.oculta, 'y al pedirla regresa');

  // el paso recién cumplido: festejo, premio y lo que sigue
  const antes = await laGuia(pagina);
  await cambiaLaPartida(pagina, 'c.stats.comidas=1;');
  await va(pagina, 'mochila.html', { conAvisos: true });
  const festejo = await laMudanza(pagina), despues = await laGuia(pagina);
  revisa(festejo && festejo.clase === 'mud-escena mud-festejo' && /paso 2 de 6 cumplido$/.test(festejo.encabezado) && festejo.hechos === 2, `al cumplir el paso, el Mitpet lo festeja: ${JSON.stringify(festejo)}`);
  revisa(festejo && iguales(festejo.botones.map((boton) => boton[0]), ['mapa.html']), `y dice a dónde sigue: ${JSON.stringify(festejo && festejo.botones)}`);
  revisa(despues.guia.p === 2 && despues.monedas - antes.monedas === PREMIO_DE_UN_PASO, `el paso da sus ${PREMIO_DE_UN_PASO} Mitopuntos de siempre: de ${antes.monedas} a ${despues.monedas}, paso ${despues.guia.p}`);
  await pagina.waitForSelector('.aviso236:has-text("La mudanza: paso 2 de 6")', { timeout: 20000 }).catch(() => { /* lo dice la revisión que sigue */ });
  const tarjetita = await pagina.evaluate(() => { const aviso = document.querySelector('.avisos236'); return aviso ? aviso.textContent : ''; });
  revisa(/La mudanza: paso 2 de 6/.test(tarjetita), `la tarjetita de premio habla de la mudanza: ${JSON.stringify(tarjetita.slice(0, 160))}`);
  await captura(pagina, 'mudanza-festejo');
  await va(pagina, 'mochila.html', { conAvisos: true });
  const yaVisto = await laMudanza(pagina);
  revisa(yaVisto && yaVisto.clase === 'mud-tira' && /paso 3 de 6$/.test(yaVisto.encabezado), `el festejo sale una vez; después sigue el paso 3: ${JSON.stringify(yaVisto)}`);
  revisa(errores.length === 0, 'mudanza sin errores: ' + errores.join(' | '));
  await cierra();

  // un botón que recarga la página cuando la tarjeta de arriba cambia de alto (del festejo a la tira): sigue en su lugar
  const conNoticias = await abreConCuenta(navegador, CELULAR, RECIEN_LLEGADA + 'c.stats.comidas=1;c.clasico.mirado={festejo:1};', { ini: 1, p: 2 });
  await va(conNoticias.pagina, 'noticias.html');
  const meGusta = conNoticias.pagina.locator('.meg[data-post]').nth(1), arribaDe = async () => Math.round((await meGusta.boundingBox()).y);
  revisa((await laMudanza(conNoticias.pagina)).clase === 'mud-escena mud-festejo', 'en el Heraldo el Mitpet festeja el paso recién cumplido');
  await meGusta.evaluate((boton) => boton.scrollIntoView({ block: 'center' }));
  const antesDelToque = [await arribaDe(), await meGusta.innerText()];
  await Promise.all([conNoticias.pagina.waitForNavigation({ waitUntil: 'load' }), meGusta.tap()]);
  await conNoticias.pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  await conNoticias.pagina.waitForTimeout(400);
  const despuesDelToque = [await arribaDe(), await meGusta.innerText()];
  revisa((await laMudanza(conNoticias.pagina)).clase === 'mud-tira' && antesDelToque[1] !== despuesDelToque[1], `al dar «me gusta» el festejo ya es una tira y la cuenta cambió: ${JSON.stringify([antesDelToque, despuesDelToque])}`);
  revisa(Math.abs(despuesDelToque[0] - antesDelToque[0]) <= 8, `y el botón que tocaste sigue donde estaba: de ${antesDelToque[0]} a ${despuesDelToque[0]}`);
  revisa(conNoticias.errores.length === 0, 'mudanza en el Heraldo sin errores: ' + conNoticias.errores.join(' | '));
  await conNoticias.cierra();

  // el final: con el sitio como está (los accesorios ya tienen uso) el regalo es una mochila para la maleta de
  // expedición; servido sin esa parte, un mueble
  for (const [conTesoros, regalo, destino] of [[true, 'mochila', 'expediciones.html'], [false, 'mueble', 'cuarto.html']]) {
    const alFinal = await abreConCuenta(navegador, CELULAR, RECIEN_LLEGADA + 'c.stats.comidas=1;c.stats.games=1;c.clasico.visTie={isla:1};c.clasico.m236.ruedasTot=1;c.clasico.m236.misTot=1;c.owned=c.owned.filter(function(o){return o!=="e24_hoja_menta"});',
      { ini: 1, p: 5 }, { retoca: conTesoros ? {} : { 'portal.js': sinLosTesoros } });
    const alEmpezar = await laGuia(alFinal.pagina);
    await va(alFinal.pagina, 'misiones.html', { conAvisos: true });
    const final = await laMudanza(alFinal.pagina), alTerminar = await laGuia(alFinal.pagina), como = conTesoros ? 'con los tesoros en el sitio' : 'sin los tesoros';
    revisa(final && final.clase === 'mud-escena mud-final' && /terminada$/.test(final.encabezado) && /ya vive en Mitopía/.test(final.titulo), `${como}: al cumplir el sexto paso sale el final de la mudanza: ${JSON.stringify(final)}`);
    revisa(alTerminar.guia.fin === 1 && alTerminar.guia.mud === 1 && alTerminar.guia.regalo === regalo, `${como}: queda anotada y el regalo es ${regalo}: ${JSON.stringify(alTerminar.guia)}`);
    revisa(conTesoros ? alTerminar.mochila && !(MUEBLE_DE_REGALO in alTerminar.cuarto) : alTerminar.cuarto[MUEBLE_DE_REGALO] === 0 && !alTerminar.mochila,
      `${como}: llega ${conTesoros ? 'la mochila ' + MOCHILA_DE_REGALO + ' y ningún mueble' : 'el mueble ' + MUEBLE_DE_REGALO + ' guardado y ninguna mochila'}: ${JSON.stringify([alTerminar.cuarto, alTerminar.mochila])}`);
    revisa(alTerminar.monedas - alEmpezar.monedas === PREMIO_DE_UN_PASO + PREMIO_DEL_FINAL, `${como}: el final da los Mitopuntos de siempre (${PREMIO_DE_UN_PASO} + ${PREMIO_DEL_FINAL}): ${alTerminar.monedas - alEmpezar.monedas}`);
    revisa(final && iguales(final.botones.map((boton) => boton[0]), [destino, 'foto.html']), `${como}: invita a usar el regalo y a tomar la primera foto: ${JSON.stringify(final && final.botones)}`);
    await captura(alFinal.pagina, 'mudanza-final-' + regalo);
    await va(alFinal.pagina, 'foto.html', { conAvisos: true });
    const enLaFoto = await laMudanza(alFinal.pagina);
    revisa(enLaFoto && enLaFoto.clase === 'mud-escena mud-final' && !enLaFoto.botones.some((boton) => boton[0] === 'foto.html'), `${como}: en el Modo foto el final sigue ahí y dice cómo tomarla: ${JSON.stringify(enLaFoto)}`);
    await alFinal.pagina.tap('.mudanza .mud-cierra');
    await va(alFinal.pagina, 'criatura.html', { conAvisos: true });
    revisa(!(await alFinal.pagina.$('aside.mudanza')) && (await laGuia(alFinal.pagina)).guia.cierre === 1, `${como}: «Listo» la despide para siempre`);
    revisa(alFinal.errores.length === 0, `final de la mudanza ${como} sin errores: ` + alFinal.errores.join(' | '));
    await alFinal.cierra();
  }

  // sin Mitpet todavía (paso 1), de veterano, de visita y en computadora
  const sinMitpet = await abreConCuenta(navegador, CELULAR, RECIEN_LLEGADA + 'c.pets=[];c.active=0;', { ini: 1, p: 0 });
  await va(sinMitpet.pagina, 'adoptar.html', { conAvisos: true });
  const primerPaso = await laMudanza(sinMitpet.pagina);
  revisa(primerPaso && primerPaso.clase === 'mud-escena' && /paso 1 de 6$/.test(primerPaso.encabezado) && primerPaso.dice.length === 0 && !primerPaso.retrato, `antes de adoptar, el primer paso sale en el Refugio sin Mitpet que pida nada: ${JSON.stringify(primerPaso)}`);
  revisa(sinMitpet.errores.length === 0, 'mudanza sin Mitpet sin errores: ' + sinMitpet.errores.join(' | '));
  await captura(sinMitpet.pagina, 'mudanza-refugio');
  await sinMitpet.cierra();

  const veterano = await abreConCuenta(navegador, CELULAR, DE_VETERANO);
  await va(veterano.pagina, 'mochila.html');
  revisa(!(await veterano.pagina.$('aside.mudanza')) && !(await veterano.pagina.evaluate(() => document.body.classList.contains('con-mudanza'))), 'quien ya terminó la primera hora no ve la mudanza');
  await veterano.cierra();

  const deVisita = await abrePagina(navegador, 'mochila.html', CELULAR);
  await va(deVisita.pagina, 'juegos.html');
  revisa(!(await deVisita.pagina.$('aside.mudanza')), 'de visita no hay mudanza');
  await deVisita.cierra();

  const ancha = await abreConCuenta(navegador, COMPUTADORA, RECIEN_LLEGADA, { ini: 1, p: 1 });
  await va(ancha.pagina, 'mochila.html', { conAvisos: true });
  const enAncha = await laMudanza(ancha.pagina);
  revisa(enAncha && enAncha.clase === 'mud-escena' && enAncha.dentro && enAncha.retrato, `en computadora la escena sale igual, dentro de la página: ${JSON.stringify(enAncha)}`);
  await captura(ancha.pagina, 'mudanza-computadora');
  await va(ancha.pagina, 'criatura.html', { conAvisos: true });
  const tiraAncha = await ancha.pagina.evaluate(() => { const tarjeta = document.querySelector('aside.mudanza').getBoundingClientRect(), liston = document.querySelector('#tira').getBoundingClientRect(); return { tarjeta: Math.round(tarjeta.top), liston: Math.round(liston.bottom) }; });
  revisa(tiraAncha.tarjeta >= tiraAncha.liston, `y la tira de la mudanza no se encima con el listón: ${JSON.stringify(tiraAncha)}`);
  revisa(ancha.errores.length === 0, 'mudanza en computadora sin errores: ' + ancha.errores.join(' | '));
  await ancha.cierra();
}

// ------------------------------------------------------------ 5. páginas que abren al instante

/** Para pasar en `antes`: anota cómo estaba el marco en cuanto la página terminó de leerse, antes de que el portal pinte. */
function anotaComoLlega() {
  document.addEventListener('DOMContentLoaded', () => {
    const jugador = document.querySelector('#jugador'), barra = document.querySelector('#abajo'), retrato = jugador && jugador.querySelector('img[data-criatura]');
    window.__alLlegar = {
      cargando: document.documentElement.classList.contains('cargando245'),
      jugador: !!jugador && jugador.hasAttribute('data-marco-puesto') && jugador.textContent.trim().length > 0,
      seVe: !!jugador && getComputedStyle(jugador).visibility === 'visible',
      retrato: !!retrato && /^data:image\//.test(retrato.src) && retrato.hasAttribute('data-listo2'),
      barra: !!barra && barra.hasAttribute('data-adelantada'),
      encendidas: barra ? [...barra.querySelectorAll('[aria-current="page"]')].map((pestana) => pestana.textContent.trim()) : [],
      puestas: [...document.querySelectorAll('[data-marco-puesto]')].map((parte) => parte.id || parte.className),
    };
  });
  addEventListener('pagehide', () => {
    const hundido = document.querySelector('a.yendo');
    sessionStorage.setItem('__yendo', hundido ? hundido.getAttribute('href') : '');
  });
}

const marcoGuardado = (pagina) => pagina.waitForFunction(() => {
  try { const marco = JSON.parse(sessionStorage.getItem('mitopia_marco') || 'null'); return !!marco && !!marco.partes['#jugador'] && Object.keys(marco.retratos || {}).length > 0; } catch (error) { return false; }
}, null, { timeout: 15000 }).then(() => true, () => false);

/** Lo que cae, sube o cruza el mapa (copos, burbujas, nubes) avanza sin cambiar de `top`, `bottom` ni `left`: así el
    navegador no vuelve a acomodar la página en cada cuadro. Devuelve lo que no avanza y lo que sí la acomoda. */
const revisaLoQueFlota = (pagina) => pagina.evaluate(async () => {
  const deLaDecoracion = [...document.querySelectorAll('.vida238 :is(.p238,.nube238)')];
  const toma = () => deLaDecoracion.map((pieza) => {
    const estilo = getComputedStyle(pieza), caja = pieza.getBoundingClientRect();
    return { puesto: [estilo.top, estilo.bottom, estilo.left].join(' '), x: caja.x, y: caja.y };
  });
  const antes = toma();
  await new Promise((listo) => setTimeout(listo, 400));
  const despues = toma();
  return {
    piezas: deLaDecoracion.length,
    quietas: antes.filter((pieza, i) => pieza.x === despues[i].x && pieza.y === despues[i].y).length,
    acomodan: deLaDecoracion.filter((pieza, i) => antes[i].puesto !== despues[i].puesto).map((pieza) => pieza.className),
  };
});

async function revisaElInstante(navegador) {
  const retoca = {};
  const { pagina, errores, cierra } = await abreConCuenta(navegador, CELULAR, DE_VETERANO, null, { antes: anotaComoLlega, retoca });
  const pedidas = [];
  pagina.on('request', (peticion) => pedidas.push(peticion.url().slice(ORIGEN.length + 1)));
  const pedidasDesde = (desde, que) => pedidas.slice(desde).filter((ruta) => que.test(ruta));

  await va(pagina, 'criatura.html');
  revisa(await marcoGuardado(pagina), 'con la página quieta, el marco (barra del jugador, retratos, barra de abajo) queda guardado para la siguiente');
  const guardado = await pagina.evaluate(() => { const marco = JSON.parse(sessionStorage.getItem('mitopia_marco')); return { de: marco.de === localStorage.getItem('mitopia_sesion'), partes: Object.keys(marco.partes), barra: !!marco.barra && marco.barra.noVa, pesa: sessionStorage.getItem('mitopia_marco').length }; });
  revisa(guardado.de && guardado.partes.includes('#jugador') && iguales(guardado.barra, { direccion: 'juego-', tipo: 'entrar' }), `el marco guardado dice de quién es y dónde no va la barra: ${JSON.stringify(guardado)}`);
  revisa(guardado.pesa < 400e3, `y pesa poco (${Math.round(guardado.pesa / 1024)} KB)`);

  // el dedo toca el enlace: la página siguiente se pide antes de soltarlo
  let desde = pedidas.length;
  await pagina.locator('.ir-a a[href="mochila.html"]').dispatchEvent('touchstart');
  await pagina.waitForTimeout(700);
  revisa(pedidasDesde(desde, /^mochila\.html$/).length === 1, `al tocar un enlace, su página se pide de una vez: ${JSON.stringify(pedidasDesde(desde, /\.html/))}`);
  revisa(/criatura\.html$/.test(pagina.url()), 'y sin soltar el dedo todavía no se cambia de página');
  await pagina.locator('.ir-a a[href="mochila.html"]').dispatchEvent('touchstart');
  await pagina.waitForTimeout(300);
  revisa(pedidasDesde(desde, /^mochila\.html$/).length === 1, 'tocarlo otra vez no la vuelve a pedir');
  desde = pedidas.length;
  await pagina.locator('#abajo a[href="mapa.html"]').dispatchEvent('touchstart');
  await pagina.waitForTimeout(1200);
  revisa(pedidasDesde(desde, /^mapa\.html$/).length === 1 && pedidasDesde(desde, /^img\/.*\.(webp|jpg|png)$/).length >= 1,
    `con la página se adelantan sus primeras ilustraciones: ${JSON.stringify(pedidasDesde(desde, /./))}`);

  // una acción nunca se adelanta: ejecutaría algo que nadie pidió
  desde = pedidas.length;
  const accion = pagina.locator('#contenido a[href*="accion="]').first();
  if (await accion.count()) {
    await accion.dispatchEvent('touchstart');
    await pagina.waitForTimeout(500);
    revisa(pedidasDesde(desde, /\.html/).length === 0, `un enlace que ejecuta una acción no se adelanta: ${JSON.stringify(pedidasDesde(desde, /\.html/))}`);
  } else {
    fallas.push('el perfil ya no tiene enlaces de acción con los que probar que no se adelantan');
  }

  // el toque completo: el enlace queda hundido y la página nueva llega con el marco ya puesto
  await Promise.all([pagina.waitForNavigation({ waitUntil: 'domcontentloaded' }), pagina.tap('.ir-a a[href="mochila.html"]')]);
  const alLlegar = await pagina.evaluate(() => window.__alLlegar), hundido = await pagina.evaluate(() => sessionStorage.getItem('__yendo'));
  revisa(hundido === 'mochila.html', `el enlace tocado queda hundido mientras llega su página: ${JSON.stringify(hundido)}`);
  revisa(alLlegar.jugador && alLlegar.seVe, `en la página nueva la barra del jugador ya está puesta y a la vista antes de que el portal pinte: ${JSON.stringify(alLlegar)}`);
  revisa(alLlegar.retrato, 'con el retrato del Mitpet pintado desde el primer cuadro (no parpadea)');
  revisa(alLlegar.barra && iguales(alLlegar.encendidas, ['Mochila']), `y la barra de abajo ya enciende la pestaña de la página nueva: ${JSON.stringify(alLlegar.encendidas)}`);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  await apartaLosAvisos(pagina);
  const yaPintada = await pagina.evaluate(() => {
    const retrato = document.querySelector('#jugador img[data-criatura]'), barra = document.querySelector('#abajo');
    return { retrato: !!retrato && retrato.hasAttribute('data-listo2') && /^(blob|data):/.test(retrato.src), barras: document.querySelectorAll('#abajo').length, adelantada: barra.hasAttribute('data-adelantada'), menu: !!document.querySelector('#abre-menu[aria-haspopup]'), encendidas: [...barra.querySelectorAll('[aria-current="page"]')].map((pestana) => pestana.textContent.trim()) };
  });
  revisa(iguales(yaPintada, { retrato: true, barras: 1, adelantada: false, menu: true, encendidas: ['Mochila'] }), `ya pintada por el portal: una sola barra, la suya, con su menú y su retrato: ${JSON.stringify(yaPintada)}`);
  await pagina.tap('#abre-menu');
  revisa(!!(await pagina.$('#menu-total')), 'y el botón «Menú» de la barra aprovechada sí abre la hoja');
  await pagina.keyboard.press('Escape');

  // lo que cambia en la partida llega a la página siguiente: el marco guardado nunca muestra Mitopuntos viejos
  await pagina.waitForTimeout(400);
  const monedas = await cambiaLaPartida(pagina, 'c.coins+=4321;return c.coins;');
  await va(pagina, 'criatura.html');
  const enLaBarra = await pagina.evaluate(() => document.querySelector('#jugador').textContent.replace(/[^\d]/g, ' '));
  revisa(enLaBarra.replace(/ /g, '').includes(String(monedas)), `la barra del jugador muestra los Mitopuntos de ahora (${monedas}), no los guardados: ${JSON.stringify(enLaBarra.trim().slice(0, 80))}`);

  // guardar las preferencias pasa por una página que sale sin leer la partida: va sin marco, que la necesita
  await va(pagina, 'ajustes.html');
  await marcoGuardado(pagina);
  const guardarPreferencias = pagina.locator('form:has([name="accion"][value="pref"]) button[type=submit], form:has([name="accion"][value="pref"]) button:not([type])').first();
  await Promise.all([pagina.waitForURL(/aviso=Preferencias/), guardarPreferencias.click()]);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  revisa(errores.length === 0, 'guardar las preferencias no deja errores: ' + errores.join(' | '));
  errores.length = 0;

  // la nieve, las burbujas y las nubes de los mapas, que ahora salen en la primera pantalla
  for (const ruta of ['ciudad-aurora.html', 'ciudad-coralina.html']) {
    await va(pagina, ruta);
    const flota = await revisaLoQueFlota(pagina);
    revisa(flota.piezas > 0 && flota.quietas === 0 && flota.acomodan.length === 0, `en ${ruta} la decoración se mueve sin volver a acomodar la página: ${JSON.stringify(flota)}`);
  }

  // sin el portal, lo único que puede poner el marco es el arranque: así se ve que es él quien lo adelanta
  revisa(await marcoGuardado(pagina), 'el marco se vuelve a guardar en cada página');
  retoca['portal.js'] = () => '';
  await pagina.goto(ORIGEN + '/isla.html', { waitUntil: 'load' });
  const sinPortal = await pagina.evaluate(() => ({ llegar: window.__alLlegar, jugador: document.querySelector('#jugador').textContent.trim().length > 0, encendidas: [...document.querySelectorAll('#abajo [aria-current="page"]')].map((pestana) => pestana.textContent.trim()) }));
  revisa(sinPortal.llegar.jugador && sinPortal.jugador && iguales(sinPortal.encendidas, ['Mapa']), `el arranque (pref.js) es quien adelanta el marco: ${JSON.stringify(sinPortal)}`);
  await pagina.goto(ORIGEN + '/juego-trineo.html', { waitUntil: 'load' });
  revisa((await pagina.$('#abajo')) === null, 'y no adelanta la barra de abajo en una página de juego');
  delete retoca['portal.js'];

  // otra cuenta (o salir) no hereda el marco de la anterior
  await va(pagina, 'criatura.html');
  await marcoGuardado(pagina);
  await pagina.evaluate(() => localStorage.setItem('mitopia_sesion', 'otra-cuenta'));
  retoca['portal.js'] = () => '';
  await pagina.goto(ORIGEN + '/ayuda.html', { waitUntil: 'load' });
  const deOtra = await pagina.evaluate(() => ({ jugador: document.querySelector('#jugador').textContent.trim(), barra: !!document.querySelector('#abajo') }));
  revisa(deOtra.jugador === '' && !deOtra.barra, `el marco de una cuenta no se le pone a otra: ${JSON.stringify(deOtra)}`);
  delete retoca['portal.js'];
  revisa(errores.length === 0, 'al instante en celular sin errores: ' + errores.join(' | '));
  await cierra();

  // con ahorro de datos no se adelanta nada; en computadora se prepara al bajar el botón del ratón
  const conAhorro = await abreConCuenta(navegador, CELULAR, DE_VETERANO);
  await va(conAhorro.pagina, 'criatura.html');
  const pedidasConAhorro = [];
  conAhorro.pagina.on('request', (peticion) => pedidasConAhorro.push(peticion.url().slice(ORIGEN.length + 1)));
  await conAhorro.pagina.evaluate(() => document.documentElement.classList.add('ahorro'));
  await conAhorro.pagina.locator('.ir-a a[href="mochila.html"]').dispatchEvent('touchstart');
  await conAhorro.pagina.waitForTimeout(500);
  revisa(!pedidasConAhorro.includes('mochila.html'), `con el ahorro de datos encendido no se adelanta la página: ${JSON.stringify(pedidasConAhorro)}`);
  await conAhorro.cierra();

  const ancha = await abreConCuenta(navegador, COMPUTADORA, DE_VETERANO, null, { antes: anotaComoLlega });
  await va(ancha.pagina, 'criatura.html');
  await marcoGuardado(ancha.pagina);
  const pedidasEnAncha = [];
  ancha.pagina.on('request', (peticion) => pedidasEnAncha.push(peticion.url().slice(ORIGEN.length + 1)));
  const enlace = await ancha.pagina.locator('.ir-a a[href="mochila.html"]').boundingBox();
  await ancha.pagina.mouse.move(enlace.x + enlace.width / 2, enlace.y + enlace.height / 2);
  await ancha.pagina.waitForTimeout(500);
  revisa(iguales(pedidasEnAncha, ['mochila.html']), `en computadora, al pasar el ratón por un enlace se pide su página y nada más: ${JSON.stringify(pedidasEnAncha)}`);
  await ancha.pagina.mouse.move(enlace.x + enlace.width / 2 + 2, enlace.y + enlace.height / 2);
  await ancha.pagina.waitForTimeout(200);
  revisa(pedidasEnAncha.length === 1, 'y pasar otra vez por el mismo enlace no pide nada');
  await ancha.pagina.mouse.down();
  await ancha.pagina.waitForTimeout(500);
  revisa(pedidasEnAncha.filter((ruta) => ruta === 'mochila.html').length === 2, `al bajar el botón se prepara completa (hojas e ilustraciones): ${JSON.stringify(pedidasEnAncha.filter((ruta) => /\.html/.test(ruta)))}`);
  await Promise.all([ancha.pagina.waitForNavigation({ waitUntil: 'domcontentloaded' }), ancha.pagina.mouse.up()]);
  const llegaAncha = await ancha.pagina.evaluate(() => window.__alLlegar);
  revisa(llegaAncha.jugador && llegaAncha.retrato && llegaAncha.puestas.includes('tira'), `y llega con el listón y la barra del jugador ya puestos: ${JSON.stringify(llegaAncha)}`);
  await ancha.pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  revisa((await ancha.pagina.locator('#tira > div > button').count()) === SECCIONES_DEL_MENU, 'el listón adelantado queda con sus ocho menús');
  revisa(ancha.errores.length === 0, 'al instante en computadora sin errores: ' + ancha.errores.join(' | '));
  await ancha.cierra();
}

// ------------------------------------------------------------

const MEJORAS = { cabecera: revisaLaCabecera, moverse: revisaElMoverse, portada: revisaLaPortada, mudanza: revisaLaMudanza, instante: revisaElInstante };

(async () => {
  if (solo && !MEJORAS[solo]) {
    console.log(`No hay mejora «${solo}». Las que hay: ${Object.keys(MEJORAS).join(', ')}`);
    process.exit(2);
  }
  const navegador = await abreNavegador();
  const corridas = solo ? [solo] : Object.keys(MEJORAS);
  for (const mejora of corridas) {
    const antes = fallas.length;
    try {
      await MEJORAS[mejora](navegador);
    } catch (error) {
      fallas.push(`${mejora}: ${String(error.stack).slice(0, 700)}`);
    }
    console.log(`${mejora}: ${fallas.length === antes ? 'bien' : 'MAL'}`);
  }
  await navegador.close();
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : `OK: ${corridas.join(', ')}, en celular y en computadora, con cuenta y de visita`);
  process.exit(fallas.length ? 1 : 0);
})();
