/* Lo que ya no está en Mitopía: a quien lo tenía se le devuelve lo que costó y se le cuenta, una sola vez. */
import { cuentaId } from '../cuenta/sesion.js';
import { sigueEnElBaul } from '../economia/curiosidades.js';
import { avisaJunto, muestraLosAvisos } from '../nucleo/avisos.js';
import { signo } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { tieneLaClave } from '../nucleo/tablas.js';
import { guardaLaPartida, partida } from './partida.js';
import CURIOSIDADES_RETIRADAS from '../datos/curiosidades-retiradas.json' with { type: 'json' };
import OBJETOS_RETIRADOS from '../datos/objetos-retirados.json' with { type: 'json' };

/* Las tres primeras que se fueron. A su partida el cambio se lo hizo una versión anterior, que dejó la especie vieja en «antes». */
const PRIMERAS_RETIRADAS = ['aria', 'lanitas', 'tilo'];

/* Las que se fueron después. El cambio se lo hace MDAT.n22m a la partida al cargarla (el Mitpet conserva nombre, accesorios,
   pincel e historia); aquí solo se le cuenta a quien tenía una, una vez por Mitpet. */
const ESPECIES_RETIRADAS = ['boti', 'ardita', 'melenas', 'pogu', 'velo', 'zafir', 'pelusa', 'brotin', 'rino'];

const DE_LAS_CURIOSIDADES = 5000; /* lo que se devuelve por una que no está en la lista de precios */
const DE_LOS_FRUTALES = 16000;

/* Quita de la partida los accesorios que ya no existen, estén donde estén, y dice cuántos eran y cuánto costaron. */
function sacaLosAccesorios() {
  const retirado = id => tieneLaClave(OBJETOS_RETIRADOS, id);
  let cuantos = 0;
  let costaron = 0;
  function devuelve(id, piezas) {
    cuantos += piezas;
    costaron += OBJETOS_RETIRADOS[id] * piezas;
  }
  function vacia(cajon, piezasDe) {
    for (const clave in cajon) {
      const id = clave.startsWith('acc:') && clave.slice(4);
      if (id && retirado(id)) {
        devuelve(id, piezasDe(cajon[clave]) | 0);
        delete cajon[clave];
      }
    }
  }
  partida.owned.filter(retirado).forEach(id => devuelve(id, 1));
  partida.owned = partida.owned.filter(id => !retirado(id));
  if (Array.isArray(partida.galeria)) partida.galeria = partida.galeria.filter(id => !retirado(id));
  vacia(partida.cajaFuerte || {}, piezas => piezas);
  vacia((partida.tienda && partida.tienda.stock) || {}, renglon => (renglon || {}).n);
  return { cuantos, costaron };
}

/* Lo mismo con las curiosidades y con los frutales del jardín. */
function sacaLasCuriosidades(avance) {
  const cosas = avance.cosas || {};
  let cuantos = 0;
  let costaron = 0;
  for (const clave in cosas) {
    if (sigueEnElBaul(clave)) continue;
    const piezas = cosas[clave] | 0;
    cuantos += piezas;
    costaron += (CURIOSIDADES_RETIRADAS[clave] || DE_LAS_CURIOSIDADES) * piezas;
    delete cosas[clave];
  }
  (avance.frutales || []).forEach(frutal => {
    cuantos++;
    costaron += CURIOSIDADES_RETIRADAS[frutal.id] || DE_LOS_FRUTALES;
  });
  avance.frutales = [];
  avance.pegadas = (avance.pegadas || []).filter(pegada => pegada.startsWith('rec-'));
  avance.jardinDeco = [];
  delete avance.transporte;
  avance.efectos = {};
  return { cuantos, costaron };
}

