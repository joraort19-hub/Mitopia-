/* La barra de abajo, «Hoy en Mitopía», lo que queda por avisar, la mudanza y las páginas al instante. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { barraDeAbajoNoVa, pestanasDeAbajo } = await import('../src/marco/menus.js');
const { enlaceQueLleva, marcoClave, marcoFirma, mismoSalvoLaCuenta, paginaPorPreparar } =
  await import('../src/marco/instante.js');
const { cambiaLaPartida, partidaNueva } = await import('../src/partida/partida.js');
const { avisosPendientes, hoyDe, hoyFalta, hoySaludo, hoyTarjetas } = await import('../src/portada/hoy.js');
const { MUDANZA } = await import('../src/portada/guion-de-la-mudanza.js');
const { mudanzaPremio, mudanzaQueToca, mudanzaRegala, mudanzaTermina } = await import('../src/portada/mudanza.js');

const HORA = 36e5;
const DIA = 24 * HORA;
const AHORA = Date.UTC(2026, 11, 27, 18, 0, 0);

// ------------------------------------------------------------ la barra de abajo

test('con cuenta, la barra lleva a Inicio, Mitpet, Mochila, Mapa y Menú', () => {
  assert.deepEqual(
    pestanasDeAbajo(true).map(pestana => pestana.nombre),
    ['Inicio', 'Mitpet', 'Mochila', 'Mapa', 'Menú'],
  );
});

test('de visita, la barra cambia la criatura y la mochila por Juegos y Entrar', () => {
  assert.deepEqual(
    pestanasDeAbajo(false).map(pestana => pestana.nombre),
    ['Inicio', 'Mapa', 'Juegos', 'Entrar', 'Menú'],
  );
});

test('ningún tipo de página enciende dos pestañas a la vez', () => {
  for (const hayCuenta of [true, false]) {
    const tipos = pestanasDeAbajo(hayCuenta).flatMap(pestana => pestana.paginas);
    assert.equal(new Set(tipos).size, tipos.length);
  }
});

test('la barra no va en las páginas de juego ni al entrar', () => {
  assert.deepEqual(barraDeAbajoNoVa(), { direccion: 'juego-', tipo: 'entrar' });
});

// ------------------------------------------------------------ «Hoy en Mitopía»

const TIERRAS = { isla: 'Centro de Mitopía', aurora: 'Aldea Aurora' };
const partida = (cambios = {}) => ({
  viajes: [],
  regresos: [],
  macetas: [],
  caja: 0,
  misiones: [],
  diarias: 0,
  fiestas: [],
  aventuras: {},
  ultimaAventura: '',
  tierras: TIERRAS,
  companera: 'Grifito',
  ...cambios,
});
const mision = (cambios = {}) => ({
  texto: 'Gira 3 veces las ruedas de la suerte',
  icono: 'rueda',
  pagina: 'rueda.html',
  va: 1,
  meta: 3,
  premio: 4000,
  hecha: 0,
  ...cambios,
});

test('lo que falta se dice corto: minutos, horas y días', () => {
  assert.equal(hoyFalta(20e3), '1 min');
  assert.equal(hoyFalta(35 * 6e4), '35 min');
  assert.equal(hoyFalta(2 * HORA + 10 * 6e4), '2 h 10 min');
  assert.equal(hoyFalta(3 * HORA), '3 h');
  assert.equal(hoyFalta(DIA + 3 * HORA), '1 día y 3 h');
  assert.equal(hoyFalta(2 * DIA), '2 días');
});

test('cada tierra lleva su artículo, si lo tiene', () => {
  assert.equal(hoyDe('Centro de Mitopía'), 'del Centro de Mitopía');
  assert.equal(hoyDe('Aldea Aurora'), 'de Aldea Aurora');
  assert.equal(hoyDe('Caldera de Engranes'), 'de la Caldera de Engranes');
});

test('«lo que volvió»: primero la expedición que regresó hoy, con lo que trajo', () => {
  const tarjetas = hoyTarjetas(
    partida({
      regresos: [
        { quien: 'Grifito', tierra: 'aurora', cuando: AHORA - 2 * HORA, trajo: ['12,000 MP', 'Bollo de niebla'] },
      ],
      macetas: [AHORA - HORA],
      caja: 500,
    }),
    AHORA,
  );
  assert.equal(tarjetas.volvio.titulo, '¡Grifito volvió de Aldea Aurora!');
  assert.equal(tarjetas.volvio.detalle, 'Trajo 12,000 MP y Bollo de niebla.');
  assert.equal(tarjetas.volvio.pagina, 'expediciones.html');
});

test('«lo que volvió»: un regreso de hace más de un día ya no cuenta, y sigue la cosecha', () => {
  const tarjetas = hoyTarjetas(
    partida({
      regresos: [{ quien: 'Grifito', tierra: 'aurora', cuando: AHORA - 2 * DIA, trajo: [] }],
      macetas: [AHORA - HORA, AHORA - 2 * HORA, null, AHORA + DIA],
    }),
    AHORA,
  );
  assert.equal(tarjetas.volvio.titulo, 'Tu jardín dio 2 frutos');
  assert.equal(tarjetas.volvio.pagina, 'jardin.html');
});

test('«lo que volvió»: después vienen las ventas, el viaje en camino y el jardín que crece', () => {
  assert.equal(hoyTarjetas(partida({ caja: 12500 }), AHORA).volvio.detalle, '12,500 Mitopuntos te esperan en la caja.');
  const enCamino = hoyTarjetas(
    partida({ viajes: [{ quien: 'Grifito', tierra: 'isla', vuelve: AHORA + 2 * HORA }] }),
    AHORA,
  ).volvio;
  assert.equal(enCamino.rotulo, 'En camino');
  assert.equal(enCamino.detalle, 'Vuelve del Centro de Mitopía en 2 h.');
  assert.equal(
    hoyTarjetas(partida({ macetas: [AHORA + DIA, AHORA + 3 * HORA] }), AHORA).volvio.detalle,
    'El primer fruto madura en 3 h.',
  );
});

test('«lo que volvió»: sin nada en camino invita a la expedición, o al jardín si no hay Mitpet', () => {
  assert.equal(hoyTarjetas(partida(), AHORA).volvio.pagina, 'expediciones.html');
  assert.equal(hoyTarjetas(partida({ companera: '' }), AHORA).volvio.pagina, 'jardin.html');
});

test('«lo que te espera»: la primera misión sin cumplir, con su avance y su premio', () => {
  const tarjetas = hoyTarjetas(
    partida({ misiones: [mision({ hecha: 1, texto: 'Ya hecha' }), mision()], diarias: 4 }),
    AHORA,
  );
  assert.equal(tarjetas.espera.titulo, 'Gira 3 veces las ruedas de la suerte');
  assert.equal(tarjetas.espera.detalle, 'Vas 1 de 3 · premio 4,000 MP');
  assert.equal(tarjetas.espera.pagina, 'rueda.html');
});

test('«lo que te espera»: sin misiones, las diarias; luego la fiesta; y al final el día completo', () => {
  const hechas = [mision({ hecha: 1 })];
  assert.equal(
    hoyTarjetas(partida({ misiones: hechas, diarias: 1, fiestas: ['Kwanzaa'] }), AHORA).espera.titulo,
    'Te queda 1 diaria',
  );
  assert.equal(hoyTarjetas(partida({ misiones: hechas, fiestas: ['Kwanzaa'] }), AHORA).espera.titulo, 'Kwanzaa');
  assert.equal(hoyTarjetas(partida({ misiones: hechas }), AHORA).espera.titulo, '¡Día completo!');
});

test('«dónde te quedaste»: la última Aventura que abriste, si sigue a medias', () => {
  const tarjetas = hoyTarjetas(
    partida({ aventuras: { isla: [3, 3, 3, 3, 2], aurora: [3, 1] }, ultimaAventura: 'aurora' }),
    AHORA,
  );
  assert.equal(tarjetas.sigue.titulo, 'Aventura de Aldea Aurora');
  assert.equal(tarjetas.sigue.detalle, 'Sigue el nivel 3 · llevas 4 de 30 ★');
  assert.equal(tarjetas.sigue.pagina, 'aventura-aurora.html');
});

test('«dónde te quedaste»: sin última, la que va más avanzada; con todos los niveles jugados, las estrellas que faltan', () => {
  const avanzada = hoyTarjetas(partida({ aventuras: { isla: [3, 3, 3, 3, 2], aurora: [3, 1] } }), AHORA).sigue;
  assert.equal(avanzada.pagina, 'aventura-isla.html');
  const casi = hoyTarjetas(partida({ aventuras: { isla: [3, 3, 3, 3, 3, 3, 3, 3, 3, 1] } }), AHORA).sigue;
  assert.equal(casi.detalle, 'Te faltan 2 estrellas para completarla · llevas 28 de 30 ★');
});

test('«dónde te quedaste»: sin empezar ninguna, la del Centro; con todas completas, el Salón de juegos', () => {
  assert.equal(hoyTarjetas(partida(), AHORA).sigue.pagina, 'aventura-isla.html');
  const completa = Array(10).fill(3);
  assert.equal(
    hoyTarjetas(partida({ aventuras: { isla: completa, aurora: completa } }), AHORA).sigue.pagina,
    'juegos.html',
  );
  const unaCompleta = hoyTarjetas(partida({ aventuras: { isla: completa } }), AHORA).sigue;
  assert.equal(unaCompleta.titulo, 'Te espera la Aventura de Aldea Aurora');
});

test('el Mitpet saluda según su ánimo y manda a donde se le atiende', () => {
  assert.equal(hoySaludo('Grifito', 'happy', [], '').pagina, 'criatura.html');
  assert.equal(hoySaludo('Grifito', 'eat', [], '').pagina, 'mochila.html');
  assert.match(hoySaludo('Grifito', 'sad', ['está triste', 'tiene hambre'], '').dice, /está triste y tiene hambre/);
  assert.equal(hoySaludo('Grifito', 'happy', [], 'en 2 h').titulo, 'Grifito anda de expedición');
});

// ------------------------------------------------------------ lo que queda por avisar

test('queda pendiente lo que todavía no está listo, lo más próximo primero', () => {
  const pendientes = avisosPendientes(
    partida({
      viajes: [
        { quien: 'Grifito', tierra: 'aurora', vuelve: AHORA + 5 * HORA },
        { quien: 'Nube', tierra: 'isla', vuelve: AHORA - HORA },
      ],
      macetas: [AHORA + 2 * HORA, null, AHORA - HORA],
    }),
    AHORA,
  );
  assert.deepEqual(
    pendientes.map(uno => [uno.cuando - AHORA, uno.pagina]),
    [
      [2 * HORA, 'jardin.html'],
      [5 * HORA, 'expediciones.html'],
    ],
  );
  assert.equal(pendientes[1].titulo, '¡Grifito volvió de su expedición!');
  assert.equal(pendientes[1].texto, 'Entra a ver qué trajo de Aldea Aurora.');
});

// ------------------------------------------------------------ la mudanza

/** Una partida nueva con un Mitpet. `tesoros` dice si el sitio ya da uso a los accesorios. */
function estrena({ tesoros = false } = {}) {
  const nueva = { ...partidaNueva(), pets: [{ name: 'Grifito', species: 'pelusi' }], clasico: {} };
  window.MITOPIA_TESOROS = tesoros ? {} : undefined;
  cambiaLaPartida(nueva);
  return nueva;
}

