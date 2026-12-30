/* La portada del Cuaderno de misterios: la Trenza, que es el hilo principal, y lo que llevas de los demás misterios. */
import { cuentaId } from '../cuenta/sesion.js';
import { cuantosHallazgos } from '../mundo/hallazgos.js';
import { capitulosResueltos, CAPITULOS } from '../mundo/misterio.js';
import { cabosDeHoy, CUANTOS_NUDOS, elNudoQueSigue, nudosApretados } from '../mundo/trenza.js';
import { mundoVivo } from '../mundo/vivo.js';
import { fichasDeAvance } from '../nucleo/avances.js';
import { estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, caja, escapa } from '../nucleo/dom.js';
import { partida } from '../partida/partida.js';
import DE_LOS_ANILLOS from '../tablas/anillos.js';
import DE_LOS_SECRETOS from '../tablas/secretos.js';

const cuantos = tabla => Object.keys(tabla || {}).length;

/* Lo que sigue de la Trenza: el nudo más viejo que falta por apretar o, con todos, la noticia. */
function laTrenza() {
  const van = cuentaId ? nudosApretados() : 0;
  const sigue = elNudoQueSigue();
  const cabos = cuentaId ? cabosDeHoy() : 0;
  const dice = sigue
    ? `<h3>Sigue: ${escapa(sigue.titulo)}</h3><p>${escapa(sigue.gancho)}</p><p><a class="btn verde-b" href="cuaderno.html?hoja=trenza#${sigue.id}">Oír qué pasó</a> <a class="btn" href="cuaderno.html?hoja=trenza#hoy">Cabos de hoy: ${cabos} de 3</a></p>`
    : '<h3>La Trenza está firme</h3><p>Apretaste todos los nudos. Los cabos sueltos siguen llegando cada día.</p><p><a class="btn" href="cuaderno.html?hoja=trenza#hoy">Ver los cabos de hoy</a></p>';
  return `${caja('La Trenza, el hilo principal', 'trenza', 'cuaderno-trenza')}${estampa('ic/trenza', 120)}<div><p>Todo lo que pasó en Mitopía está contado en tres hilos: la naturaleza, la magia y la tecnología. Tus objetos se acuerdan. Llevas <b>${van} de ${CUANTOS_NUDOS}</b> nudos apretados.</p>${barraDeAvance(van, CUANTOS_NUDOS)}${dice}</div></div></div>`;
}

/* Los demás misterios. Sin cuenta se ven igual, en cero: así se sabe qué hay. */
function losDemas() {
  const avance = cuentaId ? partida.clasico : {};
  const florecio = cuentaId && mundoVivo().mis.fin ? 1 : 0;
  return [
    {
      nombre: 'El misterio del Gran Árbol',
      icono: 'arbol',
      van: cuentaId ? capitulosResueltos() + florecio : 0,
      total: CAPITULOS.length + 1,
      pagina: 'cuaderno.html?hoja=misterio',
      dice: 'Una semilla dorada se perdió. Júntala con las pistas de los mapas.',
    },
    {
      nombre: 'Los Anillos del Gran Árbol',
      icono: 'hoja',
      van: cuantos((avance.anillos || {}).resueltos),
      total: DE_LOS_ANILLOS.cuantos,
      pagina: 'cuaderno.html?hoja=anillos',
      dice: 'Cada actualización es un anillo, y cada anillo guarda algo.',
    },
    {
      nombre: 'Los secretos de los lugares',
      icono: 'casa',
      van: cuantos((avance.secretos || {}).hallados),
      total: DE_LOS_SECRETOS.cuantos,
      pagina: 'cuaderno.html?hoja=secretos',
      dice: 'Un acertijo y un detalle escondido en cada interior.',
    },
    {
      nombre: 'Los hallazgos de los mapas',
      icono: 'lupa',
      van: cuantos((avance.m237 || {}).hz),
      total: cuantosHallazgos(),
      pagina: 'cuaderno.html?hoja=hallazgos',
      dice: 'Tres brillos en cada mapa. Algunos son pistas del Gran Árbol.',
    },
    {
      nombre: 'La bitácora de tus objetos',
      icono: 'pluma',
      van: cuantos((avance.tesoros || {}).bitacora),
      pagina: 'cuaderno.html?hoja=bitacora',
      dice: 'Lo que han vivido contigo tus objetos legendarios.',
    },
  ];
}

export function pintaCuaderno() {
  const hueco = busca('#cuaderno-dyn');
  if (!hueco) return;
  const entrada = cuentaId
    ? ''
    : '<p class="centro">El primer nudo de la Trenza se puede leer sin cuenta. Para que el Cuaderno recuerde lo que averiguas, <a href="entrar.html">crea la tuya</a>: es gratis.</p>';
  hueco.innerHTML = `${entrada}${laTrenza()}<h2 class="centro">Lo demás que has averiguado</h2>${fichasDeAvance(losDemas())}`;
}
