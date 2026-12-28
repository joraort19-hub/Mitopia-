// Pruebas de unidad de los Anillos, con Node:  node --test herramientas/anillos/pruebas/*.test.mjs
//   las reglas (recursos/anillos/reglas.js) sobre los textos de verdad
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import * as reglas from '../recursos/anillos/reglas.js';

const lee = (nombre) => JSON.parse(readFileSync(new URL(`../datos/${nombre}.json`, import.meta.url), 'utf8'));
const CAPITULOS = lee('misterios'), LEYENDAS = lee('leyendas'), PAQUETES = lee('rumores');
const IDS = CAPITULOS.map(({ id }) => id), HOY = '2027-01-10';
const ABRE = { c1: '2027-01-01', c2: '2027-01-05', c3: '2027-01-12' };

/** Un portal de mentira que apunta lo que le piden. */
function portalCon(anillos) {
  const partida = { clasico: anillos ? { anillos } : {} }, hecho = { mitopuntos: 0, experiencia: 0, comidas: [], diario: [], guardados: 0 };
  return {
    hecho,
    partida: () => partida,
    hoy: () => HOY,
    guarda: () => { hecho.guardados++; },
    paga: (mitopuntos) => { hecho.mitopuntos += mitopuntos; },
    experiencia: (puntos) => { hecho.experiencia += puntos; return []; },
    diario: (renglon) => hecho.diario.push(renglon),
    daComida: (id) => hecho.comidas.push(id),
  };
}

test('el reloj es el de Mitopía, no el del aparato', () => {
  assert.deepEqual(reglas.enMitopia(Date.parse('2026-12-29T05:59:00Z')), { dia: '2026-12-28', minuto: 1439 });
  assert.deepEqual(reglas.enMitopia(Date.parse('2026-12-29T06:00:00Z')), { dia: '2026-12-29', minuto: 0 });
  assert.equal(reglas.masDias('2026-12-30', 3), '2027-01-02');
  assert.equal(reglas.diasEntre('2026-12-28', '2027-01-04'), 7);
});

test('leer lo guardado no le cambia nada a la partida, y lo descompuesto no estorba', () => {
  const portal = portalCon();
  const mio = reglas.guardadoDe(portal.partida());
  mio.pistas['c1.agua'] = HOY;
  assert.deepEqual(portal.partida(), { clasico: {} });
  assert.deepEqual(reglas.guardadoDe({ clasico: { anillos: { pistas: 7, letras: null } } }).pistas, {});
  assert.equal(reglas.guardadoDe({ clasico: { anillos: 'x' } }).letras, '');
  assert.deepEqual(reglas.guardadoDe(null).resueltos, {});
});

test('un capítulo abre con su fecha y con el de antes resuelto', () => {
  const mio = reglas.guardadoDe(null), como = (id) => reglas.comoVa(mio, IDS, ABRE, id, HOY);
  assert.deepEqual(['c1', 'c2', 'c3'].map(como), ['abierto', 'espera', 'lejos']);
  assert.equal(reglas.elAbierto(mio, IDS, ABRE, HOY), 'c1');
  mio.resueltos.c1 = HOY;
  assert.deepEqual(['c1', 'c2', 'c3'].map(como), ['resuelto', 'abierto', 'lejos']);
  mio.resueltos.c2 = HOY;
  assert.equal(reglas.elAbierto(mio, IDS, ABRE, HOY), '');
  assert.deepEqual(reglas.laQueSigue(IDS, ABRE, HOY), { id: 'c3', fecha: '2027-01-12' });
});

test('cada capítulo se puede resolver con lo que dejan sus huellas, y no antes', () => {
  for (const capitulo of CAPITULOS.filter(({ frase }) => frase)) {
    const portal = portalCon(), mio = reglas.guardadoDe(null), { respuestas } = capitulo.frase;
    for (const [lugar, pista] of capitulo.pistas.entries()) {
      const { nueva, faltan, mitopuntos } = reglas.juntaLaPista(portal, mio, capitulo, pista);
      assert.deepEqual([nueva, faltan, mitopuntos], [true, capitulo.pistas.length - lugar - 1, reglas.PREMIO.pista], capitulo.id);
    }
    const palabras = reglas.palabrasJuntadas(mio, capitulo);
    assert.ok(respuestas.every((respuesta) => palabras.includes(respuesta)), `${capitulo.id}: falta alguna palabra`);
    assert.ok(palabras.length > respuestas.length, `${capitulo.id}: no sobra ninguna`);
    assert.equal(new Set(palabras).size, palabras.length);
    assert.equal(reglas.cuantasEmbonan(respuestas, respuestas), respuestas.length);
    assert.equal(reglas.juntaLaPista(portal, mio, capitulo, capitulo.pistas[0]).mitopuntos, 0, 'una huella se paga una sola vez');
    assert.equal(portal.hecho.mitopuntos, capitulo.pistas.length * reglas.PREMIO.pista);
  }
});

