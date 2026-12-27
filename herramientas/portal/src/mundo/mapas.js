import { clasico } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca, todos } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { CUAL, cuerpo, PAGINA, paginaDeTierra, QUIETO, sinMovimiento, TIERRA } from '../nucleo/pagina.js';
import { partida } from '../partida/partida.js';

const PARTICULAS_DEL_CLIMA = {
  nieve: ['#fff', 26, 7, 'cae'],
  petalos: ['#ffb7d5', 16, 8, 'cae'],
  'petalos-n': ['#ff9f1c', 16, 8, 'cae'],
  lluvia: ['#9fd0ff', 30, 1.6, 'cae'],
  hojas: ['#e8892f', 14, 9, 'cae'],
  luciernagas: ['#ffe66b', 14, 10, 'sube'],
  estrellas: ['#fff', 16, 12, 'sube'],
  brasas: ['#ff7a3c', 18, 6, 'sube'],
  burbujas: ['#d6f3ff', 16, 8, 'sube'],
  polvo: ['#f3d9a0', 12, 11, 'cae'],
  confeti: ['#ff6fa5', 18, 7, 'cae'],
};

export function preparaLosMapas() {
  todos('img[usemap]').forEach(elemento => {
    const dentroDe = document.querySelector(`map[name="${elemento.useMap.replace('#', '')}"]`);
    if (dentroDe) {
      const numero = +elemento.dataset.w || elemento.naturalWidth;
      const atributo = +elemento.getAttribute('height') || numero / 2;
      const padre = elemento.parentNode;
      const cuenta = 0;
      const otroCuenta = 0;
      const elementos = todos('area', dentroDe);
      let esteCuenta = 0;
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
          '<style id="etq-css">.lienzo .marca,.lienzo .etq,.lienzo .sil{display:none!important}.lienzo .luz{position:absolute;z-index:4;pointer-events:none;box-sizing:content-box;margin:-3px;border:2.5px solid #fffbe9;opacity:0;transition:opacity .16s ease;box-shadow:0 0 0 1.5px #f5b72e,0 0 9px 3px #ffd75ecc,0 0 20px 6px #ff9fd666}.lienzo .luz.on{opacity:1;animation:luz-p 1.2s ease-in-out infinite alternate}@keyframes luz-p{to{box-shadow:0 0 0 2px #ffc93c,0 0 13px 5px #ffe07aee,0 0 28px 10px #ffa8dc88}}.lienzo .luz.flota{margin:0;width:auto;height:auto;white-space:nowrap;transform:translateX(-50%);padding:2px 10px;border-radius:10px;background:#fdf3d6;border-color:#ecdebc;color:#3a2a18;font:600 clamp(.66rem,1.5vw,.9rem)/1.35 var(--red,inherit)}@media (prefers-reduced-motion:reduce){.lienzo .luz.on{animation:none}}@media (forced-colors:active){.lienzo .luz{border-color:Highlight}}</style>',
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
          const otroLista = elemento.dataset.orig.split(',').map(Number);
          let inicioX;
          let inicioY;
          let suma;
          let otroSuma;
          let esteLista;
          let listaDeAqui;
          if (elemento.shape === 'circle') {
            inicioX = otroLista[0] - otroLista[2];
            inicioY = otroLista[1] - otroLista[2];
            suma = otroLista[0] + otroLista[2];
            otroSuma = otroLista[1] + otroLista[2];
          } else {
            esteLista = otroLista.filter((cada, indice) => indice % 2 === 0);
            listaDeAqui = otroLista.filter((cada, indice) => indice % 2 === 1);
            inicioX = Math.min.apply(0, esteLista);
            suma = Math.max.apply(0, esteLista);
            inicioY = Math.min.apply(0, listaDeAqui);
            otroSuma = Math.max.apply(0, listaDeAqui);
          }
          etiqueta.className = 'luz flota';
          etiqueta.textContent = alt.split(' · ')[0];
          etiqueta._b = [inicioX, inicioY, suma, otroSuma];
          etiqueta.style.left = `${((inicioX + suma) / 2 / numero) * 100}%`;
          etiqueta.style.top = `${(inicioY / atributo) * 100}%`;
        }
        padre.appendChild(etiqueta);
        tabla[alt] = etiqueta;
        if (etq) {
          lista.push([etq[0], etq[1], etq[0] + etq[2], etq[1] + etq[3]]);
        }
      });
      function acomodaLosLetreros(otroElemento) {
        const escala = elemento.clientWidth / numero;
        if (!escala || !otroElemento._b) {
          return;
        }
        otroElemento.style.fontSize = `${Math.max(8.5, Math.min(14.5, escala * 15))}px`;
        otroElemento.style.padding = `${Math.max(1, escala * 2 * 1.4)}px ${Math.max(5, escala * 10)}px`;
        const caja = otroElemento._b;
        const ancho = otroElemento.offsetWidth / escala;
        const alto = otroElemento.offsetHeight / escala;
        const margen = 5 / escala;
        const centroX = (caja[0] + caja[2]) / 2;
        const centroY = (caja[1] + caja[3]) / 2;
        const otroLista = [
          [centroX, caja[1] - margen - alto],
          [centroX, caja[3] + margen],
          [caja[0] - margen - ancho / 2, centroY - alto / 2],
          [caja[2] + margen + ancho / 2, centroY - alto / 2],
          [centroX, centroY - alto / 2],
        ];
        let esteLista = null;
        let cuenta = 1000000000;
        otroLista.forEach((cada, indice) => {
          const tope = Math.min(Math.max(cada[0], ancho / 2 + 2), numero - ancho / 2 - 2);
          const otroTope = Math.min(Math.max(cada[1], 1), atributo - alto - 1);
          let suma = Math.abs(otroTope - cada[1]) * ancho * 3 + indice;
          for (let vuelta = 0; vuelta < lista.length; vuelta++) {
            const uno = lista[vuelta];
            const encimaX = Math.min(tope + ancho / 2, uno[2] + 2) - Math.max(tope - ancho / 2, uno[0] - 2);
            const encimaY = Math.min(otroTope + alto, uno[3] + 2) - Math.max(otroTope, uno[1] - 2);
            if (encimaX > 0 && encimaY > 0) {
              suma += encimaX * encimaY * 4;
            }
          }
          if (suma < cuenta) {
            cuenta = suma;
            esteLista = [tope, otroTope];
          }
        });
        otroElemento.style.left = `${(esteLista[0] / numero) * 100}%`;
        otroElemento.style.top = `${(esteLista[1] / atributo) * 100}%`;
      }
      function acercaLaVista(clave) {
        if (clave && tabla[clave]) {
          acomodaLosLetreros(tabla[clave]);
        }
        for (const otroClave in tabla) {
          tabla[otroClave].classList.toggle('on', otroClave === clave);
        }
      }
      function mide() {
        const ancho = elemento.clientWidth;
        if (!!ancho && ancho !== esteCuenta) {
          esteCuenta = ancho;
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
      if (!QUIETO) {
        elementos
          .filter(elemento => !elemento.hasAttribute('data-rotulo'))
          .forEach((elemento, indice) => {
            const lista = elemento.dataset.orig.split(',').map(Number);
            const uno = elemento.shape === 'circle' ? lista[0] : (lista[0] + lista[2]) / 2;
            const otroUno = elemento.shape === 'circle' ? lista[1] : (lista[1] + lista[3]) / 2;
            if (indice < 14) {
              padre.insertAdjacentHTML(
                'beforeend',
                `<i class="chispa ic-estrella" style="left:${(uno / numero) * 100}%;top:${(otroUno / atributo) * 100}%;--r:${((indice * 0.37) % 2.4).toFixed(2)}s"></i>`,
              );
            }
          });
      }
      const particula = PARTICULAS_DEL_CLIMA[cuerpo.dataset.clima];
      if (TIERRA && cuentaId && !(partida.clasico.huevos || {})[TIERRA]) {
        const azar = azarDe(`huevo${TIERRA}${cuentaId}`);
        padre.insertAdjacentHTML(
          'beforeend',
          `<a class="huevo" href="${paginaDeTierra(TIERRA)}?accion=huevo" style="left:${(6 + azar() * 86).toFixed(1)}%;top:${(58 + azar() * 30).toFixed(1)}%" aria-label="Sorpresa escondida" title="¿Qué es esto?"></a>`,
        );
      }
    }
  });
}

