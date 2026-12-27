// Pruebas de los ambientes con un contexto de audio de mentira:  node --test pruebas/*.test.mjs
//   · cada ambiente está bien escrito y sus ruiditos suenan bajito, a tiempo y afinados con su tierra;
//   · a un lugar se le cuela algo de su tierra, sin repetir lo que ya tiene;
//   · el ambientador programa los ruiditos a su ritmo, no se pone al corriente a golpes y al callar suelta los fondos.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Ambientador } from '../src/ambientador.js';
import { AMBIENTES, DE_LA_TIERRA, ambienteDe } from '../src/ambientes.js';
import { ruidoDeFondo } from '../src/bocina.js';
import { frecuenciaDe } from '../src/partitura.js';
import { campana, campanita, destello } from '../src/ruiditos.js';
import { TEMAS } from '../src/temas.js';
import { contextoDeMentira } from './contexto-de-mentira.mjs';

const REPASO = 120;                      // cada cuánto repasa su agenda el ambientador, en milisegundos
const TOPE_DE_UN_RUIDITO = 0.07;         // volumen: la nota más fuerte de la música es de 0.05, y un golpe de ruido se oye menos
const FILTROS = ['lowpass', 'bandpass', 'highpass'], COLORES = ['blanco', 'rosa', 'cafe'];
const TIERRAS = Object.keys(DE_LA_TIERRA);

const notaDe = (tierra) => (grado, octava) => frecuenciaDe(TEMAS[tierra], grado, octava);

/** Un azar que siempre da la misma serie, para que una falla se pueda repetir. */
function azarFijo(semilla = 7) {
  let estado = semilla;
  return () => {
    estado = (estado * 16807) % 2147483647;
    return (estado - 1) / 2147483646;
  };
}

/** Todos los ambientes: los sueltos y cada uno como suena en un lugar de cada tierra. */
function* todos() {
  for (const cual of Object.keys(AMBIENTES)) {
    yield { cual, tierra: 'isla', ambiente: ambienteDe(cual, 'isla', 'mapa') };
    for (const tierra of TIERRAS) yield { cual, tierra, ambiente: ambienteDe(cual, tierra, 'lugar') };
  }
}

function pasan(reloj, contexto, milisegundos) {
  for (let quedan = milisegundos; quedan > 0; quedan -= REPASO) {
    contexto.currentTime += Math.min(REPASO, quedan) / 1000;
    reloj.tick(Math.min(REPASO, quedan));
  }
}

function conReloj(t) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  return t.mock.timers;
}

test('los fondos de cada ambiente están bien escritos', () => {
  for (const { cual, ambiente } of todos()) {
    assert.ok(ambiente.fondos.length > 0, `«${cual}» necesita un fondo`);
    assert.ok(ambiente.fuerza > 0.5 && ambiente.fuerza <= 2.2, `la fuerza de «${cual}» se salió: ${ambiente.fuerza}`);
    for (const fondo of ambiente.fondos) {
      assert.ok(fondo.volumen > 0 && fondo.volumen <= 0.08, `un fondo de «${cual}» trae el volumen ${fondo.volumen}`);
      if (fondo.color) assert.ok(COLORES.includes(fondo.color) && FILTROS.includes(fondo.filtro) && fondo.corte > 0 && fondo.q > 0, `un ruido de «${cual}» está mal escrito`);
      else assert.ok(fondo.grado >= 1 && Number.isInteger(fondo.octava), `un tono de «${cual}» no dice su grado y su octava`);
      if (!fondo.vaiven) continue;
      assert.ok(fondo.vaiven.segundos > 0.5 && fondo.vaiven.volumen < 1, `un vaivén de «${cual}» se apagaría o temblaría`);
      assert.ok(!(fondo.vaiven.corte >= 1), `un vaivén de «${cual}» llevaría su corte a cero`);
    }
  }
});

