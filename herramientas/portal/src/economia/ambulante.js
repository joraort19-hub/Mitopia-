/* El vendedor ambulante: atiende en el Carrito de la suerte, en Aldea Aurora, y trae una comida a mitad de precio.
   Cambia de mercancía cuando se surten las tiendas, cada seis horas, y a cada quien le vende una. */
import { cuentaId } from '../cuenta/sesion.js';
import { busca, escapa } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { claveDeTurno, enHorasYMinutos, faltaParaElTurno } from '../nucleo/tiempo.js';
import { comidaAlAzar, guardaEnLaMochila, pieza } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

const DICHOS = [
  'Yo caminé mucho. Ahora camina la mercancía y yo la espero aquí sentado.',
  'Hoy traigo una sola cosa. Pero mírala: no necesita compañía.',
  'La campana es de quien la quiera tocar. El precio también está a la mitad para todos.',
  'Este carrito bajó solo la loma, una noche. Desde entonces no discuto con él.',
];

function loQueTrae() {
  const turno = claveDeTurno();
  const azar = azarDe(`ambu${turno}`);
  const comida = comidaAlAzar(azar);
  return {
    turno,
    comida,
    precio: Math.max(1, Math.round(DATOS.com[comida][5] / 2)),
    dicho: DICHOS[Math.floor(azar() * DICHOS.length)],
  };
}

export function compraAlVendedor(datos) {
  const { turno, comida, precio } = loQueTrae();
  if (datos.get('v') !== turno) return ['El vendedor acaba de cambiar su mercancía. Mira lo que trae ahora.', 1];
  if (partida.clasico.ambu === turno) return ['Ya le compraste. Vuelve cuando cambie su mercancía.', 1];
  if (partida.coins < precio) return [`Te faltan ${miles(precio - partida.coins)} Mitopuntos.`, 1];
  partida.coins -= precio;
  guardaEnLaMochila(comida);
  partida.clasico.ambu = turno;
  return [`Compraste ${DATOS.com[comida][0]} por ${miles(precio)} Mitopuntos, a mitad de precio.`];
}

export function pintaAmbulante() {
  const hueco = busca('#ambulante-dyn');
  if (!hueco) return;
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(hueco, 'comprarle al vendedor');
    return;
  }
  const { turno, comida, precio, dicho } = loQueTrae();
  const [nombre, , , , , normal] = DATOS.com[comida];
  const yaCompro = partida.clasico.ambu === turno;
  const boton = yaCompro
    ? '<p class="nota">Ya le compraste esta vez. ¡Gracias!</p>'
    : `<a class="btn verde-b" href="tiendas.html?hoja=ambulante&accion=ambulante&v=${turno}">Comprar por ${miles(precio)} MP</a>`;
  hueco.innerHTML = `<div class="caja ambulante"><h2>Lo que trae hoy en el carrito</h2><div class="in"><div class="tarjeta de-objeto">${pieza('com', comida)}<b>${escapa(nombre)}</b><small><s>${miles(normal)} MP</s> ${miles(precio)} MP</small></div><div class="ambulante-dice"><p>«${escapa(dicho)}»</p>${boton}<p class="mini">Cambia de mercancía en <b>${enHorasYMinutos(faltaParaElTurno())}</b>.</p></div></div></div>
<p class="centro nota">Al carrito le pintaron una rueda de la suerte. Para girarla, ve a la <a href="rueda.html">Rueda del Gran Árbol</a>: da tres vueltas al día.</p>`;
}
