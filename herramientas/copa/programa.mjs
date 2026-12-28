// Hace el programa de los duelos en vivo: datos/programa.json.
//   node herramientas/copa/programa.mjs
//
// Los 45 duelos de todos contra todos, uno por hora (hora de México), y la Gran Final. El orden cuida que nadie juegue dos
// horas seguidas; el campo es de una de las nueve tierras, y de las primeras semillas de cada duelo se queda la que lo hace
// más emocionante: unos se deciden en la última carta y otros por una hoja o dos. `REPARTO` es el del sorteo que deja la
// tabla más apretada con Remiendo y Cosmo en la Gran Final, que es la historia de esta edición. Se corre una sola vez:
// cambiarlo a media Copa cambiaría la tabla.
import { writeFileSync } from 'node:fs';
import { azarFijo, COPA, dato, MDAT, PUBLICADO } from './pruebas/copa_de_mentira.mjs';

const UNA_HORA = 36e5, SEMILLAS = 8, REPARTO = +process.argv[2] || 127;
const POR_LA_ULTIMA_CARTA = 0.4;         // qué parte de los duelos termina igualada en hojas y la decide la última ronda
const JORNADAS = [['2026-12-29', 7, 23], ['2026-12-30', 8, 23], ['2026-12-31', 8, 19]];     // [día, primera hora, última hora]
const GRAN_FINAL = '2026-12-31T20:00:00-06:00';
const azar = azarFijo(REPARTO), claves = PUBLICADO.combatientes.DIEZ.map(({ clave }) => clave), TIERRAS = Object.keys(MDAT.tierras);

const horas = JORNADAS.flatMap(([dia, primera, ultima]) => {
  const inicio = Date.parse(`${dia}T00:00:00-06:00`);
  return Array.from({ length: ultima - primera + 1 }, (_, cual) => inicio + (primera + cual) * UNA_HORA);
});

/** Los 45 pares, en un orden donde quien acaba de jugar descansa al menos una hora. */
function enOrden() {
  for (;;) {
    const faltan = claves.flatMap((una, lugar) => claves.slice(lugar + 1).map((otra) => (azar() < 0.5 ? [una, otra] : [otra, una]))), orden = [];
    while (faltan.length) {
      const antes = orden[orden.length - 1] || [], libres = faltan.filter((par) => !par.some((clave) => antes.includes(clave)));
      if (!libres.length) break;
      const [elegido] = libres.splice(Math.floor(azar() * libres.length), 1);
      orden.push(elegido);
      faltan.splice(faltan.indexOf(elegido), 1);
    }
    if (!faltan.length) return orden;
  }
}

/** Qué tan emocionante fue: las rondas que duró y qué tan cerca quedó de la diferencia que se busca. */
const emocion = ({ rondas, puntos }, diferencia) => rondas.length * 2 - Math.abs(Math.abs(puntos[0] - puntos[1]) - diferencia) * 3;

const programa = enOrden().map(([yo, el], cual) => {
  const campo = TIERRAS[Math.floor(azar() * TIERRAS.length)], primera = 1000 + cual * SEMILLAS, diferencia = azar() < POR_LA_ULTIMA_CARTA ? 0 : 2;
  const semillas = Array.from({ length: SEMILLAS }, (_, mas) => primera + mas);
  const nota = (semilla) => emocion(PUBLICADO.partidos.partido({ yo, el, campo, semilla }), diferencia);
  return { yo, el, campo, semilla: semillas.reduce((mejor, una) => (nota(una) > nota(mejor) ? una : mejor)), cuando: new Date(horas[cual]).toISOString() };
});
programa.push({ final: 1, campo: 'isla', semilla: 2026, cuando: new Date(GRAN_FINAL).toISOString() });
writeFileSync(new URL('datos/programa.json', COPA), `[\n${programa.map((duelo) => ` ${JSON.stringify(duelo)}`).join(',\n')}\n]\n`);
console.log(`${horas.length} horas · ${programa.length} duelos`);
console.log(dato('programa').slice(0, 3));
