/* La prueba con personas. Quien entra por su enlace (index.html?prueba=1) recorre Mitopía como cualquiera y, cuando quiera,
   cuenta cómo le fue. No se le pide cuenta ni nombre: viajan sus respuestas, el tipo de aparato y hasta dónde llegó. JROV las lee
   en el Centro de mando, pestaña «Salud». La invitación la da herramientas/puertas-abiertas/recursos/mando-prueba.js. */
import { almacen } from '../nucleo/almacen.js';
import { busca } from '../nucleo/dom.js';
import { consulta, DATOS, PAGINA } from '../nucleo/pagina.js';
import { ventana } from '../nucleo/ventanas.js';
import { partida } from '../partida/partida.js';
import { esperaALaNube, tieneCuenta } from './sesion.js';

const CLAVE = 'mitopia_prueba'; /* localStorage: 'invitada' desde que entra por el enlace, 'lista' cuando ya contó */
const SIN_CINTA = ['mando', 'juego', 'aventura'];
const LO_MAS_LARGO = 600;

/* Lo que se elige de una lista: nombre del dato, pregunta y respuestas. */
const PREGUNTAS = [
  ['entendio', '¿Se entiende qué se hace en Mitopía?', { si: 'Sí', 'mas-o-menos': 'Más o menos', no: 'No' }],
  ['facil', '¿Fue fácil moverte y encontrar las cosas?', { si: 'Sí', 'mas-o-menos': 'Más o menos', no: 'No' }],
  ['volveria', '¿Volverías mañana?', { si: 'Sí', 'tal-vez': 'Tal vez', no: 'No' }],
];
/* Lo que se escribe, si se quiere. */
const RENGLONES = [
  ['gusto', '¿Qué te gustó más?'],
  ['confundio', '¿Qué te confundió o no funcionó?'],
];

function aparato() {
  const { userAgent, platform, maxTouchPoints } = navigator;
  if (/iPhone|iPod/.test(userAgent)) return 'iphone';
  if (/iPad/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) return 'ipad';
  if (/Android/.test(userAgent)) return 'android';
  return /Windows|Macintosh|Linux|CrOS/.test(userAgent) ? 'compu' : 'otro';
}

/* Hasta dónde llegó: la guía de los primeros pasos ya lo lleva contado. */
export function loQueHizo() {
  const { p: pasos = 0 } = (partida.clasico.m236 || {}).guia || {};
  const hechos = {
    adopta: partida.pets.length > 0,
    come: pasos >= 2 || partida.clasico.totalCuid > 0,
    tierra: pasos >= 3,
    juega: pasos >= 4 || (partida.stats || {}).games > 0,
    cuenta: tieneCuenta(),
  };
  return Object.keys(hechos).filter(paso => hechos[paso]);
}

function deUnaLista([dato, pregunta, respuestas]) {
  const opciones = Object.entries(respuestas).map(
    ([valor, texto]) =>
      `<label><input type="radio" name="${dato}" value="${valor}" required><span>${texto}</span></label>`,
  );
  return `<fieldset><legend>${pregunta}</legend><div class="opciones">${opciones.join('')}</div></fieldset>`;
}

function porEscrito([dato, pregunta]) {
  return `<label class="escrito">${pregunta}<textarea name="${dato}" rows="2" maxlength="${LO_MAS_LARGO}" placeholder="Si quieres"></textarea></label>`;
}

function manda(formulario) {
  const { elements } = formulario;
  const datos = {
    p_aparato: aparato(),
    p_ancho: window.screen.width,
    p_hizo: loQueHizo(),
    p_version: String(DATOS.ver || ''),
  };
  [...PREGUNTAS, ...RENGLONES].forEach(([dato]) => (datos[`p_${dato}`] = elements[dato].value));
  return esperaALaNube().then(nube => {
    if (!nube || !nube.activo) throw new Error('sin conexión');
    return nube.consulta('deja_opinion', datos);
  });
}

function preguntaComoLeFue() {
  const recuadro = ventana({
    titulo: 'Cuéntanos cómo te fue',
    html: `<form class="opinion">${PREGUNTAS.map(deUnaLista).join('')}${RENGLONES.map(porEscrito).join('')}<p class="nota">No escribas tu nombre ni datos de nadie. Con tus respuestas se manda qué aparato usas y hasta dónde llegaste, para saber qué arreglar.</p><p class="falla" role="alert" hidden></p><button class="btn verde-b" type="submit">Enviar</button></form>`,
    botones: [],
  });
  const formulario = busca('.opinion', recuadro);
  const falla = busca('.falla', formulario);
  const boton = busca('[type=submit]', formulario);
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    boton.disabled = true;
    falla.hidden = true;
    manda(formulario)
      .then(() => {
        almacen.set(CLAVE, 'lista');
        busca('.en-prueba')?.remove();
        formulario.outerHTML =
          '<p class="gracias" role="status"><b>¡Gracias!</b> Tu opinión ya llegó. Sigue paseando cuanto quieras.</p>';
      })
      .catch(() => {
        boton.disabled = false;
        falla.hidden = false;
        falla.textContent =
          'No se pudo enviar. Revisa tu conexión y toca «Enviar» otra vez: lo que escribiste sigue aquí.';
      });
  });
}

/* La cinta de quien participa en la prueba, hasta que cuente cómo le fue. Va en lo alto de la página; en la portada, al final: ahí
   se prueba también la primera impresión, y tiene que verla como cualquiera. */
export function ponLaPrueba() {
  if (consulta.get('prueba') === '1' && almacen.get(CLAVE) !== 'lista') almacen.set(CLAVE, 'invitada');
  if (almacen.get(CLAVE) !== 'invitada' || SIN_CINTA.includes(PAGINA)) return;
  busca('main').insertAdjacentHTML(
    PAGINA === 'portada' ? 'beforeend' : 'afterbegin',
    '<aside class="en-prueba" aria-label="La prueba de Mitopía"><p>Estás probando Mitopía. Paséate a tu gusto y luego cuéntanos.</p><button type="button" class="btn azul">Contar cómo me fue</button></aside>',
  );
  busca('.en-prueba .btn').addEventListener('click', preguntaComoLeFue);
}
