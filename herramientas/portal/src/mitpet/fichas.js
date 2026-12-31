/* Las páginas de tus Mitpets: la lista, el Refugio, la ficha de cada uno, darle de comer y la Poza de los Tintes. */
import { cuentas } from '../cuenta/cuentas.js';
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia, marcasDeHoy } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { MAXIMO_DE_MITPETS } from '../economia/surtido.js';
import { pintaLaBarra } from '../marco/barra.js';
import { especieDelDia, esSuDia } from './su-dia.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { estampa } from '../nucleo/dibujos.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { acota, azarDe } from '../nucleo/numeros.js';
import { consulta, DATOS, PAGINA, QUIETO } from '../nucleo/pagina.js';
import { tieneLaClave } from '../nucleo/tablas.js';
import { claveDelDia, HOY } from '../nucleo/tiempo.js';
import { vacioDibujado } from '../nucleo/vacios.js';
import { confeti } from '../nucleo/ventanas.js';
import { pieza, quita } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { vigente } from '../pociones/estado.js';
import { barrasDe } from '../pociones/proteccion.js';
import { especieDeHoy } from '../partida/retirados.js';
import { amistadCon, barraDeAmistad, todaviaNo } from './amistades.js';
import { crecimiento, etapa, expresion, imagenDe, mascotaDePapel, pintaLosRetratos, quejas } from './retrato.js';
import { talentos } from './talentos.js';

function mitpetNuevo(especie, nombre) {
  especie = (DATOS.n22m && DATOS.n22m[especie]) || especie;
  const suEspecie = DATOS.esp[especie];
  return {
    name: nombre || suEspecie[0],
    species: especie,
    c1: suEspecie[3],
    c2: suEspecie[4],
    c3: suEspecie[5],
    eye: suEspecie[6],
    pattern: 'liso',
    eyes: 'brillantes',
    mouth: 'sonrisa',
    cheeks: true,
    size: 1,
    build: 1,
    persona: 'juguetona',
    acc: {},
    needs: {
      h: 85,
      e: 85,
      f: 85,
      l: 85,
    },
    born: Date.now(),
  };
}

export function adopta(datos, mensajes) {
  if (partida.pets.length >= MAXIMO_DE_MITPETS) {
    return [`Ya cuidas ${MAXIMO_DE_MITPETS} Mitpets: es el máximo.`, 1];
  }
  const especie = datos.get('especie');
  if (!DATOS.esp[especie]) {
    return ['Elige una especie de la lista.', 1];
  }
  if (!amistadCon(especie).yaEs) return [todaviaNo(especie), 1];
  const parte = String(datos.get('nombre') || '')
    .trim()
    .slice(0, 20);
  if (!parte) {
    return ['Escribe un nombre para tu Mitpet.', 1];
  }
  const mitpet = mitpetNuevo(especie, parte);
  function color(lista, clave) {
    return lista.some(uno => uno[0] === clave);
  }
  if (color(DATOS.pat, datos.get('patron'))) {
    mitpet.pattern = datos.get('patron');
  }
  if (color(DATOS.per, datos.get('persona'))) {
    mitpet.persona = datos.get('persona');
  }
  if (color(DATOS.ojos, datos.get('ojos'))) {
    mitpet.eyes = datos.get('ojos');
  }
  if (color(DATOS.bocas, datos.get('boca'))) {
    mitpet.mouth = datos.get('boca');
  }
  mitpet.cheeks = datos.get('mejillas') !== 'no';
  partida.pets.push(mitpet);
  partida.active = partida.pets.length - 1;
  daExperiencia(10, mensajes);
  if (esSuDia(especie)) {
    partida.coins += 10000;
    mensajes.push('¡Es el Día de su especie! Recibiste 10,000 Mitopuntos de regalo.');
  }
  return [`¡Ya está en casa, ${parte}! Ahora te acompaña por Mitopía.`, 0, `criatura.html?i=${partida.active}`];
}

