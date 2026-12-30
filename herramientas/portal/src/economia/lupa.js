/* La lupa de coleccionista: un objeto en grande con un vidrio de aumento que sigue al dedo, su historia y sus detalles.
   La abre cualquier cosa con data-lupa="tipo:id"; en una página con varias, las flechas pasan de una a otra. */
import { surtido } from './surtido.js';
import { cuentaId } from '../cuenta/sesion.js';
import { pideDibujo } from '../mitpet/dibujante.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { pideGuion } from '../nucleo/guiones.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS, nombreDeRango } from '../nucleo/pagina.js';
import { ponElPapelDe } from '../mundo/trenza.js';
import { ventana } from '../nucleo/ventanas.js';
import CON_DIBUJO_PROPIO from '../datos/dibujo-propio.json' with { type: 'json' };
import { dibujoDeCerca, icono, rarezaDe, tiene } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { tesorosEjemplares, tesorosHistoria } from '../tesoros/tesoros.js';

const LLENA = 0.88; /* cuánto de la mesa ocupa el dibujo */
const AUMENTO = 2.2;
const PASO = 18; /* lo que se mueve el vidrio con cada flecha del teclado */
const SOBRE_EL_DEDO = 58; /* el vidrio va arriba del dedo para que no lo tape */
const EFECTOS_DE_COMER = ['Hambre', 'Energía', 'Felicidad', 'Limpieza'];
/* Los accesorios se nombran por dónde van; las demás clases («Reloj», «Instrumento») ya dicen qué es la pieza. */
const PARA_DONDE = {
  cabeza: 'Para la cabeza',
  cara: 'Para la cara',
  cuello: 'Para el cuello',
  espalda: 'Para la espalda',
  mano: 'Para llevar en la mano',
  pies: 'Para los pies',
};

/* Pone el botón de la lupa en las tarjetas que enseñan un objeto. Las que son un enlace entero no llevan botón adentro. */
export function ponLasLupas() {
  todos('.tarjeta').forEach(tarjeta => {
    const dibujo = busca('[data-de]', tarjeta);
    const cosa = tarjeta.dataset.t && tarjeta.dataset.id ? `${tarjeta.dataset.t}:${tarjeta.dataset.id}` : '';
    const cual = cosa || (dibujo && dibujo.dataset.de);
    if (!cual || tarjeta.matches('a, .bloq243') || busca('.silueta, [data-lupa]', tarjeta) || !laFila(cual)) return;
    tarjeta.insertAdjacentHTML(
      'beforeend',
      `<button type="button" class="ver" data-lupa="${escapa(cual)}" aria-label="Ver de cerca ${escapa(laFila(cual)[0])}">${signo('lupa')}</button>`,
    );
  });
}

export function atiendeLasLupas() {
  document.addEventListener('click', evento => {
    const boton = evento.target.closest && evento.target.closest('[data-lupa]');
    if (!boton) return;
    evento.preventDefault();
    const deOtraVentana = boton.closest('dialog[open]'); /* un <dialog> tapa todo lo demás: se cierra antes */
    if (deOtraVentana) deOtraVentana.close();
    abreLaLupa(boton.dataset.lupa, [...new Set(todos('[data-lupa]').map(cada => cada.dataset.lupa))]);
  });
}

export function abreLaLupa(cosa, vecinas) {
  if (!laFila(cosa)) return;
  const deLaPagina = (vecinas || []).filter(laFila);
  const recuadro = ventana({
    titulo: laFila(cosa)[0],
    html: '<div class="lupa-hueco"></div>',
    botones: [
      { txt: 'Para qué sirve', cls: 'azul', href: surtido.ficha(...partes(cosa)) },
      { txt: 'Cerrar', cls: 'gris' },
    ],
  });
  recuadro.classList.add('lupa');
  const hueco = busca('.lupa-hueco', recuadro);

  function pon(cual) {
    const [tipo, id] = partes(cual);
    busca('.dlg-cab', recuadro).firstChild.textContent = laFila(cual)[0];
    recuadro.setAttribute('aria-label', laFila(cual)[0]);
    busca('.dlg-pie a', recuadro).href = surtido.ficha(tipo, id);
    hueco.innerHTML = laMesa(tipo, id, deLaPagina.length > 1) + laFicha(tipo, id);
    busca('.dlg-cuerpo', recuadro).scrollTop = 0;
    const mesa = busca('.lupa-mesa', hueco);
    const lado = Math.round(mesa.clientWidth * LLENA);
    const dibujo = tipo === 'acc' ? dibujoDeCerca(id, lado) : icono(tipo, id, lado);
    todos('.lupa-pieza', mesa).forEach(pieza => {
      pieza.innerHTML = dibujo;
    });
    preparaElVidrio(mesa);
    cuentaSuHistoria(tipo, id, busca('.lupa-historia', hueco));
    if (tipo === 'acc') ponElPapelDe(id, busca('.tz-hueco', hueco));
    if (tipo === 'acc' && !CON_DIBUJO_PROPIO[id]) dibujaloEnGrande(tipo, id, mesa);
    todos('[data-hacia]', hueco).forEach(boton => {
      boton.addEventListener('click', () => {
        const hacia = +boton.dataset.hacia;
        pon(deLaPagina[(deLaPagina.indexOf(cual) + hacia + deLaPagina.length) % deLaPagina.length]);
        busca(`[data-hacia="${hacia}"]`, hueco).focus();
      });
    });
  }
  pon(cosa);
}

