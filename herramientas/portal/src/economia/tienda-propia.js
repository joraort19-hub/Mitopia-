/* Tu tienda: poner objetos a la venta, su letrero, la caja, el almacén, la caja fuerte y la galería. */
import { cuentas } from '../cuenta/cuentas.js';
import { cuentaId, nombreDeCuenta } from '../cuenta/sesion.js';
import { tarjetaDeObjeto } from './tarjetas.js';
import { opcionesDeMitpets } from '../mitpet/fichas.js';
import { imagenDe } from '../mitpet/retrato.js';
import { almacen } from '../nucleo/almacen.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { acota, miles, unoDe } from '../nucleo/numeros.js';
import { consulta, cuerpo, DATOS, nombresDeTierras } from '../nucleo/pagina.js';
import { vacioDibujado } from '../nucleo/vacios.js';
import {
  dibujoDelDiseno,
  disenoVigente,
  existeElDiseno,
  nombreDelDiseno,
  todosLosDisenos,
} from './disenos-de-tienda.js';
import { escribePartidaAjena, leePartidaDe } from '../partida/almacen.js';
import {
  da,
  icono,
  iconoDe,
  nombreDe,
  pieza,
  piezaDe,
  queEs,
  quita,
  tiene,
  todoLoQueTiene,
  valorDe,
} from '../partida/objetos.js';
import { llaveDePartida, partida, partidaNueva, ponAlDia } from '../partida/partida.js';

export function vendeEnAusencia(suPartida) {
  const tienda = suPartida.tienda;
  const ahora = Date.now();
  if (!tienda.ultima) {
    tienda.ultima = ahora;
    return;
  }
  const entero = Math.floor(Math.min(172800000, ahora - tienda.ultima) / 3600000);
  if (!(entero < 1)) {
    const lista = nombresDeTierras();
    for (const clave in tienda.stock) {
      const puesto = tienda.stock[clave];
      if (!!puesto && !(puesto.n <= 0) && !!(puesto.p > 0)) {
        const relacion = puesto.p / valorDe(clave);
        const cuenta =
          relacion <= 0.8 ? 0.35 : relacion <= 1 ? 0.22 : relacion <= 1.3 ? 0.1 : relacion <= 2 ? 0.03 : 0.004;
        for (let vez = 0; vez < entero && puesto.n > 0; vez++) {
          if (Math.random() < cuenta) {
            puesto.n--;
            tienda.caja = (tienda.caja | 0) + puesto.p;
            tienda.ventas.unshift({
              t: tienda.ultima + (vez + 1) * 3600000,
              k: clave,
              p: puesto.p,
              c: unoDe(lista),
            });
          }
        }
        if (puesto.n <= 0) {
          delete tienda.stock[clave];
        }
      }
    }
    if (tienda.ventas.length > 120) {
      tienda.ventas.length = 120;
    }
    tienda.ultima += entero * 3600000;
  }
}

/* «Caravana del Desierto»: los habitantes pasan en este momento y se llevan una pieza de cada cosa con precio justo, hasta
   cinco. Devuelve lo que vendieron: [[la clave de cada cosa, su precio]]. */
const PRECIO_JUSTO = 1.3;
const CABEN_EN_LA_CARAVANA = 5;

export function loQueCompraLaCaravana() {
  const { stock = {} } = partida.tienda || {};
  return Object.keys(stock)
    .filter(clave => stock[clave].n > 0 && stock[clave].p > 0 && stock[clave].p <= valorDe(clave) * PRECIO_JUSTO)
    .slice(0, CABEN_EN_LA_CARAVANA)
    .map(clave => [clave, stock[clave].p]);
}

export function pasaLaCaravana() {
  const { tienda } = partida;
  const compra = loQueCompraLaCaravana();
  compra.forEach(([clave, precio]) => {
    if (!--tienda.stock[clave].n) delete tienda.stock[clave];
    tienda.caja = (tienda.caja | 0) + precio;
    tienda.ventas.unshift({ t: Date.now(), k: clave, p: precio, c: unoDe(nombresDeTierras()) });
  });
  return compra;
}

function espaciosDeTienda(tienda) {
  return 10 + (tienda.ampliaciones | 0) * 5;
}

export function guardaLaTienda(datos) {
  const tienda = partida.tienda || {
    stock: {},
    caja: 0,
    ventas: [],
    ultima: Date.now(),
    creada: Date.now(),
  };
  const si = !partida.tienda;
  tienda.nombre =
    String(datos.get('nombre') || '')
      .trim()
      .slice(0, 40) || `Tienda de ${nombreDeCuenta}`;
  tienda.saludo =
    String(datos.get('saludo') || '')
      .trim()
      .slice(0, 160) || '¡Hola! Qué gusto verte en mi tienda. Pásale a ver.';
  tienda.desc = String(datos.get('desc') || '')
    .trim()
    .slice(0, 400);
  tienda.lista = String(datos.get('lista') || '')
    .trim()
    .slice(0, 200);
  tienda.diseno = disenoVigente(datos.get('diseno'));
  const tendero = +datos.get('tendero');
  tienda.tendero = partida.pets[tendero] ? tendero : 0;
  partida.tienda = tienda;
  return [
    si ? '¡Abriste tu tienda! Ahora llénala con el Almacén rápido.' : 'Tu tienda quedó como nueva.',
    0,
    si ? 'tienda.html?hoja=almacen' : 'tienda.html',
  ];
}

