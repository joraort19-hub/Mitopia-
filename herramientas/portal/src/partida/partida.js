/* La partida de quien juega: cargarla, ponerla al día y guardarla. */
import { cuentaId } from '../cuenta/sesion.js';
import { libro, origenDe } from '../economia/libro.js';
import { vendeEnAusencia } from '../economia/tienda-propia.js';
import { saludaConUnaCarta } from '../mitpet/cartas.js';
import { llenaALosDeComidaEspecial } from '../mitpet/cuidados.js';
import { enUnRato } from '../nucleo/arranque.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { intenta } from '../nucleo/intenta.js';
import { acota } from '../nucleo/numeros.js';
import { DATOS, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia, claveDeTurno } from '../nucleo/tiempo.js';
import { progreso } from '../paginas/misiones.js';
import { escribePartidaDe, leePartidaDe } from './almacen.js';
import { pasaElCuartoALaMochila } from './lo-del-cuarto.js';
import { tesorosLimpia } from '../tesoros/tesoros.js';

export let partida = null;

export function cambiaLaPartida(valor) {
  partida = valor;
}

export function llaveDePartida(id) {
  return `mitopia_v1:${id || cuentaId}`;
}

export function partidaNueva() {
  return {
    v: 1,
    coins: 20000,
    eco: 100,
    xp: 0,
    level: 1,
    pets: [],
    active: 0,
    owned: [],
    inv: {
      manzana: 3,
      taco: 1,
    },
    worlds: {},
    ach: {},
    stats: {
      games: 0,
      caricias: 0,
      comidas: 0,
      banos: 0,
      compras: 0,
    },
    sound: true,
    music: true,
    outfits: [],
    last: Date.now(),
  };
}

function cambiaPincelesRetirados(suPartida) {
  const pinM = DATOS.pinM;
  if (!pinM) {
    return;
  }
  function nuevaClave(clave) {
    const halla = /^pin:(.+)$/.exec(clave);
    if (halla && pinM[halla[1]]) {
      return `pin:${pinM[halla[1]]}`;
    } else {
      return clave;
    }
  }
  const pinceles = suPartida.brushes;
  if (pinceles) {
    for (const pincele in pinceles) {
      if (pinM[pincele]) {
        pinceles[pinM[pincele]] = (pinceles[pinM[pincele]] | 0) + (pinceles[pincele] | 0);
        delete pinceles[pincele];
      }
    }
  }
  (suPartida.pets || []).forEach(mitpet => {
    if (mitpet && mitpet.paint && pinM[mitpet.paint]) {
      mitpet.paint = pinM[mitpet.paint];
    }
  });
  const avance = suPartida.clasico;
  if (avance && avance.ultPincel && pinM[avance.ultPincel]) {
    avance.ultPincel = pinM[avance.ultPincel];
  }
  const cajaFuerte = suPartida.cajaFuerte;
  if (cajaFuerte) {
    for (const clave in cajaFuerte) {
      const nueva = nuevaClave(clave);
      if (nueva !== clave) {
        cajaFuerte[nueva] = (cajaFuerte[nueva] | 0) + (cajaFuerte[clave] | 0);
        delete cajaFuerte[clave];
      }
    }
  }
  const tienda = suPartida.tienda;
  if (tienda && tienda.stock) {
    for (const vieja in tienda.stock) {
      const nueva = nuevaClave(vieja);
      if (nueva !== vieja) {
        const puesto = tienda.stock[vieja];
        if (tienda.stock[nueva]) {
          tienda.stock[nueva].n = (tienda.stock[nueva].n | 0) + (puesto && puesto.n | 0);
        } else {
          tienda.stock[nueva] = puesto;
        }
        delete tienda.stock[vieja];
      }
    }
  }
}

export function ponAlDia(suPartida) {
  suPartida.coins = Math.max(0, Math.floor(+suPartida.coins || 0));
  multiplicaPorCien(suPartida);
  cambiaPincelesRetirados(suPartida);
  suPartida.xp = +suPartida.xp || 0;
  suPartida.level = Math.max(1, suPartida.level | 0);
  if (!Array.isArray(suPartida.pets)) {
    suPartida.pets = [];
  }
  if (!Array.isArray(suPartida.owned)) {
    suPartida.owned = [];
  }
  suPartida.inv = suPartida.inv || {};
  suPartida.brushes = suPartida.brushes || {};
  suPartida.stats = suPartida.stats || {};
  suPartida.cajaFuerte = suPartida.cajaFuerte || {};
  if (!Array.isArray(suPartida.galeria)) {
    suPartida.galeria = [];
  }
  suPartida.active = acota(suPartida.active | 0, 0, Math.max(0, suPartida.pets.length - 1));
  suPartida.pets.forEach(mitpet => {
    if (DATOS.n22m && DATOS.n22m[mitpet.species]) {
      mitpet.antes = mitpet.species;
      mitpet.species = DATOS.n22m[mitpet.species];
    }
    mitpet.acc = {};
    mitpet.needs = mitpet.needs || {
      h: 85,
      e: 85,
      f: 85,
      l: 85,
    };
  });
  const banco = (suPartida.banco = suPartida.banco || {});
  banco.boveda = banco.boveda | 0;
  banco.libro = Array.isArray(banco.libro) ? banco.libro : [];
  const avance = (suPartida.clasico = suPartida.clasico || {});
  avance.visitas = avance.visitas | 0;
  [
    'premios',
    'explora',
    'records',
    'cuidados',
    'compras',
    'megusta',
    'adviento',
    'logros',
    'donTomadas',
    'platosDia',
    'platos',
  ].forEach(clave => {
    avance[clave] = avance[clave] || {};
  });
  pasaElCuartoALaMochila(suPartida);
  return suPartida;
}

