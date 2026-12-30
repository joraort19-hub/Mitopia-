// Pruebas de unidad de la Trenza, con Node:  node --test herramientas/trenza/pruebas/*.test.mjs
//   las reglas (recursos/trenza/reglas.js) y lo que cambia cada día (recursos/trenza/dia.js) sobre la historia de verdad
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NUDOS } from '../../../trenza/indice.js';
import * as dia from '../recursos/trenza/dia.js';
import * as reglas from '../recursos/trenza/reglas.js';

const { HILOS, PREMIO, EXPERIENCIA } = reglas, HOY = '2027-01-10';
const [PRIMERO, SEGUNDO] = NUDOS, PUNTA = NUDOS.at(-1), DEMAS = NUDOS.slice(0, -1);

/** Un portal de mentira: tiene esos objetos y apunta lo que le piden. */
function portalCon(objetos = [], trenza = null, conCuenta = true) {
  const partida = { clasico: trenza ? { trenza } : {} }, hecho = { mitopuntos: 0, experiencia: 0, diario: [], guardados: 0 };
  return {
    hecho,
    objetos,
    dia: HOY,
    partida: () => (conCuenta ? partida : null),
    hoy() { return this.dia; },
    tiene: (id) => objetos.includes(id),
    guarda: () => { hecho.guardados++; },
    paga: (mitopuntos) => { hecho.mitopuntos += mitopuntos; },
    experiencia: (puntos) => { hecho.experiencia += puntos; return []; },
    diario: (renglon) => hecho.diario.push(renglon),
  };
}
const guardado = (portal) => reglas.guardadoDe(portal.partida());
const conVersiones = (nudos) => ({ versiones: Object.fromEntries(nudos.map(({ id }) => [id, 'rce'])) });
const conApretados = (nudos) => ({ ...conVersiones(nudos), nudos: Object.fromEntries(nudos.map(({ id }) => [id, HOY])) });

test('leer lo guardado no le cambia nada a la partida, y lo descompuesto no estorba', () => {
  const portal = portalCon();
  guardado(portal).nudos.x = HOY;
  assert.deepEqual(portal.partida(), { clasico: {} });
  const roto = reglas.guardadoDe({ clasico: { trenza: { nudos: 7, versiones: null, memorias: 'x', hilitos: -3, cabos: [] } } });
  assert.deepEqual(roto, { nudos: {}, versiones: {}, secretos: {}, memorias: [], hilitos: 0, cabos: { d: '', r: '', n: 0 } });
  assert.deepEqual(reglas.guardadoDe(null).nudos, {});
});

test('una versión se abre con un objeto de su hilo, y sin él, con un hilito', () => {
  const portal = portalCon([SEGUNDO.objetos.raiz[0]], { hilitos: 1 }), mio = guardado(portal);
  assert.deepEqual(HILOS.map((hilo) => reglas.comoSeAbre(portal, mio, SEGUNDO, hilo)), ['objeto', 'hilito', 'hilito']);
  assert.deepEqual(HILOS.map((hilo) => reglas.comoSeAbre(portal, mio, PRIMERO, hilo)), ['prestado', 'prestado', 'prestado']);
  assert.ok(reglas.abreLaVersion(portal, mio, SEGUNDO, 'raiz').nueva);
  assert.equal(mio.hilitos, 1);
  assert.ok(reglas.abreLaVersion(portal, mio, SEGUNDO, 'chispa').nueva);
  assert.equal(mio.hilitos, 0);
  assert.equal(reglas.comoSeAbre(portal, mio, SEGUNDO, 'engrane'), '');
  assert.ok(!reglas.abreLaVersion(portal, mio, SEGUNDO, 'engrane').nueva);
  assert.ok(!reglas.abreLaVersion(portal, mio, SEGUNDO, 'raiz').nueva, 'la misma versión se pagó dos veces');
  assert.equal(portal.hecho.mitopuntos, 2 * PREMIO.version);
  assert.deepEqual(guardado(portal).versiones, { [SEGUNDO.id]: 'rc' });
});