export function ampliaLaTienda() {
  const tienda = partida.tienda;
  if (!tienda) {
    return ['Primero abre tu tienda.', 1];
  }
  const numero = (1 + (tienda.ampliaciones | 0)) * 20000;
  if (partida.coins < numero) {
    return [`Ampliar cuesta ${miles(numero)} Mitopuntos.`, 1];
  } else {
    partida.coins -= numero;
    tienda.ampliaciones = (tienda.ampliaciones | 0) + 1;
    return [`¡Tu tienda creció! Ahora caben ${espaciosDeTienda(tienda)} objetos distintos.`];
  }
}

export function ponLosPrecios(lista) {
  const tienda = partida.tienda;
  if (!tienda) {
    return ['Primero abre tu tienda.', 1];
  }
  let cuenta = 0;
  lista.forEach((uno, indice) => {
    if (indice.indexOf('p_') === 0 && tienda.stock[indice.slice(2)]) {
      tienda.stock[indice.slice(2)].p = acota(Math.floor(+uno || 0), 0, 99999999);
      cuenta++;
    }
  });
  return [`Precios actualizados (${cuenta}).`];
}

export function sacaDelMostrador(datos) {
  const tienda = partida.tienda;
  const texto = String(datos.get('k') || '');
  if (!tienda || !tienda.stock[texto]) {
    return ['Ese objeto no está en tu tienda.', 1];
  } else if (texto.indexOf('acc:') === 0 && tiene(partida, texto)) {
    return ['Ya tienes otro igual en tu mochila.', 1];
  } else {
    tienda.stock[texto].n--;
    da(partida, texto);
    if (tienda.stock[texto].n <= 0) {
      delete tienda.stock[texto];
    }
    return [`Regresaste ${nombreDe(texto)} a tu mochila.`];
  }
}

export function retiraLaCaja() {
  const tienda = partida.tienda;
  if (!tienda || !(tienda.caja > 0)) {
    return ['Tu caja está vacía.', 1];
  }
  const caja = tienda.caja;
  tienda.caja = 0;
  partida.coins += caja;
  return [`Sacaste ${miles(caja)} Mitopuntos de la caja de tu tienda.`];
}

export function almacenRapido(lista) {
  const tienda = partida.tienda;
  let cuenta = 0;
  const consejos = [];
  lista.forEach((uno, indice) => {
    if (indice.indexOf('m_') === 0 && uno !== 'quedar') {
      const parte = indice.slice(2);
      if (!!queEs(parte).r && !!tiene(partida, parte)) {
        if (uno === 'tienda') {
          if (!tienda) {
            consejos.push('Abre tu tienda para poner objetos a la venta.');
            return;
          }
          if (!tienda.stock[parte] && Object.keys(tienda.stock).length >= espaciosDeTienda(tienda)) {
            consejos.push('Tu tienda está llena.');
            return;
          }
          quita(partida, parte);
          tienda.stock[parte] = tienda.stock[parte] || {
            n: 0,
            p: valorDe(parte),
          };
          tienda.stock[parte].n++;
          cuenta++;
        } else if (uno === 'caja') {
          quita(partida, parte);
          partida.cajaFuerte[parte] = (partida.cajaFuerte[parte] | 0) + 1;
          cuenta++;
        } else if (uno === 'donar') {
          quita(partida, parte);
          const arbol = almacen.get('mitopia_arbol', []) || [];
          arbol.unshift({
            k: parte,
            de: nombreDeCuenta,
            t: Date.now() + cuenta,
          });
          almacen.set('mitopia_arbol', arbol.slice(0, 200));
          partida.clasico.donados = (partida.clasico.donados | 0) + 1;
          cuenta++;
        }
      }
    }
  });
  return [
    (cuenta ? `Moviste ${cuenta} objeto${cuenta > 1 ? 's' : ''}.` : 'No moviste nada.') +
      (consejos.length ? ` ${consejos[0]}` : ''),
    !cuenta,
  ];
}

export function sacaDeLaCajaFuerte(datos) {
  const texto = String(datos.get('k') || '');
  if (partida.cajaFuerte[texto] > 0) {
    if (texto.indexOf('acc:') === 0 && tiene(partida, texto)) {
      return ['Ya tienes otro igual en tu mochila.', 1];
    } else {
      partida.cajaFuerte[texto]--;
      if (partida.cajaFuerte[texto] <= 0) {
        delete partida.cajaFuerte[texto];
      }
      da(partida, texto);
      return [`Sacaste ${nombreDe(texto)} de la caja fuerte.`];
    }
  } else {
    return ['Ese objeto no está en tu caja fuerte.', 1];
  }
}

