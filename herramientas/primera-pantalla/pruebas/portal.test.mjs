// Pruebas de unidad de lo que estas mejoras ponen en el portal, con Node:  node --test pruebas/*.test.mjs
//   · la barra de abajo: sus pestañas y dónde no va
//   · «Hoy en Mitopía»: qué dicen las tres tarjetas y el saludo del Mitpet
//   · los avisos: qué queda pendiente y qué dice el trabajador cuando algo ya está listo
//   · la mudanza: qué toca mostrar en cada página y qué regalo llega al terminar
//   · al instante: qué enlaces llevan a otra página y cuáles se preparan
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const recurso = (nombre) => readFileSync(new URL('../recursos/' + nombre, import.meta.url), 'utf8');

/** Arma un recurso como dentro de portal.js: `delPortal` es lo que ahí toma del portal; devuelve lo que se le pide. */
function monta(nombre, devuelve, delPortal = {}) {
  const nombres = Object.keys(delPortal);
  return new Function(...nombres, recurso(nombre) + '\nreturn { ' + devuelve.join(', ') + ' };')(...nombres.map((uno) => delPortal[uno]));
}

const HORA = 36e5, DIA = 24 * HORA, AHORA = Date.UTC(2026, 11, 27, 18, 0, 0);

// ------------------------------------------------------------ la barra de abajo

const cabecera = monta('cabecera.portal.js', ['$pestanasDeAbajo', '$barraDeAbajoNoVa']);

test('con cuenta, la barra lleva a Inicio, Mitpet, Mochila, Mapa y Menú', () => {
  assert.deepEqual(cabecera.$pestanasDeAbajo(true).map((pestana) => pestana.nombre), ['Inicio', 'Mitpet', 'Mochila', 'Mapa', 'Menú']);
});

test('de visita, la barra cambia la criatura y la mochila por Juegos y Entrar', () => {
  assert.deepEqual(cabecera.$pestanasDeAbajo(false).map((pestana) => pestana.nombre), ['Inicio', 'Mapa', 'Juegos', 'Entrar', 'Menú']);
});

test('ningún tipo de página enciende dos pestañas a la vez', () => {
  for (const hayCuenta of [true, false]) {
    const tipos = cabecera.$pestanasDeAbajo(hayCuenta).flatMap((pestana) => pestana.paginas);
    assert.equal(new Set(tipos).size, tipos.length);
  }
});

test('la barra no va en las páginas de juego ni al entrar', () => {
  assert.deepEqual(cabecera.$barraDeAbajoNoVa(), { direccion: 'juego-', tipo: 'entrar' });
});

// ------------------------------------------------------------ «Hoy en Mitopía»

const ventana = {};
new Function('window', readFileSync(new URL('../../voz/recursos/voz.pref.js', import.meta.url), 'utf8'))(ventana);
const { MITOPIA_VOZ } = ventana;
const portada = monta('portada.portal.js', ['$hoyFalta', '$hoyDe', '$hoyTarjetas', '$hoySaludo'], { MITOPIA_VOZ });
const TIERRAS = { isla: 'Centro de Mitopía', aurora: 'Aldea Aurora' };
const partida = (cambios = {}) => ({ viajes: [], regresos: [], macetas: [], caja: 0, misiones: [], diarias: 0, fiestas: [], aventuras: {},
  ultimaAventura: '', tierras: TIERRAS, companera: 'Grifito', ...cambios });
const mision = (cambios = {}) => ({ texto: 'Gira 3 veces las ruedas de la suerte', icono: 'rueda', pagina: 'rueda.html', va: 1, meta: 3, premio: 4000, hecha: 0, ...cambios });

test('lo que falta se dice corto: minutos, horas y días', () => {
  assert.equal(portada.$hoyFalta(20e3), '1 min');
  assert.equal(portada.$hoyFalta(35 * 6e4), '35 min');
  assert.equal(portada.$hoyFalta(2 * HORA + 10 * 6e4), '2 h 10 min');
  assert.equal(portada.$hoyFalta(3 * HORA), '3 h');
  assert.equal(portada.$hoyFalta(DIA + 3 * HORA), '1 día y 3 h');
  assert.equal(portada.$hoyFalta(2 * DIA), '2 días');
});