export function nieblaDelMundo() {
  if (PAGINA === 'mapa') {
    const img = busca('.mapa img[usemap]');
    const mapa = busca('.mapa');
    if (!!img && !!mapa) {
      const numero = +img.dataset.w;
      const atributo = +img.getAttribute('height');
      const visReg = (clasico() && clasico().visReg) || {};
      todos('map area').forEach(elemento => {
        const halla = /region-([\w-]+)\.html/.exec(elemento.getAttribute('href') || '');
        if (halla) {
          const lista = (elemento.dataset.orig || elemento.coords).split(',').map(Number);
          const uno = elemento.shape === 'circle' ? lista[0] : (lista[0] + lista[2]) / 2;
          const otroUno = elemento.shape === 'circle' ? lista[1] : (lista[1] + lista[3]) / 2;
          if (cuentaId && !visReg[halla[1]]) {
            mapa.insertAdjacentHTML(
              'beforeend',
              `<i class="niebla" style="left:${(uno / numero) * 100}%;top:${(otroUno / atributo) * 100}%"></i>`,
            );
          }
          elemento.addEventListener('click', evento => {
            if (!QUIETO && !evento.ctrlKey && !evento.metaKey && !mapa.querySelector('.barco')) {
              evento.preventDefault();
              const icono = document.createElement('i');
              icono.className = 'barco';
              icono.style.left = '50%';
              icono.style.top = '52%';
              mapa.appendChild(icono);
              requestAnimationFrame(() => {
                icono.style.left = `${(uno / numero) * 100}%`;
                icono.style.top = `${(otroUno / atributo) * 100}%`;
              });
              setTimeout(() => {
                location.href = elemento.href;
              }, 650);
            }
          });
        }
      });
    }
  }
}

