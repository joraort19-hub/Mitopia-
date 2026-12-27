/* La Enciclopedia de Mitpets: filtros, fichas y las especies que ya viste. */
import { cuentaId } from '../cuenta/sesion.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { cuerpo, DATOS, PAGINA } from '../nucleo/pagina.js';
import { constelacion } from '../paginas/cielo.js';
import { guardaEnUnRato, partida } from '../partida/partida.js';

export function lomosDeEspecies() {
  if (PAGINA === 'especies' && !busca('.lomos')) {
    const elemento = busca('#contenido .mitpets245, #contenido table, #contenido .tabla');
    if (elemento) {
      const lista = [
        'rosa',
        'cielo',
        'menta',
        'mandarina',
        'uva',
        'turquesa',
        'coral',
        'lavanda',
        'sol',
        'lima',
        'anil',
      ];
      elemento.insertAdjacentHTML(
        'beforebegin',
        `<nav class="lomos" aria-label="Especies">${Object.keys(DATOS.esp)
          .map(
            (clave, indice) =>
              `<a href="#${clave}" style="--c:var(--p-${lista[indice % lista.length]});--h:${92 + ((indice * 29) % 34)}px"><span>${escapa(DATOS.esp[clave][0])}</span></a>`,
          )
          .join('')}</nav>`,
      );
      const imprime = busca('#imprime');
      if (imprime) {
        imprime.addEventListener('click', () => {
          print();
        });
      }
    }
  }
}

export function especiesConocidas() {
  const avance = partida.clasico;
  const conocidas = (avance.conoce = avance.conoce || {});
  partida.pets.forEach(mitpet => {
    conocidas[mitpet.species || mitpet.sp] = 1;
  });
  return conocidas;
}

export function anotaLaEspecieVista() {
  if (cuentaId) {
    function pinta() {
      const parte = location.hash.slice(1);
      if (DATOS.esp[parte]) {
        const conocidas = especiesConocidas();
        if (!conocidas[parte]) {
          conocidas[parte] = 1;
          guardaEnUnRato();
        }
      }
    }
    pinta();
    addEventListener('hashchange', pinta);
  }
}

