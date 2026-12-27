// Escaladas jugadas al azar con las reglas del juego, para comparar contra el servidor (v260_servidor.py).
// Imprime una lista JSON de { registro, puntos, pisos }. El azar tiene semilla: siempre salen las mismas.
//
//   node escaladas_al_azar.mjs [cuántas]
import { MEJORAS, REGLAS, anotaPiso, eligeMejora, nuevaEscalada, tocaMejora } from '../../juegos3d/src/escalada/reglas.js';

const CUANTAS = Number(process.argv[2]) || 200;
const NOMBRES_DE_MEJORA = Object.keys(MEJORAS);

/** Generador con semilla (mulberry32). */
function azarCon(semilla) {
  let estado = semilla;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Una escalada completa: `acierto` es la probabilidad de lograr cada piso. */
function juega(azar, acierto) {
  const escalada = nuevaEscalada();
  while (!escalada.terminada) {
    if (tocaMejora(escalada)) eligeMejora(escalada, NOMBRES_DE_MEJORA[Math.floor(azar() * NOMBRES_DE_MEJORA.length)]);
    const logrado = azar() < acierto;
    anotaPiso(escalada, { logrado, sobra: azar() * (REGLAS.topeDeSobra + 3) });   // a veces sobra más que el tope
  }
  return { registro: escalada.registro, puntos: escalada.puntos, pisos: escalada.logrados };
}

const azar = azarCon(2600);
const escaladas = [];
for (let i = 0; i < CUANTAS; i++) escaladas.push(juega(azar, 0.2 + 0.79 * azar())); // desde quien casi no sube hasta quien llega al piso 200
console.log(JSON.stringify(escaladas));
