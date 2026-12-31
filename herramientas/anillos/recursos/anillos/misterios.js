// Mitopía · Los Anillos del Gran Árbol: la pestaña del gran misterio, «El undécimo asiento».
//
// Un capítulo se resuelve en tres pasos: se juntan sus huellas (una hoja dorada debajo de la ilustración de cada lugar), se
// completa la frase con las palabras que dejaron y se lee lo que pasó. Al final queda un cabo suelto: el capítulo que sigue.
import { ABRE } from './agenda.js';
import { LUGARES } from './lugares.js';
import { CAPITULOS, SAGA } from './misterios/indice.js';
import { HOJA_DORADA, cuando, dice, ic, loGanado, parrafos } from './piezas.js';
import { ponLaFrase } from './ramas.js';
import { apunta, claveDeLaPista, comoVa, conPalabras, cuantasEmbonan, diasEntre, palabrasJuntadas, pistasHalladas, resuelveElCapitulo } from './reglas.js';
import { azarDe } from './vida.js';

const LOS_CAPITULOS = CAPITULOS.map(({ id }) => id);
const EN_LETRA = ['Ninguna embona', 'Una embona', 'Dos embonan', 'Tres embonan', 'Cuatro embonan', 'Cinco embonan'];
const EN_SU_LUGAR = ['Ninguna está', 'Una está', 'Dos están', 'Tres están', 'Cuatro están', 'Cinco están'];

const trae = async (id) => (await import(`./misterios/${id}.js`)).default;

/** Lo que Vaivén contesta en el último capítulo depende de lo que se le ayudó a escribir a Don Sabio. */
const laSolucion = (capitulo, mio) => capitulo.solucion.map((texto) => (texto === '{respuesta}' ? capitulo.segun_la_respuesta[mio.respuesta || 0] : texto));

function lasHuellas(capitulo, mio, escapa) {
  return capitulo.pistas.map((pista) => {
    const { nombre, pagina } = LUGARES[pista.lugar];
    if (!mio.pistas[claveDeLaPista(capitulo, pista)]) {
      return `<li class="an-falta"><span class="an-marca">?</span><div><p>${escapa(pista.acertijo)}</p><p class="an-donde-es"><button type="button" class="an-liga" data-donde="${pista.id}">¿Dónde es?</button><a href="${escapa(pagina)}" hidden>${escapa(nombre)}</a></p></div></li>`;
    }
    const texto = conPalabras(escapa(pista.texto), (palabra) => `<mark class="an-dicho">${palabra}</mark>`);
    return `<li><span class="an-marca">${HOJA_DORADA}</span><details><summary><b>${escapa(pista.titulo)}</b> <small>${escapa(nombre)}</small></summary><p>${texto}</p></details></li>`;
  }).join('');
}

/** El rompecabezas de la frase: se toca una palabra y cae en el primer hueco; se toca un hueco y la palabra se suelta. */
function laFrase(comun, capitulo, caja, alResolver) {
  const { portal, mio } = comun, { escapa } = portal, { partes, respuestas } = capitulo.frase;
  const palabras = palabrasJuntadas(mio, capitulo), completas = pistasHalladas(mio, capitulo).length === capitulo.pistas.length, puestas = respuestas.map(() => '');
  let mensaje = completas ? 'Completa la frase con lo que averiguaste. Sobra alguna palabra.' : 'Cada huella te deja palabras. Con todas podrás completar la frase.';

  function pinta() {
    const hueco = (cual) => `<button type="button" class="an-hueco${puestas[cual] ? ' an-lleno' : ''}" data-hueco="${cual}" aria-label="${puestas[cual] ? `${escapa(puestas[cual])}. Tócalo para quitarla` : `Hueco ${cual + 1}, vacío`}">${escapa(puestas[cual]) || '&nbsp;'}</button>`;
    caja.innerHTML = `<p class="an-la-frase">${partes.map((parte, cual) => escapa(parte) + (cual < respuestas.length ? hueco(cual) : '')).join('')}</p>
      <div class="an-palabras">${palabras.map((palabra) => `<button type="button" data-palabra="${escapa(palabra)}"${puestas.includes(palabra) ? ' disabled' : ''}>${escapa(palabra)}</button>`).join('')}</div>
      <p class="an-nota" role="status">${mensaje}</p>
      ${completas ? `<p class="an-botones"><button type="button" class="btn verde-b" data-revisa${puestas.every(Boolean) ? '' : ' disabled'}>Eso fue lo que pasó</button></p>` : ''}`;
  }
  caja.addEventListener('click', (toque) => {
    const palabra = toque.target.closest('[data-palabra]'), hueco = toque.target.closest('[data-hueco]');
    if (palabra) {
      const libre = puestas.indexOf('');
      if (libre < 0) return;
      puestas[libre] = palabra.dataset.palabra;
    } else if (hueco) {
      puestas[hueco.dataset.hueco] = '';
    } else if (toque.target.closest('[data-revisa]')) {
      const buenas = cuantasEmbonan(respuestas, puestas);
      if (buenas === respuestas.length) {
        alResolver();
        return;
      }
      mensaje = `${EN_LETRA[buenas]} de ${respuestas.length}. ${escapa(capitulo.ayuda || 'Vuelve a leer las huellas: ahí está dicho.')}`;
    } else {
      return;
    }
    pinta();
  });
  pinta();
}

