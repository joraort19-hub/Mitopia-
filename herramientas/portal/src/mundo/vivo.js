/* El mundo vivo: los viajeros que pasan por las tierras y la página que lo reúne todo. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { pintaLosPremios } from '../economia/ruedas.js';
import { albumesDeLaColeccion, enSuCinta, estatuaEnLaPlaza, porCientoDe, titulosGanados } from './coleccion.js';
import {
  deHoraAHora,
  esHoraDorada,
  estampaDeFama,
  famaDeHoy,
  horaDorada,
  nivelDeFama,
  NIVELES_DE_FAMA,
  sumaFama,
} from './fama.js';
import { claveDeFiesta, estaDentro, fiestaDeHoy, FIESTAS, letreroDeFiesta, proximaFiesta } from './fiestas.js';
import { mapaDeAqui, paginaDelMapa } from './hallazgos.js';
import { capitulosResueltos, floreceElArbol } from './misterio.js';
import { fechaDeLaNoche, nocheDeHoy, proximaNoche } from './noches.js';
import { alPieDelMapa } from './al-pie.js';
import { escudo } from './tierras.js';
import { escena, estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, caja, escapa, pideCuenta, signo, todos } from '../nucleo/dom.js';
import { azarDe, huellaFnv } from '../nucleo/numeros.js';
import {
  archivoDeLaPagina,
  clavesDeTierras,
  conLugar,
  cuerpo,
  PAGINA,
  paginaDeTierra,
  TIERRA,
  TIERRAS,
} from '../nucleo/pagina.js';
import { pintaLaPagina } from '../nucleo/registro.js';
import { claveDelDia, MESES, mesYDia, mesYDiaEnFrase } from '../nucleo/tiempo.js';
import { comidaODePremio, da, nombreDeComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { personajesDeHoy } from '../viajeros/personajes.js';

export function mundoVivo() {
  const avance = partida.clasico;
  let guardado = avance.m240;
  if (!guardado || typeof guardado !== 'object') {
    guardado = avance.m240 = {};
  }
  ['fama', 'famaN', 'visD', 'propD', 'jueD', 'vis', 'fi', 'mis', 'col'].forEach(clave => {
    if (!guardado[clave] || typeof guardado[clave] !== 'object') {
      guardado[clave] = {};
    }
  });
  return guardado;
}

/* ---------- visitantes: cada día pasan 3 viajeros por las tierras ---------- */
export const VIAJEROS = [
  [
    'kipo',
    'Kipo',
    'el cartógrafo',
    'Estoy dibujando el mapa de todas las tierras. ¡Gracias por enseñarme este rincón!',
  ],
  ['burbu', 'Burbu', 'el cartero de burbujas', 'Traigo cartas de muy lejos… y esta trae un regalo para ti.'],
  ['nebulo', 'Nebulo', 'el astrónomo', 'Esta noche las estrellas tienen algo que contar. Mira el cielo un rato.'],
  ['pompon', 'Pompón', 'el repostero ambulante', 'Horneé de más, como siempre. ¿Me ayudas a probar?'],
  ['zumbis', 'Zumbis', 'la jardinera viajera', 'Planto flores por donde paso. Esta vez te traje algo rico.'],
  ['mono', 'Mono', 'el inventor de caminos', '¡Mi máquina de regalos funcionó! Bueno… casi siempre funciona.'],
  ['ruko', 'Ruko', 'el músico de los caminos', 'Toco una canción distinta en cada tierra. Esta es la de aquí.'],
  ['rulito', 'Rulito', 'el cuentacuentos', '¿Sabías que el Gran Árbol guarda una promesa? Don Sabio sabe más.'],
];

const estampaDelViajero = (viajero, lado) => estampa(`viajeros/${viajero.v[0]}`, lado);

export function viajerosDeHoy() {
  const hoy = claveDelDia();
  const lug = clavesDeTierras().concat('central');
  const parte = VIAJEROS.slice();
  const out = [];
  for (let vuelta = 0; vuelta < 3 && lug.length; vuelta++) {
    const tierra = lug.splice(huellaFnv(`vis${hoy}l${vuelta}`) % lug.length, 1)[0];
    const viajero = parte.splice(huellaFnv(`vis${hoy}v${vuelta}`) % parte.length, 1)[0];
    out.push({ k: tierra, v: viajero });
  }
  return out;
}

