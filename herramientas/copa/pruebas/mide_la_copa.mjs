// Cómo de difícil es la Copa: miles de duelos contra Los Diez, y entre ellos.
//   node herramientas/copa/pruebas/mide_la_copa.mjs [duelos = 300] [objetos de quien juega = 30]
//
// Quien juega tiene cada vez una colección distinta sacada al azar del catálogo y lleva el mazo que arma el botón
// «Armarlo solo». Se mide jugando siempre la carta más fuerte y pensando cada ronda como el rival más listo. Con esto se
// ajustan `pesa` y `astucia` de cada quien (datos/combatientes.json): cuánto pesa su mazo en cada ronda de la llave. El campo de
// cada duelo se sortea entre las nueve tierras y el Estadio, como en la llave.
import { azarFijo, BASE, MDAT, PUBLICADO, TESOROS } from './copa_de_mentira.mjs';

const DUELOS = +process.argv[2] || 300, OBJETOS = +process.argv[3] || 30;
const R = TESOROS.cartas.reglas, { DIEZ, mazo } = PUBLICADO.combatientes, { RONDAS } = TESOROS.combatientes.reglas;
const FICHAS = Object.keys(MDAT.acc).map(BASE.pieza), azar = azarFijo(11);
const PESOS = [18, 33, 48], CAMPOS = [...Object.keys(MDAT.tierras), ''], MANERAS = [['fuerte', 2], ['pensando', 3]];

const elige = (duelo, astucia, vista) => R.eligeRival(duelo, astucia, BASE.vence, azar, vista);
const alReves = (duelo) => ({ ...duelo, yo: duelo.el, el: duelo.yo });

/** Un duelo entero. `yo` y `el`: { mazo, astucia, firma }. */
function juega(yo, el) {
  const campo = CAMPOS[Math.floor(azar() * CAMPOS.length)];
  const duelo = R.empieza(yo.mazo, el.mazo, azar, { yo: { firma: yo.firma }, el: { firma: el.firma }, campo });
  while (!R.terminado(duelo)) {
    let mia = -1, suya = -1;
    if (!duelo.el.ve) suya = elige(duelo, el.astucia, null);
    mia = elige(alReves(duelo), yo.astucia, duelo.yo.ve ? duelo.el.mano[suya] : null);
    if (suya < 0) suya = elige(duelo, el.astucia, duelo.yo.mano[mia]);
    R.juega(duelo, mia, suya, BASE.vence, azar);
  }
  return R.terminado(duelo);
}

const cien = (parte) => `${Math.round(100 * parte)}`.padStart(4);
const coleccion = () => R.baraja(FICHAS, azar).slice(0, OBJETOS).map((ficha) => R.cartaDe(ficha));

console.log(`Por ciento de duelos ganados a cada quien (${DUELOS} por casilla), jugando la más fuerte | pensando\n`);
console.log(`${''.padEnd(12)}${PESOS.map((peso) => RONDAS.map((ronda) => `${peso} ${ronda}`.padEnd(15)).join('')).join('')}`);
const suma = {};
for (const quien of DIEZ) {
  const casillas = PESOS.flatMap((peso) => RONDAS.map((ronda) => {
    const suyo = { mazo: mazo(quien.clave, peso, ronda), astucia: quien.astucia, firma: quien.firma };
    const ganados = MANERAS.map(() => 0);
    for (let duelo = 0; duelo < DUELOS; duelo++) {
      const mio = R.armaSolo(coleccion(), peso);
      MANERAS.forEach(([, astucia], cual) => { if (juega({ mazo: mio, astucia }, suyo) === 'yo') ganados[cual]++; });
    }
    ganados.forEach((cuantos, cual) => { (suma[`${peso} ${ronda}`] = suma[`${peso} ${ronda}`] || [0, 0])[cual] += cuantos / DUELOS / DIEZ.length; });
    return ganados.map((cuantos) => cien(cuantos / DUELOS)).join('|').padEnd(15);
  }));
  console.log(quien.nombre.padEnd(12) + casillas.join(''));
}
console.log('Promedio'.padEnd(12) + Object.values(suma).map((par) => par.map(cien).join('|').padEnd(15)).join(''));
for (const peso of PESOS) {
  const [, piensa] = [0, 1].map((cual) => RONDAS.reduce((todo, ronda) => todo * suma[`${peso} ${ronda}`][cual], 1));
  console.log(`Copa de ${peso}: ${cien(piensa)} % de los intentos, pensando y sin porra`);
}

console.log('\nEntre ellos, en los duelos en vivo: por ciento de duelos que gana cada quien contra los otros nueve');
const suyos = DIEZ.map((quien) => ({ quien, mazo: mazo(quien.clave, 'vivo'), astucia: quien.astucia, firma: quien.firma }));
for (const uno of suyos) {
  let ganados = 0, jugados = 0;
  for (const otro of suyos) {
    if (otro === uno) continue;
    for (let duelo = 0; duelo < DUELOS / 3; duelo++, jugados++) if (juega(uno, otro) === 'yo') ganados++;
  }
  console.log(`${uno.quien.nombre.padEnd(12)}${cien(ganados / jugados)}`);
}