export function cuelgaEnLaGaleria(datos) {
  const id = datos.get('id');
  const lugar = partida.galeria.indexOf(id);
  if (lugar >= 0) {
    partida.galeria.splice(lugar, 1);
    return ['Quitaste el objeto de tu galería.'];
  } else if (partida.owned.indexOf(id) < 0) {
    return ['Ese accesorio no es tuyo.', 1];
  } else if (partida.galeria.length >= 30) {
    return ['Tu galería ya tiene 30 objetos.', 1];
  } else {
    partida.galeria.push(id);
    return ['¡Agregado a tu galería!'];
  }
}

export function compraleAUnJugador(datos) {
  const dueno = datos.get('u');
  const texto = String(datos.get('k') || '');
  if (dueno === cuentaId) {
    return ['No puedes comprar en tu propia tienda.', 1];
  }
  if (!cuentas()[dueno] && dueno !== 'admin-jrov') {
    return ['Esa tienda ya no existe.', 1];
  }
  const suPartida = almacen.get(llaveDePartida(dueno), null);
  if (!suPartida || !suPartida.tienda || !suPartida.tienda.stock[texto] || suPartida.tienda.stock[texto].n <= 0) {
    return ['¡Alguien se te adelantó! Ya no hay existencias.', 1];
  }
  ponAlDia(suPartida);
  const puesto = suPartida.tienda.stock[texto];
  if (!(puesto.p > 0)) {
    return ['Ese objeto no tiene precio todavía.', 1];
  }
  if (texto.indexOf('acc:') === 0 && tiene(partida, texto)) {
    return ['Ya tienes ese accesorio.', 1];
  }
  if (partida.coins < puesto.p) {
    return [`Te faltan ${miles(puesto.p - partida.coins)} Mitopuntos.`, 1];
  }
  partida.coins -= puesto.p;
  da(partida, texto);
  puesto.n--;
  suPartida.tienda.caja = (suPartida.tienda.caja | 0) + puesto.p;
  suPartida.tienda.ventas.unshift({
    t: Date.now(),
    k: texto,
    p: puesto.p,
    c: nombreDeCuenta,
  });
  if (puesto.n <= 0) {
    delete suPartida.tienda.stock[texto];
  }
  escribePartidaAjena(dueno, suPartida);
  const cosa = queEs(texto);
  return [
    `Compraste ${nombreDe(texto)} por ${miles(puesto.p)} Mitopuntos.`,
    0,
    null,
    {
      dlg: 'ok',
      t: cosa.t,
      id: cosa.id,
    },
  ];
}

/** De visita en la tienda de alguien más no van las pestañas de la tuya: queda cómo volver. */
function sinMisPestanas() {
  const barra = busca('.ir-a.hojas');
  barra.setAttribute('aria-label', 'Ir a');
  barra.innerHTML =
    '<span>IR A:</span><a href="tiendas.html">Todas las tiendas</a><a href="tienda.html">Mi tienda</a><a href="mochila.html">Mochila</a>';
}

export function pintaTienda() {
  const tiendaDyn = busca('#tienda-dyn');
  if (tiendaDyn) {
    const dueno = consulta.get('u') || cuentaId;
    const suPartida =
      dueno === cuentaId ? partida : ponAlDia(almacen.get(llaveDePartida(dueno), null) || partidaNueva());
    const tienda = suPartida.tienda;
    const apodo = dueno === cuentaId ? nombreDeCuenta : (cuentas()[dueno] || {}).nick || 'JROV';
    if (!tienda) {
      tiendaDyn.innerHTML = dueno === cuentaId ? sinTienda() : '<p class="centro">Esa tienda no existe.</p>';
      return;
    }
    if (dueno !== cuentaId) sinMisPestanas();
    const diseno = visteLaTienda(tienda.diseno || 'clasica');
    const mitpet = suPartida.pets[tienda.tendero] || suPartida.pets[0];
    const titulo = busca('.titulo-pag h1');
    if (titulo) {
      titulo.textContent = tienda.nombre;
    }
    const elemento = busca('.titulo-pag p');
    if (elemento) {
      elemento.innerHTML = `Te atiende <b>${escapa(apodo)}</b>`;
    }
    document.title = `${tienda.nombre} · Mitopía`;
    let html = `${diseno.t ? `<p class="titulo-deco">${escapa(diseno.t)}</p>` : ''}<div class="tendero">${mitpet ? imagenDe(mitpet, 170, `Tendero: ${mitpet.name}`) : '<img src="img/especies/jabato.svg" width="170" height="170" alt="">'}<p><b>${escapa(mitpet ? mitpet.name : apodo)}</b> dice: «${escapa(tienda.saludo)}»</p></div>`;
    if (diseno.l || tienda.lista || tienda.desc) {
      html += `<table class="tabla"><tr><th style="width:35%">Lista de deseos</th><th>Mi galería</th></tr><tr><td>${escapa(tienda.lista || '—')}</td><td>${escapa(tienda.desc || '—')}${
        suPartida.galeria.length
          ? `<p>${suPartida.galeria
              .slice(0, 12)
              .map(id => icono('acc', id, 40))
              .join(' ')}</p>`
          : ''
      }</td></tr></table>`;
    }
    const claves = Object.keys(tienda.stock).filter(clave => tienda.stock[clave].n > 0 && queEs(clave).r);
    html += `<div class="resumen"><span>Mostrando <b>${claves.length ? 1 : 0}–${claves.length}</b> de ${claves.length} objetos</span><div class="pags">Página: <i>‹ Ant</i> <b>1</b> <i>Sig ›</i></div></div>`;
    html += claves.length
      ? `<div class="tarjetas">${claves
          .map(clave => {
            const cosa = queEs(clave);
            const puesto = tienda.stock[clave];
            if (dueno === cuentaId) {
              return `<div class="tarjeta de-objeto">${piezaDe(clave)}<b>${escapa(cosa.r[0])}</b><small>${puesto.n} en existencia</small><span class="precio">${miles(puesto.p)} MP</span></div>`;
            } else {
              return tarjetaDeObjeto(cosa.t, cosa.id, `u:${dueno}`, puesto.p, puesto.n);
            }
          })
          .join('')}</div>`
      : '<p class="centro">Esta tienda está vacía por ahora.</p>';
    if (dueno === cuentaId) {
      html +=
        '<p class="centro fila" style="justify-content:center"><a class="btn" href="tienda.html?hoja=editar">Editar tienda</a><a class="btn azul" href="tienda.html?hoja=existencias">Existencias</a><a class="btn verde-b" href="tienda.html?hoja=almacen">Agregar objetos</a></p>';
    }
    tiendaDyn.innerHTML = html;
  }
}