/** El viajero que hoy pasa por este mapa, para «Hoy por aquí», mientras no lo hayas saludado. */
export function tarjetaDelViajero(mapa) {
  const viajero = cuentaId && viajerosDeHoy().find(({ k }) => k === mapa);
  if (!viajero || mundoVivo().vis[mapa] === claveDelDia()) return null;
  const [, nombre, oficio] = viajero.v;
  return {
    cual: 'viajero',
    dibujo: estampaDelViajero(viajero, 104),
    titulo: `${nombre}, ${oficio}`,
    dice: 'Viene de viaje, solo por hoy, y trae un regalo para quien lo salude.',
    botones: [{ txt: 'Saludar', cls: 'verde-b', href: `${archivoDeLaPagina()}?accion=visita240&k=${mapa}` }],
  };
}

export function saludaAlViajero(datos, mensajes) {
  const lug = String(datos.get('k') || '');
  const viajero = viajerosDeHoy().filter(viajero => viajero.k === lug)[0];
  const mundo = mundoVivo();
  if (!viajero || lug !== mapaDeAqui()) {
    return ['Hoy no hay visitas por aquí. Mira en «Mundo vivo» dónde andan los viajeros.', 1];
  }
  if (mundo.vis[lug] === claveDelDia()) {
    return [`Ya saludaste a ${viajero.v[1]} hoy. ¡Mañana pasa alguien más!`, 1];
  }
  mundo.vis[lug] = claveDelDia();
  const com = comidaODePremio(null, azarDe(`vc240${claveDelDia()}${lug}`));
  da(partida, `com:${com}`);
  partida.coins += 1500;
  daExperiencia(2, mensajes);
  if (lug !== 'central') {
    sumaFama(lug, 10, mensajes);
  }
  return [`${viajero.v[1]}, ${viajero.v[2]}: «${viajero.v[3]}» Te regaló ${nombreDeComida(com)} y 1,500 MP.`];
}

/* ---------- Mundo vivo (página) ---------- */

const ANCHO_DEL_LETRERO = '(max-width:620px) 88vw, 520px';

/* Lo que se celebra hoy, con su letrero, o la fiesta que sigue. */
function laFiesta(mundo) {
  const fiesta = fiestaDeHoy();
  if (fiesta) {
    const regalo = mundo.fi[claveDeFiesta(fiesta)]
      ? '<span class="ok240">Regalo recibido</span>'
      : '<a class="btn verde-b" href="mundo.html?accion=fiesta240">Recibir el regalo de la fiesta</a>';
    return `<li class="fiesta240">${letreroDeFiesta(fiesta, ANCHO_DEL_LETRERO)}${signo('regalo')} <b>¡Hoy es ${escapa(fiesta[1])}!</b> ${escapa(fiesta[6])} La fama ${escapa(conLugar('en', fiesta[5]))} vale el doble. ${regalo}</li>`;
  }
  const proxima = proximaFiesta();
  if (!proxima) return '';
  return `<li>${signo('calendario')} Próxima fiesta: <b>${escapa(proxima.f[1])}</b>, el ${escapa(mesYDiaEnFrase(proxima.f[2]))} (${proxima.dias === 1 ? 'mañana' : `en ${proxima.dias} días`}).</li>`;
}

/* La noche especial de hoy, o la que sigue, con su escena. */
function laNoche(mundo) {
  const noche = nocheDeHoy();
  const proxima = noche ? null : proximaNoche();
  if (!noche && !proxima) return '';
  const cual = noche || proxima.n;
  const deseo =
    mundo.noche === claveDelDia(fechaDeLaNoche())
      ? '<span class="ok240">Deseo pedido</span>'
      : '<a href="mapa.html">Buscar la estrella</a>';
  const texto = noche
    ? `<b>${escapa(noche.nombre)}.</b> ${escapa(noche.txt)} ${deseo}`
    : `Próxima noche especial: <b>${escapa(cual.nombre)}</b>, el ${proxima.d.getDate()} de ${MESES[proxima.d.getMonth()]} (desde las 7 de la noche).`;
  return `<li class="noche-especial">${escena(`noches/${cual.id}`, '(max-width:620px) 88vw, 320px', 240)}<p>${signo('luna')} ${texto}</p></li>`;
}

/* Los viajeros de hoy, cada uno con el enlace al mapa donde anda. */
function losViajeros(mundo) {
  const uno = viajero => {
    const donde = escapa(conLugar('en', viajero.k));
    const seVe =
      mundo.vis[viajero.k] === claveDelDia()
        ? `${donde}<span class="ok240">Ya saludaste</span>`
        : `<a href="${paginaDelMapa(viajero.k)}">${donde}</a>`;
    return `<li>${estampaDelViajero(viajero, 88)}<div><b>${escapa(viajero.v[1])}</b><small>${escapa(viajero.v[2])}</small>${seVe}</div></li>`;
  };
  return `<ul class="viajeros-hoy">${viajerosDeHoy().map(uno).join('')}</ul>`;
}

