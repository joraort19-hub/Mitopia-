// Pruebas de la música de los juegos, sin navegador: que cada juego nombre un tema que existe (el de su tierra, del
// paisaje sonoro del sitio) y que el sonido del motor lo toque con el reloj de la partida. Se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { contextoDeMentira } from '../../paisaje-sonoro/pruebas/contexto-de-mentira.mjs';
import { CAPA, PROFUNDIDAD, partituraDe, pasoDelReloj } from '../../paisaje-sonoro/src/partitura.js';
import { TEMAS } from '../../paisaje-sonoro/src/temas.js';
import { CAPAS_MAXIMAS, Sonido } from '../src/motor/sonido.js';

const lee = (ruta) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
/** Los juegos de una carpeta (los archivos que declaran su `meta`): [id, fuente]. */
const juegosDe = (carpeta) => readdirSync(new URL(carpeta, import.meta.url)).filter((archivo) => archivo.endsWith('.js'))
  .map((archivo) => [archivo.replace(/\.js$/, ''), lee(carpeta + archivo)]).filter(([, fuente]) => fuente.includes('export const meta'));

/** Los juegos donde la música es el juego mismo: sus tambores y sus notas no comparten compás con un tema de fondo. */
const SIN_TEMA = ['coco', 'coro', 'ritmo', 'duelo-dulce', 'duelo-heroes'];
const JUEGOS = juegosDe('../src/juegos/');
const UN_INSTANTE = 1830000000123;      // un momento cualquiera del reloj del mundo, en milisegundos

const temaDe = (fuente) => (fuente.match(/musica: '(\w+)'/) || [])[1];

/** Un sonido de motor con un contexto de audio de mentira y el reloj del mundo detenido en un instante. */
function sonidoDePrueba(t) {
  t.mock.timers.enable({ apis: ['Date'], now: UN_INSTANTE });
  const contexto = contextoDeMentira(), sonido = new Sonido();
  sonido.ctx = contexto;
  sonido.master = contexto.destination;
  return { contexto, sonido };
}

const sonidosDe = (escrita, paso, profundidad) => escrita.pasos[paso % escrita.pasos.length].filter((uno) => uno.capa < profundidad).length;

test('cada juego nombra el tema de una tierra que existe, y ninguno trae ya una escala propia', () => {
  for (const [id, fuente] of [...JUEGOS, ...juegosDe('../src/aventura/')]) {
    assert.doesNotMatch(fuente, /musica: \[/, `${id} todavía trae una escala propia`);
    const tema = temaDe(fuente);
    if (SIN_TEMA.includes(id)) assert.equal(tema, undefined, `${id} es un juego de ritmo: no lleva tema de fondo`);
    else assert.ok(TEMAS[tema], `${id} nombra el tema «${tema}», que no está en el paisaje sonoro`);
  }
});

test('los tres juegos de cada tierra comparten su tema', () => {
  const porTema = new Map();
  for (const [id, fuente] of JUEGOS) if (temaDe(fuente)) porTema.set(temaDe(fuente), [...(porTema.get(temaDe(fuente)) || []), id]);
  const ritmo = Object.fromEntries(JUEGOS.filter(([id]) => SIN_TEMA.includes(id)).map(([id, fuente]) => [id, (fuente.match(/from '\.\.\/firmas\/(\w+)\.js'/) || [])[1]]));
  assert.equal(porTema.size, 9, 'hay un tema por cada una de las 9 tierras');
  for (const [tema, juegos] of porTema) {
    const deRitmo = Object.values(ritmo).filter((firma) => firma === tema).length;
    assert.equal(juegos.length + deRitmo, 3, `la tierra «${tema}» tiene tres juegos: ${juegos.join(', ')}`);
  }
});

test('el tema entra en el paso que va sonando en el mundo y avanza con el reloj de la partida', (t) => {
  const { contexto, sonido } = sonidoDePrueba(t), escrita = partituraDe('aurora'), primero = pasoDelReloj(escrita, UN_INSTANTE);
  sonido.tema('aurora');
  sonido.avanza(0.001);
  assert.equal(contexto.programados.length, sonidosDe(escrita, primero, PROFUNDIDAD.juego), 'suena el paso del reloj del mundo, con las tres capas');
  sonido.avanza(escrita.paso * 2);
  const esperados = [0, 1, 2].reduce((suma, i) => suma + sonidosDe(escrita, primero + i, PROFUNDIDAD.juego), 0);
  assert.equal(contexto.programados.length, esperados, 'dos pasos de juego después han sonado dos pasos más');
});

test('en pausa el tema calla, y sin música o sin sonido no suena', (t) => {
  const { contexto, sonido } = sonidoDePrueba(t);
  sonido.tema('isla');
  assert.equal(contexto.programados.length, 0, 'sin que avance el reloj de la partida no suena nada');
  sonido.musica = false;
  sonido.avanza(5);
  assert.equal(contexto.programados.length, 0, 'con la música apagada no suena');
  sonido.musica = true;
  sonido.on = false;
  sonido.avanza(5);
  assert.equal(contexto.programados.length, 0, 'con el sonido apagado no suena');
});

test('la racha suma los adornos del tema, y al cortarse se van', (t) => {
  const { contexto, sonido } = sonidoDePrueba(t), escrita = partituraDe('dulce');
  const unaVuelta = (capas) => {
    contexto.programados.length = 0;
    sonido.tema('dulce');
    sonido.capas = capas;
    sonido.avanza(escrita.paso * escrita.pasos.length - 0.001);
    return contexto.programados.length;
  };
  const sinRacha = unaVuelta(0), conTodo = unaVuelta(CAPAS_MAXIMAS);
  const deTodaLaPartitura = (profundidad) => escrita.pasos.reduce((suma, _, i) => suma + sonidosDe(escrita, i, profundidad), 0);
  assert.equal(sinRacha, deTodaLaPartitura(PROFUNDIDAD.juego));
  assert.equal(conTodo, deTodaLaPartitura(CAPA.adorno + CAPAS_MAXIMAS));
  assert.ok(conTodo > sinRacha, 'con la racha al tope suenan más cosas');
});

test('un tema que no existe toca el del mapa del mundo en vez de fallar', (t) => {
  const { contexto, sonido } = sonidoDePrueba(t);
  sonido.tema('una-tierra-que-no-hay');
  sonido.avanza(0.001);
  assert.equal(contexto.programados.length, sonidosDe(partituraDe('central'), pasoDelReloj(partituraDe('central'), UN_INSTANTE), PROFUNDIDAD.juego));
});
