/* Páginas que abren al instante (mejora 5). Mitopía carga una página completa en cada toque; para que se sienta
   como caminar y no como esperar:

   1. El marco no parpadea. Lo que es igual en todas las páginas (la barra de la cuenta, el listón, la barra del
      jugador con tu Mitpet y tus Mitopuntos, el menú lateral y la barra de abajo) se guarda al salir de cada página
      y pref.js lo pone en la siguiente antes del primer cuadro. Aquí se guarda, y al cargar se siembran los
      retratos, que el portal vuelve a pedir en cada página y tardan un instante en llegar.
   2. La página siguiente se prepara cuando el dedo toca el enlace: se pide la página y, de lo que trae, las hojas
      de estilo y las primeras ilustraciones, para que ya estén guardadas cuando abra. Con ratón o teclado, la
      página se pide desde que pasan por su enlace (lo que el portal ya hacía) y lo demás al bajar el botón. Con el
      ahorro de datos encendido no se adelanta nada.
   3. La página anterior se queda a la vista hasta que la nueva está dibujada (lo hace la hoja de estilo,
      instante.css); mientras, el enlace tocado queda hundido para que se note que el toque sí entró.

   No se dibuja la página siguiente por adelantado: al abrir, cada página cuenta la visita y hace lo que su
   dirección le pide, y eso solo puede pasar cuando de verdad se abre. */
import { barraDeAbajoNoVa } from './menus.js';
import { almacen } from '../nucleo/almacen.js';
import { enUnRato } from '../nucleo/arranque.js';
import { busca, todos } from '../nucleo/dom.js';
import { QUIETO, raiz } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';

export function preparaLaSiguiente() {
  const prepara = alInstante.prepara;
  const elemento = todos('.pags a').filter(elemento => /Sig/.test(elemento.textContent))[0];
  if (elemento) {
    enUnRato().then(() => {
      prepara(elemento.getAttribute('href'));
    });
  }
  document.addEventListener('visibilitychange', () => {
    raiz.classList.toggle('pausa', document.hidden);
  });
  const estandarte = busca('.estandarte');
  if (estandarte && !QUIETO && matchMedia('(hover:hover)').matches) {
    let seMovio = false;
    estandarte.addEventListener(
      'mousemove',
      evento => {
        if (!seMovio) {
          seMovio = true;
          requestAnimationFrame(() => {
            seMovio = false;
            const recuadro = estandarte.getBoundingClientRect();
            estandarte.style.setProperty(
              '--px',
              (((evento.clientX - recuadro.left) / recuadro.width) * 2 - 1).toFixed(3),
            );
          });
        }
      },
      {
        passive: true,
      },
    );
  }
  addEventListener('load', () => {
    setTimeout(() => {
      try {
        const navegacion = performance.getEntriesByType('navigation')[0];
        if (!navegacion || !navegacion.loadEventEnd) {
          return;
        }
        const perf = almacen.get('mitopia_perf', {}) || {};
        const texto = MITOPIA_HOJA.archivo;
        const lista = perf[texto] || [0, 0, 0];
        lista[0]++;
        lista[1] += navegacion.loadEventEnd;
        lista[2] = Math.max(lista[2], navegacion.loadEventEnd);
        if (lista[0] > 500) {
          lista[1] = (lista[1] / lista[0]) * 100;
          lista[0] = 100;
        }
        perf[texto] = lista;
        almacen.set('mitopia_perf', perf);
      } catch (error) {}
    }, 0);
  });
}

const MARCO = {
  GUARDADO: 'mitopia_marco',
  /* memoria de la pestaña; la lee pref.js antes de pintar */
  SESION: 'mitopia_sesion',
  /* de quién es la partida abierta en este aparato */
  PARTES: ['.barra-piel', '#tira', '#jugador', '#lateral'],
  BARRA: '#abajo',
  NITIDEZ: 2,
  /* los retratos se guardan al doble de su tamaño en pantalla */
  CALIDAD: 0.9,
};

/* La clave de un retrato del marco: de quién es, con qué cara y de qué tamaño. */
export function marcoClave(criatura, gesto, lado) {
  return `${criatura}|${gesto || ''}|${lado}`;
}

/* Lo que distingue a una criatura de otra a la vista: todo menos sus necesidades, que cambian a cada rato. */
export function marcoFirma(criatura) {
  return criatura ? JSON.stringify(criatura, (campo, valor) => (campo === 'needs' ? undefined : valor)) : '';
}

