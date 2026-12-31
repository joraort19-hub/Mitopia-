/* «Hoy por aquí»: lo que hay para hacer en un mapa, en tarjetas debajo de su ilustración.

   Sobre una ilustración no va nada, ni personajes ni objetos. Quien trae algo para un mapa entrega aquí su tarjeta:

     { cual, dibujo, titulo, dice, botones: [{ txt, href o alTocar, cls }] }

   y la que hoy no toca no entrega nada. */
import { tarjetaDelEstadio } from '../copa/en-el-mundo.js';
import { busca, escapa } from '../nucleo/dom.js';
import { conLugar } from '../nucleo/pagina.js';
import { tarjetaDeLaAmistad } from '../mitpet/amistades.js';
import { tarjetaDelAgua } from '../pociones/aguas.js';
import { tarjetaDelPersonaje } from '../viajeros/personajes.js';
import { alPieDelMapa } from './al-pie.js';
import { tarjetaDelCorrillo, tarjetaDeLaHoja } from './anillos.js';
import { tarjetaDeExplorar } from './explorar.js';
import { mapaDeAqui } from './hallazgos.js';
import { tarjetaDelCapitan, tarjetaDelFruto } from './isla.js';
import { tarjetaDeLaEstrella } from './noches.js';
import { tarjetaDeSoloAqui } from './solo-aqui.js';
import { tarjetaDelTesoro } from './tesoro-enterrado.js';
import { tarjetaDelNudo } from './trenza.js';
import { tarjetaDelViajero } from './vivo.js';

const TARJETAS = [
  tarjetaDeSoloAqui,
  tarjetaDeLaEstrella,
  tarjetaDelTesoro,
  tarjetaDelPersonaje,
  tarjetaDeLaAmistad,
  tarjetaDelNudo,
  tarjetaDelViajero,
  tarjetaDelCorrillo,
  tarjetaDeExplorar,
  tarjetaDelFruto,
  tarjetaDelAgua,
  tarjetaDeLaHoja,
  tarjetaDelCapitan,
  tarjetaDelEstadio,
];

const elBoton = ({ txt, href, cls = '' }, indice) =>
  href
    ? `<a class="btn chico ${cls}" href="${href}">${escapa(txt)}</a>`
    : `<button type="button" class="chico ${cls}" data-boton="${indice}">${escapa(txt)}</button>`;

const laTarjeta = ({ cual, dibujo, titulo, dice, botones }) =>
  `<li data-cual="${cual}"><span class="pa-dibujo">${dibujo}</span><div><b>${escapa(titulo)}</b><p>${escapa(dice)}</p></div><p class="pa-botones">${botones.map(elBoton).join('')}</p></li>`;

export function pintaLoDeHoyPorAqui() {
  const clave = mapaDeAqui();
  const antes = busca('.por-aqui');
  const corrillo = antes && busca('[data-cual="corrillo"]', antes);
  if (antes) antes.remove();
  if (!clave || !busca('.mapa')) return;
  const tarjetas = TARJETAS.map(pide => pide(clave)).filter(Boolean);
  if (!tarjetas.length) return;
  const panel = document.createElement('section');
  panel.className = 'caja por-aqui';
  panel.innerHTML = `<h2>${escapa(clave === 'central' ? 'Hoy en el mapa' : `Hoy ${conLugar('en', clave)}`)}</h2><div class="in"><ul>${tarjetas.map(laTarjeta).join('')}</ul></div>`;
  tarjetas.forEach(({ cual, botones }) =>
    botones.forEach(({ alTocar }, indice) => {
      if (alTocar) busca(`[data-cual="${cual}"] [data-boton="${indice}"]`, panel).addEventListener('click', alTocar);
    }),
  );
  /* Si ya había alguien contando un rumor, se queda. */
  if (corrillo) busca('[data-cual="corrillo"]', panel).replaceWith(corrillo);
  alPieDelMapa().after(panel);
}