function partes(cosa) {
  return [cosa.slice(0, 3), cosa.slice(4)];
}

function laFila(cosa) {
  const [tipo, id] = partes(cosa);
  return ({ acc: DATOS.acc, com: DATOS.com, pin: DATOS.pin }[tipo] || {})[id];
}

function laMesa(tipo, id, conVecinas) {
  const rareza = rarezaDe(tipo, id);
  const flecha = (hacia, dice) =>
    `<button type="button" class="lupa-ir" data-hacia="${hacia}" aria-label="${dice}">${hacia < 0 ? '‹' : '›'}</button>`;
  return `<div class="lupa-vista">${conVecinas ? flecha(-1, 'Ver el anterior') : ''}<div class="lupa-mesa" data-rz="${rareza ? rareza.nivel : 0}" tabindex="0" role="img" aria-label="${escapa(laFila(`${tipo}:${id}`)[0])}, de cerca. Con las flechas del teclado mueves la lupa."><div class="lupa-pieza"></div><div class="lupa-vidrio" aria-hidden="true"><div class="lupa-lente"><div class="lupa-dentro"><div class="lupa-pieza"></div></div></div></div></div>${conVecinas ? flecha(1, 'Ver el siguiente') : ''}</div>`;
}

function laFicha(tipo, id) {
  const datos = losDetalles(tipo, id)
    .map(([nombre, valor]) => `<div><dt>${nombre}</dt><dd>${valor}</dd></div>`)
    .join('');
  return `<div class="lupa-ficha"><h3>Su historia</h3><p class="lupa-historia"></p>${tipo === 'acc' ? '<h3>En la Trenza de Mitopía</h3><div class="tz-hueco"></div>' : ''}<h3>Sus detalles</h3><dl>${datos}</dl></div>`;
}

/* [[nombre, valor ya escapado]] */
function losDetalles(tipo, id) {
  const objeto = laFila(`${tipo}:${id}`);
  const reglas = surtido.reglas;
  const venden = reglas.donde(tipo, id);
  const rareza = rarezaDe(tipo, id);
  const detalles = [];
  if (rareza) detalles.push(['Rareza', `<span class="rz ${rareza.clase}">${escapa(rareza.nombre)}</span>`]);
  detalles.push([
    'Qué es',
    escapa(
      tipo === 'acc' ? PARA_DONDE[objeto[1]] || nombreDeRango(objeto[1]) : tipo === 'com' ? 'Comida' : 'Pincel mágico',
    ),
  ]);
  if (tipo === 'acc' && objeto[4] && objeto[4].length) {
    const tierras = objeto[4].map(tierra => surtido.conArticulo(tierra)).join(' y ');
    detalles.push(['Su tierra', escapa(tierras.charAt(0).toUpperCase() + tierras.slice(1))]);
  }
  if (tipo === 'com') {
    const cambios = EFECTOS_DE_COMER.map((nombre, lugar) => [nombre, objeto[lugar + 1]])
      .filter(([, cuanto]) => cuanto)
      .map(([nombre, cuanto]) => `${nombre} ${cuanto > 0 ? '+' : '−'}${Math.abs(cuanto)}`);
    if (cambios.length) detalles.push(['Al comerlo', cambios.join(' · ')]);
  }
  if (tipo === 'pin' && (DATOS.pinc || {})[id]) {
    detalles.push(['Color', `<span class="lupa-color" style="background:${escapa(DATOS.pinc[id])}"></span>`]);
  }
  detalles.push([
    venden.length > 1 ? 'Lo venden' : 'Dónde',
    venden.length
      ? `${venden
          .slice(0, 2)
          .map(tienda => `<a href="${reglas.direccion(tienda)}">${escapa(reglas.tienda(tienda).nombre)}</a>`)
          .join(venden.length > 2 ? ', ' : ' y ')}${venden.length > 2 ? ` y ${venden.length - 2} más` : ''}`
      : 'Es un premio: no se vende',
  ]);
  if (venden.length) detalles.push(['Cuesta', `${miles(reglas.precio(tipo, id))} MP`]);
  if (cuentaId) detalles.push(['Contigo', loTienes(tipo, id)]);
  return detalles;
}

