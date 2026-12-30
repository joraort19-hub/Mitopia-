/* El cielo de hoy: qué tiempo hace en cada tierra, debajo de su mapa y nunca encima. Cambia cada día y es igual para todos. */
import CIELOS from '../datos/cielos.json' with { type: 'json' };
import { busca, escapa } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { conLugar, PAGINA, paginaDeTierra, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { alPieDelMapa } from './al-pie.js';

/* En cielos.json, cada cielo es [dibujo, qué pasa, qué se nota, a dónde invita, qué dice su botón]. */
export function cieloDeHoy(tierra) {
  const cielos = CIELOS[tierra];
  const [dibujo, titulo, nota, va, boton] =
    cielos[Math.floor(azarDe(`cielo${tierra}${claveDelDia()}`)() * cielos.length)];
  return { dibujo, titulo, nota, va, boton };
}

function dibujoDelCielo(cielo, lado) {
  return `<img src="img/clima/${cielo.dibujo}.webp" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;
}

function deUnaTierra(tierra) {
  const cielo = cieloDeHoy(tierra);
  return `<aside class="cielo282" aria-label="El cielo de hoy">${dibujoDelCielo(cielo, 84)}<div><small>El cielo de hoy ${escapa(conLugar('en', tierra))}</small><b>${escapa(cielo.titulo)}</b><span>${escapa(cielo.nota)}</span></div><a class="btn chico azul" href="${cielo.va}">${escapa(cielo.boton)}</a></aside>`;
}

function deTodoElMundo() {
  const cielos = Object.keys(TIERRAS)
    .filter(tierra => CIELOS[tierra])
    .map(tierra => {
      const cielo = cieloDeHoy(tierra);
      return `<li><a href="${paginaDeTierra(tierra)}">${dibujoDelCielo(cielo, 60)}<b>${escapa(TIERRAS[tierra])}</b><small>${escapa(cielo.titulo)}</small></a></li>`;
    });
  return `<section class="cielos282" aria-labelledby="cielos-t"><h2 id="cielos-t">El cielo de hoy</h2><ul>${cielos.join('')}</ul></section>`;
}

export function ponElCieloDeHoy() {
  const mapa = busca('.mapa');
  if (!mapa || (PAGINA !== 'mapa' && !CIELOS[TIERRA])) {
    return;
  }
  alPieDelMapa().insertAdjacentHTML('afterend', PAGINA === 'mapa' ? deTodoElMundo() : deUnaTierra(TIERRA));
}
