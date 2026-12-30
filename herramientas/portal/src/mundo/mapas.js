/* Los mapas: sus zonas que se tocan, la luz de cada una, el color de la tierra y el acercamiento al entrar. */
import TIERRA_DE_JUEGO from '../datos/tierra-de-juego.json' with { type: 'json' };
import { busca, todos } from '../nucleo/dom.js';
import { CUAL, cuerpo, PAGINA, sinMovimiento, TIERRA } from '../nucleo/pagina.js';

export function preparaLosMapas() {
  todos('img[usemap]').forEach(elemento => {
    const dentroDe = document.querySelector(`map[name="${elemento.useMap.replace('#', '')}"]`);
    if (dentroDe) {
      const numero = +elemento.dataset.w || elemento.naturalWidth;
      const atributo = +elemento.getAttribute('height') || numero / 2;
      const padre = elemento.parentNode;
      const elementos = todos('area', dentroDe);
      let anchoAnterior = 0;
      elementos.forEach(elemento => {
        elemento.dataset.orig = elemento.coords;
        elemento.removeAttribute('title');
      });
      const matches = matchMedia('(hover:none)').matches;
      const tabla = {};
      const lista = [];
      if (!document.getElementById('etq-css')) {
        document.head.insertAdjacentHTML(
          'beforeend',
          '<style id="etq-css">.lienzo .luz{position:absolute;z-index:4;pointer-events:none;box-sizing:content-box;margin:-3px;border:2.5px solid #fffbe9;opacity:0;transition:opacity .16s ease;box-shadow:0 0 0 1.5px #f5b72e,0 0 9px 3px #ffd75ecc,0 0 20px 6px #ff9fd666}.lienzo .luz.on{opacity:1;animation:luz-p 1.2s ease-in-out infinite alternate}@keyframes luz-p{to{box-shadow:0 0 0 2px #ffc93c,0 0 13px 5px #ffe07aee,0 0 28px 10px #ffa8dc88}}.lienzo .luz.flota{margin:0;width:auto;height:auto;white-space:nowrap;transform:translateX(-50%);padding:2px 10px;border-radius:10px;background:#fdf3d6;border-color:#ecdebc;color:#3a2a18;font:600 clamp(.66rem,1.5vw,.9rem)/1.35 var(--red,inherit)}@media (prefers-reduced-motion:reduce){.lienzo .luz.on{animation:none}}@media (forced-colors:active){.lienzo .luz{border-color:Highlight}}</style>',
        );
      }
      elementos.forEach(elemento => {
        const alt = elemento.alt;
        if (!alt || tabla[alt]) {
          return;
        }
        let etq = elemento.dataset.etq;
        const etiqueta = document.createElement('span');
        etiqueta.setAttribute('aria-hidden', 'true');
        if (etq) {
          etq = etq.split('|').map(Number);
          etiqueta.className = 'luz';
          etiqueta.style.cssText = `left:${(etq[0] / numero) * 100}%;top:${(etq[1] / atributo) * 100}%;width:${(etq[2] / numero) * 100}%;height:${(etq[3] / atributo) * 100}%;border-radius:${((etq[4] / etq[2]) * 100).toFixed(2)}%/${((etq[4] / etq[3]) * 100).toFixed(2)}%`;
        } else {
          const medidas = elemento.dataset.orig.split(',').map(Number);
          let inicioX;
          let inicioY;
          let suma;
          let finY;
          let equis;
          let yes;
          if (elemento.shape === 'circle') {
            inicioX = medidas[0] - medidas[2];
            inicioY = medidas[1] - medidas[2];
            suma = medidas[0] + medidas[2];
            finY = medidas[1] + medidas[2];
          } else {
            equis = medidas.filter((cada, indice) => indice % 2 === 0);
            yes = medidas.filter((cada, indice) => indice % 2 === 1);
            inicioX = Math.min.apply(0, equis);
            suma = Math.max.apply(0, equis);
            inicioY = Math.min.apply(0, yes);
            finY = Math.max.apply(0, yes);
          }
          etiqueta.className = 'luz flota';
          etiqueta.textContent = alt.split(' · ')[0];
          etiqueta._b = [inicioX, inicioY, suma, finY];
          etiqueta.style.left = `${((inicioX + suma) / 2 / numero) * 100}%`;
          etiqueta.style.top = `${(inicioY / atributo) * 100}%`;
        }
        padre.appendChild(etiqueta);
        tabla[alt] = etiqueta;
        if (etq) {
          lista.push([etq[0], etq[1], etq[0] + etq[2], etq[1] + etq[3]]);
        }
      });
      function acomodaLosLetreros(cual) {
        const escala = elemento.clientWidth / numero;
        if (!escala || !cual._b) {
          return;
        }
        cual.style.fontSize = `${Math.max(8.5, Math.min(14.5, escala * 15))}px`;
        cual.style.padding = `${Math.max(1, escala * 2 * 1.4)}px ${Math.max(5, escala * 10)}px`;
        const caja = cual._b;
        const ancho = cual.offsetWidth / escala;
        const alto = cual.offsetHeight / escala;
        const margen = 5 / escala;
        const centroX = (caja[0] + caja[2]) / 2;
        const centroY = (caja[1] + caja[3]) / 2;
        const opciones = [
          [centroX, caja[1] - margen - alto],
          [centroX, caja[3] + margen],
          [caja[0] - margen - ancho / 2, centroY - alto / 2],
          [caja[2] + margen + ancho / 2, centroY - alto / 2],
          [centroX, centroY - alto / 2],
        ];
        let mejor = null;
        let cuenta = 1000000000;
        opciones.forEach((cada, indice) => {
          const tope = Math.min(Math.max(cada[0], ancho / 2 + 2), numero - ancho / 2 - 2);
          const arriba = Math.min(Math.max(cada[1], 1), atributo - alto - 1);
          let suma = Math.abs(arriba - cada[1]) * ancho * 3 + indice;
          for (let vuelta = 0; vuelta < lista.length; vuelta++) {
            const uno = lista[vuelta];
            const encimaX = Math.min(tope + ancho / 2, uno[2] + 2) - Math.max(tope - ancho / 2, uno[0] - 2);
            const encimaY = Math.min(arriba + alto, uno[3] + 2) - Math.max(arriba, uno[1] - 2);
            if (encimaX > 0 && encimaY > 0) {
              suma += encimaX * encimaY * 4;
            }
          }
          if (suma < cuenta) {
            cuenta = suma;
            mejor = [tope, arriba];
          }
        });
        cual.style.left = `${(mejor[0] / numero) * 100}%`;
        cual.style.top = `${(mejor[1] / atributo) * 100}%`;
      }
      function acercaLaVista(clave) {
        if (clave && tabla[clave]) {
          acomodaLosLetreros(tabla[clave]);
        }
        for (const una in tabla) {
          tabla[una].classList.toggle('on', una === clave);
        }
      }
      function mide() {
        const ancho = elemento.clientWidth;
        if (!!ancho && ancho !== anchoAnterior) {
          anchoAnterior = ancho;
          const escala = ancho / numero;
          elementos.forEach(elemento => {
            elemento.coords = elemento.dataset.orig
              .split(',')
              .map(parte => Math.round(+parte * escala))
              .join(',');
          });
        }
      }
      function acota(valor) {
        acercaLaVista(valor.alt);
      }
      function mueve() {
        acercaLaVista(null);
      }
      elementos.forEach(elemento => {
        elemento.addEventListener(
          'touchstart',
          () => {
            acota(elemento);
          },
          {
            passive: true,
          },
        );
        elemento.addEventListener('click', evento => {
          if (
            matches &&
            !elemento._sil &&
            !evento.defaultPrevented &&
            !/\?accion=/.test(elemento.getAttribute('href'))
          ) {
            evento.preventDefault();
            elemento._sil = 1;
            acota(elemento);
            setTimeout(() => {
              location.href = elemento.href;
            }, 280);
          }
        });
        elemento.addEventListener('mouseenter', () => {
          acota(elemento);
        });
        elemento.addEventListener('focus', () => {
          acota(elemento);
        });
        elemento.addEventListener('mouseleave', mueve);
        elemento.addEventListener('blur', mueve);
      });
      if (elemento.complete) {
        mide();
      }
      elemento.addEventListener('load', mide);
      addEventListener('resize', mide);
    }
  });
}

