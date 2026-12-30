/* Las expediciones: mandar a un Mitpet de viaje y recibirlo con lo que trajo. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { regala } from '../economia/libro.js';
import DESTINOS from '../datos/destinos.json' with { type: 'json' };
import { CADENAS, empiezaElPaso, estadoDeCadena, pasoListo, terminaElPaso } from '../mundo/encargos.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { escena, estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, escapa, pideCuenta, signo, todos } from '../nucleo/dom.js';
import { acota, azarDe, miles } from '../nucleo/numeros.js';
import { conLugar, DATOS, estaPagina, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, cuantoFalta, HORA, MINUTO } from '../nucleo/tiempo.js';
import { comidasDeTienda, guardaEnLaMochila, regalaObjetoDeColeccion } from '../partida/objetos.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { gasta, vigente } from '../pociones/estado.js';
import { tesorosAlVolver } from '../tesoros/tesoros.js';
import { sinMitpets } from './fichas.js';
import { imagenDe } from './retrato.js';
import { sumaVinculo, vida } from './vinculo.js';

/* ---------- expediciones ---------- */
export const VIAJES = {
  paseo: ['Paseo', MINUTO * 30, [1500, 3000], [1, 1], 0, 0, 5],
  aventura: ['Aventura', HORA * 2, [4000, 8000], [1, 2], 0.4, 0, 10],
  viaje: ['Gran viaje', HORA * 8, [10000, 18000], [2, 3], 0.7, 0.2, 20],
};

const EXPEDICIONES_AL_DIA = 3;

const estampaDelViaje = (dur, lado) => estampa(`expediciones/${VIAJES[dur] ? dur : 'paseo'}`, lado);

const deCuanto = viaje => `${miles(viaje[2][0])}–${miles(viaje[2][1])} MP`;

/* Un Mitpet de viaje, parado en la tierra donde anda. En destinos.json, cada tierra es [escena, dónde pisa: x, y], en
   partes de cien de la escena. */
function alLaDistancia(retrato, tierra) {
  const [dibujo, x, y] = DESTINOS[tierra] || DESTINOS.isla;
  return `<span class="exp-lejos">${escena(dibujo, '(max-width:620px) 82vw, 280px')}<span style="left:${x}%;top:${y}%">${retrato}</span></span>`;
}

export function estaDeViaje(mitpet) {
  return mitpet && mitpet.exp && mitpet.exp.fin > Date.now();
}

function expedicionesDeHoy(guardado) {
  if (guardado.expD.d === claveDelDia()) {
    return guardado.expD.n | 0;
  } else {
    return 0;
  }
}

/* ---------- revisión en cada carga ---------- */
export function alVolver() {
  const suVida = vida();
  const msg = [];
  const now = Date.now();
  /* vuelven las expediciones */
  partida.pets.forEach(mitpet => {
    const exp = mitpet.exp;
    if (!exp || exp.fin > now) {
      return;
    }
    delete mitpet.exp;
    const viaje = VIAJES[exp.dur] || VIAJES.paseo;
    const out = [];
    regala(exp.mp);
    out.push(`${miles(exp.mp)} MP`);
    (exp.com || []).forEach(clave => {
      if (DATOS.com[clave]) {
        guardaEnLaMochila(clave);
        out.push(DATOS.com[clave][0]);
      }
    });
    if (exp.est) {
      const es = (partida.clasico.estampas = partida.clasico.estampas || {});
      const lista = (es[exp.tie] = es[exp.tie] || []);
      const fal = [1, 2, 3, 4].filter(cada => lista.indexOf(cada) < 0);
      if (fal.length) {
        lista.push(fal[0]);
        out.push(`la estampa ${fal[0]} ${conLugar('de', exp.tie)}`);
      }
    }
    if (exp.acc) {
      const objeto = regalaObjetoDeColeccion();
      if (objeto) {
        out.push(objeto);
      }
    }
    if (mitpet.needs) {
      mitpet.needs.f = acota((mitpet.needs.f | 0) + 20, 0, 100);
    }
    tesorosAlVolver(mitpet, exp);
    sumaVinculo(mitpet, viaje[6] + (exp.vin | 0), msg);
    daExperiencia(4, msg);
    suVida.hist.unshift({
      de: mitpet.name,
      tie: exp.tie,
      dur: exp.dur,
      t: now,
      out: out,
    });
    if (suVida.hist.length > 12) {
      suVida.hist.length = 12;
    }
    escribeEnElDiario(`Volví de mi ${viaje[0].toLowerCase()} ${conLugar('por', exp.tie)}.`);
    avisaJunto(
      estampaDelViaje(exp.dur, 48),
      `¡${mitpet.name} volvió ${conLugar('de', exp.tie)}!`,
      `Trajo: ${out.join(', ')}.${exp.relato ? ` ${exp.relato}` : ''}`,
      '',
    );
  });
  /* vínculo por partidas jugadas (máx. 10 al día) */
  const games = partida.stats.games | 0;
  if (typeof suVida.g !== 'number') {
    suVida.g = games;
  }
  if (games > suVida.g) {
    const mitpet = mitpetActivo();
    if (mitpet && !estaDeViaje(mitpet)) {
      if (suVida.vgD !== claveDelDia()) {
        suVida.vgD = claveDelDia();
        suVida.vgN = 0;
      }
      const tope = Math.min(games - suVida.g, 10 - (suVida.vgN | 0));
      if (tope > 0) {
        suVida.vgN = (suVida.vgN | 0) + tope;
        sumaVinculo(mitpet, tope, msg);
      }
    }
    suVida.g = games;
  }
  /* encargos en cadena: los pasos que no son de entregar se cumplen solos */
  CADENAS.forEach(cadena => {
    const estado = estadoDeCadena(suVida, cadena);
    if (estado.fin) {
      return;
    }
    if (estado.p === 0 && !estado.ini) {
      estado.ini = 1;
      empiezaElPaso(cadena, estado);
    }
    const paso = cadena[6][estado.p];
    if (paso && paso[1] !== 'dar' && pasoListo(paso, estado)) {
      terminaElPaso(suVida, cadena, estado, msg);
    }
  });
  msg.forEach(texto => {
    if (/^¡Subiste/.test(texto)) {
      avisaJunto(signo('estrella'), '¡Subiste de nivel!', texto, '');
    }
  });
}

