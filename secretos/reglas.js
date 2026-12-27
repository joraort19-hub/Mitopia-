// Mitopía · secretos de los interiores: las reglas y lo que se guarda.
//
// Cada interior ilustrado cuenta una historia y esconde un secreto en un detalle de su propio dibujo. El acertijo
// dice qué buscar; al tocarlo, el lugar te da un recuerdo que solo existe ahí, algo de comer que viene al caso y
// unos Mitopuntos. Con todos los secretos de una tierra se cuenta el final de su historia y se gana su tesoro.
//
// No es un juego: no hay tiempo, ni puntos, ni manera de perder, y las pistas no cuestan.
//
// Este archivo no toca la página: recibe la partida y contesta. Lo que se guarda va en `clasico.secretos`:
//   hallados  { lugar: día }      los secretos encontrados
//   vistas    { lugar: bits }     las curiosidades leídas (el bit 0 es la primera)
//   pistas    { lugar: nivel }    cuánto se ha ayudado ya con ese acertijo (1 a 3)
//   tesoros   { tierra: día }     las historias completas
//   gestos    { tierra: día }     la última vez que cada tesoro le hizo bien a un Mitpet
//   pared     [lugar, …]          los recuerdos colgados en el Cuarto
//   fin       día                 cuándo se completaron las nueve historias
// La fuente es herramientas/secretos/recursos/secretos/ (ver su LEEME.md).

export const PREMIO = { lugar: 1000, tierra: 5000, fin: 25000 };      // Mitopuntos, una sola vez cada uno
export const EXPERIENCIA = { lugar: 2, tierra: 8, fin: 20 };
export const PISTAS = 3;                     // con palabras, con la zona iluminada y con el lugar exacto
export const RECUERDOS_EN_LA_PARED = 4;     // los huecos que dejan libres las lámparas y los muebles
export const BIEN_DEL_TESORO = 15;           // cuánto le sube al Mitpet su necesidad, una vez al día por tesoro

const ALTO_ENTRE_ANCHO = 9 / 16;             // todas las escenas son apaisadas de 16:9
const DEDO = 22;                             // píxeles: una zona nunca es más chica que la yema de un dedo
const TIBIO = 24, CALIENTE = 11;             // distancias al secreto, en % del ancho de la escena

// Lugares que cambiaron de clave al mudarse de página: lo que se guardó con la de antes sigue siendo del jugador.
const CLAVES_DE_ANTES = { curiosidades: 'farmacia' };      // la Farmacia, que en la v27.2 estrenó página propia

const claveDeHoy = (clave) => CLAVES_DE_ANTES[clave] || clave;
/** Una copia de esa tabla por lugares, con las claves de hoy. */
const conClavesDeHoy = (tabla) => Object.fromEntries(Object.entries(tabla).map(([clave, valor]) => [claveDeHoy(clave), valor]));

const esTabla = (cosa) => Boolean(cosa) && typeof cosa === 'object' && !Array.isArray(cosa);

/**
 * Lo que la partida guarda de los secretos, con todas sus partes. Leer no le cambia nada a la partida: la nube compara
 * lo que hay en `clasico`, y mirar una página en un aparato no debe contar como avance. Lo que cambie se guarda con `apunta`.
 */
export function guardadoDe(partida) {
  const guardado = esTabla(partida.clasico.secretos) ? partida.clasico.secretos : {}, mio = { ...guardado };
  for (const parte of ['hallados', 'vistas', 'pistas', 'tesoros', 'gestos']) if (!esTabla(mio[parte])) mio[parte] = {};
  for (const parte of ['hallados', 'vistas', 'pistas']) mio[parte] = conClavesDeHoy(mio[parte]);
  mio.pared = Array.isArray(mio.pared) ? mio.pared.map(claveDeHoy) : [];
  return mio;
}

/** Pone en la partida lo que cambió (`mio` salió de `guardadoDe`) y la guarda. */
export function apunta(portal, mio) {
  portal.partida().clasico.secretos = mio;
  portal.guarda();
}

/** «el Banco» con su preposición: «del Banco»; «la Plaza», «de la Plaza». */
export function conDe(enFrase) {
  return enFrase.startsWith('el ') ? `d${enFrase}` : `de ${enFrase}`;
}

/** La distancia entre dos puntos de la escena, en % de su ancho (los puntos van en % del ancho y del alto). */
export function distancia(uno, otro) {
  return Math.hypot(uno.x - otro.x, (uno.y - otro.y) * ALTO_ENTRE_ANCHO);
}