/* ---------- Enciclopedia de Mitpets ---------- */
export function enciclopedia() {
  const raiz = busca('.mitpets245');
  if (!raiz) {
    return;
  }
  const cards = [].slice.call(todos('.mp245', raiz));
  const bus = busca('.mp245-busca', raiz);
  const cnt = busca('.mp245-cuenta', raiz);
  let fil = '';
  let html = '';
  raiz.classList.toggle('con-cuenta', !!cuentaId);
  const conoce = cuentaId ? especiesConocidas() : {};
  cards.forEach(elemento => {
    if (conoce[elemento.id]) {
      elemento.classList.add('conocida');
    }
  });
  const tot = cards.length;
  const con = cards.filter(cada => conoce[cada.id]).length;
  const mp245Conoces = busca('.mp245-conoces', raiz);
  if (mp245Conoces) {
    mp245Conoces.innerHTML = cuentaId
      ? `Conoces <b>${con}</b> de ${tot} Mitpets`
      : 'Entra para llevar la cuenta de los Mitpets que conoces';
  }
  function norm(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }
  function aplica() {
    let cuenta = 0;
    cards.forEach(elemento => {
      const pasa =
        (!fil || elemento.dataset.tipo === fil) && (!html || norm(elemento.dataset.busca).indexOf(html) >= 0);
      elemento.hidden = !pasa;
      if (pasa) {
        cuenta++;
      }
    });
    if (cnt) {
      cnt.textContent = cuenta === tot ? `${tot} Mitpets` : `${cuenta} de ${tot}`;
    }
  }
  todos('.mp245-filtros button', raiz).forEach(elemento => {
    elemento.addEventListener('click', () => {
      fil = elemento.dataset.f || '';
      todos('.mp245-filtros button', raiz).forEach(cadaUno => {
        cadaUno.setAttribute('aria-pressed', cadaUno === elemento ? 'true' : 'false');
      });
      aplica();
    });
  });
  if (bus) {
    bus.addEventListener('input', () => {
      html = norm(bus.value.trim());
      aplica();
    });
  }
  function vis() {
    return cards.filter(elemento => !elemento.hidden);
  }
  let dlg = null;
  let actual = null;
  function abre(id, sinHash) {
    const elemento = document.getElementById(id);
    if (!elemento || !DATOS.esp[id]) {
      return;
    }
    actual = id;
    const marcas = elemento.dataset;
    const especie = DATOS.esp[id];
    const pin = (marcas.pint || '').split(',').filter(parte => parte && DATOS.pin[parte]);
    const si = !!conoce[id];
    if (cuentaId && !conoce[id]) {
      conoce[id] = 1;
      especiesConocidas()[id] = 1;
      guardaEnUnRato();
      elemento.classList.add('conocida');
    }
    const html = `<div class="mpv-arte"><span class="mpv-luz" aria-hidden="true"></span><img src="img/especies/${id}.webp" alt="Ilustración de ${escapa(especie[0])}" width="${marcas.w || 512}" height="${marcas.h || 512}" decoding="async"></div><div class="mpv-datos"><p class="mpv-tipo"><span class="etiq azul">${escapa(especie[1])}</span> <span class="etiq">Su día: ${escapa(marcas.diaTxt || '')}</span></p><p class="mpv-base">${escapa(especie[2] || '')}</p><p class="mpv-desc">${escapa(marcas.desc || '')}</p>${marcas.nota ? `<p class="mpv-nota">${escapa(marcas.nota)}</p>` : ''}<div class="mpv-col" aria-label="Colores"><span>Sus colores</span>${especie
      .slice(3, 7)
      .map(texto => `<i style="background:${escapa(texto)}" title="${escapa(texto)}"></i>`)
      .join(
        '',
      )}</div>${typeof constelacion === 'function' ? `<div class="mpv-const"><span>Su constelación${si || cuentaId ? '' : ' (entra para encenderla)'}</span>${constelacion(id, !!conoce[id])}</div>` : ''}${pin.length ? `<div class="mpv-pint"><span>Con pinceles de JROV</span><div>${pin.map(clave => `<figure><img src="img/especies/pintados/${id}-${clave}.webp" alt="${escapa(especie[0])} con ${escapa(DATOS.pin[clave][0])}" loading="lazy" width="96" height="96"><figcaption>${escapa(DATOS.pin[clave][0])}</figcaption></figure>`).join('')}</div></div>` : ''}<p class="mpv-bots"><a class="btn verde-b" href="adoptar.html?especie=${id}#adoptar-form"><i class="ic ic-huella" aria-hidden="true"></i> Adoptar ${escapa(especie[0])}</a></p></div>`;
    if (!dlg) {
      dlg = document.createElement('div');
      dlg.className = 'mpv245';
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.innerHTML = `<div class="mpv-caja"><div class="mpv-cab"><button type="button" class="mpv-ant" aria-label="Anterior">‹</button><h2></h2><button type="button" class="mpv-sig" aria-label="Siguiente">›</button><button type="button" class="mpv-x" aria-label="Cerrar">${signo('cerrar')}</button></div><div class="mpv-cuerpo"></div></div>`;
      cuerpo.appendChild(dlg);
      dlg.addEventListener('click', evento => {
        if (evento.target === dlg) {
          cierra();
        }
      });
      busca('.mpv-x', dlg).addEventListener('click', cierra);
      busca('.mpv-ant', dlg).addEventListener('click', () => {
        paso(-1);
      });
      busca('.mpv-sig', dlg).addEventListener('click', () => {
        paso(1);
      });
      document.addEventListener('keydown', evento => {
        if (!dlg || dlg.hidden) {
          return;
        }
        if (evento.key === 'Escape') {
          cierra();
        } else if (evento.key === 'ArrowRight') {
          paso(1);
        } else if (evento.key === 'ArrowLeft') {
          paso(-1);
        }
      });
    }
    dlg.hidden = false;
    cuerpo.classList.add('mpv-abierto');
    dlg.setAttribute('aria-label', especie[0]);
    busca('h2', dlg).textContent = especie[0];
    const mpvCuerpo = busca('.mpv-cuerpo', dlg);
    mpvCuerpo.innerHTML = html;
    mpvCuerpo.scrollTop = 0;
    if (!sinHash) {
      try {
        history.replaceState(null, '', `#${id}`);
      } catch (error) {}
    }
    busca('.mpv-x', dlg).focus({
      preventScroll: true,
    });
  }
  function cierra() {
    if (!dlg) {
      return;
    }
    dlg.hidden = true;
    cuerpo.classList.remove('mpv-abierto');
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch (error) {}
    const elemento = actual && document.getElementById(actual);
    if (elemento) {
      elemento.focus({
        preventScroll: true,
      });
    }
  }
  function paso(otra) {
    const lista = vis();
    if (!lista.length) {
      return;
    }
    const lugar = lista.map(uno => uno.id).indexOf(actual);
    const uno = lista[(lugar + otra + lista.length) % lista.length];
    if (uno) {
      abre(uno.id);
    }
  }
  cards.forEach(cada => {
    cada.addEventListener('click', evento => {
      evento.preventDefault();
      abre(cada.id);
    });
  });
  todos('.lomos a').forEach(elemento => {
    elemento.addEventListener('click', evento => {
      const id = (elemento.getAttribute('href') || '').slice(1);
      if (DATOS.esp[id]) {
        evento.preventDefault();
        abre(id);
      }
    });
  });
  const parte = location.hash.slice(1);
  if (parte && DATOS.esp[parte]) {
    abre(parte, true);
  }
  addEventListener('hashchange', () => {
    const parte = location.hash.slice(1);
    if (DATOS.esp[parte]) {
      abre(parte, true);
    }
  });
  aplica();
}