test('cada tierra lleva su artículo, si lo tiene', () => {
  assert.equal(portada.$hoyDe('Centro de Mitopía'), 'del Centro de Mitopía');
  assert.equal(portada.$hoyDe('Aldea Aurora'), 'de Aldea Aurora');
  assert.equal(portada.$hoyDe('Caldera de Engranes'), 'de la Caldera de Engranes');
});

test('«lo que volvió»: primero la expedición que regresó hoy, con lo que trajo', () => {
  const tarjetas = portada.$hoyTarjetas(partida({
    regresos: [{ quien: 'Grifito', tierra: 'aurora', cuando: AHORA - 2 * HORA, trajo: ['12,000 MP', 'Bollo de niebla'] }],
    macetas: [AHORA - HORA], caja: 500,
  }), AHORA);
  assert.equal(tarjetas.volvio.titulo, '¡Grifito volvió de Aldea Aurora!');
  assert.equal(tarjetas.volvio.detalle, 'Trajo 12,000 MP y Bollo de niebla.');
  assert.equal(tarjetas.volvio.pagina, 'expediciones.html');
});

test('«lo que volvió»: un regreso de hace más de un día ya no cuenta, y sigue la cosecha', () => {
  const tarjetas = portada.$hoyTarjetas(partida({
    regresos: [{ quien: 'Grifito', tierra: 'aurora', cuando: AHORA - 2 * DIA, trajo: [] }],
    macetas: [AHORA - HORA, AHORA - 2 * HORA, null, AHORA + DIA],
  }), AHORA);
  assert.equal(tarjetas.volvio.titulo, 'Tu jardín dio 2 frutos');
  assert.equal(tarjetas.volvio.pagina, 'jardin.html');
});

test('«lo que volvió»: después vienen las ventas, el viaje en camino y el jardín que crece', () => {
  assert.equal(portada.$hoyTarjetas(partida({ caja: 12500 }), AHORA).volvio.detalle, '12,500 Mitopuntos te esperan en la caja.');
  const enCamino = portada.$hoyTarjetas(partida({ viajes: [{ quien: 'Grifito', tierra: 'isla', vuelve: AHORA + 2 * HORA }] }), AHORA).volvio;
  assert.equal(enCamino.rotulo, 'En camino');
  assert.equal(enCamino.detalle, 'Vuelve del Centro de Mitopía en 2 h.');
  assert.equal(portada.$hoyTarjetas(partida({ macetas: [AHORA + DIA, AHORA + 3 * HORA] }), AHORA).volvio.detalle, 'El primer fruto madura en 3 h.');
});

test('«lo que volvió»: sin nada en camino invita a la expedición, o al jardín si no hay Mitpet', () => {
  assert.equal(portada.$hoyTarjetas(partida(), AHORA).volvio.pagina, 'expediciones.html');
  assert.equal(portada.$hoyTarjetas(partida({ companera: '' }), AHORA).volvio.pagina, 'jardin.html');
});

test('«lo que te espera»: la primera misión sin cumplir, con su avance y su premio', () => {
  const tarjetas = portada.$hoyTarjetas(partida({ misiones: [mision({ hecha: 1, texto: 'Ya hecha' }), mision()], diarias: 4 }), AHORA);
  assert.equal(tarjetas.espera.titulo, 'Gira 3 veces las ruedas de la suerte');
  assert.equal(tarjetas.espera.detalle, 'Vas 1 de 3 · premio 4,000 MP');
  assert.equal(tarjetas.espera.pagina, 'rueda.html');
});

test('«lo que te espera»: sin misiones, las diarias; luego la fiesta; y al final el día completo', () => {
  const hechas = [mision({ hecha: 1 })];
  assert.equal(portada.$hoyTarjetas(partida({ misiones: hechas, diarias: 1, fiestas: ['Kwanzaa'] }), AHORA).espera.titulo, 'Te queda 1 diaria');
  assert.equal(portada.$hoyTarjetas(partida({ misiones: hechas, fiestas: ['Kwanzaa'] }), AHORA).espera.titulo, 'Kwanzaa');
  assert.equal(portada.$hoyTarjetas(partida({ misiones: hechas }), AHORA).espera.titulo, '¡Día completo!');
});

