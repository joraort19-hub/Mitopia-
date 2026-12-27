// Pruebas de las Aventuras por tierra: sus reglas (src/aventura/reglas.js), las pistas fijas del molde de carrera
// (src/plantillas/recorrido.js) y la tabla de niveles (src/datos/aventuras.json). Se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { nivelDeAventura } from '../src/aventura/nivel.js';
import { ESTRELLAS_POR_NIVEL, estrellasDe, puntosDeLaSiguiente, revisaLaTierra } from '../src/aventura/reglas.js';
import { DISTANCIA_A_LA_PRIMERA_FILA, largoDelRecorrido, leeFila, leeRecorrido, mejorCamino, segundosDelRecorrido } from '../src/plantillas/recorrido.js';
import { TIPOS_DE_RETO } from '../src/reto.js';

const AVENTURAS = JSON.parse(readFileSync(new URL('../src/datos/aventuras.json', import.meta.url), 'utf8'));
const SITIO = new URL('../../../', import.meta.url);
const TIERRAS = Object.entries(AVENTURAS.tierras);

// Lo que cada juego de carrera admite en su pista: alturas (3 si se vuela o se nada), cuántos obstáculos declara y cuál
// de ellos se atraviesa (contado desde 0). Un duelo corre en la pista del juego de su tierra.
const EN_EL_AIRE = { alturas: 3, obstaculos: 2 }, TRINEO = { alturas: 1, obstaculos: 4 }, VAGONETA = { alturas: 1, obstaculos: 3 };
const DUNAS = { alturas: 1, obstaculos: 4, seAtraviesa: 3 };
const PISTAS_DE_CARRERA = {
  vuelohada: EN_EL_AIRE, nado: EN_EL_AIRE, trineo: TRINEO, vagoneta: VAGONETA, dunas: DUNAS, lava: { alturas: 1, obstaculos: 3 },
  dueloisla: EN_EL_AIRE, duelocoralina: EN_EL_AIRE, dueloaurora: TRINEO, duelocaldera: VAGONETA, duelooasis: DUNAS,
};
/** Las filas de una pista como las ve quien la corre: lo que se atraviesa no estorba. */
const filasDe = (recorrido, pista) => leeRecorrido(recorrido, pista).filas
  .map((fila) => fila.map((cosa) => (cosa.tipo === 'obstaculo' && cosa.numero === pista.seAtraviesa ? { ...cosa, tipo: 'atravesado' } : cosa)));
const PREMIOS_POR_HILERA = 4;                 // corredor.js: PREMIOS_EN_FILA
const CRISTALES_POR_VAPOR = 12;               // lava.js: VAPOR.pide
// De qué cosa de la pista sale cada paso que un nivel puede contar, y cuántos da esa cosa.
const PASOS_QUE_DA = {
  premio: ['premio', PREMIOS_POR_HILERA], aro: ['aro', 1], rampa: ['especial', 1], iman: ['especial', 1], espejismo: ['atravesado', 1],
  vapor: ['premio', PREMIOS_POR_HILERA / CRISTALES_POR_VAPOR],
};
const PUNTOS_DE_CARRERA = { porUnidad: 0.5, premio: 10, aro: 30 };   // corredor.js: PUNTOS
const SEGUNDOS_MINIMOS_ENTRE_FILAS = 0.8;     // menos que eso no da tiempo de leer la fila que viene
const DIBUJOS_PARA_LAS_CARTAS = 8;            // memorama.js: D
const CANCHA_DE_LA_PELOTA = { x: 6.5, y: [3.5, 7] };
const NIVEL = { pide: 0, estrellas: [200, 300] };
const PIDEN = [0, 0, 0, 4, 4, 4, 10, 10, 10, 18];
const tierraQuePide = (piden) => ({ niveles: piden.map((pide) => ({ ...NIVEL, pide })) });
const TIERRA = tierraQuePide(PIDEN);
/** La misma lista con otro valor en ese lugar. */
const con = (lista, lugar, valor) => lista.map((antes, i) => (i === lugar ? valor : antes));

// ------------------------------------------------------------ estrellas

