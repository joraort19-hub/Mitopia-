/* La Copa del Gran Árbol: lo que tu partida guarda de ella, en `clasico.copa`:

     aficion      la tierra a la que apoyas, o ''
     torneos      { raiz: { intentos, llave: { semilla, ronda, porra } | null, ganada: cuándo, placa: su número } , … }
     corona       cuándo ganaste las tres
     estampas     { avellana: 1 | 2, … }: 1 si viste jugar a quien sale en ella, 2 (dorada) si le ganaste en la Copa
     pronosticos  { número del duelo: a quién le fuiste }
     cobrados     { número del duelo: 1 }, los pronósticos que ya se contaron
     visto        lo que ya se te avisó */
import { cuentaId } from '../cuenta/sesion.js';
import { partida } from '../partida/partida.js';

const EN_BLANCO = () => ({
  aficion: '',
  torneos: {},
  corona: 0,
  estampas: {},
  pronosticos: {},
  cobrados: {},
  visto: {},
});

/* Para leer: lo guardado o, sin cuenta o antes de jugar, una hoja en blanco que no se escribe. */
export function miCopa() {
  return { ...EN_BLANCO(), ...((cuentaId && partida && partida.clasico && partida.clasico.copa) || {}) };
}

/* Para escribir: lo guardado, con todas sus partes. Después hay que llamar a `guardaLaPartida`. */
export function apuntaEnLaCopa() {
  partida.clasico.copa = miCopa();
  return partida.clasico.copa;
}

/* Lo tuyo de un torneo, para escribir. */
export function miTorneo(clave) {
  const { torneos } = apuntaEnLaCopa();
  torneos[clave] = { intentos: 0, llave: null, ganada: 0, ...torneos[clave] };
  return torneos[clave];
}

export const copasGanadas = () => Object.values(miCopa().torneos).filter(({ ganada }) => ganada).length;
export const jugoLaCopa = () => Object.values(miCopa().torneos).some(({ intentos }) => intentos > 0);