test('los premios se dan una sola vez, y el último capítulo da además el del final', () => {
  const portal = portalCon(), mio = reglas.guardadoDe(null), ultimo = CAPITULOS[CAPITULOS.length - 1];
  assert.equal(reglas.resuelveElCapitulo(portal, mio, ultimo, true).mitopuntos, reglas.PREMIO.capitulo + reglas.PREMIO.fin);
  assert.equal(reglas.resuelveElCapitulo(portal, mio, ultimo, true).nuevo, false);
  assert.equal(portal.hecho.mitopuntos, reglas.PREMIO.capitulo + reglas.PREMIO.fin);
  assert.deepEqual(portal.hecho.comidas, [ultimo.comida]);
  assert.deepEqual(Object.keys(portal.partida().clasico.anillos.resueltos), [ultimo.id]);
});

test('las leyendas enseñan las veintisiete letras y destapan la última', () => {
  const portal = portalCon(), mio = reglas.guardadoDe(null), visibles = LEYENDAS.filter(({ oculta }) => !oculta);
  for (const leyenda of visibles) {
    assert.equal(reglas.yaSalioLaOculta(mio, LEYENDAS), false);
    assert.equal(reglas.leeLaLeyenda(portal, mio, leyenda, 1).mitopuntos, reglas.PREMIO.leyenda);
    assert.equal(reglas.leeLaLeyenda(portal, mio, leyenda, 2).mitopuntos, 0, 'cambiar de opinión no paga');
    assert.equal(mio.creo[leyenda.id], 2);
  }
  assert.equal(reglas.letrasConocidas(mio, LEYENDAS).size, reglas.LAS_LETRAS);
  assert.equal(reglas.yaSalioLaOculta(mio, LEYENDAS), true);
});

test('Rulito sopla letras hasta que ya no falta ninguna', () => {
  const portal = portalCon(), mio = reglas.guardadoDe(null), { texto } = CAPITULOS[0].inscripcion;
  const conocidas = () => reglas.letrasConocidas(mio, LEYENDAS), distintas = new Set(texto.replaceAll(' ', '')).size;
  for (let vez = 0; vez < distintas; vez++) assert.ok(reglas.regalaUnaLetra(portal, mio, texto, conocidas()));
  assert.equal(reglas.regalaUnaLetra(portal, mio, texto, conocidas()), '');
  assert.equal(reglas.descifra(portal, mio, 'c1').mitopuntos, reglas.PREMIO.escrito);
  assert.equal(reglas.descifra(portal, mio, 'c1').mitopuntos, 0);
});

test('un rumor corre por una tierra más cada día, y se deja de oír al aclararlo', () => {
  const portal = portalCon(), mio = reglas.guardadoDe(null), paquete = PAQUETES[0], rumor = paquete.rumores[0], abre = { [paquete.id]: '2027-01-08' };
  const corren = (hoy) => reglas.versionesQueCorren(abre, paquete.id, hoy, rumor.versiones.length);
  assert.deepEqual(['2027-01-07', '2027-01-08', '2027-01-10', '2027-03-01'].map(corren), [0, 1, 3, 4]);

  const seOyeEn = (version) => reglas.porOirEn(rumor.versiones[version].tierra, [paquete], mio, abre, HOY).some((uno) => uno.rumor === rumor);
  assert.deepEqual([0, 1, 2, 3].map(seOyeEn), [true, true, true, false]);
  reglas.oyeLaVersion(portal, mio, rumor, 0);
  assert.equal(seOyeEn(0), false);
  assert.equal(reglas.cuantasOyo(mio, rumor), 1);
  reglas.oyeLaVersion(portal, mio, rumor, 2);
  assert.equal(reglas.cuantasOyo(mio, rumor), 2);
  assert.equal(reglas.yaLaOyo(mio, rumor, 1), false);
  assert.equal(reglas.aclaraElRumor(portal, mio, rumor).mitopuntos, reglas.PREMIO.rumor);
  assert.equal(reglas.aclaraElRumor(portal, mio, rumor).mitopuntos, 0);
  assert.equal(seOyeEn(1), false);
});
