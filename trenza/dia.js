// Mitopía · La Trenza: lo que cambia cada día.
//
// Los tres cabos sueltos salen de la fecha, así que son los mismos para todo el mundo. Aquí no se toca la página ni la
// partida: también lo usa el portal, para saber en qué lugar anda hoy el cabo que hay que ir a buscar.

const LUGARES_SIN_PAGINA = ['isla-rio', 'isla-orilla-del-rio'];      // se ven en una postal sobre el mapa: ahí no se busca nada
const OPCIONES = 4;                          // entre cuántas respuestas se elige
const LUGARES = 3;                           // entre cuántos lugares se busca

/** Un azar que sale de una fecha y de un tema: cada llamada da el número siguiente, entre 0 y 1. */
export function azarDe(dia, tema) {
  let semilla = 2166136261;
  for (const letra of `${dia} ${tema}`) semilla = Math.imul(semilla ^ letra.charCodeAt(0), 16777619);
  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let mezcla = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    mezcla = (mezcla + Math.imul(mezcla ^ (mezcla >>> 7), 61 | mezcla)) ^ mezcla;
    return ((mezcla ^ (mezcla >>> 14)) >>> 0) / 4294967296;
  };
}

/** `cuantos` distintos de una lista. */
export function algunos(lista, cuantos, azar) {
  const quedan = [...lista], salen = [];
  while (quedan.length && salen.length < cuantos) salen.push(...quedan.splice(Math.floor(azar() * quedan.length), 1));
  return salen;
}

const losQueCuentan = (nudos) => nudos.filter(({ ultimo }) => !ultimo);
const conPagina = (lugares) => lugares.filter((lugar) => !LUGARES_SIN_PAGINA.includes(lugar));

/** El cabo que hay que ir a buscar: { nudo, lugar, entre }. `entre` son los lugares donde podría estar, y uno es `lugar`. */
export function elCaboEscondido(dia, nudos) {
  const azar = azarDe(dia, 'donde'), candidatos = losQueCuentan(nudos).filter(({ lugares }) => conPagina(lugares).length);
  const [nudo] = algunos(candidatos, 1, azar), [lugar] = algunos(conPagina(nudo.lugares), 1, azar);
  const vecinos = conPagina([...new Set(nudos.filter(({ tierra }) => tierra === nudo.tierra).flatMap(({ lugares }) => lugares))])
    .filter((otro) => !nudo.lugares.includes(otro));
  return { nudo: nudo.id, lugar, entre: algunos([lugar, ...algunos(vecinos, LUGARES - 1, azar)], LUGARES, azar) };
}

/** Quién estuvo ahí: { nudo, quien, entre }, con personajes que no estuvieron. */
export function elCaboDeQuien(dia, nudos) {
  const azar = azarDe(dia, 'quien'), deTodos = [...new Set(nudos.flatMap(({ quienes }) => quienes))];
  const [nudo] = algunos(losQueCuentan(nudos).filter(({ quienes }) => quienes.length), 1, azar), [quien] = algunos(nudo.quienes, 1, azar);
  const otros = algunos(deTodos.filter((otro) => !nudo.quienes.includes(otro)), OPCIONES - 1, azar);
  return { nudo: nudo.id, quien, entre: algunos([quien, ...otros], OPCIONES, azar) };
}

/** Qué objeto no estuvo: { nudo, cual, entre }. `cual` se acuerda de otro nudo, de otra tierra. */
export function elCaboDeCual(dia, nudos) {
  const azar = azarDe(dia, 'cual'), [nudo] = algunos(losQueCuentan(nudos), 1, azar);
  const objetosDe = ({ objetos }) => Object.values(objetos).flat();
  const [colado] = algunos(losQueCuentan(nudos).filter(({ tierra }) => tierra !== nudo.tierra), 1, azar), [cual] = algunos(objetosDe(colado), 1, azar);
  return { nudo: nudo.id, cual, entre: algunos([cual, ...algunos(objetosDe(nudo), OPCIONES - 1, azar)], OPCIONES, azar) };
}
