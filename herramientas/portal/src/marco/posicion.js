import { mismoSalvoLaCuenta } from './instante.js';
import { avisoDeAccion } from '../nucleo/avisos.js';

/* ---------- acciones en la misma página: no saltar arriba ---------- */
const LLAVE_DE_ALTURA = 'mitopia_scroll245';

function anotaLaAltura() {
  try {
    sessionStorage.setItem(
      LLAVE_DE_ALTURA,
      JSON.stringify({
        p: location.pathname,
        y: Math.round(scrollY),
        t: Date.now(),
      }),
    );
  } catch (error) {}
}

export function recuerdaLaAlturaAlActuar() {
  document.addEventListener('click', evento => {
    if (
      evento.defaultPrevented ||
      evento.button ||
      evento.metaKey ||
      evento.ctrlKey ||
      evento.shiftKey ||
      evento.altKey
    ) {
      return;
    }
    const cercano = evento.target.closest && evento.target.closest('a[href]');
    if (!cercano || cercano.target || cercano.hasAttribute('download')) {
      return;
    }
    let direccion;
    try {
      direccion = new URL(cercano.href, location.href);
    } catch (error) {
      return;
    }
    if (
      direccion.origin === location.origin &&
      direccion.pathname === location.pathname &&
      direccion.searchParams.get('accion')
    ) {
      anotaLaAltura();
    }
  });
  document.addEventListener('submit', evento => {
    const tocado = evento.target;
    if (!tocado || !tocado.getAttribute || (tocado.method || 'get').toLowerCase() !== 'get') {
      return;
    }
    let direccion;
    try {
      direccion = new URL(tocado.getAttribute('action') || location.href, location.href);
    } catch (error) {
      return;
    }
    if (
      direccion.pathname === location.pathname &&
      (tocado.querySelector('[name="accion"]') ||
        tocado.classList.contains('auto-envio') ||
        tocado.querySelector('.auto-envio'))
    ) {
      anotaLaAltura();
    }
  });
  document.addEventListener(
    'change',
    evento => {
      const tocado = evento.target;
      if (tocado && tocado.classList && tocado.classList.contains('auto-envio')) {
        anotaLaAltura();
      }
    },
    true,
  );
}

export function vuelve() {
  let datos;
  try {
    datos = JSON.parse(sessionStorage.getItem(LLAVE_DE_ALTURA) || 'null');
    sessionStorage.removeItem(LLAVE_DE_ALTURA);
  } catch (error) {}
  if (!datos || datos.p !== location.pathname || Date.now() - datos.t > 20000 || !(datos.y > 40)) {
    return;
  }
  /* v24.7: si hay ancla (el botón que tocaste), la posición la pone restaura() al revelar, por elemento y no por píxeles */
  try {
    const ultima = JSON.parse(sessionStorage.getItem(LLAVE_DE_POSICION) || '{}').__ult;
    if (ultima && ultima.p === location.pathname && Date.now() - ultima.ts < 20000 && ultima.v && ultima.v.r) {
      vuelveAEsta = 1;
      return;
    }
  } catch (error) {}
  yaVolvio = 1;
  const alto = datos.y;
  function baja() {
    if (Math.abs(scrollY - alto) > 4) {
      scrollTo(0, Math.min(alto, document.documentElement.scrollHeight - innerHeight));
    }
  }
  baja();
  requestAnimationFrame(baja);
  setTimeout(baja, 120);
  addEventListener('load', baja, {
    once: true,
  });
  if (datos.y > 160) {
    avisoDeAccion().flota();
  }
}

/* v24.6: la posición al recargar o volver la pone el portal, no el navegador: el navegador la ponía antes de que la página estuviera completa y quedaba unos píxeles (o media página) movida */
let vuelveAEsta = 0;

const LLAVE_DE_POSICION = 'mitopia_pos246';

function claveDePosicion() {
  return location.pathname + location.search;
}

let yaVolvio = 0;
let meta = null;
let yaToco = 0;

