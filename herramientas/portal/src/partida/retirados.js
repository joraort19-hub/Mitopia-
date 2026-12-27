import { cuentaId } from '../cuenta/sesion.js';
import { sigueEnElBaul } from '../economia/curiosidades.js';
import { avisaJunto, muestraLosAvisos } from '../nucleo/avisos.js';
import { signo } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { guardaLaPartida, partida } from './partida.js';
import CURIOSIDADES_RETIRADAS from '../datos/curiosidades-retiradas.json' with { type: 'json' };
import OBJETOS_RETIRADOS from '../datos/objetos-retirados.json' with { type: 'json' };

const ESPECIES_CAMBIADAS = {
  aria: 'nebulo',
  lanitas: 'pompon',
  tilo: 'nebulo',
};

export function cambiaObjetosRetirados() {
  if (!cuentaId || !partida || !partida.clasico || !partida.owned) {
    return;
  }
  const avance = partida.clasico;
  const marcas = (avance.m244 = avance.m244 || {});
  let dev = 0;
  let cuenta = 0;
  let indice;
  let clave;
  /* accesorios */
  partida.owned = partida.owned.filter(id => {
    if (OBJETOS_RETIRADOS[id] !== undefined) {
      dev += OBJETOS_RETIRADOS[id];
      cuenta++;
      return false;
    }
    return true;
  });
  if (Array.isArray(partida.galeria)) {
    partida.galeria = partida.galeria.filter(id => OBJETOS_RETIRADOS[id] === undefined);
  }
  for (clave in partida.cajaFuerte || {}) {
    if (clave.indexOf('acc:') === 0 && OBJETOS_RETIRADOS[clave.slice(4)] !== undefined) {
      dev += OBJETOS_RETIRADOS[clave.slice(4)] * (partida.cajaFuerte[clave] | 0);
      cuenta += partida.cajaFuerte[clave] | 0;
      delete partida.cajaFuerte[clave];
    }
  }
  const tienda = partida.tienda;
  if (tienda && tienda.stock) {
    for (clave in tienda.stock) {
      if (clave.indexOf('acc:') === 0 && OBJETOS_RETIRADOS[clave.slice(4)] !== undefined) {
        dev += OBJETOS_RETIRADOS[clave.slice(4)] * ((tienda.stock[clave] || {}).n | 0);
        cuenta += (tienda.stock[clave] || {}).n | 0;
        delete tienda.stock[clave];
      }
    }
  }
  /* curiosidades */
  const cosas = avance.cosas || {};
  let numero = 0;
  let otroCuenta = 0;
  for (clave in cosas) {
    if (!sigueEnElBaul(clave)) {
      const cosa = cosas[clave] | 0;
      numero += (CURIOSIDADES_RETIRADAS[clave] || 5000) * cosa;
      otroCuenta += cosa;
      delete cosas[clave];
    }
  }
  (avance.frutales || []).forEach(frutal => {
    numero += CURIOSIDADES_RETIRADAS[frutal.id] || 16000;
    otroCuenta++;
  });
  avance.frutales = [];
  avance.pegadas = (avance.pegadas || []).filter(pegada => pegada.indexOf('rec-') === 0);
  avance.jardinDeco = [];
  delete avance.transporte;
  avance.efectos = {};
  if (dev || numero) {
    partida.coins += dev + numero;
    guardaLaPartida();
    if (dev) {
      avisaJunto(
        signo('percha'),
        'Accesorios con arte nuevo',
        `En Mitopía ya solo quedan los accesorios dibujados por JROV. Retiramos ${cuenta} accesorio${cuenta === 1 ? '' : 's'} del diseño anterior y te devolvimos lo que costaron.`,
        `+${miles(dev)} MP`,
      );
    }
    if (numero) {
      avisaJunto(
        signo('tienda'),
        'El Baúl de las mareas cambió',
        `Los juguetes, libros, remedios, herramientas, llaves y demás objetos de dibujo simple se retiraron. Te devolvimos lo que costaron (${otroCuenta}). Pescar, excavar y cosechar dan su premio sin herramientas, y los cofres se abren al visitar su tierra.`,
        `+${miles(numero)} MP`,
      );
    }
  }
  /* especies que se fueron */
  if (!marcas.esp) {
    const lista = [];
    (partida.pets || []).forEach(mitpet => {
      if (ESPECIES_CAMBIADAS[mitpet.antes]) {
        lista.push(`${mitpet.name} ahora es ${DATOS.esp[mitpet.species][0]}`);
      }
    });
    marcas.esp = 1;
    guardaLaPartida();
    if (lista.length) {
      avisaJunto(
        signo('huella'),
        'Tu Mitpet tiene nueva especie',
        `${lista.join(' · ')}. Las especies Aria, Lanitas y Tilo se retiraron de Mitopía; su nombre, sus accesorios y su historia siguen iguales.`,
        '',
      );
    }
  }
  muestraLosAvisos();
}

/* Mitopía v25.0 · seis especies se despiden: Boti, Ardita, Melenas, Pogu, Velo y Zafir.
   El cambio de especie lo hace MDAT.n22m al cargar la partida (la criatura conserva nombre, accesorios, pincel e historia);
   aquí solo se le cuenta a quien tenía una, una sola vez por criatura. */
/* una especie retirada que llegue en datos guardados o de otra persona (cartas, estatuas, casas, perfiles) se dibuja con la actual */
export function especieDeHoy(clave) {
  clave = String(clave || '');
  if (DATOS.n22m && Object.prototype.hasOwnProperty.call(DATOS.n22m, clave)) {
    return DATOS.n22m[clave];
  } else {
    return clave;
  }
}

const ESPECIES_RETIRADAS = {
  boti: 'nebulo',
  ardita: 'kipo',
  melenas: 'chispita',
  pogu: 'pompon',
  velo: 'aullo',
  zafir: 'zarpon',
};

export function avisaDeRetiradas() {
  if (!cuentaId || !partida || !Array.isArray(partida.pets)) {
    return;
  }
  const lista = [];
  partida.pets.forEach(mitpet => {
    if (mitpet && ESPECIES_RETIRADAS[mitpet.antes] && !mitpet.av250 && DATOS.esp[mitpet.species]) {
      mitpet.av250 = 1;
      lista.push(`${mitpet.name} ahora es ${DATOS.esp[mitpet.species][0]}`);
    }
  });
  if (!lista.length) {
    return;
  }
  guardaLaPartida();
  try {
    avisaJunto(
      signo('huella'),
      'Tu Mitpet tiene nueva especie',
      `${lista.join(' · ')}. Boti, Ardita, Melenas, Pogu, Velo y Zafir se despidieron de Mitopía; su nombre, sus accesorios y su historia siguen iguales.`,
      '',
      1,
    );
  } catch (error) {}
  muestraLosAvisos();
}
