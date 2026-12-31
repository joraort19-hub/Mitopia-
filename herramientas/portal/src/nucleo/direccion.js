/* Las direcciones de Mitopía y la puerta de las acciones: solo cuentan las que se piden desde Mitopía misma. */
import { busca, escapa } from './dom.js';
import { cambiaLaConsulta, consulta } from './pagina.js';

/* Lo único de la dirección que dice qué se está viendo; lo demás son acciones y avisos de una sola vez. */
export const SE_CONSERVAN = ['hoja', 'i', 'r', 'p', 'u', 'ver', 'volver', 'q', 'en'];

export function vuelveA(pagina, aviso, esMalo, mas) {
  if (aviso) {
    marcaElAviso();
  }
  const direccion = new URL(pagina || location.href, location.href);
  direccion.search = consultaConAviso(direccion.searchParams, aviso, esMalo, mas).toString();
  location.replace(direccion.href);
}

/* Puerta de acciones: una acción (?accion=…) o un aviso (?aviso=…) solo cuentan cuando la visita viene de Mitopía misma
   (de una página del portal, o de un botón o formulario que se tocó aquí hace un momento). Un enlace llegado de fuera
   (un mensaje, otra página, un correo) abre la página sin hacer nada en la cuenta. */
const PASE = 'mitopia_paso251';

export let quedoFuera = 0;

export function archivoDe() {
  return location.pathname.replace(/[^\/]*$/, '');
}

function vieneDeMitopia() {
  try {
    const referrer = document.referrer;
    if (!referrer) {
      return false;
    }
    const direccion = new URL(referrer);
    return direccion.origin === location.origin && direccion.pathname.indexOf(archivoDe()) === 0;
  } catch (error) {
    return false;
  }
}

export function marcaElPase(pagina, accion) {
  try {
    sessionStorage.setItem(
      PASE,
      JSON.stringify({
        p: pagina,
        a: String(accion || ''),
        t: Date.now(),
      }),
    );
  } catch (error) {}
}

function leeElPase(clave) {
  let datos = null;
  try {
    datos = JSON.parse(sessionStorage.getItem(clave) || 'null');
    sessionStorage.removeItem(clave);
  } catch (error) {}
  if (datos && typeof datos === 'object' && Date.now() - datos.t < 60000) {
    return datos;
  } else {
    return null;
  }
}

export function puertaDeAcciones() {
  const accion = consulta.get('accion');
  const traeAviso = consulta.has('aviso');
  const pase = leeElPase(PASE);
  const paseAv = leeElPase(`${PASE}a`);
  if (!accion && !traeAviso) {
    return;
  }
  if (vieneDeMitopia()) {
    return;
  }
  if (accion && pase && pase.p === location.pathname && pase.a === accion) {
    return;
  }
  if (!accion && paseAv) {
    return;
  }
  const busqueda = new URLSearchParams();
  const NAV = {
    hoja: 1,
    i: 1,
    r: 1,
    p: 1,
    u: 1,
    ver: 1,
    q: 1,
    en: 1,
  };
  consulta.forEach((cada, indice) => {
    if (NAV[indice]) {
      busqueda.set(indice, cada);
    }
  });
  cambiaLaConsulta(busqueda);
  try {
    history.replaceState(
      null,
      '',
      location.pathname + (busqueda.toString() ? `?${busqueda.toString()}` : '') + location.hash,
    );
  } catch (error) {}
  quedoFuera = accion ? 1 : 0;
}

/* Al mandar un formulario, el navegador cambia lo que pedía su dirección por sus campos: la hoja se manda como uno más. */
function llevaSuHoja(formulario) {
  if (formulario.method !== 'get' || busca('[name="hoja"]', formulario)) return;
  const hoja = new URL(formulario.getAttribute('action') || location.href, location.href).searchParams.get('hoja');
  if (hoja) formulario.insertAdjacentHTML('afterbegin', `<input type="hidden" name="hoja" value="${escapa(hoja)}">`);
}

function marcaElFormulario(elemento) {
  if (!elemento || !elemento.querySelector) {
    return;
  }
  const campo = elemento.querySelector('[name="accion"]');
  if (!campo) {
    return;
  }
  let direccion;
  try {
    direccion = new URL(elemento.getAttribute('action') || location.href, location.href);
  } catch (error) {
    return;
  }
  if (direccion.origin === location.origin) {
    marcaElPase(direccion.pathname, campo.value);
  }
}

export function ponElPaseAlTocar() {
  document.addEventListener(
    'click',
    evento => {
      const cercano = evento.target && evento.target.closest && evento.target.closest('a[href]');
      if (!cercano) {
        return;
      }
      let direccion;
      try {
        direccion = new URL(cercano.href, location.href);
      } catch (error) {
        return;
      }
      if (direccion.origin === location.origin && direccion.searchParams.get('accion')) {
        marcaElPase(direccion.pathname, direccion.searchParams.get('accion'));
      }
    },
    true,
  );
  document.addEventListener(
    'submit',
    evento => {
      marcaElFormulario(evento.target);
    },
    true,
  );
  document.addEventListener('submit', evento => {
    if (!evento.defaultPrevented) llevaSuHoja(evento.target);
  });
  document.addEventListener(
    'change',
    evento => {
      const tocado = evento.target;
      if (tocado && tocado.classList && tocado.classList.contains('auto-envio')) {
        llevaSuHoja(tocado.form);
        marcaElFormulario(tocado.form);
      }
    },
    true,
  );
}

/* los avisos que Mitopía misma manda a la página siguiente dejan su pase (para navegadores que no dicen de dónde vienes) */
export function marcaElAviso() {
  try {
    sessionStorage.setItem(
      `${PASE}a`,
      JSON.stringify({
        t: Date.now(),
      }),
    );
  } catch (error) {}
}

export function consultaConAviso(consulta, aviso, mal, mas) {
  const nueva = new URLSearchParams();
  consulta.forEach((valor, clave) => {
    if (SE_CONSERVAN.includes(clave)) {
      nueva.set(clave, valor);
    }
  });
  if (aviso) {
    nueva.set('aviso', aviso);
    if (mal) {
      nueva.set('mal', '1');
    }
  }
  for (const clave in mas) {
    nueva.set(clave, mas[clave]);
  }
  return nueva;
}
