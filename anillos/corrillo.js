// Mitopía · Los Anillos del Gran Árbol: el corrillo de cada mapa y la hoja que sube por el río del Centro.
//
// En cada tierra se cuenta el mismo rumor de otra manera. Cuando hay algo que oír, un vecino aparece junto al camino y lo
// cuenta: la versión se guarda en la página de los Anillos, donde se comparan todas.
import { ABRE } from './agenda.js';
import { CAPITULOS } from './misterios/indice.js';
import { HOJA_DORADA, abreVentana, dice, laCara } from './piezas.js';
import { PAQUETES } from './rumores/indice.js';
import { cuantasOyo, enMitopia, guardadoDe, oyeLaVersion, PARA_ACLARAR, porOirEn, yaAbrio } from './reglas.js';

const DONDE_SUBE_LA_HOJA = { x: 56.5, y: 74 };      // en % del mapa del Centro: en el agua, arriba del segundo puente

function cuentaElRumor(portal, tierra, porOir, alCerrar) {
  const mio = guardadoDe(portal.partida()), { escapa } = portal;
  const deEseRumor = () => {
    const { rumor, version, dicho } = porOir[0];
    oyeLaVersion(portal, mio, rumor, version);
    porOir.shift();
    const van = cuantasOyo(mio, rumor), total = rumor.versiones.length;
    const sigue = van >= PARA_ACLARAR
      ? `Ya oíste ${van} de ${total} versiones. Con eso puedes aclararlo, o seguir oyendo.`
      : 'En otra tierra lo cuentan distinto. Junta dos versiones y busca qué tienen en común.';
    return `<h3>${escapa(rumor.asunto)}</h3>${dice(dicho.retrato, `<b>${escapa(dicho.quien)}</b><p>${escapa(dicho.dice)}</p>`, 84)}<p class="an-nota">${sigue}</p>` +
      `<p class="an-botones">${porOir.length ? '<button type="button" class="btn" data-otra>¿Y qué más se cuenta?</button>' : '<button type="button" class="btn" data-cierra>Seguir paseando</button>'}<a class="btn verde-b" href="anillos.html#rumores">Comparar versiones</a></p>`;
  };
  const ventana = abreVentana({ titulo: 'Lo que se cuenta aquí', html: deEseRumor(), alCerrar });
  ventana.addEventListener('click', (toque) => {
    if (toque.target.closest('[data-otra]')) ventana.querySelector('.an-dentro').innerHTML = deEseRumor();
  });
}

/** El vecino con algo que contar, si en esa tierra corre una versión que el jugador no ha oído. */
async function ponAlVecino(portal, { tierra, x, y }, mapa) {
  const { dia } = enMitopia(), mio = guardadoDe(portal.partida());
  const abiertos = Object.keys(PAQUETES).filter((id) => yaAbrio(ABRE, id, dia) && PAQUETES[id].some((rumor) => !mio.rumores[rumor]));
  const paquetes = await Promise.all(abiertos.map(async (id) => (await import(`./rumores/${id}.js`)).default));
  const porOir = porOirEn(tierra, paquetes, mio, ABRE, dia);
  if (!porOir.length) return;
  const vecino = document.createElement('button'), { quien, retrato } = porOir[0].dicho;
  vecino.type = 'button';
  vecino.className = 'an-corrillo';
  vecino.style.left = `${x}%`;
  vecino.style.top = `${y}%`;
  vecino.setAttribute('aria-label', `${quien} tiene algo que contarte. Hay ${porOir.length === 1 ? 'un rumor nuevo' : `${porOir.length} rumores nuevos`} aquí.`);
  vecino.innerHTML = `${laCara(retrato, 56)}<span>¿Ya supiste?</span>`;
  vecino.addEventListener('click', () => cuentaElRumor(portal, tierra, porOir, () => { if (!porOir.length) vecino.remove(); }));
  mapa.append(vecino);
}

/** La hoja que sube del río del Centro: está ahí hasta que se resuelve el primer capítulo. */
function ponLaHojaDelRio(portal, mapa) {
  const primero = CAPITULOS[0].id;
  if (!yaAbrio(ABRE, primero, enMitopia().dia) || guardadoDe(portal.partida()).resueltos[primero]) return;
  const hoja = document.createElement('a');
  hoja.className = 'an-hoja-del-rio';
  hoja.href = 'anillos.html#misterios';
  hoja.style.left = `${DONDE_SUBE_LA_HOJA.x}%`;
  hoja.style.top = `${DONDE_SUBE_LA_HOJA.y}%`;
  hoja.setAttribute('aria-label', 'Una hoja dorada sale del río y sube. ¿Las hojas suben?');
  hoja.innerHTML = HOJA_DORADA;
  mapa.append(hoja);
}

/** `corrillo` es { tierra, x, y }: dónde se junta la gente en ese mapa, en % de la ilustración. */
export async function ponElCorrillo(portal, corrillo) {
  const mapa = portal.uno('.mapa');
  if (!mapa) return;
  if (corrillo.tierra === 'isla') ponLaHojaDelRio(portal, mapa);
  await ponAlVecino(portal, corrillo, mapa);
}