/* ---------- lo que hacen las pociones ---------- */
export function expedicionesQueQuedan() {
  return Math.max(0, EXPEDICIONES_AL_DIA - expedicionesDeHoy(vida()));
}

/* «Otra Vuelta»: hoy cabe una expedición más. */
export function cabeOtraExpedicion() {
  const suVida = vida();
  suVida.expD = { d: claveDelDia(), n: expedicionesDeHoy(suVida) - 1 };
}

const faltanEstampas = tierra => ((partida.clasico.estampas || {})[tierra] || []).length < 4;

/* Lo que la poción que está activa le asegura a una expedición que sale. Las de un solo viaje se gastan aquí. */
function conSuPocion(exp) {
  if (vigente('bolsillo')) {
    exp.com = exp.com.concat(exp.com);
    gasta('bolsillo');
  } else if (vigente('petalos') && faltanEstampas(exp.tie)) {
    exp.est = true;
    gasta('petalos');
  } else if (vigente('rumbo')) {
    exp.acc = true;
    gasta('rumbo');
  }
  if (vigente('estrella')) exp[faltanEstampas(exp.tie) ? 'est' : 'acc'] = true;
  return exp;
}

/* ---------- acciones ---------- */
export function saleDeExpedicion(datos) {
  const suVida = vida();
  const cual = +datos.get('i');
  const mitpet = partida.pets[cual];
  const viaje = VIAJES[datos.get('dur')];
  const tie = datos.get('tierra');
  if (!mitpet) {
    return ['Elige un Mitpet.', 1];
  }
  if (!viaje) {
    return ['Elige cuánto dura la expedición.', 1];
  }
  if (!TIERRAS[tie]) {
    return ['Elige una tierra.', 1];
  }
  if (mitpet.exp) {
    return [`${mitpet.name} ya está de expedición.`, 1];
  }
  if (expedicionesDeHoy(suVida) >= EXPEDICIONES_AL_DIA) {
    return [`Hoy ya salieron ${EXPEDICIONES_AL_DIA} expediciones. Mañana puedes mandar más.`, 1];
  }
  const azar = azarDe(`exp237${mitpet.born || mitpet.name}${Date.now()}`);
  const monto = Math.round((viaje[2][0] + azar() * (viaje[2][1] - viaje[2][0])) / 100) * 100;
  const suma = viaje[3][0] + Math.floor(azar() * (viaje[3][1] - viaje[3][0] + 1));
  const comidas = comidasDeTienda();
  const com = [];
  for (let cuenta = 0; cuenta < suma; cuenta++) {
    com.push(comidas[Math.floor(azar() * comidas.length)]);
  }
  mitpet.exp = conSuPocion({
    tie: tie,
    dur: datos.get('dur'),
    ini: Date.now(),
    fin: Date.now() + viaje[1],
    mp: monto,
    com: com,
    est: azar() < viaje[4],
    acc: azar() < viaje[5],
  });
  suVida.expD = {
    d: claveDelDia(),
    n: expedicionesDeHoy(suVida) + 1,
  };
  suVida.expTot++;
  escribeEnElDiario(`Salí de ${viaje[0].toLowerCase()} ${conLugar('a', tie)}.`);
  return [
    `${mitpet.name} salió de ${viaje[0].toLowerCase()} ${conLugar('a', tie)}. Vuelve en ${cuantoFalta(viaje[1])}.`,
  ];
}