test('lograr la meta da una estrella; los puntos dan la segunda y la tercera', () => {
  assert.equal(estrellasDe(NIVEL, { logrado: false, puntos: 999 }), 0);
  assert.equal(estrellasDe(NIVEL, { logrado: true, puntos: 0 }), 1);
  assert.equal(estrellasDe(NIVEL, { logrado: true, puntos: 199 }), 1);
  assert.equal(estrellasDe(NIVEL, { logrado: true, puntos: 200 }), 2);
  assert.equal(estrellasDe(NIVEL, { logrado: true, puntos: 300 }), ESTRELLAS_POR_NIVEL);
});

test('la tarjeta sabe cuántos puntos pide la estrella que sigue', () => {
  assert.equal(puntosDeLaSiguiente(NIVEL, 0), null);   // la primera no es por puntos: es por lograr la meta
  assert.equal(puntosDeLaSiguiente(NIVEL, 1), 200);
  assert.equal(puntosDeLaSiguiente(NIVEL, 2), 300);
  assert.equal(puntosDeLaSiguiente(NIVEL, ESTRELLAS_POR_NIVEL), null);
});

test('una tabla que no se puede jugar de principio a fin avisa', () => {
  assert.doesNotThrow(() => revisaLaTierra(TIERRA));
  assert.throws(() => revisaLaTierra(tierraQuePide(con(PIDEN, 0, 1))), /abierto desde el principio/);
  assert.throws(() => revisaLaTierra(tierraQuePide(con(PIDEN, 3, 10))), /solo hay 9/);
  assert.throws(() => revisaLaTierra(tierraQuePide(con(PIDEN, 7, 4))), /menos estrellas que el anterior/);
  assert.throws(() => revisaLaTierra({ niveles: [{ estrellas: [200, 300] }] }), /no dice cuántas estrellas pide/);
  assert.throws(() => revisaLaTierra({ niveles: [...TIERRA.niveles.slice(0, 9), { pide: 18, estrellas: [300, 200] }] }), /tercera estrella/);
});

// ------------------------------------------------------------ pistas fijas

test('una fila se lee de izquierda a derecha, y por el aire de abajo hacia arriba', () => {
  assert.deepEqual(leeFila('1.*', 1), [{ carril: 0, altura: 0, tipo: 'obstaculo', numero: 0 }, { carril: 2, altura: 0, tipo: 'premio' }]);
  assert.deepEqual(leeFila('... .o. 2..', 3), [{ carril: 1, altura: 1, tipo: 'aro' }, { carril: 0, altura: 2, tipo: 'obstaculo', numero: 1 }]);
  assert.deepEqual(leeFila('.x.', 1), [{ carril: 1, altura: 0, tipo: 'especial' }]);
  assert.deepEqual(leeFila('...', 1), []);
});

test('una fila mal escrita avisa en vez de armar una pista rara', () => {
  assert.throws(() => leeFila('.. ', 1), /mal escrita/);
  assert.throws(() => leeFila('...', 3), /mal escrita/);
  assert.throws(() => leeFila('.y.', 1), /desconocida/);
  assert.throws(() => leeRecorrido({ rapidez: 12, cada: 12, filas: ['3..'] }, { alturas: 1, obstaculos: 2 }), /obstáculo número 3/);
  assert.throws(() => leeRecorrido({ rapidez: 0, cada: 12, filas: ['...'] }, { alturas: 1, obstaculos: 1 }), /mayores que cero/);
  assert.throws(() => leeRecorrido({ rapidez: 12, cada: 12, filas: [] }, { alturas: 1, obstaculos: 1 }), /no trae filas/);
});

test('el largo de una pista va de la salida al arco de meta, una fila después de la última', () => {
  const recorrido = { rapidez: 10, cada: 12, filas: ['...', '...', '...'] };
  assert.equal(largoDelRecorrido(recorrido), DISTANCIA_A_LA_PRIMERA_FILA + 36);
  assert.equal(segundosDelRecorrido(recorrido), (DISTANCIA_A_LA_PRIMERA_FILA + 36) / 10);
});