export function pintaTiendaEditar() {
  const tiendaEditarDyn = busca('#tienda-editar-dyn');
  if (tiendaEditarDyn) {
    const tienda = partida.tienda || {};
    const elegido = disenoVigente(tienda.diseno);
    const texto = todosLosDisenos()
      .map(diseno => {
        return `<label class="tarjeta diseno282"><div class="marco-obj"><img src="${dibujoDelDiseno(diseno)}" alt="" loading="lazy"></div><input type="radio" name="diseno" value="${diseno}"${diseno === elegido ? ' checked' : ''}> <b>${escapa(nombreDelDiseno(diseno))}</b><small>${DATOS.temas[
          `d-${diseno}`
        ].cr
          .slice(0, 3)
          .map(cada => `<img src="img/especies/${cada}.webp" width="34" height="34" alt="" loading="lazy">`)
          .join('')}</small></label>`;
      })
      .join('');
    tiendaEditarDyn.innerHTML = `<form action="tienda.html?hoja=editar" method="get"><input type="hidden" name="accion" value="tienda_guardar"><div class="dos"><fieldset><legend>Tu tienda</legend><p><label for="tn">Nombre:</label><br><input id="tn" type="text" name="nombre" maxlength="40" value="${escapa(tienda.nombre || `Tienda de ${nombreDeCuenta}`)}" style="width:100%"></p><p><label for="ts">Saludo del tendero:</label><br><input id="ts" type="text" name="saludo" maxlength="160" value="${escapa(tienda.saludo || '¡Hola! Qué gusto verte en mi tienda. Pásale a ver.')}" style="width:100%"></p><p><label for="tt">Tendero:</label> <select id="tt" name="tendero">${partida.pets.length ? opcionesDeMitpets(tienda.tendero | 0) : '<option value="0">(adopta un Mitpet)</option>'}</select></p></fieldset><fieldset><legend>Galería y deseos</legend><p><label for="td">Mi galería:</label><textarea id="td" name="desc" maxlength="400">${escapa(tienda.desc || '')}</textarea></p><p><label for="tl">Lista de deseos:</label><input id="tl" type="text" name="lista" maxlength="200" value="${escapa(tienda.lista || '')}" style="width:100%"></p></fieldset></div><fieldset><legend>Diseño de la tienda</legend><div class="tarjetas">${texto}</div></fieldset><p class="centro"><button class="verde-b grande">${partida.tienda ? 'Guardar cambios' : '¡Abrir mi tienda!'}</button></p></form>${partida.tienda ? `<div class="caja"><h2>Ampliar la tienda</h2><div class="in"><p>Ahora caben <b>${espaciosDeTienda(partida.tienda)}</b> objetos distintos. Ampliarla 5 espacios cuesta <b>${miles((1 + (partida.tienda.ampliaciones | 0)) * 20000)} MP</b>.</p><a class="btn" data-confirma="¿Ampliar tu tienda?" href="tienda.html?hoja=editar&accion=tienda_ampliar">Ampliar</a> <a class="btn azul" href="tienda.html">Ver mi tienda</a></div></div>` : ''}`;
  }
}

