/* Cómo se ven los objetos en las tiendas: su tarjeta, su rareza y cuántos quedan. */
import { atiendeLasLupas, ponLasLupas } from './lupa.js';
import { cuentaId } from '../cuenta/sesion.js';
import { piezasEnVenta, surtido } from './surtido.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS, enEstaPagina, estaPagina, nombreDeRango } from '../nucleo/pagina.js';
import { enHorasYMinutos, faltaParaElTurno } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { icono, nivelPorNombre, pieza } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

export function preparaLasTarjetas() {
  todos('.tarjeta.comprable').forEach(preparaLaTarjeta);
  atiendeLosClicsDeLasTarjetas();
  diCuandoSeReabastece();
  ponLasLupas();
}

export function tarjetaDeObjeto(tipo, id, tienda, precio, piezas, nota) {
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : tipo === 'com' ? DATOS.com : DATOS.pin)[id];
  if (objeto) {
    return `<div class="tarjeta de-objeto comprable" data-t="${tipo}"${tipo === 'acc' ? ` data-rz="${nivelPorNombre(objeto[3])}"` : ''} data-id="${escapa(id)}" data-p="${precio}" data-tienda="${escapa(tienda)}" data-n="${escapa(objeto[0])}"${piezas != null ? ` data-n_="${piezas}"` : ''} tabindex="0" role="button" aria-label="Comprar ${escapa(objeto[0])} por ${miles(precio)} Mitopuntos">${pieza(tipo, id)}<b>${escapa(objeto[0])}</b><small>${escapa(nota ?? (tipo === 'acc' ? nombreDeRango(objeto[1]) : ''))}</small><small class="exist"> </small><span class="precio">${miles(precio)} MP</span></div>`;
  } else {
    return '';
  }
}

export function ponLosTrazos() {
  todos('.tarjeta[data-t=pin]').forEach(elemento => {
    const color = (DATOS.pinc || {})[elemento.dataset.id];
    if (color && !busca('.trazo', elemento)) {
      elemento.insertAdjacentHTML(
        'beforeend',
        `<span class="trazo" style="--c:${color}" title="Color del pincel"></span>`,
      );
    }
  });
}

export function ponLoMasRaro() {
  const interior = busca('.interior');
  const elementos = todos('.tarjeta.comprable[data-rz]:not(.agotado)');
  if (!!interior && !!elementos.length && !busca('.lo-mas-raro')) {
    const elemento = elementos
      .slice()
      .sort((una, otra) => otra.dataset.rz - una.dataset.rz || (una.dataset.id < otra.dataset.id ? -1 : 1))[0];
    if (!(+elemento.dataset.rz < 2)) {
      interior.insertAdjacentHTML(
        'afterend',
        `<a href="#" class="lo-mas-raro">${icono(elemento.dataset.t, elemento.dataset.id, 56)}<span><small>Lo más raro de hoy</small><b>${escapa(elemento.dataset.n)}</b></span></a>`,
      );
      busca('.lo-mas-raro').addEventListener('click', evento => {
        evento.preventDefault();
        elemento.click();
      });
    }
  }
}

function atiendeLosClicsDeLasTarjetas() {
  atiendeLasLupas();
  document.addEventListener('click', evento => {
    const cercano = evento.target.closest && evento.target.closest('.tarjeta.comprable');
    if (cercano && cercano.__go && !evento.target.closest('[data-lupa]')) {
      cercano.__go();
    }
  });
  document.addEventListener('keydown', evento => {
    const tocado = evento.target;
    if (
      (evento.key === 'Enter' || evento.key === ' ') &&
      tocado.classList &&
      tocado.classList.contains('comprable') &&
      tocado.__go
    ) {
      evento.preventDefault();
      tocado.__go();
    }
  });
}

function pideConfirmarLaCompra(tarjeta, tipo, id, precio) {
  if (!cuentaId) {
    ventana({
      titulo: 'Necesitas una cuenta',
      texto: 'Entra o crea tu cuenta para comprar.',
      botones: [
        {
          txt: 'Cancelar',
          cls: '',
        },
        {
          txt: 'Entrar',
          cls: 'verde-b',
          href: `entrar.html?volver=${encodeURIComponent(surtido.regreso() ? enEstaPagina(surtido.regreso()) : estaPagina())}`,
        },
      ],
    });
    return;
  }
  if (tarjeta.classList.contains('agotado')) {
    ventana({
      titulo: '¡Lo sentimos!',
      pieza: [tipo, id],
      nombre: tarjeta.dataset.n,
      texto: `Este objeto está agotado. La tienda se reabastece en ${enHorasYMinutos(faltaParaElTurno())}.`,
    });
    return;
  }
  const numero = +tarjeta.dataset.p;
  const texto =
    precio.indexOf('u:') === 0
      ? `tienda.html?u=${encodeURIComponent(precio.slice(2))}&accion=comprar_jugador&k=${encodeURIComponent(`${tipo}:${id}`)}`
      : enEstaPagina(
          `accion=comprar&t=${tipo}&id=${encodeURIComponent(id)}&tienda=${encodeURIComponent(precio)}&${surtido.regreso()}`,
        );
  ventana({
    titulo: 'Confirmar compra',
    pieza: [tipo, id],
    nombre: tarjeta.dataset.n,
    precio: numero,
    texto:
      partida.coins < numero
        ? `Te faltan ${miles(numero - partida.coins)} Mitopuntos.`
        : '¿Seguro que quieres comprar este objeto?',
    botones: [
      {
        txt: 'Cancelar',
        cls: '',
      },
      partida.coins < numero
        ? {
            txt: 'Ir al banco',
            cls: 'azul',
            href: 'banco.html',
          }
        : {
            txt: 'Comprar',
            cls: 'verde-b',
            href: texto,
          },
    ],
  });
}

function preparaLaTarjeta(elemento) {
  const tipo = elemento.dataset.t;
  const id = elemento.dataset.id;
  const tienda = elemento.dataset.tienda;
  const exist = busca('.exist', elemento);
  const numero = tienda.indexOf('u:') === 0 ? +elemento.dataset.n_ || 0 : piezasEnVenta(tienda, id, tipo);
  if (exist) {
    exist.textContent = numero > 1 ? `${numero} en existencia` : numero === 1 ? '¡Queda 1!' : 'Agotado';
    exist.classList.toggle('ultima', numero === 1);
  }
  if (numero <= 0) {
    elemento.classList.add('agotado');
  }
  if (cuentaId && tipo === 'acc' && partida.owned.indexOf(id) >= 0) {
    elemento.insertAdjacentHTML('afterbegin', '<span class="sello">Tuyo</span>');
    elemento.classList.remove('comprable');
    elemento.removeAttribute('role');
    return;
  }
  elemento.__go = () => {
    pideConfirmarLaCompra(elemento, tipo, id, tienda);
  };
}

function diCuandoSeReabastece() {
  const elementos = todos('.restock');
  if (!elementos.length) {
    return;
  }
  function actualiza() {
    elementos.forEach(elemento => {
      elemento.textContent = `próximo reabastecimiento en ${enHorasYMinutos(faltaParaElTurno())}`;
    });
  }
  actualiza();
  setInterval(actualiza, 30000);
}
