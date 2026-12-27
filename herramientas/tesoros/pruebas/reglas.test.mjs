// Pruebas de unidad de los tesoros, con Node:  node --test herramientas/tesoros/pruebas/*.test.mjs
//   · las reglas de cada módulo de recursos/tesoros/ (familias, maleta, sueños, rincones, cápsulas, duelo y
//     botellas), contra el catálogo de objetos que el sitio tiene hoy
//   · lo que el bloque del portal (recursos/arranque.portal.js) hace con el valor de una pieza y con el medidor del
//     día de los juegos (el de la v26.8, tal como está en herramientas/v268)
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { HOY, MDAT, RECURSOS, SITIO, TESOROS, azarFijo, baseCon } from './sitio_de_mentira.mjs';

const MEDIDOR = new URL('../../v268/', import.meta.url);

/**
 * Compara por contenido. Lo que devuelven los módulos nace en la página de mentira, con sus propias clases Array y
 * Object, y `deepEqual` las tomaría por distintas de las de aquí: primero se traen los dos lados a este.
 */
function igual(real, esperado, mensaje) {
  const deAqui = (valor) => (valor === undefined ? valor : JSON.parse(JSON.stringify(valor)));
  assert.deepEqual(deAqui(real), deAqui(esperado), mensaje);
}

const BASE = baseCon();
const FICHAS = Object.keys(MDAT.acc).map((id) => BASE.pieza(id));
const pieza = (id) => BASE.pieza(id);
const TIERRAS = Object.keys(MDAT.tierras);

// ------------------------------------------------------------ la base: familias, rareza y rueda

test('cada pieza del catálogo tiene familia, nivel y lo demás que usan los módulos', () => {
  assert.equal(FICHAS.length, 481);
  const claves = BASE.FAMILIAS.map((familia) => familia.clave);
  for (const ficha of FICHAS) {
    assert.ok(claves.includes(ficha.familia), `${ficha.id}: familia ${ficha.familia}`);
    assert.ok(ficha.nivel >= 1 && ficha.nivel <= BASE.RAREZAS.length, `${ficha.id}: nivel ${ficha.nivel}`);
    assert.ok(ficha.tierra === '' || TIERRAS.includes(ficha.tierra), `${ficha.id}: tierra ${ficha.tierra}`);
  }
});

test('las once familias tienen piezas, y «Joyas y amuletos» no se queda con las de otra', () => {
  const cuantas = Object.fromEntries(BASE.FAMILIAS.map((familia) => [familia.clave, FICHAS.filter((ficha) => ficha.familia === familia.clave).length]));
  assert.equal(Object.keys(cuantas).length, 11);
  for (const [clave, numero] of Object.entries(cuantas)) assert.ok(numero >= 5, `${clave}: ${numero}`);
  // Joyas es la familia de lo que no reconoce ninguna otra: que no se cuele ahí algo que claramente es de otra.
  const DE_OTRA = /^(alas|mochila|capa|escudo|peluche|reloj|farol|linterna|br[uú]jula|mapa)\b/i;
  igual(FICHAS.filter((ficha) => ficha.familia === 'joyas' && DE_OTRA.test(ficha.nombre)).map((ficha) => ficha.nombre), []);
  assert.equal(pieza('o24_brujula_dorada').familia, 'guias');
  assert.equal(pieza('hada').familia, 'alas');
  assert.equal(pieza('mago').familia, 'abrigos');
  assert.equal(pieza('o24_sello_de_cera').familia, 'oficios');
});

test('solo las piezas legendarias (los tres niveles más altos) llevan bitácora', () => {
  const conBitacora = FICHAS.filter((ficha) => ficha.conHistoria);
  assert.ok(conBitacora.length >= 20, `con bitácora: ${conBitacora.length}`);
  for (const ficha of FICHAS) assert.equal(ficha.conHistoria, ficha.nivel >= BASE.RAREZAS.indexOf('Legendario') + 1, `${ficha.id}: ${ficha.rareza}`);
  assert.equal(pieza('mago').conHistoria, true);
  assert.equal(pieza('o24_campanilla').conHistoria, false);
});

test('la rueda de las tierras: cada una vence a una sola y solo una la vence', () => {
  igual(BASE.RUEDA.map(([tierra]) => tierra).sort(), [...TIERRAS].sort());
  for (const una of TIERRAS) {
    assert.equal(TIERRAS.filter((otra) => BASE.vence(una, otra)).length, 1, `${una} vence a una`);
    assert.equal(TIERRAS.filter((otra) => BASE.vence(otra, una)).length, 1, `a ${una} la vence una`);
    assert.equal(BASE.vence(una, una), false);
  }
  assert.equal(BASE.vence('', 'isla'), false, 'una pieza sin tierra ni vence ni es vencida');
  assert.equal(BASE.vence('isla', ''), false);
});

test('los textos cortos: cuánto falta, series y plurales', () => {
  assert.equal(BASE.cuantoFalta(30e3), '1 min');
  assert.equal(BASE.cuantoFalta(3 * BASE.HORA), '3 h');
  assert.equal(BASE.cuantoFalta(3 * BASE.HORA + 20 * BASE.MINUTO), '3 h 20 min');
  assert.equal(BASE.cuantoFalta(30 * BASE.DIA), '30 días');
  assert.equal(BASE.enSerie(['a']), 'a');
  assert.equal(BASE.enSerie(['a', 'b', 'c']), 'a, b y c');
  assert.equal(BASE.su('Alas de hada'), 'sus');
  assert.equal(BASE.tu('Brújula dorada'), 'tu');
  assert.equal(BASE.enFrase('Brújula dorada'), 'brújula dorada');
  assert.equal(TESOROS.numeroDe('mago'), TESOROS.numeroDe('mago'));
  assert.notEqual(TESOROS.numeroDe('mago'), TESOROS.numeroDe('hada'));
});

test('la bitácora: solo las legendarias anotan, lleva las cuentas y guarda los renglones más nuevos', () => {
  const base = baseCon({ owned: ['mago', 'o24_campanilla'] });
  base.anota('o24_campanilla', 'viaje', 'aurora');
  assert.equal(base.guardado().bitacora.o24_campanilla, undefined);
  base.anota('mago', 'viaje', 'aurora');
  base.anota('mago', 'duelo', 'Pétalo');
  base.anota('mago', 'mar', 'Luna');
  base.anota('mago', 'sueno', 'Grifito');
  const hoja = base.guardado().bitacora.mago;
  igual({ ...hoja, n: hoja.n.length }, { desde: HOY, u: 1, v: 2, g: 1, s: 1, n: 4 });
  for (let vez = 0; vez < 60; vez++) base.anota('mago', 'eco', 'la Tienda de Magia');
  assert.equal(hoja.n.length, base.RENGLONES);
  assert.equal(hoja.v, 2, 'los renglones que se van no restan viajes');
});

