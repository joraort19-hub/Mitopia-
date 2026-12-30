/* La personalidad de cada Mitpet, sus gustos y el vínculo que crece al cuidarlo. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { regala } from '../economia/libro.js';
import { atiendeLasCartas, cajaDeCartas } from './cartas.js';
import { VIAJES } from './expediciones.js';
import { cualMitpet } from './fichas.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, escapa, signo } from '../nucleo/dom.js';
import { acota, azarDe, masMitopuntos } from '../nucleo/numeros.js';
import { conLugar, DATOS, TIERRAS } from '../nucleo/pagina.js';
import { cuantoFalta } from '../nucleo/tiempo.js';
import { comidasDeTienda } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { vigente } from '../pociones/estado.js';

export function vida() {
  const avance = partida.clasico;
  let guardado = avance.m237;
  if (!guardado || typeof guardado !== 'object') {
    guardado = avance.m237 = {};
  }
  ['cnt', 'hz', 'cad', 'expD'].forEach(clave => {
    if (!guardado[clave] || typeof guardado[clave] !== 'object') {
      guardado[clave] = {};
    }
  });
  if (!Array.isArray(guardado.cartas)) {
    guardado.cartas = [];
  }
  if (!Array.isArray(guardado.hist)) {
    guardado.hist = [];
  }
  guardado.expTot = guardado.expTot | 0;
  return guardado;
}

export function saboresProbados() {
  const sab = (partida.clasico.m236 || {}).sab || {};
  let cuenta = 0;
  for (const clave in sab) {
    if (DATOS.com[clave] && sab[clave] > 0) {
      cuenta++;
    }
  }
  return cuenta;
}

/* ---------- personalidad y vínculo ---------- */
const NIVELES_DE_VINCULO = [
  [0, 'Recién llegados'],
  [30, 'Conocidos'],
  [100, 'Amigos'],
  [250, 'Grandes amigos'],
  [500, 'Mejores amigos'],
  [1000, 'Almas gemelas'],
];

const GUSTOS_DE_CUIDADO = {
  acariciar: 'los apapachos',
  banar: 'los baños de burbujas',
  jugar: 'jugar a la pelota',
  descansar: 'las siestas largas',
};

const PERSONALIDADES = {
  juguetona: 'Siempre quiere una partida más, y otra, y otra.',
  valiente: 'No le teme a nada… salvo a quedarse sin postre.',
  timida: 'Habla bajito, pero te cuenta todo cuando están a solas.',
  curiosa: 'Abre cada cajón y pregunta por qué el cielo es azul.',
  dormilona: 'Puede dormir en cualquier lugar, hasta de pie.',
  glotona: 'Huele la comida desde la otra orilla del río.',
};

function nivelDeVinculo(puntos) {
  let cuenta = 0;
  for (let indice = 0; indice < NIVELES_DE_VINCULO.length; indice++) {
    if (puntos >= NIVELES_DE_VINCULO[indice][0]) {
      cuenta = indice;
    }
  }
  return cuenta;
}

export function gustosDe(mitpet) {
  const azar = azarDe(`gusto${mitpet.species}${mitpet.born || mitpet.name}`);
  const comidas = comidasDeTienda();
  const claves = Object.keys(TIERRAS);
  const cuidados = Object.keys(GUSTOS_DE_CUIDADO);
  return {
    com: comidas[Math.floor(azar() * comidas.length)],
    tie: claves[Math.floor(azar() * claves.length)],
    act: cuidados[Math.floor(azar() * cuidados.length)],
  };
}