/* El color de cada tierra, para lo que la rodea. A su ilustración no se le pone nada encima. */
const COLOR_DE_TIERRA = {
  isla: '#3fae5a',
  aurora: '#4aa8e0',
  caldera: '#e0703a',
  coralina: '#22a9c0',
  cempasuchil: '#f28a1c',
  draco: '#7b5cd6',
  dulce: '#ff6fa5',
  heroes: '#3a6fd8',
  oasis: '#d9a640',
  central: '#5b7fd6',
};

function tierraDeLaPagina() {
  if (PAGINA === 'mapa') {
    return 'central';
  } else if (TIERRA) {
    return TIERRA;
  } else if (PAGINA === 'juego' && TIERRA_DE_JUEGO[CUAL]) {
    return TIERRA_DE_JUEGO[CUAL];
  } else {
    return '';
  }
}

/* ---------- zoom al entrar a un lugar del mapa ---------- */
function acercaAlEntrar() {
  todos('.mapa').forEach(elemento => {
    elemento.addEventListener('click', evento => {
      const cercano = evento.target.closest && evento.target.closest('area[href]');
      if (!cercano || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button || sinMovimiento()) {
        return;
      }
      const href = cercano.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /accion=/.test(href)) {
        return;
      }
      evento.preventDefault();
      const recuadro = elemento.getBoundingClientRect();
      const enX = ((evento.clientX - recuadro.left) / recuadro.width) * 100;
      const enY = ((evento.clientY - recuadro.top) / recuadro.height) * 100;
      elemento.style.setProperty('--zx', `${enX.toFixed(1)}%`);
      elemento.style.setProperty('--zy', `${enY.toFixed(1)}%`);
      elemento.classList.add('zoom238');
      try {
        sessionStorage.setItem('mitopia_zoom', String(Date.now()));
      } catch (error) {}
      setTimeout(() => {
        location.href = href;
      }, 430);
    });
  });
  try {
    const numero = +sessionStorage.getItem('mitopia_zoom');
    sessionStorage.removeItem('mitopia_zoom');
    if (numero && Date.now() - numero < 4000 && !sinMovimiento()) {
      const mapa = busca('.mapa');
      if (mapa) {
        mapa.classList.add('llega238');
      } else if (busca('#contenido')) {
        busca('#contenido').classList.add('llega238');
      }
    }
  } catch (error) {}
}

/* ---------- arranque ---------- */
export function ambientaLaTierra() {
  const clave = tierraDeLaPagina();
  if (clave) {
    cuerpo.dataset.tierra = clave;
    cuerpo.style.setProperty('--t238', COLOR_DE_TIERRA[clave]);
  }
  if ((PAGINA === 'isla' || PAGINA === 'ciudad' || PAGINA === 'mapa') && clave) {
    acercaAlEntrar();
  } else {
    try {
      const numero = +sessionStorage.getItem('mitopia_zoom');
      if (numero && Date.now() - numero < 4000 && !sinMovimiento() && busca('#contenido')) {
        busca('#contenido').classList.add('llega238');
      }
      sessionStorage.removeItem('mitopia_zoom');
    } catch (error) {}
  }
}