test('«dónde te quedaste»: la última Aventura que abriste, si sigue a medias', () => {
  const tarjetas = portada.$hoyTarjetas(partida({ aventuras: { isla: [3, 3, 3, 3, 2], aurora: [3, 1] }, ultimaAventura: 'aurora' }), AHORA);
  assert.equal(tarjetas.sigue.titulo, 'Aventura de Aldea Aurora');
  assert.equal(tarjetas.sigue.detalle, 'Sigue el nivel 3 · llevas 4 de 30 ★');
  assert.equal(tarjetas.sigue.pagina, 'aventura-aurora.html');
});

test('«dónde te quedaste»: sin última, la que va más avanzada; con todos los niveles jugados, las estrellas que faltan', () => {
  const avanzada = portada.$hoyTarjetas(partida({ aventuras: { isla: [3, 3, 3, 3, 2], aurora: [3, 1] } }), AHORA).sigue;
  assert.equal(avanzada.pagina, 'aventura-isla.html');
  const casi = portada.$hoyTarjetas(partida({ aventuras: { isla: [3, 3, 3, 3, 3, 3, 3, 3, 3, 1] } }), AHORA).sigue;
  assert.equal(casi.detalle, 'Te faltan 2 estrellas para completarla · llevas 28 de 30 ★');
});

test('«dónde te quedaste»: sin empezar ninguna, la del Centro; con todas completas, el Salón de juegos', () => {
  assert.equal(portada.$hoyTarjetas(partida(), AHORA).sigue.pagina, 'aventura-isla.html');
  const completa = Array(10).fill(3);
  assert.equal(portada.$hoyTarjetas(partida({ aventuras: { isla: completa, aurora: completa } }), AHORA).sigue.pagina, 'juegos.html');
  const unaCompleta = portada.$hoyTarjetas(partida({ aventuras: { isla: completa } }), AHORA).sigue;
  assert.equal(unaCompleta.titulo, 'Te espera la Aventura de Aldea Aurora');
});

test('el Mitpet saluda según su ánimo y manda a donde se le atiende', () => {
  assert.equal(portada.$hoySaludo('Grifito', 'happy', [], '').pagina, 'criatura.html');
  assert.equal(portada.$hoySaludo('Grifito', 'eat', [], '').pagina, 'mochila.html');
  assert.match(portada.$hoySaludo('Grifito', 'sad', ['está triste', 'tiene hambre'], '').dice, /está triste y tiene hambre/);
  assert.equal(portada.$hoySaludo('Grifito', 'happy', [], 'en 2 h').titulo, 'Grifito anda de expedición');
});

// ------------------------------------------------------------ los avisos de la app instalada

const avisos = monta('avisos.portal.js', ['$avisosPendientes'], { $hoyDe: portada.$hoyDe });
const trabajador = monta('avisos.sw.js', ['avisoDeLoListo'], { self: { addEventListener() {} } });

test('queda pendiente lo que todavía no está listo, lo más próximo primero', () => {
  const pendientes = avisos.$avisosPendientes(partida({
    viajes: [{ quien: 'Grifito', tierra: 'aurora', vuelve: AHORA + 5 * HORA }, { quien: 'Nube', tierra: 'isla', vuelve: AHORA - HORA }],
    macetas: [AHORA + 2 * HORA, null, AHORA - HORA],
  }), AHORA);
  assert.deepEqual(pendientes.map((uno) => [uno.cuando - AHORA, uno.pagina]), [[2 * HORA, 'jardin.html'], [5 * HORA, 'expediciones.html']]);
  assert.equal(pendientes[1].titulo, '¡Grifito volvió de su expedición!');
  assert.equal(pendientes[1].texto, 'Entra a ver qué trajo de Aldea Aurora.');
});

