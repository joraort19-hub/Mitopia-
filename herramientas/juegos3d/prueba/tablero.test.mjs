// Pruebas de las reglas y del trazado del Gran Tablero (src/tablero/reglas.js y trazado.js): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BOLSA_MAXIMA, CARAS_DEL_DADO, PESOS_DEL_COFRE, PREMIOS_DEL_COFRE, RAREZAS,
  conBolsa, pasosDeAvance, pasosDeRetroceso, premioDelCofre, rarezaDeUnObjeto, sortea, tiraElDado, tiraElDuelo,
} from '../src/tablero/reglas.js';
import { EN_GRUPO, TIERRAS, TIPOS_DE_CASILLA, creaTrazado } from '../src/tablero/trazado.js';

/** Un azar que va dando, en orden, los números que se le pasan (y repite el último). */
const azarFijo = (...numeros) => { let i = 0; return () => numeros[Math.min(i++, numeros.length - 1)]; };
const CASI_UNO = 0.999999;

test('el sorteo reparte según los pesos y nunca se sale de la lista', () => {
  assert.equal(sortea([30, 30, 22, 12, 6], azarFijo(0)), 0);
  assert.equal(sortea([30, 30, 22, 12, 6], azarFijo(0.31)), 1);
  assert.equal(sortea([30, 30, 22, 12, 6], azarFijo(0.95)), 4);
  assert.equal(sortea([30, 30, 22, 12, 6], azarFijo(CASI_UNO)), 4);
  assert.equal(sortea([0, 0, 5], azarFijo(0)), 2, 'lo que pesa cero no sale');
});

test('el cofre da uno de sus cinco premios en cualquier lugar, y el último lugar vale para lugares raros', () => {
  for (const lugar of [1, 2, 3, 4, 0, 9, undefined]) {
    for (const numero of [0, 0.25, 0.5, 0.75, CASI_UNO]) {
      assert.ok(PREMIOS_DEL_COFRE.includes(premioDelCofre(lugar, azarFijo(numero))), `lugar ${lugar}, azar ${numero}`);
    }
  }
  assert.equal(premioDelCofre(1, azarFijo(0)), 10000);
  assert.equal(premioDelCofre(1, azarFijo(CASI_UNO)), 100000);
});

test('llegar antes da mejor cofre: el premio mayor pesa más mientras mejor es el lugar', () => {
  const mayor = PREMIOS_DEL_COFRE.length - 1;
  const parte = (lugar) => PESOS_DEL_COFRE[lugar][mayor] / PESOS_DEL_COFRE[lugar].reduce((suma, peso) => suma + peso, 0);
  assert.ok(parte(1) > parte(2) && parte(2) > parte(3) && parte(3) > parte(4));
  for (const pesos of Object.values(PESOS_DEL_COFRE)) assert.equal(pesos.length, PREMIOS_DEL_COFRE.length);
});

test('la rareza de un objeto es una de las cinco que el portal reconoce', () => {
  const nombres = RAREZAS.map(([nombre]) => nombre);
  assert.deepEqual(nombres, ['Normal', 'Poco común', 'Raro', 'Muy raro', 'Legendario']);
  assert.equal(rarezaDeUnObjeto(azarFijo(0)), 'Normal');
  assert.equal(rarezaDeUnObjeto(azarFijo(CASI_UNO)), 'Legendario');
});

test('la bolsa no baja de cero ni pasa de su tope', () => {
  assert.equal(conBolsa(1000, 500), 1500);
  assert.equal(conBolsa(300, -1000), 0);
  assert.equal(conBolsa(BOLSA_MAXIMA - 100, 3000), BOLSA_MAXIMA);
});

test('el dado da de 1 a 6 y un duelo nunca empata', () => {
  assert.equal(tiraElDado(azarFijo(0)), 1);
  assert.equal(tiraElDado(azarFijo(CASI_UNO)), CARAS_DEL_DADO);
  const [mio, suyo] = tiraElDuelo(azarFijo(0.5, 0.5, 0.5, 0.9));   // el primer par empata y se repite
  assert.notEqual(mio, suyo);
  assert.deepEqual([mio, suyo], [4, 6]);
});