test('la mudanza tiene seis pasos, cada uno con su lugar, su botón y lo que el Mitpet dice al cumplirlo', () => {
  const pasos = MUDANZA.PASOS;
  assert.equal(pasos.length, 6);
  for (const paso of pasos) {
    assert.match(paso.pagina, /^[a-z-]+\.html/);
    assert.ok(paso.titulo && paso.boton && paso.cuenta && paso.logro && paso.lugares.length, paso.titulo);
  }
  assert.equal(pasos[0].pide, '', 'antes de adoptar no hay Mitpet que pida nada');
});

test('en el lugar del paso toca la escena; en otra página, la tira; y en entrar, mando o un juego, nada', () => {
  const guia = { ini: 1, p: 1 },
    FESTEJADOS = 1;
  assert.deepEqual(mudanzaQueToca(guia, 'mochila', FESTEJADOS), { que: 'paso', paso: 1, enSuLugar: true });
  assert.deepEqual(mudanzaQueToca(guia, 'criatura', FESTEJADOS), { que: 'paso', paso: 1, enSuLugar: false });
  for (const pagina of ['entrar', 'mando', 'juego']) assert.equal(mudanzaQueToca(guia, pagina, FESTEJADOS), null);
});

test('un paso recién cumplido se festeja una vez y dice cuál sigue', () => {
  assert.deepEqual(mudanzaQueToca({ ini: 1, p: 2 }, 'mochila', 1), { que: 'festejo', paso: 1, sigue: 2 });
  assert.equal(mudanzaQueToca({ ini: 1, p: 2 }, 'mochila', 2).que, 'paso');
  assert.equal(
    mudanzaQueToca({ ini: 1, p: 1 }, 'mochila', undefined).que,
    'festejo',
    'sin nada festejado, el primer paso cumplido se festeja',
  );
});

