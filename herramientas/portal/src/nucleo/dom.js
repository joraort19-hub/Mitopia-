/* Buscar, llenar y escribir HTML sin riesgos. */
export function busca(selector, dentroDe) {
  return (dentroDe || document).querySelector(selector);
}

export function todos(selector, dentroDe) {
  return Array.prototype.slice.call((dentroDe || document).querySelectorAll(selector));
}

export function escapa(texto) {
  return String(texto == null ? '' : texto).replace(
    /[&<>"']/g,
    todo =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[todo],
  );
}

export function llena(selector, html) {
  const elemento = busca(selector);
  if (elemento) {
    elemento.innerHTML = html;
  }
  return elemento;
}

export function signo(clave, clase) {
  return `<i class="ic ic-${clave}${clase ? ` ${clase}` : ''}" aria-hidden="true"></i>`;
}

export const PIXEL_VACIO = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

export function barraDeAvance(valor, meta) {
  const tope = Math.max(0, Math.min(100, Math.round((valor / meta) * 100)));
  return `<span class="barra236" role="meter" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(valor, meta)}"><i style="width:${tope}%"></i></span>`;
}

export function pideCuenta(elemento, que) {
  MITOPIA_ESTADO.faltaCuenta(elemento, `ver ${que}`);
}

export function caja(titulo, icono, clase) {
  return `<div class="caja ${clase || ''}"><h2>${icono ? `${signo(icono)} ` : ''}${titulo}</h2><div class="in">`;
}
