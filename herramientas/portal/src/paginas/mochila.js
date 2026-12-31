/* La mochila, con su cuadrícula y sus filtros. */
import { cuentaId } from '../cuenta/sesion.js';
import { cualMitpet, eligeMitpet } from '../mitpet/fichas.js';
import { gustosDelMitpet } from '../mitpet/vinculo.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { DATOS, nombreDeRango } from '../nucleo/pagina.js';
import { vacioDibujado } from '../nucleo/vacios.js';
import { icono, pieza } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { frascosEnLaMochila } from '../pociones/en-el-mundo.js';

function filaDeComida(cual, id, cuantas) {
  const comida = DATOS.com[id];
  if (!comida) {
    return '';
  }
  const texto = [
    ['h', 'Hambre'],
    ['e', 'Energía'],
    ['f', 'Felicidad'],
    ['l', 'Limpieza'],
  ]
    .map((cada, indice) => {
      if (comida[indice + 1]) {
        return `+${comida[indice + 1]} ${cada[1]}`;
      } else {
        return '';
      }
    })
    .filter(Boolean)
    .join(', ');
  return `<tr><td class="c">${icono('com', id, 44)}</td><td><b>${escapa(comida[0])}</b><br><small>${texto}</small></td><td class="n">× ${cuantas}</td><td class="c">${cual != null ? `<a class="btn chico verde-b" href="mochila.html?accion=comer&i=${cual}&comida=${encodeURIComponent(id)}">Dar</a>` : ''}</td></tr>`;
}