export function pintaTiendaExistencias() {
  const tiendaExistenciasDyn = busca('#tienda-existencias-dyn');
  if (tiendaExistenciasDyn) {
    const tienda = partida.tienda;
    if (!tienda) {
      tiendaExistenciasDyn.innerHTML = sinTienda();
      return;
    }
    const claves = Object.keys(tienda.stock).filter(clave => queEs(clave).r);
    tiendaExistenciasDyn.innerHTML = `<p class="centro">${claves.length} de ${espaciosDeTienda(tienda)} espacios usados. Los habitantes compran más rápido si el precio está cerca del valor de la tienda.</p>${
      claves.length
        ? `<form action="tienda.html?hoja=existencias" method="get"><input type="hidden" name="accion" value="tienda_precios"><table class="tabla"><tr><th></th><th>Objeto</th><th>Cant.</th><th>Valor</th><th>Tu precio</th><th></th></tr>${claves
            .map(clave => {
              const puesto = tienda.stock[clave];
              return `<tr><td class="c">${iconoDe(clave, 40)}</td><td>${escapa(nombreDe(clave))}</td><td class="n">${puesto.n}</td><td class="n">${miles(valorDe(clave))}</td><td><input type="number" name="p_${escapa(clave)}" min="0" max="99999999" value="${puesto.p}" style="width:110px" aria-label="Precio de ${escapa(nombreDe(clave))}"></td><td><a class="btn chico gris" href="tienda.html?hoja=existencias&accion=tienda_sacar&k=${encodeURIComponent(clave)}">Sacar 1</a></td></tr>`;
            })
            .join('')}</table><p class="centro"><button class="verde-b">Guardar precios</button></p></form>`
        : '<p class="centro">Tu tienda está vacía. Usa el <a href="tienda.html?hoja=almacen">Almacén rápido</a>.</p>'
    }`;
  }
}

export function pintaTiendaCaja() {
  const tiendaCajaDyn = busca('#tienda-caja-dyn');
  if (tiendaCajaDyn) {
    const tienda = partida.tienda;
    if (!tienda) {
      tiendaCajaDyn.innerHTML = sinTienda();
      return;
    }
    tiendaCajaDyn.innerHTML = `<p class="centro" style="font:700 2.2rem var(--red)"><span class="moneda" style="width:30px;height:30px"></span> ${miles(tienda.caja | 0)} MP</p><p class="centro">${tienda.caja > 0 ? '<a class="btn grande verde-b" href="tienda.html?hoja=caja&accion=tienda_retirar">Sacar todo</a>' : 'La caja está vacía por ahora.'}</p>`;
  }
}

export function pintaTiendaVentas() {
  const tiendaVentasDyn = busca('#tienda-ventas-dyn');
  if (tiendaVentasDyn) {
    const tienda = partida.tienda;
    if (!tienda) {
      tiendaVentasDyn.innerHTML = sinTienda();
      return;
    }
    tiendaVentasDyn.innerHTML = tienda.ventas.length
      ? `<table class="tabla"><tr><th>Fecha</th><th>Objeto</th><th>Comprador</th><th>Precio</th></tr>${tienda.ventas
          .slice(0, 60)
          .map(
            venta =>
              `<tr><td>${MITOPIA_VOZ.enTabla(venta.t)}</td><td>${iconoDe(venta.k, 28)} ${escapa(nombreDe(venta.k))}</td><td>${escapa(venta.c)}</td><td class="n">${miles(venta.p)}</td></tr>`,
          )
          .join('')}</table>`
      : '<p class="centro">Todavía no vendes nada. ¡Pon precios justos y espera!</p>';
  }
}

export function pintaTiendaAlmacen() {
  const tiendaAlmacenDyn = busca('#tienda-almacen-dyn');
  if (tiendaAlmacenDyn) {
    const lista = todoLoQueTiene(partida);
    tiendaAlmacenDyn.innerHTML =
      (partida.tienda ? '' : sinTienda()) +
      (lista.length
        ? `<form action="tienda.html?hoja=almacen" method="get"><input type="hidden" name="accion" value="almacen"><table class="tabla"><tr><th></th><th>Objeto</th><th>Quedarse</th><th>Tienda</th><th>Caja fuerte</th><th>Donar</th></tr>${lista
            .map(uno => {
              const texto = `m_${escapa(uno[0])}`;
              return `<tr><td class="c">${iconoDe(uno[0], 36)}</td><td>${escapa(nombreDe(uno[0]))}${uno[1] > 1 ? ` <small>× ${uno[1]}</small>` : ''}</td>${['quedar', 'tienda', 'caja', 'donar'].map(cada => `<td class="c"><input type="radio" name="${texto}" value="${cada}"${cada === 'quedar' ? ' checked' : ''} aria-label="${cada}"></td>`).join('')}</tr>`;
            })
            .join(
              '',
            )}</table><p class="centro"><button class="verde-b">Mover objetos</button></p><p class="nota centro">Se mueve una pieza por fila.</p></form>`
        : vacioDibujado('mochila', 'Tu mochila está vacía.'));
  }
}

export function pintaCajaFuerte() {
  const cajaFuerteDyn = busca('#caja-fuerte-dyn');
  if (cajaFuerteDyn) {
    const claves = Object.keys(partida.cajaFuerte).filter(clave => partida.cajaFuerte[clave] > 0 && queEs(clave).r);
    cajaFuerteDyn.innerHTML = claves.length
      ? `<div class="tarjetas">${claves.map(clave => `<div class="tarjeta de-objeto">${piezaDe(clave)}<b>${escapa(nombreDe(clave))}</b><small>× ${partida.cajaFuerte[clave]}</small><a class="btn chico" href="banco.html?hoja=caja-fuerte&accion=cf_sacar&k=${encodeURIComponent(clave)}">Sacar 1</a></div>`).join('')}</div>`
      : '<p class="centro">Tu caja fuerte está vacía. Guarda objetos con el <a href="tienda.html?hoja=almacen">Almacén rápido</a>.</p>';
  }
}

