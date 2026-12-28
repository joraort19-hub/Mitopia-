/* Comprar en las tiendas, los encargos de los tenderos y el vendedor ambulante. */
import { cuentas } from '../cuenta/cuentas.js';
import { escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { COMIDAS_ESPECIALES } from '../mitpet/cuidados.js';
import { almacen } from '../nucleo/almacen.js';
import { busca, escapa } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { consulta, DATOS, PAGINA, QUIETO } from '../nucleo/pagina.js';
import { claveDelDia, claveDeTurno, enHorasYMinutos, faltaParaElTurno } from '../nucleo/tiempo.js';
import { comidaAlAzar, da, guardaEnLaMochila, icono, quita, regalaObjetoDeColeccion } from '../partida/objetos.js';
import { llaveDePartida, partida } from '../partida/partida.js';
import { nombreDelDiseno } from './disenos-de-tienda.js';
import { compraEnTienda, piezasEnVenta, precioDeHoy, surtido } from './surtido.js';
import { gasta, vigente } from '../pociones/estado.js';

export function compra(datos) {
  const tipo = datos.get('t');
  const id = datos.get('id');
  const tienda = datos.get('tienda') || '';
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : tipo === 'com' ? DATOS.com : tipo === 'pin' ? DATOS.pin : {})[id];
  const impedimento = surtido.reglas.impide(tienda, tipo, id);
  if (impedimento) {
    return [impedimento, 1];
  }
  const monto = precioDeHoy(tipo, id);
  if (tipo === 'acc' && partida.owned.indexOf(id) >= 0) {
    return [`Ya tienes ${objeto[0]}.`, 1];
  }
  if (piezasEnVenta(tienda, id, tipo) <= 0) {
    return ['¡Agotado! Vuelve después del próximo reabastecimiento.', 1];
  }
  if (partida.coins < monto) {
    return [`Te faltan ${miles(monto - partida.coins)} Mitopuntos para ${objeto[0]}.`, 1];
  }
  compraEnTienda(monto);
  da(partida, `${tipo}:${id}`);
  const clave = claveDeTurno();
  const compras = partida.clasico.compras;
  compras[clave] = compras[clave] || {};
  compras[clave][`${tienda}|${id}`] = (compras[clave][`${tienda}|${id}`] | 0) + 1;
  partida.stats.compras = (partida.stats.compras | 0) + 1;
  const rebaja = surtido.reglas.precio(tipo, id) - monto;
  if (rebaja) gasta('marchante');
  return [
    `Compraste ${objeto[0]} por ${miles(monto)} Mitopuntos.${rebaja ? ` Pásele, Marchante te ahorró ${miles(rebaja)}.` : ''}`,
    0,
    null,
    {
      dlg: 'ok',
      t: tipo,
      id: id,
    },
  ];
}

export function pintaReabastecimiento() {
  const relojRestock = busca('#reloj-restock');
  if (relojRestock) {
    function actualiza() {
      relojRestock.innerHTML = `⏰ Próximo reabastecimiento en <b>${enHorasYMinutos(faltaParaElTurno())}</b>.`;
    }
    actualiza();
    setInterval(actualiza, 30000);
  }
}

export function pintaTiendas() {
  const tiendasDyn = busca('#tiendas-dyn');
  if (tiendasDyn) {
    const lasCuentas = cuentas();
    const lista = [];
    for (const clave in lasCuentas) {
      const suPartida = almacen.get(llaveDePartida(clave), null);
      if (suPartida && suPartida.tienda) {
        lista.push([clave, lasCuentas[clave].nick, suPartida.tienda, suPartida]);
      }
    }
    let html = `${surtido.retratos('isla')}<p class="centro"><a class="btn azul" href="biblia.html?ver=tiendas">Todas las tiendas, tierra por tierra</a></p>`;
    html += `<div class="caja"><h2>Tiendas de jugadores (${lista.length})</h2><div class="in">${
      lista.length
        ? `<table class="tabla"><tr><th>Tienda</th><th>De quién es</th><th>Diseño</th><th>Objetos</th></tr>${lista
            .map(uno => {
              let cuenta = 0;
              for (const clave in uno[2].stock) {
                cuenta += uno[2].stock[clave].n;
              }
              return `<tr><td><a href="tienda.html?u=${encodeURIComponent(uno[0])}">${escapa(uno[2].nombre)}</a></td><td>${escapa(uno[1])}${uno[0] === cuentaId ? ' <span class="etiq">tú</span>' : ''}</td><td>${escapa(nombreDelDiseno(uno[2].diseno))}</td><td class="n">${cuenta}</td></tr>`;
            })
            .join('')}</table>`
        : '<p>Nadie ha abierto una tienda todavía.</p>'
    }${cuentaId && !partida.tienda ? '<p><a class="btn verde-b" href="tienda-editar.html">Abrir mi tienda</a></p>' : ''}</div></div>`;
    tiendasDyn.innerHTML = html;
  }
}

