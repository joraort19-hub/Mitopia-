/* Cómo se ven los objetos en tiendas y estantes: su tarjeta, su rareza, su insignia y su etiqueta. */
import { cuentaId } from '../cuenta/sesion.js';
import { piezasEnVenta, surtido } from './surtido.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { CUAL, DATOS, nombreDeRango, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia, enHorasYMinutos, faltaParaElTurno } from '../nucleo/tiempo.js';
import { ventana, ventanaDeCerca } from '../nucleo/ventanas.js';
import { icono, nivelPorNombre } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

export function preparaLasTarjetas() {
  todos('.tarjeta.comprable').forEach(preparaLaTarjeta);
  atiendeLosClicsDeLasTarjetas();
  diCuandoSeReabastece();
  todos('.tarjeta[data-t][data-id]').forEach(ponLaLupa);
  llenaElEstante();
}

export function tarjetaDeObjeto(tipo, id, tienda, precio, piezas, nota) {
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : tipo === 'com' ? DATOS.com : DATOS.pin)[id];
  if (objeto) {
    return `<div class="tarjeta comprable" data-t="${tipo}"${tipo === 'acc' ? ` data-rz="${nivelPorNombre(objeto[3])}"` : ''} data-id="${escapa(id)}" data-p="${precio}" data-tienda="${escapa(tienda)}" data-n="${escapa(objeto[0])}"${piezas != null ? ` data-n_="${piezas}"` : ''} tabindex="0" role="button" aria-label="Comprar ${escapa(objeto[0])} por ${miles(precio)} Mitopuntos"><div class="marco-obj">${icono(tipo, id, 76)}</div><b>${escapa(objeto[0])}</b><small>${escapa(nota ?? (tipo === 'acc' ? nombreDeRango(objeto[1]) : ''))}</small><small class="exist"> </small><span class="precio">${miles(precio)} MP</span></div>`;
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
  if (!!interior && !!elementos.length && !busca('.vitrina-dia')) {
    const elemento = elementos
      .slice()
      .sort((una, otra) => otra.dataset.rz - una.dataset.rz || (una.dataset.id < otra.dataset.id ? -1 : 1))[0];
    if (!(+elemento.dataset.rz < 2)) {
      interior.insertAdjacentHTML(
        'beforeend',
        `<a href="#" class="vitrina-dia" title="El más raro de hoy: ${escapa(elemento.dataset.n)}"><small>Lo más raro de hoy</small>${iconoDeTarjeta(elemento, 64)}</a>`,
      );
      busca('.vitrina-dia').addEventListener('click', evento => {
        evento.preventDefault();
        elemento.click();
      });
    }
  }
}

export function ponLasInsignias() {
  if (cuentaId) {
    todos('.tarjeta.comprable').forEach(elemento => {
      if (!busca('.ins', elemento)) {
        let html = '';
        if (elemento.dataset.t === 'acc' && partida.owned.indexOf(elemento.dataset.id) >= 0) {
          html = '<span class="ins tuyo">Tuyo</span>';
        } else if (+elemento.dataset.rz >= 3) {
          html = '<span class="ins raro">Raro</span>';
        } else {
          const exist = busca('.exist', elemento);
          if (exist && /\b1\b/.test(exist.textContent) && /queda/i.test(exist.textContent)) {
            html = '<span class="ins ultimo">Último</span>';
          }
        }
        if (html) {
          elemento.insertAdjacentHTML('afterbegin', html);
        }
      }
    });
  }
}

export function etiquetaElEstante() {
  todos('#estante a').forEach(elemento => {
    if (!busca('.etq-p', elemento)) {
      const ico = busca('.ico', elemento);
      const atributo = ico && ico.getAttribute('aria-label');
      const boton = atributo && todos('.tarjeta.comprable').filter(elemento => elemento.dataset.n === atributo)[0];
      if (boton) {
        elemento.insertAdjacentHTML('beforeend', `<small class="etq-p">${miles(+boton.dataset.p)} MP</small>`);
      }
    }
  });
}

export function adornaElEstante() {
  const interior = busca('.interior');
  if (PAGINA === 'boutique' && !!CUAL && !!interior && !busca('.deco-ran', interior)) {
    const texto = `r${CUAL}`;
    interior.insertAdjacentHTML(
      'afterbegin',
      ['d1', 'd2', 'd3'].map(cada => `<i class="ic ic-${texto} deco-ran ${cada}"></i>`).join(''),
    );
  }
}