export function pintaGaleria() {
  const galeriaDyn = busca('#galeria-dyn');
  if (galeriaDyn) {
    galeriaDyn.innerHTML = `<p class="centro">Elige hasta 30 accesorios para presumir en tu tienda (${partida.galeria.length}/30).</p><div class="tarjetas">${partida.owned
      .filter(accesorio => (DATOS.acc || {})[accesorio])
      .map(accesorio => {
        const cumple = partida.galeria.indexOf(accesorio) >= 0;
        return `<div class="tarjeta de-objeto">${pieza('acc', accesorio)}<b>${escapa(DATOS.acc[accesorio][0])}</b>${cumple ? `<span class="etiq">En galería</span><a class="btn chico gris" href="album.html?hoja=galeria&accion=galeria&id=${encodeURIComponent(accesorio)}">Quitar</a>` : `<a class="btn chico" href="album.html?hoja=galeria&accion=galeria&id=${encodeURIComponent(accesorio)}">Agregar</a>`}</div>`;
      })
      .join('')}</div>`;
  }
}

function sinTienda() {
  return vacioDibujado(
    'cerrada',
    'Tu local todavía está cerrado y con las luces apagadas.',
    '<a class="btn verde-b" href="tienda.html?hoja=editar">Abrir mi tienda</a>',
  );
}

export function ponVistaPrevia() {
  todos('#tienda-editar-dyn input[name=diseno]').forEach(elemento => {
    elemento.parentNode.insertAdjacentHTML(
      'beforeend',
      `<a class="btn chico azul" href="tienda.html?prev=${elemento.value}">Vista previa</a>`,
    );
  });
}

/* Viste la página con el diseño de la tienda, o con el que se está probando («?prev=…»). Devuelve sus colores y sus Mitpets. */
function visteLaTienda(guardado) {
  const probado = consulta.get('prev');
  const enPrueba = existeElDiseno(probado);
  const diseno = disenoVigente(enPrueba ? probado : guardado);
  const tema = DATOS.temas[`d-${diseno}`];
  cuerpo.className = `${cuerpo.className.replace(/tema-(?!emb-)\S+/, `tema-d-${diseno}`).replace(/dis-\S+/, '')} dis-${diseno}`;
  const hoja = document.getElementById('css-tema');
  if (hoja) {
    hoja.href = (DATOS.arch && DATOS.arch[`t-d-${diseno}.css`]) || `t-d-${diseno}.css`;
  }
  todos('.estandarte .cr').forEach(mitpet => {
    mitpet.hidden = !tema.b;
  });
  if (enPrueba) {
    avisoDeLaPagina(`Vista previa del diseño «${nombreDelDiseno(diseno)}». Todavía no está guardado.`);
  }
  return tema;
}

