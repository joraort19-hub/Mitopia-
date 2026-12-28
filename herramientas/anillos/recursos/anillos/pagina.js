// Mitopía · Los Anillos del Gran Árbol: la página (anillos.html).
//
// Arriba, el tronco: un anillo por versión de Mitopía, que se toca o se recorre. Abajo, las pestañas; cada una vive en su
// módulo y se descarga al abrirla. La pestaña va en la dirección (#rumores), así que se puede enlazar.
import { ABRE } from './agenda.js';
import { ANILLOS } from './anillos.js';
import { ponElTronco } from './disco.js';
import { elAlfabeto } from './escritura.js';
import { LEYENDAS } from './leyendas.js';
import { HOJA_DORADA, abreVentana, fechaDicha, ic } from './piezas.js';
import { diasEntre, enMitopia, guardadoDe } from './reglas.js';

const PESTANAS = {
  hoy: ['Hoy', () => import('./hoy.js')],
  misterios: ['Misterios', () => import('./misterios.js')],
  leyendas: ['Leyendas', () => import('./leyendas-pestana.js')],
  rumores: ['Rumores', () => import('./rumores-pestana.js')],
  arbol: ['El árbol', () => import('./arbol.js')],
  cuaderno: ['Tu cuaderno', () => import('./cuaderno.js')],
};
const POR_PALABRA = 330;                     // milisegundos que tarda el árbol en decir cada palabra
const ESCALA = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3];      // la voz del árbol: una escala de cinco notas

/** El tono de la madera de cada época: cambia con el número entero de la versión. */
const tonoDe = ({ v }) => ((parseInt(v, 10) * 0.37) % 1);

