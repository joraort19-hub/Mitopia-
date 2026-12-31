/* Las palancas que JROV mueve en el Centro de mando, el premio doble y el libro del día.
   Las palancas y el doble llegan en MITOPIA_MUNDO (pref.js), que no los cree para siempre: sin noticias del servidor, o si
   lo guardado no tiene la forma esperada, vale el número de fábrica que dé quien pregunta. */
import { cuentaId } from '../cuenta/sesion.js';
import { medidor } from './medidor.js';
import { busca } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { PAGINA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';
import ORIGENES from '../../../centro/datos/origenes.json' with { type: 'json' };
import DE_FABRICA from '../../../centro/datos/palancas.json' with { type: 'json' };

export function anotaEnElLibro(tipo, monto) {
  const libro = partida.banco.libro;
  libro.unshift({
    t: Date.now(),
    tipo: tipo,
    n: monto,
    saldo: partida.banco.boveda,
    clasico: 1,
  });
  if (libro.length > 80) {
    libro.length = 80;
  }
}

export function palanca(cual, fabrica) {
  const llego = (MITOPIA_MUNDO.lee('palancas') || {})[cual];
  const sirve = Array.isArray(fabrica)
    ? Array.isArray(llego) && llego.length === fabrica.length && llego.every(Number.isFinite)
    : Number.isFinite(llego);
  return sirve ? llego : fabrica;
}

/* por cuánto se multiplica hoy un premio en "juegos" o en "ruedas" */
export function porDoble(donde) {
  const doble = MITOPIA_MUNDO.lee('doble');
  return doble && doble[donde] ? 2 : 1;
}

function elInteres() {
  return {
    porCiento: palanca('interes', DE_FABRICA.interes),
    maximo: palanca('interes_max', DE_FABRICA.interes_max),
  };
}

export function interesDe(boveda) {
  const interes = elInteres();
  return Math.min(interes.maximo, Math.floor((boveda * interes.porCiento) / 100));
}

export function diceElInteres() {
  const interes = elInteres();
  return `${interes.porCiento.toLocaleString('es-MX')} % diario, hasta ${miles(interes.maximo)} Mitopuntos por día`;
}

export function interesDeHoy() {
  return partida.banco.interesClasico === claveDelDia() ? '✔ cobrados' : `${miles(interesDe(partida.banco.boveda))} MP`;
}

export function atiendeAlMundo() {
  /* Si JROV mueve algo o empieza un día de premio doble con la página abierta: el banco se corrige, el medidor de los juegos se
     vuelve a pintar y el juego que esté corriendo se entera. La rueda se escucha sola. */
  addEventListener('mitopia-mundo', () => {
    if (!cuentaId) return;
    const delBanco = busca('#interes-del-banco');
    if (delBanco) {
      delBanco.textContent = interesDeHoy();
      busca('#interes-hoy').textContent = diceElInteres();
    }
    if (!busca('#medidor-dia')) return; /* solo lo hay en el Salón y en cada juego */
    const elMedidor = medidor();
    const recuadro = busca('#applet');
    const juego = recuadro && busca('iframe', recuadro);
    recuadro ? elMedidor.juego() : elMedidor.salon();
    if (juego) elMedidor.avisa(juego.contentWindow);
  });
}

/* Libro del día: cuánto ganó y cuánto gastó esta partida, por origen. Sale de comparar lo que tiene ahora (bolsa, bóveda y
   caja de su tienda) con lo que tenía la última vez que se guardó. Lo que entra a la caja son ventas, pase donde pase.
   Se queda dentro de la partida una semana; el servidor lo copia al guardarla (`mitopia_anota_libro`). */
export function origenDe(pagina) {
  return Object.keys(ORIGENES).find(origen => ORIGENES[origen].includes(pagina)) || 'otros';
}

export function libro(partida, origen) {
  const tiene = (+partida.coins || 0) + (+(partida.banco || {}).boveda || 0);
  const caja = +(partida.tienda || {}).caja || 0;
  const libro = partida.libro;
  if (!libro || !libro.dias || !Number.isFinite(libro.tiene) || !Number.isFinite(libro.caja)) {
    partida.libro = {
      tiene: tiene,
      caja: caja,
      dias: {},
    };
    return;
  }
  const ventas = Math.max(0, caja - libro.caja);
  const cambio = tiene + caja - libro.tiene - libro.caja - ventas;
  const hoy = claveDelDia();
  libro.tiene = tiene;
  libro.caja = caja;
  [
    ['tiendas', ventas],
    [origen, cambio],
  ].forEach(cada => {
    if (!cada[1]) return;
    const dia = (libro.dias[hoy] = libro.dias[hoy] || {});
    const renglon = (dia[cada[0]] = dia[cada[0]] || [0, 0]);
    renglon[cada[1] > 0 ? 0 : 1] += Math.abs(cada[1]);
  });
  Object.keys(libro.dias)
    .sort()
    .slice(0, -7)
    .forEach(viejo => {
      delete libro.dias[viejo];
    });
}

/* un premio que sale en cualquier página: lo que venía de ella se anota antes, y él va con los regalos */
export function regala(monto) {
  libro(partida, origenDe(PAGINA));
  partida.coins += monto;
  libro(partida, 'regalos');
}
