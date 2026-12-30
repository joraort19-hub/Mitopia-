/* La Trenza de Mitopía: lo que hace falta en todas las páginas y la puerta de la carpeta trenza/ del sitio.

   Cada objeto, cada lugar y cada personaje estuvo en alguno de los nudos de la Trenza. Aquí se dice en cuál: debajo de la
   ilustración de un lugar, en «Hoy por aquí» de cada tierra, en la ventana de un personaje, en la lupa y en el Códice. Lo que se
   abre y se gana vive en trenza/ (fuente: herramientas/trenza/recursos/trenza/) y se descarga solo donde hace falta. */
import { elCaboEscondido } from '../../../trenza/recursos/trenza/dia.js';
import {
  CABOS,
  estaApretado,
  guardadoDe,
  HILOS,
  losRecogidos,
  yaSeOyo,
} from '../../../trenza/recursos/trenza/reglas.js';
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { surtido } from '../economia/surtido.js';
import { ponLaBarraAlDia } from '../marco/barra.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { estampa } from '../nucleo/dibujos.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { laPaginaFallo } from '../nucleo/errores.js';
import { miles } from '../nucleo/numeros.js';
import { conLugar, DATOS, lugarDeHoy, PAGINA, sinMovimiento } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { icono, pieza, tiene } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { sonido } from '../sonido/efectos.js';
import NUDOS from '../tablas/trenza.js';

const ICONO_DEL_HILO = { raiz: 'hoja', chispa: 'estrella', engrane: 'engrane' };

const laPartida = () => (cuentaId ? partida : null);
const loGuardado = () => guardadoDe(laPartida());
const elMitpet = () => (partida && partida.pets[cualMitpet()]) || null;

/* ------------------------------------------------------------ la puerta */

/* Lo único del portal que ven los módulos de trenza/. De visita, `partida()` es null: casi todo se puede leer así. */
const puerta = () => ({
  partida: laPartida,
  guarda: guardaLaPartida,
  hoy: () => claveDelDia(),
  escapa,
  numero: miles,
  quieto: sinMovimiento,
  /* Suma Mitopuntos y pone al día la cabecera. */
  paga(mitopuntos) {
    partida.coins += mitopuntos;
    ponLaBarraAlDia();
  },
  /* Suma experiencia y pone al día la cabecera: subir de nivel regala Mitopuntos. Devuelve los avisos de subir de nivel. */
  experiencia(puntos) {
    const avisos = [];
    daExperiencia(puntos, avisos);
    ponLaBarraAlDia();
    return avisos;
  },
  diario: escribeEnElDiario,
  /* Una nota de campana, si los sonidos están encendidos. */
  nota(frecuencia, dura) {
    if (sonido.ok()) sonido.nota(frecuencia, 0, dura, 'triangle', 0.08);
  },
  tiene: id => !!cuentaId && tiene(partida, `acc:${id}`),
  nombre: id => DATOS.acc[id][0],
  icono: (id, lado) => icono('acc', id, lado),
  pieza: id => pieza('acc', id),
  /* Lo que cuesta en su tienda; 0 si es un premio. */
  precio: id => (surtido.reglas.donde('acc', id).length ? surtido.reglas.precio('acc', id) : 0),
  ficha: id => surtido.ficha('acc', id),
  mitpet: () => (elMitpet() ? elMitpet().name : 'tu Mitpet'),
  /* El nombre de una tierra en una frase: enTierra('aurora', 'de') es «de Aldea Aurora». */
  enTierra: (tierra, frase = '') => conLugar(frase, tierra),
  ventana,
});

/* Una parte de la Trenza (ver trenza/entrada.js). */
const pide = (parte, dato) => import('./trenza/entrada.js').then(({ empieza }) => empieza(puerta(), parte, dato));

/* ------------------------------------------------------------ en qué nudos estuvo cada quien */

const enlace = ({ id, titulo }) => `<a href="cuaderno.html?hoja=trenza#${id}">«${escapa(titulo)}»</a>`;

/* Los tres hilos de un nudo, encendidos los que ya oíste. */
const losHilos = (mio, nudo) =>
  `<span class="tz-tres" aria-hidden="true">${HILOS.map(hilo => `<span class="${yaSeOyo(mio, nudo, hilo) ? 'tz-si' : ''}">${signo(ICONO_DEL_HILO[hilo])}</span>`).join('')}</span>`;

/* La lista de nudos de un lugar, cada uno con lo que ya oíste y lo que da curiosidad. */
function losNudos(lista) {
  const mio = loGuardado();
  const unNudo = nudo =>
    `<li><a href="cuaderno.html?hoja=trenza#${nudo.id}">${losHilos(mio, nudo)}<span><b>${escapa(nudo.titulo)}</b><small>${escapa(nudo.gancho)}</small></span></a></li>`;
  return `<ul class="tz-nudos">${lista.map(unNudo).join('')}</ul>`;
}

const nudosDelLugar = clave => NUDOS.filter(({ lugares }) => lugares.includes(clave));

/** «Estuvo en “Tres brotes” y “La noche del farol”», para la ventana de un personaje. */
export function dondeEstuvo(personaje) {
  const suyos = NUDOS.filter(({ quienes }) => quienes.includes(personaje)).map(enlace);
  const juntos = suyos.length > 1 ? `${suyos.slice(0, -1).join(', ')} y ${suyos[suyos.length - 1]}` : suyos.join('');
  return (
    juntos && `<p class="tz-estuvo">${signo('trenza')}<span>En la Trenza de Mitopía, estuvo en ${juntos}.</span></p>`
  );
}