/* ---------- enganches ---------- */
export function noEstaEnCasa(datos) {
  const mitpet = partida.pets[+datos.get('i')];
  if (estaDeViaje(mitpet)) {
    return [
      `${mitpet.name} está de expedición ${conLugar('en', mitpet.exp.tie)}. Vuelve en ${cuantoFalta(mitpet.exp.fin - Date.now())}.`,
      1,
    ];
  } else {
    return null;
  }
}

export function pintaExpediciones() {
  const expedicionesDyn = busca('#expediciones-dyn');
  if (!expedicionesDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(expedicionesDyn, 'tus expediciones');
  }
  const suVida = vida();
  if (!partida.pets.length) {
    expedicionesDyn.innerHTML = sinMitpets();
    return;
  }
  const quedan = EXPEDICIONES_AL_DIA - expedicionesDeHoy(suVida);
  const opT = Object.keys(TIERRAS)
    .map(clave => `<option value="${clave}">${escapa(TIERRAS[clave])}</option>`)
    .join('');
  const opD = Object.keys(VIAJES)
    .map(clave => {
      const viaje = VIAJES[clave];
      return `<option value="${clave}">${viaje[0]} · ${cuantoFalta(viaje[1])} · ${deCuanto(viaje)}</option>`;
    })
    .join('');
  const tipos = Object.keys(VIAJES)
    .map(clave => {
      const viaje = VIAJES[clave];
      return `<li>${estampaDelViaje(clave, 88)}<b>${viaje[0]}</b><small>${cuantoFalta(viaje[1])}<br>${deCuanto(viaje)}</small></li>`;
    })
    .join('');
  const tarj = partida.pets
    .map((mitpet, indice) => {
      const exp = mitpet.exp;
      const ret = imagenDe(indice, 96, mitpet.name);
      if (exp) {
        const viaje = VIAJES[exp.dur] || VIAJES.paseo;
        const pas = Math.max(0, Math.min(1, (Date.now() - exp.ini) / (exp.fin - exp.ini)));
        return `<div class="exp237 fuera">${alLaDistancia(ret, exp.tie)}<div><b>${escapa(mitpet.name)}</b><p>${estampaDelViaje(exp.dur, 40)}De ${viaje[0].toLowerCase()} <b>${escapa(conLugar('en', exp.tie))}</b></p>${barraDeAvance(Math.round(pas * 100), 100)}<small>Vuelve en <span data-fin="${exp.fin}">${cuantoFalta(exp.fin - Date.now())}</span></small></div></div>`;
      }
      return `<div class="exp237"><span class="exp-ret">${ret}</span><div><b>${escapa(mitpet.name)}</b>${quedan > 0 ? `<form class="fila exp-form" action="expediciones.html" method="get"><input type="hidden" name="accion" value="expedicion"><input type="hidden" name="i" value="${indice}"><label>Tierra<br><select name="tierra">${opT}</select></label><label>Duración<br><select name="dur">${opD}</select></label><button class="verde-b chico">¡Que se vaya de viaje!</button></form>` : '<p class="nota">Está en casa. Mañana podrá salir de expedición.</p>'}</div></div>`;
    })
    .join('');
  const hist = suVida.hist.length
    ? `<div class="caja"><h2>${signo('libro')} Diario de viajes</h2><div class="in"><ul class="hist237">${suVida.hist.map(cada => `<li><b>${escapa(cada.de)}</b> volvió de ${escapa((VIAJES[cada.dur] || VIAJES.paseo)[0].toLowerCase())} ${escapa(conLugar('en', cada.tie))}: ${escapa(cada.out.join(', '))}.</li>`).join('')}</ul></div></div>`
    : '';
  expedicionesDyn.innerHTML = `<p class="centro">Manda a tus Mitpets a explorar las tierras de Mitopía. Regresan por su cuenta, con Mitopuntos, comida y a veces estampas u objetos de colección. Hoy pueden salir <b>${Math.max(0, quedan)}</b> de ${EXPEDICIONES_AL_DIA} expediciones más.</p><p class="centro nota">Mientras viajan no se les puede dar de comer ni cuidar; al volver llegan felices.</p><ul class="viajes-tipos" aria-label="Cuánto dura cada expedición">${tipos}</ul><div class="exps237">${tarj}</div>${hist}`;
  cuentasAtras();
}

function cuentasAtras() {
  const els = todos('[data-fin]');
  if (!els.length) {
    return;
  }
  function actualiza() {
    let fin = 0;
    els.forEach(elemento => {
      const milisegundos = +elemento.getAttribute('data-fin') - Date.now();
      if (milisegundos <= 0) {
        elemento.textContent = '¡ya llegó!';
        fin++;
      } else {
        elemento.textContent = cuantoFalta(milisegundos);
      }
    });
    if (fin && fin === els.length) {
      clearInterval(reloj);
      setTimeout(() => {
        location.replace(estaPagina());
      }, 1500);
    }
  }
  const reloj = setInterval(actualiza, 30000);
  actualiza();
}
