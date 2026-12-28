/* El medidor del día: cuántos Mitopuntos pagan los juegos en un día. Es uno solo para los 27 juegos del Salón
   y la Escalada: cada partida paga su premio mientras el medidor tenga lugar, y la que ya no cabe entera paga lo que
   quepa. Con el medidor lleno los juegos siguen dando récords, estrellas y discos, pero ya no Mitopuntos. Empieza de
   cero cada día.

   Antes cada juego pagaba 3 partidas al día: para no dejar premio sin cobrar había que jugar 84.

   Fuera del medidor quedan el Cofre del Gran Tablero (uno al día; lo sortea el servidor) y los premios por estrella
   de las Aventuras (cada estrella se paga una sola vez).

   Lo guardado va en la partida (clasico.medidor), como los Mitopuntos mismos. El juego recibe cuánto queda en el
   mensaje «jugar» y, después de cada partida, en un mensaje «medidor»: con eso su tarjeta final anuncia lo mismo que
   aquí se paga (herramientas/juegos3d/src/medidor.js). */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { palanca, porDoble } from './libro.js';
import { busca, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';
import { gasta, vigente } from '../pociones/estado.js';
import REGLAS_DEL_MEDIDOR from '../../../v268/datos/medidor.json' with { type: 'json' };

/* El tope del día: los Mitopuntos que los juegos pagan en un día. Es el único lugar que lo dice: el cobro, la tira y
   los textos lo piden aquí cada vez que hace falta. Es el de las reglas, salvo que JROV haya movido la palanca del
   Centro de mando; en un día de premio doble también se dobla, para que el doble valga aunque se juegue mucho. */
export function topeDelDia() {
  return palanca('tope', REGLAS_DEL_MEDIDOR.tope) * porDoble('juegos');
}

/* Las cuentas del medidor, sin página.
   reglas: { tope: Mitopuntos que pagan los juegos en el día, experienciaPorPartida, partidasConExperiencia: cuántas
   partidas con premio dan experiencia al día }.
   `hoy` es siempre lo guardado del día, ya ordenado: { d: el día, n: Mitopuntos pagados, p: partidas que ya dieron
   experiencia, j: { juego: Mitopuntos que pagó } }. */
export function medidorCuentas(reglas) {
  function entero(valor) {
    return Math.max(0, Math.floor(+valor || 0));
  }

  /* Lo guardado, ordenado, venga como venga. Si es de otro día o no hay nada, el medidor empieza vacío. */
  function delDia(guardado, dia) {
    const deHoy = guardado && typeof guardado === 'object' && guardado.d === dia ? guardado : {};
    const guardados = deHoy.j && typeof deHoy.j === 'object' ? deHoy.j : {};
    const porJuego = {};
    Object.keys(guardados).forEach(juego => {
      if (entero(guardados[juego]) > 0) porJuego[juego] = entero(guardados[juego]);
    });
    return {
      d: dia,
      n: Math.min(reglas.tope, entero(deHoy.n)),
      p: entero(deHoy.p),
      j: porJuego,
    };
  }
  function queda(hoy) {
    return reglas.tope - hoy.n;
  }

  /* Cobra el premio de una partida: entra al medidor lo que quepa. La experiencia es de las partidas que cobran algo,
     hasta las que dicen las reglas: sin ese límite, mil partidas de premio mínimo subirían de nivel sin parar, y cada
     nivel da Mitopuntos.
     Devuelve { hoy: lo guardado ya con esta partida, premio: lo que la partida ganó, pagado: lo que entró al medidor,
     experiencia, yaEstabaLleno, seLleno }. */
  function cobra(hoy, juego, premio) {
    const lugar = queda(hoy);
    const ganado = entero(premio);
    const pagado = Math.min(ganado, lugar);
    const daExperiencia = pagado > 0 && hoy.p < reglas.partidasConExperiencia;
    const porJuego = {};
    Object.keys(hoy.j).forEach(otro => {
      porJuego[otro] = hoy.j[otro];
    });
    if (pagado > 0) porJuego[juego] = (porJuego[juego] || 0) + pagado;
    return {
      hoy: {
        d: hoy.d,
        n: hoy.n + pagado,
        p: hoy.p + (daExperiencia ? 1 : 0),
        j: porJuego,
      },
      premio: ganado,
      pagado: pagado,
      experiencia: daExperiencia ? reglas.experienciaPorPartida : 0,
      yaEstabaLleno: lugar === 0,
      seLleno: lugar > 0 && pagado === lugar,
    };
  }
  return {
    tope: reglas.tope,
    delDia: delDia,
    queda: queda,
    cobra: cobra,
  };
}

/* Con «Ficha Extra», las próximas partidas del día pagan el doble. El tope no cambia: lo que no cabe, no se paga. */
const porLaFicha = () => (vigente('ficha') ? 2 : 1);

function gastaUnaFicha() {
  const ficha = vigente('ficha');
  if (!ficha) return '';
  ficha.quedan--;
  if (ficha.quedan > 0)
    return ` Tu Ficha Extra la pagó al doble: te ${ficha.quedan > 1 ? `quedan ${ficha.quedan}` : 'queda una'}.`;
  gasta('ficha');
  return ' Tu Ficha Extra la pagó al doble. Era la última.';
}

/* El medidor en las páginas: lo cobra al terminar una partida y lo pinta en el Salón, en cada juego y en las diarias.
   El premio de toda partida pasa por `cobra`, y por ningún otro lugar, antes de medirse con el tope.
   Todo lo que lee lo lee al momento: el portal vuelve a cargar la partida antes de anotar cada juego, y el tope se
   le pide a topeDelDia cada vez. */
export function medidor() {
  /* El medidor en este momento: { cuentas (con el tope de ahora), hoy (lo guardado del día), tope, pagado, queda }. */
  function ahora() {
    const cuentas = medidorCuentas({
      tope: topeDelDia(),
      experienciaPorPartida: REGLAS_DEL_MEDIDOR.experienciaPorPartida,
      partidasConExperiencia: REGLAS_DEL_MEDIDOR.partidasConExperiencia,
    });
    const hoy = cuentas.delDia(partida.clasico.medidor, claveDelDia());
    return {
      cuentas: cuentas,
      hoy: hoy,
      tope: cuentas.tope,
      pagado: hoy.n,
      queda: cuentas.queda(hoy),
    };
  }

  /* Lo que el aviso dice de la partida recién cobrada. */
  function loQuePaso(puntos, cuenta) {
    const hiciste = `Hiciste ${miles(puntos)} puntos`;
    if (cuenta.yaEstabaLleno)
      return `${hiciste}. Tu medidor de hoy ya está lleno: esta partida cuenta para tu récord, no para tus Mitopuntos.`;
    if (!cuenta.pagado) return `${hiciste}. Esta vez no hubo premio.`;
    const ganaste = `¡Bien jugado! ${hiciste} y ganaste ${miles(cuenta.pagado)} Mitopuntos${porDoble('juegos') > 1 ? ' con el premio doble de hoy' : ''}`;
    if (!cuenta.seLleno) return `${ganaste}.`;
    return (
      ganaste +
      (cuenta.pagado < cuenta.premio
        ? ', lo que le faltaba a tu medidor de hoy. ¡Lo llenaste!'
        : '. ¡Llenaste tu medidor de hoy!')
    );
  }

  /* Lo que la tira dice debajo de la barra. */
  function loQueSigue(medidor) {
    if (!medidor.queda) return '¡Lleno! Los juegos siguen dando récords, estrellas y discos. Mañana empieza de nuevo.';
    if (!medidor.pagado) return `Los juegos te dan hasta ${miles(medidor.tope)} Mitopuntos al día. ¡A llenarlo!`;
    return `Te quedan ${miles(medidor.queda)} Mitopuntos por ganar hoy en los juegos.`;
  }

  /* La tira del medidor (la trae la página, escondida): la barra, la cuenta y lo que sigue. */
  function pintaLaTira(medidor) {
    const tira = busca('#medidor-dia');
    if (!tira) return;
    const barra = busca('.md-barra', tira);
    const deCien = medidor.tope ? (100 * medidor.pagado) / medidor.tope : 100;
    barra.setAttribute('aria-valuemax', medidor.tope);
    barra.setAttribute('aria-valuenow', medidor.pagado);
    barra.setAttribute('aria-valuetext', `${miles(medidor.pagado)} de ${miles(medidor.tope)} Mitopuntos`);
    busca('i', barra).style.width = `${deCien.toFixed(1)}%`;
    busca('.md-cuenta', tira).innerHTML = `<b>${miles(medidor.pagado)}</b> de ${miles(medidor.tope)} MP`;
    busca('.md-nota', tira).textContent = loQueSigue(medidor);
    tira.classList.toggle('lleno', !medidor.queda);
    tira.hidden = false;
  }

  /* Lo que el juego necesita saber: cuánto queda y por cuánto se multiplica hoy el premio. */
  function paraElJuego() {
    return {
      queda: ahora().queda,
      por: porDoble('juegos') * porLaFicha(),
    };
  }
  return {
    /* Lo que el mensaje «jugar» le dice al juego del medidor. */
    alJugar: function () {
      return {
        medidor: paraElJuego(),
      };
    },
    /* Se lo vuelve a decir: ya cobrada la partida que acaba de terminar, o cuando JROV mueve algo a media partida. */
    avisa: function (ventana) {
      ventana.postMessage(
        Object.assign(
          {
            tipo: 'medidor',
          },
          paraElJuego(),
        ),
        location.origin,
      );
    },
    /* Cobra el premio de una partida (doble, si hoy toca): Mitopuntos y experiencia a la partida guardada, y a `avisos`
       lo que pasó. */
    cobra: function (juego, puntos, premio, avisos) {
      const medidor = ahora();
      const cuenta = medidor.cuentas.cobra(medidor.hoy, juego, premio * porDoble('juegos') * porLaFicha());
      partida.clasico.medidor = cuenta.hoy;
      partida.coins += cuenta.pagado;
      avisos.push(loQuePaso(puntos, cuenta) + (cuenta.pagado ? gastaUnaFicha() : ''));
      if (cuenta.experiencia) daExperiencia(cuenta.experiencia, avisos);
    },
    /* Página de un juego: la tira bajo el juego y la casilla «Hoy» de «Tus premios». */
    juego: function () {
      const medidor = ahora();
      const casilla = busca('#premios-hoy');
      pintaLaTira(medidor);
      if (casilla) {
        casilla.innerHTML = medidor.queda
          ? `Te quedan <b>${miles(medidor.queda)}</b> Mitopuntos en tu medidor de hoy.`
          : 'Tu medidor de hoy está lleno. ¡Sigue jugando por tu récord!';
      }
    },
    /* Salón de juegos: la tira y, en cada tarjeta, lo que ese juego ya pagó hoy. De visita no hay medidor. */
    salon: function () {
      const medidor = cuentaId ? ahora() : null;
      if (medidor) pintaLaTira(medidor);
      todos('.premio-juego').forEach(rotulo => {
        const pagado = medidor ? medidor.hoy.j[rotulo.dataset.j] || 0 : 0;
        rotulo.textContent = pagado ? `+${miles(pagado)} MP hoy` : '';
      });
    },
    /* El renglón de las diarias: [página, nombre, icono, hecho, detalle]. */
    diaria: function () {
      const medidor = ahora();
      return [
        'juegos.html',
        'Medidor de los juegos',
        'control',
        !medidor.queda,
        `${miles(medidor.pagado)} de ${miles(medidor.tope)} Mitopuntos ganados hoy`,
      ];
    },
  };
}
