/* Lo que las pociones cuidan mientras nadie mira. Sin página: lo usa el paso del tiempo al leer la partida. */

/* Las que no dejan bajar ciertas barras (h hambre, e energía, f felicidad, l limpieza). */
const NO_BAJA = { abrigo: 'e', bano: 'l', risa: 'f', copa: 'h', arena: 'hefl' };
/* Las que no dejan que ninguna barra pase de ahí. */
const PISO = { escama: 50, reloj: 70 };

/* Lo que cuida a ese Mitpet: { cuida: las barras que no bajan, desde, hasta } de su remedio, y los pisos que tiene
   puestos ([{ piso, desde, hasta }]), el suyo y el de toda la familia. */
export function loQueLoCuida(mitpet, suPartida) {
  const remedio = (mitpet.pocion || {}).remedio;
  const elixir = (((suPartida.clasico || {}).pociones || {}).activas || {}).elixir;
  return {
    quietas: remedio && NO_BAJA[remedio.p] ? { ...remedio, cuida: NO_BAJA[remedio.p] } : null,
    pisos: [remedio, elixir].filter(una => una && PISO[una.p]).map(una => ({ ...una, piso: PISO[una.p] })),
  };
}

/* La barra a la que sube una necesidad en cuanto se toma la poción. */
export const pisoDe = id => PISO[id] || 0;
export const barrasDe = id => NO_BAJA[id] || '';
