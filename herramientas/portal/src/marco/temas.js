/* Temas del portal (ilustraciones de JROV): barra superior, estandarte, menú lateral y criatura activa */
import { cuentaId, nombreDeCuenta } from '../cuenta/sesion.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { conEstreno } from './estreno.js';

export function temas() {
  try {
    const TEMAS = window.MITOPIA_TEMAS;
    function pref() {
      try {
        return JSON.parse(localStorage.getItem('mitopia_pref') || '{}') || {};
      } catch (error) {
        return {};
      }
    }
    /* el recado de JROV cuando puso un tema para todos: a quien ya eligió el suyo solo le interesa si es un evento */
    function nota() {
      const paraTodos = TEMAS.paraTodos();
      if (!paraTodos) {
        return '';
      }
      if (TEMAS.evento()) {
        return `<p class="piel-evento">🎉 JROV puso el tema <b>${escapa(TEMAS.nombre(paraTodos.piel))}</b> para todo Mitopía${paraTodos.hasta ? ` hasta el ${MITOPIA_VOZ.diaYHora(paraTodos.hasta)}` : '.'} Lo que elijas aquí se guarda y vuelve a verse cuando termine el evento.</p>`;
      }
      if (TEMAS.elegido()) {
        return '';
      } else {
        return `<p class="piel-evento">✨ Estás viendo el tema que JROV eligió para Mitopía: <b>${escapa(TEMAS.nombre(paraTodos.piel))}</b>. Si eliges otro, verás el tuyo.</p>`;
      }
    }
    /* pone el tema que toca (pref.js sabe cuál y cómo) y deja el buscador donde ese tema lo lleva */
    function aplica() {
      TEMAS.viste(dibujo => {
        const busca = document.querySelector('.busca');
        const estandarte = document.querySelector('.estandarte');
        const barraPiel = document.querySelector('.barra-piel');
        if (busca && estandarte && barraPiel) {
          if (dibujo === 'clasico') {
            if (busca.parentNode !== estandarte) {
              estandarte.insertBefore(busca, estandarte.querySelector('.sup'));
            }
          } else if (busca.parentNode !== barraPiel) {
            barraPiel.insertBefore(busca, barraPiel.firstChild);
          }
        }
      });
    }
    function guarda(clave, tema) {
      const gustos = pref();
      gustos[clave] = tema;
      try {
        localStorage.setItem('mitopia_pref', JSON.stringify(gustos));
      } catch (error) {}
      aplica();
      pinta();
      const elemento = busca('#pieles-dyn p:not(.piel-evento) b');
      if (elemento) {
        elemento.textContent = nombre();
      }
    }
    function cfg(elemento) {
      elemento.innerHTML = `${nota()}<p>Tema actual: <b>${escapa(nombre())}</b>.</p><p><button type="button" class="btn azul">Cambiar tema del portal</button></p>`;
      busca('button', elemento).addEventListener('click', selector);
    }
    window.MITOPIA_PIEL = {
      refresca: function () {
        aplica();
        try {
          pinta();
        } catch (error) {}
        const pielesDyn = busca('#pieles-dyn');
        if (pielesDyn) {
          cfg(pielesDyn);
        }
      },
      lista: TEMAS.LISTA,
      elige: function (boton) {
        guarda('piel', boton);
      },
      fondo: function (boton) {
        guarda('pielFondo', boton);
      },
    };
    const sitio = busca('#sitio');
    if (!sitio || !busca('.estandarte', sitio)) {
      return;
    }
    // barra superior
    const sitioBarraPiel = busca('#sitio>.barra-piel') || document.createElement('div');
    sitioBarraPiel.className = 'barra-piel';
    sitioBarraPiel.setAttribute('role', 'navigation');
    sitioBarraPiel.setAttribute('aria-label', 'Tu cuenta');
    const buscador = busca('.estandarte .busca');
    function barra() {
      let html = '';
      if (cuentaId && partida) {
        const elemento = busca('#jugador .campana b');
        const texto = elemento ? +elemento.textContent || 0 : 0;
        html = `<span class="hola">¡Hola, <b>${escapa(nombreDeCuenta)}</b>!</span><i></i><a href="banco.html">Mitopuntos: <b>${miles(partida.coins)} MP</b></a><i></i><a href="ajustes.html">Mi cuenta</a><i></i><a href="diarias.html">Diarias${texto ? ` (${texto})` : ''}</a><i></i><a href="ajustes.html?accion=salir">Salir</a>`;
      } else {
        html =
          '<span class="hola">¡Hola, visitante!</span><i></i><a href="entrar.html">Entrar</a><i></i><a href="entrar.html#form-crear">Crear cuenta</a>';
      }
      sitioBarraPiel.innerHTML = `<div class="enlaces">${html}</div>`;
      if (buscador) {
        sitioBarraPiel.insertBefore(buscador, sitioBarraPiel.firstChild);
      }
    }
    barra();
    sitio.insertBefore(sitioBarraPiel, sitio.firstChild);
    // menú lateral
    const lateral = busca('#lateral') || document.createElement('aside');
    lateral.id = 'lateral';
    lateral.setAttribute('aria-label', 'Accesos y tu Mitpet');
    const BOT = [
      ['adoptar.html', 'huella', 'Adoptar'],
      ['mapa.html', 'mapa', 'Explorar'],
      ['juegos.html', 'control', 'Juegos'],
      ['tiendas.html', 'tienda', 'Tiendas'],
      ['banco.html', 'banco', 'Banco MP'],
      ['plaza.html?hoja=jugadores', 'personas', 'Comunidad'],
    ];
    function tarjeta() {
      const mitpet = mitpetActivo && mitpetActivo();
      if (!cuentaId || !mitpet) {
        return `<div class="pl-activa pl-vacia"><h3>Tu Mitpet</h3><p>${cuentaId ? 'Todavía no adoptas a nadie.</p><a class="pl-b" href="adoptar.html">Adoptar</a>' : 'Entra para ver a tu Mitpet aquí.</p><a class="pl-b" href="entrar.html">Entrar</a>'}</div>`;
      }
      const necesidades = mitpet.needs || {};
      function bar(clave, nombre, suClave) {
        const tope = Math.max(0, Math.min(100, Math.round(+necesidades[clave] || 0)));
        return `<div class="pl-nec"><span>${nombre}: ${tope}%</span><i style="--v:${tope}%;--c:${suClave}"></i></div>`;
      }
      return `<div class="pl-activa"><h3>Mitpet activo: ${escapa(mitpet.name)}</h3><a class="pl-retr" href="criatura.html?i=${partida.active}">${imagenDe('activa', 150, mitpet.name)}</a>${bar('f', 'Felicidad', '#ff5fa2')}${bar('h', 'Llenita', '#ffb020')}${bar('e', 'Energía', '#3ecf8e')}<div class="pl-acc"><a class="pl-b" href="mochila.html">Alimentar</a><a class="pl-b" href="juegos.html">Jugar</a><a class="pl-b" href="criatura.html?accion=cuidar&tipo=acariciar&i=${partida.active}">Mimar</a></div></div>`;
    }
    function nombre() {
      return TEMAS.nombre(TEMAS.puesto()) + (TEMAS.evento() ? ' · evento' : '');
    }
    function pinta() {
      lateral.innerHTML = `<nav class="pl-botones">${BOT.map(cada => {
        const cumple = MITOPIA_HOJA.direccion === cada[0] || MITOPIA_HOJA.archivo === cada[0];
        return `<a href="${cada[0]}"${cumple ? ' aria-current="page"' : ''}><i class="ic ic-${cada[1]}" aria-hidden="true"></i>${cada[2]}</a>`;
      }).join(
        '',
      )}</nav>${tarjeta()}<button type="button" class="elige-piel"><i class="ic ic-pincel" aria-hidden="true"></i>Tema: <b>${escapa(nombre())}</b></button>`;
      if (pintaLosRetratos) {
        pintaLosRetratos();
      }
      const eligePiel = busca('.elige-piel', lateral);
      if (eligePiel) {
        eligePiel.addEventListener('click', selector);
      }
    }
    const jugador = busca('#jugador', sitio);
    (jugador || busca('main', sitio)).insertAdjacentElement(jugador ? 'afterend' : 'beforebegin', lateral);
    pinta();
    // selector de temas
    function selector() {
      const teniaElFoco = document.activeElement;
      const gustos = pref();
      const act = TEMAS.suyo();
      const recuadro = document.createElement('div');
      recuadro.className = 'piel-modal';
      recuadro.setAttribute('role', 'dialog');
      recuadro.setAttribute('aria-modal', 'true');
      recuadro.setAttribute('aria-label', 'Elige el tema del portal');
      recuadro.innerHTML = `<div class="caja"><h2>Tema del portal</h2><div class="in"><p>Elige cómo se ve Mitopía en este dispositivo. Se guarda en tus ajustes.</p>${nota()}<div class="pieles">${TEMAS.LISTA.map(uno => `<button type="button" data-p="${uno[0]}"${act === uno[0] ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${uno[0] === 'clasico' ? '<span class="vista clasica"></span>' : `<img src="img/pieles/vista-${uno[0]}.webp" srcset="img/pieles/vista-${uno[0]}.webp 480w, img/pieles/vista-${uno[0]}-2x.webp 960w" sizes="240px" width="480" height="270" alt="" loading="lazy">`}<b>${uno[1]}</b><small>${uno[0] === TEMAS.PRINCIPAL ? 'El tema principal. ' : ''}${uno[2]}</small></button>`).join('')}</div><label class="op"><input type="checkbox" data-o="auto"${act === 'auto' ? ' checked' : ''}> Cambiar solo con la temporada (Navidad nevada del 1 de diciembre al 6 de enero; el resto del año, ${escapa(TEMAS.nombre(TEMAS.PRINCIPAL))})</label><label class="op"><input type="checkbox" data-o="fondo"${gustos.pielFondo === 'tema' ? ' checked' : ''}> Usar el color del tema de fondo en lugar del mapa del mundo</label><p class="centro"><button type="button" class="btn azul cerrar">Listo</button></p></div></div>`;
      document.body.appendChild(recuadro);
      function marca() {
        const suyo = TEMAS.suyo();
        todos('[data-p]', recuadro).forEach(elemento => {
          elemento.setAttribute('aria-pressed', elemento.dataset.p === suyo ? 'true' : 'false');
        });
      }
      function cierra() {
        recuadro.remove();
        const eligePiel =
          teniaElFoco && teniaElFoco.isConnected && teniaElFoco !== document.body
            ? teniaElFoco
            : busca('.elige-piel', lateral);
        if (eligePiel) {
          eligePiel.focus({
            preventScroll: true,
          });
        }
      }
      recuadro.addEventListener('click', evento => {
        const cercano = evento.target.closest('[data-p]');
        if (cercano) {
          const elige = () => {
            guarda('piel', cercano.dataset.p);
            marca();
            busca('[data-o=auto]', recuadro).checked = false;
          };
          if (TEMAS.dePiezas(cercano.dataset.p) && cercano.dataset.p !== act) {
            conEstreno(cercano.dataset.p, TEMAS.nombre(cercano.dataset.p), elige);
          } else {
            elige();
          }
        }
        if (evento.target === recuadro || evento.target.closest('.cerrar')) {
          cierra();
        }
      });
      recuadro.addEventListener('change', evento => {
        const opcion = evento.target.dataset.o;
        if (opcion === 'auto') {
          guarda('piel', evento.target.checked ? 'auto' : '');
          marca();
        }
        if (opcion === 'fondo') {
          guarda('pielFondo', evento.target.checked ? 'tema' : '');
        }
      });
      recuadro.addEventListener('keydown', evento => {
        if (evento.key === 'Escape') {
          cierra();
        }
      });
      const elemento = busca('[aria-pressed=true]', recuadro) || busca('button', recuadro);
      if (elemento) {
        elemento.focus({
          preventScroll: true,
        });
      }
    }
    const pielesDyn = busca('#pieles-dyn');
    if (pielesDyn) {
      cfg(pielesDyn);
    }
    aplica();
  } catch (error) {}
}
