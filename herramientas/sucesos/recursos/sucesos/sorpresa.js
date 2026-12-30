// Mitopía · Sucesos sorpresa: avisos cortos, con su ilustración, de lo que va pasando mientras se pasea.
//
// Salen en el rincón de avisos, de uno en uno y con un rato entre uno y otro. El portal decide en qué páginas y entrega la
// puerta (herramientas/portal/src/mundo/sucesos.js); cuál sigue y cuándo lo dice reparte.js.
import MAZO from './mazo.js';
import { conElNombre, elige, esperaEnLaPagina, loContado, siguienteVez } from './reparte.js';

const LLAVE = 'mitopia_sucesos';              // { vistos, contados, sigue }: qué ha salido en este dispositivo y cuándo toca otro
const GANAS_DE_NOTICIA = 0.2;                 // qué tan seguido se cuenta lo que pasa en Mitopía en vez de una sorpresa
const NOTICIAS_A_MANO = 6, NOTICIAS_EN_LA_MEMORIA = 12;
const AL_RATO = 4000;                         // si no es buen momento, se vuelve a ver en este tiempo
const MAS_TIEMPO_PARA_TOCAR = 6000, DESPEDIDA = 2600;
const LADO = 104;
const CINTAS = ['¡De repente!', 'Mientras paseabas', 'Justo ahora'];

function memoria() {
  try {
    return { vistos: [], contados: [], sigue: 0, ...JSON.parse(localStorage.getItem(LLAVE)) };
  } catch (error) {
    return { vistos: [], contados: [], sigue: 0 };
  }
}
function recuerda(cambios) {
  try {
    localStorage.setItem(LLAVE, JSON.stringify({ ...memoria(), ...cambios }));
  } catch (error) { /* sin lugar donde anotarlo, a lo más se repite uno */ }
}

/* ---------- la tarjeta ---------- */

function elDibujo({ dibujo, lugar }, puerta) {
  if (dibujo === 'mitpet') return puerta.retrato(LADO);
  const [tipo, id] = dibujo.split(':');
  if (id) return puerta.icono(tipo, id, LADO);
  const [ancho, alto] = lugar ? [640, 360] : [LADO, LADO];
  return `<img src="img/${dibujo}.webp" width="${ancho}" height="${alto}" alt="">`;
}

function laCinta({ hace, da }) {
  if (hace) return hace[0].toUpperCase() + hace.slice(1);
  return da ? '¡Sorpresa!' : CINTAS[Math.floor(Math.random() * CINTAS.length)];
}

function loQueSePuedeHacer({ da, ve }, puerta) {
  if (da) {
    const [tipo, cual] = da.split(':');
    const regalo = tipo === 'mp' ? `${puerta.numero(Number(cual))} MP` : puerta.nombreDeComida(cual);
    return `<p class="su-pie"><button type="button" class="su-recoge chico verde-b">Recoger</button><span class="su-regalo">${puerta.escapa(regalo)}</span></p>`;
  }
  if (!ve || ve[0] === puerta.direccion) return '';
  return `<p class="su-pie"><a class="btn chico azul" href="${puerta.escapa(ve[0])}">${puerta.escapa(ve[1])}</a></p>`;
}

/** La tarjeta de un suceso, sin ponerla todavía en ninguna parte. */
export function tarjetaDe(suceso, puerta) {
  const dilo = (texto) => puerta.escapa(conElNombre(texto, puerta.mitpet));
  const enMarco = suceso.dibujo.startsWith('tenderos22/') ? ' su-marco' : '';
  const tarjeta = document.createElement('article');
  tarjeta.className = `ra-tarjeta suceso${suceso.lugar ? ' su-lugar' : ''}`;
  tarjeta.setAttribute('role', 'status');
  tarjeta.innerHTML = `<div class="su-dibujo${enMarco}">${elDibujo(suceso, puerta)}</div>
    <div class="su-texto"><span class="su-cinta">${laCinta(suceso)}</span><b>${dilo(suceso.titulo)}</b><p>${dilo(suceso.dice)}</p>${loQueSePuedeHacer(suceso, puerta)}</div>
    <button type="button" class="ra-cierra" aria-label="Cerrar">×</button>`;
  tarjeta.querySelector('.ra-cierra').addEventListener('click', () => puerta.rincon.quita(tarjeta));
  const boton = tarjeta.querySelector('.su-recoge');
  if (boton) {
    boton.addEventListener('click', () => {
      const loTiene = puerta.recoge(suceso.da);
      boton.parentNode.innerHTML = `<strong class="su-listo">${loTiene ? '¡Ya es tuyo!' : 'Alguien llegó antes. ¡Será la próxima!'}</strong>`;
      tarjeta.classList.toggle('su-tuyo', loTiene);
      setTimeout(() => puerta.rincon.quita(tarjeta), DESPEDIDA);
    });
  }
  return tarjeta;
}

