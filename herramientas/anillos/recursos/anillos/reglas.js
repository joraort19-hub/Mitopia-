// Mitopía · Los Anillos del Gran Árbol: las reglas y lo que se guarda.
//
// Cada actualización de Mitopía le suma un anillo al Gran Árbol y abre algo que averiguar: el capítulo siguiente del
// gran misterio, una leyenda de los Oyentes o un puñado de rumores. Lo que ya abrió se queda; lo que falta tiene su
// fecha en agenda.js, así que el mundo avanza aunque pasen días sin una versión nueva.
//
// No es un juego: no hay tiempo, ni puntos, ni manera de perder. Equivocarse no cuesta y las ayudas son gratis.
//
// Este archivo no toca la página: recibe la partida y contesta. Lo que se guarda va en `clasico.anillos`:
//   pistas      { 'c1.agua': día }   las huellas encontradas
//   resueltos   { c1: día }          los capítulos resueltos
//   escritos    { c1: día }          las frases en escritura de ramas ya leídas
//   respuesta   0, 1 o 2             lo que se le ayudó a escribir a Don Sabio en el capítulo 6
//   leidas      { l1: día }          las leyendas leídas (cada una enseña sus letras)
//   creo        { l1: opción }       lo que el jugador opinó de cada una
//   letras      'ABC'                las letras que Rulito regaló
//   oidos       { r1: bits }         las versiones oídas de cada rumor (el bit 0 es la primera)
//   rumores     { r1: día }          los rumores aclarados
// La fuente es herramientas/anillos/recursos/anillos/ (ver su LEEME.md).

export const PREMIO = { pista: 500, capitulo: 5000, fin: 25000, escrito: 2000, leyenda: 1000, rumor: 1500 };      // Mitopuntos, una sola vez cada uno
export const EXPERIENCIA = { pista: 1, capitulo: 8, fin: 20, escrito: 3, leyenda: 2, rumor: 2 };
export const LAS_LETRAS = 27;
export const PARA_ACLARAR = 2;               // cuántas versiones de un rumor hay que oír antes de decidir

const DIA = 86400000;
const HORAS_DE_MEXICO = -6;                  // el reloj de Mitopía es el del Centro de México, sin horario de verano
const PARTES = ['pistas', 'resueltos', 'escritos', 'leidas', 'creo', 'oidos', 'rumores'];

const esTabla = (cosa) => Boolean(cosa) && typeof cosa === 'object' && !Array.isArray(cosa);

/* ---------- el reloj de Mitopía ---------- */

/** El momento, leído en el reloj de Mitopía: { dia: 'AAAA-MM-DD', minuto } (los minutos cuentan desde la medianoche). */
export function enMitopia(cuando = Date.now()) {
  const alla = new Date(cuando + HORAS_DE_MEXICO * 3600000);
  return { dia: alla.toISOString().slice(0, 10), minuto: alla.getUTCHours() * 60 + alla.getUTCMinutes() };
}

/** Los días que hay de una fecha a otra («2026-12-28» a «2026-12-30» son 2). */
export function diasEntre(una, otra) {
  return Math.round((Date.parse(otra) - Date.parse(una)) / DIA);
}

/** La fecha que cae tantos días después. */
export function masDias(fecha, dias) {
  return new Date(Date.parse(fecha) + dias * DIA).toISOString().slice(0, 10);
}

/* ---------- lo guardado ---------- */

/**
 * Lo que la partida guarda de los anillos, con todas sus partes. Leer no le cambia nada a la partida: la nube compara
 * lo que hay en `clasico`, y mirar una página en un aparato no debe contar como avance. Sin partida contesta uno vacío.
 */
export function guardadoDe(partida) {
  const guardado = partida && esTabla(partida.clasico.anillos) ? partida.clasico.anillos : {}, mio = { ...guardado };
  for (const parte of PARTES) mio[parte] = esTabla(mio[parte]) ? { ...mio[parte] } : {};
  if (typeof mio.letras !== 'string') mio.letras = '';
  return mio;
}

/** Pone en la partida lo que cambió (`mio` salió de `guardadoDe`) y la guarda. */
export function apunta(portal, mio) {
  portal.partida().clasico.anillos = mio;
  portal.guarda();
}

/** Da los Mitopuntos y la experiencia de esos premios. Devuelve { mitopuntos, avisos }: los avisos son los de subir de nivel. */
function premia(portal, ...cuales) {
  const suma = (tabla) => cuales.reduce((total, cual) => total + tabla[cual], 0);
  portal.paga(suma(PREMIO));
  return { mitopuntos: suma(PREMIO), avisos: portal.experiencia(suma(EXPERIENCIA)) };
}