test('guardada para después, de veterano o sin guía no sale nada', () => {
  assert.equal(mudanzaQueToca({ ini: 1, p: 1, oculta: 1 }, 'mochila', 1), null);
  assert.equal(mudanzaQueToca({ ini: 1, p: 6, fin: 1, vet: 1 }, 'mochila'), null);
  assert.equal(mudanzaQueToca(undefined, 'mochila'), null);
});

test('el final sale al terminar la mudanza y deja de salir cuando lo cierras', () => {
  assert.deepEqual(mudanzaQueToca({ ini: 1, p: 6, fin: 1, mud: 1 }, 'misiones'), { que: 'final' });
  assert.equal(mudanzaQueToca({ ini: 1, p: 6, fin: 1, mud: 1, cierre: 1 }, 'misiones'), null);
  assert.equal(
    mudanzaQueToca({ ini: 1, p: 6, fin: 1 }, 'misiones'),
    null,
    'quien terminó la guía antes de la mudanza no ve el final',
  );
});

test('sin los tesoros en el sitio, el regalo es un mueble guardado en el Cuarto, una sola vez', () => {
  const laPartida = estrena();
  assert.equal(mudanzaRegala(laPartida, false), 'mueble');
  assert.deepEqual(laPartida.clasico.cuarto, { m24_baul_de_viaje: 0 });
  assert.equal(mudanzaRegala(laPartida, false), '');
  assert.deepEqual(laPartida.owned, []);
});

