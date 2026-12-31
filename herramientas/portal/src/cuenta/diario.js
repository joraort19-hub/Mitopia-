/* El diario del Mitpet: una línea por cada cosa que hacen juntos, hasta cuatro al día y treinta días. */
import { conLugar, TIERRA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';

export function clasico() {
  return partida && partida.clasico;
}

export function escribeEnElDiario(frase) {
  const avance = clasico();
  if (!!avance && !!frase) {
    avance.diario = avance.diario || [];
    const hoy = claveDelDia();
    const ultima = avance.diario[avance.diario.length - 1];
    if (ultima && ultima[0] === hoy) {
      if (ultima[1].length < 4 && ultima[1].indexOf(frase) < 0) {
        ultima[1].push(frase);
      }
    } else {
      avance.diario.push([hoy, [frase]]);
    }
    if (avance.diario.length > 30) {
      avance.diario.shift();
    }
  }
}

const FRASES_DEL_DIARIO = {
  comprar: 'Fuimos de compras.',
  comer: 'Comí algo rico.',
  pintar: 'Estrené color en la Poza de los Tintes.',
  adoptar: 'Llegué a mi nuevo hogar.',
  huevo: () => `¡Encontramos una sorpresa escondida ${conLugar('en', TIERRA)}!`,
};

export function apuntaEnElDiario(respuesta, consulta, mensajes, nombre) {
  const frase = FRASES_DEL_DIARIO[nombre];
  escribeEnElDiario(typeof frase === 'function' ? frase() : frase);
}

export function apuntaElCuidado(respuesta, datos) {
  escribeEnElDiario(
    {
      acariciar: 'Me apapacharon.',
      banar: 'Me dieron un baño.',
      descansar: 'Dormí una siesta.',
      jugar: 'Jugamos a la pelota.',
    }[datos.get('tipo')],
  );
}
