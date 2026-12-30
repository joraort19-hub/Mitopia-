/* Los vecinos de este dispositivo: sus casas y sus recados. */
import { medallonDeAvatar } from '../cuenta/avatares.js';
import { cuentas } from '../cuenta/cuentas.js';
import { escribeEnElDiario } from '../cuenta/diario.js';
import { marcasDeHoy } from '../cuenta/progreso.js';
import { cuentaId, nombreDeCuenta, soyAdmin } from '../cuenta/sesion.js';
import { vacio } from '../mitpet/fichas.js';
import { imagenDe, mascotaDePapel, retrato } from '../mitpet/retrato.js';
import { almacen } from '../nucleo/almacen.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { consulta } from '../nucleo/pagina.js';
import { escribePartidaDe, leePartidaDe } from '../partida/almacen.js';
import { llaveDePartida, partida, ponAlDia } from '../partida/partida.js';
import { especieDeHoy } from '../partida/retirados.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

export function firma(datos) {
  const parte = String(datos.get('texto') || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 200);
  if (parte.length < 2) {
    return ['Escribe un mensaje para el libro.', 1];
  }
  const visitas = almacen.get('mitopia_visitas', []) || [];
  if (visitas.length && visitas[0].u === cuentaId && Date.now() - visitas[0].t < 60000) {
    return ['Espera un minuto antes de firmar otra vez.', 1];
  } else {
    visitas.unshift({
      u: cuentaId,
      n: nombreDeCuenta,
      t: Date.now(),
      x: parte,
      a: partida.clasico.avatar || '',
      m: partida.clasico.marco || '',
    });
    almacen.set('mitopia_visitas', visitas.slice(0, 60));
    return ['¡Gracias por firmar el libro de visitas!'];
  }
}

export function daMeGusta(datos) {
  const parte = String(datos.get('post') || '').slice(0, 20);
  if (!parte) {
    return ['Ese mensaje no existe.', 1];
  }
  const megusta = partida.clasico.megusta;
  if (megusta[parte]) {
    delete megusta[parte];
  } else {
    megusta[parte] = 1;
  }
  return [
    megusta[parte] ? '¡Te gustó esta noticia!' : 'Quitaste tu «me gusta».',
    0,
    null,
    {
      h: parte,
    },
  ];
}

export function pintaVecinos() {
  const vecinosDyn = busca('#vecinos-dyn');
  if (vecinosDyn) {
    const lasCuentas = cuentas();
    const claves = Object.keys(lasCuentas);
    vecinosDyn.innerHTML = claves.length
      ? `<table class="tabla"><tr><th>Jugador</th><th>Desde</th><th>Mitpets</th><th>Nivel</th><th>Tienda</th></tr>${claves
          .map(clave => {
            const cuenta = lasCuentas[clave];
            const tabla = almacen.get(llaveDePartida(clave), null) || {};
            return `<tr><td>${medallonDeAvatar((tabla.clasico || {}).avatar, 32, (tabla.clasico || {}).marco)} ${nombreQueSeToca(cuenta.nick, clave)}${clave === cuentaId ? ' <span class="etiq">tú</span>' : ''}</td><td>${MITOPIA_VOZ.diaCorto(cuenta.creado || 0)}</td><td class="n">${(tabla.pets || []).length}</td><td class="n">${tabla.level || 1}</td><td>${tabla.tienda ? `<a href="tienda.html?u=${encodeURIComponent(clave)}">${escapa(tabla.tienda.nombre)}</a>` : '—'}</td></tr>`;
          })
          .join('')}</table>`
      : '<p>No hay cuentas en este dispositivo.</p>';
  }
}

export function pintaVisitas() {
  const visitasDyn = busca('#visitas-dyn');
  if (visitasDyn) {
    const visitas = almacen.get('mitopia_visitas', []) || [];
    const firmante = visita =>
      medallonDeAvatar(visita.a, 48, visita.m) ||
      mascotaDePapel('pompon', 0, 40, ';display:inline-block;vertical-align:middle');
    visitasDyn.innerHTML =
      (cuentaId
        ? `<fieldset><legend>${signo('pluma')} Firma el libro</legend><form action="plaza.html" method="get"><input type="hidden" name="accion" value="firmar"><textarea name="texto" maxlength="200" required placeholder="¡Saluda a quien use Mitopía en este dispositivo!"></textarea><button class="verde-b">Firmar</button></form></fieldset>`
        : '<p><a href="entrar.html">Entra</a> para firmar el libro.</p>') +
      (visitas.length
        ? `<div class="libro-abierto" id="libro">${visitas.map(visita => `<article>${firmante(visita)} ${cuentas()[visita.u] ? nombreQueSeToca(visita.n, visita.u) : `<b>${escapa(visita.n)}</b>`} escribió:<br>${escapa(visita.x)}<br><small>${MITOPIA_VOZ.diaYHora(visita.t)}</small>${soyAdmin ? ` <a class="btn chico gris" href="plaza.html?accion=adm_borra_visita&t=${visita.t}">Borrar</a>` : ''}</article>`).join('')}</div>`
        : vacio('rulito', 2, 'Las páginas están en blanco. ¡Sé la primera persona en firmar!'));
  }
}

const RECADOS = ['¡Qué bonita casa!', 'Pasé a saludar.', 'Te dejé un regalito.', '¡Tu Mitpet es adorable!'];