function loTienes(tipo, id) {
  if (!tiene(partida, `${tipo}:${id}`)) return 'Todavía no lo tienes';
  if (tipo !== 'acc') return `${miles((tipo === 'com' ? partida.inv : partida.brushes)[id])} en tu mochila`;
  const cuantos = tesorosEjemplares(id);
  const vivido = tesorosHistoria(id);
  return `${cuantos > 1 ? `Tienes ${cuantos}` : 'Es tuyo'}${vivido.grado ? ` · ${escapa(vivido.grado)}, vale ${vivido.masValor} % más` : ''}`;
}

function cuentaSuHistoria(tipo, id, donde) {
  pideGuion('historias.js')
    .then(() => {
      donde.textContent = window.MITOPIA_HISTORIAS.de(tipo, id, laFila(`${tipo}:${id}`)[0]);
    })
    .catch(() => {
      donde.textContent = 'Su historia no llegó. Revisa tu conexión y vuelve a abrir la lupa.';
    });
}

/* Los objetos dibujados con código no tienen ilustración grande: el dibujante los traza otra vez, sin perder nitidez. */
function dibujaloEnGrande(tipo, id, mesa) {
  pideDibujo({ tipo: 'objeto', t: tipo, k: id }).then(respuesta => {
    if (!respuesta || !mesa.isConnected) return;
    todos('.lupa-pieza', mesa).forEach(pieza => {
      pieza.innerHTML = respuesta;
      const svg = busca('svg', pieza);
      if (!svg) return;
      const caja = (svg.querySelector('g') || svg).getBBox();
      if (caja.width > 2 && caja.height > 2) {
        const margen = Math.max(caja.width, caja.height) * 0.08;
        const lados = [caja.x - margen, caja.y - margen, caja.width + margen * 2, caja.height + margen * 2];
        svg.setAttribute('viewBox', lados.join(' '));
      }
      svg.removeAttribute('width');
      svg.removeAttribute('height');
    });
  });
}

function preparaElVidrio(mesa) {
  const vidrio = busca('.lupa-vidrio', mesa);
  const dentro = busca('.lupa-dentro', vidrio);

  function lleva(x, y) {
    const ancho = mesa.clientWidth;
    const alto = mesa.clientHeight;
    const radio = vidrio.clientWidth / 2;
    const alli = [Math.max(0, Math.min(ancho, x)), Math.max(0, Math.min(alto, y))];
    vidrio.style.transform = `translate(${alli[0] - radio}px,${alli[1] - radio}px)`;
    dentro.style.width = `${ancho}px`;
    dentro.style.height = `${alto}px`;
    dentro.style.transform = `translate(${radio - alli[0] * AUMENTO}px,${radio - alli[1] * AUMENTO}px) scale(${AUMENTO})`;
    mesa.dataset.x = alli[0];
    mesa.dataset.y = alli[1];
  }
  function sigue(evento) {
    const recuadro = mesa.getBoundingClientRect();
    const subido = evento.pointerType === 'touch' ? SOBRE_EL_DEDO : 0;
    lleva(evento.clientX - recuadro.left, evento.clientY - recuadro.top - subido);
  }
  mesa.addEventListener('pointerdown', evento => {
    mesa.setPointerCapture(evento.pointerId);
    sigue(evento);
  });
  mesa.addEventListener('pointermove', sigue);
  mesa.addEventListener('keydown', evento => {
    const hacia = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[evento.key];
    if (!hacia) return;
    evento.preventDefault();
    lleva(+mesa.dataset.x + hacia[0] * PASO, +mesa.dataset.y + hacia[1] * PASO);
  });
  lleva(mesa.clientWidth * 0.66, mesa.clientHeight * 0.6);
}