export function pintaMundo() {
  const mundoDyn = busca('#mundo-dyn');
  if (!mundoDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(mundoDyn, 'el mundo vivo');
  }
  const mundo = mundoVivo();
  const tit = titulosGanados();
  const hoy = `${caja('Hoy en Mitopía', 'sol', 'hoy240')}<ul>${laFiesta(mundo)}${laNoche(mundo)}<li>${signo('personas')} Viajeros de visita hoy:${losViajeros(mundo)}</li><li>${signo('mapa')} Personajes de paseo hoy: ${personajesDeHoy()
    .map(
      ({ nombre, mapa }) =>
        `<b>${escapa(nombre)}</b> en <a href="${paginaDelMapa(mapa)}">${escapa(conLugar('', mapa))}</a>`,
    )
    .join(' · ')}.</li></ul></div></div>`;
  const fam = `${caja('Tu fama en las tierras', 'estrella')}<p class="mini">Ganas fama al visitar cada tierra (una vez al día), al jugar sus juegos, al saludar a los viajeros y al encontrar sus secretos. En la <b>hora dorada</b> de cada tierra la visita vale el doble y te dan una propina de 2,000 MP.</p><table class="tabla239 fama240"><thead><tr><th>Tierra</th><th>Hora dorada de hoy</th><th>Tu fama</th></tr></thead><tbody>${clavesDeTierras()
    .map(clave => {
      const cuantos = mundo.fama[clave] | 0;
      const nivel = nivelDeFama(cuantos);
      const sig = NIVELES_DE_FAMA[nivel + 1];
      const desde = horaDorada(clave);
      const esDorada = esHoraDorada(clave);
      return `<tr><td><a href="${paginaDeTierra(clave)}">${escudo(clave, 28)}${escapa(TIERRAS[clave])}</a></td><td${esDorada ? ' class="dorada240"' : ''}>${deHoraAHora(desde)}${esDorada ? ' · <b>¡ahora!</b>' : ''}</td><td>${estampaDeFama(nivel, 44)}<b>${NIVELES_DE_FAMA[nivel][1]}</b> ${sig ? `${barraDeAvance(cuantos - NIVELES_DE_FAMA[nivel][0], sig[0] - NIVELES_DE_FAMA[nivel][0])}<small class="nota">${cuantos} de ${sig[0]}</small>` : '<small class="ok240">Máximo</small>'}</td></tr>`;
    })
    .join('')}</tbody></table></div></div>`;
  const dia = mesYDia();
  const cal = `${caja('Calendario de fiestas', 'calendario')}<ul class="cal240">${FIESTAS.map(fiesta => {
    const ahora = estaDentro(dia, fiesta);
    return `<li class="${ahora ? 'ahora' : ''}">${letreroDeFiesta(fiesta, '260px')}${escapa(mesYDiaEnFrase(fiesta[2]))}${fiesta[2] === fiesta[3] ? '' : ` al ${escapa(mesYDiaEnFrase(fiesta[3]))}`}${ahora ? ' <span class="ok240">¡Hoy!</span>' : ''}<br><small class="nota">${escapa(fiesta[6])} Regalo: 2 × ${escapa(nombreDeComida(comidaODePremio(fiesta[4])))} y 5,000 MP.</small></li>`;
  }).join('')}</ul></div></div>`;
  const html = `${caja('Tus títulos', 'trofeo') + (tit.length ? `${mundo.tit ? enSuCinta(mundo.tit) : ''}<p>Tu título se muestra en tu estatua de la Plaza.</p><div class="tit240">${tit.map(cada => `<a class="btn${mundo.tit === cada ? ' verde-b' : ''}" href="mundo.html?accion=titulo240&t=${encodeURIComponent(cada)}">${escapa(MITOPIA_VOZ.conArticulos(cada))}</a>`).join('')}${mundo.tit ? '<a class="btn" href="mundo.html?accion=titulo240&t=">Sin título</a>' : ''}</div>` : '<p class="nota">Gana títulos siendo «Leyenda» en una tierra, resolviendo el misterio del Gran Árbol, completando la historia de una tierra en el Álbum de secretos, llegando a Alquimista en la Botica o completando niveles de la Gran Colección.</p>')}</div></div>`;
  const mas = `<div class="mas240"><a href="misterio.html">${signo('arbol')}<b>El misterio del Gran Árbol</b><span>${capitulosResueltos()} de 4 capítulos</span></a><a href="coleccion.html">${signo('trofeo')}<b>Gran Colección</b><span>${porCientoDe(albumesDeLaColeccion())} %</span></a><a href="clubes.html">${signo('personas')}<b>Clubes del barrio</b><span>en línea</span></a><a href="instalar.html">${signo('isla')}<b>Instalar Mitopía</b><span>en tu celular</span></a></div>`;
  mundoDyn.innerHTML = hoy + mas + fam + cal + html;
}