test('avanzar mueve de 2 a 4 casillas y retroceder, 2 o 3', () => {
  assert.deepEqual([pasosDeAvance(azarFijo(0)), pasosDeAvance(azarFijo(CASI_UNO))], [2, 4]);
  assert.deepEqual([pasosDeRetroceso(azarFijo(0)), pasosDeRetroceso(azarFijo(CASI_UNO))], [2, 3]);
});

test('el trazado tiene 60 casillas, de la salida a la meta, cada una en su tierra y dentro del tablero', () => {
  const { casillas, meta } = creaTrazado();
  assert.equal(casillas.length, 60);
  assert.equal(meta, 59);
  assert.equal(casillas[0].tipo, 'inicio');
  assert.equal(casillas[meta].tipo, 'meta');
  for (const [i, casilla] of casillas.entries()) {
    assert.ok(TIPOS_DE_CASILLA[casilla.tipo], `la casilla ${i} es de un tipo conocido`);
    assert.ok(TIERRAS.includes(casilla.tierra), `la casilla ${i} está en una tierra`);
    assert.ok(Math.abs(casilla.x) < 0.5 && Math.abs(casilla.z) < 0.5, `la casilla ${i} cae dentro del tablero`);
  }
  assert.equal(casillas.filter((casilla) => casilla.tipo === 'inicio' || casilla.tipo === 'meta').length, 2);
});

test('el tablero recorre las nueve tierras en orden y termina en el Centro de Mitopía', () => {
  const { casillas, meta } = creaTrazado();
  const recorrido = casillas.map((casilla) => casilla.tierra).filter((tierra, i, lista) => tierra !== lista[i - 1]);
  assert.equal(recorrido.length, TIERRAS.length);
  assert.equal(new Set(recorrido).size, TIERRAS.length);
  assert.equal(casillas[meta].tierra.id, 'isla');
});

test('cada atajo adelanta, cada resbalón regresa y ninguno cae en otro salto', () => {
  const { casillas, saltos, meta } = creaTrazado();
  const origenes = Object.keys(saltos).map(Number);
  assert.equal(origenes.length, 6);
  for (const desde of origenes) {
    const { a, texto, soloConSeis } = saltos[desde], tipo = casillas[desde].tipo;
    assert.ok(a > 0 && a < meta, `el salto de la casilla ${desde} cae dentro del camino`);
    assert.ok(!origenes.includes(a), `el salto de la casilla ${desde} no encadena con otro`);
    assert.ok(texto.length > 10);
    if (a > desde) assert.equal(tipo, soloConSeis ? 'atajo6' : 'atajo'); else assert.equal(tipo, 'resbalon');
  }
  const conSeis = origenes.filter((desde) => saltos[desde].soloConSeis);
  assert.deepEqual(conSeis, [12], 'solo el puente de piedra del desierto pide un 6');
  assert.ok(saltos[12].siEstaCerrado.length > 10);
});

test('nadie retrocede antes de la salida ni llega a la meta por una casilla de avance', () => {
  const { casillas, meta } = creaTrazado();
  const RETROCESO_MAXIMO = 3, AVANCE_MAXIMO = 4;
  for (const [i, casilla] of casillas.entries()) {
    if (casilla.tipo === 'retrocede') assert.ok(i - RETROCESO_MAXIMO >= 0, `retroceder desde la ${i}`);
    if (casilla.tipo === 'avanza') assert.ok(i + AVANCE_MAXIMO < meta, `avanzar desde la ${i}`);
  }
});

test('el arcoíris une dos casillas vecinas del camino', () => {
  const { arcoiris } = creaTrazado();
  assert.equal(arcoiris[1] - arcoiris[0], 1);
});

test('quienes comparten casilla no se tapan: nadie queda detrás de nadie y el jugador sale al frente', () => {
  const SE_ASOMA = 0.9;      // a lo ancho; con menos, el de atrás queda escondido
  for (const [cuantos, sitios] of Object.entries(EN_GRUPO)) {
    assert.equal(sitios.length, Number(cuantos));
    assert.ok(sitios.every(([, z]) => z <= sitios[0][1]), `el primero de ${cuantos} va al frente`);
    for (const [i, [x]] of sitios.entries()) {
      for (const [otraX] of sitios.slice(i + 1)) assert.ok(Math.abs(x - otraX) >= SE_ASOMA, `dos de ${cuantos} quedan uno detrás del otro`);
    }
  }
});