test('cada suceso se cuenta con y sin el nombre que traía', () => {
  const cuenta = (tipo, dato) => BASE.SUCESOS[tipo].cuenta(dato, MDAT.tierras);
  assert.equal(cuenta('viaje', 'aurora'), `Fue de expedición a ${MDAT.tierras.aurora}.`);
  assert.equal(cuenta('viaje', ''), 'Fue de expedición a Mitopía.');
  assert.equal(cuenta('duelo', 'Pétalo'), 'Ganó un duelo contra Pétalo.');
  assert.equal(cuenta('duelo', ''), 'Ganó un duelo.');
  assert.equal(cuenta('eco', ''), 'Despertó en su rincón.');
  assert.equal(cuenta('sueno', ''), 'Un Mitpet soñó con ella y fue su tesoro.');
  assert.equal(cuenta('mar', ''), 'Cruzó el mar en una botella.');
  assert.equal(cuenta('mar', 'Luna'), 'Cruzó el mar en una botella que lanzó Luna.');
  assert.equal(cuenta('anejo', 90), 'Salió de una cápsula del tiempo después de 90 días bajo tierra.');
});

// ------------------------------------------------------------ la maleta

test('la maleta: cada familia tiene su efecto, con tres valores que suben', () => {
  const { EFECTOS, CABEN } = TESOROS.maleta.reglas;
  assert.equal(CABEN, 3);
  igual(Object.keys(EFECTOS).sort(), BASE.FAMILIAS.map((familia) => familia.clave).sort());
  for (const [familia, efecto] of Object.entries(EFECTOS)) {
    assert.equal(efecto.valores.length, 3, familia);
    assert.ok(efecto.valores[0] < efecto.valores[1] && efecto.valores[1] < efecto.valores[2], familia);
    for (const valor of efecto.valores) assert.ok(efecto.dice(valor) && !/undefined/.test(efecto.dice(valor)), `${familia} ${valor}`);
  }
});

test('la maleta: una pieza rinde más en su tierra, si es rara y si es el tesoro del Mitpet, hasta el nivel 3', () => {
  const { nivelDe } = TESOROS.maleta.reglas;
  const comun = pieza('o24_campanilla'), rara = pieza('o24_brujula_dorada');
  assert.equal(nivelDe(comun, 'ninguna', false), 1);
  assert.equal(nivelDe(comun, comun.tierra, false), comun.tierra ? 2 : 1);
  assert.equal(nivelDe(rara, 'ninguna', false), 2);
  assert.equal(nivelDe(rara, 'ninguna', true), 3);
  assert.equal(nivelDe(rara, rara.tierra, true), 3, 'no pasa de 3');
});

