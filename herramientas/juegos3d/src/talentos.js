// Mitopía · talentos de especie: con qué talento entra una criatura a un juego y cuánto cuenta ahí.
//
// Cada especie tiene uno de seis talentos y a cada juego le conviene uno. El talento cuenta solo cuando los dos
// coinciden, y crece con el vínculo entre la criatura y su jugador: despierta en el nivel 2, mejora en el 4 y en
// el 6 la criatura deja una estela de su color. El reparto está en datos/talentos.json, que también lee el portal.
//
// Este archivo no depende del motor: lo cargan igual el juego y las pruebas de Node.
import TABLA from './datos/talentos.json' with { type: 'json' };

export const TALENTOS = TABLA.talentos;
export const NIVELES = TABLA.niveles;

/** Grados de un talento dentro de un juego. */
export const GRADO = { dormido: 0, activo: 1, mejorado: 2 };

export const talentoDeEspecie = (especie) => TABLA.especies[especie] || null;
export const talentoDeJuego = (juego) => (TABLA.juegos[juego] || {}).talento || null;

/** Grado que da un nivel de vínculo (de 1 a 6). */
export function gradoPorVinculo(nivel) {
  if (nivel >= NIVELES.mejora) return GRADO.mejorado;
  return nivel >= NIVELES.activa ? GRADO.activo : GRADO.dormido;
}

/**
 * El talento de una criatura dentro de un juego.
 * @param {{juego: string, especie: string, vinculo: number, talento?: string, sinTalento?: boolean}} quien
 *   `vinculo` es el nivel de vínculo, de 1 a 6 · `talento`: el que trae hoy, si no es el de su especie (se lo presta la
 *   poción Genio Prestado) · `sinTalento`: el jugador pidió entrar sin talento (para la tabla sin talento y los retos);
 *   el talento queda dormido aunque convenga
 * @returns {{
 *   id: ?string, delJuego: ?string, conviene: boolean, grado: number, brilla: boolean, ficha: ?object,
 *   de: (talento: string) => number, segun: (talento: string, valores: Array) => *, loQueHace: () => string,
 * }}
 *   id: talento de la especie · delJuego: el que le conviene a este juego · grado: 0, 1 o 2 (ver GRADO)
 *   de(talento): el grado si la criatura entra con ese talento activo, o 0
 *   segun(talento, [sin talento, activo, mejorado]): el valor que toca
 *   loQueHace(): frase para la portada del juego
 */
export function creaTalento({ juego, especie, vinculo, talento, sinTalento = false }) {
  const id = TALENTOS[talento] ? talento : talentoDeEspecie(especie), delJuego = talentoDeJuego(juego);
  const conviene = id !== null && id === delJuego;
  const nivel = Number.isFinite(vinculo) ? vinculo : 1;
  const grado = conviene && !sinTalento ? gradoPorVinculo(nivel) : GRADO.dormido;
  const de = (cual) => (cual === id ? grado : GRADO.dormido);
  return {
    id, delJuego, conviene, grado, de,
    brilla: grado > GRADO.dormido && nivel >= NIVELES.brilla,
    ficha: id ? TALENTOS[id] : null,
    segun: (cual, valores) => valores[de(cual)],
    loQueHace() {
      if (!delJuego) return '';
      const nombre = TALENTOS[delJuego].nombre, textos = TABLA.juegos[juego];
      if (grado === GRADO.mejorado) return nombre + ' · ' + (textos.mejorado || textos.efecto + ' ' + textos.mejora);
      if (grado === GRADO.activo) return nombre + ' · ' + textos.efecto;
      if (conviene && sinTalento) return 'Entras sin talento: esta partida va a la tabla sin talento.';
      if (conviene) return nombre + ' despierta cuando el vínculo llega al nivel ' + NIVELES.activa + '.';
      return 'Aquí conviene el talento ' + nombre + '.';
    },
  };
}
