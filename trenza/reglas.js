// Mitopía · La Trenza: las reglas y lo que se guarda.
//
// El tronco del Gran Árbol es una trenza de tres hilos: Raíz (naturaleza), Chispa (magia) y Engrane (tecnología). Cada nudo es
// algo que pasó, contado desde los tres. Los objetos se acuerdan: tener uno de un hilo abre esa versión. Con las tres se sabe
// quién hizo qué y el nudo se aprieta.
//
// Nada se gasta, nada se pierde y equivocarse no cuesta. Lo que abrió un objeto se queda abierto aunque el objeto se vaya.
//
// Este archivo no toca la página: recibe la partida y contesta. Lo que se guarda va en `clasico.trenza`:
//   versiones   { 'tres-brotes': 'rce' }   las que ya se oyeron de cada nudo (la inicial de cada hilo)
//   nudos       { 'tres-brotes': día }     los apretados
//   secretos    { 'tres-brotes': día }     los nudos dobles, con su secreto leído
//   memorias    ['farol', …]               los objetos que ya contaron lo suyo
//   hilitos     2                          los que se tienen para abrir una versión sin su objeto
//   cabos       { d: día, r: 'qdc', n: 9 } los cabos sueltos recogidos ese día (quién, dónde, cuál) y los de siempre
// La fuente es herramientas/trenza/recursos/trenza/ (ver su LEEME.md).

export const HILOS = ['raiz', 'chispa', 'engrane'];
export const PREMIO = { version: 500, nudo: 3000, tierra: 5000, fin: 25000, memoria: 200, secreto: 1000, cabo: 300 };      // Mitopuntos, una sola vez cada uno
export const EXPERIENCIA = { version: 1, nudo: 6, tierra: 8, fin: 20, secreto: 2, cabo: 1 };
export const PARA_EL_DOBLE = 3;              // cuántos objetos de cada hilo hacen un nudo doble
export const CABOS = ['quien', 'donde', 'cual'];

const esTabla = (cosa) => Boolean(cosa) && typeof cosa === 'object' && !Array.isArray(cosa);
const cuantos = (numero) => (Number.isFinite(numero) && numero > 0 ? Math.floor(numero) : 0);

/* ---------- lo guardado ---------- */

/** Lo que la partida guarda de la Trenza, con todas sus partes. Leer no le cambia nada a la partida. Sin partida, uno vacío. */
export function guardadoDe(partida) {
  const guardado = partida && esTabla(partida.clasico.trenza) ? partida.clasico.trenza : {}, mio = { ...guardado };
  for (const parte of ['versiones', 'nudos', 'secretos']) mio[parte] = esTabla(mio[parte]) ? { ...mio[parte] } : {};
  mio.memorias = Array.isArray(mio.memorias) ? [...mio.memorias] : [];
  mio.hilitos = cuantos(mio.hilitos);
  mio.cabos = esTabla(mio.cabos) ? { d: String(mio.cabos.d || ''), r: String(mio.cabos.r || ''), n: cuantos(mio.cabos.n) } : { d: '', r: '', n: 0 };
  return mio;
}

/** Pone en la partida lo que cambió y la guarda. De visita no hay dónde: lo leído dura mientras la página esté abierta. */
function apunta(portal, mio) {
  if (!portal.partida()) return;
  portal.partida().clasico.trenza = mio;
  portal.guarda();
}

const NADA = { mitopuntos: 0, avisos: [] };

/** Da los Mitopuntos y la experiencia de esos premios. Devuelve { mitopuntos, avisos }: los avisos son los de subir de nivel. */
function premia(portal, ...cuales) {
  if (!portal.partida()) return NADA;
  const suma = (tabla) => cuales.reduce((total, cual) => total + (tabla[cual] || 0), 0), puntos = suma(EXPERIENCIA);
  portal.paga(suma(PREMIO));
  return { mitopuntos: suma(PREMIO), avisos: puntos ? portal.experiencia(puntos) : [] };
}

/* ---------- los nudos ---------- */

const INICIAL = { raiz: 'r', chispa: 'c', engrane: 'e' };

export const yaSeOyo = (mio, nudo, hilo) => (mio.versiones[nudo.id] || '').includes(INICIAL[hilo]);
export const cuantasVersiones = (mio, nudo) => HILOS.filter((hilo) => yaSeOyo(mio, nudo, hilo)).length;
export const estaApretado = (mio, nudo) => Boolean(mio.nudos[nudo.id]);
export const cuantosApretados = (mio, nudos) => nudos.filter((nudo) => estaApretado(mio, nudo)).length;

/** El último nudo es la punta: se abre cuando todos los demás están apretados. */
export const seAbre = (mio, nudo, nudos) => !nudo.ultimo || nudos.every((otro) => otro.ultimo || estaApretado(mio, otro));

/** Los objetos de ese hilo que tiene quien juega. */
export const losTuyos = (portal, nudo, hilo) => nudo.objetos[hilo].filter((id) => portal.tiene(id));

/** Con qué se abre esa versión: 'oida', 'prestado' (el primer nudo), 'objeto', 'hilito' o '' si todavía no hay con qué. */
export function comoSeAbre(portal, mio, nudo, hilo) {
  if (yaSeOyo(mio, nudo, hilo)) return 'oida';
  if (nudo.primero) return 'prestado';
  if (losTuyos(portal, nudo, hilo).length) return 'objeto';
  return mio.hilitos > 0 ? 'hilito' : '';
}

