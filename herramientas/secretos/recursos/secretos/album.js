// Mitopía · secretos de los interiores: el Libro de secretos (cuaderno.html?hoja=secretos).
//
// Arriba, la repisa de los tesoros (repisa.js). Después, una sección por tierra con el hilo de su historia, los recuerdos de cada lugar (los que faltan, en blanco y con el
// camino para ir a buscarlos) y su tesoro. Los recuerdos se tocan para volver a leer su secreto.
import { avanceDe, guardadoDe } from './reglas.js';
import { elEscudo, elMedallon, elTesoro, ic } from './piezas.js';
import { laRepisa } from './repisa.js';
import { EPILOGO, LUGARES, TIERRAS } from './tablas.js';

export async function pintaElAlbum(portal) {
  const zona = portal.uno('#secretos-dyn'), mio = guardadoDe(portal.partida()), escapa = portal.escapa;
  const lugares = Object.keys(LUGARES), hallados = lugares.filter((clave) => mio.hallados[clave]);
  // Los recuerdos se nombran con su historia: solo se descargan las de las tierras donde ya se encontró algo.
  const conHallazgos = Object.keys(TIERRAS).filter((tierra) => hallados.some((clave) => LUGARES[clave].tierra === tierra));
  const historias = Object.assign({}, ...(await Promise.all(conHallazgos.map((tierra) => import(`./historias/${tierra}.js`)))).map((modulo) => modulo.default));

  function casilla(clave) {
    const { nombre, pagina } = LUGARES[clave];
    return mio.hallados[clave]
      ? `<li><button type="button" class="sc-casilla sc-llena" data-lugar="${clave}">${elMedallon(clave, 84)}<b>${escapa(historias[clave].secreto.recuerdo)}</b><small>${escapa(nombre)}</small></button></li>`
      : `<li><a class="sc-casilla" href="${escapa(pagina)}"><span class="sc-hueco" aria-hidden="true">?</span><b>${escapa(nombre)}</b><small>Ir a buscarlo</small></a></li>`;
  }

  function seccion(tierra) {
    const { nombre, hilo, final, tesoro, titulo } = TIERRAS[tierra], { total, hallados: van, completa } = avanceDe(tierra, LUGARES, mio);
    const suyos = lugares.filter((clave) => LUGARES[clave].tierra === tierra);
    const premio = completa
      ? `<div class="sc-premio">${elTesoro(tierra, 96)}<div><b>${escapa(tesoro.nombre)}</b><p>${escapa(tesoro.descripcion)}</p><small>Título: ${escapa(titulo)}</small></div></div>` +
        `<details class="sc-otra-vez"><summary>${escapa(final.titulo)}</summary><p>${escapa(final.relato)}</p></details>`
      : `<div class="sc-premio">${elTesoro(tierra, 72, false)}<p>Con los ${total} recuerdos sabrás cómo termina la historia y te llevarás su tesoro.</p></div>`;
    return `<div class="caja sc-tierra" id="secretos-${tierra}"><h2>${elEscudo(tierra)} ${escapa(nombre)} <small>${van} de ${total}</small></h2><div class="in"><p class="sc-hilo">${escapa(hilo)}</p>` +
      `<ul class="sc-casillas">${suyos.map(casilla).join('')}</ul>${premio}</div></div>`;
  }

  function pinta() {
    const cuantos = lugares.filter((clave) => mio.hallados[clave]).length;
    zona.innerHTML =
      '<p class="centro">Cada interior de Mitopía cuenta una historia y esconde un secreto en un detalle de su ilustración. Entra al lugar, toca «Aquí hay un secreto» y deja que el acertijo te lleve.</p>' +
      `<p class="centro">Has encontrado <b>${cuantos}</b> de ${lugares.length} secretos.</p>` +
      `<div class="sc-barra" role="meter" aria-valuemin="0" aria-valuemax="${lugares.length}" aria-valuenow="${cuantos}" aria-label="Secretos encontrados"><i style="width:${(100 * cuantos / lugares.length).toFixed(1)}%"></i></div>` +
      (mio.fin ? `<div class="caja sc-tierra sc-fin"><h2>${ic('trofeo')} ${escapa(EPILOGO.titulo)}</h2><div class="in"><p>${escapa(EPILOGO.relato)}</p></div></div>` : '') +
      Object.keys(TIERRAS).map(seccion).join('');
    zona.querySelector('.sc-tierra').before(laRepisa(portal, mio));
  }

  zona.addEventListener('click', async (toque) => {
    const casillaTocada = toque.target.closest('[data-lugar]');
    if (!casillaTocada) return;
    try {
      const { abreElMirador } = await import('./mirador.js');
      await abreElMirador(portal, casillaTocada.dataset.lugar);
    } catch (error) {
      console.error(error);
      portal.avisa('No se pudo abrir la ilustración. Revisa tu conexión y vuelve a intentarlo.', true);
    }
  });
  pinta();
  // Quien llega a una parte del libro (#tesoros, #secretos-aurora) la encuentra ya pintada.
  const aDonde = location.hash && document.getElementById(location.hash.slice(1));
  if (aDonde) aDonde.scrollIntoView();
}
