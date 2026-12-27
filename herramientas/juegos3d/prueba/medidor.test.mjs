// Pruebas del medidor del día visto desde un juego (src/medidor.js): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { creaMedidor } from '../src/medidor.js';

test('con lugar de sobra anuncia el premio entero y dice cuánto queda', () => {
  const medidor = creaMedidor({ queda: 150000 });
  assert.deepEqual(medidor.anuncia(12400), { mitopuntos: 12400, hasta: false, nota: 'Te quedan 137,600 Mitopuntos por ganar hoy.' });
  assert.deepEqual(medidor.anuncia(30000), { mitopuntos: 30000, hasta: false, nota: 'Te quedan 107,600 Mitopuntos por ganar hoy.' });
});

test('si el premio no cabe entero, anuncia solo lo que cabe y avisa que el medidor se llenó', () => {
  const medidor = creaMedidor({ queda: 7500 });
  assert.deepEqual(medidor.anuncia(20000), { mitopuntos: 7500, hasta: false, nota: '¡Llenaste tu medidor de hoy! Mañana vuelve a empezar.' });
});

test('un premio que cabe justo también llena el medidor', () => {
  const medidor = creaMedidor({ queda: 20000 });
  assert.equal(medidor.anuncia(20000).nota, '¡Llenaste tu medidor de hoy! Mañana vuelve a empezar.');
});

test('con el medidor lleno no anuncia Mitopuntos: la partida cuenta para el récord', () => {
  const medidor = creaMedidor({ queda: 0 });
  const anuncio = { mitopuntos: 0, hasta: false, nota: 'Tu medidor de hoy ya está lleno: esta partida cuenta para tu récord.' };
  assert.deepEqual(medidor.anuncia(20000), anuncio);
  assert.deepEqual(medidor.anuncia(0), anuncio);
});

test('una partida sin premio no gasta el medidor', () => {
  const medidor = creaMedidor({ queda: 5000 });
  assert.deepEqual(medidor.anuncia(0), { mitopuntos: 0, hasta: false, nota: 'Te quedan 5,000 Mitopuntos por ganar hoy.' });
  assert.equal(medidor.anuncia(5000).mitopuntos, 5000);
});

test('después de cada partida vale la cuenta que manda el portal', () => {
  const medidor = creaMedidor({ queda: 50000 });
  medidor.anuncia(10000);
  medidor.ponAlDia({ tipo: 'medidor', queda: 30000 });      // con la Poción de la fortuna o con otra pestaña, la cuenta es del portal
  assert.deepEqual(medidor.anuncia(40000), { mitopuntos: 30000, hasta: false, nota: '¡Llenaste tu medidor de hoy! Mañana vuelve a empezar.' });
  medidor.ponAlDia({ tipo: 'medidor' });                    // un mensaje sin la cuenta no cambia nada
  assert.equal(medidor.anuncia(100).mitopuntos, 0);
});

test('en un día de premio doble anuncia el doble, sin pasarse de lo que queda', () => {
  const medidor = creaMedidor({ queda: 50000, por: 2 });
  assert.deepEqual(medidor.anuncia(12000), { mitopuntos: 24000, hasta: false, nota: '¡Premio doble! Te quedan 26,000 Mitopuntos por ganar hoy.' });
  assert.equal(medidor.anuncia(0).nota, 'Te quedan 26,000 Mitopuntos por ganar hoy.');
  assert.deepEqual(medidor.anuncia(20000), { mitopuntos: 26000, hasta: false, nota: '¡Premio doble! ¡Llenaste tu medidor de hoy! Mañana vuelve a empezar.' });
});

test('el premio doble empieza y termina cuando el portal lo dice', () => {
  const medidor = creaMedidor({ queda: 100000 });
  assert.equal(medidor.anuncia(1000).mitopuntos, 1000);
  medidor.ponAlDia({ tipo: 'medidor', queda: 90000, por: 2 });
  assert.equal(medidor.anuncia(1000).mitopuntos, 2000);
  medidor.ponAlDia({ tipo: 'medidor', queda: 88000, por: 1 });
  assert.equal(medidor.anuncia(1000).mitopuntos, 1000);
});

test('un multiplicador que no se entiende no multiplica', () => {
  for (const por of [undefined, null, 0, -2, 7, 'x', NaN]) assert.equal(creaMedidor({ queda: 90000, por }).anuncia(1000).mitopuntos, 1000);
});

test('si el portal no dice nada del medidor, el premio se anuncia sin prometerlo', () => {
  for (const delPortal of [undefined, null, {}, { queda: 'mucho' }, { queda: NaN }]) {
    const medidor = creaMedidor(delPortal);
    assert.deepEqual(medidor.anuncia(12400), { mitopuntos: 12400, hasta: true, nota: 'El premio se suma mientras tu medidor de hoy tenga lugar.' });
  }
});

test('lo que manda el portal se lee como Mitopuntos enteros y nunca negativos', () => {
  assert.equal(creaMedidor({ queda: 999.9 }).anuncia(5000).mitopuntos, 999);
  assert.equal(creaMedidor({ queda: -40 }).anuncia(5000).mitopuntos, 0);
  assert.equal(creaMedidor({ queda: '2500' }).anuncia(5000).mitopuntos, 2500);
});
