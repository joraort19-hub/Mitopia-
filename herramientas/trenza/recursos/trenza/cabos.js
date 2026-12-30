// Mitopía · La Trenza: los cabos sueltos de hoy.
//
// Tres cada día, los mismos para todo el mundo: quién estuvo, en dónde quedó y cuál no estuvo. Fallar no cuesta: se intenta otra
// vez. El de «en dónde» no se contesta aquí: hay que ir al lugar. Con los tres se hace un hilito.
import { elCaboDeCual, elCaboDeQuien, elCaboEscondido } from './dia.js';
import { LUGARES, NUDOS, PERSONAJES } from './indice.js';
import { ic, loGanado, suena } from './piezas.js';
import { guardadoDe, losRecogidos, recogeElCabo } from './reglas.js';

export function pinta(comun, zona) {
  const { portal } = comun, { escapa } = portal, hoy = portal.hoy();
  const quien = elCaboDeQuien(hoy, NUDOS), donde = elCaboEscondido(hoy, NUDOS), cual = elCaboDeCual(hoy, NUDOS);
  const elNudo = (id) => NUDOS.find((nudo) => nudo.id === id), titulo = (id) => `«${escapa(elNudo(id).titulo)}»`;

  zona.innerHTML = `
    <p class="tz-de-que-va">La Trenza suelta tres cabos cada día. Recoge los tres y se vuelven un <b>hilito</b>, que abre una versión aunque no tengas ningún objeto de ese nudo. Mañana hay otros tres. Si un día no vienes, no pierdes nada.</p>
    <div class="tz-hilito" aria-live="polite"></div>
    <div class="tz-cabos">
      <section class="caja" data-cabo="quien"><h2>¿Quién estuvo ahí?</h2><div class="in"><p><b>${titulo(quien.nudo)}</b>. ${escapa(elNudo(quien.nudo).gancho)}</p><div class="tz-opciones">${quien.entre.map((id) =>
        `<button type="button" data-es="${id}"><img src="img/personajes/${id}-c.webp" width="72" height="72" alt="" decoding="async"><span>${escapa(PERSONAJES[id])}</span></button>`).join('')}</div><div class="tz-dicho" aria-live="polite"></div></div></section>
      <section class="caja" data-cabo="donde"><h2>¿En dónde quedó?</h2><div class="in"><p><b>${titulo(donde.nudo)}</b>. ${escapa(elNudo(donde.nudo).gancho)}</p><p>El cabo se atoró en uno de estos lugares. Ve a buscarlo: está debajo de la ilustración.</p><div class="tz-lugares">${donde.entre.map((clave) =>
        `<a class="btn chico" href="${LUGARES[clave].pagina}">${ic('mapa')} ${escapa(LUGARES[clave].nombre)}</a>`).join('')}</div><div class="tz-dicho" aria-live="polite"></div></div></section>
      <section class="caja" data-cabo="cual"><h2>¿Cuál no estuvo?</h2><div class="in"><p><b>${titulo(cual.nudo)}</b>. ${escapa(elNudo(cual.nudo).gancho)}</p><p>Tres de estos objetos se acuerdan. Uno se coló.</p><div class="tz-opciones">${cual.entre.map((id) =>
        `<button type="button" data-es="${id}">${portal.icono(id, 72)}<span>${escapa(portal.nombre(id))}</span></button>`).join('')}</div><div class="tz-dicho" aria-live="polite"></div></div></section>
    </div>`;

  const LO_QUE_SE_DICE = {
    quien: `${escapa(PERSONAJES[quien.quien])} estuvo ahí.`,
    donde: `Estaba aquí: ${escapa(LUGARES[donde.lugar].nombre)}.`,
    cual: `${escapa(portal.nombre(cual.cual))} se acuerda de otra cosa.`,
  };

  function yaEsta(cabo, premio = '') {
    const caja = zona.querySelector(`[data-cabo="${cabo}"]`), nudo = { quien, donde, cual }[cabo].nudo;
    caja.classList.add('tz-recogido');
    caja.querySelectorAll('button').forEach((boton) => { boton.disabled = true; });
    caja.querySelector('.tz-dicho').innerHTML = `${premio}<p>${LO_QUE_SE_DICE[cabo]} <a href="#${nudo}">Leer qué pasó</a></p>`;
  }

  function pintaElHilito() {
    const recogidos = Object.values(losRecogidos(comun.mio, hoy)).filter(Boolean).length;
    zona.querySelector('.tz-hilito').innerHTML = portal.partida()
      ? `<p>${recogidos === 3 ? '<b>Hiciste el hilito de hoy.</b>' : `Llevas <b>${recogidos}</b> de 3 cabos.`} Tienes ${comun.mio.hilitos === 1 ? '<b>1</b> hilito' : `<b>${comun.mio.hilitos}</b> hilitos`} para gastar.</p>`
      : '<p>De visita puedes intentarlo. Para guardar los hilitos hace falta <a href="entrar.html">una cuenta</a>.</p>';
  }

  function contesta(cabo, boton, correcta) {
    if (boton.dataset.es !== correcta) {
      boton.disabled = true;
      boton.classList.add('tz-no-es');
      zona.querySelector(`[data-cabo="${cabo}"] .tz-dicho`).innerHTML = '<p>No fue por ahí. Intenta con otra opción.</p>';
      return;
    }
    boton.classList.add('tz-es');
    comun.mio = portal.partida() ? guardadoDe(portal.partida()) : comun.mio;
    const hecho = recogeElCabo(portal, comun.mio, cabo);
    yaEsta(cabo, loGanado(portal, hecho, hecho.hilito ? 'y un hilito' : ''));
    suena(portal, hecho.hilito);
    pintaElHilito();
    comun.alCambiar();
  }

  const recogidos = losRecogidos(comun.mio, hoy);
  Object.keys(recogidos).filter((cabo) => recogidos[cabo]).forEach((cabo) => yaEsta(cabo));
  zona.querySelectorAll('[data-cabo="quien"] button').forEach((boton) => boton.addEventListener('click', () => contesta('quien', boton, quien.quien)));
  zona.querySelectorAll('[data-cabo="cual"] button').forEach((boton) => boton.addEventListener('click', () => contesta('cual', boton, cual.cual)));
  pintaElHilito();
}

