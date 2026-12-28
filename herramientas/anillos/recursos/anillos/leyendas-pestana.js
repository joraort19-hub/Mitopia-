// Mitopía · Los Anillos del Gran Árbol: la pestaña de las leyendas de los Oyentes.
//
// Hay una por tierra y la cuenta alguien que vive ahí. Al terminarla se pregunta qué crees: no hay respuesta buena, pero
// contestar enseña tres letras de la escritura de ramas. Con las nueve aparece la última.
import { ABRE } from './agenda.js';
import { LEYENDAS } from './leyendas.js';
import { abreVentana, conMayuscula, cuando, dice, enRamas, laCara, loGanado, parrafos } from './piezas.js';
import { ponLaFrase } from './ramas.js';
import { leeLaLeyenda, letrasConocidas, LAS_LETRAS, yaAbrio, yaSalioLaOculta } from './reglas.js';

const escudo = (tierra, lado) => `<img src="img/escudos/esc-${tierra}-64.webp" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;

/** Abre una leyenda para leerla. Al contestar, se queda abierta con lo que enseña. */
function cuentala(comun, leyenda) {
  const { portal, mio, alfabeto } = comun, { escapa } = portal;
  let premio = '', cambio = false;

  const cuerpo = () => {
    const opinion = mio.creo[leyenda.id], yaLeida = Boolean(mio.leidas[leyenda.id]);
    const letras = leyenda.letras ? `<p class="an-donde">Esta tierra guarda tres letras de los Oyentes:</p>${enRamas(leyenda.letras, alfabeto, { conocidas: new Set(leyenda.letras) })}` : '';
    return `<h3>${escapa(leyenda.titulo)}</h3>${leyenda.inscripcion ? '<div class="an-escrito"></div>' : ''}${dice(leyenda.retrato, `<b>${escapa(leyenda.narra)}</b>${parrafos(leyenda.relato, escapa)}`, 84)}
      <div class="an-que-crees"><p><b>${escapa(leyenda.pregunta)}</b></p><div class="an-opciones">${leyenda.opciones.map((opcion, cual) => `<button type="button" data-opcion="${cual}" aria-pressed="${opinion === cual}">${escapa(opcion)}</button>`).join('')}</div></div>
      ${yaLeida ? `${premio}${letras}<p class="an-cabo">${escapa(leyenda.cabo)}</p><p class="an-botones"><button type="button" class="btn" data-cierra>Cerrar el libro</button></p>` : `<p class="an-nota">No hay respuesta buena ni mala.${leyenda.letras ? ' Contesta y te enseño sus letras.' : ''}</p>`}`;
  };
  const ventana = abreVentana({ titulo: leyenda.titulo, html: cuerpo(), clase: 'an-lectura', alCerrar: () => { if (cambio) comun.repinta(); } });
  const dentro = ventana.querySelector('.an-dentro');
  const vestida = () => {
    if (leyenda.inscripcion) ponLaFrase(comun, dentro.querySelector('.an-escrito'), leyenda.id, leyenda.inscripcion);
  };
  vestida();
  ventana.addEventListener('click', (toque) => {
    const opcion = toque.target.closest('[data-opcion]');
    if (!opcion || !comun.puedeGuardar()) return;
    premio = loGanado(portal, leeLaLeyenda(portal, mio, leyenda, Number(opcion.dataset.opcion))) || premio;
    cambio = true;
    dentro.innerHTML = cuerpo();
    vestida();
    dentro.querySelector('.an-que-crees').scrollIntoView({ block: 'start' });
  });
}

export function pinta(comun, panel) {
  const { portal, mio, hoy, alfabeto } = comun, { escapa } = portal;
  const conocidas = letrasConocidas(mio, LEYENDAS), completas = yaSalioLaOculta(mio, LEYENDAS);
  const tarjeta = (leyenda) => {
    const { id, tierra, titulo, narra, retrato, letras } = leyenda, leida = Boolean(mio.leidas[id]);
    if (!yaAbrio(ABRE, id, hoy)) return `<li><div class="an-leyenda an-cerrada">${escudo(tierra, 44)}<span><b>${escapa(conMayuscula(portal.enTierra(tierra)))}</b><small>La cuentan ${cuando(ABRE[id], hoy)}</small></span></div></li>`;
    return `<li><button type="button" class="an-leyenda${leida ? ' an-leida' : ''}" data-leyenda="${id}">${laCara(retrato, 60)}<span><b>${escapa(titulo)}</b><small>${escapa(narra)}, ${escapa(portal.enTierra(tierra, 'en'))}</small>${leida ? enRamas(letras, alfabeto, { conocidas: new Set(letras) }) : '<small class="an-guarda">Guarda tres letras</small>'}</span></button></li>`;
  };
  const oculta = LEYENDAS.find((leyenda) => leyenda.oculta);
  panel.innerHTML = `
    ${dice('rulito', '<p>Antes de que las tierras tuvieran nombre vivieron aquí los Oyentes. Escribían con ramitas y se fueron muertos de risa. Dejaron veintisiete letras, tres en cada tierra, y a alguien que se sabe el cuento.</p>', 84)}
    <ul class="an-leyendas">${LEYENDAS.filter((leyenda) => !leyenda.oculta).map(tarjeta).join('')}</ul>
    ${completas ? `<button type="button" class="an-leyenda an-la-oculta" data-leyenda="${oculta.id}">${laCara(oculta.retrato, 60)}<span><b>${escapa(oculta.titulo)}</b><small>Las veintisiete letras juntas dicen algo más</small></span></button>` : `<p class="centro an-nota">Conoces ${conocidas.size} de ${LAS_LETRAS} letras. Dicen que cuando alguien las vuelve a juntar aparece una leyenda que no está en esta lista.</p>`}`;
  panel.querySelectorAll('[data-leyenda]').forEach((boton) => boton.addEventListener('click', () => cuentala(comun, LEYENDAS.find(({ id }) => id === boton.dataset.leyenda))));
}
