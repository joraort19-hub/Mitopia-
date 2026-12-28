// Mitopía · Los Anillos del Gran Árbol: la pestaña «Hoy»: qué se abrió, qué está pasando y qué viene.
import { ABRE, NUEVO } from './agenda.js';
import { alPasarAlgo, elSuceso } from './franja.js';
import { LEYENDAS } from './leyendas.js';
import { CAPITULOS } from './misterios/indice.js';
import { conMayuscula, cuando, dice, ic } from './piezas.js';
import { comoVa, diasEntre, elAbierto, enMitopia, laQueSigue, yaAbrio } from './reglas.js';
import { PAQUETES } from './rumores/indice.js';
import SUCESOS from './sucesos.js';
import { loUltimo } from './vida.js';

const DIAS_DE_NUEVO = 3, SUCESOS_A_LA_VISTA = 7;
const LOS_CAPITULOS = CAPITULOS.map(({ id }) => id);

/** Lo que ya abrió, lo más nuevo primero: { id, titulo, que, aDonde, fecha, hecho, icono }. Los rumores cuentan como uno. */
function loAbierto({ mio, hoy }) {
  const capitulos = CAPITULOS.filter(({ id }) => ['abierto', 'resuelto'].includes(comoVa(mio, LOS_CAPITULOS, ABRE, id, hoy)))
    .map(({ id, titulo, gancho }) => ({ id, titulo, que: gancho, aDonde: '#misterios', icono: 'lupa', hecho: Boolean(mio.resueltos[id]) }));
  const leyendas = LEYENDAS.filter(({ id, oculta }) => !oculta && yaAbrio(ABRE, id, hoy))
    .map(({ id, titulo, narra }) => ({ id, titulo, que: `Una leyenda de los Oyentes. La cuenta ${narra}.`, aDonde: '#leyendas', icono: 'libro', hecho: Boolean(mio.leidas[id]) }));
  const paquetes = Object.keys(PAQUETES).filter((id) => yaAbrio(ABRE, id, hoy)), porAclarar = paquetes.flatMap((id) => PAQUETES[id]).filter((rumor) => !mio.rumores[rumor]).length;
  const losRumores = {
    id: paquetes[paquetes.length - 1], titulo: porAclarar ? `${porAclarar === 1 ? 'Un rumor' : `${porAclarar} rumores`} por aclarar` : 'Los rumores que corrían',
    que: 'En cada tierra los cuentan distinto. Júntalos y averigua qué es cierto.', aDonde: '#rumores', icono: 'personas', hecho: !porAclarar,
  };
  return [...capitulos, ...leyendas, losRumores]
    .map((pieza) => ({ ...pieza, fecha: ABRE[pieza.id] }))
    .sort((una, otra) => otra.fecha.localeCompare(una.fecha));
}

/** Lo que dice Rulito, según cómo va la investigación. */
function loQueDiceRulito({ mio, hoy }) {
  const abierto = elAbierto(mio, LOS_CAPITULOS, ABRE, hoy), resueltos = LOS_CAPITULOS.filter((id) => mio.resueltos[id]).length;
  if (abierto) {
    const { titulo, gancho } = CAPITULOS.find(({ id }) => id === abierto);
    return `<p>${gancho}</p><p>${resueltos ? 'Ya abrió el capítulo que sigue' : 'Así empieza el misterio más viejo de Mitopía'}: <a href="#misterios">${titulo}</a>.</p>`;
  }
  if (resueltos === LOS_CAPITULOS.length) return '<p>Resolvimos el misterio más viejo de Mitopía. Y mira: el árbol sigue hablando.</p>';
  const sigue = laQueSigue(LOS_CAPITULOS, ABRE, hoy);
  return `<p>Vamos al corriente, y eso me pone nervioso: algo está a punto de pasar.</p>${sigue ? `<p>El capítulo que sigue llega ${cuando(sigue.fecha, hoy)}, o antes, si al árbol le sale otro anillo.</p>` : ''}`;
}

export function pinta(comun, panel) {
  const { portal, hoy } = comun, { escapa } = portal;
  const abierto = loAbierto(comun), porAveriguar = abierto.filter(({ hecho }) => !hecho), yaSabido = abierto.filter(({ hecho }) => hecho);
  const temas = (lista) => `<ul class="an-temas">${lista.map(({ titulo, que, aDonde, icono, fecha, hecho }) =>
    `<li><a class="an-tema${hecho ? ' an-hecho' : ''}" href="${aDonde}">${ic(icono)}<span><b>${escapa(titulo)}${!hecho && diasEntre(fecha, hoy) < DIAS_DE_NUEVO ? ' <span class="an-nuevo">nuevo</span>' : ''}</b>${hecho ? '' : `<small>${escapa(que)}</small>`}</span></a></li>`).join('')}</ul>`;
  const viene = [
    ['llega un capítulo del gran misterio', laQueSigue(LOS_CAPITULOS, ABRE, hoy)],
    ['llega otra leyenda', laQueSigue(LEYENDAS.filter(({ oculta }) => !oculta).map(({ id }) => id), ABRE, hoy)],
    ['llegan más rumores', laQueSigue(Object.keys(PAQUETES), ABRE, hoy)],
  ].filter(([, sigue]) => sigue).sort(([, una], [, otra]) => una.fecha.localeCompare(otra.fecha));
  panel.innerHTML = `
    ${dice('rulito', loQueDiceRulito(comun), 84)}
    <div class="caja an-vivo"><h2>${ic('ojo')} Ahora mismo en Mitopía</h2><div class="in"><ul></ul><p class="an-nota">Pasa a la misma hora para todo el mundo, estés o no estés. El reloj es el de Mitopía.</p></div></div>
    <div class="caja"><h2>${ic('estrella')} Por averiguar</h2><div class="in">${porAveriguar.length ? temas(porAveriguar) : '<p>Ya averiguaste todo lo que se podía averiguar hoy.</p>'}
      ${yaSabido.length ? `<details class="an-ya-sabido"><summary>Lo que ya sabes <small>${yaSabido.length}</small></summary>${temas(yaSabido)}</details>` : ''}</div></div>
    <div class="caja"><h2>${ic('calendario')} Lo que viene</h2><div class="in">${viene.length
    ? `<ul class="an-viene">${viene.map(([que, { fecha }]) => `<li><b>${conMayuscula(cuando(fecha, hoy))}</b> ${que}.</li>`).join('')}</ul><p class="an-nota">Cada actualización de Mitopía es un anillo nuevo del Gran Árbol, y casi siempre adelanta algo de esta lista.</p>`
    : '<p>Todo lo que el árbol tenía guardado ya está a la vista. Con el siguiente anillo llega algo más.</p>'}</div></div>`;
  const lista = panel.querySelector('.an-vivo ul');
  const pintaLoVivo = () => {
    lista.innerHTML = loUltimo(enMitopia(), SUCESOS, NUEVO, SUCESOS_A_LA_VISTA).map((suceso) => `<li>${elSuceso(suceso, escapa)}</li>`).join('');
  };
  pintaLoVivo();
  alPasarAlgo(lista, pintaLoVivo);
}