export function marcoFijo() {
  const RELOJ = '#reloj'; /* cambia cada segundo: eso no es un cambio del marco */
  const copias = {}; /* dirección de un retrato en esta página → su copia en datos */
  let guardadoPendiente = false;
  function aLaVista(parte) {
    return !!parte && parte.getClientRects().length > 0;
  }

  /* Las partes del marco que esta página tiene y dibuja: [[selector, parte], …]. En el celular son menos. */
  function partes() {
    return MARCO.PARTES.map(selector => [selector, busca(selector)]).filter(
      par => aLaVista(par[1]) && par[1].firstChild,
    );
  }
  function retratos(parte) {
    return todos('img[data-criatura]', parte);
  }
  function retratosDelMarco() {
    const barra = busca(MARCO.BARRA);
    return partes().reduce((todos, par) => todos.concat(retratos(par[1])), barra ? [].slice.call(retratos(barra)) : []);
  }
  function claveDe(imagen) {
    return marcoClave(imagen.dataset.criatura, imagen.dataset.expr, imagen.getAttribute('width'));
  }

  /* Los retratos del portal son direcciones «blob:», que mueren con la página: aquí se copian a una dirección de
     datos, que la página siguiente sí puede mostrar. Sin retrato dibujado todavía, no hay copia. */
  function copia(imagen) {
    const direccion = imagen.currentSrc || imagen.src;
    if (!/^blob:/.test(direccion)) return '';
    if (!copias[direccion] && imagen.complete && imagen.naturalWidth) {
      const lado = (+imagen.getAttribute('width') || imagen.width) * MARCO.NITIDEZ;
      const lienzo = document.createElement('canvas');
      lienzo.width = lienzo.height = lado;
      try {
        lienzo.getContext('2d').drawImage(imagen, 0, 0, lado, lado);
        copias[direccion] = lienzo.toDataURL('image/webp', MARCO.CALIDAD);
      } catch (error) {
        copias[direccion] = ''; /* sin copia, ese retrato llega como siempre */
      }
    }
    return copias[direccion] || '';
  }

  /* El html de una parte como debe llegar a la página siguiente: con sus retratos en datos y sin menús abiertos. */
  function htmlDe(parte, retratosGuardados) {
    const gemela = parte.cloneNode(true);
    const originales = retratos(parte);
    retratos(gemela).forEach((imagen, indice) => {
      const guardado = copia(originales[indice]);
      if (guardado) {
        imagen.setAttribute('src', guardado);
        retratosGuardados[claveDe(imagen)] = guardado;
      }
    });
    todos('.abierto', gemela).forEach(abierto => {
      abierto.classList.remove('abierto');
    });
    todos('[aria-expanded="true"]', gemela).forEach(boton => {
      boton.setAttribute('aria-expanded', 'false');
    });
    return gemela.innerHTML;
  }

  /* La barra de abajo viaja sin pestaña encendida: pref.js enciende la de la página a la que llega. */
  function htmlDeLaBarra(barra, retratosGuardados) {
    const gemela = barra.cloneNode(false);
    gemela.innerHTML = htmlDe(barra, retratosGuardados);
    todos('[aria-current]', gemela).forEach(pestana => {
      pestana.removeAttribute('aria-current');
    });
    todos('[aria-expanded]', gemela).forEach(boton => {
      boton.setAttribute('aria-expanded', 'false');
    });
    return gemela.innerHTML;
  }
  function sesion() {
    try {
      return localStorage.getItem(MARCO.SESION) || '';
    } catch (error) {
      return '';
    }
  }
  function lee() {
    try {
      const marco = JSON.parse(sessionStorage.getItem(MARCO.GUARDADO) || 'null');
      return marco && marco.de === sesion() ? marco : null;
    } catch (error) {
      return null;
    }
  }
  function guarda() {
    const marco = {
      de: sesion(),
      activa: marcoFirma(partida && mitpetActivo()),
      partes: {},
      retratos: {},
    };
    const barra = busca(MARCO.BARRA);
    guardadoPendiente = false;
    partes().forEach(par => {
      marco.partes[par[0]] = htmlDe(par[1], marco.retratos);
    });
    if (aLaVista(barra))
      marco.barra = {
        html: htmlDeLaBarra(barra, marco.retratos),
        noVa: barraDeAbajoNoVa(),
      };
    try {
      sessionStorage.setItem(MARCO.GUARDADO, JSON.stringify(marco));
    } catch (error) {
      /* memoria llena o cerrada: la página siguiente carga como siempre */
    }
  }

  /* El marco se guarda con la página quieta, para que salir de ella no cueste nada; si cambió justo antes de
     salir (acabas de ganar Mitopuntos), se guarda al salir. */
  function guardaLuego() {
    if (guardadoPendiente) return;
    guardadoPendiente = true;
    enUnRato().then(() => {
      if (guardadoPendiente) guarda();
    });
  }
  function alSalir() {
    if (guardadoPendiente) guarda();
  }

  /* Vuelve a guardar cuando el portal redibuja una parte o cuando llega un retrato que faltaba. */
  function vigilaLosCambios() {
    const vigia = new MutationObserver(cambios => {
      const cambioElMarco = cambios.some(cambio => {
        const donde = cambio.target.nodeType === 1 ? cambio.target : cambio.target.parentElement;
        return !(donde && donde.closest(RELOJ));
      });
      if (cambioElMarco) guardaLuego();
    });
    partes().forEach(par => {
      vigia.observe(par[1], {
        childList: true,
        subtree: true,
      });
    });
    retratosDelMarco().forEach(imagen => {
      if (!copia(imagen))
        imagen.addEventListener('load', guardaLuego, {
          once: true,
        });
    });
  }

  /* El portal acaba de redibujar el marco y sus retratos llegan un instante después: mientras, se ve el de la página
     anterior. Si la criatura activa cambió, no se siembra nada. La marca «listo2» es la que la hoja de estilo pide
     para mostrar un retrato; el portal la vuelve a poner cuando llega el suyo. */
  function siembra() {
    const marco = lee();
    if (!marco || !marco.retratos || marco.activa !== marcoFirma(partida && mitpetActivo())) return;
    retratosDelMarco().forEach(imagen => {
      const guardado = marco.retratos[claveDe(imagen)];
      if (!guardado || imagen.dataset.listo2) return;
      imagen.src = guardado;
      imagen.dataset.listo2 = '1';
    });
  }
  return {
    empieza: function () {
      siembra();
      addEventListener('load', () => {
        enUnRato().then(() => {
          guarda();
          vigilaLosCambios();
        });
      });
      addEventListener('pagehide', alSalir);
    },
  };
}

