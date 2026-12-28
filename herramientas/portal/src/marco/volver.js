/* La flecha «Volver»: regresa paso a paso por las páginas que ya visitaste, hasta la portada. */
import { SE_CONSERVAN } from '../nucleo/direccion.js';

const LLAVE = 'mitopia_ruta';
const PASOS_QUE_SE_RECUERDAN = 60;
const ES_LA_PORTADA = /^index\.html(\?|$)/;
const ES_UNA_PAGINA = /^[\w.-]+\.html(\?|$)/;

/* La página sin su acción ni sus avisos: dos visitas al mismo lugar son el mismo paso. */
function pasoDe(direccion) {
  const { pathname, searchParams } = new URL(direccion, location.href);
  const quedan = new URLSearchParams([...searchParams].filter(([clave]) => SE_CONSERVAN.includes(clave))).toString();
  return (pathname.split('/').pop() || 'index.html') + (quedan && `?${quedan}`);
}

function lee() {
  try {
    const ruta = JSON.parse(sessionStorage.getItem(LLAVE) || '[]');
    return Array.isArray(ruta) ? ruta.filter(paso => typeof paso === 'string' && ES_UNA_PAGINA.test(paso)) : [];
  } catch {
    return [];
  }
}

function guarda(ruta) {
  try {
    sessionStorage.setItem(LLAVE, JSON.stringify(ruta.slice(-PASOS_QUE_SE_RECUERDAN)));
  } catch {
    /* sin memoria de la pestaña, la flecha lleva a la página de la que cuelga */
  }
}

function apuntaEstaPagina() {
  const aqui = pasoDe(location.href);
  const ruta = lee();
  const yaEstaba = ruta.lastIndexOf(aqui);
  if (ES_LA_PORTADA.test(aqui)) ruta.length = 0;
  else if (yaEstaba >= 0) ruta.length = yaEstaba;
  ruta.push(aqui);
  guarda(ruta);
  return ruta;
}

function ponLaFlecha() {
  const ruta = apuntaEstaPagina();
  document.querySelectorAll('a.volver').forEach(flecha => {
    if (!flecha.hasAttribute('data-padre'))
      flecha.setAttribute('data-padre', flecha.getAttribute('href') || 'index.html');
    flecha.setAttribute('href', ruta.length > 1 ? ruta[ruta.length - 2] : flecha.getAttribute('data-padre'));
  });
}

function alTocar(evento) {
  const flecha = evento.target.closest?.('a.volver');
  if (!flecha || evento.button || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
  const ruta = lee();
  guarda(ruta.length > 1 ? ruta.slice(0, -1) : [pasoDe(flecha.getAttribute('href'))]);
}

export function regresaPasoAPaso() {
  ponLaFlecha();
  addEventListener('pageshow', evento => {
    if (evento.persisted) ponLaFlecha();
  });
  document.addEventListener('click', alTocar, true);
}