test('con los tesoros en el sitio, el regalo es la mochila para la maleta de expedición', () => {
  const laPartida = estrena();
  assert.equal(mudanzaRegala(laPartida, true), 'mochila');
  assert.deepEqual(laPartida.owned, ['e24_hoja_menta']);
  assert.equal(mudanzaRegala(laPartida, true), '');
  assert.equal(laPartida.clasico.cuarto, undefined);
});

test('terminar la mudanza la deja anotada, entrega el regalo que toca y lo dice en la tarjetita', () => {
  for (const [tesoros, regalo, dice] of [
    [false, 'mueble', /su primer mueble/],
    [true, 'mochila', /su primera mochila de viaje/],
  ]) {
    estrena({ tesoros });
    const guia = { ini: 1, p: 6, fin: 1 };
    const tarjetita = mudanzaTermina(guia, '+10,000 MP');
    assert.equal(guia.mud, 1);
    assert.equal(guia.regalo, regalo);
    assert.equal(tarjetita[1], '¡Mudanza terminada!');
    assert.match(tarjetita[2], dice);
    assert.equal(tarjetita[3], '+10,000 MP');
  }
});

test('la tarjetita de premio de un paso dice cuál fue y va primero', () => {
  const tarjetita = mudanzaPremio(1, '+2,000 MP');
  assert.equal(tarjetita[1], 'La mudanza: paso 2 de 6');
  assert.equal(tarjetita[2], 'Su primera comida en casa.');
  assert.deepEqual(tarjetita.slice(3), ['+2,000 MP', 1]);
});