/* ---------- qué está abierto ---------- */

export const yaAbrio = (abre, id, hoy) => Boolean(abre[id]) && abre[id] <= hoy;

/** La siguiente pieza de esa lista que todavía no abre: { id, fecha }, o null si ya abrieron todas. */
export function laQueSigue(ids, abre, hoy) {
  const id = ids.find((una) => !yaAbrio(abre, una, hoy) && abre[una]);
  return id ? { id, fecha: abre[id] } : null;
}

/**
 * Cómo va cada capítulo. Se leen en orden: uno abre cuando llega su fecha y ya se resolvió el de antes.
 * Contesta 'resuelto', 'abierto', 'espera' (su fecha ya llegó, pero falta resolver el anterior) o 'lejos'.
 */
export function comoVa(mio, ids, abre, id, hoy) {
  if (mio.resueltos[id]) return 'resuelto';
  if (!yaAbrio(abre, id, hoy)) return 'lejos';
  const anterior = ids[ids.indexOf(id) - 1];
  return !anterior || mio.resueltos[anterior] ? 'abierto' : 'espera';
}

/** El capítulo que se está investigando, o '' si no hay ninguno abierto. */
export function elAbierto(mio, ids, abre, hoy) {
  return ids.find((id) => comoVa(mio, ids, abre, id, hoy) === 'abierto') || '';
}

/* ---------- las huellas y el gran misterio ---------- */

const PALABRA = /\[\[(.+?)\]\]/g;

/** Las palabras que deja una huella: las que su texto trae entre [[corchetes]]. */
export function palabrasDe(texto) {
  return [...texto.matchAll(PALABRA)].map((hallada) => hallada[1]);
}

/** El texto de una huella con sus palabras vestidas por `viste`. */
export function conPalabras(texto, viste) {
  return texto.replace(PALABRA, (_, palabra) => viste(palabra));
}

export const claveDeLaPista = (capitulo, pista) => `${capitulo.id}.${pista.id}`;

export function pistasHalladas(mio, capitulo) {
  return capitulo.pistas.filter((pista) => mio.pistas[claveDeLaPista(capitulo, pista)]);
}

/** Anota una huella y da lo suyo, una sola vez. Devuelve { nueva, faltan, mitopuntos, avisos }. */
export function juntaLaPista(portal, mio, capitulo, pista) {
  const clave = claveDeLaPista(capitulo, pista), nueva = !mio.pistas[clave];
  let premio = { mitopuntos: 0, avisos: [] };
  if (nueva) {
    mio.pistas[clave] = portal.hoy();
    premio = premia(portal, 'pista');
    portal.diario(`Encontramos una huella: «${pista.titulo}».`);
    apunta(portal, mio);
  }
  return { nueva, faltan: capitulo.pistas.length - pistasHalladas(mio, capitulo).length, ...premio };
}

/**
 * Las palabras para completar la frase: las de las huellas encontradas y, cuando ya están todas, las que nadie dejó
 * escritas (`de_mas`): unas sobran y otras hay que deducirlas.
 * Van en orden alfabético, para que el orden no diga nada.
 */
export function palabrasJuntadas(mio, capitulo) {
  const halladas = pistasHalladas(mio, capitulo);
  const palabras = halladas.flatMap((pista) => palabrasDe(pista.texto));
  if (halladas.length === capitulo.pistas.length && capitulo.frase) palabras.push(...capitulo.frase.de_mas);
  return [...new Set(palabras)].sort((una, otra) => una.localeCompare(otra, 'es'));
}

/** Cuántas de las palabras puestas embonan. */
export function cuantasEmbonan(respuestas, puestas) {
  return respuestas.filter((respuesta, lugar) => puestas[lugar] === respuesta).length;
}

/** Anota un capítulo resuelto y da su premio, una sola vez. Devuelve { nuevo, fin, mitopuntos, avisos }. */
export function resuelveElCapitulo(portal, mio, capitulo, esElUltimo) {
  if (mio.resueltos[capitulo.id]) return { nuevo: false, fin: false, mitopuntos: 0, avisos: [] };
  mio.resueltos[capitulo.id] = portal.hoy();
  portal.daComida(capitulo.comida);
  const premio = premia(portal, 'capitulo', ...(esElUltimo ? ['fin'] : []));
  portal.diario(`Resolvimos «${capitulo.titulo}», del misterio del undécimo asiento.`);
  apunta(portal, mio);
  return { nuevo: true, fin: esElUltimo, ...premio };
}

