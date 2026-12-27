// Pruebas de los retos de una partida (src/reto.js): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TIPOS_DE_RETO, creaReto } from '../src/reto.js';

const estado = (reto) => [reto.avance, reto.logrado, reto.perdido];

test('un reto de aciertos se logra al llegar a la cuenta, aunque haya fallos en medio', () => {
  const reto = creaReto({ tipo: 'aciertos', cuanto: 4 });
  reto.alAcertar();
  reto.alFallar();
  reto.alAcertar();
  assert.deepEqual(estado(reto), [0.5, false, false]);
  reto.alChocar();                      // chocar no pierde un reto de aciertos
  reto.alAcertar();
  reto.alAcertar();
  assert.deepEqual(estado(reto), [1, true, false]);
});

test('un reto de racha vuelve a empezar con cada fallo', () => {
  const reto = creaReto({ tipo: 'racha', cuanto: 3 });
  reto.alAcertar();
  reto.alAcertar();
  reto.alFallar();
  assert.deepEqual(estado(reto), [0, false, false]);
  for (let i = 0; i < 3; i++) reto.alAcertar();
  assert.equal(reto.logrado, true);
});

test('un reto de puntos mira el marcador completo y su avance no pasa de 1', () => {
  const reto = creaReto({ tipo: 'puntos', cuanto: 60 });
  reto.alAcertar();                     // los aciertos no cuentan aquí: solo los puntos
  reto.alSumar(30);
  assert.deepEqual(estado(reto), [0.5, false, false]);
  reto.alSumar(95);
  assert.deepEqual(estado(reto), [1, true, false]);
});

test('un reto de pasos suma lo que el juego avanza, aunque sea de a pedacitos', () => {
  const reto = creaReto({ tipo: 'pasos', cuanto: 3 });
  reto.alAcertar();                     // ni aciertos ni puntos cuentan aquí: solo los pasos
  reto.alSumar(500);
  reto.alDarPasos(1);
  reto.alDarPasos(0.5);
  assert.deepEqual(estado(reto), [0.5, false, false]);
  reto.alDarPasos(1.5);
  assert.deepEqual(estado(reto), [1, true, false]);
});

test('sin chocar: se logra al acabarse el tiempo y se pierde con el primer golpe', () => {
  const limpio = creaReto({ tipo: 'sinChocar' });
  limpio.alAcertar();
  assert.equal(limpio.decidido, false);
  limpio.alAcabar('tiempo');
  assert.deepEqual(estado(limpio), [1, true, false]);

  const golpeado = creaReto({ tipo: 'sinChocar' });
  golpeado.alChocar();
  assert.deepEqual(estado(golpeado), [0, false, true]);
  golpeado.alAcabar('tiempo');          // ya estaba perdido: el reloj no lo rescata
  assert.equal(golpeado.logrado, false);
});

test('si la partida se acaba antes de la meta, el reto se pierde', () => {
  for (const [tipo, motivo] of [['aciertos', 'tiempo'], ['racha', 'tiempo'], ['puntos', 'tiempo'], ['pasos', 'tiempo'], ['aciertos', undefined], ['sinChocar', undefined]]) {
    const reto = creaReto({ tipo, cuanto: 5 });
    reto.alAcabar(motivo);
    assert.deepEqual([reto.logrado, reto.perdido], [false, true], tipo + (motivo ? ' por tiempo' : ' sin vidas'));
  }
});

test('si el juego mismo se completa, solo cuenta para quien tenía que aguantar', () => {
  const deCuenta = creaReto({ tipo: 'aciertos', cuanto: 9 });
  deCuenta.alAcertar();
  deCuenta.alAcabar('meta');            // la canción se acabó con 1 acierto de 9: no alcanzó
  assert.deepEqual([deCuenta.logrado, deCuenta.perdido], [false, true]);

  const deAguante = creaReto({ tipo: 'sinChocar' });
  deAguante.alAcabar('meta');
  assert.deepEqual(estado(deAguante), [1, true, false]);
});

test('lo que pasa después de decidirse no cambia el resultado', () => {
  const reto = creaReto({ tipo: 'racha', cuanto: 2 });
  reto.alAcertar();
  reto.alAcertar();
  reto.alFallar();
  reto.alAcabar();
  assert.deepEqual(estado(reto), [1, true, false]);
});

test('un reto mal pedido avisa en vez de quedar imposible', () => {
  assert.deepEqual(TIPOS_DE_RETO, ['aciertos', 'racha', 'puntos', 'pasos', 'sinChocar']);
  assert.throws(() => creaReto({ tipo: 'volar' }), /Reto desconocido/);
  assert.throws(() => creaReto({ tipo: 'aciertos', cuanto: 0 }), /1 o más/);
});
