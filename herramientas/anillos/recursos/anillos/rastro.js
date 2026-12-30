// Mitopía · Los Anillos del Gran Árbol: la hoja dorada que marca una huella en un lugar.
//
// Solo aparece en los lugares del capítulo que se está investigando. Va debajo de la ilustración, nunca encima; al tocarla, una
// lente enseña el detalle del dibujo que dice su acertijo. Si la huella tiene `ancla` (el undécimo asiento del Estadio), va junto a
// esa pieza de la página.
import { ABRE } from './agenda.js';
import { CAPITULOS } from './misterios/indice.js';
import { HOJA_DORADA, abreVentana, cadaQuePinten, loGanado } from './piezas.js';
import { claveDeLaPista, conPalabras, elAbierto, enMitopia, guardadoDe, juntaLaPista } from './reglas.js';

const ACERCA = 3;                            // cuántas veces más grande se ve el detalle en la lente

/** El detalle del dibujo, visto con lente. Sin ilustración (el asiento del Estadio), la hoja sola. */
function laLente(imagen, { x, y }) {
  if (!imagen) return `<div class="an-lente an-sin-dibujo">${HOJA_DORADA}</div>`;
  const fija = (valor) => Math.max(0, Math.min(100, valor));
  // El detalle queda al centro sin que la lente se salga del dibujo.
  const corre = (punto) => fija(((punto * ACERCA - 50) / (100 * ACERCA - 100)) * 100);
  return `<div class="an-lente" style="background-image:url('${encodeURI(imagen.currentSrc || imagen.src)}');background-size:${ACERCA * 100}%;background-position:${corre(x).toFixed(1)}% ${corre(y).toFixed(1)}%"></div>`;
}

function muestraLaHuella(portal, capitulo, pista, imagen, alCerrar) {
  const mio = guardadoDe(portal.partida()), { escapa } = portal, hecho = juntaLaPista(portal, mio, capitulo, pista);
  const texto = conPalabras(escapa(pista.texto), (palabra) => `<mark class="an-dicho">${palabra}</mark>`);
  const faltan = hecho.faltan
    ? `Te ${hecho.faltan === 1 ? 'falta una huella' : `faltan ${hecho.faltan} huellas`} de «${escapa(capitulo.titulo)}».`
    : `Ya tienes todas las huellas de «${escapa(capitulo.titulo)}». Falta entender qué pasó.`;
  abreVentana({
    titulo: pista.titulo,
    clase: 'an-huella-ventana',
    alCerrar,
    html: `${laLente(imagen, pista)}<h3>${escapa(pista.titulo)}</h3><p>${texto}</p>${loGanado(portal, hecho)}<p class="an-nota">${faltan}</p>` +
      `<p class="an-botones"><button type="button" class="btn" data-cierra>Seguir aquí</button><a class="btn verde-b" href="cuaderno.html?hoja=anillos#misterios">${hecho.faltan ? 'Ver el misterio' : 'Resolver el capítulo'}</a></p>`,
  });
}

export async function ponLaHuella(portal, clave) {
  const mio = guardadoDe(portal.partida()), { dia } = enMitopia();
  const abierto = elAbierto(mio, CAPITULOS.map(({ id }) => id), ABRE, dia);
  const enEsteLugar = abierto && CAPITULOS.find(({ id }) => id === abierto).pistas.find(({ lugar }) => lugar === clave);
  if (!enEsteLugar) return;
  const capitulo = (await import(`./misterios/${abierto}.js`)).default, pista = capitulo.pistas.find(({ id }) => id === enEsteLugar.id);
  const figura = [...document.querySelectorAll('main .escena22')].find((candidata) => candidata.offsetParent);
  const imagen = !pista.ancla && figura && figura.querySelector('img');
  if (!imagen && !pista.ancla) return;

  const hoja = document.createElement('button');
  hoja.type = 'button';
  hoja.className = `an-huella${pista.ancla ? '' : ' an-al-pie'}`;
  const nombra = () => {
    const ya = Boolean(guardadoDe(portal.partida()).pistas[claveDeLaPista(capitulo, pista)]);
    const [titulo, mas] = ya ? [pista.titulo, 'Volver a mirar la huella'] : ['Una hoja dorada', 'No estaba aquí antes'];
    hoja.classList.toggle('an-ya', ya);
    hoja.innerHTML = pista.ancla ? HOJA_DORADA : `${HOJA_DORADA}<span><b>${portal.escapa(titulo)}</b><small>${mas}</small></span>`;
    if (pista.ancla) hoja.setAttribute('aria-label', `${titulo}. ${mas}`);
  };
  hoja.addEventListener('click', () => muestraLaHuella(portal, capitulo, pista, imagen, nombra));
  nombra();
  if (pista.ancla) cadaQuePinten(`#${pista.ancla}`, (puesto) => puesto.append(hoja));
  else figura.after(hoja);
}