let datosDeLaIsla = null;

export function leeLosDatosDeLaIsla() {
  if (datosDeLaIsla) {
    return datosDeLaIsla;
  }
  const islaDatos = busca('#isla-datos');
  try {
    datosDeLaIsla = islaDatos ? JSON.parse(islaDatos.textContent) : null;
  } catch (error) {
    datosDeLaIsla = null;
  }
  return datosDeLaIsla;
}

export function enElLienzo(izquierda, arriba) {
  return `left:${((izquierda / datosDeLaIsla.w) * 100).toFixed(2)}%;top:${((arriba / datosDeLaIsla.h) * 100).toFixed(2)}%`;
}

/* ---------- datos de cada tierra ---------- */
/* color de cada tierra y partículas de su ambiente (desde la v25.6 ya no hay clima del día) */
const AMBIENTE_DE_TIERRA = {
  isla: {
    c: '#3fae5a',
    amb: 'hojas',
  },
  aurora: {
    c: '#4aa8e0',
    amb: 'nieve',
  },
  caldera: {
    c: '#e0703a',
    amb: 'chispas',
  },
  coralina: {
    c: '#22a9c0',
    amb: 'burbujas',
  },
  cempasuchil: {
    c: '#f28a1c',
    amb: 'petalos',
  },
  draco: {
    c: '#7b5cd6',
    amb: 'brasas',
  },
  dulce: {
    c: '#ff6fa5',
    amb: 'chispitas',
  },
  heroes: {
    c: '#3a6fd8',
    amb: 'confeti',
  },
  oasis: {
    c: '#d9a640',
    amb: 'arena',
  },
  central: {
    c: '#5b7fd6',
    amb: 'nubes',
  },
};