const TRAZOS_DE_MUEBLES = (function () {
  function trazo(camino, clase) {
    return `<path d="${camino}" class="${clase}"/>`;
  }
  function circulo(x, suY, radio, clase) {
    return `<circle cx="${x}" cy="${suY}" r="${radio}" class="${clase}"/>`;
  }
  function rectangulo(x, suY, ancho, alto, radio, clase) {
    return `<rect x="${x}" y="${suY}" width="${ancho}" height="${alto}" rx="${radio}" class="${clase}"/>`;
  }
  function elipse(x, suY, radioX, radioY, clase) {
    return `<ellipse cx="${x}" cy="${suY}" rx="${radioX}" ry="${radioY}" class="${clase}"/>`;
  }
  function luz(camino) {
    return `<path d="${camino}" class="lk"/><path d="${camino}" class="lc"/>`;
  }
  function adorno(primero, segundo) {
    return `<ellipse cx="${primero}" cy="${segundo}" rx="5" ry="2.6" class="s" transform="rotate(-30 ${primero} ${segundo})"/>`;
  }
  return {
    estante:
      rectangulo(12, 10, 76, 78, 6, 'w') +
      rectangulo(18, 16, 64, 20, 3, 'b') +
      rectangulo(18, 40, 64, 20, 3, 'b') +
      rectangulo(18, 64, 64, 18, 3, 'b') +
      circulo(30, 27, 6, 'c1') +
      rectangulo(44, 21, 12, 13, 3, 'c3') +
      circulo(70, 27, 6, 'c2') +
      rectangulo(24, 46, 10, 13, 3, 'c2') +
      circulo(50, 52, 6, 'c3') +
      rectangulo(64, 46, 12, 13, 3, 'c1') +
      circulo(32, 74, 5, 'c3') +
      circulo(50, 74, 5, 'c1') +
      circulo(68, 74, 5, 'c2') +
      adorno(27, 24),
    mostrador:
      trazo('M22 38 V25 Q22 18 30 18 Q38 18 38 25 V38Z', 'g') +
      rectangulo(24, 13, 12, 6, 2, 'c3') +
      rectangulo(58, 22, 26, 17, 3, 'c2') +
      rectangulo(62, 13, 18, 11, 2, 'b') +
      rectangulo(8, 46, 84, 42, 6, 'w') +
      rectangulo(4, 38, 92, 11, 4, 'w2') +
      rectangulo(18, 57, 64, 22, 5, 'c1') +
      trazo('M50 60l2.6 5.4 5.9.7-4.4 4 1.2 5.8-5.3-3-5.3 3 1.2-5.8-4.4-4 5.9-.7z', 'c3') +
      adorno(14, 42),
    barril:
      trazo('M22 14 Q8 51 22 88 H78 Q92 51 78 14Z', 'w') +
      trazo('M16 36 H84 M16 68 H84', 'n2') +
      trazo('M38 16 Q32 51 38 86 M62 16 Q68 51 62 86', 'n') +
      elipse(50, 14, 28, 7, 'w2') +
      adorno(30, 26),
    cofre:
      trazo('M14 48 Q14 18 50 18 Q86 18 86 48Z', 'c1') +
      rectangulo(14, 46, 72, 42, 5, 'w') +
      trazo('M30 20 V86 M70 20 V86', 'n') +
      rectangulo(43, 40, 14, 17, 3, 'c3') +
      circulo(50, 48, 2.2, 'k') +
      adorno(24, 30),
    farol:
      circulo(50, 29, 25, 'glow') +
      rectangulo(47, 42, 6, 44, 2, 'w2') +
      trazo('M32 88 Q50 74 68 88Z', 'w2') +
      trazo('M34 14 H66 L61 44 H39Z', 'c3') +
      trazo('M50 15 V43', 'n') +
      trazo('M28 15 Q50 -2 72 15Z', 'c1') +
      circulo(50, 4, 3, 'c2') +
      adorno(41, 22),
    maceta:
      trazo('M50 56 Q26 42 32 14 Q52 28 50 56Z', 'v') +
      trazo('M50 56 Q74 42 70 10 Q50 26 50 56Z', 'v') +
      trazo('M50 56 Q42 30 50 6 Q59 30 50 56Z', 'v2') +
      circulo(50, 24, 5, 'c3') +
      trazo('M30 60 H70 L64 88 H36Z', 'c1') +
      rectangulo(26, 53, 48, 10, 4, 'c2') +
      adorno(36, 70),
    caldero:
      circulo(38, 22, 5, 'v2') +
      circulo(60, 14, 4, 'v2') +
      circulo(52, 28, 3, 'v2') +
      trazo('M16 40 Q8 88 50 88 Q92 88 84 40Z', 'k2') +
      elipse(50, 40, 37, 9, 'c2') +
      elipse(50, 40, 28, 5, 'v') +
      trazo('M26 86 L22 90 M74 86 L78 90', 'n2') +
      adorno(26, 56),
    canasta:
      trazo('M24 52 Q50 4 76 52', 'n2') +
      circulo(36, 46, 10, 'c1') +
      circulo(57, 42, 11, 'c3') +
      circulo(73, 48, 8, 'c2') +
      trazo('M12 50 H88 L79 88 H21Z', 'w') +
      trazo('M17 62 H83 M20 75 H80 M36 51 L40 87 M64 51 L60 87', 'n') +
      adorno(30, 42),
    juguetes:
      circulo(38, 20, 6, 'w') +
      circulo(62, 20, 6, 'w') +
      circulo(50, 32, 15, 'w') +
      elipse(50, 37, 6, 4.4, 'b') +
      circulo(44, 29, 1.8, 'k') +
      circulo(56, 29, 1.8, 'k') +
      rectangulo(12, 44, 76, 44, 7, 'c1') +
      rectangulo(8, 38, 84, 11, 4, 'c2') +
      trazo('M50 54l3.4 7 7.6.9-5.7 5.2 1.5 7.5-6.8-3.9-6.8 3.9 1.5-7.5-5.7-5.2 7.6-.9z', 'c3') +
      adorno(20, 56),
    vitrina:
      rectangulo(12, 18, 76, 70, 6, 'w') +
      rectangulo(18, 24, 64, 42, 4, 'g') +
      trazo('M26 62 Q26 42 38 42 Q50 42 50 62Z', 'c1') +
      trazo('M32 60 V46 M38 60 V43 M44 60 V46', 'n') +
      circulo(66, 53, 8, 'b') +
      adorno(63, 50) +
      rectangulo(18, 70, 64, 12, 3, 'w2') +
      circulo(50, 76, 2.6, 'c3') +
      trazo('M24 30 L34 26', 's2'),
    ancla:
      luz('M50 24 V78 M34 36 H66 M20 58 Q24 84 50 80 Q76 84 80 58') +
      circulo(50, 15, 8, 'n2') +
      trazo('M14 62 L20 52 L28 60Z', 'c2') +
      trazo('M86 62 L80 52 L72 60Z', 'c2'),
    anfora:
      trazo('M36 26 Q18 26 26 44 M64 26 Q82 26 74 44', 'n2') +
      trazo('M38 12 H62 Q60 26 70 36 Q88 58 66 88 H34 Q12 58 30 36 Q40 26 38 12Z', 'c1') +
      trazo('M23 54 Q50 64 77 54', 'n') +
      trazo('M28 68 l7 -6 7 6 8 -6 8 6 7 -6 7 6', 'n') +
      rectangulo(35, 8, 30, 7, 3, 'c3') +
      adorno(32, 44),
    escudos:
      rectangulo(8, 12, 84, 9, 4, 'w2') +
      rectangulo(10, 14, 7, 74, 3, 'w2') +
      rectangulo(83, 14, 7, 74, 3, 'w2') +
      trazo('M22 28 H46 V48 Q46 62 34 68 Q22 62 22 48Z', 'c1') +
      circulo(34, 45, 6, 'c3') +
      trazo('M54 28 H78 V48 Q78 62 66 68 Q54 62 54 48Z', 'c3') +
      trazo('M66 34 V62 M56 44 H76', 'n') +
      trazo('M6 88 H21 M79 88 H94', 'n2') +
      adorno(27, 34),
    muneco:
      circulo(50, 66, 22, 'b') +
      circulo(50, 34, 15, 'b') +
      trazo('M36 44 Q50 52 64 44 L66 51 Q50 60 34 51Z', 'c1') +
      trazo('M60 50 L68 66 L60 68Z', 'c1') +
      rectangulo(38, 8, 24, 14, 3, 'c2') +
      rectangulo(32, 20, 36, 5, 2, 'c2') +
      circulo(45, 32, 1.9, 'k') +
      circulo(55, 32, 1.9, 'k') +
      trazo('M50 36 L62 39 L50 41Z', 'c3') +
      circulo(50, 62, 2, 'k') +
      circulo(50, 72, 2, 'k') +
      adorno(40, 58),
    seta:
      trazo('M38 54 Q32 88 40 88 H60 Q68 88 62 54Z', 'b') +
      trazo('M8 56 Q10 16 50 16 Q90 16 92 56 Q50 68 8 56Z', 'c1') +
      circulo(30, 38, 6, 'b') +
      circulo(54, 30, 8, 'b') +
      circulo(74, 44, 5, 'b') +
      circulo(44, 50, 3.4, 'b') +
      adorno(22, 34),
  };
})();