// ------------------------------------------------------------ páginas que abren al instante

const AQUI = 'https://mitopia.test/criatura.html?i=0';
const enlace = (href, extra = {}) => ({
  target: '',
  hasAttribute: atributo => atributo in extra,
  getAttribute: () => href,
  ...extra,
});

test('se prepara la página de al lado, sin su consulta ni su ancla', () => {
  assert.equal(paginaPorPreparar('mochila.html', AQUI), 'https://mitopia.test/mochila.html');
  assert.equal(paginaPorPreparar('tienda.html?en=aurora-mercado#caja', AQUI), 'https://mitopia.test/tienda.html');
});

test('no se prepara una acción, la página donde ya estás, otra carpeta, otro sitio ni lo que no es página', () => {
  for (const direccion of [
    'mochila.html?accion=comer&id=1',
    'criatura.html?i=1',
    '#cuidados',
    'juegos3d/juego.html?j=trineo',
    'https://otro.sitio/mochila.html',
    'img/isla.webp',
    'mailto:alguien@ejemplo.com',
    '',
  ]) {
    assert.equal(paginaPorPreparar(direccion, AQUI), '', direccion);
  }
});

test('un enlace lleva a otra página si es de Mitopía y no es solo un ancla de la misma', () => {
  assert.equal(enlaceQueLleva(enlace('mochila.html'), AQUI), true);
  assert.equal(enlaceQueLleva(enlace('criatura.html?accion=cuidar&tipo=acariciar&i=0'), AQUI), true);
  assert.equal(enlaceQueLleva(enlace('criatura.html?i=0#cuidados'), AQUI), false);
  assert.equal(enlaceQueLleva(enlace('https://otro.sitio/'), AQUI), false);
  assert.equal(enlaceQueLleva(enlace('mochila.html', { target: '_blank' }), AQUI), false);
  assert.equal(enlaceQueLleva(enlace('foto.png', { download: '' }), AQUI), false);
});

test('la firma de una criatura no cambia con sus necesidades, pero sí con lo que se le ve', () => {
  const grifito = { name: 'Grifito', species: 'pelusi', c1: '#f90', needs: { h: 40, e: 90 } };
  assert.equal(marcoFirma(grifito), marcoFirma({ ...grifito, needs: { h: 10, e: 20 } }));
  assert.notEqual(marcoFirma(grifito), marcoFirma({ ...grifito, c1: '#09f' }));
  assert.equal(marcoFirma(undefined), '');
});

test('la clave de un retrato distingue de quién es, su gesto y su tamaño', () => {
  assert.equal(marcoClave('activa', undefined, '46'), 'activa||46');
  assert.notEqual(marcoClave('activa', 'love', '46'), marcoClave('activa', undefined, '46'));
});

test('al volver de una acción, el botón que tocaste se reconoce aunque su cuenta haya cambiado', () => {
  assert.equal(mismoSalvoLaCuenta('4', '5'), true);
  assert.equal(mismoSalvoLaCuenta('Votar (1,204)', 'Votar (1,205)'), true);
  assert.equal(mismoSalvoLaCuenta('Comprar', 'Comprar'), true);
  assert.equal(mismoSalvoLaCuenta('Colgar', 'Quitar'), false);
  assert.equal(mismoSalvoLaCuenta('', '7'), false);
});