test('cada ruidito sale completo, bajito y dentro de lo que se oye', () => {
  const azar = azarFijo();
  for (const { cual, tierra, ambiente } of todos()) {
    for (const { cada: [desde, hasta], suena } of ambiente.ruiditos) {
      assert.ok(desde > 0 && hasta >= desde, `en «${cual}» un ruidito espera de ${desde} a ${hasta}`);
      for (let vez = 0; vez < 12; vez++) {
        const sonidos = [suena({ azar, nota: notaDe(tierra) })].flat();
        assert.ok(sonidos.length > 0, `un ruidito de «${cual}» no trae sonidos`);
        for (const sonido of sonidos) {
          const donde = `${suena.name || 'un ruidito de lejos'} en «${cual}»: ${JSON.stringify(sonido)}`;
          assert.ok(sonido.en >= 0 && sonido.dura > 0 && sonido.volumen > 0 && sonido.volumen <= TOPE_DE_UN_RUIDITO, donde);
          if (sonido.ruido) assert.ok(sonido.corte >= 200 && sonido.corte < 9000 && FILTROS.includes(sonido.filtro), donde);
          else assert.ok(sonido.frecuencia > 40 && sonido.frecuencia * Math.max(1, sonido.desliza) < 16000, donde);
        }
      }
    }
  }
});

test('las campanas y los destellos van en la escala de su tierra', () => {
  const azar = azarFijo();
  for (const tierra of TIERRAS) {
    const { modo, tonica } = TEMAS[tierra], nota = notaDe(tierra);
    const enLaEscala = (frecuencia) => [1, 2, 3, 4, 5, 6, 7].some((grado) => {
      const octavas = Math.log2(frecuencia / frecuenciaDe({ modo, tonica }, grado));
      return Math.abs(octavas - Math.round(octavas)) < 1e-6;
    });
    for (const suena of [campana, campanita, destello]) {
      for (let vez = 0; vez < 20; vez++) assert.ok(enLaEscala(suena({ azar, nota })[0].frecuencia), `${suena.name} desafina en ${tierra}`);
    }
  }
});

test('a un lugar se le cuela lo de su tierra, más bajito; a un mapa no', () => {
  const suyo = AMBIENTES.biblioteca, enCoralina = ambienteDe('biblioteca', 'coralina', 'lugar');
  assert.equal(ambienteDe('biblioteca', 'coralina', 'mapa'), suyo);
  assert.equal(enCoralina.ruiditos.length, suyo.ruiditos.length + DE_LA_TIERRA.coralina.ruiditos.length);
  const deLejos = enCoralina.ruiditos.at(-1).suena({ azar: azarFijo(3), nota: notaDe('coralina') });
  const deCerca = DE_LA_TIERRA.coralina.ruiditos[0].suena({ azar: azarFijo(3), nota: notaDe('coralina') });
  assert.equal(deLejos.length, deCerca.length);
  deLejos.forEach((sonido, i) => assert.ok(sonido.volumen < deCerca[i].volumen * 0.6, 'de lejos se oye menos'));
});

test('lo que un lugar ya tiene no se le cuela otra vez', () => {
  assert.deepEqual(ambienteDe('submarino', 'coralina', 'lugar').ruiditos, AMBIENTES.submarino.ruiditos, 'las burbujas ya estaban');
  assert.deepEqual(ambienteDe('cumbre', 'draco', 'lugar').fondos, AMBIENTES.cumbre.fondos, 'el viento ya estaba');
  assert.deepEqual(ambienteDe('forja', 'caldera', 'lugar').ruiditos, AMBIENTES.forja.ruiditos, 'el yunque y el vapor ya estaban');
});

test('una tierra sin nada de afuera (el mapa del mundo) deja el lugar como es', () => {
  assert.equal(ambienteDe('mar', 'central', 'lugar'), AMBIENTES.mar);
});