/* ---------- cuál sigue ---------- */

/** Lo que acaba de pasar en algún lugar de Mitopía. Lo llevan los Anillos del Gran Árbol: aquí solo se cuenta, y si no
    llegan (sin conexión), toca una sorpresa. */
async function unaNoticia(puerta) {
  const [{ enMitopia }, { haceCuanto, loUltimo }, { default: vida }, { NUEVO }, { LUGARES }] = await Promise.all([
    import('../anillos/reglas.js'), import('../anillos/vida.js'), import('../anillos/sucesos.js'), import('../anillos/agenda.js'), import('../anillos/lugares.js'),
  ]);
  const { contados } = memoria();
  const pasaron = loUltimo(enMitopia(), vida, NUEVO, NOTICIAS_A_MANO).filter(({ lugar }) => LUGARES[lugar] && LUGARES[lugar].pagina !== puerta.direccion);
  const noticia = loContado({ pasaron, lugares: LUGARES, vistos: contados });
  return noticia && { suceso: { ...noticia, hace: haceCuanto(noticia.hace) }, anota: { contados: [...contados, noticia.id].slice(-NOTICIAS_EN_LA_MEMORIA) } };
}

function unaSorpresa(puerta) {
  const { suceso, vistos } = elige({
    mazo: MAZO, vistos: memoria().vistos, aqui: puerta.tierra, hora: new Date().getHours(), mitpet: puerta.mitpet,
    hayRegalos: puerta.quedanRegalos(), azar: Math.random,
  });
  return { suceso, anota: { vistos } };
}

/* ---------- cuándo ---------- */

/* Nadie quiere una sorpresa a media palabra, con otro aviso por leer o en una pestaña que no está mirando. */
const noEsMomento = () => document.hidden
  || Boolean(document.activeElement && document.activeElement.closest('input:not([type=checkbox],[type=radio],[type=button],[type=submit]),textarea,select,[contenteditable="true"]'))
  || Boolean(document.querySelector('.ra-lista > *'));

/** El dibujo se baja antes de enseñar la tarjeta. Devuelve si llegó: sin él no hay sorpresa. */
async function yaTieneSuDibujo(tarjeta) {
  const imagen = tarjeta.querySelector('img:not([data-criatura])');
  return !imagen || imagen.decode().then(() => true, () => false);
}

export function empieza(puerta) {
  const alRato = (cuanto) => setTimeout(toca, cuanto);
  const elQueSigue = () => alRato(esperaEnLaPagina({ ahora: Date.now(), sigue: memoria().sigue, azar: Math.random }));

  async function toca() {
    if (noEsMomento()) return alRato(AL_RATO);
    if (memoria().sigue > Date.now()) return elQueSigue();          // ya salió uno en otra pestaña
    const { suceso, anota } = (Math.random() < GANAS_DE_NOTICIA && await unaNoticia(puerta).catch(() => null)) || unaSorpresa(puerta);
    recuerda({ ...anota, sigue: siguienteVez({ ahora: Date.now(), azar: Math.random }) });
    const tarjeta = suceso && tarjetaDe(suceso, puerta);
    if (tarjeta && await yaTieneSuDibujo(tarjeta)) {
      const dura = puerta.tiempoDeLectura(tarjeta.textContent) + (tarjeta.querySelector('.su-pie') ? MAS_TIEMPO_PARA_TOCAR : 0);
      puerta.rincon.cuandoSeDesocupe(() => puerta.rincon.mensaje(tarjeta, { dura }));
    }
    return elQueSigue();
  }
  elQueSigue();
}