/** El del último capítulo: poner en orden todo lo que pasó. Se tocan en orden, y tocar una ya puesta la suelta. */
function elOrden(comun, capitulo, caja, alResolver) {
  const { escapa } = comun.portal, { pregunta, pasos } = capitulo.orden, azar = azarDe(capitulo.id);
  const hojas = pasos.map((paso) => [azar(), paso]).sort(([una], [otra]) => una - otra).map(([, paso]) => paso), puestos = [];
  let mensaje = 'Toca primero lo que pasó primero.';

  function pinta() {
    caja.innerHTML = `<p>${escapa(pregunta)}</p><ol class="an-orden">${hojas.map((paso, cual) => {
      const lugar = puestos.indexOf(paso) + 1;
      return `<li><button type="button" data-paso="${cual}" aria-pressed="${lugar > 0}"><span class="an-marca">${lugar || ''}</span>${escapa(paso)}</button></li>`;
    }).join('')}</ol><p class="an-nota" role="status">${mensaje}</p><p class="an-botones"><button type="button" class="btn verde-b" data-revisa${puestos.length === pasos.length ? '' : ' disabled'}>Así fue</button></p>`;
  }
  caja.addEventListener('click', (toque) => {
    const hoja = toque.target.closest('[data-paso]');
    if (hoja) {
      const paso = hojas[hoja.dataset.paso], lugar = puestos.indexOf(paso);
      if (lugar < 0) puestos.push(paso);
      else puestos.splice(lugar, 1);
    } else if (toque.target.closest('[data-revisa]')) {
      const buenas = cuantasEmbonan(pasos, puestos);
      if (buenas === pasos.length) {
        alResolver();
        return;
      }
      mensaje = `${EN_SU_LUGAR[buenas] || 'Casi todas están'} en su lugar. Suelta las que no y vuelve a probar.`;
    } else {
      return;
    }
    pinta();
  });
  pinta();
}

/** Lo que Don Sabio escribe en su hoja: lo elige el jugador, y se recuerda para el final. */
function laRespuesta(comun, capitulo, caja, alElegir) {
  const { portal, mio } = comun, { escapa } = portal, { pregunta, opciones } = capitulo.respuesta;
  caja.innerHTML = `${dice('don-sabio', `<p>${escapa(pregunta)}</p>`)}<div class="an-opciones">${opciones.map((opcion, cual) => `<button type="button" data-opcion="${cual}">«${escapa(opcion.dice)}»</button>`).join('')}</div>`;
  caja.querySelectorAll('[data-opcion]').forEach((boton) => boton.addEventListener('click', () => {
    mio.respuesta = Number(boton.dataset.opcion);
    apunta(portal, mio);
    alElegir();
  }));
}