/** El nudo flojo de una tierra, el más viejo que falta por apretar, para «Hoy por aquí». */
export function tarjetaDelNudo(mapa) {
  const mio = loGuardado();
  const flojo = NUDOS.find(nudo => nudo.tierra === mapa && !estaApretado(mio, nudo));
  return (
    flojo && {
      cual: 'nudo',
      dibujo: estampa('ic/trenza', 96),
      titulo: `Un nudo flojo: ${flojo.titulo}`,
      dice: flojo.gancho,
      botones: [{ txt: 'Oír qué pasó', cls: 'azul', href: `cuaderno.html?hoja=trenza#${flojo.id}` }],
    }
  );
}

/* ------------------------------------------------------------ los cabos sueltos de hoy */

const recogidosHoy = () => losRecogidos(loGuardado(), claveDelDia());

/** Cuántos de los cabos de hoy ya se recogieron. */
export function cabosDeHoy() {
  return Object.values(recogidosHoy()).filter(Boolean).length;
}

export const faltanCabos = () => cabosDeHoy() < CABOS.length;

/** Su renglón en las Diarias. */
export const diariaDeLaTrenza = () => [
  'cuaderno.html?hoja=trenza#hoy',
  'Cabos sueltos de la Trenza',
  'trenza',
  !faltanCabos(),
  `${cabosDeHoy()}/${CABOS.length} cabos recogidos`,
];

/* El de «¿En dónde quedó?»: lo que se dice en los lugares donde pudo quedar. */
function elCaboDeAqui(clave) {
  const cabo = elCaboEscondido(claveDelDia(), NUDOS);
  if (!cuentaId || recogidosHoy().donde || !cabo.entre.includes(clave)) return '';
  return cabo.lugar === clave
    ? '<div class="tz-suelto" aria-live="polite"><p><b>Aquí se atoró un cabo de la Trenza.</b></p><button type="button" class="chico verde-b">Recogerlo</button></div>'
    : '<p class="tz-nota">Buscaste bien, pero el cabo de hoy no quedó aquí.</p>';
}

/* ------------------------------------------------------------ lo que se cuenta con ella: logros, misiones y títulos */

export function nudosApretados() {
  return Object.keys(loGuardado().nudos).length;
}

export function memoriasOidas() {
  return loGuardado().memorias.length;
}

export function cabosRecogidos() {
  return loGuardado().cabos.n;
}

/** ¿Hay al menos tantos objetos tuyos con algo que contar? */
export function quedanMemorias(cuantas) {
  const { memorias } = loGuardado();
  return partida.owned.filter(id => !memorias.includes(id)).length >= cuantas;
}

const CON_TITULO = [
  ['Manos de trenza', mio => Object.keys(mio.nudos).length >= 9],
  ['Quien sostiene la punta', mio => NUDOS.some(nudo => nudo.ultimo && estaApretado(mio, nudo))],
  ['Memoria de Mitopía', mio => NUDOS.every(({ id }) => mio.secretos[id])],
];

export function titulosDeLaTrenza() {
  const mio = loGuardado();
  return CON_TITULO.filter(([, loGano]) => loGano(mio)).map(([titulo]) => titulo);
}

/* ------------------------------------------------------------ dónde se pone */

/** El papel de un objeto en la Trenza. */
export function ponElPapelDe(id, hueco) {
  pide('papel', { id, hueco }).catch(error => {
    console.error(error);
    hueco.innerHTML = '<p>Su lugar en la Trenza no llegó. Revisa tu conexión y vuelve a abrirlo.</p>';
  });
}

/* Los apartados que dejó el Códice (trenza/en-el-codice.js): el de un objeto o el de un lugar. */
function llenaElCodice() {
  todos('[data-trenza]').forEach(hueco => {
    const [clase, id] = hueco.dataset.trenza.split(':');
    if (clase === 'acc') ponElPapelDe(id, hueco);
    else if (nudosDelLugar(id).length)
      hueco.innerHTML = `<p>Aquí pasó algo que no se debe olvidar:</p>${losNudos(nudosDelLugar(id))}`;
    else hueco.closest('.caja').remove();
  });
}

/* Debajo de la ilustración de un lugar. */
function ponLoQuePasoAqui() {
  const clave = lugarDeHoy();
  const suyos = nudosDelLugar(clave);
  const ilustracion = todos('main .escena22').find(figura => figura.offsetParent);
  if (!suyos.length || !ilustracion || busca('.tz-aqui')) return;
  const caja = document.createElement('section');
  caja.className = 'tz-aqui';
  caja.innerHTML = `<h2>${signo('trenza')} Lo que pasó aquí</h2>${losNudos(suyos)}${elCaboDeAqui(clave)}`;
  ilustracion.after(caja);
  const suelto = busca('.tz-suelto', caja);
  if (suelto) busca('button', suelto).addEventListener('click', () => pide('cabo', suelto).catch(console.error));
}

export function trenza() {
  if (PAGINA === 'trenza') pide('pagina', busca('#trenza-dyn')).catch(laPaginaFallo);
  else if (PAGINA === 'codice') llenaElCodice();
  else ponLoQuePasoAqui();
}
