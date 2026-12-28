// Pruebas de unidad de los siete usos de la 28.3, con Node:  node --test herramientas/tesoros/pruebas/*.test.mjs
//   para qué sirve cada pieza (papeles.js), la Orquesta, Se presta, la Flota y la Casa de Subastas, contra el catálogo de
//   objetos que el sitio tiene hoy
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import * as MUSICA from '../../paisaje-sonoro/src/orquesta.js';
import { MDAT, SITIO, TESOROS, azarFijo, baseCon, igual } from './sitio_de_mentira.mjs';

const BASE = baseCon(), TIERRAS = Object.keys(MDAT.tierras);
const FICHAS = Object.keys(MDAT.acc).map((id) => BASE.pieza(id));
const PAPELES = TESOROS.papeles.reglas, { RIVALES } = TESOROS.rivales();
const pieza = (id) => BASE.pieza(id);
const DIAS = 60;

// ------------------------------------------------------------ para qué sirve cada pieza

test('cada objeto del catálogo sirve para algo, y con palabras que la página sabe decir', () => {
  for (const ficha of FICHAS) {
    const saberes = PAPELES.sirvePara(ficha);
    assert.ok(saberes.length >= 1, `${ficha.id} (${ficha.nombre}) no sirve para nada`);
    assert.equal(new Set(saberes).size, saberes.length, `${ficha.id}: repite`);
    for (const saber of saberes) assert.ok(PAPELES.SABERES[saber], `${ficha.id}: «${saber}» no tiene frase`);
  }
});

test('las piezas del Jardín dicen en su ficha lo mismo que en su página', () => {
  const enSuPagina = JSON.parse(readFileSync(new URL('../../portal/src/datos/jardin.json', import.meta.url), 'utf8'));
  igual(PAPELES.DEL_JARDIN, Object.fromEntries(enSuPagina.map(({ id, hace }) => [id, hace])));
  assert.ok(PAPELES.usosDe(pieza('n282_pajarera')).some(({ titulo }) => titulo === 'En tu jardín'));
  assert.ok(!PAPELES.usosDe(pieza('n282_cacao')).some(({ titulo }) => titulo === 'En tu jardín'));
});

test('las listas de papeles.js solo nombran piezas que existen', () => {
  for (const lista of ['SIRVE', 'AYUDANTES', 'VEHICULOS', 'UTENSILIOS']) {
    igual(Object.keys(PAPELES[lista]).filter((id) => !MDAT.acc[id]), [], lista);
  }
});