test('el mejor camino junta lo que se alcanza cambiando un carril por fila, sin tocar obstáculos', () => {
  const uno = () => 1;
  const filas = (textos, alturas = 1) => textos.map((texto) => leeFila(texto, alturas));
  assert.equal(mejorCamino(filas(['.*.', '*..', '..*']), 1, uno), 2);          // de un lado al otro no da tiempo
  assert.equal(mejorCamino(filas(['.*.', '*..', '...', '..*']), 1, uno), 3);
  assert.equal(mejorCamino(filas(['111']), 1, uno), null);                      // una pared
  assert.equal(mejorCamino(filas(['1.1', '.1.']), 1, uno), 0);                  // por el centro y luego a un lado
  assert.equal(mejorCamino(filas(['.11', '11.']), 1, uno), null);               // el hueco que sigue queda a dos carriles
  assert.equal(mejorCamino(filas(['... 111 ...', '.o. ... ...'], 3), 3, uno), 1);  // por el aire se libra cambiando de altura
  assert.equal(mejorCamino(filas(['.1.', '.o.']), 1, uno), 1);
});

// ------------------------------------------------------------ la tabla de niveles

test('cada tierra tiene 10 niveles: tres con cada uno de sus tres juegos y, al final, el duelo', () => {
  assert.ok(TIERRAS.length >= 1);
  for (const [id, tierra] of TIERRAS) {
    assert.doesNotThrow(() => revisaLaTierra(tierra), id);
    assert.equal(tierra.niveles.length, 10, id);
    const veces = {};
    for (const nivel of tierra.niveles.slice(0, 9)) veces[nivel.juego] = (veces[nivel.juego] || 0) + 1;
    assert.deepEqual(Object.values(veces), [3, 3, 3], id);
    assert.ok(!(tierra.niveles[9].juego in veces), id + ': el duelo tiene mecánica propia');
    // Los niveles van en tramos de tres que se abren juntos, y cada tramo trae los tres juegos para irlos alternando.
    for (let tramo = 0; tramo < 3; tramo++) {
      const delTramo = tierra.niveles.slice(tramo * 3, tramo * 3 + 3);
      assert.equal(new Set(delTramo.map((nivel) => nivel.juego)).size, 3, id);
      assert.equal(new Set(delTramo.map((nivel) => nivel.pide)).size, 1, id);
    }
    assert.ok(tierra.niveles[9].pide > tierra.niveles[8].pide, id + ': el duelo pide más estrellas que el último tramo');
    assert.ok(existsSync(new URL(tierra.guardian.retrato, SITIO)), id + ': el retrato del guardián es un dibujo que ya está en el sitio');
  }
});

test('cada nivel tiene título, meta, reto conocido, duración y estrellas', () => {
  for (const [id, tierra] of TIERRAS) {
    tierra.niveles.forEach((escrito, i) => {
      const donde = id + ' ' + (i + 1), nivel = nivelDeAventura({ tierra: id, nivel: i + 1 });
      assert.ok(nivel.titulo && nivel.di, donde);
      assert.ok(TIPOS_DE_RETO.includes(nivel.reto.tipo), donde);
      assert.ok(nivel.segundos >= 15 && nivel.segundos <= 75, donde + ': dura ' + nivel.segundos);
      if (nivel.reto.cuanto > 1) assert.ok(nivel.di.includes(String(nivel.reto.cuanto)), donde + ': la meta dice la cantidad que pide');
      assert.equal(nivel.estrellas({ logrado: true, puntos: escrito.estrellas[1] }), 3, donde);
    });
    assert.equal(nivelDeAventura({ tierra: id, nivel: 11 }), null);
    assert.equal(nivelDeAventura({ tierra: id, nivel: 0 }), null);
  }
  assert.equal(nivelDeAventura({ tierra: 'atlantida', nivel: 1 }), null);
});

test('las pistas de carrera se pueden pasar sin chocar y su meta se alcanza con margen', () => {
  for (const [id, tierra] of TIERRAS) {
    tierra.niveles.forEach((nivel, i) => {
      const recorrido = nivel.pista.recorrido;
      if (!recorrido) return;
      const donde = id + ' ' + (i + 1), pista = PISTAS_DE_CARRERA[nivel.juego];
      assert.ok(pista, donde + ': falta decir en la prueba qué admite la pista de ' + nivel.juego);
      const filas = filasDe(recorrido, pista);
      assert.ok(recorrido.cada / recorrido.rapidez >= SEGUNDOS_MINIMOS_ENTRE_FILAS, donde + ': las filas vienen demasiado seguidas');
      assert.notEqual(mejorCamino(filas, pista.alturas, () => 0), null, donde + ': no hay camino sin chocar');
      if (nivel.reto.tipo !== 'pasos' || !nivel.pista.cuenta) return;
      const [tipo, porCosa] = PASOS_QUE_DA[nivel.pista.cuenta];
      const alcanzable = mejorCamino(filas, pista.alturas, (cosa) => (cosa.tipo === tipo ? porCosa : 0));
      assert.ok(alcanzable >= nivel.reto.cuanto * 1.25, donde + ': pide ' + nivel.reto.cuanto + ' y lo más que se junta es ' + alcanzable);
    });
  }
});