function pintaElAbierto(comun, capitulo, caja) {
  const { portal, mio } = comun, { escapa } = portal, van = pistasHalladas(mio, capitulo).length;
  caja.innerHTML = `<h2>${ic('lupa')} ${escapa(capitulo.titulo)}</h2><div class="in">${dice('rulito', parrafos(capitulo.intro, escapa), 84)}
    <h3 class="an-paso-del-caso">Las huellas <small>${van} de ${capitulo.pistas.length}</small></h3><p class="an-nota">Cada acertijo es un lugar. Ve ahí: debajo de su ilustración te espera una hoja dorada.</p><ul class="an-huellas">${lasHuellas(capitulo, mio, escapa)}</ul>
    <h3 class="an-paso-del-caso">Lo que pasó</h3><div class="an-lo-que-paso"></div></div>`;
  caja.addEventListener('click', (toque) => {
    if (toque.target.closest('[data-sigue]')) comun.repinta();
    const boton = toque.target.closest('[data-donde]');
    if (!boton) return;
    boton.nextElementSibling.hidden = false;
    boton.nextElementSibling.focus();
    boton.remove();
  });

  const rompecabezas = caja.querySelector('.an-lo-que-paso');
  const resuelto = () => {
    if (!comun.puedeGuardar()) return;
    const premio = resuelveElCapitulo(portal, mio, capitulo, capitulo.id === LOS_CAPITULOS[LOS_CAPITULOS.length - 1]);
    const comida = `${portal.iconoDeComida(capitulo.comida, 28)} ${escapa(portal.nombreDeComida(capitulo.comida))}`;
    pintaElResuelto(comun, capitulo, caja, loGanado(portal, premio, ` y ${comida}`));
    caja.querySelector('.in').insertAdjacentHTML('beforeend', loQueDejaAbierto(comun));
    caja.scrollIntoView({ block: 'start' });
  };
  if (capitulo.orden) {
    if (van === capitulo.pistas.length) elOrden(comun, capitulo, rompecabezas, resuelto);
    else rompecabezas.innerHTML = '<p class="an-nota">Primero junta las huellas. Después habrá que ponerlo todo en orden.</p>';
  } else {
    laFrase(comun, capitulo, rompecabezas, () => {
      if (capitulo.respuesta) laRespuesta(comun, capitulo, rompecabezas.parentElement.appendChild(document.createElement('div')), resuelto);
      else resuelto();
      if (capitulo.respuesta) rompecabezas.innerHTML = `<p class="an-la-frase an-lista">${escapa(completa(capitulo))}</p>`;
    });
  }
}

/** La frase con sus palabras puestas. */
const completa = ({ frase: { partes, respuestas } }) => partes.map((parte, cual) => parte + (respuestas[cual] || '')).join('');

/** Un capítulo ya resuelto: lo que pasó, lo que quedó escrito y el cabo que dejó suelto. */
function pintaElResuelto(comun, capitulo, caja, premio = '') {
  const { portal, mio } = comun, { escapa } = portal;
  const loElegido = capitulo.respuesta ? `<p class="an-la-frase an-lista">«${escapa(capitulo.respuesta.opciones[mio.respuesta || 0].dice)}»</p><p>${escapa(capitulo.respuesta.opciones[mio.respuesta || 0].despues)}</p>` : '';
  const cuerpo = `${premio}${capitulo.frase ? `<p class="an-la-frase an-lista">${escapa(completa(capitulo))}</p>` : ''}${loElegido}${dice('rulito', parrafos(laSolucion(capitulo, mio), escapa), 84)}
    ${capitulo.inscripcion ? '<div class="an-escrito"></div>' : ''}<p class="an-cabo"><b>Quedó un cabo suelto.</b> ${escapa(capitulo.cabo)}</p>
    <details class="an-repaso"><summary>Volver a ver las huellas</summary><ul class="an-huellas">${lasHuellas(capitulo, mio, escapa)}</ul></details>`;
  if (caja.tagName === 'DETAILS') caja.querySelector('.in').innerHTML = cuerpo;
  else caja.innerHTML = `<h2>${ic('estrella')} ${escapa(capitulo.titulo)}</h2><div class="in">${cuerpo}</div>`;
  if (capitulo.inscripcion) ponLaFrase(comun, caja.querySelector('.an-escrito'), capitulo.id, capitulo.inscripcion);
}