/* tarjeta pequeña en la portada */
function mundoEnLaPortada() {
  if (PAGINA !== 'portada' || !cuentaId) {
    return;
  }
  const baldosas = busca('main .baldosas');
  if (!baldosas || busca('.hoy240-p')) {
    return;
  }
  const fiesta = fiestaDeHoy();
  const noche = nocheDeHoy();
  const mundo = mundoVivo();
  const lista = viajerosDeHoy().filter(viajero => mundo.vis[viajero.k] !== claveDelDia());
  const html = fiesta
    ? `¡Hoy es ${escapa(fiesta[1])}! ${mundo.fi[claveDeFiesta(fiesta)] ? '' : '<a href="mundo.html?accion=fiesta240">Recibe tu regalo</a>'}`
    : noche
      ? `${escapa(noche.nombre)}. ${mundo.noche === claveDelDia(fechaDeLaNoche()) ? '' : '<a href="mapa.html">Busca la estrella fugaz</a>'}`
      : lista.length
        ? `${escapa(lista[0].v[1])} está de visita en <a href="${paginaDelMapa(lista[0].k)}">${escapa(conLugar('', lista[0].k))}</a>${lista.length > 1 ? ` y hay ${lista.length - 1} viajero${lista.length > 2 ? 's' : ''} más` : ''}.`
        : 'Hoy ya saludaste a todos los viajeros. ¡Mañana llegan otros!';
  baldosas.insertAdjacentHTML(
    'afterend',
    `<p class="caja hoy240-p">${signo(fiesta ? 'regalo' : noche ? 'luna' : 'sol')} ${html} <a class="mas" href="mundo.html">Mundo vivo »</a></p>`,
  );
}

/* tarjeta de la tierra debajo del mapa: fama y hora dorada */
function cajaDeLaTierra() {
  if (!TIERRA || !cuentaId) {
    return;
  }
  const mapa = busca('.mapa');
  if (!mapa || busca('.tierra240')) {
    return;
  }
  const mundo = mundoVivo();
  const tierra = TIERRA;
  const cuantos = mundo.fama[tierra] | 0;
  const clave = nivelDeFama(cuantos);
  const sig = NIVELES_DE_FAMA[clave + 1];
  const desde = horaDorada(tierra);
  const esDorada = esHoraDorada(tierra);
  const fiesta = fiestaDeHoy();
  const deFiesta = fiesta && fiesta[5] === tierra;
  const html = `<div class="caja tierra240"><div class="in">${deFiesta ? letreroDeFiesta(fiesta, ANCHO_DEL_LETRERO) : ''}<p>${estampaDeFama(clave, 56)}<b>Tu fama ${escapa(conLugar('en', tierra))}: ${NIVELES_DE_FAMA[clave][1]}</b> ${sig ? `${barraDeAvance(cuantos - NIVELES_DE_FAMA[clave][0], sig[0] - NIVELES_DE_FAMA[clave][0])} <small class="nota">${cuantos} de ${sig[0]}</small>` : '<small class="ok240">¡Eres leyenda aquí!</small>'}</p><p>${signo('sol')} Hora dorada de hoy: <b>${deHoraAHora(desde)}</b>${esDorada ? ' · <b>¡es ahora!</b>' : ''}${deFiesta ? ` · ${signo('regalo')} <b>${escapa(fiesta[1])}</b>: tu fama vale el doble` : ''}</p><p class="mini"><a href="mundo.html">Ver el mundo vivo</a></p></div></div>`;
  alPieDelMapa().insertAdjacentHTML('afterend', html);
}

export function pintaElMundoVivo() {
  if (cuentaId && partida) {
    famaDeHoy();
    pintaLosPremios();
    cajaDeLaTierra();
    floreceElArbol();
    estatuaEnLaPlaza();
    mundoEnLaPortada();
  }
}

export function repintaElMundo() {
  todos('.tierra240,.hoy240-p:not(.an-franja),.florece240-txt,.plaza240').forEach(elemento => {
    elemento.remove();
  });
  cajaDeLaTierra();
  floreceElArbol();
  estatuaEnLaPlaza();
  mundoEnLaPortada();
  const pagina = cuerpo.dataset.pagina;
  if (
    pagina &&
    {
      mundo: 1,
      misterio: 1,
      coleccion: 1,
    }[pagina]
  ) {
    pintaLaPagina(pagina);
  }
}