export function visitaAUnVecino(datos) {
  const dueno = datos.get('u');
  const lasCuentas = cuentas();
  const monto = datos.get('m') | 0;
  if (!lasCuentas[dueno] || dueno === cuentaId) {
    return ['Esa casa no existe.', 1];
  }
  const marcas = marcasDeHoy('premios');
  const texto = `casa:${dueno}`;
  if (marcas[texto]) {
    return [`Ya visitaste a ${lasCuentas[dueno].nick} hoy. Mañana puedes dejarle otro recado.`, 1];
  }
  let suPartida = leePartidaDe(dueno);
  if (!suPartida) {
    return ['No se pudo abrir esa casa.', 1];
  }
  suPartida = ponAlDia(suPartida);
  const buzon = (suPartida.clasico.buzon = suPartida.clasico.buzon || []);
  buzon.unshift({
    de: nombreDeCuenta,
    m: Math.max(0, Math.min(RECADOS.length - 1, monto)),
    t: Date.now(),
  });
  if (buzon.length > 20) {
    buzon.length = 20;
  }
  suPartida.coins += 1000;
  if (escribePartidaDe(dueno, suPartida)) {
    marcas[texto] = 1;
    partida.coins += 500;
    escribeEnElDiario(`Visitamos la casa de ${lasCuentas[dueno].nick}.`);
    return [
      `Le dejaste un recado y un regalito de 1,000 Mitopuntos a ${lasCuentas[dueno].nick}. Por la visita recibes 500 Mitopuntos.`,
    ];
  } else {
    return ['No se pudo dejar el recado.', 1];
  }
}

export function guardaLosRecados() {
  partida.clasico.buzon = [];
  return ['Guardaste los recados.'];
}

/* El Mitpet que acompaña hoy a quien vive en esa casa; nada si todavía no tiene. */
function mitpetDe(clave) {
  const suPartida = leePartidaDe(clave) || {};
  const mitpet = (suPartida.pets || [])[suPartida.active | 0];
  return mitpet && Object.assign({}, mitpet, { species: especieDeHoy(mitpet.species) });
}

/* Sale al camino de piedra de la calle de las Casitas, que ya está dibujada en la página. */
function saleARecibirte(mitpet) {
  const calle = busca('.calle-de-los-vecinos');
  if (!calle) {
    return;
  }
  calle.insertAdjacentHTML(
    'beforeend',
    `<span class="quien-recibe"><img alt="${escapa(mitpet.name)} te saluda desde el camino" width="240" height="240" src="img/especies/${escapa(mitpet.species)}.svg"></span>`,
  );
  retrato(mitpet, { expr: 'happy', pose: 'wave' }).then(dibujo => {
    if (dibujo) {
      busca('.quien-recibe img', calle).src = dibujo;
    }
  });
}

function tarjetaDeSuCasa(clave, nombre) {
  const mitpet = mitpetDe(clave);
  const quienVive = mitpet ? imagenDe(mitpet, 80, `Retrato de ${mitpet.name}`) : signo('casa');
  return `<a class="tarjeta" href="plaza.html?hoja=jugadores&u=${encodeURIComponent(clave)}"><div class="marco-obj">${quienVive}</div><b>Casa de ${escapa(nombre)}</b><small>${mitpet ? escapa(mitpet.name) : 'sin Mitpet'}</small></a>`;
}

export function pintaCasa() {
  const casaDyn = busca('#casa-dyn');
  if (casaDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(casaDyn, 'visitar a tus vecinos');
      return;
    }
    const lasCuentas = cuentas();
    const dueno = consulta.get('u');
    const claves = Object.keys(lasCuentas).filter(clave => clave !== cuentaId);
    if (!dueno || !lasCuentas[dueno] || dueno === cuentaId) {
      casaDyn.innerHTML = claves.length
        ? `<div class="tarjetas">${claves.map(clave => tarjetaDeSuCasa(clave, lasCuentas[clave].nick)).join('')}</div>`
        : vacio(
            'pelusi',
            2,
            'Todavía no hay vecinos en este dispositivo. Cuando alguien más cree su cuenta aquí, podrás visitar su casa.',
          );
      return;
    }
    const mitpet = mitpetDe(dueno);
    const marca = marcasDeHoy('premios')[`casa:${dueno}`];
    casaDyn.innerHTML = `<h2 class="centro">Casa de ${escapa(lasCuentas[dueno].nick)}</h2>${mitpet ? `<p class="centro">Tocas a la puerta y <b>${escapa(mitpet.name)}</b> sale a recibirte.</p>` : ''}${marca ? '<p class="centro nota">Ya le dejaste recado hoy.</p>' : `<form class="fila centro" action="plaza.html?hoja=jugadores" method="get"><input type="hidden" name="accion" value="visita"><input type="hidden" name="u" value="${escapa(dueno)}"><label>Recado <select name="m">${RECADOS.map((recado, indice) => `<option value="${indice}">${recado}</option>`).join('')}</select></label><button class="verde-b">Dejar recado y regalito</button></form>`}<p class="centro"><a href="plaza.html?hoja=jugadores">Ver otras casas</a></p>`;
    if (mitpet) {
      saleARecibirte(mitpet);
    }
  }
}
