/* «Explorar»: lo que está escondido en cada mapa (sus tres secretos, la sorpresa de la tierra y los rincones del Centro) se
   encuentra desde su tarjeta, de uno en uno. Con el Antifaz de Ánima se ve qué falta y se elige. */
import HALLAZGOS from '../datos/hallazgos.json' with { type: 'json' };
import { clasico } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { vida } from '../mitpet/vinculo.js';
import { estampa } from '../nucleo/dibujos.js';
import { huellaFnv } from '../nucleo/numeros.js';
import { archivoDeLaPagina, consulta, TIERRAS } from '../nucleo/pagina.js';
import { vigente } from '../pociones/estado.js';
import { estampaDelSecreto } from './hallazgos.js';
import { RINCONES } from './isla.js';

const LADO = 72;

/* Todo lo que se esconde en un mapa: { nombre, accion, hallado }. */
function loEscondido(mapa) {
  const { huevos = {}, rincones = {} } = clasico();
  const hallados = vida().hz;
  return [
    ...HALLAZGOS[mapa].map(([nombre], cual) => ({
      nombre,
      accion: `hallazgo&k=${mapa}-${cual}`,
      hallado: hallados[`${mapa}-${cual}`],
    })),
    ...(TIERRAS[mapa] ? [{ nombre: 'La sorpresa de esta tierra', accion: 'huevo', hallado: huevos[mapa] }] : []),
    ...(mapa === 'isla'
      ? Object.entries(RINCONES).map(([clave, { nombre }]) => ({
          nombre,
          accion: `rincon&k=${clave}`,
          hallado: rincones[clave],
        }))
      : []),
  ];
}

const enlace = ({ accion }) => `${archivoDeLaPagina()}?accion=${accion}`;

/* El secreto que acabas de encontrar (?secreto=isla-1) se asoma en la tarjeta. */
function loRecienHallado(mapa) {
  const [suMapa, cual] = String(consulta.get('secreto') || '').split('-');
  return suMapa === mapa && vida().hz[`${mapa}-${cual}`] ? estampaDelSecreto(mapa, +cual, LADO) : '';
}

export function tarjetaDeExplorar(mapa) {
  if (!cuentaId) return null;
  const todo = loEscondido(mapa);
  const falta = todo.filter(({ hallado }) => !hallado);
  const hallazgo = loRecienHallado(mapa);
  if (!falta.length && !hallazgo) return null;
  const quedan = falta.length === 1 ? 'Queda una cosa escondida' : `Quedan ${falta.length} cosas escondidas`;
  const tarjeta = {
    cual: 'explorar',
    dibujo: hallazgo || estampa('sorpresas/destello', LADO),
    titulo: 'Algo brilla por aquí',
  };
  if (!falta.length)
    return {
      ...tarjeta,
      titulo: 'Ya no queda nada escondido',
      dice: `Encontraste las ${todo.length} cosas que guardaba este mapa.`,
      botones: [{ txt: 'Ver mis hallazgos', href: 'cuaderno.html?hoja=hallazgos', cls: 'azul' }],
    };
  if (vigente('antifaz'))
    return {
      ...tarjeta,
      titulo: 'Lo que ve el Antifaz de Ánima',
      dice: `${quedan}. Con el antifaz puesto sabes qué es cada una: elige cuál buscar.`,
      botones: falta.map(uno => ({ txt: uno.nombre, href: enlace(uno) })),
    };
  /* Cada quien las encuentra en su propio orden. */
  const turno = ({ accion }) => huellaFnv(`explorar${cuentaId}${accion}`);
  const sigue = falta.reduce((una, otra) => (turno(otra) < turno(una) ? otra : una));
  return {
    ...tarjeta,
    dice: `${quedan} en este mapa. Sal a buscar.`,
    botones: [{ txt: 'Explorar', href: enlace(sigue), cls: 'verde-b' }],
  };
}