export function pintaMochila() {
  const mochilaDyn = busca('#mochila-dyn');
  if (mochilaDyn) {
    const mitpet = partida.pets.length ? cualMitpet() : null;
    let html = '';
    const claves = Object.keys(partida.inv)
      .filter(clave => DATOS.com[clave] && partida.inv[clave] > 0)
      .sort((una, otra) => DATOS.com[una][0].localeCompare(DATOS.com[otra][0], 'es'));
    function mitpets(clave) {
      const comida = DATOS.com[clave];
      return [
        ['h', 'hambre'],
        ['e', 'energía'],
        ['f', 'felicidad'],
        ['l', 'limpieza'],
      ]
        .map((cada, indice) => {
          if (comida[indice + 1]) {
            return `+${comida[indice + 1]} ${cada[1]}`;
          } else {
            return '';
          }
        })
        .filter(Boolean)
        .join(', ');
    }
    const tope = mitpet != null ? Math.max(0, 100 - Math.round(partida.pets[mitpet].needs.h)) : 0;
    const clave = claves.length
      ? claves.slice().sort((una, otra) => Math.abs(DATOS.com[una][1] - tope) - Math.abs(DATOS.com[otra][1] - tope))[0]
      : null;
    const platillos = claves.filter(clave => clave.indexOf('pz_') === 0);
    const comidas = claves.filter(clave => clave.indexOf('pz_') !== 0);
    function opcion(texto) {
      return `<option value="${escapa(texto)}"${texto === clave ? ' selected' : ''}>${escapa(DATOS.com[texto][0])} (×${partida.inv[texto]})${texto === clave && mitpet != null ? ' ★' : ''} · ${escapa(mitpets(texto))}</option>`;
    }
    html += `<div class="caja"><h2>Tu comida</h2><div class="in">${mitpet != null ? `${eligeMitpet('mochila.html', mitpet)}<p class="centro">${escapa(partida.pets[mitpet].name)} tiene ${Math.round(partida.pets[mitpet].needs.h)} de hambre (100 = no le cabe ni un bocado más).</p>` : ''}`;
    if (claves.length) {
      const suma = claves.reduce((suma, clave) => suma + (partida.inv[clave] | 0), 0);
      html += `<form class="comedor" action="mochila.html" method="get"><input type="hidden" name="accion" value="comer"><input type="hidden" name="i" value="${mitpet ?? ''}"><div class="comedor-vista" aria-hidden="true"><span class="comedor-ico">${icono('com', clave, 72)}</span><div><b class="comedor-nom">${escapa(DATOS.com[clave][0])}</b><small class="comedor-ef">${escapa(mitpets(clave))}</small><span class="etiq comedor-n">Tienes ${partida.inv[clave]}</span></div></div><label for="sel-comida" class="comedor-et">Elige qué comida le das <small>(${claves.length}${claves.length === 1 ? ' tipo, ' : ' tipos, '}${suma} en total)</small></label><select id="sel-comida" name="comida" required>${comidas.length && platillos.length ? `<optgroup label="Comida">${comidas.map(opcion).join('')}</optgroup><optgroup label="Pedazos de platillos gigantes">${platillos.map(opcion).join('')}</optgroup>` : claves.map(opcion).join('')}</select>${mitpet != null ? `<p class="nota comedor-sug">★ = la que mejor llena la pancita de ${escapa(partida.pets[mitpet].name)} sin desperdiciar.</p>` : ''}<button class="verde-b"${mitpet != null ? '' : ' disabled'}>${signo('comida')}${mitpet != null ? ` Darle de comer a ${escapa(partida.pets[mitpet].name)}` : ' Adopta un Mitpet para darle de comer'}</button></form><details class="comedor-todo"><summary>Ver toda mi comida en tabla</summary><table class="tabla"><tr><th></th><th>Comida</th><th>Tienes</th><th></th></tr>${claves.map(clave => filaDeComida(mitpet, clave, partida.inv[clave])).join('')}</table></details>`;
    } else {
      html += vacioDibujado(
        'mochila',
        'No tienes comida. Visita el <a href="tiendas.html?hoja=mercado">Supermercado</a> o la <a href="tiendas.html?hoja=pastel">Panadería</a>.',
      );
    }
    html += '</div></div>';
    html += `<div class="caja"><h2>Tu Botiquín</h2><div class="in">${frascosEnLaMochila()}</div></div>`;
    const pinceles = Object.keys(partida.brushes).filter(clave => DATOS.pin[clave] && partida.brushes[clave] > 0);
    html += `<div class="caja"><h2>Pinceles mágicos</h2><div class="in">${pinceles.length ? `<div class="tarjetas">${pinceles.map(clave => `<a class="tarjeta de-objeto" href="fuente.html">${pieza('pin', clave)}<b>${escapa(DATOS.pin[clave][0])}</b><small>× ${partida.brushes[clave]}</small></a>`).join('')}</div>` : '<p>No tienes pinceles. Mira la <a href="tiendas.html?hoja=pinceles">tienda del Centro de Arte</a>.</p>'}</div></div>`;
    html += `<div class="caja"><h2>Accesorios (${partida.owned.length})</h2><div class="in"><p class="nota">Son piezas de colección: van en la maleta de las expediciones, pelean en el Duelo de tesoros, despiertan en su rincón de Mitopía y se le prestan al caldero de Doña Ruda. También puedes venderlas en tu tienda o cambiarlas en un trueque. <a href="tesoros.html">Ver tus tesoros</a></p><div class="tarjetas">${partida.owned
      .map(accesorio => {
        const suAccesorio = (DATOS.acc || {})[accesorio];
        if (suAccesorio) {
          return `<div class="tarjeta de-objeto">${pieza('acc', accesorio)}<b>${escapa(suAccesorio[0])}</b><small>${escapa(nombreDeRango(suAccesorio[1]))}</small></div>`;
        } else {
          return '';
        }
      })
      .join(
        '',
      )}</div><p class="fila"><a class="btn" href="tienda.html?hoja=almacen">Almacén rápido</a><a class="btn azul" href="banco.html?hoja=caja-fuerte">Caja fuerte</a><a class="btn rosa" href="donaciones.html">Donar</a></p></div></div>`;
    mochilaDyn.innerHTML = html;
    const selComida = busca('#sel-comida');
    if (selComida) {
      selComida.addEventListener('change', () => {
        const valor = selComida.value;
        const comida = DATOS.com[valor];
        if (!comida) {
          return;
        }
        busca('.comedor-ico').innerHTML = icono('com', valor, 72);
        busca('.comedor-nom').textContent = comida[0];
        busca('.comedor-ef').textContent = mitpets(valor);
        busca('.comedor-n').textContent = `Tienes ${partida.inv[valor]}`;
      });
    }
  }
}