test('la maleta: de cada familia cuenta la mejor pieza, y el viaje cambia según lo que lleva', () => {
  const { efectosDe, equipa, relato } = TESOROS.maleta.reglas;
  const fichas = [pieza('hada'), pieza('murcielago'), pieza('r_cohete_escarcha'), pieza('escudo')];
  const efectos = efectosDe(fichas, 'ninguna', () => false);
  igual([...efectos.keys()], ['alas', 'mochilas', 'defensas']);
  assert.equal(efectos.get('alas').ficha.id, 'hada', 'de dos alas cuenta la de más nivel');
  const viaje = { ini: 0, fin: 1000, mp: 2000, com: [], est: false, acc: false };
  equipa(viaje, efectos, ['Paseo', 1000, [1000, 5000]], ['manzana'], azarFijo());
  assert.equal(viaje.fin, 1000 - 10 * efectos.get('alas').valor, 'las alas acortan el viaje');
  const piso = 1000 + 4000 * efectos.get('defensas').valor / 100;
  assert.equal(viaje.mp, Math.round(piso * (100 + efectos.get('mochilas').valor) / 10000) * 100, 'el escudo pone un piso y la mochila suma encima');
  const cuento = relato(efectos, {}, BASE.su, BASE.enFrase);
  assert.match(cuento, /Con sus alas de hada cruzó por el aire/);
  assert.doesNotMatch(cuento, /\{|undefined/);
});

test('la maleta nunca acorta un viaje más de la mitad', () => {
  const { efectosDe, equipa } = TESOROS.maleta.reglas;
  const alas = FICHAS.find((ficha) => ficha.familia === 'alas' && ficha.nivel >= 5), reloj = FICHAS.find((ficha) => ficha.familia === 'relojes' && ficha.nivel >= 5);
  const efectos = efectosDe([alas, reloj], alas.tierra, () => true);
  const viaje = { ini: 0, fin: 1000, mp: 0, com: [] };
  equipa(viaje, efectos, ['Paseo', 1000, [0, 0]], ['manzana'], azarFijo());
  assert.equal(viaje.fin, 500);
});

// ------------------------------------------------------------ los sueños

test('los sueños: se sueña con una pieza de la lista, casi siempre de las comunes', () => {
  const { elige, ESCALONES } = TESOROS.suenos.reglas;
  assert.equal(elige([], 'curiosa', 'isla', azarFijo()), null);
  const azar = azarFijo(7), niveles = [];
  for (let vez = 0; vez < 400; vez++) niveles.push(elige(FICHAS, 'curiosa', 'isla', azar).nivel);
  const comunes = niveles.filter((nivel) => nivel <= ESCALONES[0][0]).length, legendarias = niveles.filter((nivel) => nivel > ESCALONES[1][0]).length;
  assert.ok(comunes > 230 && comunes < 330, `comunes: ${comunes} de 400`);
  assert.ok(legendarias > 3 && legendarias < 50, `de las más raras: ${legendarias} de 400`);
});

test('los sueños: uno nuevo cuando no hay, cuando pasaron sus noches o cuando se cumplió otro día', () => {
  const { tocaOtro, NOCHES, diasEntre } = TESOROS.suenos.reglas;
  const existe = () => true;
  assert.equal(tocaOtro(null, HOY, existe), true);
  assert.equal(tocaOtro({ id: 'x', d: HOY }, HOY, () => false), true, 'la pieza ya no existe en el catálogo');
  assert.equal(tocaOtro({ id: 'x', d: HOY }, HOY, existe), false);
  assert.equal(tocaOtro({ id: 'x', d: '2026-12-25' }, HOY, existe), false);
  assert.equal(tocaOtro({ id: 'x', d: '2026-12-24' }, HOY, existe), true);
  assert.equal(diasEntre('2026-12-24', HOY), NOCHES);
  assert.equal(tocaOtro({ id: 'x', d: '2026-12-26', ok: HOY }, HOY, existe), false, 'cumplido hoy: hoy ya no sueña otra cosa');
  assert.equal(tocaOtro({ id: 'x', d: '2026-12-26', ok: '2026-12-26' }, HOY, existe), true);
});

// ------------------------------------------------------------ dónde se consigue una pieza

test('dónde se consigue una pieza: la tienda que la vende hoy, no la fuente del catálogo', () => {
  const sastreria = { nombre: 'Sastrería de Tuercas', tierra: 'Caldera de Engranes', enlace: 'puesto.html?en=caldera-sastreria-de-tuercas', deVezEnCuando: false };
  const kiko = { nombre: 'Bazar', tierra: 'Centro de Mitopía', enlace: 'bazar.html', deVezEnCuando: true };
  const donde = (fuente, ...tiendas) => baseCon({}, { tiendasDe: (id) => (id === 'capa' ? tiendas : []) }).dondeSeConsigue({ id: 'capa', fuente });
  igual(donde('b:espalda-1', sastreria), { texto: 'Sastrería de Tuercas, en Caldera de Engranes', enlace: sastreria.enlace });
  igual(donde('z', kiko), { texto: 'Bazar, en Centro de Mitopía, el día que llegue a su vitrina', enlace: 'bazar.html' });
  igual(donde('g:arbol'), { texto: 'el misterio del Gran Árbol', enlace: 'misterio.html' });
  assert.equal(donde('g:rueda').enlace, '', 'un premio no tiene tienda a dónde ir');
});

// ------------------------------------------------------------ los rincones

const ECOS = TESOROS.ecos();
const RINCONES = TESOROS.resonancias.reglas.reglasCon(ECOS, MDAT.tierras);

test('los rincones: cada lugar es una página del sitio y cada pieza despierta en uno de su tierra', () => {
  for (const [clave, [pagina, nombre, familias, pasa]] of Object.entries(ECOS.LUGARES)) {
    assert.ok(existsSync(new URL(`${pagina}.html`, SITIO)), `${clave}: no existe ${pagina}.html`);
    assert.ok(nombre && familias.length && pasa.length, clave);
    for (const familia of familias) assert.ok(BASE.FAMILIAS.some((una) => una.clave === familia), `${clave}: familia ${familia}`);
  }
  for (const ficha of FICHAS) {
    const rincon = RINCONES.rinconDe(ficha);
    assert.ok(ECOS.LUGARES[rincon], `${ficha.id}: rincón ${rincon}`);
    if (!ECOS.UNICAS[ficha.id] && ficha.tierra) assert.equal(RINCONES.tierraDe(rincon), ficha.tierra, ficha.id);
    assert.equal(RINCONES.rinconDe(ficha), rincon, 'siempre el mismo');
    const historia = RINCONES.historiaDe(ficha, BASE.tu, BASE.enFrase);
    assert.ok(historia.length > 30 && !/\{|undefined/.test(historia), `${ficha.id}: ${historia}`);
  }
});

test('los rincones: los que son tiendas abren la página de esa tienda', () => {
  const tiendas = MDAT.surtido.tiendas;
  for (const [clave, [pagina]] of Object.entries(ECOS.LUGARES)) if (tiendas[clave]) assert.equal(`${pagina}.html`, tiendas[clave].pagina, clave);
});

test('los rincones: las piezas con historia propia existen y su lugar también', () => {
  for (const [id, [lugar, historia]] of Object.entries(ECOS.UNICAS)) {
    assert.ok(MDAT.acc[id], `${id} no está en el catálogo`);
    assert.ok(ECOS.LUGARES[lugar], `${id}: lugar ${lugar}`);
    assert.ok(historia.length > 30, id);
  }
  for (const familia of BASE.FAMILIAS) assert.ok((ECOS.ARRANQUES[familia.clave] || []).length, `sin arranques para ${familia.clave}`);
});

test('los rincones: en cada tierra hay varios lugares, y las piezas no se amontonan en uno', () => {
  const porLugar = {};
  for (const ficha of FICHAS) porLugar[RINCONES.rinconDe(ficha)] = (porLugar[RINCONES.rinconDe(ficha)] | 0) + 1;
  for (const tierra of TIERRAS) {
    const lugares = RINCONES.lugares.filter((clave) => RINCONES.tierraDe(clave) === tierra);
    assert.ok(lugares.length >= 4, `${tierra}: ${lugares.length} lugares`);
  }
  assert.ok(Math.max(...Object.values(porLugar)) <= 40, `el lugar más lleno tiene ${Math.max(...Object.values(porLugar))} piezas`);
});

// ------------------------------------------------------------ las cápsulas

test('las cápsulas: cuánto llevan, y la marca de añeja nunca baja', () => {
  const { estadoDe, marcaAlSalir, PLAZOS, HOYOS } = TESOROS.capsulas.reglas;
  const DIA = BASE.DIA;
  assert.equal(HOYOS, 3);
  igual(PLAZOS.map(([dias]) => dias), [30, 90, 365]);
  igual(estadoDe({ ini: 0, dias: 30 }, 15 * DIA, DIA), { falta: 15 * DIA, avance: 50 });
  igual(estadoDe({ ini: 0, dias: 30 }, 31 * DIA, DIA), { falta: 0, avance: 100 });
  igual(estadoDe({ ini: 10 * DIA, dias: 30 }, 0, DIA), { falta: 30 * DIA, avance: 0 }, 'un reloj atrasado no la adelanta');
  igual(marcaAlSalir(undefined, 30, 2027), { a: 2027, d: 30 });
  igual(marcaAlSalir({ a: 2026, d: 90 }, 30, 2027), { a: 2026, d: 90 });
  igual(marcaAlSalir({ a: 2026, d: 30 }, 365, 2027), { a: 2027, d: 365 });
});

// ------------------------------------------------------------ el duelo

const DUELO = TESOROS.duelo.reglas;
const { LIGAS, RIVALES } = TESOROS.rivales();
const carta = (nivel, familia = '', tierra = '', mas = {}) => ({ id: `c${nivel}${familia}`, nombre: `Carta ${nivel}`, nivel, familia, tierra, tesoro: false, ...mas });
const lado = (mas = {}) => ({ mas: null, enMano: 0, dado: 0, ...mas });
const ronda = (mia, suya, de = {}) => DUELO.resuelve(mia, suya, { vence: BASE.vence, yo: lado(de.yo), el: lado(de.el) });
const [VENCE, VENCIDA] = (() => { const una = TIERRAS.find((tierra) => TIERRAS.some((otra) => BASE.vence(tierra, otra))); return [una, TIERRAS.find((otra) => BASE.vence(una, otra))]; })();

test('el duelo: las once familias tienen habilidad', () => {
  igual(Object.keys(DUELO.HABILIDADES).sort(), BASE.FAMILIAS.map((familia) => familia.clave).sort());
});

test('el duelo: gana la carta más fuerte; la tierra y el tesoro suman', () => {
  assert.equal(ronda(carta(5), carta(4)).gana, 'yo');
  assert.equal(ronda(carta(4), carta(5)).gana, 'el');
  assert.equal(ronda(carta(4), carta(4)).gana, '');
  assert.equal(ronda(carta(3, '', VENCE), carta(5, '', VENCIDA)).gana, 'yo', 'la ventaja de tierra da 3');
  assert.equal(ronda(carta(3, '', VENCIDA), carta(5, '', VENCE)).el.fuerza, 5 + DUELO.VENTAJA);
  assert.equal(ronda(carta(4, '', '', { tesoro: true }), carta(4)).gana, 'yo');
});

test('el duelo: cada habilidad hace lo que dice', () => {
  igual([ronda(carta(4, 'alas'), carta(4)).gana, ronda(carta(4, 'alas'), carta(4)).como], ['yo', 'vuelo'], 'Vuelo gana los empates');
  assert.equal(ronda(carta(4, 'alas'), carta(4, 'alas')).gana, '', 'dos Vuelos empatan');
  assert.equal(ronda(carta(4, 'mochilas'), carta(4), { yo: { enMano: 2 } }).gana, 'yo', 'Carga suma con cartas en la mano');
  assert.equal(ronda(carta(4, 'mochilas'), carta(4), { yo: { enMano: 0 } }).gana, '', 'y sin cartas no');
  assert.equal(ronda(carta(4, 'luces'), carta(4)).gana, 'yo', 'Deslumbra le quita 1 a la rival');
  assert.equal(ronda(carta(4, 'oficios'), carta(5)).gana, 'yo', 'Maña suma 2 contra una más rara');
  assert.equal(ronda(carta(5, 'oficios'), carta(5)).gana, '', 'y nada contra una igual');
  assert.equal(ronda(carta(4, 'joyas'), carta(5), { yo: { dado: 2 } }).gana, 'yo', 'Suerte suma lo que salga');
  igual([ronda(carta(4, 'abrigos'), carta(5)).gana, ronda(carta(4, 'abrigos'), carta(5)).como], ['', 'aguante'], 'Aguante empata si pierde por 1');
  assert.equal(ronda(carta(4, 'abrigos'), carta(6)).gana, 'el', 'pero no si pierde por 2');
  assert.equal(ronda(carta(4, 'alas'), carta(4, 'defensas')).gana, '', 'Bloqueo quita la habilidad');
  assert.equal(ronda(carta(3, 'alas', VENCE), carta(5, 'defensas', VENCIDA)).gana, 'el', 'y la ventaja de tierra');
  assert.equal(ronda(carta(4), carta(5), { yo: { mas: { por: 'Ánimo', cuanto: 2 } } }).gana, 'yo', 'lo que dejó la carta anterior entra');
});

test('el duelo: lo que una carta deja para la siguiente ronda', () => {
  const juega = (mia, suya) => {
    const duelo = { yo: { mano: [mia], mazo: [carta(1)], puntos: 0, mas: null, ve: false }, el: { mano: [suya], mazo: [carta(1)], puntos: 0, mas: null, ve: false }, ronda: 1, enJuego: 1, ultima: '', ganadoras: [] };
    const fallo = DUELO.juega(duelo, 0, 0, BASE.vence, azarFijo());
    return { duelo, fallo };
  };
  igual(juega(carta(3, 'instrumentos'), carta(2)).duelo.yo.mas, { por: 'Ánimo', cuanto: 2 });
  igual(juega(carta(3, 'juguetes'), carta(6)).duelo.yo.mas, { por: 'Consuelo', cuanto: 3 });
  assert.equal(juega(carta(3, 'juguetes'), carta(2)).duelo.yo.mas, null, 'Consuelo solo si pierde');
  assert.equal(juega(carta(3, 'guias'), carta(2)).duelo.yo.ve, true);
  assert.equal(juega(carta(3, 'guias'), carta(2, 'guias')).duelo.yo.ve, false, 'los dos no pueden esperar a ver al otro');
  const conReloj = juega(carta(3, 'relojes'), carta(2));
  assert.equal(conReloj.fallo.yo.vuelve, true);
  assert.ok([...conReloj.duelo.yo.mano, ...conReloj.duelo.yo.mazo].some((una) => una.familia === 'relojes' && una.volvio), 'vuelve al mazo, marcada');
  assert.equal(juega(carta(3, 'relojes', '', { volvio: true }), carta(2)).fallo.yo.vuelve, false, 'una sola vez');
});

test('el duelo: los empates dejan su punto en la mesa y, con los mismos puntos, gana quien ganó la última', () => {
  const duelo = { yo: { mano: [carta(4), carta(5)], mazo: [], puntos: 0, mas: null, ve: false }, el: { mano: [carta(4), carta(3)], mazo: [], puntos: 0, mas: null, ve: false }, ronda: 1, enJuego: 1, ultima: '', ganadoras: [] };
  assert.equal(DUELO.juega(duelo, 0, 0, BASE.vence, azarFijo()).gana, '');
  assert.equal(duelo.enJuego, 2);
  assert.equal(DUELO.terminado(duelo), '');
  const segunda = DUELO.juega(duelo, 0, 0, BASE.vence, azarFijo());
  igual([segunda.gana, segunda.vale, duelo.yo.puntos, duelo.enJuego], ['yo', 2, 2, 1]);
  assert.equal(DUELO.terminado(duelo), 'yo');
  const parejo = { yo: { mano: [], mazo: [], puntos: 2 }, el: { mano: [], mazo: [], puntos: 2 }, enJuego: 1, ultima: 'el' };
  assert.equal(DUELO.terminado(parejo), 'el');
  assert.equal(DUELO.terminado({ ...parejo, yo: { ...parejo.yo, puntos: 0 }, el: { ...parejo.el, puntos: 0 }, ultima: '' }), 'empate');
});

test('el duelo: el final dice por qué se ganó cuando los puntos quedaron iguales', () => {
  const dice = (mios, suyos, ultima) => ({ ...DUELO.comoTermino({ yo: { puntos: mios }, el: { puntos: suyos }, ultima }, mios > suyos ? 'yo' : mios < suyos ? 'el' : ultima || 'empate', 'Pétalo') });
  igual(dice(4, 1, 'yo'), { titulo: '¡Ganaste 4 a 1!', porque: '' });
  igual(dice(1, 4, 'el'), { titulo: 'Ganó Pétalo, 4 a 1', porque: '' });
  igual(dice(3, 3, 'yo'), { titulo: '¡Ganaste en el desempate!', porque: 'Quedaron 3 a 3 y la última ronda con ganador fue tuya.' });
  igual(dice(3, 3, 'el'), { titulo: 'Ganó Pétalo en el desempate', porque: 'Quedaron 3 a 3 y la última ronda con ganador fue de Pétalo.' });
  igual(dice(0, 0, ''), { titulo: 'Empate', porque: 'Ninguna ronda tuvo ganador.' });
});

test('el duelo: un duelo entero se juega hasta el final con cualquier rival, y siempre termina', () => {
  const mias = DUELO.armaSolo(['hada', 'murcielago', 'r_cohete_escarcha', 'o24_brujula_dorada', 'e24_peluche_oso', 'escudo', 'o24_campanilla', 'o24_regadera'].map((id) => DUELO.cartaDe(pieza(id))), LIGAS[1].peso);
  for (const rival of RIVALES) {
    const azar = azarFijo(TESOROS.numeroDe(rival.clave));
    const duelo = DUELO.empieza(mias, DUELO.mazoDe(rival, FICHAS, TESOROS.numeroDe), azar);
    let rondas = 0;
    while (!DUELO.terminado(duelo)) {
      const suya = DUELO.eligeRival(duelo, rival.astucia, BASE.vence, azar, null);
      assert.ok(suya >= 0 && suya < duelo.el.mano.length, `${rival.nombre}: eligió la carta ${suya}`);
      DUELO.juega(duelo, 0, suya, BASE.vence, azar);
      assert.ok(++rondas <= DUELO.MAZO + 2, `${rival.nombre}: el duelo no termina`);
    }
    assert.ok(['yo', 'el', 'empate'].includes(DUELO.terminado(duelo)), rival.nombre);
  }
});

test('el duelo: el mazo que se arma solo cabe en la liga y reparte el peso', () => {
  const todas = FICHAS.map((ficha) => DUELO.cartaDe(ficha));
  for (const liga of LIGAS) {
    const mazo = DUELO.armaSolo(todas, liga.peso);
    assert.equal(mazo.length, DUELO.MAZO, liga.nombre);
    assert.ok(DUELO.cabe(mazo, liga.peso), `${liga.nombre}: pesa ${DUELO.pesoDe(mazo)}`);
    assert.ok(DUELO.pesoDe(mazo) >= liga.peso - 1, `${liga.nombre}: aprovecha el tope (${DUELO.pesoDe(mazo)} de ${liga.peso})`);
    const niveles = mazo.map((una) => una.nivel);
    assert.ok(Math.max(...niveles) - Math.min(...niveles) <= 2, `${liga.nombre}: ${niveles}`);
  }
  assert.equal(DUELO.pesoDe([]), DUELO.MAZO, 'un mazo vacío son seis cartas de práctica');
  assert.equal(DUELO.cabe(todas.slice(0, 7), 99), false, 'no caben siete cartas');
});

test('el duelo: los doce rivales tienen retrato, liga y un mazo de seis cartas del catálogo que cabe en su liga', () => {
  assert.equal(RIVALES.length, 12);
  igual(LIGAS.map((liga) => RIVALES.filter((rival) => rival.liga === liga.clave).length), [4, 4, 4]);
  for (const rival of RIVALES) {
    const liga = LIGAS.find((una) => una.clave === rival.liga);
    assert.ok(existsSync(new URL(`img/tenderos22/${rival.clave}-retrato.webp`, SITIO)), `${rival.nombre}: sin retrato`);
    assert.ok(TIERRAS.includes(rival.tierra), rival.nombre);
    const mazo = DUELO.mazoDe(rival, FICHAS, TESOROS.numeroDe);
    assert.equal(new Set(mazo.map((una) => una.id)).size, DUELO.MAZO, `${rival.nombre}: cartas repetidas`);
    igual(mazo.map((una) => una.nivel), rival.niveles, rival.nombre);
    assert.ok(DUELO.cabe(mazo, liga.peso), `${rival.nombre}: pesa ${DUELO.pesoDe(mazo)} y su liga deja ${liga.peso}`);
    igual(DUELO.mazoDe(rival, FICHAS, TESOROS.numeroDe).map((una) => una.id), mazo.map((una) => una.id), 'siempre el mismo mazo');
    for (const frase of [rival.saluda, rival.gana, rival.pierde]) assert.ok(frase && frase.length > 8, rival.nombre);
  }
});

test('el duelo: el premio de la liga se paga una vez por rival; después, tres victorias al día', () => {
  const [plaza] = LIGAS;
  assert.equal(DUELO.premioDe(plaza, false, 0), plaza.premio);
  assert.equal(DUELO.premioDe(plaza, false, 5), plaza.premio, 'la primera vez no depende de lo pagado hoy');
  assert.equal(DUELO.premioDe(plaza, true, 0), plaza.diario);
  assert.equal(DUELO.premioDe(plaza, true, DUELO.PAGADOS_AL_DIA - 1), plaza.diario);
  assert.equal(DUELO.premioDe(plaza, true, DUELO.PAGADOS_AL_DIA), 0);
  assert.ok(LIGAS.every((liga, lugar) => !lugar || (liga.peso > LIGAS[lugar - 1].peso && liga.premio > LIGAS[lugar - 1].premio)));
});

// ------------------------------------------------------------ las botellas

const BOTELLAS = TESOROS.botellas.reglas;
const SABE = {
  conHistoria: true, sucesos: BASE.SUCESOS, tierras: MDAT.tierras, renglones: BASE.RENGLONES, plazos: [30, 90, 365],
  rivales: RIVALES.map((rival) => rival.nombre), lugares: Object.values(ECOS.LUGARES).map((lugar) => lugar[1]),
};

test('las botellas: la carta viaja sin los nombres que alguien escribió', () => {
  const hoja = { desde: '2026-12-01', u: 2, v: 3, g: 1, s: 1, n: [['2026-12-20', 'viaje', 'aurora'], ['2026-12-21', 'sueno', 'Grifito'], ['2026-12-22', 'mar', 'Luna'], ['2026-12-23', 'duelo', 'Pétalo']] };
  igual(BOTELLAS.cartaDe(hoja, { a: 2026, d: 90 }), {
    a: [2026, 90], h: { u: 2, v: 3, g: 1, s: 1, n: [['2026-12-20', 'viaje', 'aurora'], ['2026-12-21', 'sueno', ''], ['2026-12-22', 'mar', ''], ['2026-12-23', 'duelo', 'Pétalo']] },
  });
  igual(BOTELLAS.cartaDe(undefined, undefined), {});
  assert.equal(hoja.n[1][2], 'Grifito', 'la bitácora de quien lanza no se toca');
});

test('las botellas: una carta que hizo este sitio se lee completa', () => {
  const hoja = { u: 2, v: 3, g: 1, s: 1, n: [['2026-12-20', 'viaje', 'aurora'], ['2026-12-21', 'eco', SABE.lugares[0]], ['2026-12-23', 'duelo', 'Pétalo'], ['2026-12-24', 'anejo', 90]] };
  const leida = BOTELLAS.leeLaCarta(JSON.parse(JSON.stringify(BOTELLAS.cartaDe(hoja, { a: 2026, d: 90 }))), SABE);
  igual(leida, { marca: { a: 2026, d: 90 }, hoja: { u: 2, v: 3, g: 1, s: 1, n: hoja.n } });
});

test('las botellas: de una carta ajena solo se guarda lo que este sitio conoce', () => {
  const mala = {
    a: [1999, 90],
    h: { u: 5000, v: -3, g: 'muchos', s: 'x', n: [['2026-12-01', 'viaje', '<b>'], ['hoy', 'viaje', 'aurora'], ['2026-12-02', 'duelo', 'Nadie'], ['2026-12-03', 'eco', '<script>'], ['2026-12-04', 'sueno', 'Grosería'],
      ['2026-12-05', 'mar', 'Grosería'], ['2026-12-06', 'anejo', 7], ['2026-12-07', 'constructor', 'x'], ['2026-12-08', '__proto__', 'x'], 7, null, 'texto', { 0: '2026-12-09', 1: 'viaje' }] },
  };
  igual(BOTELLAS.leeLaCarta(mala, SABE), {
    marca: null,
    hoja: { u: 99, v: 0, g: 0, s: 1, n: [['2026-12-01', 'viaje', ''], ['2026-12-02', 'duelo', ''], ['2026-12-03', 'eco', ''], ['2026-12-04', 'sueno', ''], ['2026-12-05', 'mar', '']] },
  });
  for (const basura of [null, undefined, 7, 'texto', [], { a: 'x', h: 7 }, { a: [2026], h: [] }]) {
    igual(BOTELLAS.leeLaCarta(basura, { ...SABE, conHistoria: false }), { marca: null, hoja: null }, JSON.stringify(basura));
  }
  igual(BOTELLAS.leeLaCarta({ a: [2026, 30], h: { u: 2, n: [] } }, { ...SABE, conHistoria: false }), { marca: { a: 2026, d: 30 }, hoja: null }, 'una pieza común no trae bitácora');
  const larga = { h: { n: Array.from({ length: 300 }, () => ['2026-12-01', 'viaje', 'aurora']) } };
  assert.equal(BOTELLAS.leeLaCarta(larga, SABE).hoja.n.length, BASE.RENGLONES);
});

test('las botellas: un habitante manda algo de rareza parecida, casi siempre igual', () => {
  const azar = azarFijo(3), cambios = { '-1': 0, 0: 0, 1: 0 };
  for (let vez = 0; vez < 1000; vez++) cambios[BOTELLAS.nivelDelVecino(5, azar()) - 5]++;
  assert.ok(cambios[0] > 540 && cambios[0] < 660, `igual: ${cambios[0]}`);
  assert.ok(cambios[-1] > cambios[1], 'más veces baja que sube: el mar no es una máquina de subir rareza');
  assert.equal(BOTELLAS.nivelDelVecino(1, 0.7), 1, 'no baja del nivel 1');
  assert.equal(BOTELLAS.nivelDelVecino(11, 0.99), 11, 'ni sube del 11');
  assert.equal(BOTELLAS.REPARTO.reduce((suma, [, parte]) => suma + parte, 0), 100);
});

test('las botellas: si no hay pieza de ese nivel, la del más cercano, primero hacia abajo', () => {
  const fichas = [{ id: 'a', nivel: 2 }, { id: 'b', nivel: 5 }, { id: 'c', nivel: 5 }, { id: 'd', nivel: 9 }];
  const azar = azarFijo();
  assert.ok(['b', 'c'].includes(BOTELLAS.eligeDelVecino(fichas, 5, azar).id));
  assert.equal(BOTELLAS.eligeDelVecino(fichas, 3, azar).id, 'a');
  assert.ok(['b', 'c'].includes(BOTELLAS.eligeDelVecino(fichas, 7, azar).id), 'a dos niveles hay una abajo y otra arriba: gana la de abajo');
  assert.equal(BOTELLAS.eligeDelVecino(fichas, 8, azar).id, 'd');
  assert.equal(BOTELLAS.eligeDelVecino(fichas, 11, azar).id, 'd');
  assert.equal(BOTELLAS.eligeDelVecino([], 5, azar), null);
});

test('las botellas: tres al día, y cada frase de nota es corta', () => {
  assert.equal(BOTELLAS.lanzadasHoy({ dia: HOY, hoy: 2 }, HOY), 2);
  assert.equal(BOTELLAS.lanzadasHoy({ dia: '2026-12-26', hoy: 3 }, HOY), 0);
  assert.equal(BOTELLAS.lanzadasHoy({}, HOY), 0);
  assert.equal(BOTELLAS.AL_DIA, 3);
  assert.equal(BOTELLAS.NOTAS[0], '');
  assert.ok(BOTELLAS.NOTAS.length - 1 <= 12, 'el servidor guarda la nota como un número del 0 al 12');
  for (const nota of BOTELLAS.NOTAS.slice(1)) assert.ok(nota.length >= 10 && nota.length <= 60, nota);
});

// ------------------------------------------------------------ el bloque del portal: lo que vale una pieza

const REGLAS_DEL_MEDIDOR = JSON.parse(readFileSync(new URL('datos/medidor.json', MEDIDOR), 'utf8'));
const TOPE = REGLAS_DEL_MEDIDOR.tope;

/** El módulo del medidor del día como queda en portal.js: con sus reglas puestas. */
function elMedidor() {
  const HUECO_DE_LAS_REGLAS = '/*REGLAS_DEL_MEDIDOR*/null';
  const fuente = readFileSync(new URL('recursos/medidor.portal.js', MEDIDOR), 'utf8');
  assert.ok(fuente.includes(HUECO_DE_LAS_REGLAS), 'el módulo del medidor ya no trae el hueco de sus reglas');
  return fuente.replace(HUECO_DE_LAS_REGLAS, JSON.stringify(REGLAS_DEL_MEDIDOR));
}

const sinUso = () => null;

/**
 * El bloque, armado como dentro de portal.js, con lo que ahí toma del portal. `c` es la partida; `cuenta`, `pagina`,
 * `ventana` y `documento` son los de la página donde corre; `doble`, por cuánto se multiplica hoy un premio.
 */
function portalCon(c, { cuenta = 'cuenta', pagina = 'inicio', ventana = {}, documento = { readyState: 'loading', addEventListener: sinUso }, doble = 1, pintores = {}, laPaginaFallo = sinUso } = {}) {
  const fuente = `${elMedidor()}\n${readFileSync(new URL('arranque.portal.js', RECURSOS), 'utf8')}`;
  const precio = (clave) => Math.max(1000, (MDAT.acc[clave.slice(4)] || [0, 0, 0])[2]);
  const leeLaPartida = () => 'leída', deFabrica = (cual, fabrica) => fabrica;
  const cuerpo = `${fuente}\nreturn { valor: (clave) => ft(clave), lee: () => kt(), historia: $tesorosHistoria, ejemplares: $tesorosEjemplares, alVolver: $tesorosAlVolver, cobraDelDia: $tesorosCobraDelDia, yaPintaron: $tesorosYaPintaron };`;
  return new Function('c', 'ft', 'kt', 'window', 'z', 'x', 'h', '$tt', '_', 'A', 'R', 'p', 'O', 'b', 'q', 'D', 'X', 'K', 'ne', 'ke', 'xe', 'qe', 'se', 'Te', 'fe', 'W', 'je', 'fa', 'Le', 'S', 'M', '$palanca', '$porDoble', '$laPaginaFallo', cuerpo)(
    c, precio, leeLaPartida, ventana, documento, cuenta, MDAT, MDAT.tierras, pagina, '', new URLSearchParams(), sinUso, sinUso, String, String, () => HOY, azarFijo, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, sinUso, {}, pintores, deFabrica, () => doble, laPaginaFallo);
}

const partidaCon = (tesoros, mas = {}) => ({ owned: ['mago'], pets: [], cajaFuerte: {}, tienda: { stock: {} }, clasico: { tesoros }, ...mas });
const DE_CATALOGO = MDAT.acc.mago[2];

test('el valor: una pieza sin historia vale lo de catálogo, y lo que no es accesorio no cambia', () => {
  const portal = portalCon(partidaCon({}));
  assert.equal(portal.valor('acc:mago'), DE_CATALOGO);
  assert.equal(portal.valor('com:manzana'), 1000);
  igual({ ...portal.historia('mago') }, { puntos: 0, grado: '', porHistoria: 0, porAnejo: 0, masValor: 0 });
});

test('el valor: los puntos de historia dan el grado, y el grado y lo añejo suman', () => {
  const hoja = (v, g, u) => ({ desde: HOY, u, v, g, n: [] });
  const con = (tesoros) => portalCon(partidaCon(tesoros));
  igual({ ...con({ bitacora: { mago: hoja(4, 0, 1) } }).historia('mago') }, { puntos: 4, grado: '', porHistoria: 0, porAnejo: 0, masValor: 0 });
  assert.equal(con({ bitacora: { mago: hoja(5, 0, 1) } }).historia('mago').grado, 'con historia');
  assert.equal(con({ bitacora: { mago: hoja(3, 2, 3) } }).historia('mago').puntos, 3 + 2 * 2 + 2 * 2, 'viajes, duelos y dueños anteriores');
  assert.equal(con({ bitacora: { mago: hoja(15, 0, 1) } }).historia('mago').grado, 'célebre');
  assert.equal(con({ bitacora: { mago: hoja(0, 15, 1) } }).historia('mago').grado, 'de leyenda');
  const completa = con({ bitacora: { mago: { ...hoja(3, 1, 1), s: 1 } }, ecos: { mago: HOY }, anejo: { mago: { a: 2026, d: 30 } } });
  igual({ ...completa.historia('mago') }, { puntos: 3 + 2 + 3 * 3, grado: 'con historia', porHistoria: 10, porAnejo: 10, masValor: 20 });
  assert.equal(completa.valor('acc:mago'), Math.round(DE_CATALOGO * 1.2 / 100) * 100);
  assert.equal(con({ anejo: { mago: { a: 2026, d: 365 } } }).valor('acc:mago'), DE_CATALOGO * 2, 'un año bajo tierra la hace valer el doble');
});

test('el valor: las marcas son de un solo ejemplar; con dos iguales, los dos valen lo de catálogo', () => {
  const anejo = { mago: { a: 2026, d: 365 } };
  assert.equal(portalCon(partidaCon({ anejo }, { cajaFuerte: { 'acc:mago': 1 } })).valor('acc:mago'), DE_CATALOGO);
  assert.equal(portalCon(partidaCon({ anejo }, { tienda: { stock: { 'acc:mago': { n: 1 } } } })).valor('acc:mago'), DE_CATALOGO);
  assert.equal(portalCon(partidaCon({ anejo, capsulas: [{ id: 'mago', ini: 0, dias: 30 }] })).valor('acc:mago'), DE_CATALOGO);
  const enLaTienda = portalCon(partidaCon({ anejo }, { owned: [], tienda: { stock: { 'acc:mago': { n: 1 } } } }));
  assert.equal(enLaTienda.ejemplares('mago'), 1);
  assert.equal(enLaTienda.valor('acc:mago'), DE_CATALOGO * 2, 'el único ejemplar, puesto a la venta, conserva su valor');
});

test('las marcas de una pieza se van cuando ya no queda ningún ejemplar', () => {
  const tesoros = { anejo: { mago: { a: 2026, d: 30 }, hada: { a: 2026, d: 30 } }, bitacora: { mago: { u: 1, v: 1, g: 0, n: [] } }, descanso: { hada: 1 }, ecos: { hada: HOY } };
  const portal = portalCon(partidaCon(tesoros));
  assert.equal(portal.lee(), 'leída', 'leer la partida sigue devolviendo lo mismo');
  igual(tesoros, { anejo: { mago: { a: 2026, d: 30 } }, bitacora: { mago: { u: 1, v: 1, g: 0, n: [] } }, descanso: {}, ecos: { hada: HOY } },
    'se van las marcas de la que ya no tienes; lo que despertaste queda en tu libro');
});

test('al volver de un viaje, la maleta sube el ánimo sin pasar de 100', () => {
  const portal = portalCon(partidaCon({}));
  const criatura = { needs: { f: 90, e: 10, h: 50 } };
  portal.alVolver(criatura, { animo: { f: 30, e: 20, x: 5 } });
  igual(criatura.needs, { f: 100, e: 30, h: 50 });
  portal.alVolver(criatura, {});
  igual(criatura.needs, { f: 100, e: 30, h: 50 });
});

test('un premio de todos los días entra al medidor del día: paga lo que quepa y no gasta las partidas con experiencia', () => {
  const JUEGO = 'duelo-de-tesoros', YA_PAGADO = TOPE - 700;
  const partida = partidaCon({}, { coins: 100 });
  partida.clasico.medidor = { d: HOY, n: YA_PAGADO, p: 4, j: { lava: YA_PAGADO } };
  const portal = portalCon(partida);
  assert.equal(portal.cobraDelDia(JUEGO, 500), 500);
  igual(partida.clasico.medidor, { d: HOY, n: TOPE - 200, p: 4, j: { lava: YA_PAGADO, [JUEGO]: 500 } });
  assert.equal(portal.cobraDelDia(JUEGO, 500), 200, 'ya solo cabían 200');
  assert.equal(portal.cobraDelDia(JUEGO, 500), 0, 'con el medidor lleno no paga');
  assert.equal(partida.coins, 100 + 700);
  igual(partida.clasico.medidor, { d: HOY, n: TOPE, p: 4, j: { lava: YA_PAGADO, [JUEGO]: 700 } });
});

test('en un día de premio doble paga el doble, y al medidor le cabe el doble', () => {
  const partida = partidaCon({}, { coins: 0 });
  partida.clasico.medidor = { d: HOY, n: TOPE, p: 0, j: { lava: TOPE } };
  assert.equal(portalCon(partida, { doble: 2 }).cobraDelDia('duelo-de-tesoros', 500), 1000);
  assert.equal(partida.coins, 1000);
});

test('el medidor de ayer no cuenta hoy', () => {
  const partida = partidaCon({}, { coins: 0 });
  partida.clasico.medidor = { d: '2026-12-26', n: TOPE, p: 30, j: { lava: TOPE } };
  assert.equal(portalCon(partida).cobraDelDia('duelo-de-tesoros', 1500), 1500);
  igual(partida.clasico.medidor, { d: HOY, n: 1500, p: 0, j: { 'duelo-de-tesoros': 1500 } });
  assert.equal(partida.coins, 1500);
});

// ------------------------------------------------------------ el bloque del portal: cuándo se muestra la página

/**
 * Un documento que apunta lo que el bloque le pide (guiones y hoja) y se lo entrega, o no, un instante después.
 * `termina()` hace lo que el navegador al acabar de leer la página.
 */
function documentoDeMentira({ llegan = true } = {}) {
  const escuchas = [], pedidos = [];
  const entrega = (nodo) => (llegan || !nodo.src ? nodo.onload() : nodo.onerror());
  return {
    readyState: 'loading',
    pedidos,
    addEventListener: (_evento, escucha) => { escuchas.push(escucha); },
    createElement: () => ({}),
    documentElement: { getAttribute: sinUso },
    head: { appendChild(nodo) { pedidos.push(nodo.src || nodo.href); queueMicrotask(() => entrega(nodo)); } },
    termina() { escuchas.forEach((escucha) => escucha()); },
  };
}

/** El bloque en una página, con una partida que no tiene avisos pendientes: solo pide lo de esa página. */
function arranca(pagina, { cuenta = 'cuenta', llegan = true, pintores = { criatura: sinUso } } = {}) {
  const pintados = [], fallas = [];
  const ventana = { MITOPIA_TESOROS: { base: () => ({}), suenos: () => { pintados.push('suenos'); } } };
  const documento = documentoDeMentira({ llegan });
  const portal = portalCon(partidaCon({ cuenta: 1 }), { cuenta, pagina, ventana, documento, pintores, laPaginaFallo: (error) => fallas.push(error) });
  documento.termina();
  return { yaPintaron: portal.yaPintaron, pedidos: documento.pedidos, pintados, fallas };
}

test('la página se muestra cuando los tesoros de esa página ya pintaron lo suyo', async () => {
  const { yaPintaron, pedidos, pintados } = arranca('criatura');
  igual(pintados, [], 'los módulos llegan después, no en el mismo instante');
  await yaPintaron;
  igual(pintados, ['suenos']);
  assert.ok(pedidos.some((pedido) => pedido.endsWith('suenos.js')) && pedidos.some((pedido) => pedido.endsWith('base.js')), pedidos.join(' '));
});

test('la página no se queda esperando: se muestra aunque un módulo no llegue, sin cuenta o sin nada que pedir', async (t) => {
  const quejas = t.mock.method(console, 'error', sinUso);
  const sinLlegar = arranca('criatura', { llegan: false });
  await sinLlegar.yaPintaron;
  igual(sinLlegar.pintados, []);
  assert.equal(quejas.mock.callCount(), 1, 'el tropiezo queda apuntado en la consola');
  igual(sinLlegar.fallas, [], 'lo demás de la página sí está: no se da por perdida');

  const enteraDeTesoros = arranca('duelo', { llegan: false });
  await enteraDeTesoros.yaPintaron;
  assert.equal(enteraDeTesoros.fallas.length, 1, 'si la página entera es de ellos, se explica');

  const deVisita = arranca('criatura', { cuenta: null });
  await deVisita.yaPintaron;
  igual(deVisita.pedidos, [], 'de visita no se pide nada');

  const sinTesoros = arranca('inicio');
  await sinTesoros.yaPintaron;
  igual(sinTesoros.pedidos, []);
});