test('el trabajador no avisa si nada está listo ni de lo que ya avisó', () => {
  const pendiente = { cuando: AHORA + HORA, titulo: 'Tu jardín dio fruto', texto: 'Hay una planta lista para cosechar.', pagina: 'jardin.html' };
  assert.equal(trabajador.avisoDeLoListo([pendiente], AHORA), null);
  assert.equal(trabajador.avisoDeLoListo([{ ...pendiente, cuando: AHORA - HORA, avisado: true }], AHORA), null);
});

test('una cosa lista se avisa con su texto y abre su página; varias se juntan en un aviso que abre la portada', () => {
  const fruto = { cuando: AHORA - HORA, titulo: 'Tu jardín dio fruto', texto: 'Hay una planta lista para cosechar.', pagina: 'jardin.html' };
  const viaje = { cuando: AHORA - 2 * HORA, titulo: '¡Grifito volvió de su expedición!', texto: 'Entra a ver qué trajo.', pagina: 'expediciones.html' };
  assert.deepEqual(trabajador.avisoDeLoListo([fruto], AHORA), { titulo: fruto.titulo, texto: fruto.texto, pagina: 'jardin.html', cuantos: 1 });
  const juntos = trabajador.avisoDeLoListo([fruto, viaje], AHORA);
  assert.equal(juntos.titulo, 'Hay 2 cosas listas en Mitopía');
  assert.equal(juntos.pagina, 'index.html');
  assert.equal(juntos.cuantos, 2);
});

/** El bloque del trabajador sin conexión con un aparato de mentira: lo guardado, las ventanas abiertas y lo que avisa. */
function montaElTrabajador({ pendientes, ventanas = [] }) {
  const guardado = { datos: pendientes ? { pendientes } : null };
  const avisos = [], abiertas = [], escuchas = {};
  const cache = {
    match: async () => guardado.datos && { json: async () => structuredClone(guardado.datos) },
    put: async (llave, respuesta) => { guardado.datos = await respuesta.json(); },
  };
  const self = {
    addEventListener: (cual, escucha) => { escuchas[cual] = escucha; },
    clients: { matchAll: async () => ventanas, openWindow: async (direccion) => { abiertas.push(direccion); } },
    registration: { scope: 'https://mitopia.test/', showNotification: async (titulo, opciones) => { avisos.push({ titulo, ...opciones }); } },
    navigator: {},
  };
  const modulo = new Function('self', 'caches', recurso('avisos.sw.js') + '\nreturn { avisaLoListo };')(self, { open: async () => cache });
  return { ...modulo, guardado, avisos, abiertas, escuchas };
}

const FRUTO_LISTO = { cuando: Date.now() - HORA, titulo: 'Tu jardín dio fruto', texto: 'Hay una planta lista para cosechar.', pagina: 'jardin.html' };
const VIAJE_EN_CAMINO = { cuando: Date.now() + DIA, titulo: '¡Grifito volvió de su expedición!', texto: 'Entra a ver qué trajo.', pagina: 'expediciones.html' };

test('con Mitopía cerrada, el trabajador avisa de lo listo una sola vez y deja anotado que ya avisó', async () => {
  const aparato = montaElTrabajador({ pendientes: [FRUTO_LISTO, VIAJE_EN_CAMINO] });
  await aparato.avisaLoListo();
  assert.deepEqual(aparato.avisos, [{ titulo: FRUTO_LISTO.titulo, body: FRUTO_LISTO.texto, tag: 'hoy-listo', icon: 'icon-192.png', data: { pagina: 'jardin.html' } }]);
  assert.deepEqual(aparato.guardado.datos.pendientes.map((uno) => !!uno.avisado), [true, false]);
  await aparato.avisaLoListo();
  assert.equal(aparato.avisos.length, 1);
});

test('con Mitopía a la vista no avisa (la portada ya lo dice) y lo deja pendiente', async () => {
  const aparato = montaElTrabajador({ pendientes: [FRUTO_LISTO], ventanas: [{ visibilityState: 'visible' }] });
  await aparato.avisaLoListo();
  assert.equal(aparato.avisos.length, 0);
  assert.equal(aparato.guardado.datos.pendientes[0].avisado, undefined);
});