/** Abre una versión y da su premio, una sola vez. Sin objeto gasta un hilito. Devuelve { nueva, mitopuntos, avisos }. */
export function abreLaVersion(portal, mio, nudo, hilo) {
  const como = comoSeAbre(portal, mio, nudo, hilo);
  if (!como || como === 'oida') return { nueva: false, ...NADA };
  if (como === 'hilito') mio.hilitos -= 1;
  mio.versiones[nudo.id] = (mio.versiones[nudo.id] || '') + INICIAL[hilo];
  const premio = premia(portal, 'version');
  apunta(portal, mio);
  return { nueva: true, ...premio };
}

/** Aprieta un nudo y da lo suyo, una sola vez. Devuelve { nuevo, tierra, fin, mitopuntos, avisos }: `tierra` si con él se completó la suya. */
export function aprieta(portal, mio, nudo, nudos) {
  if (estaApretado(mio, nudo) || cuantasVersiones(mio, nudo) < HILOS.length) return { nuevo: false, tierra: false, fin: false, ...NADA };
  mio.nudos[nudo.id] = portal.hoy();
  const fin = Boolean(nudo.ultimo), tierra = !fin && nudos.every((otro) => otro.tierra !== nudo.tierra || estaApretado(mio, otro));
  const premio = premia(portal, 'nudo', ...(tierra ? ['tierra'] : []), ...(fin ? ['fin'] : []));
  if (portal.partida()) portal.diario(fin ? 'Amarramos la punta de la Trenza de Mitopía.' : `Apretamos un nudo de la Trenza: «${nudo.titulo}».`);
  apunta(portal, mio);
  return { nuevo: true, tierra, fin, ...premio };
}

/** Lo que falta para el nudo doble: { raiz: 1, chispa: 0, engrane: 3 }. */
export const faltanParaElDoble = (portal, nudo) =>
  Object.fromEntries(HILOS.map((hilo) => [hilo, Math.max(0, PARA_EL_DOBLE - losTuyos(portal, nudo, hilo).length)]));

/** Si ya se puede leer el secreto: el nudo apretado y tres objetos de cada hilo. Lo que ya se leyó se queda. */
export const seLeeElSecreto = (portal, mio, nudo) =>
  Boolean(mio.secretos[nudo.id]) || (estaApretado(mio, nudo) && Object.values(faltanParaElDoble(portal, nudo)).every((faltan) => !faltan));

export function leeElSecreto(portal, mio, nudo) {
  if (mio.secretos[nudo.id] || !seLeeElSecreto(portal, mio, nudo)) return { nuevo: false, ...NADA };
  mio.secretos[nudo.id] = portal.hoy();
  const premio = premia(portal, 'secreto');
  portal.diario(`Hicimos un nudo doble: «${nudo.titulo}».`);
  apunta(portal, mio);
  return { nuevo: true, ...premio };
}

/** El nudo que más conviene ahora: el que tiene más versiones oídas o por oír con lo que ya se tiene; si empatan, el más viejo. */
export function elQueSigue(portal, mio, nudos) {
  const cuanto = (nudo) => HILOS.filter((hilo) => ['oida', 'prestado', 'objeto'].includes(comoSeAbre(portal, mio, nudo, hilo))).length;
  const faltan = nudos.filter((nudo) => !estaApretado(mio, nudo) && seAbre(mio, nudo, nudos));
  return faltan.reduce((mejor, nudo) => (!mejor || cuanto(nudo) > cuanto(mejor) ? nudo : mejor), null);
}

/* ---------- las memorias ---------- */

/** Dónde está cada objeto: { farol: { nudo, hilo } }. */
export function dondeEsta(nudos) {
  const tabla = new Map();
  for (const nudo of nudos) for (const hilo of HILOS) for (const id of nudo.objetos[hilo]) tabla.set(id, { nudo, hilo });
  return tabla;
}

export const yaConto = (mio, id) => mio.memorias.includes(id);

/** Los objetos que tiene quien juega y todavía no han contado lo suyo. */
export const porContar = (portal, mio, nudos) => [...dondeEsta(nudos).keys()].filter((id) => portal.tiene(id) && !yaConto(mio, id));

/** Oye lo que recuerda un objeto propio y da su premio, una sola vez. */
export function oyeLaMemoria(portal, mio, id) {
  if (yaConto(mio, id) || !portal.tiene(id)) return { nueva: false, ...NADA };
  mio.memorias.push(id);
  const premio = premia(portal, 'memoria');
  apunta(portal, mio);
  return { nueva: true, ...premio };
}

/* ---------- los cabos sueltos de cada día ---------- */

const LETRA = { quien: 'q', donde: 'd', cual: 'c' };

/** Los cabos de hoy que ya se recogieron: { quien: true, donde: false, cual: false }. */
export function losRecogidos(mio, hoy) {
  const suyos = mio.cabos.d === hoy ? mio.cabos.r : '';
  return Object.fromEntries(CABOS.map((cabo) => [cabo, suyos.includes(LETRA[cabo])]));
}

/** Recoge un cabo de hoy y da su premio. Con los tres se hace un hilito. Devuelve { nuevo, hilito, mitopuntos, avisos }. */
export function recogeElCabo(portal, mio, cabo) {
  const hoy = portal.hoy(), recogidos = losRecogidos(mio, hoy);
  if (recogidos[cabo] || !portal.partida()) return { nuevo: false, hilito: false, ...NADA };
  const r = (mio.cabos.d === hoy ? mio.cabos.r : '') + LETRA[cabo], hilito = r.length === CABOS.length;
  mio.cabos = { d: hoy, r, n: mio.cabos.n + 1 };
  if (hilito) mio.hilitos += 1;
  const premio = premia(portal, 'cabo');
  apunta(portal, mio);
  return { nuevo: true, hilito, ...premio };
}
