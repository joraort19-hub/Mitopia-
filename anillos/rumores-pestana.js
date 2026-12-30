// Mitopía · Los Anillos del Gran Árbol: la pestaña de los rumores.
//
// Un rumor corre por cuatro tierras y en cada una lo cuentan distinto, un día después de la anterior. Con dos versiones
// ya se puede decidir qué es cierto: lo que se repite en todas. Equivocarse no cuesta.
import { ABRE } from './agenda.js';
import { cuando, dice, laCara, loGanado } from './piezas.js';
import { aclaraElRumor, cuantasOyo, laQueSigue, PARA_ACLARAR, versionesQueCorren, yaAbrio, yaLaOyo } from './reglas.js';
import { PAQUETES } from './rumores/indice.js';
import { LUGARES } from './lugares.js';

/** «uno», «uno y otro», «uno, otro y otro más». */
const enLista = (partes) => partes.join(', ').replace(/, (?=[^,]*$)/, ' y ');

/** A dónde lleva un rumor aclarado: { pagina, texto }. */
function aDonde({ lugar, enlace }) {
  if (enlace) return { pagina: enlace[0], texto: enlace[1] };
  return { pagina: LUGARES[lugar[0]].pagina, texto: lugar[1] };
}

export async function pinta(comun, panel) {
  const { portal, mio, hoy } = comun, { escapa } = portal, ids = Object.keys(PAQUETES);
  const paquetes = await Promise.all(ids.filter((id) => yaAbrio(ABRE, id, hoy)).reverse().map(async (id) => (await import(`./rumores/${id}.js`)).default));
  const avisos = {}, premios = {};

  function versiones(paquete, rumor) {
    const corren = versionesQueCorren(ABRE, paquete.id, hoy, rumor.versiones.length), aclarado = Boolean(mio.rumores[rumor.id]);
    const lineas = rumor.versiones.filter((_, version) => yaLaOyo(mio, rumor, version))
      .map((dicho) => `<li>${laCara(dicho.retrato, 48)}<p><b>${escapa(dicho.quien)}</b>, <small>${escapa(portal.enTierra(dicho.tierra, 'en'))}</small><br>${escapa(dicho.dice)}</p></li>`);
    const porOir = rumor.versiones.filter((_, version) => version < corren && !yaLaOyo(mio, rumor, version))
      .map(({ tierra }) => `<a href="${portal.paginaDeTierra(tierra)}">${escapa(portal.enTierra(tierra, 'en'))}</a>`);
    const manana = corren < rumor.versiones.length ? ' Mañana, en otra tierra.' : '';
    if (!aclarado && (porOir.length || manana)) {
      lineas.push(`<li class="an-por-oir"><span class="an-marca">?</span><p>${porOir.length ? `${lineas.length ? 'También se cuenta' : 'Se cuenta'} ${enLista(porOir)}.` : ''}${manana}</p></li>`);
    }
    return `<ul class="an-versiones">${lineas.join('')}</ul>`;
  }
  function pie(rumor) {
    if (mio.rumores[rumor.id]) {
      const { pagina, texto } = aDonde(rumor);
      return `${premios[rumor.id] || ''}<p class="an-verdad"><b>${escapa(rumor.opciones[rumor.cierta])}.</b> ${escapa(rumor.verdad)}</p><p class="an-botones"><a class="btn" href="${escapa(pagina)}">${escapa(texto)}</a></p>`;
    }
    if (cuantasOyo(mio, rumor) < PARA_ACLARAR) return '';
    return `<p><b>¿Qué hay de cierto?</b></p><div class="an-opciones">${rumor.opciones.map((opcion, cual) => `<button type="button" data-rumor="${rumor.id}" data-opcion="${cual}">${escapa(opcion)}</button>`).join('')}</div>${avisos[rumor.id] ? `<p class="an-nota" role="status">${avisos[rumor.id]}</p>` : ''}`;
  }
  const tarjeta = (paquete, rumor) => `<article class="caja an-rumor${mio.rumores[rumor.id] ? ' an-aclarado' : ''}" id="${rumor.id}"><h2>${escapa(rumor.asunto)}</h2><div class="in">${versiones(paquete, rumor)}${pie(rumor)}</div></article>`;

  const todos = paquetes.flatMap((paquete) => paquete.rumores.map((rumor) => ({ paquete, rumor }))), sigue = laQueSigue(ids, ABRE, hoy);
  const porAclarar = todos.filter(({ rumor }) => !mio.rumores[rumor.id]), yaClaros = todos.filter(({ rumor }) => mio.rumores[rumor.id]);
  panel.innerHTML = `
    ${dice('rulito', '<p>Un rumor es una verdad que se puso ropa ajena. En cada tierra se la cambian. Oye dos versiones o más, fíjate en lo que se repite y sabrás qué hay debajo.</p><p>Se oyen debajo de cada mapa: busca la tarjeta que pregunta «¿Ya supiste?».</p>', 84)}
    <div class="an-rumores">${porAclarar.map(({ paquete, rumor }) => tarjeta(paquete, rumor)).join('')}</div>
    ${porAclarar.length ? '' : '<p class="centro">Ya aclaraste todo lo que se decía por ahí.</p>'}
    ${sigue ? `<p class="centro an-nota">Los siguientes rumores empiezan a correr ${cuando(sigue.fecha, hoy)}, o antes, si al árbol le sale otro anillo.</p>` : ''}
    ${yaClaros.length ? `<h2 class="an-sub">Ya aclarados</h2><div class="an-rumores">${yaClaros.map(({ paquete, rumor }) => tarjeta(paquete, rumor)).join('')}</div>` : ''}`;

  panel.querySelector('.an-rumores').addEventListener('click', (toque) => {
    const boton = toque.target.closest('[data-rumor]');
    if (!boton || !comun.puedeGuardar()) return;
    const { paquete, rumor } = todos.find((uno) => uno.rumor.id === boton.dataset.rumor);
    if (Number(boton.dataset.opcion) === rumor.cierta) premios[rumor.id] = loGanado(portal, aclaraElRumor(portal, mio, rumor));
    else avisos[rumor.id] = `«${escapa(rumor.opciones[boton.dataset.opcion])}» no sale en todas. Busca lo que nadie cambia.`;
    document.getElementById(rumor.id).outerHTML = tarjeta(paquete, rumor);
  });
}