function devuelveLoQueCostaron() {
  const accesorios = sacaLosAccesorios();
  const curiosidades = sacaLasCuriosidades(partida.clasico);
  const total = accesorios.costaron + curiosidades.costaron;
  if (!total) return;
  partida.coins += total;
  guardaLaPartida();
  if (accesorios.costaron) {
    avisaJunto(
      signo('percha'),
      'Accesorios con arte nuevo',
      `En Mitopía ya solo quedan los accesorios dibujados por JROV. Retiramos ${accesorios.cuantos} accesorio${accesorios.cuantos === 1 ? '' : 's'} del diseño anterior y te devolvimos lo que costaron.`,
      `+${miles(accesorios.costaron)} MP`,
    );
  }
  if (curiosidades.costaron) {
    avisaJunto(
      signo('tienda'),
      'El Baúl de las mareas cambió',
      `Los juguetes, libros, remedios, herramientas, llaves y demás objetos de dibujo simple se retiraron. Te devolvimos lo que costaron (${curiosidades.cuantos}). Pescar, excavar y cosechar dan su premio sin herramientas, y los cofres se abren al visitar su tierra.`,
      `+${miles(curiosidades.costaron)} MP`,
    );
  }
}

/* A quien tenía piezas en el Cuarto se le cuenta, una vez, que ahora están en su mochila (lo-del-cuarto.js). */
export function cuentaQueYaNoHayCuarto() {
  const suyo = cuentaId && partida && partida.clasico && partida.clasico.sinCuarto;
  if (!suyo) return;
  delete partida.clasico.sinCuarto;
  guardaLaPartida();
  const dondeEstan =
    suyo.piezas === 1
      ? 'La pieza que tenías ahí está en tu mochila'
      : `Las ${suyo.piezas} piezas que tenías ahí están en tu mochila`;
  avisaJunto(
    signo('mochila'),
    'Tus piezas del Cuarto ya trabajan',
    suyo.piezas
      ? `El Cuarto cerró. ${dondeEstan}, con usos nuevos: subastar, prestar, tocar y viajar.`
      : 'El Cuarto cerró y te devolvimos lo que costaron tus muebles.',
    suyo.devuelto ? `+${miles(suyo.devuelto)} MP` : '',
  );
  muestraLosAvisos();
}

/* «Luna ahora es Chispita · Sol ahora es Rulito» */
function dicenSuEspecie(mitpets) {
  return mitpets.map(mitpet => `${mitpet.name} ahora es ${DATOS.esp[mitpet.species][0]}`).join(' · ');
}

function cuentaElCambioDeEspecie(mitpets, porQue, primero) {
  avisaJunto(
    signo('huella'),
    'Tu Mitpet tiene nueva especie',
    `${dicenSuEspecie(mitpets)}. ${porQue}; su nombre, sus accesorios y su historia siguen iguales.`,
    '',
    primero,
  );
}

function cuentaLasPrimerasRetiradas() {
  const marcas = (partida.clasico.m244 = partida.clasico.m244 || {});
  if (marcas.esp) return;
  marcas.esp = 1;
  guardaLaPartida();
  const cambiados = (partida.pets || []).filter(mitpet => PRIMERAS_RETIRADAS.includes(mitpet.antes));
  if (cambiados.length) cuentaElCambioDeEspecie(cambiados, 'Las especies Aria, Lanitas y Tilo se retiraron de Mitopía');
}

export function cambiaObjetosRetirados() {
  if (!cuentaId || !partida || !partida.clasico || !partida.owned) return;
  devuelveLoQueCostaron();
  cuentaLasPrimerasRetiradas();
  muestraLosAvisos();
}

/* Una especie retirada que llegue en datos guardados o de otra persona (cartas, estatuas, casas, perfiles) se dibuja con
   la de hoy. */
export function especieDeHoy(clave) {
  const especie = String(clave || '');
  return DATOS.n22m && tieneLaClave(DATOS.n22m, especie) ? DATOS.n22m[especie] : especie;
}

export function avisaDeRetiradas() {
  if (!cuentaId || !partida || !Array.isArray(partida.pets)) return;
  const cambiados = partida.pets.filter(
    mitpet => mitpet && ESPECIES_RETIRADAS.includes(mitpet.antes) && !mitpet.av250 && DATOS.esp[mitpet.species],
  );
  if (!cambiados.length) return;
  cambiados.forEach(mitpet => {
    mitpet.av250 = 1; /* ya se le contó */
  });
  guardaLaPartida();
  cuentaElCambioDeEspecie(cambiados, 'Su especie se despidió de Mitopía', 1);
  muestraLosAvisos();
}
