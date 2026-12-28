/* Lo que vale una pieza por lo que ha vivido, lo que trae la maleta, lo que cobran los juegos de los tesoros, los títulos de
   los secretos y cuándo se muestra una página que los usa. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import EPILOGO from '../../secretos/datos/epilogo.json' with { type: 'json' };
import SECRETOS from '../../secretos/datos/tierras.json' with { type: 'json' };
import MEDIDOR from '../../v268/datos/medidor.json' with { type: 'json' };
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { valorDe } = await import('../src/partida/objetos.js');
const laPartida = await import('../src/partida/partida.js');
const { claveDelDia } = await import('../src/nucleo/tiempo.js');
const { escribePartidaDe } = await import('../src/partida/almacen.js');
const { cierraLaCuenta } = await import('../src/cuenta/sesion.js');
const { tesorosAlVolver, tesorosCobraDelDia, tesorosEjemplares, tesorosHistoria } =
  await import('../src/tesoros/tesoros.js');
const { titulosDeSecretos } = await import('../src/tesoros/secretos.js');

const HOY = claveDelDia();
const DE_CATALOGO = window.MDAT.acc.mago[2];

/** La partida de quien tiene el sombrero de mago y esto guardado de los tesoros. */
function juegaCon(tesoros, mas = {}) {
  const suya = { owned: ['mago'], pets: [], cajaFuerte: {}, tienda: { stock: {} }, clasico: { tesoros }, ...mas };
  laPartida.cambiaLaPartida(suya);
  return suya;
}

const mundo = (que = {}) => {
  globalThis.MITOPIA_MUNDO = { lee: cual => que[cual] };
};
mundo();

// ------------------------------------------------------------ lo que vale una pieza

test('una pieza sin historia vale lo de catálogo, y lo que no es accesorio no cambia', () => {
  juegaCon({});
  assert.equal(valorDe('acc:mago'), DE_CATALOGO);
  assert.equal(valorDe('com:manzana'), 1000);
  assert.deepEqual(tesorosHistoria('mago'), { puntos: 0, grado: '', porHistoria: 0, porAnejo: 0, masValor: 0 });
});

test('los puntos de historia dan el grado, y el grado y lo añejo suman', () => {
  const hoja = (v, g, u) => ({ desde: HOY, u, v, g, n: [] });
  const historiaCon = tesoros => {
    juegaCon(tesoros);
    return tesorosHistoria('mago');
  };
  const conHoja = (...cosas) => historiaCon({ bitacora: { mago: hoja(...cosas) } });
  assert.deepEqual(conHoja(4, 0, 1), { puntos: 4, grado: '', porHistoria: 0, porAnejo: 0, masValor: 0 });
  assert.equal(conHoja(5, 0, 1).grado, 'con historia');
  assert.equal(conHoja(3, 2, 3).puntos, 3 + 2 * 2 + 2 * 2, 'viajes, duelos y dueños anteriores');
  assert.equal(conHoja(15, 0, 1).grado, 'célebre');
  assert.equal(conHoja(0, 15, 1).grado, 'de leyenda');
  const completa = {
    bitacora: { mago: { ...hoja(3, 1, 1), s: 1 } },
    ecos: { mago: HOY },
    anejo: { mago: { a: 2026, d: 30 } },
  };
  assert.deepEqual(historiaCon(completa), {
    puntos: 3 + 2 + 3 * 3,
    grado: 'con historia',
    porHistoria: 10,
    porAnejo: 10,
    masValor: 20,
  });
  assert.equal(valorDe('acc:mago'), Math.round((DE_CATALOGO * 1.2) / 100) * 100);
  juegaCon({ anejo: { mago: { a: 2026, d: 365 } } });
  assert.equal(valorDe('acc:mago'), DE_CATALOGO * 2, 'un año bajo tierra la hace valer el doble');
});

test('las marcas son de un solo ejemplar: con dos iguales, los dos valen lo de catálogo', () => {
  const anejo = { mago: { a: 2026, d: 365 } };
  const enVenta = { tienda: { stock: { 'acc:mago': { n: 1 } } } };
  juegaCon({ anejo }, { cajaFuerte: { 'acc:mago': 1 } });
  assert.equal(valorDe('acc:mago'), DE_CATALOGO);
  juegaCon({ anejo }, enVenta);
  assert.equal(valorDe('acc:mago'), DE_CATALOGO);
  juegaCon({ anejo, capsulas: [{ id: 'mago', ini: 0, dias: 30 }] });
  assert.equal(valorDe('acc:mago'), DE_CATALOGO);
  juegaCon({ anejo }, { owned: [], ...enVenta });
  assert.equal(tesorosEjemplares('mago'), 1);
  assert.equal(valorDe('acc:mago'), DE_CATALOGO * 2, 'el único ejemplar, puesto a la venta, conserva su valor');
});

test('al leer la partida se van las marcas de lo que ya no tienes; lo que despertaste queda en tu libro', () => {
  const guardada = juegaCon({
    anejo: { mago: { a: 2026, d: 30 }, hada: { a: 2026, d: 30 } },
    bitacora: { mago: { u: 1, v: 1, g: 0, n: [] } },
    descanso: { hada: 1 },
    ecos: { hada: HOY },
  });
  cierraLaCuenta('luna');
  escribePartidaDe('luna', { eco: 100, ...guardada });
  laPartida.leeLaPartida();
  assert.deepEqual(laPartida.partida.clasico.tesoros, {
    anejo: { mago: { a: 2026, d: 30 } },
    bitacora: { mago: { u: 1, v: 1, g: 0, n: [] } },
    descanso: {},
    ecos: { hada: HOY },
  });
});