export function cambiaDeCompania(datos) {
  const cual = +datos.get('i');
  if (partida.pets[cual]) {
    partida.active = cual;
    return [`${partida.pets[cual].name} ahora te acompaña por Mitopía.`];
  } else {
    return ['Ese Mitpet no existe.', 1];
  }
}

export function renombra(datos) {
  const cual = +datos.get('i');
  const mitpet = partida.pets[cual];
  if (!mitpet) {
    return ['Ese Mitpet no existe.', 1];
  }
  const parte = String(datos.get('nombre') || '')
    .trim()
    .slice(0, 20);
  if (!parte) {
    return ['Escribe un nombre.', 1];
  }
  const nombre = mitpet.name;
  mitpet.name = parte;
  return [`${nombre} ahora se llama ${parte}.`];
}

/* El remedio que tomó no deja bajar esa barra. */
function laCuidaSuRemedio(mitpet, barra) {
  const { remedio } = mitpet.pocion || {};
  return !!remedio && barrasDe(remedio.p).includes(barra) && !!vigente(remedio.p, mitpet);
}

export function cuida(datos, mensajes) {
  const cual = +datos.get('i');
  const mitpet = partida.pets[cual];
  if (!mitpet) {
    return ['Ese Mitpet no existe.', 1];
  }
  const tipo = datos.get('tipo');
  const necesidades = mitpet.needs;
  const marcas = marcasDeHoy('cuidados');
  const cuidados = {
    acariciar: ['f', 14, `¡A ${mitpet.name} le encantaron los mimos!`, 'caricias'],
    banar: ['l', 45, `${mitpet.name} quedó reluciente y con olor a flores.`, 'banos'],
    descansar: ['e', 40, `${mitpet.name} tomó una siesta reparadora.`, null],
    jugar: ['f', 22, `${mitpet.name} jugó a la pelota contigo.`, null],
  }[tipo];
  if (cuidados) {
    if (tipo === 'jugar' && necesidades.e < 20) {
      return [`${mitpet.name} tiene mucho sueño para jugar. Un descanso le caerá bien.`, 1];
    } else {
      const rinde = vigente('cuerda', mitpet) ? 2 : 1;
      necesidades[cuidados[0]] = acota(necesidades[cuidados[0]] + cuidados[1] * rinde, 0, 100);
      if (tipo === 'jugar' && !laCuidaSuRemedio(mitpet, 'e')) {
        necesidades.e = acota(necesidades.e - 8, 0, 100);
      }
      if (cuidados[3]) {
        partida.stats[cuidados[3]] = (partida.stats[cuidados[3]] | 0) + 1;
      }
      marcas.n = (marcas.n | 0) + 1;
      if (marcas.n <= 15) {
        daExperiencia(2, mensajes);
      }
      return [rinde > 1 ? `${cuidados[2]} Con Cuerda Nueva, el cuidado rindió el doble.` : cuidados[2]];
    }
  } else {
    return ['Ese cuidado no existe.', 1];
  }
}

export function daDeComer(datos, mensajes) {
  const cual = +datos.get('i');
  const mitpet = partida.pets[cual];
  const comida = datos.get('comida');
  const suComida = DATOS.com[comida];
  if (!mitpet || !suComida) {
    return ['Elige un Mitpet y una comida.', 1];
  }
  if (!(partida.inv[comida] > 0)) {
    return [`No tienes ${suComida[0]} en tu mochila.`, 1];
  }
  quita(partida, `com:${comida}`);
  const necesidades = mitpet.needs;
  necesidades.h = acota(necesidades.h + suComida[1], 0, 100);
  necesidades.e = acota(necesidades.e + suComida[2], 0, 100);
  necesidades.f = acota(necesidades.f + suComida[3], 0, 100);
  necesidades.l = acota(necesidades.l + suComida[4], 0, 100);
  partida.stats.comidas = (partida.stats.comidas | 0) + 1;
  daExperiencia(3, mensajes);
  return [`¡Ñam! ${mitpet.name} comió ${suComida[0]}.`];
}

