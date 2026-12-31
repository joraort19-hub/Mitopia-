// Mitopía · La Trenza: la página (cuaderno.html?hoja=trenza).
//
// Arriba, lo que llevas. Abajo, una de cuatro vistas, según la dirección: la trenza entera (sin nada), los cabos de hoy (#hoy),
// las memorias de tus objetos (#memorias) o un nudo (#tres-brotes). Cada vista vive en su módulo y se descarga al abrirla.
import { ENTRADA, HILOS as LOS_HILOS, NUDOS } from './indice.js';
import { elIcono } from './piezas.js';
import { HILOS, cuantosApretados, elQueSigue, guardadoDe, losRecogidos, porContar, yaSeOyo } from './reglas.js';

const PESTANAS = { trenza: ['La trenza', () => import('./telar.js')], hoy: ['Cabos de hoy', () => import('./cabos.js')], memorias: ['Tus memorias', () => import('./memorias.js')] };
const EL_NUDO = () => import('./nudo.js');

export async function pintaLaPagina(portal, zona) {
  const { escapa, numero } = portal;
  let cual = '';

  /** Lo que comparten las vistas. De visita, `mio` dura mientras la página esté abierta. */
  const comun = { portal, mio: guardadoDe(portal.partida()), alCambiar: pintaLaCabeza };

  zona.innerHTML = `
    <section class="tz-cabeza" aria-label="Lo que llevas de la Trenza"></section>
    <nav class="tz-pestanas" aria-label="Las partes de la Trenza"></nav>
    <div class="tz-vista-de" id="tz-vista"></div>`;
  const cabeza = zona.querySelector('.tz-cabeza'), pestanas = zona.querySelector('.tz-pestanas'), vista = zona.querySelector('#tz-vista');

  function pintaLaCabeza() {
    const { mio } = comun, van = cuantosApretados(mio, NUDOS), sigue = elQueSigue(portal, mio, NUDOS);
    cabeza.innerHTML = `<p class="tz-entrada">${escapa(ENTRADA)}</p>
      <ul class="tz-cuenta">${HILOS.map((hilo) => `<li class="tz-de-${hilo}">${elIcono(hilo)}<span><b>${LOS_HILOS[hilo].nombre}</b><small>${LOS_HILOS[hilo].tema}</small></span><strong>${NUDOS.filter((nudo) => yaSeOyo(mio, nudo, hilo)).length}<small> de ${NUDOS.length}</small></strong></li>`).join('')}</ul>
      <div class="tz-avance"><div class="tz-barra" role="img" aria-label="${van} de ${NUDOS.length} nudos apretados"><i style="width:${(van / NUDOS.length) * 100}%"></i></div>
      <p><b>${numero(van)}</b> de ${NUDOS.length} nudos apretados${mio.hilitos ? ` · tienes <b>${mio.hilitos}</b> ${mio.hilitos === 1 ? 'hilito' : 'hilitos'}` : ''}</p></div>
      ${sigue ? `<a class="btn verde-b tz-sigue" href="#${sigue.id}">${van ? 'Seguir con' : 'Empezar por'} «${escapa(sigue.titulo)}»</a>` : '<p class="tz-completa">La trenza está entera. La sostienes tú.</p>'}`;
    const faltan = portal.partida() ? { hoy: Object.values(losRecogidos(mio, portal.hoy())).filter((ya) => !ya).length, memorias: porContar(portal, mio, NUDOS).length } : {};
    pestanas.innerHTML = Object.entries(PESTANAS).map(([clave, [nombre]]) =>
      `<a href="#${clave}"${clave === cual ? ' aria-current="page"' : ''}>${nombre}${faltan[clave] ? ` <b class="tz-faltan" aria-label="${faltan[clave]} por hacer">${numero(faltan[clave])}</b>` : ''}</a>`).join('');
  }

  const laPedida = () => {
    const pedida = decodeURIComponent(location.hash.slice(1));
    return Object.hasOwn(PESTANAS, pedida) || NUDOS.some(({ id }) => id === pedida) ? pedida : 'trenza';
  };

  async function abre(pedida) {
    const nudo = NUDOS.find(({ id }) => id === pedida), antes = cual;
    cual = pedida;
    zona.classList.toggle('tz-en-un-nudo', Boolean(nudo));
    pintaLaCabeza();
    vista.innerHTML = '<div data-espera></div>';
    try {
      const modulo = await (nudo ? EL_NUDO : PESTANAS[pedida][1])();
      if (cual === pedida) await modulo.pinta(comun, vista, nudo || antes);
    } catch (error) {
      console.error(error);
      vista.innerHTML = '<div class="caja"><div class="in centro"><p>Esta parte no llegó. Revisa tu conexión.</p><p><button type="button" class="btn" data-otra-vez>Intentar otra vez</button></p></div></div>';
      vista.querySelector('[data-otra-vez]').addEventListener('click', () => abre(pedida));
    }
  }

  window.addEventListener('hashchange', async () => {
    const pedida = laPedida(), vieneDeUnNudo = NUDOS.some(({ id }) => id === cual);
    if (pedida === cual) return;
    await abre(pedida);
    // Al salir de un nudo, la trenza se abre a su altura (lo hace telar.js); lo demás empieza desde arriba.
    if (pedida !== 'trenza' || !vieneDeUnNudo) zona.scrollIntoView({ block: 'start' });
  });
  await abre(laPedida());
}