/** El capítulo que sigue después de los resueltos, o undefined si ya se resolvieron todos. */
const elQueSigue = ({ mio, hoy }) => CAPITULOS.find(({ id }) => comoVa(mio, LOS_CAPITULOS, ABRE, id, hoy) !== 'resuelto');

/** Al pie del capítulo recién resuelto: la puerta al que sigue, si ya abrió, o cuándo abre. */
function loQueDejaAbierto(comun) {
  const sigue = elQueSigue(comun);
  if (sigue && comoVa(comun.mio, LOS_CAPITULOS, ABRE, sigue.id, comun.hoy) === 'abierto') {
    return '<p class="an-botones"><button type="button" class="btn verde-b" data-sigue>Seguir con el capítulo que sigue</button></p>';
  }
  return `<div class="an-nota">${loQueFalta(comun)}</div>`;
}

function loQueFalta({ mio, hoy }) {
  const sigue = elQueSigue({ mio, hoy });
  if (!sigue) return '<p><a href="copa.html?hoja=estadio">El undécimo asiento</a> ya tiene dueño. Rulito cerró el cuaderno, lo volvió a abrir y le puso páginas nuevas.</p>';
  if (comoVa(mio, LOS_CAPITULOS, ABRE, sigue.id, hoy) !== 'lejos') return '';
  const faltan = diasEntre(hoy, ABRE[sigue.id]);
  return `<p><b>${sigue.titulo}.</b> ${sigue.gancho}</p><p>Este capítulo abre ${cuando(ABRE[sigue.id], hoy)}${faltan > 1 ? ', o antes, si al árbol le sale otro anillo' : ''}.</p>`;
}

export async function pinta(comun, panel) {
  const { mio, hoy, portal } = comun, { escapa } = portal;
  const estados = Object.fromEntries(LOS_CAPITULOS.map((id) => [id, comoVa(mio, LOS_CAPITULOS, ABRE, id, hoy)]));
  const resueltos = LOS_CAPITULOS.filter((id) => estados[id] === 'resuelto'), abierto = LOS_CAPITULOS.find((id) => estados[id] === 'abierto');
  const elDeHoy = abierto ? await trae(abierto) : null;
  panel.innerHTML = `
    <div class="an-saga"><h2>${escapa(SAGA.titulo)}</h2><p>${escapa(SAGA.entrada)}</p>
      <ol class="an-avance" aria-label="Capítulos resueltos: ${resueltos.length} de ${CAPITULOS.length}">${CAPITULOS.map(({ id, titulo }, cual) => `<li class="an-${estados[id]}" title="${estados[id] === 'lejos' ? 'Todavía no abre' : escapa(titulo)}">${estados[id] === 'resuelto' ? HOJA_DORADA : cual + 1}</li>`).join('')}</ol></div>
    ${elDeHoy ? '<article class="caja an-capitulo" id="capitulo"></article>' : ''}
    ${abierto ? '' : `<div class="caja"><h2>${ic('luna')} Lo que sigue</h2><div class="in">${loQueFalta(comun)}</div></div>`}
    ${resueltos.length ? `<h2 class="an-sub">Lo que ya sabemos</h2>${resueltos.slice().reverse().map((id) => `<details class="caja an-resuelto" data-capitulo="${id}"><summary>${escapa(CAPITULOS.find((uno) => uno.id === id).titulo)}</summary><div class="in"><div data-espera></div></div></details>`).join('')}` : ''}`;
  if (elDeHoy) pintaElAbierto(comun, elDeHoy, panel.querySelector('#capitulo'));
  panel.querySelectorAll('[data-capitulo]').forEach((caja) => caja.addEventListener('toggle', async () => {
    if (!caja.open || caja.dataset.lista) return;
    caja.dataset.lista = '1';
    pintaElResuelto(comun, await trae(caja.dataset.capitulo), caja);
  }));
}