export function pinta(datos, mensajes) {
  const cual = +datos.get('i');
  const mitpet = partida.pets[cual];
  const pincel = datos.get('pincel');
  const suPincel = DATOS.pin[pincel];
  if (!mitpet || !suPincel) {
    return ['Elige un Mitpet y un pincel.', 1];
  } else if (partida.brushes[pincel] > 0) {
    quita(partida, `pin:${pincel}`);
    mitpet.paint = pincel;
    daExperiencia(8, mensajes);
    return [`¡Splash! ${mitpet.name} salió de la fuente con el ${suPincel[0]}.`];
  } else {
    return ['No tienes ese pincel.', 1];
  }
}

export function lavaElColor(datos) {
  const cual = +datos.get('i');
  const mitpet = partida.pets[cual];
  if (!mitpet || !mitpet.paint) {
    return ['Ese Mitpet ya tiene sus colores originales.', 1];
  } else if (partida.coins < 15000) {
    return ['El jabón arcoíris cuesta 15,000 Mitopuntos.', 1];
  } else {
    partida.coins -= 15000;
    mitpet.paint = null;
    return [`${mitpet.name} recuperó sus colores originales.`];
  }
}

export const NECESIDADES = [
  ['h', 'Hambre', '#ff8a00', 'tiene hambre', 'mochila.html'],
  ['e', 'Energía', '#2e6bff', 'tiene sueño', 'criatura.html?accion=cuidar&tipo=descansar&i='],
  ['f', 'Felicidad', '#ff2e93', 'está triste', 'criatura.html?accion=cuidar&tipo=acariciar&i='],
  ['l', 'Limpieza', '#1fbf5f', 'necesita un baño', 'criatura.html?accion=cuidar&tipo=banar&i='],
];

function barra(clave, valor) {
  return `<div class="barra" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(clave)}"><i style="width:${Math.round(acota(clave, 0, 100))}%;--c:${valor}"></i></div>`;
}

export function opcionesDeMitpets(elegido) {
  return partida.pets
    .map(
      (mitpet, indice) =>
        `<option value="${indice}"${indice === elegido ? ' selected' : ''}>${escapa(mitpet.name)}</option>`,
    )
    .join('');
}

export function cualMitpet() {
  const cual = consulta.has('i') ? +consulta.get('i') : partida.active;
  if (partida.pets[cual]) {
    return cual;
  } else {
    return partida.active;
  }
}

export function eligeMitpet(pagina, elegido) {
  if (partida.pets.length < 2) {
    return '';
  } else {
    return `<form class="fila" action="${pagina}" method="get" style="justify-content:center;margin-bottom:10px"><label for="selc">Mitpet:</label><select id="selc" name="i" class="auto-envio">${opcionesDeMitpets(elegido)}</select></form>`;
  }
}

export function pintaCriaturas() {
  const criaturasDyn = busca('#criaturas-dyn');
  if (criaturasDyn) {
    if (!partida.pets.length) {
      criaturasDyn.innerHTML = sinMitpets();
      return;
    }
    criaturasDyn.innerHTML = `<div class="tarjetas">${partida.pets
      .map((mitpet, indice) => {
        const lista = DATOS.esp[mitpet.species] || ['?'];
        return `<div class="tarjeta"><a href="criatura.html?i=${indice}">${imagenDe(indice, 120, `Retrato de ${mitpet.name}`)}</a><b>${escapa(mitpet.name)}</b><small>${escapa(lista[0])}</small>${indice === partida.active ? '<span class="etiq">Te acompaña</span>' : `<a class="btn chico azul" href="criaturas.html?accion=activa&i=${indice}">Que me acompañe</a>`}</div>`;
      })
      .join(
        '',
      )}</div>${partida.pets.length < MAXIMO_DE_MITPETS ? `<p class="centro"><a class="btn verde-b" href="adoptar.html">Adoptar otro Mitpet</a> <span class="nota">(máximo ${MAXIMO_DE_MITPETS})</span></p>` : ''}`;
  }
}

/* El Refugio: arriba, los que hoy se van contigo; abajo, los que todavía no te conocen, con lo que les falta. La página los
   trae repartidos como para quien llega por primera vez. */