/* De una dirección, la página que hay que preparar: su dirección sin consulta ni ancla, o "" si no es una página de
   esta misma carpeta, si pide una acción o si es la página donde ya estás. `aqui` es la dirección actual. */
export function paginaPorPreparar(direccion, aqui) {
  let destino;
  let actual;
  try {
    destino = new URL(direccion, aqui);
    actual = new URL(aqui);
  } catch (error) {
    return '';
  }
  const carpeta = ruta => ruta.slice(0, ruta.lastIndexOf('/') + 1);
  if (destino.origin !== actual.origin || !/^https?:$/.test(destino.protocol)) return '';
  if (!/\.html$/.test(destino.pathname) || carpeta(destino.pathname) !== carpeta(actual.pathname)) return '';
  if (destino.pathname === actual.pathname || /(^|[?&])accion=/.test(destino.search)) return '';
  return destino.origin + destino.pathname;
}

/* ¿Tocar este enlace lleva a otra página de Mitopía en esta misma pestaña? `aqui` es la dirección actual. */
export function enlaceQueLleva(enlace, aqui) {
  let destino;
  let actual;
  if (enlace.target === '_blank' || enlace.hasAttribute('download')) return false;
  try {
    destino = new URL(enlace.getAttribute('href'), aqui);
    actual = new URL(aqui);
  } catch (error) {
    return false;
  }
  const sinAncla = direccion => direccion.origin + direccion.pathname + direccion.search;
  return destino.origin === actual.origin && !(destino.hash && sinAncla(destino) === sinAncla(actual));
}

/* ¿Es el mismo elemento? Por su texto, sin contar las cifras: el botón que tocaste puede volver con su cuenta cambiada
   («me gusta»: de 4 a 5). Lo usa el regreso a tu lugar después de una acción. */
export function mismoSalvoLaCuenta(antes, ahora) {
  const sinCifras = texto => texto.replace(/\d[\d.,]*/g, '#');
  return sinCifras(antes) === sinCifras(ahora);
}

