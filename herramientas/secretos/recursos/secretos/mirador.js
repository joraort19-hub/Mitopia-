// Mitopía · secretos de los interiores: el mirador, donde se explora una ilustración.
//
// Abre la escena a pantalla completa. En celular se recorre de lado con el dedo; en computadora cabe entera. Junto a
// ella van la historia del lugar y su acertijo. Tocar el dibujo siempre contesta algo: el secreto, una curiosidad o
// qué tan cerca se anda. También se puede recorrer con el teclado: flechas para mover la lupa y Entrar para mirar.
import { PISTAS, PREMIO, anotaLaCuriosidad, apunta, avanceDe, conDe, curiosidadesVistas, guardadoDe, hallaElSecreto, queHayEn } from './reglas.js';
import { elEscudo, elMedallon, elTesoro, ic, laEscena } from './piezas.js';
import { EPILOGO, LUGARES, TIERRAS } from './tablas.js';

const MEDIDA_DE_LA_ESCENA = '(orientation: portrait) 95vh, 75vw';
const PASO_DE_LA_LUPA = 3;                   // % de la escena que avanza la lupa con cada flecha
const LO_QUE_TARDA_EL_HALLAZGO = 1100;       // milisegundos que la escena se acerca al secreto antes de contarlo
const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

// Lo que se dice cuando no hay nada donde se tocó. Se van turnando para no repetirse.
const NADA_AQUI = {
  frio: ['Por aquí no hay nada fuera de lo común.', 'Bonito rincón, pero no es este.', 'Aquí todo está en su lugar. Prueba más lejos.'],
  tibio: ['Mmm… por este lado se siente algo.', 'Vas por buen camino.', 'No es aquí, pero ya no estás tan lejos.'],
  caliente: ['¡Casi! Está muy cerquita.', 'Lo tienes junto a tu dedo.', 'Un poquito más y lo encuentras.'],
};
const BOTON_DE_PISTA = ['Dame una pista', 'Ilumina la zona', 'Enséñame dónde está'];

const sinAnimaciones = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (milisegundos) => new Promise((listo) => { setTimeout(listo, milisegundos); });
const acota = (numero, menor, mayor) => Math.min(mayor, Math.max(menor, numero));

/** El esqueleto del mirador: la cabecera, la escena, lo que contesta el lugar y la hoja con la historia. */
function armaElMarco(portal, lugar, historia) {
  const marco = document.createElement('dialog'), nombre = portal.escapa(lugar.nombre);
  marco.className = 'sc-mirador';
  marco.setAttribute('aria-label', `${lugar.nombre}: explorar la ilustración`);
  marco.innerHTML =
    `<header class="sc-cabecera">${elEscudo(lugar.tierra, 32)}<div><h2>${nombre}</h2><small>${portal.escapa(TIERRAS[lugar.tierra].nombre)}</small></div>` +
    `<button type="button" class="sc-cierra" aria-label="Cerrar">${ic('cerrar')}</button></header>` +
    '<div class="sc-ventana"><div class="sc-escena" tabindex="0" role="application" ' +
    `aria-label="Ilustración ${portal.escapa(conDe(lugar.enFrase))}. Mueve la lupa con las flechas y presiona Entrar para mirar de cerca.">` +
    `${laEscena(historia.escena, '', MEDIDA_DE_LA_ESCENA)}<i class="sc-sombra" aria-hidden="true"></i><i class="sc-zona" aria-hidden="true" hidden></i><i class="sc-lupa" aria-hidden="true"></i></div></div>` +
    '<p class="sc-dice" role="status"></p><div class="sc-hoja"><div class="sc-texto"></div></div>';
  return marco;
}