test('el ruido de un fondo da la vuelta sin brinco y todos los colores tienen la misma fuerza', () => {
  const contexto = contextoDeMentira(), guardados = new Map();
  for (const color of COLORES) {
    const datos = ruidoDeFondo(contexto, guardados, color).getChannelData(0);
    const fuerza = Math.sqrt(datos.reduce((suma, valor) => suma + valor * valor, 0) / datos.length);
    assert.ok(Math.abs(fuerza - 0.2) < 1e-3, `el ruido ${color} tiene la fuerza ${fuerza}`);
    assert.equal(ruidoDeFondo(contexto, guardados, color).getChannelData(0), datos, 'se genera una sola vez');
  }
  // El café casi no cambia de una muestra a la siguiente: si la vuelta brincara, se notaría aquí.
  const cafe = ruidoDeFondo(contexto, guardados, 'cafe').getChannelData(0);
  let paso = 0;
  for (let i = 1; i < cafe.length; i++) paso = Math.max(paso, Math.abs(cafe[i] - cafe[i - 1]));
  assert.ok(Math.abs(cafe[0] - cafe.at(-1)) <= paso, 'del final al principio cambia tanto como entre dos muestras cualesquiera');
});

test('los ruiditos salen a su ritmo y nunca en el pasado', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), ambientador = new Ambientador(contexto, azarFijo());
  ambientador.suena(AMBIENTES.biblioteca, notaDe('isla'));
  pasan(reloj, contexto, 60000);
  const tics = contexto.programados.filter((sonido) => !sonido.ruido && sonido.frecuencia === 1850).map((sonido) => sonido.cuando);
  assert.ok(tics.length >= 29 && tics.length <= 31, `el reloj dio ${tics.length} tics en un minuto`);
  tics.slice(1).forEach((cuando, i) => assert.ok(Math.abs(cuando - tics[i] - 2) < 1e-6, 'el reloj de pared va en punto'));
  assert.ok(contexto.programados.every((sonido) => sonido.cuando >= 0));
  ambientador.calla();
});

test('una página dormida no se pone al corriente a golpes', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), ambientador = new Ambientador(contexto, azarFijo());
  ambientador.suena(AMBIENTES.horno, notaDe('isla'));
  pasan(reloj, contexto, 2000);
  const antes = contexto.programados.length;
  contexto.currentTime += 600;           // diez minutos sin un solo repaso
  const alDespertar = contexto.currentTime;
  pasan(reloj, contexto, 2000);
  const nuevos = contexto.programados.slice(antes);
  assert.ok(nuevos.length > 0 && nuevos.length <= antes * 3, `al despertar sonaron ${nuevos.length} y al principio ${antes}`);
  assert.ok(nuevos.every((sonido) => sonido.cuando >= alDespertar), 'nada de lo que pasó mientras dormía');
  ambientador.calla();
});

test('al callar no programa nada más y suelta todos los fondos', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), ambientador = new Ambientador(contexto, azarFijo());
  ambientador.suena(AMBIENTES.estrellas, notaDe('draco'));
  assert.ok(contexto.fondos.some((fondo) => fondo.clase === 'tono') && contexto.fondos.some((fondo) => fondo.clase === 'ruido'));
  pasan(reloj, contexto, 4000);
  ambientador.calla();
  assert.equal(ambientador.sonando, false);
  assert.ok(contexto.fondos.every((fondo) => fondo.para > contexto.currentTime), 'todos los fondos se apagan');
  const alCallar = contexto.programados.length;
  pasan(reloj, contexto, 20000);
  assert.equal(contexto.programados.length, alCallar);
});

test('con el audio en pausa (antes del primer toque) espera, y empieza en cuanto corre', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), ambientador = new Ambientador(contexto, azarFijo());
  contexto.state = 'suspended';
  ambientador.suena(AMBIENTES.cocina, notaDe('isla'));
  reloj.tick(5000);
  assert.equal(contexto.programados.length, 0);
  contexto.state = 'running';
  pasan(reloj, contexto, 2000);
  assert.ok(contexto.programados.length > 0);
  ambientador.calla();
});
