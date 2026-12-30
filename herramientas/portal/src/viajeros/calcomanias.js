/* Las calcomanías: los retratos que ya conociste sirven para reaccionar en el chat del club, la Plaza, los muros, las notas
   y las cartas de tus Mitpets.

   Dentro de un mensaje viajan como texto («:azulin:»). Así pasan por los mismos filtros que cualquier palabra y el servidor
   no necesita saber de ellas; al mostrarlo, `conCalcomanias` pone el dibujo en su lugar. */
import { LOS_PERSONAJES, personajePorId, personajesConocidos } from './personajes.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';

const CLAVE = /:([a-z]{4,12}):/g;
const SUELTAS = 3; /* hasta tres calcomanías sin texto se ven en grande */

const claveDe = ({ id }) => `:${id.slice(2)}:`;

const porClave = clave => LOS_PERSONAJES.find(personaje => claveDe(personaje) === clave);

/** El dibujo de una calcomanía. */
export function laCalcomania(id, lado) {
  const personaje = personajePorId(id);
  return personaje
    ? `<img class="calco" src="img/personajes/${id}-c.webp" width="${lado}" height="${lado}" alt="Calcomanía de ${escapa(personaje.nombre)}" decoding="async">`
    : '';
}

/** Un mensaje ya listo para mostrarse: el texto, escapado, y sus calcomanías dibujadas. */
export function conCalcomanias(texto) {
  const crudo = String(texto || '');
  const puestas = (crudo.match(CLAVE) || []).filter(porClave);
  if (!puestas.length) return escapa(crudo);
  const solas = puestas.length <= SUELTAS && !crudo.replace(CLAVE, clave => (porClave(clave) ? '' : clave)).trim();
  const html = escapa(crudo).replace(CLAVE, clave =>
    porClave(clave) ? laCalcomania(porClave(clave).id, solas ? 96 : 30) : clave,
  );
  return solas ? `<span class="calcos">${html}</span>` : html;
}

/** La hoja con las calcomanías que ya tienes. `alElegir` recibe el personaje. */
export function hojaDeCalcomanias(alElegir) {
  const hoja = document.createElement('div');
  hoja.className = 'calco-hoja';
  const tengo = personajesConocidos();
  hoja.innerHTML = tengo.length
    ? `<ul>${tengo.map(({ id, nombre }) => `<li><button type="button" data-calco="${id}" title="${escapa(nombre)}">${laCalcomania(id, 64)}</button></li>`).join('')}</ul>${tengo.length < LOS_PERSONAJES.length ? `<p>Tienes ${tengo.length} de ${LOS_PERSONAJES.length}. <a href="album.html?hoja=avatares#personajes">Mira quién sale hoy</a>.</p>` : ''}`
    : '<p>Todavía no tienes calcomanías. Te las dan los personajes que pasean por los mapas. <a href="album.html?hoja=avatares#personajes">Mira quién sale hoy</a>.</p>';
  todos('[data-calco]', hoja).forEach(boton => {
    boton.addEventListener('click', () => alElegir(personajePorId(boton.dataset.calco)));
  });
  return hoja;
}

/* Pone la clave al final de lo que ya se escribió, si cabe. */
function agrega(campo, clave) {
  const texto = `${campo.value.trim()} ${clave} `.trimStart();
  if (campo.maxLength > 0 && texto.trim().length > campo.maxLength) return;
  campo.value = texto;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  campo.focus();
}

/** Pone junto a `campo` el botón que abre la hoja. Si no hay nada escrito, elegir una la manda enseguida;
    con `soloEscribe` (una nota que va con otra cosa) nada más la agrega. */
export function ponLasCalcomanias(formulario, campo, { soloEscribe = false } = {}) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'calco-abre';
  boton.setAttribute('aria-label', 'Calcomanías');
  boton.setAttribute('aria-expanded', 'false');
  boton.innerHTML = signo('feliz');
  campo.insertAdjacentElement('afterend', boton);
  let hoja = null;
  const cierra = () => {
    if (hoja) hoja.remove();
    hoja = null;
    boton.setAttribute('aria-expanded', 'false');
  };
  const elige = personaje => {
    const mandaYa = !soloEscribe && !campo.value.trim();
    agrega(campo, claveDe(personaje));
    if (!mandaYa) return;
    cierra();
    const manda = busca('button:not([type="button"])', formulario);
    if (!manda.disabled) manda.click();
  };
  boton.addEventListener('click', () => {
    if (hoja) {
      cierra();
      return;
    }
    hoja = hojaDeCalcomanias(elige);
    formulario.insertAdjacentElement('afterend', hoja);
    boton.setAttribute('aria-expanded', 'true');
  });
}