/** Abre el mirador en el lugar `clave`. `alCambiar` se llama cada vez que ese lugar cambia de estado. */
export async function abreElMirador(portal, clave, alCambiar = () => {}) {
  const lugar = LUGARES[clave], tierra = TIERRAS[lugar.tierra];
  const historia = (await import(`./historias/${lugar.tierra}.js`)).default[clave];
  const mio = guardadoDe(portal.partida()), marco = armaElMarco(portal, lugar, historia);
  const uno = (selector) => marco.querySelector(selector);
  const ventana = uno('.sc-ventana'), escena = uno('.sc-escena'), dice = uno('.sc-dice'), hoja = uno('.sc-hoja'), texto = uno('.sc-texto'), zona = uno('.sc-zona'), lupa = uno('.sc-lupa');
  const { secreto, curiosidades } = historia, escapa = portal.escapa;
  const mirando = { x: 50, y: 50 };          // donde está la lupa del teclado
  let ocupado = false, turno = 0;

  const hallado = () => Boolean(mio.hallados[clave]);
  const pon = (pieza, punto) => { pieza.style.left = `${punto.x}%`; pieza.style.top = `${punto.y}%`; };

  /** Lleva la ventana a ese punto de la escena (solo se nota donde la escena no cabe entera). */
  function lleva(punto, suave = true) {
    ventana.scrollTo({ left: punto.x / 100 * escena.offsetWidth - ventana.clientWidth / 2, behavior: suave && !sinAnimaciones() ? 'smooth' : 'auto' });
  }

  /** Lo que se dice de lo que se tocó. `enlace`: [dirección, letrero], si desde ese detalle se va a otra página. */
  function contesta(frase, tono = '', enlace = null) {
    dice.className = `sc-dice ${tono}`.trim();
    dice.textContent = frase;
    if (enlace) dice.innerHTML = `<span>${escapa(frase)}</span><a class="btn chico verde-b" href="${escapa(enlace[0])}">${escapa(enlace[1])}</a>`;
  }

  /** La onda que queda donde se tocó. */
  function marca(punto, tono) {
    const onda = document.createElement('i');
    onda.className = `sc-onda ${tono}`;
    pon(onda, punto);
    onda.addEventListener('animationend', () => onda.remove());
    escena.append(onda);
  }

  function alumbra(punto, radio, clase) {
    pon(zona, punto);
    zona.style.width = `${2 * radio}%`;
    zona.className = `sc-zona ${clase}`;
    zona.hidden = false;
  }

  /** La zona de la segunda pista es amplia y no está centrada en el secreto: hay que seguir mirando. */
  function alumbraLaZona() {
    const radio = secreto.r * 2.4;
    alumbra({ x: acota(secreto.x + secreto.r * 0.9, radio * 0.6, 100 - radio * 0.6), y: acota(secreto.y - secreto.r * 0.9, 12, 88) }, radio, 'sc-amplia');
  }

  const alumbraElSecreto = (clase) => alumbra(secreto, secreto.r, clase);

  // ------------------------------------------------------------ la hoja

  const lasCuriosidades = () => {
    const vistas = curiosidadesVistas(mio, clave), faltan = curiosidades.length - vistas;
    return `<p class="sc-curiosidades">${ic('estrella')} ${faltan ? `Curiosidades del lugar: ${vistas} de ${curiosidades.length}. Hay detalles que también tienen algo que contar.` : 'Ya leíste todas las curiosidades de este lugar.'}</p>`;
  };

  function hojaPorHallar() {
    const nivel = mio.pistas[clave] | 0;
    texto.innerHTML =
      `<p class="sc-leyenda">${escapa(historia.leyenda)}</p>` +
      `<div class="sc-acertijo"><h3>El acertijo</h3><p>${historia.acertijo.map(escapa).join('<br>')}</p></div>` +
      (nivel ? `<p class="sc-pista">${ic('lupa')} ${escapa(historia.pista)}</p>` : '') +
      (nivel < PISTAS ? `<p class="sc-botones"><button type="button" class="sc-pide">${BOTON_DE_PISTA[nivel]}</button></p>` : '') +
      lasCuriosidades();
  }

  function lineaDeLaTierra() {
    const { hallados, total, completa } = avanceDe(lugar.tierra, LUGARES, mio);
    const cuales = `secretos ${escapa(conDe(tierra.enFrase))}`;
    return completa ? `Encontraste los ${total} ${cuales}.` : `Llevas ${hallados} de ${total} ${cuales}.`;
  }

  /** `ganado` trae lo que se acaba de ganar; sin él, es una visita a un secreto ya encontrado. */
  function hojaHallada(ganado = null) {
    const { comida, porque } = historia.obsequio;
    const regalos = ganado ? `<ul class="sc-regalos"><li>${elMedallon(clave, 44)}<span><b>Un recuerdo que solo existe aquí</b>Quedó en tu Álbum de secretos.</span></li>` +
      `<li>${portal.iconoDeComida(comida, 44)}<span><b>${escapa(portal.nombreDeComida(comida))}</b>${escapa(porque)}</span></li>` +
      `<li><i class="sc-moneda" aria-hidden="true"></i><span><b>+${portal.numero(PREMIO.lugar)} MP</b>Por tener buen ojo.</span></li></ul>` +
      (ganado.avisos.length ? `<p class="nota">${escapa(ganado.avisos.join(' '))}</p>` : '') : '';
    const elFinal = Boolean(mio.tesoros[lugar.tierra]);
    texto.innerHTML =
      `<div class="sc-hallado">${elMedallon(clave, 132, 'sc-grande')}<h3 tabindex="-1">${escapa(secreto.recuerdo)}</h3><p>${escapa(secreto.relato)}</p></div>${regalos}` +
      `<p class="sc-avance">${lineaDeLaTierra()}</p>` +
      `<p class="sc-botones">${elFinal ? '<button type="button" class="sc-final verde-b">Leer el final de la historia</button>' : ''}` +
      `${portal.pagina === 'secretos' ? '' : '<a class="btn azul" href="cuaderno.html?hoja=secretos">Ver mi álbum</a>'}</p>` +
      `<details class="sc-otra-vez"><summary>La historia del lugar</summary><p>${escapa(historia.leyenda)}</p></details>${lasCuriosidades()}`;
    hoja.scrollTop = 0;
  }

  /** El final de la historia de la tierra y el tesoro que deja; con las nueve, el botón para el final de todo. */
  function hojaDelFinal() {
    const { final, tesoro, titulo } = tierra;
    texto.innerHTML =
      `<div class="sc-hallado">${elTesoro(lugar.tierra, 168)}<h3 tabindex="-1">${escapa(final.titulo)}</h3><p>${escapa(final.relato)}</p></div>` +
      `<ul class="sc-regalos"><li>${elTesoro(lugar.tierra, 44)}<span><b>${escapa(tesoro.nombre)}</b>${escapa(tesoro.descripcion)} Una vez al día le hace un bien a tu Mitpet.</span></li>` +
      `<li>${ic('trofeo')}<span><b>Título: ${escapa(titulo)}</b>Póntelo en <a href="mundo.html">Mundo vivo</a>.</span></li>` +
      `<li><i class="sc-moneda" aria-hidden="true"></i><span><b>+${portal.numero(PREMIO.tierra)} MP</b>De parte de toda la tierra.</span></li></ul>` +
      `<p class="sc-botones">${mio.fin ? '<button type="button" class="sc-epilogo verde-b">Leer el último secreto</button>' : ''}${portal.pagina === 'secretos' ? '' : '<a class="btn azul" href="cuaderno.html?hoja=secretos#tesoros">Ver mis tesoros</a>'}</p>`;
    hoja.scrollTop = 0;
    uno('.sc-hallado h3').focus({ preventScroll: true });
  }

  function hojaDelEpilogo() {
    texto.innerHTML =
      `<div class="sc-hallado"><div class="sc-nueve">${Object.keys(TIERRAS).map((cual) => elTesoro(cual, 56)).join('')}</div><h3 tabindex="-1">${escapa(EPILOGO.titulo)}</h3><p>${escapa(EPILOGO.relato)}</p></div>` +
      `<ul class="sc-regalos"><li>${ic('trofeo')}<span><b>Título: ${escapa(EPILOGO.tituloDelJugador)}</b>Póntelo en <a href="mundo.html">Mundo vivo</a>.</span></li>` +
      `<li><i class="sc-moneda" aria-hidden="true"></i><span><b>+${portal.numero(PREMIO.fin)} MP</b>De las nueve tierras.</span></li></ul>`;
    hoja.scrollTop = 0;
    uno('.sc-hallado h3').focus({ preventScroll: true });
  }

  // ------------------------------------------------------------ lo que pasa al tocar

  function saluda() {
    if (hallado()) contesta('Ya encontraste el secreto de este lugar. Puedes seguir mirando.');
    else contesta(ventana.scrollWidth > ventana.clientWidth + 2 ? 'Desliza la ilustración con el dedo y toca lo que te llame la atención.' : 'Mira bien la ilustración y toca lo que te llame la atención.');
  }

  /** El hallazgo: se guarda primero, luego la escena se acerca al secreto y al final se cuenta. */
  async function halla() {
    ocupado = true;
    const ganado = hallaElSecreto(portal, mio, clave, historia, LUGARES);
    alCambiar();
    contesta('¡Lo encontraste!', 'sc-oro');
    lleva(secreto);
    alumbraElSecreto('sc-brilla');
    escena.style.setProperty('--sc-x', `${secreto.x}%`);
    escena.style.setProperty('--sc-y', `${secreto.y}%`);
    escena.classList.add('sc-se-acerca');
    if (!sinAnimaciones()) await espera(LO_QUE_TARDA_EL_HALLAZGO);
    hojaHallada(ganado);
    marco.classList.add('sc-contando');
    uno('.sc-hallado h3').focus({ preventScroll: true });
    if (!sinAnimaciones()) await espera(LO_QUE_TARDA_EL_HALLAZGO);
    escena.classList.remove('sc-se-acerca');
    contesta(ganado.tierraCompleta ? `¡Era el último! La historia ${conDe(tierra.enFrase)} ya está completa.` : 'Puedes seguir mirando la ilustración.', ganado.tierraCompleta ? 'sc-oro' : '');
    ocupado = false;
  }

  function mira(punto) {
    if (ocupado) return;
    const hay = queHayEn(historia, punto, escena.offsetWidth);
    if (hay.tipo === 'secreto' && !hallado()) { halla(); return; }
    if (hay.tipo === 'secreto') { marca(secreto, 'sc-oro'); contesta(`${secreto.recuerdo}: ya es tuyo.`, 'sc-oro'); return; }
    if (hay.tipo === 'curiosidad') {
      marca(punto, 'sc-curiosa');
      contesta(curiosidades[hay.cual].texto, 'sc-curiosa', curiosidades[hay.cual].enlace);
      if (!((mio.vistas[clave] | 0) & (1 << hay.cual))) {
        anotaLaCuriosidad(mio, clave, hay.cual);
        apunta(portal, mio);
        uno('.sc-curiosidades').outerHTML = lasCuriosidades();
      }
      return;
    }
    if (hallado()) { marca(punto, 'sc-frio'); contesta('Aquí no hay más que una vista bonita.'); return; }
    marca(punto, `sc-${hay.cerca}`);
    contesta(NADA_AQUI[hay.cerca][turno++ % NADA_AQUI[hay.cerca].length], `sc-${hay.cerca}`);
  }

  /** Vuelve a poner lo que las pistas ya habían enseñado (al abrir y al pedir otra). */
  function ensenaLasPistas(suave) {
    const nivel = hallado() ? 0 : mio.pistas[clave] | 0;
    if (nivel === 2) alumbraLaZona();
    if (nivel === 3) { alumbraElSecreto('sc-exacta'); Object.assign(mirando, { x: secreto.x, y: secreto.y }); pon(lupa, mirando); }
    if (nivel > 1) lleva(secreto, suave);
  }

  function daUnaPista() {
    mio.pistas[clave] = Math.min(PISTAS, (mio.pistas[clave] | 0) + 1);
    apunta(portal, mio);
    hojaPorHallar();
    ensenaLasPistas(true);
    contesta(['Una pista para que sigas buscando.', 'Es por aquí, dentro de la luz.', 'Ahí está. Tócalo.'][mio.pistas[clave] - 1]);
  }

  // ------------------------------------------------------------ los eventos

  escena.addEventListener('click', (toque) => {
    const caja = escena.getBoundingClientRect();
    mira({ x: 100 * (toque.clientX - caja.left) / caja.width, y: 100 * (toque.clientY - caja.top) / caja.height });
  });
  escena.addEventListener('keydown', (tecla) => {
    const rumbo = FLECHAS[tecla.key];
    if (rumbo) {
      mirando.x = acota(mirando.x + rumbo[0] * PASO_DE_LA_LUPA, 1, 99);
      mirando.y = acota(mirando.y + rumbo[1] * PASO_DE_LA_LUPA, 1, 99);
      pon(lupa, mirando);
      lleva(mirando, false);
    } else if (tecla.key === 'Enter' || tecla.key === ' ') mira({ ...mirando });
    else return;
    tecla.preventDefault();
  });
  hoja.addEventListener('click', (toque) => {
    if (toque.target.closest('.sc-pide')) daUnaPista();
    else if (toque.target.closest('.sc-final')) hojaDelFinal();
    else if (toque.target.closest('.sc-epilogo')) hojaDelEpilogo();
  });
  uno('.sc-cierra').addEventListener('click', () => marco.close());
  marco.addEventListener('close', () => {
    marco.remove();
    document.documentElement.classList.remove('sc-sin-rodar');
  });

  if (hallado()) hojaHallada();
  else hojaPorHallar();
  pon(lupa, mirando);
  document.documentElement.classList.add('sc-sin-rodar');
  document.body.append(marco);
  marco.showModal();
  lleva({ x: 50, y: 50 }, false);
  saluda();
  ensenaLasPistas(false);
  escena.focus({ preventScroll: true });
}