export function ponLaVajilla() {
  todos('.tarjeta[data-t=com]').forEach(elemento => {
    const texto = (elemento.dataset.n || '').toLowerCase();
    elemento.dataset.v = /sopa|caldo|pozole|ramen|guiso|ensalada|cereal|arroz|helado/.test(texto)
      ? 'cuenco'
      : /tamal|elote|maíz|maiz|taco|quesadilla|tortilla/.test(texto)
        ? 'hoja'
        : /atole|chocolate|jugo|agua|té|te |café|cafe|leche|malteada|ponche|refresco|limonada/.test(texto)
          ? 'jarrito'
          : 'plato';
  });
}

function iconoDeTarjeta(tarjeta, ancho) {
  const ico = busca('.marco-obj .ico', tarjeta);
  if (!ico || ico.style.backgroundImage.indexOf('/r-') < 0) {
    return icono(tarjeta.dataset.t, tarjeta.dataset.id, ancho);
  }
  const escala = ancho / (parseFloat(ico.style.width) || 76);
  return `<span class="ico" role="img" aria-label="${escapa(tarjeta.dataset.n || '')}" style="width:${ancho}px;height:${ancho}px;background-image:${ico.style.backgroundImage.replace(/"/g, "'")};background-size:${parseFloat(ico.style.backgroundSize) * escala}px auto;background-position:${ico.style.backgroundPosition
    .split(' ')
    .map(parte => `${parseFloat(parte) * escala}px`)
    .join(' ')}"></span>`;
}

function atiendeLosClicsDeLasTarjetas() {
  document.addEventListener('click', evento => {
    const cercano = evento.target.closest && evento.target.closest('.tarjeta.comprable');
    if (cercano && cercano.__go) {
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
          href: `entrar.html?volver=${encodeURIComponent(location.pathname.split('/').pop() + surtido.regreso().replace('&', '?'))}`,
        },
      ],
    });
    return;
  }
  if (tarjeta.classList.contains('agotado')) {
    ventana({
      titulo: '¡Lo sentimos!',
      icono: busca('.marco-obj', tarjeta).innerHTML,
      nombre: tarjeta.dataset.n,
      texto: `Este objeto está agotado. La tienda se reabastece en ${enHorasYMinutos(faltaParaElTurno())}.`,
    });
    return;
  }
  const numero = +tarjeta.dataset.p;
  const texto =
    precio.indexOf('u:') === 0
      ? `tienda.html?u=${encodeURIComponent(precio.slice(2))}&accion=comprar_jugador&k=${encodeURIComponent(`${tipo}:${id}`)}`
      : `${location.pathname.split('/').pop()}?accion=comprar&t=${tipo}&id=${encodeURIComponent(id)}&tienda=${encodeURIComponent(precio)}${surtido.regreso()}`;
  ventana({
    titulo: 'Confirmar compra',
    icono: busca('.marco-obj', tarjeta).innerHTML,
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
    exist.textContent = numero > 0 ? `${numero} en existencia` : 'Agotado';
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

function ponLaLupa(elemento) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'ver';
  boton.setAttribute('aria-label', `Ver de cerca ${elemento.dataset.n || ''}`);
  boton.innerHTML = signo('lupa');
  boton.addEventListener('click', evento => {
    evento.stopPropagation();
    ventanaDeCerca(elemento.dataset.t, elemento.dataset.id);
  });
  boton.addEventListener('keydown', evento => {
    evento.stopPropagation();
  });
  elemento.appendChild(boton);
}

function llenaElEstante() {
  const estante = busca('#estante');
  if (!estante) {
    return;
  }
  const elementos = todos('.tarjeta.comprable:not(.agotado)');
  const azar = azarDe(`estante${claveDelDia()}${PAGINA}${CUAL}`);
  const lista = [];
  for (let cuenta = 0; cuenta < 6 && elementos.length; cuenta++) {
    lista.push(elementos.splice(Math.floor(azar() * elementos.length), 1)[0]);
  }
  estante.innerHTML = lista
    .map(
      (uno, indice) =>
        `<a href="#" data-i="${indice}" title="Destacado de hoy: ${escapa(uno.dataset.n)}">${iconoDeTarjeta(uno, 56)}</a>`,
    )
    .join('');
  todos('a', estante).forEach(elemento => {
    elemento.addEventListener('click', evento => {
      evento.preventDefault();
      lista[+elemento.dataset.i].click();
    });
  });
}