export async function pintaLaPagina(portal, zona) {
  const { escapa } = portal, ultimo = ANILLOS.length - 1;
  let elegido = ultimo, pestana = '', leyendo = 0;

  /** Lo que comparten las pestañas. `mio` se vuelve a leer cada vez que se pinta una. */
  const comun = {
    portal,
    hoy: enMitopia().dia,
    mio: guardadoDe(portal.partida()),
    alfabeto: elAlfabeto(LEYENDAS.filter(({ letras }) => letras).map(({ letras }) => letras)),
    repinta: () => abreLaPestana(pestana),
    eligeElAnillo(cual) {
      elige(cual);
      zona.querySelector('.an-tronco').scrollIntoView({ block: 'start' });
    },
    /** Para guardar algo hace falta una partida. Sin ella se explica, y contesta falso. */
    puedeGuardar() {
      if (portal.partida()) return true;
      abreVentana({
        titulo: 'Para guardar lo que averigües',
        html: `<h3>Para guardar lo que averigües</h3><p>Aquí puedes leer todo sin cuenta. Con una, Rulito te aparta un cuaderno: guarda tus huellas, tus letras y tus premios.</p>
          <p class="an-botones"><button type="button" class="btn" data-cierra>Seguir leyendo</button><a class="btn verde-b" href="entrar.html">Entrar o crear mi cuenta</a></p>`,
      });
      return false;
    },
  };

  zona.innerHTML = `
    <section class="an-tronco" aria-label="El tronco del Gran Árbol">
      <div class="an-disco"><canvas role="img" aria-label="El tronco del Gran Árbol, cortado para ver sus ${ANILLOS.length} anillos. Cada uno es una versión de Mitopía."></canvas><i class="an-sube" aria-hidden="true">${HOJA_DORADA}</i><i class="an-sube" aria-hidden="true">${HOJA_DORADA}</i><i class="an-sube" aria-hidden="true">${HOJA_DORADA}</i></div>
      <div class="an-ficha">
        <div class="an-del-anillo" aria-live="polite"></div>
        <div class="an-recorre"><button type="button" class="an-paso" data-paso="-1" aria-label="Anillo anterior">‹</button><input type="range" min="1" max="${ANILLOS.length}" value="${ANILLOS.length}" aria-label="Recorrer los anillos"><button type="button" class="an-paso" data-paso="1" aria-label="Anillo siguiente">›</button></div>
        <button type="button" class="btn verde-b an-escucha">${ic('hoja')} <span>Escuchar al árbol</span></button>
      </div>
    </section>
    <nav class="an-pestanas" aria-label="Los temas de Mitopía">${Object.entries(PESTANAS).map(([clave, [nombre]]) => `<a class="an-pestana" href="#${clave}" data-pestana="${clave}">${nombre}</a>`).join('')}</nav>
    <div class="an-panel" id="an-panel"></div>`;
  const lienzo = zona.querySelector('canvas'), ficha = zona.querySelector('.an-del-anillo'), barra = zona.querySelector('input[type=range]');
  const escucha = zona.querySelector('.an-escucha'), panel = zona.querySelector('.an-panel');

  /* ---------- el tronco ---------- */

  function pintaLaFicha() {
    const { v, f, t, c, e, p } = ANILLOS[elegido], esElNuevo = elegido === ultimo;
    const edad = f ? diasEntre(f, comun.hoy) : -1;
    ficha.innerHTML = `<p class="an-mini">Anillo ${elegido + 1} de ${ANILLOS.length}${esElNuevo ? ` <span class="an-nuevo">${edad >= 0 && edad < 2 ? 'todavía tibio' : 'el más nuevo'}</span>` : ''}</p>
      <h2>${escapa(t)}</h2><p class="an-fecha">Versión ${v}${f ? ` · ${fechaDicha(f)}` : ''}</p>
      <p class="an-cronica">${escapa(c)}</p>
      <p class="an-trajo">${p ? `Trajo la palabra <b>«${escapa(p)}»</b>` : ''}${e ? `<a class="an-noticia" href="${escapa(e)}">Leer la noticia</a>` : ''}</p>`;
    barra.value = elegido + 1;
    barra.setAttribute('aria-valuetext', `Anillo ${elegido + 1}: ${t}, versión ${v}`);
    zona.querySelector('[data-paso="-1"]').disabled = elegido === 0;
    zona.querySelector('[data-paso="1"]').disabled = esElNuevo;
  }
  function elige(cual) {
    callate();
    elegido = Math.max(0, Math.min(ultimo, cual));
    tronco.elige(elegido);
    pintaLaFicha();
  }

  /* El árbol dice su frase: un anillo a la vez, del corazón a la corteza. */
  function callate() {
    clearTimeout(leyendo);
    leyendo = 0;
    tronco.lee(-1);
    escucha.querySelector('span').textContent = 'Escuchar al árbol';
  }
  function dilo(cual) {
    if (cual > ultimo) {
      leyendo = setTimeout(() => elige(ultimo), 4200);
      return;
    }
    const { p } = ANILLOS[cual], frase = ficha.querySelector('.an-frase');
    tronco.lee(cual);
    if (p) {
      frase.append(cual ? ' ' : '', Object.assign(document.createElement('span'), { textContent: p }));
      frase.scrollTop = frase.scrollHeight;
      portal.nota(ESCALA[(p.length * 3 + p.charCodeAt(0)) % ESCALA.length], /[.:]$/.test(p) ? 1.1 : 0.6);
    }
    leyendo = setTimeout(() => dilo(cual + 1), POR_PALABRA * (/[.:]$/.test(p) ? 2.2 : /,$/.test(p) ? 1.5 : 1));
  }
  escucha.addEventListener('click', () => {
    if (leyendo) {
      elige(elegido);
      return;
    }
    escucha.querySelector('span').textContent = 'Dejar de escuchar';
    ficha.innerHTML = '<p class="an-mini">Una palabra por anillo, del corazón a la corteza</p><p class="an-frase" tabindex="0"></p>';
    dilo(0);
  });
  barra.addEventListener('input', () => elige(barra.value - 1));
  zona.querySelectorAll('[data-paso]').forEach((boton) => boton.addEventListener('click', () => elige(elegido + Number(boton.dataset.paso))));

  const tronco = ponElTronco(lienzo, ANILLOS.map((anillo) => ({ g: anillo.g, tono: tonoDe(anillo), nudo: Boolean(anillo.k) })), { quieto: portal.quieto(), alTocar: elige });
  pintaLaFicha();

  /* ---------- las pestañas ---------- */

  async function abreLaPestana(clave) {
    const cambia = clave !== pestana;
    pestana = clave;
    comun.mio = guardadoDe(portal.partida());
    zona.querySelectorAll('[data-pestana]').forEach((enlace) => {
      if (enlace.dataset.pestana === clave) enlace.setAttribute('aria-current', 'true');
      else enlace.removeAttribute('aria-current');
    });
    if (cambia) panel.innerHTML = '<div data-espera></div>';
    try {
      const modulo = await PESTANAS[clave][1]();
      if (pestana === clave) await modulo.pinta(comun, panel);
    } catch (error) {
      console.error(error);
      panel.innerHTML = '<div class="caja"><div class="in centro"><p>No se pudo abrir esta pestaña. Revisa tu conexión.</p><p><button type="button" class="btn" data-otra-vez>Intentar otra vez</button></p></div></div>';
      panel.querySelector('[data-otra-vez]').addEventListener('click', () => abreLaPestana(clave));
    }
  }
  const pedida = () => (Object.hasOwn(PESTANAS, location.hash.slice(1)) ? location.hash.slice(1) : '');
  window.addEventListener('hashchange', async () => {
    if (!pedida()) return;
    await abreLaPestana(pedida());
    zona.querySelector('.an-pestanas').scrollIntoView({ block: 'start' });
  });
  await abreLaPestana(pedida() || 'hoy');
  if (pedida()) zona.querySelector('.an-pestanas').scrollIntoView({ block: 'start' });
}