function reparteElRefugio() {
  const esperan = busca('#te-esperan .tarjetas');
  todos('#por-conocer [data-esp]').forEach(tarjeta => {
    const amistad = amistadCon(tarjeta.dataset.esp);
    if (amistad.yaEs) {
      tarjeta.href = `adoptar.html?especie=${amistad.especie}#adoptar-form`;
      esperan.appendChild(tarjeta);
      return;
    }
    tarjeta.insertAdjacentHTML(
      'beforeend',
      `${barraDeAmistad(amistad)}<small>${amistad.lleva} de ${amistad.pide} huellas</small>`,
    );
  });
  busca('#por-conocer').hidden = !busca('#por-conocer [data-esp]');
  if (partida.pets.length) {
    busca('#te-esperan h2').textContent = 'Te esperan hoy';
    busca('#te-esperan .nota').textContent = 'Son tus amigos: se van contigo hoy mismo.';
  }
}

function ofreceA(especie) {
  const formulario = busca('#adoptar-form');
  const [nombre] = DATOS.esp[especie];
  const retrato = busca('#ad-img');
  busca('#ad-especie').value = especie;
  busca('#ad-nombre').value = nombre;
  busca('#ad-titulo').textContent = `Adoptar a ${nombre}`;
  retrato.src = `img/especies/medianos/${especie}.webp`;
  retrato.alt = nombre;
  todos('#te-esperan [data-esp]').forEach(tarjeta =>
    tarjeta.classList.toggle('elegida', tarjeta.dataset.esp === especie),
  );
  formulario.hidden = false;
  setTimeout(() => formulario.scrollIntoView({ block: 'center' }), 50);
}

