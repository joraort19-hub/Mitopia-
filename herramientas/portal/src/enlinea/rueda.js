/* Con cuenta del Mundo en línea, el premio de la rueda lo sortea el servidor. */
import { daExperiencia } from '../cuenta/progreso.js';
import {
  anotaLasVueltas,
  CLAVE_DE_LA_RUEDA,
  cuantasLeQuedan,
  dichoDeLaRueda,
  quedanVueltas,
  VUELTAS_AL_DIA,
  vueltasDeHoy,
} from '../economia/rueda.js';
import { aplicaLoDelServidor, conectaConLaNube, llamaAlServidor, subeLaPartida, tieneSesion } from './nube.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

const SIN_CONEXION =
  'No se pudo conectar con el Mundo en línea. La rueda necesita conexión para que el premio sea justo; intenta de nuevo en un momento.';

/** Pide una vuelta al servidor y la anota. Da { lugar, mp, objeto, texto }; falla con lo que hay que decirle a quien juega. */
export async function pideUnaVuelta() {
  const ctx = await conectaConLaNube();
  if (!ctx) throw new Error(SIN_CONEXION);
  await subeLaPartida(ctx);
  const respuesta = await llamaAlServidor(ctx, 'rueda_girar', { p_rueda: CLAVE_DE_LA_RUEDA });
  const lugar = respuesta.o | 0;
  const mensajes = [];
  anotaLasVueltas(respuesta.n);
  partida.clasico.ruedaRes = lugar;
  if (lugar === 7) partida.clasico.ruedaGrande = 1;
  daExperiencia(2, mensajes);
  aplicaLoDelServidor(ctx, respuesta);
  const texto = [dichoDeLaRueda(lugar, respuesta.mp, respuesta.objeto), ...mensajes].join(' ');
  return { lugar, mp: respuesta.mp, objeto: respuesta.objeto, texto: texto + cuantasLeQuedan(respuesta.quedan) };
}

/** El servidor dice que ya no quedan vueltas (se giró en otro dispositivo): se anota aquí también. */
export function yaNoQuedan() {
  anotaLasVueltas(VUELTAS_AL_DIA);
  guardaLaPartida();
}

/* al abrir la rueda, el contador de vueltas se alinea con el del servidor (por si giraste en otro dispositivo) */
export async function alineaLasVueltas() {
  const ctx = quedanVueltas() > 0 && (await conectaConLaNube(6000));
  if (!ctx) return;
  const deHoy = await llamaAlServidor(ctx, 'ruedas_hoy').catch(() => ({}));
  const cuantas = deHoy[CLAVE_DE_LA_RUEDA] | 0;
  if (cuantas > vueltasDeHoy()) {
    anotaLasVueltas(cuantas);
    guardaLaPartida();
  }
}

/** «?accion=rueda» desde cualquier página: con sesión, la vuelta se da en la página de la rueda (ver `giraSiLoPidio`). */
export function pideLaVueltaEnSuPagina() {
  return tieneSesion() && quedanVueltas() > 0 ? ['', 0, 'rueda.html', { girar: '1' }] : null;
}
