/* La primera hora como historia (mejora 4): los seis pasos de Don Sabio son ahora «la mudanza de tu Mitpet».
   Cada paso ocurre en su lugar (el Refugio, la mochila, el mapa…): ahí la tarjeta se abre como una escena y el
   Mitpet dice lo que quiere; al cumplirlo, festeja. En las demás páginas la mudanza es una tira de un renglón, y en
   la portada es la tercera tarjeta de «Hoy en Mitopía». Al terminar llega su primera mochila de viaje y la
   invitación a su primera foto.

   Lo que se guarda no cambia: el avance sigue en clasico.m236.guia (p: pasos cumplidos; fin; oculta; vet: quien
   ya conocía Mitopía y no lleva guía). La mudanza suma ahí: mud (terminó como mudanza), regalo (el objeto que
   recibió) y cierre (ya cerró la tarjeta final). Hasta qué paso ya se festejó no es avance, se anota con solo
   abrir una página: va con lo mirado (loMirado(partida).festejo), que la nube no cuenta como un cambio.

   Los premios y cuándo se cumple cada paso siguen en el módulo de progreso, que toma de aquí los textos.
   Mientras la tarjeta está en pantalla, la criatura que acompaña no abre su globo: antes tapaba el texto de la guía. */
import { loMirado } from '../cuenta/progreso.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { masMitopuntos } from '../nucleo/numeros.js';
import { cuerpo, PAGINA } from '../nucleo/pagina.js';
import { da } from '../partida/objetos.js';
import { guardaLaPartida, mitpetActivo, partida } from '../partida/partida.js';
import { MUDANZA } from './guion-de-la-mudanza.js';

/* Qué le toca mostrar a la mudanza en una página, sin página: null (nada) o
   { que: "final" } · { que: "festejo", paso, sigue } · { que: "paso", paso, enSuLugar }.
   `guia` es clasico.m236.guia, `pagina` el tipo de página (data-pagina) y `festejados` hasta qué paso ya se
   festejó (loMirado(partida).festejo). */
export function mudanzaQueToca(guia, pagina, festejados) {
  if (!guia || guia.vet || MUDANZA.SIN_TARJETA.indexOf(pagina) >= 0) return null;
  if (guia.fin)
    return guia.mud && !guia.cierre
      ? {
          que: 'final',
        }
      : null;
  if (guia.oculta) return null;
  const cumplidos = guia.p | 0;
  if (!cumplidos && MUDANZA.YA_INVITAN.indexOf(pagina) >= 0) return null;
  if ((festejados | 0) < cumplidos)
    return {
      que: 'festejo',
      paso: cumplidos - 1,
      sigue: cumplidos,
    };
  return {
    que: 'paso',
    paso: cumplidos,
    enSuLugar: MUDANZA.PASOS[cumplidos].lugares.indexOf(pagina) >= 0,
  };
}

/* El retrato chico del Mitpet con una cara; antes de adoptar, el icono de la casa. */
function mudanzaCara(gesto, lado) {
  return partida.pets.length ? imagenDe('activa', lado, '', ` data-expr="${gesto}"`) : signo('casa');
}

/* En esta página la mudanza sale con su propia tarjeta, que ya dice el premio: no hace falta otro aviso. */
export const conSuTarjeta = () => !MUDANZA.SIN_TARJETA.includes(PAGINA);

/* La tarjetita de premio de un paso cumplido, como la pide el módulo de progreso: [icono, título, texto, premio, va primero]. */
export function mudanzaPremio(indice) {
  const paso = MUDANZA.PASOS[indice];
  return [
    mudanzaCara(paso.festejo, 44),
    `La mudanza: paso ${indice + 1} de ${MUDANZA.PASOS.length}`,
    `${paso.titulo}.`,
    masMitopuntos(MUDANZA.PREMIO),
    1,
  ];
}

/* Entrega el regalo del final en la partida y dice cuál fue: "mochila" o "" si ya lo tenía. */
export function mudanzaRegala(partida) {
  return da(partida, MUDANZA.REGALOS.mochila.objeto) ? 'mochila' : '';
}

/* Termina la mudanza: queda anotada, llega el regalo y devuelve su tarjetita de premio. */
export function mudanzaTermina(guia) {
  guia.mud = 1;
  guia.regalo = mudanzaRegala(partida);
  return [
    mudanzaCara('love', 44),
    '¡Mudanza terminada!',
    `${mitpetActivo() ? mitpetActivo().name : 'Tu Mitpet'} ya vive en Mitopía.${guia.regalo ? ` De regalo llegó ${MUDANZA.REGALOS[guia.regalo].llego}.` : ''}`,
    masMitopuntos(MUDANZA.PREMIO_FINAL),
    1,
  ];
}