export const TIERRA_DE_JUEGO = {
  vuelohada: 'isla',
  memoplaza: 'isla',
  rebotecoco: 'isla',
  trineo: 'aurora',
  patinaje: 'aurora',
  juguetes: 'aurora',
  lava: 'caldera',
  vagoneta: 'caldera',
  meteoritos: 'caldera',
  nado: 'coralina',
  coro: 'coralina',
  rebotelago: 'coralina',
  calaveritas: 'cempasuchil',
  fantasmas: 'cempasuchil',
  espiritus: 'cempasuchil',
  guardianes: 'draco',
  ascenso: 'draco',
  luciernagas: 'draco',
  petalos: 'dulce',
  ritmo: 'dulce',
  torre: 'dulce',
  pelota: 'heroes',
  saltos: 'heroes',
  coco: 'heroes',
  memorama: 'oasis',
  asteroides: 'oasis',
  dunas: 'oasis',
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

/* ---------- mapas con vida ---------- */
/* Cada mapa se ve igual a cualquier hora y cualquier día: la ilustración tal cual, con las partículas de su tierra.
   (v25.6: se quitaron los estados del tiempo y el tinte de noche, que oscurecían los dibujos.)*/
const PARTICULAS = {
  hojas: ['hoja', 14, 'cae'],
  nieve: ['copo', 26, 'cae'],
  chispas: ['chispa', 18, 'sube'],
  burbujas: ['burbuja', 18, 'sube'],
  petalos: ['petalo', 18, 'cae'],
  brasas: ['chispa', 14, 'sube'],
  chispitas: ['brillo', 16, 'flota'],
  confeti: ['confeti', 20, 'cae'],
  arena: ['grano', 22, 'lado'],
  nubes: ['brillo', 8, 'flota'],
};

function daVida(elemento, clave) {
  if (elemento.querySelector('.vida238')) {
    return;
  }
  const ambiente = AMBIENTE_DE_TIERRA[clave];
  const azar = azarDe(`vida238${clave}`);
  const quieto = sinMovimiento();
  const capa = document.createElement('div');
  capa.className = `vida238 a-${ambiente.amb}`;
  capa.setAttribute('aria-hidden', 'true');
  let html = '<b class="marco238"></b>';
  /* sombras de nubes */
  if (clave !== 'coralina' && clave !== 'caldera') {
    for (let vuelta = 0; vuelta < 3; vuelta++) {
      html += `<b class="nube238" style="top:${(4 + azar() * 30).toFixed(1)}%;--d:${(70 + azar() * 60).toFixed(0)}s;--r:-${(azar() * 90).toFixed(0)}s;--s:${(0.7 + azar() * 0.8).toFixed(2)}"></b>`;
    }
  }
  /* partículas del ambiente de la tierra */
  const particula = PARTICULAS[ambiente.amb];
  const tope = quieto ? Math.min(6, particula[1]) : particula[1];
  for (let otra = 0; otra < tope; otra++) {
    html += `<i class="p238 ${particula[0]} m-${particula[2]}" style="left:${(azar() * 100).toFixed(1)}%;top:${particula[2] === 'flota' || particula[2] === 'lado' ? `${(azar() * 90).toFixed(1)}%` : ''};--d:${(4 + azar() * 7).toFixed(1)}s;--r:-${(azar() * 10).toFixed(1)}s;--x:${Math.round(azar() * 80 - 40)}px;--e:${(0.6 + azar() * 0.8).toFixed(2)}"></i>`;
  }
  /* rayos de luz bajo el agua */
  if (clave === 'coralina') {
    html += '<b class="rayos-luz238"></b>';
  }
  capa.innerHTML = html;
  elemento.appendChild(capa);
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
    cuerpo.style.setProperty('--t238', AMBIENTE_DE_TIERRA[clave].c);
  }
  if ((PAGINA === 'isla' || PAGINA === 'ciudad' || PAGINA === 'mapa') && clave) {
    const mapa = busca('.mapa');
    if (mapa) {
      daVida(mapa, clave);
    }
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