export function sumaVinculo(mitpet, puntos, msg) {
  if (!mitpet || !(puntos > 0)) {
    return;
  }
  mitpet.vin = (mitpet.vin | 0) + puntos * (vigente('serenata', mitpet) ? 2 : 1);
  const clave = nivelDeVinculo(mitpet.vin);
  if (clave > (mitpet.vinN | 0)) {
    mitpet.vinN = clave;
    const monto = clave * 3000;
    regala(monto);
    escribeEnElDiario(`¡Ahora somos ${NIVELES_DE_VINCULO[clave][1].toLowerCase()}!`);
    const gustos = gustosDe(mitpet);
    const extra =
      clave === 1
        ? ` Ya sabes su comida favorita: ${DATOS.com[gustos.com][0]}.`
        : clave === 2
          ? ` Ya sabes su tierra favorita: ${TIERRAS[gustos.tie]}.`
          : clave === 3
            ? ` Ya sabes lo que más le gusta: ${GUSTOS_DE_CUIDADO[gustos.act]}.`
            : '';
    avisaJunto(
      estampa(`vinculo/${clave}`, 48),
      `${mitpet.name} y tú: ${NIVELES_DE_VINCULO[clave][1]}`,
      `Su vínculo creció.${extra}`,
      masMitopuntos(monto),
    );
    if (msg) {
      msg.push(`¡Su vínculo creció: ahora son ${NIVELES_DE_VINCULO[clave][1].toLowerCase()}!`);
    }
  }
}

/* Los gustos de un Mitpet que ya se conocen: los descubre el vínculo al crecer, o la poción «Norte del Corazón». */
function gustosQueSeConocen(mitpet) {
  const nivel = nivelDeVinculo(mitpet.vin | 0);
  const vistos = mitpet.gustosVistos || {};
  return { com: nivel >= 1 || !!mitpet.favVista, tie: nivel >= 2 || !!vistos.tie, act: nivel >= 3 || !!vistos.act };
}

export function gustoPorDescubrir(mitpet) {
  const seConocen = gustosQueSeConocen(mitpet);
  return ['com', 'tie', 'act'].find(cual => !seConocen[cual]) || '';
}

/* Descubre el siguiente gusto secreto y lo cuenta en una frase. */
export function descubreUnGusto(mitpet) {
  const cual = gustoPorDescubrir(mitpet);
  const gustos = gustosDe(mitpet);
  if (cual === 'com') mitpet.favVista = 1;
  else mitpet.gustosVistos = { ...mitpet.gustosVistos, [cual]: 1 };
  return {
    com: `Su comida favorita es ${DATOS.com[gustos.com][0]}.`,
    tie: `Su tierra favorita es ${TIERRAS[gustos.tie]}.`,
    act: `Esto es lo que más le gusta: ${GUSTOS_DE_CUIDADO[gustos.act]}.`,
  }[cual];
}

/* Los puntos que le faltan a un vínculo para subir de nivel; 0 si ya es el más fuerte. */
export function faltaParaSubir(mitpet) {
  const siguiente = NIVELES_DE_VINCULO[nivelDeVinculo(mitpet.vin | 0) + 1];
  return siguiente ? siguiente[0] - (mitpet.vin | 0) : 0;
}

export function mejorVinculo() {
  let cuenta = 0;
  partida.pets.forEach(mitpet => {
    cuenta = Math.max(cuenta, mitpet.vin | 0);
  });
  return cuenta;
}

export function estrechaElVinculoAlComer(respuesta, datos, mensajes) {
  const mitpet = partida.pets[+datos.get('i')];
  const gustos = gustosDe(mitpet);
  const fav = datos.get('comida') === gustos.com;
  if (!fav && vigente('sabor', mitpet)) {
    sumaVinculo(mitpet, 6, mensajes);
    mitpet.needs.f = acota((mitpet.needs.f | 0) + 10, 0, 100);
    respuesta[0] += ' ¡Con Sabor Favorito le supo a gloria!';
    return;
  }
  sumaVinculo(mitpet, fav ? 6 : 2, mensajes);
  if (fav) {
    mitpet.needs.f = acota((mitpet.needs.f | 0) + 10, 0, 100);
    respuesta[0] += ` ¡Es su comida favorita!${mitpet.vinN >= 1 ? '' : ' (ahora ya lo sabes)'}`;
    if (mitpet.vinN < 1) {
      mitpet.favVista = 1;
    }
  }
}

