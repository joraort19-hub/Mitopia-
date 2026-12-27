import { cuentaId } from '../cuenta/sesion.js';
import { imagenDe } from './retrato.js';
import { nivelDelVinculo } from './vinculo.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { consulta, DATOS } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';

/* Talentos de especie (v25.9): cada especie tiene uno de seis talentos y a cada juego le conviene uno. El talento
   cuenta cuando los dos coinciden y el vínculo con la criatura llegó al nivel 2; mejora en el 4 y en el 6 deja una
   estela. Aquí va lo que el portal sabe de eso según quién juega: en la página de cada juego (con quién se entra,
   con cuál otra criatura se podría entrar y si se entra sin talento), en el Salón de juegos (dónde cuenta el de la
   criatura que acompaña), en la ficha de la criatura y en los récords, que se guardan aparte con y sin talento.
   Lo que el talento hace dentro del juego está en herramientas/juegos3d (src/talentos.js).

   La tabla (talentos, especies y juegos) es herramientas/juegos3d/src/datos/talentos.json: la pone aquí el paso
   «talentos» de herramientas/v259, para que el portal y los juegos lean lo mismo. Ese paso también deja en las
   páginas lo que es igual para todos (el recuadro «Talento que conviene» de cada juego y las etiquetas del Salón
   y del Refugio); las etiquetas de aquí se escriben igual que las suyas (ver `etiqueta` en cambios/talentos.py).*/
