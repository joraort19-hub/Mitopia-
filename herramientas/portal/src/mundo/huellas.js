/* Las huellas: cuánto llevas explorado de cada tierra. Se deja una por cada lugar nuevo que conoces, una por cada día que
   visitas su mapa y una por cada nivel de su Aventura que terminas. Con ellas se hacen amigos los Mitpets que viven ahí
   (mitpet/amistades.js). */
import { lugarDeHoy, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { partida } from '../partida/partida.js';
import DE_LOS_SECRETOS from '../tablas/secretos.js';

/* La tierra de un lugar: su clave empieza con ella («aurora-grutas-de-hielo»); los del Centro son sus edificios. */
export function tierraDelLugar(lugar) {
  const primera = lugar.split('-')[0];
  if (lugar !== primera && TIERRAS[primera]) return primera;
  return DE_LOS_SECRETOS.edificios.includes(lugar) ? 'isla' : '';
}

const lugaresDe = tierra => (partida.clasico.lugares || {})[tierra] || [];

export function huellasEn(tierra) {
  const { visTie, aventuras } = partida.clasico;
  const dias = (visTie || {})[tierra] | 0;
  const niveles = ((aventuras || {})[tierra] || []).filter(estrellas => +estrellas > 0).length;
  return lugaresDe(tierra).length + dias + niveles;
}

/* Al abrir la página de un lugar: si es la primera vez, queda anotado. */
export function dejaTuHuella() {
  if (TIERRA) return;
  const lugar = lugarDeHoy();
  const tierra = tierraDelLugar(lugar);
  if (!tierra || lugaresDe(tierra).includes(lugar)) return;
  const lugares = (partida.clasico.lugares ||= {});
  lugares[tierra] = [...lugaresDe(tierra), lugar];
}