test('la tercera estrella de una pista de carrera se gana con lo que hay en la pista, sin rozar obstáculos', () => {
  const vale = (cosa) => (cosa.tipo === 'premio' ? PREMIOS_POR_HILERA * PUNTOS_DE_CARRERA.premio : cosa.tipo === 'aro' ? PUNTOS_DE_CARRERA.aro : 0);
  for (const [id, tierra] of TIERRAS) {
    tierra.niveles.forEach((nivel, i) => {
      const recorrido = nivel.pista.recorrido;
      if (!recorrido || nivel.pista.rival) return;   // en un duelo, además, cuenta la ventaja sobre el rival
      const pista = PISTAS_DE_CARRERA[nivel.juego];
      const loMas = largoDelRecorrido(recorrido) * PUNTOS_DE_CARRERA.porUnidad + mejorCamino(filasDe(recorrido, pista), pista.alturas, vale);
      assert.ok(nivel.estrellas[1] <= loMas, id + ' ' + (i + 1) + ': la tercera estrella pide ' + nivel.estrellas[1] + ' y lo más que se saca es ' + loMas);
    });
  }
});

test('los tableros de memorama traen cada pareja dos veces y criaturas que existen', () => {
  for (const [id, tierra] of TIERRAS) {
    tierra.niveles.forEach((nivel, i) => {
      const tablero = nivel.pista.tablero;
      if (!tablero) return;
      const donde = id + ' ' + (i + 1), parejas = (tablero.columnas * tablero.filas) / 2;
      assert.equal(tablero.reparto.length, parejas * 2, donde);
      for (let pareja = 0; pareja < parejas; pareja++) assert.equal(tablero.reparto.filter((otra) => otra === pareja).length, 2, donde + ': pareja ' + pareja);
      assert.equal(nivel.reto.cuanto, parejas, donde + ': la meta son todas las parejas del tablero');
      const { especies } = nivel.pista;   // sin ellas, las cartas llevan los dibujos del propio juego
      if (especies) {
        assert.equal(new Set(especies).size, parejas, donde + ': una criatura por pareja');
        for (const especie of especies) assert.ok(existsSync(new URL('img/especies/' + especie + '.webp', SITIO)), donde + ': ' + especie);
      } else assert.ok(parejas <= DIBUJOS_PARA_LAS_CARTAS, donde + ': hay dibujos para todas las parejas');
      // Dos cartas iguales nunca quedan pegadas una junto a la otra: se encontrarían sin memoria.
      tablero.reparto.forEach((pareja, lugar) => {
        if ((lugar + 1) % tablero.columnas) assert.notEqual(tablero.reparto[lugar + 1], pareja, donde + ': parejas pegadas en ' + lugar);
      });
    });
  }
});

test('las estrellas de los niveles de pelota salen dentro de la cancha', () => {
  for (const [id, tierra] of TIERRAS) {
    tierra.niveles.forEach((nivel, i) => {
      if (nivel.juego !== 'rebotecoco') return;
      const donde = id + ' ' + (i + 1), [abajo, arriba] = CANCHA_DE_LA_PELOTA.y;
      for (const [x, y] of nivel.pista.estrellas || []) assert.ok(Math.abs(x) <= CANCHA_DE_LA_PELOTA.x && y >= abajo && y <= arriba, donde + ': estrella en ' + x + ', ' + y);
      if (nivel.reto.tipo === 'pasos') assert.ok((nivel.pista.estrellas || []).length >= nivel.reto.cuanto, donde + ': hay estrellas para la meta');
    });
  }
});

test('los premios del portal están en la tabla', () => {
  assert.ok(AVENTURAS.premios.porEstrella > 0 && AVENTURAS.premios.porGuardian > AVENTURAS.premios.porEstrella);
});