test('sin nada guardado o sin nada listo, el trabajador no hace nada', async () => {
  for (const pendientes of [null, [], [VIAJE_EN_CAMINO]]) {
    const aparato = montaElTrabajador({ pendientes });
    await aparato.avisaLoListo();
    assert.equal(aparato.avisos.length, 0);
  }
});

test('la revisión periódica solo atiende su propia etiqueta', () => {
  const aparato = montaElTrabajador({ pendientes: [FRUTO_LISTO] });
  const esperadas = [];
  aparato.escuchas.periodicsync({ tag: 'otra-cosa', waitUntil: (promesa) => esperadas.push(promesa) });
  assert.equal(esperadas.length, 0);
  aparato.escuchas.periodicsync({ tag: 'avisos-de-hoy', waitUntil: (promesa) => esperadas.push(promesa) });
  assert.equal(esperadas.length, 1);
});

test('tocar el aviso abre su página; los avisos de otros módulos no se tocan', async () => {
  const aparato = montaElTrabajador({ pendientes: [] });
  const toque = (etiqueta) => {
    const evento = { cerrado: false, esperadas: [], notification: { tag: etiqueta, data: { pagina: 'jardin.html' }, close() { evento.cerrado = true; } }, waitUntil(promesa) { evento.esperadas.push(promesa); } };
    aparato.escuchas.notificationclick(evento);
    return evento;
  };
  const ajeno = toque('reporte-respondido');
  assert.equal(ajeno.cerrado, false);
  assert.equal(ajeno.esperadas.length, 0);
  const propio = toque('hoy-listo');
  await Promise.all(propio.esperadas);
  assert.equal(propio.cerrado, true);
  assert.deepEqual(aparato.abiertas, ['https://mitopia.test/jardin.html']);
});

// ------------------------------------------------------------ la mudanza de tu Mitpet

/** El módulo de la mudanza con una partida de mentira. `tesoros` dice si el sitio ya da uso a los accesorios. */
function montaLaMudanza({ tesoros = false, mascotas = 1 } = {}) {
  const laPartida = { pets: Array(mascotas).fill({ name: 'Grifito' }), owned: [], clasico: {} };
  const entrega = (partidaDeQuien, objeto) => {                       // como je() del portal, para accesorios
    const id = objeto.replace(/^acc:/, '');
    if (partidaDeQuien.owned.includes(id)) return false;
    partidaDeQuien.owned.push(id);
    return true;
  };
  const modulo = monta('mudanza.portal.js', ['$mudanzaGuion', '$mudanzaQueToca', '$mudanzaRegala', '$mudanzaPremio', '$mudanzaTermina'], {
    c: laPartida, window: tesoros ? { MITOPIA_TESOROS: {} } : {}, je: entrega, Y: () => laPartida.pets[0],
    ne: (quien, lado, alt, extra) => '<img data-criatura="' + quien + '" width="' + lado + '"' + (extra || '') + '>', N: (icono) => '<i class="ic-' + icono + '"></i>',
  });
  return { ...modulo, partida: laPartida };
}

test('la mudanza tiene seis pasos, cada uno con su lugar, su botón y lo que el Mitpet dice al cumplirlo', () => {
  const pasos = montaLaMudanza().$mudanzaGuion().PASOS;
  assert.equal(pasos.length, 6);
  for (const paso of pasos) {
    assert.match(paso.pagina, /^[a-z-]+\.html$/);
    assert.ok(paso.titulo && paso.boton && paso.cuenta && paso.logro && paso.lugares.length, paso.titulo);
  }
  assert.equal(pasos[0].pide, '', 'antes de adoptar no hay Mitpet que pida nada');
});