test('la Biblia cuenta los usos de cada pieza, con enlaces a páginas que existen', () => {
  for (const ficha of FICHAS) {
    for (const uso of PAPELES.usosDe(ficha)) {
      assert.ok(uso.titulo && uso.texto && uso.ir && uso.ic, `${ficha.id}: ${uso.titulo}`);
      assert.doesNotMatch(uso.texto, /undefined|\{/, `${ficha.id}: ${uso.texto}`);
      assert.ok(existsSync(new URL(uso.enlace.split(/[#?]/)[0], SITIO)), `${uso.enlace} no existe`);
    }
  }
});

test('cada utensilio de pociones dice en su ficha lo que de verdad hace, y las demás piezas no lo dicen', () => {
  const pocion = { dosis: 1, dura: 100, descansa: true }, suUso = (ficha) => PAPELES.usosDe(ficha).find(({ titulo }) => titulo === 'Utensilio de pociones');
  for (const id of Object.keys(PAPELES.UTENSILIOS)) {
    const { dosis, dura, descansa } = PAPELES.mejoraLaPocion(pocion, [pieza(id)]), { texto } = suUso(pieza(id));
    if (dosis > 1) assert.match(texto, dosis > 2 ? /dos dosis más/ : /una dosis más/, id);
    if (dura > 100) assert.match(texto, new RegExp(` ${dura - 100} % más`), id);
    if (!descansa) assert.match(texto, /no necesita descansar/, id);
  }
  assert.ok(!FICHAS.some((ficha) => !(ficha.id in PAPELES.UTENSILIOS) && suUso(ficha)));
});

// ------------------------------------------------------------ los utensilios de pociones

test('caldero, medida y vidrio: cada uno mejora lo suyo, y de cada clase cuenta el más raro', () => {
  const pocion = { dosis: 1, dura: 60 * 60000, descansa: true };
  const deClase = (clase) => Object.keys(PAPELES.UTENSILIOS).filter((id) => PAPELES.UTENSILIOS[id] === clase).map(pieza);
  igual(PAPELES.mejoraLaPocion(pocion, []), pocion, 'sin utensilios queda igual');
  igual(PAPELES.mejoraLaPocion(pocion, [pieza('mago')]), pocion, 'una capa no es un utensilio');
  for (const caldero of deClase('caldero')) assert.ok(PAPELES.mejoraLaPocion(pocion, [caldero]).dosis > 1, caldero.id);
  for (const medida of deClase('medida')) assert.ok(PAPELES.mejoraLaPocion(pocion, [medida]).dura > pocion.dura, medida.id);
  for (const vidrio of deClase('vidrio')) assert.equal(PAPELES.mejoraLaPocion(pocion, [vidrio]).descansa, false, vidrio.id);
  const todos = Object.keys(PAPELES.UTENSILIOS).map(pieza), juntos = PAPELES.mejoraLaPocion(pocion, todos);
  assert.ok(juntos.dosis <= 3, 'dos calderos no se suman');
  assert.ok(juntos.dura <= pocion.dura * 1.35, 'tres medidas no se suman');
  igual(PAPELES.mejoraLaPocion(pocion, [...todos].reverse()), juntos, 'da igual el orden');
});

// ------------------------------------------------------------ los ayudantes, los amuletos y los vehículos

test('hay ayudantes, amuletos y vehículos de varios precios, y todos se consiguen', () => {
  const deCada = { ayudantes: FICHAS.filter(PAPELES.esAyudante), amuletos: FICHAS.filter(PAPELES.esAmuleto), vehiculos: FICHAS.filter((ficha) => PAPELES.caminosDe(ficha).length) };
  for (const [que, fichas] of Object.entries(deCada)) {
    assert.ok(fichas.length >= 10, `${que}: ${fichas.length}`);
    assert.ok(new Set(fichas.map((ficha) => ficha.nivel)).size >= 3, `${que}: casi todos de la misma rareza`);
  }
});

test('un ayudante más raro aguanta más cuerda, y un amuleto legendario cuida las dos cosas', () => {
  const horas = FICHAS.filter(PAPELES.esAyudante).sort((una, otra) => una.nivel - otra.nivel).map(PAPELES.cuerdaDe);
  igual(horas, [...horas].sort((una, otra) => una - otra));
  assert.ok(horas.every((cuantas) => cuantas >= 12 && cuantas <= 24), horas.join());
  for (const ficha of FICHAS.filter(PAPELES.esAmuleto)) {
    igual(PAPELES.loQueCuida(ficha, 'f'), ficha.nivel >= 9 ? ['e', 'f'] : ['f'], ficha.id);
  }
});

test('la Flota: nueve destinos, uno por tierra y tres por camino, con su postal y un vehículo que llega', () => {
  const { DESTINOS } = TESOROS.flota.reglas, recortes = JSON.parse(readFileSync(new URL('../datos/postales.json', import.meta.url))).recortes;
  igual(DESTINOS.map(({ tierra }) => tierra).sort(), [...TIERRAS].sort());
  igual(DESTINOS.map(({ clave }) => clave).sort(), Object.keys(recortes).sort());
  for (const camino of Object.keys(PAPELES.CAMINOS)) {
    assert.equal(DESTINOS.filter((uno) => uno.camino === camino).length, 3, camino);
    assert.ok(FICHAS.filter((ficha) => PAPELES.caminosDe(ficha).includes(camino)).length >= 2, `${camino}: pocos vehículos`);
  }
  for (const { clave } of DESTINOS) assert.ok(existsSync(new URL(`img/flota/${clave}.webp`, SITIO)), clave);
});

test('el viaje en vehículo paga más, tarda menos mientras más raro es y cuenta a dónde llegó', () => {
  const { encamina, loQueTarda, DESTINOS, PRIMERA_VEZ } = TESOROS.flota.reglas, HORAS = 2 * 60 * 60000;
  const [destino] = DESTINOS, globo = { id: 'globo', nombre: 'Globo aerostático' };
  const viaje = () => ({ ini: 1000, fin: 1000 + HORAS, mp: 5000 });
  const opciones = { tono: 0, su: BASE.su, enFrase: BASE.enFrase };
  const primero = viaje(), otro = viaje();
  encamina(primero, destino, globo, { ...opciones, esNueva: true });
  encamina(otro, destino, globo, { ...opciones, esNueva: false });
  assert.equal(otro.mp, 6500);
  assert.equal(primero.mp, 6500 + PRIMERA_VEZ);
  igual([otro.vehiculo, otro.destino], ['globo', destino.nombre]);
  assert.match(primero.relato, /con su globo aerostático\. Trajo una postal/);
  assert.doesNotMatch(otro.relato, /postal/);
  for (let tono = 1; tono <= 4; tono++) assert.ok(loQueTarda(HORAS, tono) < loQueTarda(HORAS, tono - 1));
  assert.ok(loQueTarda(HORAS, 4) >= HORAS / 2);
});

test('un camino se premia una vez, y solo cuando sus tres postales ya llegaron', () => {
  const { caminosPorPremiar, DESTINOS } = TESOROS.flota.reglas, AHORA = 1000;
  const aire = DESTINOS.filter(({ camino }) => camino === 'aire').map(({ clave }) => clave);
  const sellos = { [aire[0]]: 1, [aire[1]]: 2 };
  igual(caminosPorPremiar(sellos, {}, AHORA), []);
  igual(caminosPorPremiar({ ...sellos, [aire[2]]: AHORA + 1 }, {}, AHORA), [], 'la tercera todavía va en camino');
  igual(caminosPorPremiar({ ...sellos, [aire[2]]: AHORA }, {}, AHORA), ['aire']);
  igual(caminosPorPremiar({ ...sellos, [aire[2]]: AHORA }, { aire: 1 }, AHORA), []);
});

// ------------------------------------------------------------ la Orquesta

const { califica, acomoda, tierraDelDia, ESTRELLAS } = TESOROS.orquesta.reglas;
const INSTRUMENTOS = FICHAS.filter(PAPELES.timbreDe);

test('la página y la música entienden lo mismo: las mismas sillas y los mismos timbres en cada una', () => {
  igual(PAPELES.SILLAS.map(({ clave }) => clave), [...MUSICA.SILLAS]);
  const timbres = new Set(INSTRUMENTOS.map(PAPELES.timbreDe));
  for (const silla of MUSICA.SILLAS) {
    for (const timbre of timbres) assert.equal(PAPELES.cabe(silla, timbre), MUSICA.cabe(silla, timbre), `${timbre} en ${silla}`);
  }
  for (const { clave, lucen } of PAPELES.SILLAS) for (const timbre of lucen) assert.ok(PAPELES.cabe(clave, timbre), `${timbre} luce en ${clave} pero no cabe`);
});

test('todos los instrumentos suenan, y todos tienen una silla donde lucen', () => {
  const deLaFamilia = FICHAS.filter((ficha) => ficha.familia === 'instrumentos');
  igual(deLaFamilia.filter((ficha) => !PAPELES.timbreDe(ficha)).map((ficha) => ficha.nombre), []);
  igual(INSTRUMENTOS.filter((ficha) => !PAPELES.SILLAS.some(({ clave }) => PAPELES.luce(clave, PAPELES.timbreDe(ficha)))).map((ficha) => ficha.nombre), []);
  for (const { clave } of PAPELES.SILLAS) assert.ok(INSTRUMENTOS.filter((ficha) => PAPELES.luce(clave, PAPELES.timbreDe(ficha))).length >= 4, `pocos lucen en ${clave}`);
});

test('una banda sencilla y bien sentada llega a dos estrellas; la tercera pide más, y en toda tierra se puede', () => {
  const baratos = INSTRUMENTOS.filter((ficha) => ficha.nivel <= 4);          // hasta «Muy raro»: 15,000 MP a lo más
  for (const tierra of TIERRAS) {
    const sencilla = acomoda(baratos.filter((ficha) => ficha.tierra !== tierra), tierra, PAPELES, BASE.tono);
    assert.equal(Object.keys(sencilla).length, PAPELES.SILLAS.length, tierra);
    assert.equal(califica(sencilla, tierra, PAPELES, BASE.tono).estrellas, 2, `${tierra}: banda sencilla`);
    assert.equal(califica(acomoda(INSTRUMENTOS, tierra, PAPELES, BASE.tono), tierra, PAPELES, BASE.tono).estrellas, 3, `${tierra}: la mejor banda`);
  }
  igual(califica({}, 'isla', PAPELES, BASE.tono), { puntos: 0, estrellas: 0, sillas: {}, completa: false, distintos: false });
  igual(ESTRELLAS, [...ESTRELLAS].sort((una, otra) => una - otra));
});

test('al acomodarse solos nadie ocupa dos sillas', () => {
  const uno = acomoda([INSTRUMENTOS[0]], 'isla', PAPELES, BASE.tono);
  assert.equal(Object.keys(uno).length, 1);
  const todos = Object.values(acomoda(INSTRUMENTOS, 'isla', PAPELES, BASE.tono)).map((ficha) => ficha.id);
  assert.equal(new Set(todos).size, todos.length);
});

test('en nueve días seguidos el concierto pasa por las nueve tierras', () => {
  const vistas = Array.from({ length: 9 }, (_, dia) => tierraDelDia(`2026-12-${String(20 + dia)}`, TIERRAS));
  igual([...vistas].sort(), [...TIERRAS].sort());
});

// ------------------------------------------------------------ Se presta

const { PEDIDOS, comoLeQueda, loQuePaga, nivelDeAmistad, pedidosDelDia, NIVELES } = TESOROS.prestamos.reglas;

test('cada pedido se puede resolver con varias piezas, y no con cualquiera', () => {
  for (const pedido of PEDIDOS) {
    for (const saber of [...pedido.todas, ...(pedido.sin || [])]) assert.ok(PAPELES.SABERES[saber], `«${pedido.pide}»: ${saber}`);
    const sirven = FICHAS.filter((ficha) => comoLeQueda(pedido, PAPELES.sirvePara(ficha)) === 'bien');
    assert.ok(sirven.length >= 2, `«${pedido.pide}» lo resuelven ${sirven.length}`);
    assert.ok(sirven.length <= FICHAS.length / 3, `«${pedido.pide}» lo resuelve casi todo (${sirven.length})`);
    assert.ok(sirven.some((ficha) => ficha.precio > 0 && ficha.precio <= 40000), `«${pedido.pide}» solo se resuelve con piezas carísimas`);
  }
  assert.equal(new Set(PEDIDOS.map(({ pide }) => pide)).size, PEDIDOS.length, 'pedidos repetidos');
});

test('lo que queda bien, lo que queda a medias y lo que no', () => {
  const pedido = { todas: ['alumbra'], sin: ['quema'] };
  assert.equal(comoLeQueda(pedido, ['alumbra', 'brilla']), 'bien');
  assert.equal(comoLeQueda(pedido, ['alumbra', 'quema']), 'medias');
  assert.equal(comoLeQueda(pedido, ['brilla']), '');
  assert.equal(comoLeQueda({ todas: ['a', 'b'] }, ['a']), 'medias');
});

test('cada día llegan tres tenderos distintos con tres pedidos distintos, y uno se resuelve con lo que se tiene', () => {
  const tenderos = RIVALES.map(({ clave }) => clave), resuelve = (pedido) => comoLeQueda(pedido, PAPELES.sirvePara(pieza('o24_linterna_de_laton'))) === 'bien';
  assert.ok(PEDIDOS.some(resuelve));
  for (let dia = 1; dia <= DIAS; dia++) {
    const pedidos = pedidosDelDia(azarFijo(dia), tenderos, resuelve);
    assert.equal(new Set(pedidos.map(({ quien }) => quien)).size, 3);
    assert.equal(new Set(pedidos.map(({ cual }) => cual)).size, 3);
    assert.ok(pedidos.some(({ cual }) => resuelve(PEDIDOS[cual])), `día ${dia}`);
  }
  assert.equal(pedidosDelDia(azarFijo(1), tenderos, () => false).length, 3, 'sin objetos también hay pedidos');
});

test('paga más lo que queda bien, lo más raro y la amistad', () => {
  const comun = { nivel: 1 }, rara = { nivel: 8 };
  assert.ok(loQuePaga(rara, 'bien', 0) > loQuePaga(comun, 'bien', 0));
  assert.ok(loQuePaga(comun, 'bien', 0) > loQuePaga(comun, 'medias', 0));
  assert.ok(loQuePaga(comun, 'bien', NIVELES.length - 1) > loQuePaga(comun, 'bien', 0));
  igual([0, 3, 8, 9, 100].map(nivelDeAmistad), [0, 1, 1, 2, 4]);
});

// ------------------------------------------------------------ la Casa de Subastas

const { postoresDe, compradoresDe, abreLaSubasta, lotesDelDia, PASOS, SALIDA, SALIDAS, PRESENTACIONES, AL_COMPRAR, AL_VENDER } = TESOROS.subastas.reglas;
const SIN_BARNABY = RIVALES.filter(({ clave }) => clave !== 'subastas');

/** Deja que los tenderos pujen entre ellos hasta que nadie suba más. Devuelve el precio final y quién ganó. */
function entreEllos(subasta, azar) {
  while (subasta.contesta(azar));
  return subasta.estado;
}

test('los lotes de un día: tres piezas distintas, con precio, y casi todas legendarias', () => {
  for (let dia = 1; dia <= DIAS; dia++) {
    const lotes = lotesDelDia(FICHAS, azarFijo(dia)).map(pieza);
    assert.equal(new Set(lotes.map(({ id }) => id)).size, 3);
    assert.ok(lotes.every((ficha) => ficha.precio > 0));
    assert.equal(lotes.filter((ficha) => ficha.conHistoria).length, 2);
  }
  igual(lotesDelDia([], azarFijo(1)), [], 'quien ya tiene todo no ve lotes');
});

test('un tendero nunca puja más allá de su tope, y alguno siempre va en serio', () => {
  for (let dia = 1; dia <= DIAS; dia++) {
    const azar = azarFijo(dia), [id] = lotesDelDia(FICHAS, azar), ficha = pieza(id), postores = postoresDe(ficha, ficha.precio, SIN_BARNABY, azar);
    assert.equal(new Set(postores.map(({ clave }) => clave)).size, 3);
    assert.ok(Math.max(...postores.map(({ tope }) => tope)) >= Math.floor(ficha.precio * AL_COMPRAR.alguienLlegaA / 100 / 100) * 100);
    const { precio, va } = entreEllos(abreLaSubasta({ valor: ficha.precio, salida: ficha.precio * SALIDA / 100, postores }), azar);
    assert.ok(precio <= postores.find(({ clave }) => clave === va).tope, `${id}: ${va} pagó ${precio}`);
  }
});

test('la primera puja es el precio de salida; las demás suben, y nadie se puja a sí mismo', () => {
  const postores = [{ clave: 'a', tope: 9000 }, { clave: 'b', tope: 8000 }];
  const subasta = abreLaSubasta({ valor: 10000, salida: 5000, postores }), azar = azarFijo(3);
  assert.equal(subasta.sube('yo', PASOS[0]), 5000);
  let antes = 5000, quien = 'yo';
  for (let sigue = subasta.contesta(azar); sigue; sigue = subasta.contesta(azar)) {
    assert.notEqual(sigue, quien);
    assert.ok(subasta.estado.precio > antes);
    antes = subasta.estado.precio;
    quien = sigue;
  }
  assert.ok(antes <= 9000);
});

test('la cara de cada tendero dice qué tan cerca está de su tope', () => {
  const uno = { clave: 'a', tope: 8000 }, subasta = abreLaSubasta({ valor: 10000, salida: 5000, postores: [uno] });
  const caras = [subasta.gesto(uno)];
  for (let veces = 0; veces < 8; veces++) { subasta.sube('yo', PASOS[0]); caras.push(subasta.gesto(uno)); }
  igual([...new Set(caras)], ['tranquilo', 'duda', 'apurado', 'fuera']);
  // cuando ya se retiró, de verdad no contesta
  assert.equal(subasta.contesta(() => 0), null);
});

test('al vender, lo que se dice de la pieza atrae a quien le gusta, y nunca se saca más de lo que vale', () => {
  const ficha = pieza('o24_brujula_dorada'), saca = {};
  for (const { clave } of PRESENTACIONES) {
    for (const { por } of SALIDAS) {
      let suma = 0, vendidas = 0;
      for (let dia = 1; dia <= 200; dia++) {
        const azar = azarFijo(dia), postores = compradoresDe(ficha, 100000, SIN_BARNABY, clave, azar);
        const { precio, va } = entreEllos(abreLaSubasta({ valor: 100000, salida: por * 1000, postores }), azar);
        if (!va) continue;
        assert.ok(precio <= AL_VENDER.nuncaMasDe * 1000 && precio >= por * 1000);
        vendidas++;
        suma += precio;
      }
      saca[`${clave}${por}`] = { vendidas: vendidas / 200, promedio: suma / vendidas };
    }
    assert.equal(saca[`${clave}50`].vendidas, 1, `${clave}: empezando bajo siempre se vende`);
    assert.ok(saca[`${clave}80`].vendidas < 1 && saca[`${clave}80`].vendidas > 0.25, `${clave}: empezar alto es un riesgo (${saca[`${clave}80`].vendidas})`);
    assert.ok(saca[`${clave}80`].promedio > saca[`${clave}50`].promedio, `${clave}: empezar alto paga más`);
  }
  assert.ok(saca.familia65.promedio > saca.rareza65.promedio, 'hablarle a quien junta guías paga más que hablarle a todos');
});
