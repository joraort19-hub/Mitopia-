/* Aventuras por tierra: el camino de 10 niveles de una tierra. Cada nivel es uno de los juegos de la tierra
   con una pista fija y una meta, y da de 1 a 3 estrellas; el último es el duelo con el guardián. Las estrellas
   juntadas abren los niveles que siguen.

   Cuántas estrellas da una partida lo decide el juego (herramientas/juegos3d, src/aventura/). Aquí va lo que se
   guarda: las mejores estrellas de cada nivel, qué niveles están abiertos y los Mitopuntos por cada estrella nueva.
   Los niveles los trae la página: cada parada del sendero dice su juego, su meta y cuántas estrellas pide (los
   escribe herramientas/v266/cambios/aventura.py a partir de la tabla de niveles del juego).

   Con cuenta, las estrellas van en la partida guardada (clasico.aventuras). De visita se juega igual, pero las
   estrellas duran lo que dure abierta la página. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { visita } from '../cuenta/visita.js';
import { paginaDelJuego, saludaAlJuego } from './puente.js';
import { pintaLaBarra, ponElReloj } from '../marco/barra.js';
import { pintaLosRetratos } from '../mitpet/retrato.js';
import { talentos } from '../mitpet/talentos.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, todos } from '../nucleo/dom.js';
import { marcoDelJuego } from '../nucleo/errores.js';
import { miles } from '../nucleo/numeros.js';
import { CUAL } from '../nucleo/pagina.js';
import { guardaLaPartida, leeLaPartida, mitpetActivo, partida } from '../partida/partida.js';

export function pintaAventura() {
  aventura().pagina(CUAL);
}

/* Lo que se guarda de una Aventura y lo que eso abre, sin página.
   niveles: [{ pide }], en orden; `pide` son las estrellas de la tierra que abren ese nivel.
   premios: { porEstrella, porGuardian }, en Mitopuntos.
   `ganadas` es siempre la lista de las mejores estrellas de cada nivel, en orden. */
export function aventuraAvance(niveles, premios) {
  const ESTRELLAS_POR_NIVEL = 3;
  function numeros() {
    return niveles.map((nivel, indice) => indice + 1);
  }
  function unaMarca(estrellas) {
    return Math.max(0, Math.min(ESTRELLAS_POR_NIVEL, Math.floor(+estrellas || 0)));
  }

  /* La lista guardada, en orden: un número de 0 a 3 por nivel, venga como venga. */
  function ordena(guardadas) {
    const lista = Array.isArray(guardadas) ? guardadas : [];
    return niveles.map((nivel, indice) => unaMarca(lista[indice]));
  }
  function juntas(ganadas) {
    return ganadas.reduce((total, estrellas) => total + estrellas, 0);
  }
  function abierto(numero, ganadas) {
    return juntas(ganadas) >= niveles[numero - 1].pide;
  }

  /* Anota una partida de ese nivel: las estrellas de un nivel nunca bajan y solo las nuevas dan premio.
     Vencer al guardián (el último nivel) da su premio una sola vez, la primera.
     Devuelve { estrellas: las de esta partida, ganadas: la lista ya anotada, nuevas, vencioAlGuardian, mitopuntos,
     seAbrieron: los niveles que esta partida abrió }. */
  function anota(numero, ganadas, estrellas) {
    const antes = ganadas[numero - 1];
    const estaVez = unaMarca(estrellas);
    const despues = ganadas.slice();
    despues[numero - 1] = Math.max(antes, estaVez);
    const nuevas = despues[numero - 1] - antes;
    const vencioAlGuardian = numero === niveles.length && antes === 0 && nuevas > 0;
    return {
      estrellas: estaVez,
      ganadas: despues,
      nuevas: nuevas,
      vencioAlGuardian: vencioAlGuardian,
      mitopuntos: nuevas * premios.porEstrella + (vencioAlGuardian ? premios.porGuardian : 0),
      seAbrieron: numeros().filter(otro => abierto(otro, despues) && !abierto(otro, ganadas)),
    };
  }

  /* El nivel que toca jugar: el primero abierto que no tiene estrellas; si todos tienen, el primero al que le
     faltan; y si ya están todas, el último. */
  function elQueSigue(ganadas) {
    const abiertos = numeros().filter(numero => abierto(numero, ganadas));
    const sinEstrellas = abiertos.filter(numero => ganadas[numero - 1] === 0);
    const incompletos = abiertos.filter(numero => ganadas[numero - 1] < ESTRELLAS_POR_NIVEL);
    return sinEstrellas.concat(incompletos, niveles.length)[0];
  }
  return {
    porNivel: ESTRELLAS_POR_NIVEL,
    todas: niveles.length * ESTRELLAS_POR_NIVEL,
    ordena: ordena,
    juntas: juntas,
    abierto: abierto,
    anota: anota,
    elQueSigue: elQueSigue,
  };
}