export function hablaElTendero() {
  const interior = busca('.interior');
  if (interior) {
    try {
      const datos = JSON.parse(interior.dataset.frases || '[]');
      if (datos.length) {
        const frase = busca('.frase', interior);
        if (frase) {
          frase.textContent = datos[Math.floor(Math.random() * datos.length)];
        }
      }
    } catch (error) {}
    const ten = busca('.ten', interior);
    if (ten) {
      setTimeout(() => {
        ten.style.setProperty('--k', 0);
      }, 1600);
      ten.addEventListener('mouseenter', () => {
        ten.style.setProperty('--k', 1);
      });
      ten.addEventListener('mouseleave', () => {
        ten.style.setProperty('--k', 0);
      });
    }
  }
}

export function entregaElEncargo(datos) {
  const avance = partida.clasico;
  const encargo = encargoDeHoy(datos.get('t') || PAGINA);
  if (!encargo) {
    return ['Hoy no hay encargo aquí.', 1];
  }
  avance.encargos = avance.encargos || {};
  if (avance.encargos[encargo.k]) {
    return ['Ya entregaste el encargo de hoy.', 1];
  }
  const entrega = loQueSeEntrega(encargo.id);
  if (!entrega) {
    return [`No tienes ${DATOS.com[encargo.id][0]} en tu mochila.`, 1];
  }
  quita(partida, `com:${entrega}`);
  if (entrega !== encargo.id) gasta('trueque');
  avance.encargos[encargo.k] = 1;
  const regalo = regalaObjetoDeColeccion();
  if (regalo) {
    escribeEnElDiario('Cumplimos un encargo.');
    return [`¡Justo lo que necesitaba! A cambio te regalo ${regalo}, que no se vende en ninguna tienda.`];
  } else {
    partida.coins += 15000;
    return ['¡Gracias! Como ya tienes toda la colección, te doy 15,000 Mitopuntos.'];
  }
}

export function compraAlVendedor(datos) {
  const oferta = vendedorAmbulante();
  if (!oferta || String(datos.get('v')) !== String(oferta.v)) {
    return ['El vendedor ambulante ya se fue. Volverá cuando menos lo esperes.', 1];
  }
  const avance = partida.clasico;
  if (avance.ambu === oferta.v) {
    return ['Ya le compraste en esta visita.', 1];
  } else if (partida.coins < oferta.p) {
    return ['Te faltan Mitopuntos para esa oferta.', 1];
  } else {
    partida.coins -= oferta.p;
    guardaEnLaMochila(oferta.id);
    avance.ambu = oferta.v;
    return [`Compraste ${DATOS.com[oferta.id][0]} por ${miles(oferta.p)} Mitopuntos, a mitad de precio.`];
  }
}

/* Con qué se paga un encargo: con lo que pidió el tendero o, con «Trueque de Marea», con la comida más barata que
   tengas. Las especiales y los pedazos de los platillos gigantes no se tocan. */
function loQueSeEntrega(pide) {
  if (partida.inv[pide] > 0) return pide;
  if (!vigente('trueque')) return '';
  const [barata] = Object.keys(partida.inv)
    .filter(id => partida.inv[id] > 0 && DATOS.com[id] && !COMIDAS_ESPECIALES[id] && !id.startsWith('pz_'))
    .sort((una, otra) => DATOS.com[una][5] - DATOS.com[otra][5]);
  return barata || '';
}

function encargoDeHoy(clave) {
  const datos = {
    mercado: 1,
    boutique: 1,
    bazar: 1,
    pinceles: 1,
  };
  if (!datos[clave]) {
    return null;
  }
  const comida = comidaAlAzar(azarDe(`encargo${clave}${claveDelDia()}`), comida => {
    const tiendas = surtido.reglas.donde('com', comida);
    return tiendas.length && tiendas.indexOf(clave) < 0;
  });
  return {
    id: comida,
    k: `${clave}:${claveDelDia()}`,
    t: clave,
  };
}

function vendedorAmbulante() {
  const entero = Math.floor(Date.now() / 600000);
  const azar = azarDe(`ambu${entero}`);
  if (azar() > 0.17) {
    return null;
  }
  const comida = comidaAlAzar(azar);
  return {
    v: entero,
    id: comida,
    p: Math.max(1, Math.round(DATOS.com[comida][5] / 2)),
    fin: (entero + 1) * 600000,
  };
}

