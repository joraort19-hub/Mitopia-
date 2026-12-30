/* La cocina: mezclar dos comidas y el recetario. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { vacio } from '../mitpet/fichas.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { consulta, DATOS } from '../nucleo/pagina.js';
import { comidasDeTienda, guardaEnLaMochila, icono } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

function resultadoDe(clave, conCual) {
  const texto = [clave, conCual].sort().join('+');
  const tope = Math.max(DATOS.com[clave][5], DATOS.com[conCual][5]);
  let claves = Object.keys(DATOS.com)
    .filter(
      plato =>
        plato !== clave &&
        plato !== conCual &&
        (!DATOS.platoDe || !DATOS.platoDe[plato]) &&
        !{
          ambrosia: 1,
          nectar: 1,
          pz_omelette_oro: 1,
          pz_gelatina_oro: 1,
          pz_sopa_luna: 1,
          pz_pan_oro: 1,
        }[plato] &&
        DATOS.com[plato][5] > tope,
    )
    .sort();
  if (!claves.length) {
    claves = Object.keys(DATOS.com)
      .filter(
        plato =>
          plato !== clave &&
          plato !== conCual &&
          (!DATOS.platoDe || !DATOS.platoDe[plato]) &&
          !{
            ambrosia: 1,
            nectar: 1,
            pz_omelette_oro: 1,
            pz_gelatina_oro: 1,
            pz_sopa_luna: 1,
            pz_pan_oro: 1,
          }[plato],
      )
      .sort();
  }
  return [texto, claves[Math.floor(azarDe(`receta${texto}`)() * Math.min(claves.length, 12))]];
}

export function cocina(datos) {
  const clave = datos.get('a');
  const conCual = datos.get('b');
  if (!DATOS.com[clave] || !DATOS.com[conCual]) {
    return ['Elige dos comidas de tu mochila.', 1];
  }
  if (clave === conCual ? !(partida.inv[clave] > 1) : !(partida.inv[clave] > 0) || !(partida.inv[conCual] > 0)) {
    return ['No tienes esos dos ingredientes.', 1];
  }
  const resultado = resultadoDe(clave, conCual);
  const avance = partida.clasico;
  const recetas = (avance.recetas = avance.recetas || {});
  const si = !recetas[resultado[0]];
  partida.inv[clave]--;
  partida.inv[conCual]--;
  guardaEnLaMochila(resultado[1]);
  recetas[resultado[0]] = resultado[1];
  escribeEnElDiario('Cocinamos algo nuevo.');
  return [
    `${(si ? '¡Receta nueva! ' : '') + DATOS.com[clave][0]} + ${DATOS.com[conCual][0]} = ${DATOS.com[resultado[1]][0]}. Ya está en tu mochila${si ? ' y en tu recetario.' : '.'}`,
  ];
}

/* Una receta que todavía no está en el recetario: la descubre la poción «Página Perdida». Devuelve
   [las dos comidas, lo que sale de ellas], o null si ya las conoces todas. */
export function recetaPorDescubrir(azar) {
  const conocidas = partida.clasico.recetas || {};
  const comidas = comidasDeTienda();
  const parejas = comidas.flatMap((una, lugar) => comidas.slice(lugar + 1).map(otra => [una, otra]));
  const faltan = parejas.filter(pareja => !conocidas[[...pareja].sort().join('+')]);
  if (!faltan.length) return null;
  const [una, otra] = faltan[Math.floor(azar() * faltan.length)];
  return [[una, otra], resultadoDe(una, otra)];
}

export function apuntaLaReceta([, [clave, plato]]) {
  (partida.clasico.recetas ||= {})[clave] = plato;
}

export function pintaCocina() {
  const cocinaDyn = busca('#cocina-dyn');
  if (cocinaDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(cocinaDyn, 'cocinar');
      return;
    }
    const claves = Object.keys(partida.inv)
      .filter(clave => partida.inv[clave] > 0 && DATOS.com[clave] && (!DATOS.platoDe || !DATOS.platoDe[clave]))
      .sort((una, otra) => {
        if (DATOS.com[una][0] < DATOS.com[otra][0]) {
          return -1;
        } else {
          return 1;
        }
      });
    const recetas = partida.clasico.recetas || {};
    const conocidas = Object.keys(recetas);
    function opciones() {
      return claves
        .map(clave => `<option value="${clave}">${escapa(DATOS.com[clave][0])} (×${partida.inv[clave]})</option>`)
        .join('');
    }
    cocinaDyn.innerHTML = `${claves.length ? `<form class="fogon" action="cocina.html" method="get"><input type="hidden" name="accion" value="cocinar"><label>Primer ingrediente<br><select name="a">${opciones()}</select></label><span class="mas">+</span><label>Segundo ingrediente<br><select name="b">${opciones()}</select></label><button class="verde-b">¡A la olla!</button></form>` : vacio('pip', 1, 'No tienes comida en la mochila. Compra en el Supermercado o cosecha en el Jardín.', '<a class="btn" href="tiendas.html?hoja=mercado">Ir al Supermercado</a>')}<div class="caja"><h2>Recetario (${conocidas.length})</h2><div class="in">${
      conocidas.length
        ? `<ul class="recetario">${conocidas
            .map(texto => {
              const partes = texto.split('+');
              return `<li>${icono('com', recetas[texto], 40)}<span>${escapa((DATOS.com[partes[0]] || ['?'])[0])} + ${escapa((DATOS.com[partes[1]] || ['?'])[0])}</span><b>${escapa(DATOS.com[recetas[texto]][0])}</b></li>`;
            })
            .join('')}</ul>`
        : '<p class="nota">Cada par de ingredientes da un platillo distinto. Lo que descubras se apunta aquí.</p>'
    }</div></div>`;
  }
}

export function eligeLosIngredientes() {
  const texto = consulta.get('pa');
  const segundo = consulta.get('pb');
  const formFogon = busca('#cocina-dyn form.fogon');
  if (formFogon && texto && segundo) {
    const select = busca('select[name=a]', formFogon);
    const segundaLista = busca('select[name=b]', formFogon);
    if (select && busca(`option[value="${texto.replace(/[^\w-]/g, '')}"]`, select)) {
      select.value = texto;
    }
    if (segundaLista && busca(`option[value="${segundo.replace(/[^\w-]/g, '')}"]`, segundaLista)) {
      segundaLista.value = segundo;
    }
  }
  const cocinaDyn = busca('#cocina-dyn');
  if (cocinaDyn && cuentaId) {
    cocinaDyn.insertAdjacentHTML(
      'beforeend',
      `<p class="centro"><a class="btn" href="album.html?hoja=sabores">${signo('libro')} Libro de sabores y pista del día</a></p>`,
    );
  }
}