export function estrechaElVinculoAlCuidar(respuesta, datos, mensajes) {
  const mitpet = partida.pets[+datos.get('i')];
  const gustos = gustosDe(mitpet);
  const fav = datos.get('tipo') === gustos.act;
  sumaVinculo(mitpet, fav ? 6 : 3, mensajes);
  if (fav) {
    respuesta[0] += ' ¡Le encanta!';
  }
}

/* ---------- lo que se ve ---------- */

function cajaDelVinculo(clave) {
  const mitpet = partida.pets[clave];
  const vin = mitpet.vin | 0;
  const nivel = nivelDeVinculo(vin);
  const sig = NIVELES_DE_VINCULO[nivel + 1];
  const gustos = gustosDe(mitpet);
  const seConocen = gustosQueSeConocen(mitpet);
  const per = PERSONALIDADES[mitpet.persona] || '';
  function fila(leGusta, etiqueta, val) {
    return `<li><b>${etiqueta}:</b> ${leGusta ? escapa(val) : '<span class="nota">??? <small>(se descubre con más vínculo)</small></span>'}</li>`;
  }
  return `<div class="caja vinculo237"><h2>${signo('corazon')} Vínculo y gustos</h2><div class="in"><p><b>${escapa(mitpet.name)} y tú:</b> ${NIVELES_DE_VINCULO[nivel][1]}${sig ? ` · faltan ${sig[0] - vin} puntos para «${sig[1]}»` : ' · ¡el vínculo más fuerte que existe!'}</p>${barraDeAvance(sig ? vin - NIVELES_DE_VINCULO[nivel][0] : 1, sig ? sig[0] - NIVELES_DE_VINCULO[nivel][0] : 1)}<ol class="vin237">${NIVELES_DE_VINCULO.map((nivele, indice) => `<li class="${indice <= nivel ? 'ok' : ''}">${estampa(`vinculo/${indice}`, 72)}<span>${nivele[1]}</span></li>`).join('')}</ol><ul>${per ? `<li><b>Personalidad:</b> ${escapa(per)}</li>` : ''}${fila(seConocen.com, 'Comida favorita', DATOS.com[gustos.com][0])}${fila(seConocen.tie, 'Tierra favorita', TIERRAS[gustos.tie])}${fila(seConocen.act, 'Lo que más le gusta', GUSTOS_DE_CUIDADO[gustos.act])}</ul><small class="nota">El vínculo crece al darle de comer, darle cuidados, jugar partidas y salir de expedición. Con su comida favorita y lo que más le gusta crece más rápido.</small><p class="fila"><a class="btn chico" href="expediciones.html">${signo('mapa')} Expediciones</a><a class="btn chico" href="diarias.html?hoja=encargos">${signo('tienda')} Encargos de los tenderos</a></p></div></div>`;
}

export function pintaElVinculo() {
  const criaturaDyn = busca('#criatura-dyn');
  if (!criaturaDyn || !cuentaId || !partida.pets.length) {
    return;
  }
  const mitpet = cualMitpet();
  const otroMitpet = partida.pets[mitpet];
  let html = '';
  if (otroMitpet.exp) {
    html += `<p class="viaje237">${signo('mapa')} <b>${escapa(otroMitpet.name)}</b> está de ${VIAJES[otroMitpet.exp.dur][0].toLowerCase()} ${escapa(conLugar('en', otroMitpet.exp.tie))}. Vuelve en <span data-fin="${otroMitpet.exp.fin}">${cuantoFalta(otroMitpet.exp.fin - Date.now())}</span>. <a href="expediciones.html">Ver expediciones</a></p>`;
  }
  const dos = criaturaDyn.querySelector('.dos');
  if (dos) {
    dos.insertAdjacentHTML('afterend', html + cajaDelVinculo(mitpet));
  } else {
    criaturaDyn.insertAdjacentHTML('beforeend', html + cajaDelVinculo(mitpet));
  }
  criaturaDyn.insertAdjacentHTML('beforeend', cajaDeCartas());
  atiendeLasCartas();
}

export function gustosDelMitpet(clave) {
  return partida.pets[clave] && gustosDe(partida.pets[clave]);
}

export function nivelDelVinculo(mitpet) {
  return nivelDeVinculo(mitpet.vin | 0) + 1;
}