export function talentos() {
  const TABLA = {
    niveles: {
      activa: 2,
      mejora: 4,
      brilla: 6,
    },
    talentos: {
      alas: {
        nombre: 'Alas',
        lema: 'Planea y da doble salto',
        color: '#4dabf7',
        icono: 'img/talentos/alas.svg',
      },
      aletas: {
        nombre: 'Aletas',
        lema: 'Nada más rápido y aguanta las corrientes',
        color: '#22c1b0',
        icono: 'img/talentos/aletas.svg',
      },
      zancada: {
        nombre: 'Zancada',
        lema: 'Arranca veloz',
        color: '#ff9f43',
        icono: 'img/talentos/zancada.svg',
      },
      fuerza: {
        nombre: 'Fuerza',
        lema: 'Rompe un obstáculo por partida',
        color: '#ff6b6b',
        icono: 'img/talentos/fuerza.svg',
      },
      suerte: {
        nombre: 'Suerte',
        lema: 'Atrae lo que brilla cerca',
        color: '#f5b700',
        icono: 'img/talentos/suerte.svg',
      },
      memoria: {
        nombre: 'Memoria',
        lema: 'Segundos extra y una pista',
        color: '#9775fa',
        icono: 'img/talentos/memoria.svg',
      },
    },
    especies: {
      aeris: 'alas',
      celeste: 'alas',
      flamas: 'alas',
      pip: 'alas',
      plumas: 'alas',
      siseo: 'alas',
      zumbis: 'alas',
      burbu: 'aletas',
      croac: 'aletas',
      keta: 'aletas',
      nebulo: 'aletas',
      nutro: 'aletas',
      pipin: 'aletas',
      aullo: 'zancada',
      brinco: 'zancada',
      chispita: 'zancada',
      pelusa: 'zancada',
      zarpon: 'zancada',
      zig: 'zancada',
      gordis: 'fuerza',
      jabato: 'fuerza',
      krok: 'fuerza',
      pintas: 'fuerza',
      rino: 'fuerza',
      ruge: 'fuerza',
      brotin: 'suerte',
      kipo: 'suerte',
      peco: 'suerte',
      pelusi: 'suerte',
      pompon: 'suerte',
      rulito: 'suerte',
      draco: 'memoria',
      ignis: 'memoria',
      mono: 'memoria',
      ruko: 'memoria',
      trompo: 'memoria',
      zen: 'memoria',
    },
    juegos: {
      trineo: {
        talento: 'alas',
      },
      vuelohada: {
        talento: 'alas',
      },
      ascenso: {
        talento: 'alas',
      },
      saltos: {
        talento: 'alas',
      },
      nado: {
        talento: 'aletas',
      },
      rebotelago: {
        talento: 'aletas',
      },
      patinaje: {
        talento: 'aletas',
      },
      lava: {
        talento: 'zancada',
      },
      dunas: {
        talento: 'zancada',
      },
      meteoritos: {
        talento: 'zancada',
      },
      rebotecoco: {
        talento: 'zancada',
      },
      vagoneta: {
        talento: 'fuerza',
      },
      guardianes: {
        talento: 'fuerza',
      },
      pelota: {
        talento: 'fuerza',
      },
      juguetes: {
        talento: 'fuerza',
      },
      fantasmas: {
        talento: 'fuerza',
      },
      petalos: {
        talento: 'suerte',
      },
      luciernagas: {
        talento: 'suerte',
      },
      asteroides: {
        talento: 'suerte',
      },
      torre: {
        talento: 'suerte',
      },
      ritmo: {
        talento: 'suerte',
      },
      memoplaza: {
        talento: 'memoria',
      },
      memorama: {
        talento: 'memoria',
      },
      coro: {
        talento: 'memoria',
      },
      espiritus: {
        talento: 'memoria',
      },
      calaveritas: {
        talento: 'memoria',
      },
      coco: {
        talento: 'memoria',
      },
    },
  };
  const NIVELES = TABLA.niveles;
  const GRADO = {
    dormido: 0,
    activo: 1,
    mejorado: 2,
  };
  const SIN_TALENTO = 'entra-sin-talento'; /* la casilla «Entrar sin talento» de la página del juego */
  const SALON_CON_TALENTO = 'talento'; /* records.html?talento=1 muestra las marcas con talento */

  function talentoDe(criatura) {
    return TABLA.especies[criatura.species] || null;
  }
  function talentoDelJuego(juego) {
    return (TABLA.juegos[juego] || {}).talento || null;
  }

  /* Nivel de vínculo de una criatura, de 1 a 6. */
  function vinculo(criatura) {
    return nivelDelVinculo(criatura);
  }

  /* Cuánto cuenta el talento de una criatura en un juego: dormido, activo o mejorado. */
  function grado(criatura, juego) {
    const suyo = talentoDe(criatura);
    const nivel = vinculo(criatura);
    if (!suyo || suyo !== talentoDelJuego(juego) || nivel < NIVELES.activa) return GRADO.dormido;
    return nivel >= NIVELES.mejora ? GRADO.mejorado : GRADO.activo;
  }

  /* Etiqueta de un talento: su icono y su nombre, con su color. */
  function etiqueta(talento) {
    const ficha = TABLA.talentos[talento];
    return `<span class="tal-chip" style="--tal:${escapa(ficha.color)}"><img class="tal-ico" src="${escapa(ficha.icono)}" width="18" height="18" alt="">${escapa(ficha.nombre)}</span>`;
  }

  /* Cómo le va a una criatura en un juego, en una frase corta. */
  function comoLeVa(criatura, juego) {
    const nivel = vinculo(criatura);
    const cuenta = grado(criatura, juego);
    if (talentoDe(criatura) !== talentoDelJuego(juego)) return 'su talento no cuenta en este juego';
    if (cuenta === GRADO.dormido)
      return `su talento despierta con el vínculo en nivel ${NIVELES.activa} (va en el ${nivel})`;
    if (cuenta === GRADO.activo) return `su talento cuenta (vínculo nivel ${nivel}; mejora en el ${NIVELES.mejora})`;
    return `su talento cuenta, ya mejorado (vínculo nivel ${nivel})${nivel >= NIVELES.brilla ? ' y deja su estela' : ''}`;
  }

  /* La criatura que entra a jugar, con su retrato y cómo le va aquí. */
  function quienEntra(criatura, juego) {
    const suyo = talentoDe(criatura);
    const cuenta = grado(criatura, juego) > GRADO.dormido;
    return `<div class="tal-entra">${imagenDe(partida.active, 64, `Retrato de ${criatura.name}`)}<p><b>${escapa(criatura.name)} entra a jugar.</b> ${suyo ? `${etiqueta(suyo)} ` : ''}${escapa(comoLeVa(criatura, juego))}.${cuenta ? ' <span class="nota">Las partidas con talento tienen su propia tabla de récords.</span>' : ''}</p></div>${cuenta ? `<p><label class="tal-sin"><input type="checkbox" id="${SIN_TALENTO}"> Entrar sin talento</label> <span class="nota">Así la partida va a la tabla sin talento y sirve para los retos entre jugadores.</span></p>` : ''}`;
  }

  /* Las demás criaturas del jugador: tocar una la vuelve la que acompaña, y con ella se entra. */
  function otrasCriaturas(juego) {
    const otras = partida.pets
      .map((criatura, indice) => ({
        criatura: criatura,
        i: indice,
      }))
      .filter(otra => otra.i !== partida.active);
    if (!otras.length) return '';
    return `<p class="tal-otras-t">O entra con otro de tus Mitpets:</p><div class="tal-otras">${otras
      .map(otra => {
        const suyo = talentoDe(otra.criatura);
        const cuenta = grado(otra.criatura, juego) > GRADO.dormido;
        return `<a class="tal-opc${cuenta ? ' cuenta' : ''}" href="juego-${escapa(juego)}.html?accion=activa&i=${otra.i}">${imagenDe(otra.i, 48, `Retrato de ${otra.criatura.name}`)}<span><b>${escapa(otra.criatura.name)}</b>${suyo ? etiqueta(suyo) : ''}<small>${escapa(comoLeVa(otra.criatura, juego))}</small></span></a>`;
      })
      .join('')}</div>`;
  }

  /* Los récords de una partida guardada en una de las dos categorías: {juego: {p: puntos, t: cuándo}}. */
  function marcas(clasico, conTalento) {
    if (!conTalento) return clasico.records;
    clasico.recordsTalento = clasico.recordsTalento || {};
    return clasico.recordsTalento;
  }
  return {
    /* Lo que el mensaje «jugar» dice del talento: el nivel de vínculo y si el jugador pidió entrar sin talento.
       La casilla queda fija desde ese momento: el juego ya arrancó con lo que decía. */
    alJugar: function (criatura) {
      const casilla = busca(`#${SIN_TALENTO}`);
      if (casilla) casilla.disabled = true;
      return {
        vinculo: vinculo(criatura),
        sinTalento: !!(casilla && casilla.checked),
      };
    },
    /* Página de un juego, con cuenta: quién entra y con quién más se podría entrar. */
    juego: function (juego) {
      const lugar = busca('#talento-dyn');
      const acompana = cuentaId ? mitpetActivo() : null;
      if (lugar && acompana) lugar.innerHTML = quienEntra(acompana, juego) + otrasCriaturas(juego);
    },
    /* Salón de juegos: resalta los juegos donde cuenta el talento de la criatura que acompaña. */
    salon: function () {
      const acompana = cuentaId ? mitpetActivo() : null;
      if (!acompana) return;
      todos('.tal-linea[data-j]').forEach(linea => {
        if (grado(acompana, linea.dataset.j) === GRADO.dormido) return;
        linea.classList.add('cuenta');
        linea.title = `Aquí cuenta el talento de ${acompana.name}`;
      });
    },
    /* Ficha de una criatura: su talento, cómo va y en qué juegos conviene. */
    deCriatura: function (criatura) {
      const talento = talentoDe(criatura);
      const nivel = vinculo(criatura);
      if (!talento) return '';
      const juegos = Object.keys(TABLA.juegos).filter(juego => TABLA.juegos[juego].talento === talento);
      const estado =
        nivel >= NIVELES.mejora
          ? `mejorado${nivel >= NIVELES.brilla ? ', con estela' : ''}`
          : nivel >= NIVELES.activa
            ? `activo; mejora con el vínculo en nivel ${NIVELES.mejora}`
            : `dormido; despierta con el vínculo en nivel ${NIVELES.activa}`;
      return `<p class="tal-ficha"><b>Talento:</b> ${etiqueta(talento)} ${escapa(TABLA.talentos[talento].lema)} <span class="nota">(${estado})</span><br><b>Le conviene:</b> ${juegos.map(juego => `<a href="juego-${escapa(juego)}.html">${escapa((DATOS.juegos[juego] || [juego])[0])}</a>`).join(', ')}.</p>`;
    },
    /* Los récords del jugador en la categoría de la partida que acaba de terminar (`talento` es '' si no contó). */
    marcasDeLaPartida: function (talento) {
      return marcas(partida.clasico, !!talento);
    },
    /* «Tu récord» en la página de un juego: la marca sin talento y, si la hay, la marca con talento. */
    recordDe: function (juego) {
      const sinTalento = marcas(partida.clasico, false)[juego];
      const conTalento = marcas(partida.clasico, true)[juego];
      if (!sinTalento && !conTalento) return 'aún no tienes récord';
      return (
        (sinTalento ? `${miles(sinTalento.p)} puntos` : 'sin talento: aún no') +
        (conTalento ? `<br><small class="nota">con talento: ${miles(conTalento.p)} puntos</small>` : '')
      );
    },
    /* Salón de la fama de este dispositivo: los récords de una partida guardada, en la categoría que se está viendo. */
    marcasDelSalon: function (clasico) {
      return marcas(clasico, consulta.has(SALON_CON_TALENTO)) || {};
    },
    /* Salón de la fama de este dispositivo: las dos pestañas, «Sin talento» y «Con talento». */
    pestanasDelSalon: function () {
      const conTalento = consulta.has(SALON_CON_TALENTO);
      return `<p class="tal-pestanas"><a class="btn chico${conTalento ? ' gris' : ''}" href="records.html"${conTalento ? '' : ' aria-current="page"'}>Sin talento</a> <a class="btn chico${conTalento ? '' : ' gris'}" href="records.html?${SALON_CON_TALENTO}=1"${conTalento ? ' aria-current="page"' : ''}>Con talento</a></p>`;
    },
  };
}