function multiplicaPorCien(suPartida) {
  if (suPartida.eco === 100) {
    return;
  }
  suPartida.coins *= 100;
  const banco = suPartida.banco;
  if (banco) {
    banco.boveda = (banco.boveda | 0) * 100;
    (banco.libro || []).forEach(cada => {
      cada.n = (+cada.n || 0) * 100;
      cada.saldo = (+cada.saldo || 0) * 100;
    });
  }
  const tienda = suPartida.tienda;
  if (tienda) {
    tienda.caja = (tienda.caja | 0) * 100;
    for (const clave in tienda.stock || {}) {
      if (tienda.stock[clave]) {
        tienda.stock[clave].p = (+tienda.stock[clave].p || 0) * 100;
      }
    }
    (tienda.ventas || []).forEach(venta => {
      venta.p = (+venta.p || 0) * 100;
    });
  }
  suPartida.eco = 100;
}

export function mitpetActivo() {
  return (partida && partida.pets[partida.active]) || null;
}

/* Hora del último guardado al abrir la página, antes de lo que anota la visita (la usa en-linea.js) */
export let vistaAlAbrir = -1;

export function leeLaPartida() {
  const suPartida = leePartidaDe(cuentaId);
  if (vistaAlAbrir < 0) {
    vistaAlAbrir = (suPartida && +suPartida.last) || 0;
  }
  if (suPartida && suPartida.__alt) {
    delete suPartida.__alt;
    suPartida.clasico = suPartida.clasico || {};
    suPartida.clasico.alterada = (suPartida.clasico.alterada | 0) + 1;
    suPartida.clasico.alteradaT = Date.now();
  }
  partida = ponAlDia(suPartida || partidaNueva());
  olvidaLoDeAyer(partida.clasico);
  pasaElTiempo();
  if (partida.tienda) {
    vendeEnAusencia(partida);
  }
  [progreso, saludaConUnaCarta, llenaALosDeComidaEspecial, tesorosLimpia].forEach(intenta);
}

export function guardaLaPartida() {
  if (!cuentaId) {
    return false;
  }
  intenta(llenaALosDeComidaEspecial);
  libro(partida, origenDe(PAGINA));
  partida.last = Date.now();
  const salioBien = escribePartidaDe(cuentaId, partida);
  if (!salioBien) {
    avisoDeLaPagina('No se pudo guardar: el almacenamiento del navegador está lleno.', true);
  }
  return salioBien;
}

let guardadoPendiente = 0;

export function guardaEnUnRato() {
  if (!guardadoPendiente && !!cuentaId) {
    guardadoPendiente = 1;
    function guarda() {
      if (guardadoPendiente) {
        guardadoPendiente = 0;
        guardaLaPartida();
      }
    }
    enUnRato().then(guarda);
    addEventListener('pagehide', guarda, {
      once: true,
    });
  }
}

function olvidaLoDeAyer(suPartida) {
  const hoy = claveDelDia();
  suPartida.huevos = suPartida.huevos || {};
  ['premios', 'explora', 'cuidados', 'donTomadas', 'platosDia'].forEach(clave => {
    for (const dia in suPartida[clave]) {
      if (dia !== hoy) {
        delete suPartida[clave][dia];
      }
    }
  });
  for (const compra in suPartida.compras) {
    if (compra.slice(0, 10) !== hoy && compra !== claveDeTurno()) {
      delete suPartida.compras[compra];
    }
  }
}

function pasaElTiempo() {
  const tope = Math.min(40, ((Date.now() - (partida.last || Date.now())) / 60000) * 0.5);
  if (tope > 0) {
    partida.pets.forEach(mitpet => {
      for (const clave in mitpet.needs) {
        mitpet.needs[clave] = acota(mitpet.needs[clave] - tope, 10, 100);
      }
    });
  }
}