/* ---------- las leyendas y la escritura de ramas ---------- */

/** Las letras que ya se saben leer: las de cada leyenda leída y las que regaló Rulito. */
export function letrasConocidas(mio, leyendas) {
  return new Set([...leyendas.filter((leyenda) => mio.leidas[leyenda.id]).map((leyenda) => leyenda.letras).join(''), ...mio.letras]);
}

/** La leyenda que solo aparece cuando se leyeron las demás. */
export function yaSalioLaOculta(mio, leyendas) {
  return leyendas.every((leyenda) => leyenda.oculta || mio.leidas[leyenda.id]);
}

/** Anota una leyenda leída, con lo que el jugador opinó de ella. El premio se da una sola vez; la opinión se puede cambiar. */
export function leeLaLeyenda(portal, mio, leyenda, opinion) {
  const nueva = !mio.leidas[leyenda.id];
  let premio = { mitopuntos: 0, avisos: [] };
  mio.creo[leyenda.id] = opinion;
  if (nueva) {
    mio.leidas[leyenda.id] = portal.hoy();
    premio = premia(portal, 'leyenda');
    portal.diario(`Leímos la leyenda «${leyenda.titulo}».`);
  }
  apunta(portal, mio);
  return { nueva, ...premio };
}

/** Una letra más, de regalo: la primera que falte en ese texto. Devuelve cuál fue, o '' si ya se conocen todas. */
export function regalaUnaLetra(portal, mio, texto, conocidas) {
  const letra = [...texto].find((una) => una !== ' ' && !conocidas.has(una)) || '';
  if (letra) {
    mio.letras += letra;
    apunta(portal, mio);
  }
  return letra;
}

/** Anota que se leyó una frase en escritura de ramas y da su premio, una sola vez. */
export function descifra(portal, mio, id) {
  if (mio.escritos[id]) return { nuevo: false, mitopuntos: 0, avisos: [] };
  mio.escritos[id] = portal.hoy();
  const premio = premia(portal, 'escrito');
  portal.diario('Desciframos una frase en escritura de ramas.');
  apunta(portal, mio);
  return { nuevo: true, ...premio };
}

/* ---------- los rumores ---------- */

/** Cuántas versiones de un paquete ya andan por ahí: la primera sale el día que abre y luego una más cada día. */
export function versionesQueCorren(abre, idDelPaquete, hoy, total) {
  if (!yaAbrio(abre, idDelPaquete, hoy)) return 0;
  return Math.min(total, diasEntre(abre[idDelPaquete], hoy) + 1);
}

export const yaLaOyo = (mio, rumor, version) => Boolean((mio.oidos[rumor.id] | 0) & (1 << version));

export function cuantasOyo(mio, rumor) {
  return rumor.versiones.filter((_, version) => yaLaOyo(mio, rumor, version)).length;
}

export function oyeLaVersion(portal, mio, rumor, version) {
  mio.oidos[rumor.id] = (mio.oidos[rumor.id] | 0) | (1 << version);
  apunta(portal, mio);
}

/** Lo que se cuenta hoy en esa tierra y el jugador no ha oído: [{ rumor, version }], el rumor más nuevo primero. */
export function porOirEn(tierra, paquetes, mio, abre, hoy) {
  return paquetes.flatMap((paquete) => paquete.rumores.flatMap((rumor) => {
    const corren = versionesQueCorren(abre, paquete.id, hoy, rumor.versiones.length);
    return rumor.versiones
      .map((dicho, version) => ({ rumor, version, dicho }))
      .filter(({ dicho, version }) => version < corren && dicho.tierra === tierra && !mio.rumores[rumor.id] && !yaLaOyo(mio, rumor, version));
  })).reverse();
}

/** Anota un rumor aclarado y da su premio, una sola vez. */
export function aclaraElRumor(portal, mio, rumor) {
  if (mio.rumores[rumor.id]) return { nuevo: false, mitopuntos: 0, avisos: [] };
  mio.rumores[rumor.id] = portal.hoy();
  const premio = premia(portal, 'rumor');
  portal.diario(`Aclaramos un rumor: «${rumor.asunto}».`);
  apunta(portal, mio);
  return { nuevo: true, ...premio };
}
