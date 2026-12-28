// Cómo de difícil es cada rival del Duelo de tesoros: miles de duelos jugados con las reglas de cartas.js, en el campo de cada rival.
//   node herramientas/tesoros/pruebas/mide_el_duelo.mjs [duelos por rival = 400] [objetos del jugador = 30]
//
// En cada duelo el jugador tiene una colección distinta, sacada al azar del catálogo, y juega con el mazo que el
// botón «Armarlo solo» le arma para esa liga. Se mide de tres maneras de jugar: eligiendo carta al azar, jugando
// siempre la más fuerte de la mano y pensando cada ronda como el rival más listo. Sirve para ajustar los mazos y la
// astucia de los rivales (rivales.js); las cifras de LEEME.md salieron de aquí.
import { MDAT, TESOROS, azarFijo, baseCon } from './sitio_de_mentira.mjs';

const DUELOS = +process.argv[2] || 400, OBJETOS = +process.argv[3] || 30;
const RONDAS_A_LO_MAS = 40;
// Cómo juega el jugador: 0 es al azar; lo demás, la astucia con la que elige (las mismas del rival).
const MANERAS = [['al azar', 0], ['la más fuerte', 2], ['pensando', 3]];

const BASE = baseCon(), REGLAS = TESOROS.cartas.reglas, { LIGAS, RIVALES } = TESOROS.rivales();
const FICHAS = Object.keys(MDAT.acc).map(BASE.pieza);
const azar = azarFijo(7);

/** Juega un duelo entero y dice quién ganó («yo», «el» o «empate») y en cuántas rondas. */
function juega(rival, suMazo, miMazo, astucia) {
  const duelo = REGLAS.empieza(miMazo, suMazo, azar, { campo: rival.tierra });
  let rondas = 0;
  while (!REGLAS.terminado(duelo) && rondas++ < RONDAS_A_LO_MAS) {
    // Para elegir «como el rival», el jugador se mira desde el otro lado de la mesa.
    const mia = astucia ? REGLAS.eligeRival({ yo: duelo.el, el: duelo.yo }, astucia, BASE.vence, azar) : Math.floor(azar() * duelo.yo.mano.length);
    const suya = REGLAS.eligeRival(duelo, rival.astucia, BASE.vence, azar, duelo.el.ve ? duelo.yo.mano[mia] : null);
    REGLAS.juega(duelo, mia, suya, BASE.vence, azar);
  }
  return { gana: REGLAS.terminado(duelo), rondas };
}

const deCien = (cuantos) => `${Math.round(100 * cuantos / DUELOS)} %`.padStart(5);

console.log(`${DUELOS} duelos por rival y manera de jugar; el jugador tiene ${OBJETOS} objetos al azar.\n`);
console.log(`${'rival'.padEnd(14)}liga  astucia  ${MANERAS.map(([nombre]) => `gana ${nombre}`.padEnd(20)).join('')}rondas`);
for (const rival of RIVALES) {
  const liga = LIGAS.find((una) => una.clave === rival.liga), suMazo = REGLAS.mazoDe(rival, FICHAS, TESOROS.numeroDe);
  const ganados = MANERAS.map(() => 0);
  let rondas = 0;
  for (let duelo = 0; duelo < DUELOS; duelo++) {
    const coleccion = REGLAS.baraja(FICHAS, azar).slice(0, OBJETOS).map((ficha) => REGLAS.cartaDe(ficha));
    const miMazo = REGLAS.armaSolo(coleccion, liga.peso);
    MANERAS.forEach(([, astucia], cual) => {
      const resultado = juega(rival, suMazo, miMazo, astucia);
      if (resultado.gana === 'yo') ganados[cual]++;
      if (!cual) rondas += resultado.rondas;
    });
  }
  console.log(`${rival.nombre.padEnd(14)}${String(rival.liga).padEnd(6)}${String(rival.astucia).padEnd(9)}${ganados.map((cuantos) => deCien(cuantos).padEnd(20)).join('')}${(rondas / DUELOS).toFixed(1)}`);
}
