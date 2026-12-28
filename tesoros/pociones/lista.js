// Mitopía · pociones: elegir de una lista.
//
// La ventana con la que se elige un agua, un fruto, un tesoro o un utensilio para el caldero, y para quién es una poción en el
// Botiquín. Cada fila trae su dibujo, su nombre, un renglón y, si hace falta, una marca o la razón por la que no se puede.
(function (tesoros) {
  'use strict';

  const SIN_BUSCADOR = 10;                     // hasta cuántas filas no hace falta buscar

  tesoros.lista = function (portal, base) {
    const { escapa } = portal;

    /**
     * Abre la ventana. `filas`: [{ valor, dibujo: HTML, nombre, dice: HTML, marca: 'si' | 'no' | '', impide: por qué no, grupo }];
     * `grupos`: [{ clave, nombre, dibujo }] para verlas por partes; `antes`: HTML entre la nota y la lista; `alElegir(valor)` corre
     * con la ventana ya cerrada.
     */
    function elige({ titulo, nota = '', antes = '', filas, grupos = [], vacio = '', alElegir }) {
      const conFilas = grupos.filter(({ clave }) => filas.some(({ grupo }) => grupo === clave));
      const renglon = ({ valor, dibujo, nombre, dice = '', marca = '', impide = '' }, lugar) =>
        `<li><button type="button" class="ts-plano po-fila${marca ? ` ${marca}` : ''}" data-lugar="${lugar}" data-valor="${escapa(valor)}"${impide ? ' disabled' : ''}>${dibujo}` +
        `<span><b class="ts-nombre">${escapa(nombre)}</b>${dice ? `<small>${dice}</small>` : ''}${impide ? `<small class="po-impide">${impide}</small>` : ''}</span>` +
        `${marca ? `<em>${marca === 'si' ? 'Es este' : 'Ya lo probaste'}</em>` : ''}</button></li>`;
      const marco = base.ventana(titulo, `${nota ? `<p class="ts-nota">${nota}</p>` : ''}${antes}` +
        `${conFilas.length > 1 ? `<div class="ts-familias" role="group" aria-label="Ver solo">${conFilas.map(({ clave, nombre, dibujo }) => `<button type="button" class="ts-familia" data-grupo="${clave}" aria-pressed="false">${dibujo}${escapa(nombre)}</button>`).join('')}</div>` : ''}` +
        `${filas.length > SIN_BUSCADOR ? '<input type="search" class="ts-busca" placeholder="Buscar por nombre" aria-label="Buscar por nombre" autocomplete="off">' : ''}` +
        `${filas.length ? `<ul class="ts-lista po-lista">${filas.map(renglon).join('')}</ul><p class="ts-vacio po-ninguna" hidden>No hay nada que se llame así.</p>` : `<p class="ts-vacio">${vacio}</p>`}`, 'po-ventana');
      const busca = marco.querySelector('.ts-busca'), cuerpo = marco.querySelector('.ts-ventana-cuerpo'), renglones = [...marco.querySelectorAll('.po-lista > li')];
      const dicen = filas.map(({ nombre }) => base.paraBuscar(nombre));
      let grupo = '';

      function filtra() {
        const palabras = base.paraBuscar(busca ? busca.value : '').split(/\s+/);
        cuerpo.style.minHeight = cuerpo.style.minHeight || `${cuerpo.offsetHeight}px`;           // que la ventana no brinque
        renglones.forEach((fila, lugar) => {
          fila.hidden = Boolean(grupo && filas[lugar].grupo !== grupo) || !palabras.every((palabra) => dicen[lugar].includes(palabra));
        });
        marco.querySelector('.po-ninguna').hidden = renglones.some((fila) => !fila.hidden);
      }
      marco.addEventListener('click', ({ target }) => {
        const fila = target.closest('.po-fila'), deGrupo = target.closest('[data-grupo]');
        if (deGrupo) {
          grupo = grupo === deGrupo.dataset.grupo ? '' : deGrupo.dataset.grupo;
          marco.querySelectorAll('[data-grupo]').forEach((boton) => {
            const abierta = boton.dataset.grupo === grupo;
            boton.classList.toggle('abierta', abierta);
            boton.setAttribute('aria-pressed', abierta);
          });
          filtra();
        } else if (fila && !fila.disabled) {
          marco.close();
          alElegir(fila.dataset.valor);
        }
      });
      if (busca) busca.addEventListener('input', filtra);
      return marco;
    }

    return { elige };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
