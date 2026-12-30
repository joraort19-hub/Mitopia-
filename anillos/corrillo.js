// Mitopía · Los Anillos del Gran Árbol: lo que se cuenta en cada tierra.
//
// En cada tierra se cuenta el mismo rumor de otra manera. Cuando hay algo que oír, un vecino lo cuenta desde su tarjeta de «Hoy
// por aquí», debajo del mapa (la pone el portal, mundo/anillos.js); la versión se guarda en la página de los Anillos, donde se
// comparan todas.
import { ABRE } from './agenda.js';
import { abreVentana, dice, laCara } from './piezas.js';
import { PAQUETES } from './rumores/indice.js';
import { cuantasOyo, enMitopia, guardadoDe, oyeLaVersion, PARA_ACLARAR, porOirEn, yaAbrio } from './reglas.js';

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
      `<p class="an-botones">${porOir.length ? '<button type="button" class="btn" data-otra>¿Y qué más se cuenta?</button>' : '<button type="button" class="btn" data-cierra>Seguir paseando</button>'}<a class="btn verde-b" href="cuaderno.html?hoja=anillos#rumores">Comparar versiones</a></p>`;
  };
  const ventana = abreVentana({ titulo: 'Lo que se cuenta aquí', html: deEseRumor(), alCerrar });
  ventana.addEventListener('click', (toque) => {
    if (toque.target.closest('[data-otra]')) ventana.querySelector('.an-dentro').innerHTML = deEseRumor();
  });
}

/** El vecino con algo que contar, si en esa tierra corre una versión que el jugador no ha oído. Sin él, la tarjeta se queda como estaba. */
export async function ponElCorrillo(portal, { tierra, tarjeta }) {
  if (!tarjeta) return;
  const { dia } = enMitopia(), mio = guardadoDe(portal.partida());
  const abiertos = Object.keys(PAQUETES).filter((id) => yaAbrio(ABRE, id, dia) && PAQUETES[id].some((rumor) => !mio.rumores[rumor]));
  const paquetes = await Promise.all(abiertos.map(async (id) => (await import(`./rumores/${id}.js`)).default));
  const porOir = porOirEn(tierra, paquetes, mio, ABRE, dia);
  if (!porOir.length) return;
  const comoEstaba = tarjeta.innerHTML, { quien, retrato } = porOir[0].dicho;
  tarjeta.querySelector('.pa-dibujo').innerHTML = laCara(retrato, 72);
  tarjeta.querySelector('b').textContent = '¿Ya supiste?';
  tarjeta.querySelector('p').textContent = `${quien} tiene ${porOir.length === 1 ? 'un rumor nuevo' : `${porOir.length} rumores nuevos`} que contarte.`;
  tarjeta.querySelector('.pa-botones').innerHTML = '<button type="button" class="chico verde-b" data-oye>Oír el rumor</button>';
  tarjeta.querySelector('[data-oye]').addEventListener('click', () => cuentaElRumor(portal, tierra, porOir, () => { if (!porOir.length) tarjeta.innerHTML = comoEstaba; }));
}