/* ---------- mochila en cuadrícula ---------- */
export function pintaLaMochilaConFiltros() {
  const mochilaDyn = busca('#mochila-dyn');
  const sel = mochilaDyn && busca('select[name=comida]', mochilaDyn);
  if (!mochilaDyn || !sel || !cuentaId) {
    return;
  }
  const ids = Object.keys(partida.inv)
    .filter(clave => DATOS.com[clave] && partida.inv[clave] > 0)
    .sort((una, otra) => DATOS.com[una][0].localeCompare(DATOS.com[otra][0], 'es'));
  if (!ids.length) {
    return;
  }
  const mitpet = partida.pets.length ? cualMitpet() : -1;
  let fav = null;
  try {
    fav = gustosDelMitpet(mitpet);
    fav =
      fav && partida.pets[mitpet] && ((partida.pets[mitpet].vinN | 0) >= 1 || partida.pets[mitpet].favVista)
        ? fav.com
        : null;
  } catch (error) {}
  const grid = `<div class="caja mochila238"><h2><i class="ic ic-mochila" aria-hidden="true"></i> Tu mochila</h2><div class="in"><div class="fila m238-filtros" role="group" aria-label="Filtrar"><button type="button" class="chico azul" data-f="">Todo (${ids.length})</button><button type="button" class="chico gris" data-f="com">Comida</button><button type="button" class="chico gris" data-f="pz">Pedazos</button>${fav && partida.inv[fav] > 0 ? '<button type="button" class="chico gris" data-f="fav">★ Su favorita</button>' : ''}<input type="search" class="m238-busca" placeholder="Buscar…" aria-label="Buscar en la mochila"></div><div class="m238-grid">${ids
    .map(clave => {
      const texto = clave.indexOf('pz_') === 0 ? 'pz' : 'com';
      return `<button type="button" class="m238-it" data-id="${escapa(clave)}" data-k="${texto}${clave === fav ? ' fav' : ''}" data-n="${escapa(DATOS.com[clave][0].toLowerCase())}" aria-label="${escapa(DATOS.com[clave][0])}">${icono('com', clave, 56)}<b class="m238-n">×${partida.inv[clave]}</b><small>${escapa(DATOS.com[clave][0])}</small>${clave === fav ? '<i class="m238-fav" aria-label="Su favorita">★</i>' : ''}</button>`;
    })
    .join('')}</div><p class="m238-accion" hidden></p></div></div>`;
  const caja = sel.closest('.caja');
  if (caja) {
    caja.insertAdjacentHTML('afterend', grid);
  } else {
    mochilaDyn.insertAdjacentHTML('afterbegin', grid);
  }
  const mochila = busca('.mochila238', mochilaDyn);
  const acc = busca('.m238-accion', mochila);
  let html = '';
  let trozo = '';
  function filtra() {
    todos('.m238-it', mochila).forEach(elemento => {
      const atributo = elemento.getAttribute('data-k');
      elemento.hidden =
        (!!html && !!(html === 'fav' ? atributo.indexOf('fav') < 0 : atributo.indexOf(html) !== 0)) ||
        (!!trozo && !!(elemento.getAttribute('data-n').indexOf(trozo) < 0));
    });
  }
  todos('.m238-filtros button', mochila).forEach(elemento => {
    elemento.addEventListener('click', () => {
      html = elemento.getAttribute('data-f');
      todos('.m238-filtros button', mochila).forEach(cadaUno => {
        cadaUno.classList.toggle('azul', cadaUno === elemento);
        cadaUno.classList.toggle('gris', cadaUno !== elemento);
      });
      filtra();
    });
  });
  busca('.m238-busca', mochila).addEventListener('input', function () {
    trozo = this.value.trim().toLowerCase();
    filtra();
  });
  todos('.m238-it', mochila).forEach(elemento => {
    elemento.addEventListener('click', () => {
      const id = elemento.getAttribute('data-id');
      todos('.m238-it', mochila).forEach(cadaUno => {
        cadaUno.classList.toggle('elegido', cadaUno === elemento);
      });
      sel.value = id;
      acc.hidden = false;
      acc.innerHTML =
        mitpet >= 0
          ? `<a class="btn verde-b" href="mochila.html?accion=comer&i=${mitpet}&comida=${encodeURIComponent(id)}">Darle ${escapa(DATOS.com[id][0])} a ${escapa(partida.pets[mitpet].name)}</a>`
          : '<a class="btn" href="adoptar.html">Adopta un Mitpet para darle de comer</a>';
    });
  });
}