export function pintaElEncargo() {
  const suEncargo = encargoDeHoy(PAGINA);
  const encargo = busca('#encargo');
  if (!!suEncargo && !!encargo && !!cuentaId) {
    const avance = partida.clasico;
    const entregado = (avance.encargos || {})[suEncargo.k];
    const elemento = busca('.interior .dice b');
    const entrega = loQueSeEntrega(suEncargo.id);
    const cumple = !!entrega;
    encargo.outerHTML = `<div class="encargo${entregado ? ' hecho' : ''}" id="encargo">${icono('com', suEncargo.id, 40)}<p><b>Encargo de ${escapa(elemento ? elemento.textContent : 'la tienda')}:</b> ${entregado ? '¡Gracias por traérmelo! Mañana te pido otra cosa.' : `«¿Me consigues <b>${escapa(DATOS.com[suEncargo.id][0])}</b>? Te lo cambio por algo que no se vende.»<br><small>Se vende en ${surtido.enlaces('com', suEncargo.id)}.</small>${cumple && entrega !== suEncargo.id ? `<br><small>Con Trueque de Marea te lo acepta por <b>${escapa(DATOS.com[entrega][0])}</b>.</small>` : ''}`}</p>${entregado ? '' : cumple ? `<a class="btn chico verde-b" href="${location.pathname.split('/').pop()}?accion=encargo&t=${PAGINA}">Entregar</a>` : `<a class="btn chico gris" href="${surtido.reglas.direccion(surtido.reglas.donde('com', suEncargo.id)[0])}">Buscarlo</a>`}</div>`;
  }
}

export function ponAlVendedor() {
  if (!!cuentaId && PAGINA !== 'entrar' && !/juego-/.test(location.pathname)) {
    const oferta = vendedorAmbulante();
    if (!!oferta && partida.clasico.ambu !== oferta.v && !busca('#ambulante')) {
      const texto = location.pathname.split('/').pop() || 'index.html';
      busca('#contenido').insertAdjacentHTML(
        'afterbegin',
        `<aside id="ambulante" aria-label="Vendedor ambulante"><button type="button" aria-label="Cerrar">×</button>${icono('com', oferta.id, 48)}<p><b>¡Vendedor ambulante!</b><br>${escapa(DATOS.com[oferta.id][0])} a mitad de precio: <b>${miles(oferta.p)} MP</b><br><small>Se va en <span id="ambu-t"></span></small></p><a class="btn chico verde-b" href="${texto}?accion=ambulante&v=${oferta.v}">Comprar</a></aside>`,
      );
      const ambulante = busca('#ambulante');
      const ambuT = busca('#ambu-t');
      function pinta() {
        const tope = Math.max(0, Math.round((oferta.fin - Date.now()) / 1000));
        ambuT.textContent = `${Math.floor(tope / 60)}:${`0${tope % 60}`.slice(-2)}`;
        if (!tope) {
          ambulante.remove();
          clearInterval(reloj);
        }
      }
      const reloj = setInterval(pinta, 1000);
      pinta();
      busca('button', ambulante).addEventListener('click', () => {
        ambulante.remove();
        clearInterval(reloj);
      });
    }
  }
}

export function anotaLaCompraRegional(respuesta, datos) {
  const tienda = datos.get('tienda') || '';
  if (tienda.indexOf('r:') === 0) {
    const avance = partida.clasico;
    avance.compReg = avance.compReg || {};
    const accesorio = (DATOS.acc || {})[datos.get('id')];
    if (accesorio) {
      avance.compReg[tienda.slice(2)] = accesorio[0];
    }
  }
}

export function gestosDelTendero() {
  const ten = busca('.interior .ten');
  if (ten) {
    function pasa(boton, sentido) {
      ten.style.setProperty('--k', boton);
      ten.dataset.gesto = boton;
      clearTimeout(ten.__g);
      if (sentido) {
        ten.__g = setTimeout(() => {
          ten.style.setProperty('--k', 0);
          ten.dataset.gesto = 0;
        }, sentido);
      }
    }
    document.addEventListener(
      'mouseover',
      evento => {
        const cercano = evento.target.closest && evento.target.closest('.tarjeta.comprable');
        if (!!cercano && cercano !== ten.__c) {
          ten.__c = cercano;
          pasa(cercano.classList.contains('agotado') ? 6 : +cercano.dataset.rz >= 3 ? 2 : 3, 1800);
        }
      },
      {
        passive: true,
      },
    );
    document.addEventListener('focusin', evento => {
      const cercano = evento.target.closest && evento.target.closest('.tarjeta.comprable');
      if (cercano) {
        pasa(cercano.classList.contains('agotado') ? 6 : 3, 1800);
      }
    });
    setInterval(() => {
      if (!document.hidden && !ten.__c && !QUIETO) {
        pasa([7, 5, 0][Math.floor(Math.random() * 3)], 2200);
      }
      ten.__c = null;
    }, 7000);
    if (consulta.get('dlg') === 'ok') {
      pasa(5, 2600);
    }
  }
}