/**
 * Qué hay donde se tocó. `anchoEnPantalla` es lo que mide la escena en ese momento, para que un detalle chico no
 * exija más puntería en un celular. Si dos zonas se enciman gana la que tenga el toque más cerca de su centro. Cuando
 * el dibujo repite el detalle del acertijo (dos relojes iguales), `secreto.gemelos` trae los otros y también valen.
 * Devuelve { tipo: 'secreto' }, { tipo: 'curiosidad', cual } o { tipo: 'nada', cerca: 'frio' | 'tibio' | 'caliente' }.
 */
export function queHayEn(historia, punto, anchoEnPantalla) {
  const minimo = 100 * DEDO / anchoEnPantalla;
  const { secreto } = historia;
  const zonas = [...[secreto, ...(secreto.gemelos || [])].map((zona) => ({ tipo: 'secreto', zona })), ...historia.curiosidades.map((zona, cual) => ({ tipo: 'curiosidad', cual, zona }))];
  const tocadas = zonas
    .map(({ zona, ...que }) => ({ que, lejania: distancia(punto, zona) / Math.max(zona.r, minimo) }))
    .filter(({ lejania }) => lejania <= 1)
    .sort((una, otra) => una.lejania - otra.lejania);
  if (tocadas.length) return tocadas[0].que;
  const lejos = distancia(punto, secreto);
  return { tipo: 'nada', cerca: lejos <= CALIENTE ? 'caliente' : lejos <= TIBIO ? 'tibio' : 'frio' };
}

/** Los lugares de una tierra, con lo que se ha encontrado: { total, hallados, completa }. */
export function avanceDe(tierra, lugares, mio) {
  const suyos = Object.keys(lugares).filter((clave) => lugares[clave].tierra === tierra);
  const hallados = suyos.filter((clave) => mio.hallados[clave]).length;
  return { total: suyos.length, hallados, completa: hallados === suyos.length };
}

/** Anota que se leyó una curiosidad. Devuelve cuántas van leídas en ese lugar. */
export function anotaLaCuriosidad(mio, clave, cual) {
  mio.vistas[clave] = (mio.vistas[clave] | 0) | (1 << cual);
  return curiosidadesVistas(mio, clave);
}

export function curiosidadesVistas(mio, clave) {
  return (mio.vistas[clave] | 0).toString(2).replace(/0/g, '').length;
}

/**
 * Anota un secreto encontrado y da todo lo que toca, una sola vez: el recuerdo (queda en el álbum), la comida, los
 * Mitopuntos y, si con él se completa la tierra, su tesoro; y si con ella se completan las nueve, el final de todo.
 * `mio` es lo guardado (de `guardadoDe`). Devuelve { nuevo, tierraCompleta, todo, avisos }: los avisos son los de subir de nivel.
 */
export function hallaElSecreto(portal, mio, clave, historia, lugares) {
  const { tierra } = lugares[clave];
  if (mio.hallados[clave]) return { nuevo: false, tierraCompleta: false, todo: false, avisos: [] };
  mio.hallados[clave] = portal.hoy();
  delete mio.pistas[clave];
  portal.daComida(historia.obsequio.comida);
  let mitopuntos = PREMIO.lugar, experiencia = EXPERIENCIA.lugar;

  const tierraCompleta = !mio.tesoros[tierra] && avanceDe(tierra, lugares, mio).completa;
  if (tierraCompleta) {
    mio.tesoros[tierra] = portal.hoy();
    mitopuntos += PREMIO.tierra;
    experiencia += EXPERIENCIA.tierra;
  }
  const todo = tierraCompleta && !mio.fin && Object.keys(lugares).every((lugar) => mio.hallados[lugar]);
  if (todo) {
    mio.fin = portal.hoy();
    mitopuntos += PREMIO.fin;
    experiencia += EXPERIENCIA.fin;
  }
  portal.paga(mitopuntos);
  const avisos = portal.experiencia(experiencia);
  portal.diario(`Encontramos el secreto ${conDe(lugares[clave].enFrase)}.`);
  apunta(portal, mio);
  return { nuevo: true, tierraCompleta, todo, avisos };
}

/** Cuelga un recuerdo en la pared del Cuarto o lo descuelga. Devuelve 'colgado', 'descolgado' o 'sin-lugar'. */
export function cuelga(mio, clave) {
  const donde = mio.pared.indexOf(clave);
  if (donde >= 0) {
    mio.pared.splice(donde, 1);
    return 'descolgado';
  }
  if (mio.pared.length >= RECUERDOS_EN_LA_PARED) return 'sin-lugar';
  mio.pared.push(clave);
  return 'colgado';
}

/** ¿El tesoro de esa tierra ya le hizo bien a un Mitpet hoy? */
export function yaHizoBienHoy(mio, tierra, hoy) {
  return mio.gestos[tierra] === hoy;
}