test('lo que abrió un objeto se queda abierto aunque el objeto se vaya', () => {
  const portal = portalCon([SEGUNDO.objetos.raiz[0]]), mio = guardado(portal);
  reglas.abreLaVersion(portal, mio, SEGUNDO, 'raiz');
  portal.objetos.length = 0;
  assert.equal(reglas.comoSeAbre(portal, mio, SEGUNDO, 'raiz'), 'oida');
});

test('un nudo se aprieta con las tres versiones, una sola vez', () => {
  const portal = portalCon([], { versiones: { [SEGUNDO.id]: 'rc' } }), mio = guardado(portal);
  assert.ok(!reglas.aprieta(portal, mio, SEGUNDO, NUDOS).nuevo);
  mio.versiones[SEGUNDO.id] = 'rce';
  const hecho = reglas.aprieta(portal, mio, SEGUNDO, NUDOS);
  assert.deepEqual([hecho.nuevo, hecho.tierra, hecho.fin, hecho.mitopuntos], [true, false, false, PREMIO.nudo]);
  assert.ok(!reglas.aprieta(portal, mio, SEGUNDO, NUDOS).nuevo);
  assert.deepEqual([portal.hecho.mitopuntos, portal.hecho.experiencia, portal.hecho.diario.length], [PREMIO.nudo, EXPERIENCIA.nudo, 1]);
});

test('el último nudo de una tierra da lo de la tierra, y la punta, lo del final', () => {
  const deLaTierra = DEMAS.filter(({ tierra }) => tierra === SEGUNDO.tierra), falta = deLaTierra.at(-1);
  const portal = portalCon([], { ...conApretados(deLaTierra.slice(0, -1)), ...conVersiones(deLaTierra) });
  const hecho = reglas.aprieta(portal, guardado(portal), falta, NUDOS);
  assert.deepEqual([hecho.tierra, hecho.mitopuntos], [true, PREMIO.nudo + PREMIO.tierra]);

  const casi = portalCon([], { ...conApretados(DEMAS), ...conVersiones(NUDOS) }), mio = guardado(casi);
  assert.ok(reglas.seAbre(mio, PUNTA, NUDOS));
  assert.equal(reglas.elQueSigue(casi, mio, NUDOS), PUNTA);
  const final = reglas.aprieta(casi, mio, PUNTA, NUDOS);
  assert.deepEqual([final.fin, final.tierra, final.mitopuntos], [true, false, PREMIO.nudo + PREMIO.fin]);
  assert.equal(reglas.elQueSigue(casi, mio, NUDOS), null);
});

test('la punta no se abre mientras falte un nudo', () => {
  const mio = reglas.guardadoDe({ clasico: { trenza: conApretados(DEMAS.slice(1)) } });
  assert.ok(!reglas.seAbre(mio, PUNTA, NUDOS));
  assert.ok(DEMAS.every((nudo) => reglas.seAbre(mio, nudo, NUDOS)));
});

test('el que sigue es el que más se puede abrir con lo que ya se tiene', () => {
  const quinto = NUDOS[4], portal = portalCon(HILOS.map((hilo) => quinto.objetos[hilo][0]));
  assert.equal(reglas.elQueSigue(portal, guardado(portal), NUDOS), PRIMERO, 'con empate va el más viejo');
  assert.equal(reglas.elQueSigue(portal, reglas.guardadoDe({ clasico: { trenza: conApretados([PRIMERO]) } }), NUDOS), quinto);
});

test('el secreto pide el nudo apretado y tres objetos de cada hilo', () => {
  const tres = HILOS.flatMap((hilo) => SEGUNDO.objetos[hilo].slice(0, reglas.PARA_EL_DOBLE));
  const sinApretar = portalCon(tres);
  assert.ok(!reglas.seLeeElSecreto(sinApretar, guardado(sinApretar), SEGUNDO));
  const faltaUno = portalCon(tres.slice(1), conApretados([SEGUNDO]));
  assert.deepEqual(reglas.faltanParaElDoble(faltaUno, SEGUNDO), { raiz: 1, chispa: 0, engrane: 0 });
  assert.ok(!reglas.leeElSecreto(faltaUno, guardado(faltaUno), SEGUNDO).nuevo);
  const portal = portalCon(tres, conApretados([SEGUNDO])), mio = guardado(portal);
  assert.equal(reglas.leeElSecreto(portal, mio, SEGUNDO).mitopuntos, PREMIO.secreto);
  assert.ok(!reglas.leeElSecreto(portal, mio, SEGUNDO).nuevo);
  portal.objetos.length = 0;
  assert.ok(reglas.seLeeElSecreto(portal, mio, SEGUNDO), 'el secreto leído se perdió al irse los objetos');
});