const MUEBLES_DE_TIENDA = {
  clasica: ['estante', 'mostrador'],
  marea: ['vitrina', 'ancla'],
  corsaria: ['barril', 'cofre'],
  sombras: ['maceta', 'farol'],
  peluche: ['juguetes', 'canasta'],
  faroles: ['farol', 'anfora'],
  sierpe: ['anfora', 'vitrina'],
  embrujado: ['caldero', 'farol'],
  hadas: ['seta', 'maceta'],
  ciudadela: ['escudos', 'barril'],
  escudos: ['escudos', 'cofre'],
  desierto: ['anfora', 'canasta'],
  nevada: ['muneco', 'estante'],
};

function muebleDeTienda(cual, clase) {
  return `<svg class="mueble ${clase}" viewBox="0 -4 100 96" aria-hidden="true" focusable="false">${TRAZOS_DE_MUEBLES[cual]}</svg>`;
}

function toldoDeTienda(forma) {
  let html = '';
  let cuenta;
  for (cuenta = 0; cuenta < 20; cuenta++) {
    html += `<path d="M${cuenta * 20} 0 H${cuenta * 20 + 20} V14 ${forma === 1 ? `L${cuenta * 20 + 10} 26Z` : forma === 2 ? `V20 H${cuenta * 20}Z` : `Q${cuenta * 20 + 10} 30 ${cuenta * 20} 14Z`}" class="${cuenta % 2 ? 'b' : 'c1'}"/>`;
  }
  return `<svg class="toldo" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">${html}</svg>`;
}

export function ponElLetreroDeLaTienda() {
  const tiendaDyn = busca('#tienda-dyn');
  const dueno = consulta.get('u') || cuentaId;
  const suPartida = dueno === cuentaId ? partida : leePartidaDe(dueno) || {};
  const tienda = suPartida && suPartida.tienda;
  if (!!tiendaDyn && !!tienda && !busca('.letrero-mio')) {
    const prev = consulta.get('prev');
    const diseno = MUEBLES_DE_TIENDA[prev] ? prev : MUEBLES_DE_TIENDA[tienda.diseno] ? tienda.diseno : 'clasica';
    const lugar = Object.keys(MUEBLES_DE_TIENDA).indexOf(diseno);
    tiendaDyn.insertAdjacentHTML(
      'afterbegin',
      `<div class="escaparate" data-diseno="${diseno}">${toldoDeTienda(lugar % 3)}<div class="letrero-mio"><span>${escapa(tienda.nombre || 'Mi tienda')}</span></div>${muebleDeTienda(MUEBLES_DE_TIENDA[diseno][0], 'm1')}${muebleDeTienda(MUEBLES_DE_TIENDA[diseno][1], 'm2')}<i class="tapete"></i></div>`,
    );
  }
}
