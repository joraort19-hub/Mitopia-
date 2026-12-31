/* El banco: depósitos, retiros, intereses y la gráfica del saldo. */
import { cuentaId } from '../cuenta/sesion.js';
import { anotaEnElLibro, diceElInteres, interesDe, interesDeHoy } from './libro.js';
import { busca } from '../nucleo/dom.js';
import { acota, azarDe, miles } from '../nucleo/numeros.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';

export function deposita(datos) {
  const entero = Math.floor(+datos.get('n') || 0);
  if (entero < 1) {
    return ['Escribe cuántos Mitopuntos quieres guardar.', 1];
  } else if (entero > partida.coins) {
    return [`Solo traes ${miles(partida.coins)} Mitopuntos.`, 1];
  } else {
    partida.coins -= entero;
    partida.banco.boveda += entero;
    anotaEnElLibro('deposito', entero);
    return [`Guardaste ${miles(entero)} Mitopuntos en la bóveda.`];
  }
}

export function retira(datos) {
  const entero = Math.floor(+datos.get('n') || 0);
  if (entero < 1) {
    return ['Escribe cuántos Mitopuntos quieres sacar.', 1];
  } else if (entero > partida.banco.boveda) {
    return ['La bóveda no tiene esos Mitopuntos.', 1];
  } else {
    partida.banco.boveda -= entero;
    partida.coins += entero;
    anotaEnElLibro('retiro', entero);
    return [`Sacaste ${miles(entero)} Mitopuntos de la bóveda.`];
  }
}

export function cobraLosIntereses() {
  const banco = partida.banco;
  if (banco.interesClasico === claveDelDia()) {
    return ['Hoy ya cobraste tus intereses. Vuelve mañana.', 1];
  }
  if (banco.boveda < 10000) {
    return ['Necesitas al menos 10,000 Mitopuntos en la bóveda.', 1];
  }
  const monto = interesDe(banco.boveda);
  if (!monto) {
    return ['Por ahora el banco no paga intereses. Tus ahorros siguen seguros.', 1];
  }
  banco.boveda += monto;
  banco.interesClasico = claveDelDia();
  anotaEnElLibro('interes', monto);
  return [`Don Oro te pagó ${miles(monto)} Mitopuntos de intereses.`];
}

const DEL_NIDO = 10000; // lo más que paga la segunda vuelta de intereses

/* «Nido de Monedas»: los intereses de hoy, otra vez. Dice cuánto pagó; 0 si hoy no pagan nada. */
export const segundosIntereses = () => Math.min(DEL_NIDO, interesDe(partida.banco.boveda));

export function cobraOtraVezLosIntereses() {
  const monto = segundosIntereses();
  partida.banco.boveda += monto;
  anotaEnElLibro('interes', monto);
  return monto;
}

export function pintaBanco() {
  const bancoDyn = busca('#banco-dyn');
  if (bancoDyn) {
    const banco = partida.banco;
    const parte = banco.libro.filter(cada => cada.clasico).slice(0, 12);
    const datos = {
      deposito: 'Depósito',
      retiro: 'Retiro',
      interes: 'Intereses',
    };
    bancoDyn.innerHTML = `<table class="tabla"><tr><th>En tu bolsillo</th><th>En la bóveda</th><th>Intereses de hoy</th></tr><tr><td class="n">${miles(partida.coins)} MP</td><td class="n">${miles(banco.boveda)} MP</td><td class="n" id="interes-del-banco">${interesDeHoy()}</td></tr></table><p class="nota">La bóveda paga <b id="interes-hoy">${diceElInteres()}</b>.</p><div class="dos"><fieldset><legend>Guardar</legend><form action="banco.html" method="get" class="fila"><input type="hidden" name="accion" value="depositar"><input type="number" name="n" min="1" max="${partida.coins}" required style="width:130px" aria-label="Mitopuntos para guardar"><button class="verde-b">Depositar</button></form></fieldset><fieldset><legend>Sacar</legend><form action="banco.html" method="get" class="fila"><input type="hidden" name="accion" value="retirar"><input type="number" name="n" min="1" max="${banco.boveda}" required style="width:130px" aria-label="Mitopuntos para sacar"><button class="azul">Retirar</button></form></fieldset></div><p class="centro"><a class="btn grande" href="banco.html?accion=intereses">Cobrar intereses de hoy</a></p>${parte.length ? `<table class="tabla"><tr><th>Fecha</th><th>Movimiento</th><th>Mitopuntos</th><th>Saldo</th></tr>${parte.map(cada => `<tr><td>${MITOPIA_VOZ.enTabla(cada.t)}</td><td>${datos[cada.tipo] || cada.tipo}</td><td class="n">${cada.tipo === 'retiro' ? '−' : '+'}${miles(cada.n)}</td><td class="n">${miles(cada.saldo)}</td></tr>`).join('')}</table>` : ''}`;
  }
}

export function llenaLaPila() {
  const pila = busca('.interior .pila');
  if (pila && partida.banco) {
    pila.style.setProperty('--lleno', Math.round(acota(Math.log10(1 + (partida.banco.boveda | 0) / 100) * 20, 0, 100)));
  }
  if (pila) {
    pila.title = `Tus ahorros: ${miles(partida.banco.boveda | 0)} MP`;
  }
}

export function graficaDelBanco(saldos, color) {
  if (saldos.length < 2) {
    return '';
  }
  const numero = Math.max.apply(0, saldos) || 1;
  const menor = Math.min.apply(0, saldos);
  const cuenta = 320;
  const alto = 110;
  function enX(indice) {
    return 12 + (indice * (cuenta - 24)) / (saldos.length - 1);
  }
  function enY(saldo) {
    return alto - 14 - ((saldo - menor) / (numero - menor || 1)) * (alto - 30);
  }
  const azar = azarDe(`cr${saldos.length}${numero}`);
  const texto = saldos
    .map(
      (saldo, indice) =>
        `${(enX(indice) + (azar() - 0.5) * 2).toFixed(1)},${(enY(saldo) + (azar() - 0.5) * 2).toFixed(1)}`,
    )
    .join(' ');
  return `<svg class="crayon" viewBox="0 0 ${cuenta} ${alto}" role="img" aria-label="Gráfica: de ${miles(saldos[0])} a ${miles(saldos[saldos.length - 1])}"><path d="M10 ${alto - 12}h${cuenta - 20}M12 8v${alto - 20}" stroke="#3b2416" stroke-width="2" fill="none" stroke-linecap="round"/><polyline points="${texto}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><polyline points="${texto}" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1 5" opacity=".7"/><text x="${cuenta - 12}" y="14" text-anchor="end" font-size="11" font-weight="700" fill="#3b2416">${miles(numero)} MP</text></svg>`;
}

export function ponLaGraficaDelBanco() {
  const bancoDyn = busca('#banco-dyn');
  if (!!bancoDyn && !!cuentaId) {
    const saldos = (partida.banco.libro || [])
      .slice(0, 30)
      .reverse()
      .map(cada => cada.saldo | 0);
    if (saldos.length > 1) {
      bancoDyn.insertAdjacentHTML(
        'beforeend',
        `<div class="caja"><h2>Tus ahorros</h2><div class="in">${graficaDelBanco(saldos, '#1c7ed6')}<p class="nota">Saldo de la bóveda en tus últimos ${saldos.length} movimientos.</p></div></div>`,
      );
    }
  }
}