export function mudanza() {
  const RETRATO = 96;
  const RETRATO_DE_TIRA = 44;
  const total = MUDANZA.PASOS.length;
  function guia() {
    return partida.clasico.m236 && partida.clasico.m236.guia;
  }
  function nombre() {
    return mitpetActivo() ? mitpetActivo().name : 'tu Mitpet';
  }
  function titulo() {
    return `La mudanza de ${nombre()}`;
  }

  /* ---------- las tarjetas ---------- */

  function puntos(cumplidos) {
    return `<p class="mud-pasos" aria-hidden="true">${MUDANZA.PASOS.map(
      (paso, indice) => `<i class="${indice < cumplidos ? 'hecho' : indice === cumplidos ? 'aqui' : ''}"></i>`,
    ).join('')}</p>`;
  }

  const premio = monto => `<span class="mud-premio">${masMitopuntos(monto)}</span>`;

  /* «La mudanza de Grifito · paso 2 de 6». El nombre va aparte porque la tira del celular lo omite para caber. */
  function encabezado(dice) {
    return `<p class="mud-cab"><b>La mudanza<span> de ${escapa(nombre())}</span></b> · ${dice}</p>`;
  }
  function retrato(gesto, lado) {
    return `<span class="mud-mitpet${partida.pets.length ? '' : ' sin-mitpet'}">${partida.pets.length ? imagenDe('activa', lado, `Retrato de ${nombre()}`, ` data-expr="${gesto}"`) : ''}</span>`;
  }
  const BOTON_DE_GUARDAR =
    '<button type="button" class="mud-guarda" aria-label="Dejar la mudanza para después">×</button>';

  /* El paso en su lugar: la escena completa, con lo que el Mitpet pide. */
  function escena(indice) {
    const paso = MUDANZA.PASOS[indice];
    return `${retrato(paso.gesto, RETRATO)}<div>${encabezado(`paso ${indice + 1} de ${total}`)}<h3>${escapa(paso.titulo)}</h3>${paso.pide && partida.pets.length ? `<p class="mud-dice">«${escapa(paso.pide)}»</p>` : ''}<p>${escapa(paso.cuenta)}</p>${puntos(indice)}</div>${BOTON_DE_GUARDAR}`;
  }

  /* El paso visto desde otra página: un renglón que lleva a su lugar. */
  function tira(indice) {
    const paso = MUDANZA.PASOS[indice];
    return `${retrato(paso.gesto, RETRATO_DE_TIRA)}<div>${encabezado(`paso ${indice + 1} de ${total}`)}<h3>${escapa(paso.titulo)}</h3></div><a class="btn chico verde-b" href="${paso.pagina}">${escapa(paso.boton)}</a>${BOTON_DE_GUARDAR}`;
  }

  /* El paso recién cumplido: el Mitpet festeja y dice qué sigue. */
  function festejo(indice, sigue) {
    const paso = MUDANZA.PASOS[indice];
    const siguiente = MUDANZA.PASOS[sigue];
    return `${retrato(paso.festejo, RETRATO)}<div>${encabezado(`paso ${indice + 1} de ${total} cumplido ${premio(MUDANZA.PREMIO)}`)}<h3 class="mud-dice">«${escapa(paso.logro)}»</h3><p>Sigue: <b>${escapa(siguiente.titulo)}</b>. ${escapa(siguiente.cuenta)}</p><p class="fila"><a class="btn chico verde-b" href="${siguiente.pagina}">${escapa(siguiente.boton)}</a></p>${puntos(sigue)}</div>`;
  }

  /* El final: el premio del último paso con el de terminar, el regalo y la primera foto. En el Modo foto la tarjeta dice cómo tomarla. */
  function final() {
    const regalo = MUDANZA.REGALOS[guia().regalo];
    const loQueLlego = regalo
      ? `De regalo llegó ${regalo.llego}: <b>${escapa(regalo.nombre)}</b>. ${escapa(regalo.uso)} `
      : '';
    const laFoto =
      PAGINA === 'foto'
        ? 'Elige escenario, gesto y pose, y guarda su primera foto.'
        : 'Y tómale su primera foto de recuerdo.';
    return `${retrato('love', RETRATO)}<div>${encabezado(`terminada ${premio(MUDANZA.PREMIO + MUDANZA.PREMIO_FINAL)}`)}<h3>¡${escapa(nombre())} ya vive en Mitopía!</h3><p class="mud-dice">«${escapa(MUDANZA.PASOS[total - 1].logro)}»</p><p>${loQueLlego}${laFoto}</p><p class="fila">${regalo && PAGINA !== regalo.lugar ? `<a class="btn chico verde-b" href="${regalo.pagina}">${escapa(regalo.boton)}</a>` : ''}${PAGINA === 'foto' ? '' : '<a class="btn chico azul" href="foto.html">Tomar su primera foto</a>'}<button type="button" class="chico gris mud-cierra">Listo</button></p></div>`;
  }

  /* ---------- en la página ---------- */

  function ponLaTarjeta(clase, contenido) {
    const tarjeta = document.createElement('aside');
    const principal = busca('#contenido');
    const hoy = busca('#hoy');
    const tituloDeLaPagina = busca('.titulo-pag', principal);
    tarjeta.className = `mudanza ${clase}`;
    tarjeta.setAttribute('aria-label', titulo());
    tarjeta.innerHTML = contenido;
    if (tituloDeLaPagina) tituloDeLaPagina.parentNode.insertBefore(tarjeta, tituloDeLaPagina.nextSibling);
    else principal.insertBefore(tarjeta, hoy && !hoy.hidden ? hoy : principal.firstChild);
    cuerpo.classList.add('con-mudanza');
    return tarjeta;
  }
  function quita(tarjeta) {
    tarjeta.remove();
    cuerpo.classList.remove('con-mudanza');
  }
  function alGuardarla(tarjeta) {
    busca('.mud-guarda', tarjeta).addEventListener('click', () => {
      guia().oculta = 1;
      guardaLaPartida();
      quita(tarjeta);
      avisoDeLaPagina('Listo. La mudanza sigue cuando quieras: la encuentras en Misiones del día.');
    });
  }
  function cierraElFinal() {
    guia().cierre = 1;
    guardaLaPartida();
  }
  function ponElFinal() {
    const tarjeta = ponLaTarjeta('mud-escena mud-final', final());
    const guardaLaFoto = busca('#f-guarda');
    busca('.mud-cierra', tarjeta).addEventListener('click', () => {
      cierraElFinal();
      quita(tarjeta);
    });
    if (guardaLaFoto)
      guardaLaFoto.addEventListener(
        'click',
        () => {
          cierraElFinal();
          quita(tarjeta);
        },
        {
          once: true,
        },
      );
  }

  /* En la portada el paso va como la tercera tarjeta de «Hoy en Mitopía» (antes de adoptar, la portada ya invita al
     Refugio). */
  function ponElPasoEnLaPortada(indice) {
    const paso = MUDANZA.PASOS[indice];
    const donde = busca('#hoy .hoy-tarjeta[data-que="sigue"]');
    if (!donde) return;
    donde.href = paso.pagina;
    donde.classList.add('de-mudanza');
    donde.innerHTML = `${signo('casa')}<span><em>La mudanza · paso ${indice + 1} de ${total}</em><b>${escapa(paso.titulo)}</b><small>«${escapa(paso.pide || paso.boton)}»</small></span>`;
  }
  return {
    /* Al cargar una página, después de la portada. */
    empieza: function () {
      if (!partida || !partida.clasico || !busca('#contenido')) return;
      const toca = mudanzaQueToca(guia(), PAGINA, loMirado(partida).festejo);
      if (!toca) {
        pintaLosRetratos(); /* los retratos de las tarjetitas de premio, si las hay */
        return;
      }
      if (toca.que === 'final') {
        ponElFinal();
      } else if (toca.que === 'festejo') {
        ponLaTarjeta('mud-escena mud-festejo', festejo(toca.paso, toca.sigue));
        loMirado(partida).festejo = toca.sigue;
        guardaLaPartida();
      } else if (PAGINA === 'portada') {
        ponElPasoEnLaPortada(toca.paso);
      } else {
        alGuardarla(
          ponLaTarjeta(
            toca.enSuLugar ? 'mud-escena' : 'mud-tira',
            toca.enSuLugar ? escena(toca.paso) : tira(toca.paso),
          ),
        );
      }
      pintaLosRetratos();
    },
  };
}
