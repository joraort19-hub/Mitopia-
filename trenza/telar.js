// Mitopía · La Trenza: la trenza entera, del nudo más viejo a la punta.
//
// Cuelga a lo largo de un día: empieza de madrugada, antes de que hubiera nombres, y acaba al atardecer, que es hoy. Cada renglón
// es un nudo. Su pedazo de trenza se dibuja cuando se acerca a la pantalla y otra vez si cambia de tamaño.
import { laPunta, unTramo } from './dibujo.js';
import { LUGARES, NUDOS, TRAMOS } from './indice.js';
import { laVista, losTresHilos } from './piezas.js';
import { HILOS, estaApretado, seAbre, yaSeOyo } from './reglas.js';

const CERCA = '500px';                       // desde qué distancia se empieza a dibujar

export function pinta({ portal, mio }, zona, vengoDe) {
  const { escapa } = portal, conPunta = NUDOS.find(({ ultimo }) => ultimo);

  function elRenglon(nudo) {
    const apretado = estaApretado(mio, nudo), abierto = seAbre(mio, nudo, NUDOS);
    return `<li class="tz-renglon${apretado ? ' tz-apretado' : ''}${abierto ? '' : ' tz-cerrado'}" data-nudo="${nudo.id}">
      <a class="tz-vista" href="#${nudo.id}" tabindex="-1" aria-hidden="true">${laVista(nudo.lugares[0], '(max-width:760px) calc(100vw - 134px), 270px')}<span>${escapa(LUGARES[nudo.lugares[0]].nombre)}</span></a>
      <span class="tz-cuerda" data-cuerda="${nudo.id}" aria-hidden="true"></span>
      <a class="tz-ficha" href="#${nudo.id}"><small>${escapa(nudo.cuando)}</small><b>${escapa(nudo.titulo)}</b><span>${escapa(nudo.gancho)}</span>${losTresHilos(mio, nudo)}</a></li>`;
  }

  zona.innerHTML = `<div class="tz-telar">${TRAMOS.map(({ titulo, dice }, lugar) => `
    <section class="tz-tramo tz-tramo-${lugar + 1}" aria-label="${escapa(titulo)}"><header><h2>${escapa(titulo)}</h2><span class="tz-cuerda" data-cuerda="tramo-${lugar + 1}" aria-hidden="true"></span><p>${escapa(dice)}</p></header>
    <ol>${NUDOS.filter(({ tramo }) => tramo === lugar + 1).map(elRenglon).join('')}</ol></section>`).join('')}
    <div class="tz-punta"><span class="tz-cuerda" data-cuerda="punta" aria-hidden="true"></span></div></div>`;

  /* ---------- el dibujo ---------- */

  const oidasDe = (nudo) => HILOS.filter((hilo) => yaSeOyo(mio, nudo, hilo));

  /** Cómo va cada pedazo: el de un nudo, según lo que se sabe de él; el de un título, como el nudo que le sigue. */
  function comoVa(cual) {
    const tramo = /^tramo-(\d)$/.exec(cual);
    if (tramo) {
      const primero = NUDOS.find((nudo) => nudo.tramo === Number(tramo[1]));
      return { oidas: oidasDe(primero), principio: tramo[1] === '1' };
    }
    const nudo = NUDOS.find(({ id }) => id === cual);
    return { oidas: oidasDe(nudo), apretada: estaApretado(mio, nudo), doble: Boolean(mio.secretos[nudo.id]) };
  }

  function dibuja(cuerda) {
    const { width: ancho, height: alto } = cuerda.getBoundingClientRect(), cual = cuerda.dataset.cuerda;
    const medida = `${Math.round(ancho)}x${Math.round(alto)}`;
    if (!alto || cuerda.dataset.medida === medida) return;
    cuerda.dataset.medida = medida;
    cuerda.innerHTML = cual === 'punta'
      ? laPunta({ ancho, alto, oidas: oidasDe(conPunta), amarrada: estaApretado(mio, conPunta) })
      : unTramo({ ancho, alto, ...comoVa(cual) });
  }

  const alCambiarDeTamano = new ResizeObserver((cambios) => cambios.forEach(({ target }) => dibuja(target)));
  const alAcercarse = new IntersectionObserver((cambios) => cambios.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    alAcercarse.unobserve(target);
    alCambiarDeTamano.observe(target);
  }), { rootMargin: `${CERCA} 0px` });
  zona.querySelectorAll('.tz-cuerda').forEach((cuerda) => alAcercarse.observe(cuerda));

  const deDonde = vengoDe && zona.querySelector(`[data-nudo="${vengoDe}"]`);
  if (deDonde) {
    deDonde.scrollIntoView({ block: 'center' });
    deDonde.querySelector('.tz-ficha').focus({ preventScroll: true });
  }
}