export function pintaAdoptar() {
  const lugar = busca('#adoptar-dyn');
  if (!lugar) return;
  reparteElRefugio();
  const deHoy = busca(`[data-esp="${especieDelDia()}"]`);
  if (deHoy) deHoy.insertAdjacentHTML('afterbegin', '<span class="sello">¡Su día!</span>');
  if (partida.pets.length >= MAXIMO_DE_MITPETS) {
    lugar.innerHTML = `<div class="aviso">Ya cuidas ${MAXIMO_DE_MITPETS} Mitpets: es el máximo que cabe en tu casa.</div>`;
    return;
  }
  const pedida = especieDeHoy(consulta.get('especie'));
  if (pedida && tieneLaClave(DATOS.esp, pedida)) {
    if (amistadCon(pedida).yaEs) ofreceA(pedida);
    else lugar.innerHTML = `<div class="aviso">${todaviaNo(pedida)}</div>`;
  }
  busca('#te-esperan').addEventListener('click', evento => {
    const tarjeta = evento.target.closest('[data-esp]');
    if (!tarjeta || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();
    history.replaceState(null, '', tarjeta.href);
    ofreceA(tarjeta.dataset.esp);
  });
}

export function pintaPiscina() {
  const fuenteDyn = busca('#fuente-dyn');
  if (fuenteDyn) {
    if (!partida.pets.length) {
      fuenteDyn.innerHTML = sinMitpets();
      return;
    }
    const mitpet = cualMitpet();
    const otroMitpet = partida.pets[mitpet];
    const claves = Object.keys(partida.brushes).filter(clave => DATOS.pin[clave] && partida.brushes[clave] > 0);
    let html = `${eligeMitpet('fuente.html', mitpet)}<div class="centro">${imagenDe(mitpet, 220, `Retrato de ${otroMitpet.name}`)}<p><b>${escapa(otroMitpet.name)}</b> · ${otroMitpet.paint && DATOS.pin[otroMitpet.paint] ? `pintada con ${escapa(DATOS.pin[otroMitpet.paint][0])}` : 'colores originales'}</p></div>`;
    html += claves.length
      ? `<p class="centro">Elige un pincel: al sumergirte en la fuente se usa uno y cambian los colores.</p><div class="tarjetas">${claves.map(clave => `<div class="tarjeta de-objeto">${pieza('pin', clave)}<b>${escapa(DATOS.pin[clave][0])}</b><small>× ${partida.brushes[clave]}</small><a class="btn chico azul" data-confirma="¿Pintar a ${escapa(otroMitpet.name)} con el ${escapa(DATOS.pin[clave][0])}? Se usará un pincel." href="fuente.html?accion=pintar&i=${mitpet}&pincel=${encodeURIComponent(clave)}">Pintar</a></div>`).join('')}</div>`
      : '<div class="azulito"><img src="img/especies/brinco.svg" width="56" height="56" alt=""><span>No tienes pinceles. Cómpralos con el <a href="tiendas.html?hoja=pinceles">Pincelito</a>.</span></div>';
    if (otroMitpet.paint) {
      html += `<p class="centro"><a class="btn gris" data-confirma="¿Usar el jabón arcoíris por 15,000 Mitopuntos?" href="fuente.html?accion=lavar&i=${mitpet}">Jabón arcoíris · 15,000 MP</a></p>`;
    }
    fuenteDyn.innerHTML = html;
  }
}

function barritas(mitpet) {
  const datos = {
    h: 'comida',
    e: 'rayo',
    f: 'corazon',
    l: 'gota',
  };
  return NECESIDADES.map(necesidad => {
    const clave = mitpet.needs[necesidad[0]];
    return `<div class="nec" style="--c:${necesidad[2]}" title="${necesidad[1]}: ${Math.round(clave)} de 100">${signo(datos[necesidad[0]])}${barra(clave, necesidad[2])}${signo(clave >= 60 ? 'feliz' : clave >= 30 ? 'media' : 'triste')}</div>`;
  }).join('');
}

export function vacio(especie, talla, texto, abajo) {
  return `<div class="vacio">${mascotaDePapel(especie, talla, 140)}<p>${texto}</p>${abajo || ''}</div>`;
}

export function sinMitpets() {
  return vacioDibujado(
    'nido',
    'Todavía no cuidas a ningún Mitpet. En el Refugio hay muchos esperando un hogar.',
    '<a class="btn verde-b" href="adoptar.html">Ir al Refugio</a>',
  );
}

export function recuerdaElPincel(respuesta, datos) {
  partida.clasico.ultPincel = datos.get('pincel');
}

export function reaccionaAlCuidado(respuesta, datos) {
  respuesta[3] = {
    reac: datos.get('tipo'),
  };
}

export function reaccionaALaComida(respuesta, datos) {
  respuesta[2] = `criatura.html?i=${+datos.get('i')}`;
  respuesta[3] = {
    reac: 'comer',
  };
}

export function pintaCriatura() {
  const criaturaDyn = busca('#criatura-dyn');
  if (criaturaDyn) {
    if (!partida.pets.length) {
      criaturaDyn.innerHTML = sinMitpets();
      return;
    }
    const mitpet = cualMitpet();
    const otroMitpet = partida.pets[mitpet];
    const lista = DATOS.esp[otroMitpet.species] || ['?', '', ''];
    const reac = consulta.get('reac');
    const texto = (DATOS.per.filter(cada => cada[0] === otroMitpet.persona)[0] || ['', ''])[1];
    const tope = Math.max(0, Math.floor((Date.now() - (otroMitpet.born || Date.now())) / 86400000));
    const loQueLeFalta = quejas(otroMitpet);
    const gestos = {
      acariciar: 'love',
      comer: 'eat',
      banar: 'happy',
      jugar: 'happy',
      descansar: 'sleep',
    }[reac];
    const si = expresion(otroMitpet) === 'happy' && !gestos;
    let html = `${eligeMitpet('criatura.html', mitpet)}<div class="dos"><div class="centro"><span class="retrato-vivo${QUIETO ? '' : ' respira'}">${imagenDe(mitpet, 240, `Retrato de ${otroMitpet.name}`, gestos ? ` data-expr="${gestos}"` : si ? ' data-expr="normal"' : '')}${si && !QUIETO ? imagenDe(mitpet, 240, '', ' class="parpadeo" data-expr="happy" aria-hidden="true"') : ''}<span id="reacs"></span></span><h2 style="font:700 var(--tam-4) var(--red);margin:4px 0">${escapa(otroMitpet.name)}</h2><p>${loQueLeFalta.length ? loQueLeFalta.map(cada => `<span class="estado" data-animo="${cada[0]}">${signo(cada[0])}${escapa(cada[1])}</span>`).join(' ') : `<span class="estado" data-animo="feliz" style="background-color:#e1f3dc;border-color:#bfe2b5;color:#2f5f2a">${signo('feliz')}está feliz</span>`}</p></div><div class="caja"><h2>Datos</h2><div class="in"><p><b>Especie:</b> <a href="especies.html#${escapa(otroMitpet.species)}">${escapa(lista[0])}</a> (${escapa(lista[1])})<br><b>Personalidad:</b> ${escapa(texto)}<br><b>Etapa:</b> ${etapa(otroMitpet)}${crecimiento(otroMitpet) < 200 ? ' <small class="nota">(crece con los días)</small>' : ''}<br><b>Días contigo:</b> ${tope}<br><b>Pintura:</b> ${otroMitpet.paint && DATOS.pin[otroMitpet.paint] ? escapa(DATOS.pin[otroMitpet.paint][0]) : 'colores originales'}</p>${talentos().deCriatura(otroMitpet)}${barritas(otroMitpet)}</div></div></div>`;
    html += `<div class="caja"><h2>Cuidados</h2><div class="in fila" style="justify-content:center"><a class="btn rosa" href="criatura.html?accion=cuidar&tipo=acariciar&i=${mitpet}">${signo('corazon')} Acariciar</a><a class="btn azul" href="criatura.html?accion=cuidar&tipo=banar&i=${mitpet}">${signo('gota')} Bañar</a><a class="btn" href="criatura.html?accion=cuidar&tipo=descansar&i=${mitpet}">${signo('zzz')} Siesta</a><a class="btn verde-b" href="criatura.html?accion=cuidar&tipo=jugar&i=${mitpet}">${signo('control')} Jugar a la pelota</a><a class="btn" href="mochila.html?i=${mitpet}">${signo('comida')} Darle de comer</a></div></div>`;
    html += `<div class="caja"><h2>Más opciones</h2><div class="in"><form action="criatura.html" method="get" class="fila"><input type="hidden" name="accion" value="renombrar"><input type="hidden" name="i" value="${mitpet}"><label for="nn">Nuevo nombre:</label><input id="nn" type="text" name="nombre" maxlength="20" value="${escapa(otroMitpet.name)}" required><button class="chico azul">Cambiar nombre</button></form><p class="fila">${mitpet !== partida.active ? `<a class="btn chico" href="criatura.html?accion=activa&i=${mitpet}">Que me acompañe</a>` : '<span class="etiq">Te acompaña</span>'}<a class="btn chico azul" href="fuente.html?i=${mitpet}">Poza de los Tintes</a></p></div></div>`;
    criaturaDyn.innerHTML = html;
    if (reac && !QUIETO) {
      const efectos = {
        acariciar: ['corazon', '#ff6fa5'],
        comer: ['comida', '#ff9f1c'],
        banar: ['gota', '#4dabf7'],
        jugar: ['estrella', '#ffd23f'],
        descansar: ['zzz', '#9b7bea'],
      }[reac];
      if (efectos) {
        let trozo = '';
        for (let cuenta = 0; cuenta < 7; cuenta++) {
          trozo += `<i class="reac ic ic-${efectos[0]}" style="--rc:${efectos[1]};--j:${cuenta};--x:${cuenta * 34 - 100}px"></i>`;
        }
        busca('#reacs').innerHTML = trozo;
      }
    }
  }
}

export function pintaElAguaDeLaPiscina() {
  const fuenteDyn = busca('#fuente-dyn');
  if (!!fuenteDyn && !!partida.pets.length) {
    const texto = (DATOS.pinc || {})[partida.clasico.ultPincel] || '#6ec3ff';
    fuenteDyn.insertAdjacentHTML(
      'afterbegin',
      `<svg class="fuente-svg" viewBox="0 0 280 150" role="img" aria-label="Poza de los Tintes"><g stroke="#3b2416" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M140 30q-34 -26 -60 30M140 30q34 -26 60 30M140 30v40" fill="none" stroke="${texto}" stroke-width="7"/><path d="M118 70h44v34h-44z" fill="#e9eef5"/><ellipse cx="140" cy="70" rx="34" ry="8" fill="${texto}"/><path d="M20 104q0 40 120 40t120 -40z" fill="#e9eef5"/><ellipse cx="140" cy="104" rx="120" ry="18" fill="${texto}"/><path d="M60 102q12 -6 24 0M190 106q12 -6 24 0" fill="none" stroke="#fff" stroke-width="3"/><circle cx="140" cy="24" r="8" fill="#ffd23f"/></g></svg><p class="centro nota">El agua toma el color del último pincel que usaste.</p>`,
    );
  }
}

export function recuerdaLoUltimo(respuesta, consulta, mensajes, nombre) {
  partida.clasico.ult = {
    k: nombre === 'cuidar' ? consulta.get('tipo') : nombre,
    t: Date.now(),
  };
}

export function loQuePiensa(mitpet) {
  const hora = new Date().getHours();
  const necesidades = mitpet.needs || {};
  const ult = partida.clasico.ult;
  function alguna(frases) {
    return frases[Math.floor(Math.random() * frases.length)];
  }
  const apodo = (cuentas()[cuentaId] || {}).nick || '';
  if (necesidades.h < 30) {
    return alguna(['Tengo hambrita…', '¿Vamos al mercado? Me ruge la panza.', 'Un tamalito no me caería mal.']);
  }
  if (necesidades.e < 25) {
    return alguna(['Se me cierran los ojos…', '¿Una siestita?']);
  }
  if (necesidades.l < 25) {
    return alguna(['Creo que ya me toca baño.', 'Huelo a aventura… y a lodo.']);
  }
  if (necesidades.f < 30) {
    return alguna(['¿Jugamos un ratito?', 'Hoy ando con el ánimo bajito. ¿Un apapacho?']);
  }
  if (ult && Date.now() - ult.t < 90000) {
    const frases = {
      comprar: ['¡Qué bonito lo que compramos!', '¡Estreno, estreno!'],
      comer: ['¡Estaba riquísimo!', 'Panza llena, corazón contento.'],
      acariciar: ['Otra vez, otra vez.', 'Me gustan tus apapachos.'],
      banar: ['¡Quedé rechinando de limpia!'],
      jugar: ['¡Otra ronda!', '¡Qué divertido!'],
      descansar: ['Qué rica siesta.'],
      pintar: ['¿Me veo bien con este color?'],
      adoptar: ['¡Gracias por adoptarme!'],
    }[ult.k];
    if (frases) {
      return alguna(frases);
    }
  }
  if (busca('.interior')) {
    return alguna(['¿Qué vamos a llevar?', 'Solo estoy viendo… bueno, eso sí lo quiero.']);
  } else if (PAGINA === 'juego' || PAGINA === 'juegos') {
    return alguna(['¡Yo quiero jugar!', 'Hoy sí rompemos el récord.']);
  } else if (hora < 6) {
    return alguna(['Es muy tarde… zzz']);
  } else if (hora < 12) {
    return alguna([`¡Buenos días${apodo ? `, ${apodo}` : ''}!`, '¿A dónde vamos hoy?']);
  } else if (hora < 19) {
    return alguna([`¡Buenas tardes${apodo ? `, ${apodo}` : ''}!`, '¿Damos una vuelta por el Centro de Mitopía?']);
  } else {
    return alguna([`¡Buenas noches${apodo ? `, ${apodo}` : ''}!`, 'Mira cuántas estrellas.']);
  }
}

/* El mismo Mitpet en sus tres etapas; la de hoy va resaltada y las que faltan, en silueta. */
const ETAPAS = [
  ['Bebé', 0, 72, 'bebe'],
  ['Joven', 100, 96, 'joven'],
  ['Mayor', 999, 120, 'mayor'],
];

function etapasDeSuVida(mitpet) {
  const suEtapa = etapa(mitpet);
  const lugar = ETAPAS.findIndex(([nombre]) => nombre === suEtapa);
  const pasos = ETAPAS.map(([nombre, talla, lado, dibujo], indice) => {
    const cuando = indice === lugar ? ' class="aqui" aria-current="step"' : indice > lugar ? ' class="falta"' : '';
    return `<li${cuando}>${imagenDe({ ...mitpet, growth: talla }, lado, `${mitpet.name} de ${nombre.toLowerCase()}`, ' data-expr="happy"')}<b>${estampa(`etapas/${dibujo}`, 44)}${nombre}</b></li>`;
  });
  return `<ol class="etapas" aria-label="Etapas de ${escapa(mitpet.name)}">${pasos.join('')}</ol>`;
}

export function pintaLaVidaDelMitpet() {
  const criaturaDyn = busca('#criatura-dyn');
  if (!!criaturaDyn && !!partida.pets.length) {
    const mitpet = cualMitpet();
    const otroMitpet = partida.pets[mitpet];
    const avance = clasico();
    if (otroMitpet.born) {
      const fecha = new Date(otroMitpet.born);
      const anio = HOY.getFullYear();
      if (fecha.getMonth() === HOY.getMonth() && fecha.getDate() === HOY.getDate() && anio > fecha.getFullYear()) {
        avance.cumple = avance.cumple || {};
        const texto = `${otroMitpet.name || mitpet}|${otroMitpet.born}`;
        if (avance.cumple[texto] !== anio) {
          avance.cumple[texto] = anio;
          partida.coins += 10000;
          escribeEnElDiario('¡Hoy fue mi cumpleaños de adopción!');
          guardaLaPartida();
          pintaLaBarra();
          avisoDeLaPagina(
            `¡Hoy ${otroMitpet.name} cumple ${anio - fecha.getFullYear()}${anio - fecha.getFullYear() > 1 ? ' años' : ' año'} contigo! Regalo: 10,000 Mitopuntos.`,
          );
          confeti();
        }
        criaturaDyn.insertAdjacentHTML(
          'afterbegin',
          `<p class="cumple">${signo('pastel', 'g')} ¡Feliz cumpleaños de adopción, ${escapa(otroMitpet.name)}!</p>`,
        );
      }
    }
    const lista = (avance.diario || []).slice(-7).reverse();
    criaturaDyn.insertAdjacentHTML(
      'beforeend',
      `<div class="dos"><div class="caja"><h2>Crecimiento</h2><div class="in">${etapasDeSuVida(otroMitpet)}<p class="nota">Bebé los 2 primeros días, joven hasta el sexto y ya mayor después.</p></div></div><div class="caja"><h2>Diario de ${escapa(otroMitpet.name)}</h2><div class="in diario">${lista.length ? lista.map(uno => `<p><b>${MITOPIA_VOZ.dia(uno[0])}</b> ${uno[1].map(escapa).join(' ')}</p>`).join('') : '<p class="nota">Todavía no hay nada escrito. Lo que vivan ustedes dos se anota aquí solo.</p>'}</div></div></div>`,
    );
  }
}

export function cuentaElCuidado() {
  partida.clasico.totalCuid = (partida.clasico.totalCuid | 0) + 1;
}

export function ponLaConvivencia() {
  const conviven = busca('.conviven');
  if (conviven && partida.pets.length > 1 && !busca('img', conviven)) {
    const mitpet = cualMitpet();
    const otroMitpet =
      (mitpet + 1 + Math.floor(azarDe(`amiga${claveDelDia()}${mitpet}`)() * (partida.pets.length - 1))) %
      partida.pets.length;
    if (otroMitpet !== mitpet) {
      conviven.insertAdjacentHTML(
        'afterbegin',
        `<span class="juntas">${imagenDe(mitpet, 72, partida.pets[mitpet].name, ' data-expr="happy"')}${imagenDe(otroMitpet, 72, partida.pets[otroMitpet].name, ' data-expr="love"')}</span>`,
      );
      pintaLosRetratos();
    }
  }
}
