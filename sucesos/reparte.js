// Mitopía · Sucesos sorpresa: cuál sigue y cuándo. Este archivo no toca la página.
//
// Un suceso es { id, dibujo, titulo, dice } y, si hace falta:
//   tierra   de dónde es: estando ahí sale más seguido      solo     no sale en ninguna otra parte
//   da       lo que se puede recoger: 'mp:500', 'com:fresa'  ve       [página, lo que dice el botón]
//   horas    [desde, hasta), en horas del dispositivo; [19, 6] es de noche

const SEGUNDO = 1000;
const AL_LLEGAR = [12 * SEGUNDO, 25 * SEGUNDO];
const ENTRE_UNO_Y_OTRO = [360 * SEGUNDO, 600 * SEGUNDO];
const GANAS_DE_LO_LOCAL = 0.65;
const DEL_MITPET = '{mitpet}';

const entre = ([desde, hasta], azar) => desde + (hasta - desde) * azar();

/** Cuándo toca el que sigue, en milisegundos de reloj. */
export const siguienteVez = ({ ahora, azar }) => ahora + entre(ENTRE_UNO_Y_OTRO, azar);

/** Cuánto esperar en la página que se acaba de abrir. `sigue` es lo que dijo `siguienteVez` en la anterior. */
export function esperaEnLaPagina({ ahora, sigue, azar }) {
  const falta = Math.min(sigue - ahora, ENTRE_UNO_Y_OTRO[1]);
  return Math.max(falta, entre(AL_LLEGAR, azar));
}

export const conElNombre = (texto, mitpet) => texto.split(DEL_MITPET).join(mitpet);

const hablaDelMitpet = ({ dibujo, titulo, dice }) => dibujo === 'mitpet' || (titulo + dice).includes(DEL_MITPET);

function esSuHora([desde, hasta], hora) {
  return desde < hasta ? hora >= desde && hora < hasta : hora >= desde || hora < hasta;
}

/**
 * El suceso que sigue y los que ya salieron, contándolo: { suceso, vistos }. Sin nada que contar, `suceso` es null.
 * `aqui` es la tierra de la página; `hayRegalos`, si hoy todavía se puede dar algo.
 */
export function elige({ mazo, vistos, aqui, hora, mitpet, hayRegalos, azar }) {
  const caben = mazo.filter((suceso) =>
    (!suceso.solo || suceso.tierra === aqui) &&
    (!suceso.horas || esSuHora(suceso.horas, hora)) &&
    (!suceso.da || hayRegalos) &&
    (mitpet || !hablaDelMitpet(suceso)));
  let yaSalieron = vistos;
  let quedan = caben.filter(({ id }) => !yaSalieron.includes(id));
  if (!quedan.length) {
    // Se acabó el mazo: vuelve a empezar, menos con el que acaba de salir.
    yaSalieron = vistos.slice(-1);
    quedan = caben.length > 1 ? caben.filter(({ id }) => !yaSalieron.includes(id)) : caben;
  }
  if (!quedan.length) return { suceso: null, vistos };
  const deAqui = quedan.filter(({ tierra }) => aqui && tierra === aqui);
  const deDonde = deAqui.length && azar() < GANAS_DE_LO_LOCAL ? deAqui : quedan;
  const suceso = deDonde[Math.floor(azar() * deDonde.length)];
  return { suceso, vistos: [...yaSalieron, suceso.id] };
}

// Los lugares del Centro que no tienen su ilustración con el mismo nombre que su página.
const SU_DIBUJO = {
  arbol: 'arbol-dentro', cielo: 'noches/estrellas-640', biblioteca: 'interiores/libreria-640', cocina: 'interiores/cafeteria-640',
  criaturas: 'interiores/hotel-640', jardin: 'interiores/floristeria-640', jugadores: 'interiores/correo-640',
  mercado: 'interiores/supermercado-640', noticias: 'interiores/centro-640', pastel: 'interiores/panaderia-640',
  banco: 'interiores/banco-640', bazar: 'interiores/bazar-640', plaza: 'interiores/plaza-640',
};

export const dibujoDelLugar = (lugar) => SU_DIBUJO[lugar] || `interiores/int-${lugar}-640`;

/** Lo último que pasó en Mitopía (los Anillos llevan la cuenta) y que este dispositivo no ha contado, como suceso. */
export function loContado({ pasaron, lugares, vistos }) {
  const nuevo = pasaron.map((uno) => ({ ...uno, id: `vida:${uno.dia}:${uno.minuto}` })).find(({ id }) => !vistos.includes(id));
  if (!nuevo) return null;
  const { nombre, pagina } = lugares[nuevo.lugar];
  return { id: nuevo.id, lugar: true, dibujo: dibujoDelLugar(nuevo.lugar), titulo: nombre, dice: nuevo.texto, hace: nuevo.hace, ve: [pagina, 'Ir a ver'] };
}