export function recuerdaLaPosicion() {
  try {
    history.scrollRestoration = 'manual';
  } catch (error) {}
  addEventListener('pagehide', () => {
    try {
      const datos = JSON.parse(sessionStorage.getItem(LLAVE_DE_POSICION) || '{}');
      const otroDatos = {
        y: Math.round(scrollY),
      };
      let elemento = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      elemento = elemento && bloqueFijo(elemento);
      if (elemento && elemento !== document.body && elemento !== document.documentElement) {
        otroDatos.r = rutaDe(elemento);
        otroDatos.t = Math.round(alturaDe(elemento) - scrollY);
        otroDatos.f = textoDe(elemento);
      }
      delete datos[claveDePosicion()];
      datos[claveDePosicion()] = otroDatos;
      let esteDatos = otroDatos;
      const toque = window.__toque247;
      if (toque && Date.now() - toque.t < 5000 && toque.e.isConnected) {
        const recuadro = toque.e.getBoundingClientRect();
        if (recuadro.height && recuadro.bottom > 0 && recuadro.top < innerHeight) {
          esteDatos = {
            y: otroDatos.y,
            r: rutaDe(toque.e),
            t: Math.round(alturaDe(toque.e) - scrollY),
            f: textoDe(toque.e),
          };
        }
      }
      if (!document.documentElement.classList.contains('cargando245')) {
        delete datos.__ult;
        datos.__ult = {
          p: location.pathname,
          v: esteDatos,
          ts: Date.now(),
        };
      }
      const claves = Object.keys(datos);
      if (claves.length > 41) {
        delete datos[claves[0] === '__ult' ? claves[1] : claves[0]];
      }
      sessionStorage.setItem(LLAVE_DE_POSICION, JSON.stringify(datos));
    } catch (error) {}
  });
  /* v24.7: el botón que tocaste es el ancla si la acción vuelve a esta misma página */
  addEventListener(
    'click',
    evento => {
      const cercano =
        evento.target && evento.target.closest && evento.target.closest('button,input[type=submit],[role=button],a');
      if (cercano) {
        window.__toque247 = {
          e: cercano,
          t: Date.now(),
        };
      }
    },
    true,
  );
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(cada => {
    addEventListener(
      cada,
      () => {
        yaToco = 1;
      },
      {
        passive: true,
        once: true,
      },
    );
  });
}

/* además de los píxeles se guarda el elemento que estaba a media pantalla: si arriba cambió algo (el dicho del tendero, un vendedor ambulante) se vuelve a ese elemento */
function rutaDe(elemento) {
  const lista = [];
  while (elemento && elemento !== document.body && elemento.nodeType === 1) {
    if (elemento.id) {
      lista.unshift(`#${elemento.id}`);
      break;
    }
    const texto = `${elemento.tagName}.${elemento.classList[0] || ''}`;
    let cuenta = 0;
    let previousElementSibling = elemento;
    while ((previousElementSibling = previousElementSibling.previousElementSibling)) {
      if (`${previousElementSibling.tagName}.${previousElementSibling.classList[0] || ''}` === texto) {
        cuenta++;
      }
    }
    lista.unshift([texto, cuenta]);
    elemento = elemento.parentElement;
  }
  return lista;
}

function buscaPorRuta(ruta) {
  let cuerpo = document.body;
  for (let paso = 0; paso < ruta.length && cuerpo; paso++) {
    const tramo = ruta[paso];
    if (typeof tramo === 'string') {
      cuerpo = document.getElementById(tramo.slice(1));
      continue;
    }
    var van = -1;
    var hallado = null;
    [].some.call(cuerpo.children, elemento => {
      if (`${elemento.tagName}.${elemento.classList[0] || ''}` === tramo[0] && ++van === tramo[1]) {
        hallado = elemento;
        return true;
      }
    });
    cuerpo = hallado;
  }
  return cuerpo;
}