function paginasAlInstante() {
  const YENDO = 'yendo'; /* clase del enlace tocado mientras llega su página */
  const ILUSTRACIONES = 2; /* cuántas ilustraciones de la página siguiente se adelantan */
  const ANCHO_DE_ILUSTRACION = 300; /* px: de ahí para arriba es una ilustración, no un icono */
  const PEDIDA = 1;
  const COMPLETA = 2; /* hasta dónde se preparó una página: solo ella, o también lo que trae */
  const preparadas = {}; /* dirección de la página y su hoja → PEDIDA | COMPLETA */
  const vistos = new WeakSet(); /* enlaces por los que ya pasó el ratón o el teclado */

  function conAhorro() {
    return document.documentElement.classList.contains('ahorro');
  }

  /* Pide un archivo para que quede guardado; la respuesta no se usa aquí. */
  function trae(direccion) {
    return fetch(direccion, {
      credentials: 'same-origin',
    });
  }

  /* De la página que llegó, sus hojas de estilo y sus primeras ilustraciones: las de la hoja que se pidió, si tiene hojas. */
  function adelanta(html, hoja) {
    const pagina = new DOMParser().parseFromString(html, 'text/html');
    const suya = busca(`template[data-hoja="${hoja}"]`, pagina) || busca('template[data-hoja]', pagina);
    todos('link[rel="stylesheet"][href]', pagina).forEach(hoja => {
      if (!busca(`link[rel="stylesheet"][href="${hoja.getAttribute('href')}"]`))
        trae(hoja.getAttribute('href')).catch(() => {});
    });
    todos('img[src]', suya ? suya.content : busca('main', pagina))
      .filter(
        imagen => imagen.getAttribute('loading') !== 'lazy' && +imagen.getAttribute('width') >= ANCHO_DE_ILUSTRACION,
      )
      .slice(0, ILUSTRACIONES)
      .forEach(imagen => {
        const adelantada = new Image();
        ['sizes', 'srcset', 'src'].forEach(atributo => {
          if (imagen.hasAttribute(atributo)) adelantada.setAttribute(atributo, imagen.getAttribute(atributo));
        });
      });
  }

  /* Prepara la página de esa dirección. Con el ratón o el teclado encima de su enlace basta pedirla; con el dedo o
     el botón ya abajo (`completa`) se piden también sus hojas de estilo y sus primeras ilustraciones. */
  function prepara(direccion, completa) {
    const pagina = paginaPorPreparar(direccion, location.href);
    const hoja = new URL(direccion, location.href).searchParams.get('hoja') || '';
    const cual = `${pagina}#${hoja}`;
    const hasta = completa ? COMPLETA : PEDIDA;
    if (!pagina || preparadas[cual] >= hasta || conAhorro()) return;
    preparadas[cual] = hasta;
    trae(pagina)
      .then(respuesta => (completa && respuesta.ok ? respuesta.text() : ''))
      .then(html => {
        if (html) adelanta(html, hoja);
      })
      .catch(() => {
        /* sin red: la página abrirá de su copia guardada, como siempre */
      });
  }
  function enlaceDe(evento) {
    const enlace = evento.target.closest && evento.target.closest('a[href],area[href]');
    return enlace && enlaceQueLleva(enlace, location.href) ? enlace : null;
  }

  /* El ratón o el teclado llegan a un enlace: puede que lo abran. */
  function alAcercarse(evento) {
    const enlace = enlaceDe(evento);
    if (!enlace || vistos.has(enlace)) return;
    vistos.add(enlace);
    prepara(enlace.getAttribute('href'), false);
  }

  /* El dedo o el botón del ratón bajan sobre un enlace: lo van a abrir. */
  function alTocar(evento) {
    const enlace = enlaceDe(evento);
    if (enlace) prepara(enlace.getAttribute('href'), true);
  }

  /* El toque que sí lleva a otra página: sin teclas de «abrir aparte» y sin que nadie lo haya cancelado. */
  function alIr(evento) {
    const enlace = evento.target.closest && evento.target.closest('a[href]');
    const aparte = evento.button || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey;
    if (enlace && !aparte && !evento.defaultPrevented && enlaceQueLleva(enlace, location.href))
      enlace.classList.add(YENDO);
  }

  /* Al volver con «atrás», la página guardada no debe traer un enlace hundido. */
  function alVolver(evento) {
    if (evento.persisted)
      todos(`.${YENDO}`).forEach(enlace => {
        enlace.classList.remove(YENDO);
      });
  }
  return {
    /* Para quien sabe de antemano cuál página sigue (la siguiente de una lista por páginas). */
    prepara: function (direccion) {
      prepara(direccion, false);
    },
    empieza: function () {
      document.addEventListener('mouseover', alAcercarse, {
        passive: true,
      });
      document.addEventListener('focusin', alAcercarse);
      document.addEventListener('touchstart', alTocar, {
        passive: true,
      });
      document.addEventListener('mousedown', alTocar, {
        passive: true,
      });
      addEventListener('click', alIr); /* en la ventana: corre después de quien pudiera cancelar el toque */
      addEventListener('pageshow', alVolver);
    },
  };
}

/* Una sola para toda la página: así cada página siguiente se pide una vez, la pida quien la pida. */
export const alInstante = paginasAlInstante();