test('cada objeto cuenta lo suyo una vez, y solo a quien lo tiene', () => {
  const [id, ajeno] = SEGUNDO.objetos.raiz, portal = portalCon([id]), mio = guardado(portal);
  assert.deepEqual(reglas.porContar(portal, mio, NUDOS), [id]);
  assert.ok(!reglas.oyeLaMemoria(portal, mio, ajeno).nueva);
  assert.equal(reglas.oyeLaMemoria(portal, mio, id).mitopuntos, PREMIO.memoria);
  assert.ok(!reglas.oyeLaMemoria(portal, mio, id).nueva);
  assert.deepEqual(reglas.porContar(portal, mio, NUDOS), []);
});

test('los tres cabos de un día hacen un hilito, y al otro día hay otros tres', () => {
  const portal = portalCon(), mio = guardado(portal);
  assert.deepEqual(['quien', 'donde', 'cual', 'cual'].map((cabo) => reglas.recogeElCabo(portal, mio, cabo)).map(({ nuevo, hilito }) => [nuevo, hilito]),
    [[true, false], [true, false], [true, true], [false, false]]);
  portal.dia = '2027-01-11';
  assert.deepEqual(reglas.losRecogidos(mio, portal.hoy()), { quien: false, donde: false, cual: false });
  assert.ok(reglas.recogeElCabo(portal, mio, 'quien').nuevo);
  assert.deepEqual([mio.hilitos, mio.cabos.n, mio.cabos.r, portal.hecho.mitopuntos], [1, 4, 'q', 4 * PREMIO.cabo]);
});

test('de visita se juega y no se guarda ni se paga nada', () => {
  const portal = portalCon([], null, false), mio = reglas.guardadoDe(null);
  for (const hilo of HILOS) assert.ok(reglas.abreLaVersion(portal, mio, PRIMERO, hilo).nueva);
  assert.ok(reglas.aprieta(portal, mio, PRIMERO, NUDOS).nuevo);
  assert.ok(!reglas.recogeElCabo(portal, mio, 'quien').nuevo);
  assert.deepEqual([portal.hecho.mitopuntos, portal.hecho.guardados, portal.hecho.diario.length], [0, 0, 0]);
});

test('los cabos de cualquier día de dos años se pueden contestar, y con una sola respuesta', () => {
  const objetosDe = ({ objetos }) => Object.values(objetos).flat(), conId = (id) => NUDOS.find((nudo) => nudo.id === id), distintos = new Set();
  for (let paso = 0; paso < 730; paso++) {
    const fecha = new Date(Date.UTC(2026, 11, 30 + paso)).toISOString().slice(0, 10);
    const quien = dia.elCaboDeQuien(fecha, NUDOS), donde = dia.elCaboEscondido(fecha, NUDOS), cual = dia.elCaboDeCual(fecha, NUDOS);
    assert.deepEqual(quien.entre.filter((id) => conId(quien.nudo).quienes.includes(id)), [quien.quien], `${fecha}: quién`);
    assert.deepEqual(donde.entre.filter((lugar) => conId(donde.nudo).lugares.includes(lugar)), [donde.lugar], `${fecha}: dónde`);
    assert.deepEqual(cual.entre.filter((id) => !objetosDe(conId(cual.nudo)).includes(id)), [cual.cual], `${fecha}: cuál`);
    assert.deepEqual([quien, donde, cual].map(({ entre }) => new Set(entre).size), [4, 3, 4], `${fecha}: hay opciones repetidas`);
    assert.ok([quien, donde, cual].every(({ nudo }) => !conId(nudo).ultimo), `${fecha}: habla de la punta`);
    distintos.add(donde.nudo);
  }
  assert.ok(distintos.size > 30, 'los cabos hablan siempre de los mismos nudos');
  assert.deepEqual(dia.elCaboDeQuien(HOY, NUDOS), dia.elCaboDeQuien(HOY, NUDOS), 'el mismo día da otro cabo');
});