// ------------------------------------------------------------ la maleta y los premios

test('al volver de un viaje, la maleta sube el ánimo sin pasar de 100', () => {
  const criatura = { needs: { f: 90, e: 10, h: 50 } };
  tesorosAlVolver(criatura, { animo: { f: 30, e: 20, x: 5 } });
  assert.deepEqual(criatura.needs, { f: 100, e: 30, h: 50 });
  tesorosAlVolver(criatura, {});
  assert.deepEqual(criatura.needs, { f: 100, e: 30, h: 50 });
});

const JUEGO = 'duelo-de-tesoros';
/** Una partida con 0 Mitopuntos y esto en el medidor del día. */
const conElMedidor = medidor => juegaCon({}, { coins: 0, clasico: { tesoros: {}, medidor } });

test('un premio de todos los días entra al medidor: paga lo que quepa y no gasta las partidas con experiencia', () => {
  const YA_PAGADO = MEDIDOR.tope - 700;
  const suya = conElMedidor({ d: HOY, n: YA_PAGADO, p: 4, j: { lava: YA_PAGADO } });
  assert.equal(tesorosCobraDelDia(JUEGO, 500), 500);
  assert.deepEqual(suya.clasico.medidor, { d: HOY, n: MEDIDOR.tope - 200, p: 4, j: { lava: YA_PAGADO, [JUEGO]: 500 } });
  assert.equal(tesorosCobraDelDia(JUEGO, 500), 200, 'ya solo cabían 200');
  assert.equal(tesorosCobraDelDia(JUEGO, 500), 0, 'con el medidor lleno no paga');
  assert.equal(suya.coins, 700);
  assert.deepEqual(suya.clasico.medidor, { d: HOY, n: MEDIDOR.tope, p: 4, j: { lava: YA_PAGADO, [JUEGO]: 700 } });
});

test('en un día de premio doble paga el doble, y al medidor le cabe el doble', t => {
  mundo({ doble: { juegos: true } });
  t.after(() => mundo());
  const suya = conElMedidor({ d: HOY, n: MEDIDOR.tope, p: 0, j: { lava: MEDIDOR.tope } });
  assert.equal(tesorosCobraDelDia(JUEGO, 500), 1000);
  assert.equal(suya.coins, 1000);
});

test('el medidor de otro día no cuenta hoy', () => {
  const suya = conElMedidor({ d: '2026-01-01', n: MEDIDOR.tope, p: 30, j: { lava: MEDIDOR.tope } });
  assert.equal(tesorosCobraDelDia(JUEGO, 1500), 1500);
  assert.deepEqual(suya.clasico.medidor, { d: HOY, n: 1500, p: 0, j: { [JUEGO]: 1500 } });
});

// ------------------------------------------------------------ los títulos de los secretos

test('cada tierra completa da su título, y las nueve, el del cronista', () => {
  const titulos = secretos => {
    laPartida.cambiaLaPartida({ clasico: { secretos } });
    return titulosDeSecretos();
  };
  assert.deepEqual(titulos(undefined), []);
  assert.deepEqual(titulos({ tesoros: { aurora: '2026-12-27' } }), [SECRETOS.aurora.titulo]);
  assert.deepEqual(titulos({ tesoros: { aurora: '2026-12-27' }, fin: '2026-12-27' }), [
    SECRETOS.aurora.titulo,
    EPILOGO.tituloDelJugador,
  ]);
});

// ------------------------------------------------------------ cuándo se muestra la página

const MITPET = { name: 'Luna', species: 'pelusi', c1: '#f90', needs: { h: 80, e: 80, f: 80, l: 80 } };
const YA_VISTO = { cuenta: 1, suenoContado: HOY };
const conUnMitpet = { owned: ['mago'], pets: [MITPET], clasico: { tesoros: YA_VISTO } };
const deLosTesoros = pedidos => pedidos.filter(pedido => /^tesoros\/.*\.js$/.test(pedido)).sort();

test('la página se muestra cuando los tesoros de esa página ya pintaron lo suyo', async t => {
  const { ventana, pedidos, errores } = await abreUnaPagina(t, 'criatura.html', { partida: conUnMitpet });
  assert.deepEqual(deLosTesoros(pedidos), [
    'tesoros/amuletos.js',
    'tesoros/base.js',
    'tesoros/papeles.js',
    'tesoros/suenos.js',
  ]);
  assert.deepEqual([...ventana.MITOPIA_TESOROS.enMarcha], ['base', 'papeles', 'suenos', 'amuletos']);
  assert.deepEqual(errores, []);
});

test('si un módulo no llega, lo demás de la página sale igual y el tropiezo queda en la consola', async t => {
  const opciones = { partida: conUnMitpet, noLlegan: pedido => pedido === 'tesoros/suenos.js' };
  const { ventana, errores } = await abreUnaPagina(t, 'criatura.html', opciones);
  assert.equal(errores.length, 1);
  assert.match(errores[0], /No se pudo cargar tesoros\/suenos\.js/);
  assert.match(ventana.document.querySelector('#contenido').textContent, /Luna/);
});

test('si la página entera es de los tesoros y no llegan, se explica', async t => {
  const opciones = { partida: conUnMitpet, noLlegan: pedido => pedido === 'tesoros/duelo.js' };
  const { ventana } = await abreUnaPagina(t, 'duelo.html', opciones);
  assert.match(ventana.document.querySelector('#duelo-dyn [role=alert]').textContent, /no terminó de dibujarse/);
});

test('una página sin tesoros no pide ninguno', async t => {
  const { pedidos } = await abreUnaPagina(t, 'ajustes.html', { partida: conUnMitpet });
  assert.deepEqual(deLosTesoros(pedidos), []);
});