/* el ancla nunca es algo que flota o se anima (nubes, brillos, partículas) ni un enlace dentro de un renglón: se sube hasta un bloque del flujo normal, y se mide con offsetTop, que no cambia con las animaciones */
function bloqueFijo(elemento) {
  while (elemento && elemento !== document.body && elemento.parentElement) {
    if (!(elemento instanceof HTMLElement)) {
      elemento = elemento.parentElement;
      continue;
    }
    const estilo = getComputedStyle(elemento);
    const position = estilo.position;
    const display = estilo.display;
    if (
      position !== 'absolute' &&
      position !== 'fixed' &&
      position !== 'sticky' &&
      display.indexOf('inline') < 0 &&
      display !== 'contents' &&
      display.indexOf('table-') < 0
    ) {
      break;
    }
    elemento = elemento.parentElement;
  }
  return elemento;
}

function alturaDe(elemento) {
  let cuenta = 0;
  while (elemento) {
    cuenta += elemento.offsetTop;
    elemento = elemento.offsetParent;
  }
  return cuenta;
}

function textoDe(elemento) {
  return (elemento.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

export function vuelveALaPosicion() {
  if (yaVolvio) {
    return;
  }
  let html = '';
  try {
    html = (performance.getEntriesByType('navigation')[0] || {}).type || '';
  } catch (error) {}
  let guardada;
  let alto;
  let tabla = {};
  try {
    tabla = JSON.parse(sessionStorage.getItem(LLAVE_DE_POSICION) || '{}');
  } catch (error) {}
  /* v24.7: una acción que vuelve a la misma página con su aviso (guardar, me gusta, cocinar, colgar un listón…) te deja donde estabas; el aviso flota abajo */
  if (html === 'navigate') {
    const busqueda = new URLSearchParams(location.search);
    const ultima = tabla.__ult;
    if (
      (!busqueda.has('aviso') && !vuelveAEsta) ||
      !ultima ||
      ultima.p !== location.pathname ||
      !(Date.now() - ultima.ts < 20000) ||
      !ultima.v
    ) {
      return;
    }
    guardada = ultima.v;
    avisoDeAccion().flota();
  } else if (html !== 'reload' && html !== 'back_forward') {
    return;
  } else {
    guardada = tabla[claveDePosicion()];
  }
  if (!guardada) {
    return;
  }
  alto = typeof guardada === 'number' ? guardada : guardada.y;
  if (!(alto > 0)) {
    return;
  }
  if (guardada.r) {
    let elemento = buscaPorRuta(guardada.r);
    /* v24.7: si arriba apareció algo nuevo (tu listón, una receta) el camino cambia: se busca el mismo elemento por su texto dentro del mismo bloque, el más cercano a donde estaba */
    const enSuLugar = elemento;
    if ((!elemento || textoDe(elemento) !== guardada.f) && guardada.f) {
      elemento = null;
      const otroElemento =
        typeof guardada.r[0] === 'string' ? document.getElementById(guardada.r[0].slice(1)) : document.body;
      const fin = guardada.r[guardada.r.length - 1];
      const parte = fin && typeof fin !== 'string' ? fin[0].split('.')[0] : '';
      if (otroElemento && parte) {
        let cuenta = 1000000000;
        [].forEach.call(otroElemento.getElementsByTagName(parte), otroElemento => {
          if (textoDe(otroElemento) === guardada.f) {
            const distancia = Math.abs(alturaDe(otroElemento) - guardada.t - alto);
            if (distancia < cuenta) {
              cuenta = distancia;
              elemento = otroElemento;
            }
          }
        });
      }
    }
    elemento = elemento || enSuLugar;
    if (elemento && mismoSalvoLaCuenta(guardada.f || '', textoDe(elemento)) && isFinite(guardada.t)) {
      const entero = Math.round(alturaDe(elemento) - guardada.t);
      if (isFinite(entero)) {
        alto = Math.max(0, entero);
      }
    }
  }
  meta = alto;
  scrollTo(0, alto);
  addEventListener(
    'load',
    () => {
      if (!yaToco && !(Math.abs(scrollY - meta) <= 2)) {
        scrollTo(0, meta);
      }
    },
    {
      once: true,
    },
  );
}
