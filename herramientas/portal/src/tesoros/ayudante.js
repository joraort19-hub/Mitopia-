/* Los ayudantes de cuerda: contar lo que hicieron mientras nadie miraba (lo que hacen está en
   partida/mientras-no-estabas.js y se les da cuerda en la carpeta tesoros/ del sitio, ayudantes.js). */
import { avisaJunto, muestraLosAvisos } from '../nucleo/avisos.js';
import { signo } from '../nucleo/dom.js';
import { cuantoFalta, MINUTO } from '../nucleo/tiempo.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

const DESDE_CUANDO_SE_CUENTA = 15; // minutos ganados al jardín

/* «Luna y Sol»; «Luna (2 platos) y Sol». */
function quienesComieron(comieron) {
  const nombres = Object.keys(comieron).map(nombre =>
    comieron[nombre] > 1 ? `${nombre} (${comieron[nombre]} platos)` : nombre,
  );
  return nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

export function cuentaLoQueHizoElAyudante() {
  const ayudante = partida && partida.clasico && partida.clasico.tesoros && partida.clasico.tesoros.ayudante;
  const hizo = ayudante && ayudante.hizo;
  if (!hizo) return;
  const comieron = quienesComieron(hizo.comieron);
  const rego = hizo.riego >= DESDE_CUANDO_SE_CUENTA;
  if (!comieron && !rego) return;
  delete ayudante.hizo;
  guardaLaPartida();
  avisaJunto(
    signo(rego ? 'hoja' : 'comida'),
    'Tu ayudante trabajó',
    rego
      ? `${ayudante.nombre} regó tu jardín: tus plantas van ${cuantoFalta(hizo.riego * MINUTO)} adelantadas.`
      : `${ayudante.nombre} le dio de comer a ${comieron}, con lo más sencillo de tu mochila.`,
  );
  muestraLosAvisos();
}
