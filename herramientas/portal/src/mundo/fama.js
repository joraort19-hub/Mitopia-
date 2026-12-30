/* La fama en cada tierra y la hora dorada, cuando sube más rápido. */
import TIERRA_DE_JUEGO from '../datos/tierra-de-juego.json' with { type: 'json' };
import { regala } from '../economia/libro.js';
import { hallazgoEnElServidor, mundoActivo } from '../enlinea/mundo.js';
import { hayFiestaEn } from './fiestas.js';
import { mundoVivo } from './vivo.js';
import { avisaJunto, muestraLosAvisos } from '../nucleo/avisos.js';
import { estampa } from '../nucleo/dibujos.js';
import { signo } from '../nucleo/dom.js';
import { huellaFnv, masMitopuntos } from '../nucleo/numeros.js';
import { conLugar, CUAL, PAGINA, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { guardaLaPartida } from '../partida/partida.js';
import { vigente } from '../pociones/estado.js';

/* ---------- fama en cada tierra y hora dorada ---------- */
export const NIVELES_DE_FAMA = [
  [0, 'Visitante'],
  [60, 'Cara conocida'],
  [180, 'Parte del barrio'],
  [420, 'Gente querida'],
  [900, 'Leyenda'],
];

const PREMIOS_DE_FAMA = [0, 3000, 8000, 15000, 30000];

export function nivelDeFama(puntos) {
  let cuenta = 0;
  for (let indice = 0; indice < NIVELES_DE_FAMA.length; indice++) {
    if (puntos >= NIVELES_DE_FAMA[indice][0]) {
      cuenta = indice;
    }
  }
  return cuenta;
}

/** El dibujo de un nivel de fama. */
export const estampaDeFama = (nivel, lado) => estampa(`fama/${nivel}`, lado, lado, 'de-fama');

export function sumaFama(tierra, puntos, msgs) {
  if (!TIERRAS[tierra] || !(puntos > 0)) {
    return;
  }
  const mundo = mundoVivo();
  puntos *= (hayFiestaEn(tierra) ? 2 : 1) * (vigente('capa') ? 2 : 1);
  mundo.fama[tierra] = (mundo.fama[tierra] | 0) + puntos;
  const clave = nivelDeFama(mundo.fama[tierra]);
  if (clave > (mundo.famaN[tierra] | 0)) {
    mundo.famaN[tierra] = clave;
    regala(PREMIOS_DE_FAMA[clave]);
    const texto = `¡Ya eres ${NIVELES_DE_FAMA[clave][1].toLowerCase()} ${conLugar('en', tierra)}!`;
    avisaJunto(
      estampaDeFama(clave, 48),
      texto,
      clave === 4 ? `Ganaste el título «Leyenda ${conLugar('de', tierra)}».` : 'Te conocen cada vez más por aquí.',
      masMitopuntos(PREMIOS_DE_FAMA[clave]),
    );
    if (msgs) {
      msgs.push(texto);
    }
  }
}

export function horaDorada(tierra) {
  return 9 + (huellaFnv(`hd${claveDelDia()}${tierra}`) % 12);
}

export function deHoraAHora(desde) {
  function aLas(hora) {
    return MITOPIA_VOZ.hora(new Date().setHours(hora, 0, 0, 0));
  }
  return `${aLas(desde)} a ${aLas(desde + 1)}`;
}

export function esHoraDorada(tierra) {
  const eclipse = vigente('eclipse');
  return new Date().getHours() === horaDorada(tierra) || (!!eclipse && eclipse.t === tierra);
}

/* al entrar a una tierra (una vez al día) y al abrir uno de sus juegos (una vez al día por juego) */
export function famaDeHoy() {
  if (mundoActivo()) {
    return;
  }
  const mundo = mundoVivo();
  const hoy = claveDelDia();
  let cambio = false;
  if (TIERRA && mundo.visD[TIERRA] !== hoy) {
    mundo.visD[TIERRA] = hoy;
    const dor = esHoraDorada(TIERRA);
    sumaFama(TIERRA, dor ? 20 : 10);
    cambio = true;
  }
  if (TIERRA && esHoraDorada(TIERRA) && mundo.propD[TIERRA] !== hoy) {
    mundo.propD[TIERRA] = hoy;
    regala(2000);
    cambio = true;
    avisaJunto(
      signo('sol'),
      `Hora dorada ${conLugar('en', TIERRA)}`,
      'Es la mejor hora del día aquí: tu fama vale el doble y te dieron una propina.',
      masMitopuntos(2000),
    );
  }
  if (PAGINA === 'juego' && TIERRA_DE_JUEGO[CUAL] && mundo.jueD[CUAL] !== hoy) {
    mundo.jueD[CUAL] = hoy;
    sumaFama(TIERRA_DE_JUEGO[CUAL], 6);
    cambio = true;
  }
  if (cambio) {
    guardaLaPartida();
    muestraLosAvisos();
  }
}

/* ---------- enganches ---------- */
export function daFamaPorElHallazgo(respuesta, datos, mensajes) {
  const texto = String(datos.get('k') || '');
  if (mundoActivo()) {
    hallazgoEnElServidor(texto);
  } else {
    sumaFama(texto.split('-')[0], 15, mensajes);
  }
}