test('en el lugar del paso toca la escena; en otra página, la tira; y en entrar, mando o un juego, nada', () => {
  const { $mudanzaQueToca } = montaLaMudanza();
  const guia = { ini: 1, p: 1 }, FESTEJADOS = 1;
  assert.deepEqual($mudanzaQueToca(guia, 'mochila', FESTEJADOS), { que: 'paso', paso: 1, enSuLugar: true });
  assert.deepEqual($mudanzaQueToca(guia, 'criatura', FESTEJADOS), { que: 'paso', paso: 1, enSuLugar: false });
  for (const pagina of ['entrar', 'mando', 'juego']) assert.equal($mudanzaQueToca(guia, pagina, FESTEJADOS), null);
});

test('un paso recién cumplido se festeja una vez y dice cuál sigue', () => {
  const { $mudanzaQueToca } = montaLaMudanza();
  assert.deepEqual($mudanzaQueToca({ ini: 1, p: 2 }, 'mochila', 1), { que: 'festejo', paso: 1, sigue: 2 });
  assert.equal($mudanzaQueToca({ ini: 1, p: 2 }, 'mochila', 2).que, 'paso');
  assert.equal($mudanzaQueToca({ ini: 1, p: 1 }, 'mochila', undefined).que, 'festejo', 'sin nada festejado, el primer paso cumplido se festeja');
});

test('guardada para después, de veterano o sin guía no sale nada', () => {
  const { $mudanzaQueToca } = montaLaMudanza();
  assert.equal($mudanzaQueToca({ ini: 1, p: 1, oculta: 1 }, 'mochila', 1), null);
  assert.equal($mudanzaQueToca({ ini: 1, p: 6, fin: 1, vet: 1 }, 'mochila'), null);
  assert.equal($mudanzaQueToca(undefined, 'mochila'), null);
});

test('el final sale al terminar la mudanza y deja de salir cuando lo cierras', () => {
  const { $mudanzaQueToca } = montaLaMudanza();
  assert.deepEqual($mudanzaQueToca({ ini: 1, p: 6, fin: 1, mud: 1 }, 'misiones'), { que: 'final' });
  assert.equal($mudanzaQueToca({ ini: 1, p: 6, fin: 1, mud: 1, cierre: 1 }, 'misiones'), null);
  assert.equal($mudanzaQueToca({ ini: 1, p: 6, fin: 1 }, 'misiones'), null, 'quien terminó la guía antes de la mudanza no ve el final');
});

test('sin los tesoros en el sitio, el regalo es un mueble guardado en el Cuarto, una sola vez', () => {
  const { $mudanzaRegala, partida: laPartida } = montaLaMudanza();
  assert.equal($mudanzaRegala(laPartida, false), 'mueble');
  assert.deepEqual(laPartida.clasico.cuarto, { m24_baul_de_viaje: 0 });
  assert.equal($mudanzaRegala(laPartida, false), '');
  assert.deepEqual(laPartida.owned, []);
});

test('con los tesoros en el sitio, el regalo es la mochila para la maleta de expedición', () => {
  const { $mudanzaRegala, partida: laPartida } = montaLaMudanza();
  assert.equal($mudanzaRegala(laPartida, true), 'mochila');
  assert.deepEqual(laPartida.owned, ['e24_hoja_menta']);
  assert.equal($mudanzaRegala(laPartida, true), '');
  assert.equal(laPartida.clasico.cuarto, undefined);
});

test('terminar la mudanza la deja anotada, entrega el regalo que toca y lo dice en la tarjetita', () => {
  for (const [tesoros, regalo, dice] of [[false, 'mueble', /su primer mueble/], [true, 'mochila', /su primera mochila de viaje/]]) {
    const { $mudanzaTermina } = montaLaMudanza({ tesoros });
    const guia = { ini: 1, p: 6, fin: 1 };
    const tarjetita = $mudanzaTermina(guia, '+10,000 MP');
    assert.equal(guia.mud, 1);
    assert.equal(guia.regalo, regalo);
    assert.equal(tarjetita[1], '¡Mudanza terminada!');
    assert.match(tarjetita[2], dice);
    assert.equal(tarjetita[3], '+10,000 MP');
  }
});