function aventura() {
  const EXPERIENCIA_POR_NIVEL = 6; /* la misma que da una partida con premio en el Salón de juegos */
  const SIN_CRIATURA = 'Necesitas un Mitpet para jugar. Adopta uno en el Refugio.';
  const INVITACION =
    '<b>Estás de visita.</b> Puedes jugar los niveles; con tu cuenta se guardan tus estrellas y ganas Mitopuntos por cada una.';
  let tierra = ''; /* la tierra de esta página */
  let caja = null; /* el recuadro de la Aventura */
  let niveles = []; /* los que trae la página, en orden */
  let avance = null; /* las reglas de lo guardado, para estos niveles */
  let elegido = null; /* el nivel que muestra la ficha */
  let enJuego = null; /* { nivel, criatura, ventana }: el nivel abierto en su marco, o nada */
  let deVisita = []; /* las estrellas de quien juega sin cuenta */

  /* ---------- lo guardado ---------- */

  function ganadas() {
    return avance.ordena(cuentaId ? (partida.clasico.aventuras || {})[tierra] : deVisita);
  }
  function guarda(lista) {
    if (!cuentaId) {
      deVisita = lista;
      return;
    }
    partida.clasico.aventuras = partida.clasico.aventuras || {};
    partida.clasico.aventuras[tierra] = lista;
  }

  /* ---------- la página ---------- */

  /* Los niveles como los trae la página: cada parada del sendero dice lo suyo. */
  function leeLosNiveles() {
    return todos('.av-parada', caja).map(parada => {
      const dice = parada.dataset;
      return {
        numero: +dice.nivel,
        pide: +dice.pide,
        juego: dice.juego,
        nombre: dice.nombre,
        titulo: dice.titulo,
        meta: dice.meta,
        portada: dice.portada,
        tamanos: dice.tamanos,
        parada: parada,
      };
    });
  }
  function cuantas(estrellas) {
    return estrellas === 1 ? '1 estrella' : `${miles(estrellas)} estrellas`;
  }

  /* La fila de estrellas de un nivel: las ganadas, encendidas. */
  function fila(tengo) {
    let estrellas = '';
    for (let i = 0; i < avance.porNivel; i++) estrellas += `<i${i < tengo ? ' class="si"' : ''}>★</i>`;
    return estrellas;
  }

  // Se busca en toda la página: «Tu avance» va en su propio recuadro, fuera de la caja del sendero y la ficha.
  function ponTexto(selector, texto) {
    busca(selector).textContent = texto;
  }
  function pintaElSendero(mias) {
    const sigue = avance.elQueSigue(mias);
    niveles.forEach(nivel => {
      const tengo = mias[nivel.numero - 1];
      const abierto = avance.abierto(nivel.numero, mias);
      const parada = nivel.parada;
      parada.classList.toggle('cerrada', !abierto);
      parada.classList.toggle('ganada', tengo > 0);
      parada.classList.toggle('sigue', nivel.numero === sigue && tengo === 0);
      parada.classList.toggle('elegida', nivel === elegido);
      parada.setAttribute('aria-pressed', String(nivel === elegido));
      parada.setAttribute(
        'aria-label',
        `Nivel ${nivel.numero}: ${nivel.titulo}. ${abierto ? `${tengo} de ${avance.porNivel} estrellas` : `Se abre con ${cuantas(nivel.pide)}`}`,
      );
      busca('.av-estrellas', parada).innerHTML = abierto ? fila(tengo) : '';
    });
    /* Cada paso del sendero sale de un nivel: se pinta andado cuando ese nivel ya tiene estrellas. */
    todos('.av-paso', caja).forEach((paso, indice) => {
      paso.classList.toggle('andado', mias[indice] > 0);
    });
  }
  function pintaLaFicha(mias) {
    const nivel = elegido;
    const tengo = mias[nivel.numero - 1];
    const abierto = avance.abierto(nivel.numero, mias);
    const siguiente = niveles[nivel.numero];
    const portada = busca('#av-portada', caja);
    ponTexto('#av-titulo', `Nivel ${nivel.numero} · ${nivel.titulo}`);
    ponTexto('#av-meta', nivel.meta);
    ponTexto('#av-de', nivel.nombre ? `Juego: ${nivel.nombre}` : `El duelo con ${caja.dataset.guardian}`);
    if (portada.getAttribute('src') !== nivel.portada) {
      portada.srcset = nivel.tamanos;
      portada.src = nivel.portada;
    }
    portada.classList.toggle('cerrada', !abierto);
    busca('#av-estado', caja).innerHTML = abierto
      ? `<span class="av-estrellas">${fila(tengo)}</span> ${tengo ? `${tengo} de ${avance.porNivel} estrellas` : 'Todavía sin estrellas'}`
      : `<i class="av-candado" aria-hidden="true"></i> Se abre con ${cuantas(nivel.pide)} de esta Aventura. Te faltan ${miles(nivel.pide - avance.juntas(mias))}.`;
    busca('#jugar', caja).hidden = !abierto;
    busca('#av-siguiente', caja).hidden = !(tengo > 0 && siguiente && avance.abierto(siguiente.numero, mias));
  }
  function pintaElAvance(mias) {
    const juntas = avance.juntas(mias);
    const guardian = caja.dataset.guardian;
    const ultimo = niveles[niveles.length - 1];
    const cerrado = niveles.filter(nivel => !avance.abierto(nivel.numero, mias))[0];
    let falta;
    if (cerrado)
      falta = `Con ${cuantas(cerrado.pide - juntas)} más se abre ${cerrado === ultimo ? `el duelo con ${guardian}` : `el nivel ${cerrado.numero}`}.`;
    else if (mias[ultimo.numero - 1] === 0) falta = `El duelo con ${guardian} ya está abierto.`;
    else if (juntas < avance.todas)
      falta = `¡Venciste a ${guardian}! Todavía puedes ganar ${cuantas(avance.todas - juntas)} más.`;
    else falta = `¡Aventura completa! Venciste a ${guardian} y tienes todas las estrellas.`;
    ponTexto('#av-juntas', `${miles(juntas)} de ${miles(avance.todas)} estrellas`);
    busca('#av-barra i').style.width = `${(100 * juntas) / avance.todas}%`;
    ponTexto('#av-falta', falta);
  }
  function pinta() {
    const mias = ganadas();
    pintaElSendero(mias);
    pintaLaFicha(mias);
    pintaElAvance(mias);
  }

  /* ---------- el juego en su marco ---------- */

  function cierraElJuego() {
    enJuego = null;
    busca('#av-marco', caja).hidden = true;
    busca('#applet', caja).innerHTML = '';
  }
  function elige(nivel) {
    if (nivel === elegido) return;
    cierraElJuego();
    elegido = nivel;
    pinta();
  }

  /* Abre el nivel elegido en su marco. Con cuenta se juega con la criatura que acompaña; de visita, con la de muestra. */
  function abre() {
    const nivel = elegido;
    const criatura = cuentaId ? mitpetActivo() : visita().mitpet();
    if (!criatura) {
      avisoDeLaPagina(SIN_CRIATURA, true);
      return;
    }
    const marco = busca('#av-marco', caja);
    const ventana = marcoDelJuego.abre(
      busca('#applet', caja),
      paginaDelJuego(nivel.juego),
      `Nivel ${nivel.numero}: ${nivel.titulo}`,
      abre,
    );
    ponTexto('#av-pie', `Nivel ${nivel.numero} de ${niveles.length}`);
    marco.hidden = false;
    marco.scrollIntoView({
      block: 'nearest',
    });
    enJuego = {
      nivel: nivel,
      criatura: criatura,
      ventana: ventana,
    };
  }

  /* El juego ya cargó: se le dice con quién se juega y qué nivel es. */
  function empieza() {
    const nivel = enJuego.nivel;
    const ventana = enJuego.ventana;
    const mensaje = {
      tipo: 'jugar',
      juego: nivel.juego,
      pet: JSON.parse(JSON.stringify(enJuego.criatura)),
      aventura: {
        tierra: tierra,
        nivel: nivel.numero,
      },
    };
    marcoDelJuego.ensena(ventana);
    if (cuentaId)
      saludaAlJuego(
        ventana.contentWindow,
        enJuego.criatura,
        Object.assign(
          mensaje,
          {
            sonido: partida.sound !== false,
            musica: partida.music !== false,
          },
          talentos().alJugar(enJuego.criatura),
        ),
      );
    else
      ventana.contentWindow.postMessage(
        Object.assign(mensaje, {
          sonido: true,
          musica: true,
          visita: true,
        }),
        location.origin,
      );
    ventana.focus();
  }

  /* Lo que se le dice al jugador al terminar un nivel. */
  function cuenta(nivel, anotado) {
    const guardian = caja.dataset.guardian;
    const estrellas = anotado.estrellas;
    if (estrellas === 0) return [`No se logró la meta del nivel ${nivel.numero}. ¡Inténtalo otra vez!`];
    const dice = [
      `${anotado.vencioAlGuardian ? `¡Venciste a ${guardian}! ` : `¡Nivel ${nivel.numero} superado! `}Ganaste ${cuantas(estrellas)}.`,
    ];
    if (anotado.nuevas && cuentaId)
      dice.push(
        `${anotado.nuevas === 1 ? '1 es nueva' : `${anotado.nuevas} son nuevas`}: +${miles(anotado.mitopuntos)} Mitopuntos.`,
      );
    if (!anotado.nuevas)
      dice.push(`Ya tenías ${estrellas === 1 ? 'esa estrella' : 'esas estrellas'}, así que no hay premio nuevo.`);
    if (anotado.seAbrieron.length) {
      dice.push(
        anotado.seAbrieron[0] === niveles.length
          ? `¡Se abrió el duelo con ${guardian}!`
          : anotado.seAbrieron.length === 1
            ? `Se abrió el nivel ${anotado.seAbrieron[0]}.`
            : `Se abrieron los niveles ${anotado.seAbrieron[0]} a ${anotado.seAbrieron[anotado.seAbrieron.length - 1]}.`,
      );
    }
    if (!cuentaId) dice.push('Con tu cuenta se guardan tus estrellas.');
    return dice;
  }

  /* El nivel terminó. Antes de anotar se vuelve a leer la partida guardada: así una estrella ganada en otra pestaña
     no se paga dos veces. */
  function termina(estrellas) {
    const nivel = enJuego.nivel;
    if (cuentaId) leeLaPartida();
    const anotado = avance.anota(nivel.numero, ganadas(), estrellas);
    const dice = cuenta(nivel, anotado);
    guarda(anotado.ganadas);
    if (cuentaId) {
      partida.stats.games = (partida.stats.games | 0) + 1;
      partida.coins += anotado.mitopuntos;
      if (anotado.nuevas) daExperiencia(EXPERIENCIA_POR_NIVEL, dice);
      guardaLaPartida();
      pintaLaBarra();
      ponElReloj();
      pintaLosRetratos();
    }
    avisoDeLaPagina(dice.join(' '));
    pinta();
  }

  /* Los mensajes del juego abierto: «listo» al cargar y «fin» al terminar cada partida del nivel. */
  function escucha(evento) {
    const datos = evento.data || {};
    const delNivel = datos.aventura || {};
    if (!enJuego || evento.source !== enJuego.ventana.contentWindow) return;
    if (datos.tipo === 'listo') {
      empieza();
      return;
    }
    if (datos.tipo !== 'fin' || datos.juego !== enJuego.nivel.juego) return;
    if (delNivel.tierra === tierra && delNivel.nivel === enJuego.nivel.numero) termina(delNivel.estrellas);
  }
  return {
    /* Página de la Aventura de una tierra. */
    pagina: function (deLaPagina) {
      caja = busca('#aventura');
      if (!caja) return;
      tierra = deLaPagina;
      niveles = leeLosNiveles();
      avance = aventuraAvance(niveles, {
        porEstrella: +caja.dataset.porEstrella,
        porGuardian: +caja.dataset.porGuardian,
      });
      elegido = niveles[avance.elQueSigue(ganadas()) - 1];
      if (!cuentaId) visita().invita(INVITACION, `aventura.html?hoja=${tierra}`);
      niveles.forEach(nivel => {
        nivel.parada.addEventListener('click', () => {
          elige(nivel);
        });
      });
      busca('#jugar', caja).addEventListener('click', abre);
      busca('#av-siguiente', caja).addEventListener('click', () => {
        elige(niveles[elegido.numero]);
      });
      addEventListener('message', escucha);
      pinta();
    },
  };
}
