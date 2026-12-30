// Mitopía · La Trenza: las memorias de tus objetos.
//
// Los objetos que tienes y todavía no han contado lo suyo, de uno en uno. Abajo, los nudos de los que ya sabes algo por ellos.
import { NUDOS } from './indice.js';
import { conArticulo, elIcono, ic, loGanado } from './piezas.js';
import { HILOS, dondeEsta, oyeLaMemoria, porContar } from './reglas.js';

export function pinta(comun, zona) {
  const { portal } = comun, { escapa, numero } = portal, deCual = dondeEsta(NUDOS), nudosCon = (lista) => NUDOS.filter((nudo) => lista.some((id) => deCual.get(id)?.nudo === nudo));

  if (!portal.partida()) {
    zona.innerHTML = '<section class="caja"><h2>Tus memorias</h2><div class="in centro"><p>Cada objeto de Mitopía estuvo en alguna de estas historias, y cuando es tuyo te cuenta qué hacía ahí.</p><p><a class="btn verde-b" href="entrar.html#form-crear">Crear mi cuenta</a></p></div></section>';
    return;
  }

  /** El siguiente que tiene algo que contar. `recien`: el que se acaba de oír, con lo que dio. */
  async function pintalo(recien = null) {
    const { mio } = comun, faltan = porContar(portal, mio, NUDOS), oidas = mio.memorias.filter((id) => deCual.has(id));
    const id = recien ? recien.id : faltan[0];
    let carta;
    if (!id) {
      carta = `<div class="tz-carta tz-vacia">${ic('mochila')}<div><h3>${oidas.length ? 'Ya te contaron todo' : 'Tu mochila todavía no tiene objetos'}</h3><p>${oidas.length ? 'Todos tus objetos dijeron lo que recuerdan. Cuando consigas otro, aquí te va a esperar.' : 'En cuanto tengas uno, vuelve: se acuerda de algo.'}</p><p><a class="btn azul" href="tiendas.html">Ver las tiendas</a></p></div></div>`;
    } else {
      const { nudo, hilo } = deCual.get(id), historia = recien && (await import(`./nudos/${nudo.id}.js`)).default;
      carta = `<div class="tz-carta tz-de-${hilo}${recien ? ' tz-recien' : ''}"><div class="tz-pieza">${portal.pieza(id)}</div><div><h3>${escapa(portal.nombre(id))}</h3><p class="tz-de-que-hilo">${elIcono(hilo)} Es ${conArticulo(hilo, true)}</p>
        ${recien ? `<p class="tz-memoria" tabindex="-1">${escapa(historia.papeles[id])}</p>${loGanado(portal, recien)}<p>Fue en <a href="#${nudo.id}">«${escapa(nudo.titulo)}»</a>.</p>` : '<p>Tiene algo que contarte.</p>'}
        <p class="tz-botones">${recien ? (faltan.length ? `<button type="button" class="btn verde-b" data-otro>Que hable otro</button>` : '') : `<button type="button" class="btn verde-b" data-oye>Oír lo que recuerda</button>`}</p></div></div>`;
    }
    const cuentan = nudosCon(oidas);
    zona.innerHTML = `<section class="caja"><h2>Tus objetos se acuerdan</h2><div class="in"><p>${faltan.length ? `<b>${numero(faltan.length)}</b> ${faltan.length === 1 ? 'objeto tuyo quiere contarte algo' : 'objetos tuyos quieren contarte algo'}.` : 'Nadie está esperando turno.'} Llevas <b>${numero(oidas.length)}</b> de ${numero(deCual.size)} memorias.</p>${carta}</div></section>
      ${cuentan.length ? `<section class="caja"><h2>Lo que ya te contaron</h2><div class="in"><ul class="tz-por-nudo">${cuentan.map((nudo) => {
        const todos = HILOS.flatMap((hilo) => nudo.objetos[hilo]), suyas = todos.filter((uno) => oidas.includes(uno));
        return `<li><a href="#${nudo.id}"><b>${escapa(nudo.titulo)}</b><span class="tz-iconitos">${suyas.slice(0, 6).map((uno) => portal.icono(uno, 30)).join('')}</span><small>${suyas.length} de ${todos.length} memorias</small></a></li>`;
      }).join('')}</ul></div></section>` : ''}`;
    const oye = zona.querySelector('[data-oye]'), otro = zona.querySelector('[data-otro]');
    if (oye) {
      oye.addEventListener('click', async () => {
        const hecho = oyeLaMemoria(portal, comun.mio, id);
        portal.nota(440, 0.4);
        await pintalo({ id, ...hecho });
        zona.querySelector('.tz-memoria').focus({ preventScroll: true });
        comun.alCambiar();
      });
    }
    if (otro) otro.addEventListener('click', () => pintalo());
  }

  return pintalo();
}