test('la tarjetita de premio de un paso dice cuál fue y va primero', () => {
  const { $mudanzaPremio } = montaLaMudanza();
  const tarjetita = $mudanzaPremio(1, '+2,000 MP');
  assert.equal(tarjetita[1], 'La mudanza: paso 2 de 6');
  assert.equal(tarjetita[2], 'Su primera comida en casa.');
  assert.deepEqual(tarjetita.slice(3), ['+2,000 MP', 1]);
});

// ------------------------------------------------------------ páginas que abren al instante

const instante = monta('instante.portal.js', ['$paginaPorPreparar', '$enlaceQueLleva', '$marcoClave', '$marcoFirma', '$mismoSalvoLaCuenta']);
const AQUI = 'https://mitopia.test/criatura.html?i=0';
const enlace = (href, extra = {}) => ({ target: '', hasAttribute: (atributo) => atributo in extra, getAttribute: () => href, ...extra });

test('se prepara la página de al lado, sin su consulta ni su ancla', () => {
  assert.equal(instante.$paginaPorPreparar('mochila.html', AQUI), 'https://mitopia.test/mochila.html');
  assert.equal(instante.$paginaPorPreparar('tienda.html?en=aurora-mercado#caja', AQUI), 'https://mitopia.test/tienda.html');
});

test('no se prepara una acción, la página donde ya estás, otra carpeta, otro sitio ni lo que no es página', () => {
  for (const direccion of ['mochila.html?accion=comer&id=1', 'criatura.html?i=1', '#cuidados', 'juegos3d/juego.html?j=trineo',
    'https://otro.sitio/mochila.html', 'img/isla.webp', 'mailto:alguien@ejemplo.com', '']) {
    assert.equal(instante.$paginaPorPreparar(direccion, AQUI), '', direccion);
  }
});

test('un enlace lleva a otra página si es de Mitopía y no es solo un ancla de la misma', () => {
  assert.equal(instante.$enlaceQueLleva(enlace('mochila.html'), AQUI), true);
  assert.equal(instante.$enlaceQueLleva(enlace('criatura.html?accion=cuidar&tipo=acariciar&i=0'), AQUI), true);
  assert.equal(instante.$enlaceQueLleva(enlace('criatura.html?i=0#cuidados'), AQUI), false);
  assert.equal(instante.$enlaceQueLleva(enlace('https://otro.sitio/'), AQUI), false);
  assert.equal(instante.$enlaceQueLleva(enlace('mochila.html', { target: '_blank' }), AQUI), false);
  assert.equal(instante.$enlaceQueLleva(enlace('foto.png', { download: '' }), AQUI), false);
});

test('la firma de una criatura no cambia con sus necesidades, pero sí con lo que se le ve', () => {
  const grifito = { name: 'Grifito', species: 'pelusi', c1: '#f90', needs: { h: 40, e: 90 } };
  assert.equal(instante.$marcoFirma(grifito), instante.$marcoFirma({ ...grifito, needs: { h: 10, e: 20 } }));
  assert.notEqual(instante.$marcoFirma(grifito), instante.$marcoFirma({ ...grifito, c1: '#09f' }));
  assert.equal(instante.$marcoFirma(undefined), '');
});

test('la clave de un retrato distingue de quién es, su gesto y su tamaño', () => {
  assert.equal(instante.$marcoClave('activa', undefined, '46'), 'activa||46');
  assert.notEqual(instante.$marcoClave('activa', 'love', '46'), instante.$marcoClave('activa', undefined, '46'));
});

test('al volver de una acción, el botón que tocaste se reconoce aunque su cuenta haya cambiado', () => {
  assert.equal(instante.$mismoSalvoLaCuenta('4', '5'), true);
  assert.equal(instante.$mismoSalvoLaCuenta('Votar (1,204)', 'Votar (1,205)'), true);
  assert.equal(instante.$mismoSalvoLaCuenta('Comprar', 'Comprar'), true);
  assert.equal(instante.$mismoSalvoLaCuenta('Colgar', 'Quitar'), false);
  assert.equal(instante.$mismoSalvoLaCuenta('', '7'), false);
});
