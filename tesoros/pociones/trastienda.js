// Mitopía · pociones: la trastienda de la Botica (puesto.html?en=cempasuchil-botica-de-pociones).
//
// Detrás del mostrador hay una repisa con cuatro cosas, y cada una es una puerta: el caldero, el Pocionario, el Botiquín y quien
// espera consulta. Bajo cada una se lee cómo está ahora, para saber qué hacer sin tener que entrar a ver.
(function (tesoros) {
  'use strict';

  const CALDERO = 'm24_caldero_magico', LIBRO = 'n246_libro_de_secretos_de_la_savia', FRASCO = 'ofrenda';

  tesoros.trastienda = function (portal, base, { recetario, alacena, trazos }) {
    const surtido = portal.uno('#surtido-dyn');
    if (!surtido) return true;
    const { pociones, escapa } = portal, LADO = 84;

    function elCaldero() {
      const calderos = alacena.calderos(), listos = calderos.filter((hasta) => !hasta).length;
      const como = alacena.pendiente() ? 'Te espera una sin terminar' :
        !listos ? `Se enfría: ${base.cuantoFalta(Math.min(...calderos) - Date.now())}` :
        alacena.esNuevo() ? 'Doña Ruda te enseña la primera' : listos > 1 ? 'Hay dos libres' : 'Está libre';
      return { va: 'pociones.html', nombre: 'El Caldero', como, dibujo: portal.icono(CALDERO, LADO), listo: Boolean(listos || alacena.pendiente()) };
    }

    const elPocionario = () => ({
      va: 'album.html?hoja=pocionario', nombre: 'Pocionario', como: `Sabes hacer ${alacena.conocidas().length} de ${alacena.recetas.length}`, dibujo: portal.icono(LIBRO, LADO),
    });

    function elBotiquin() {
      const llenos = alacena.recetas.filter(({ id }) => pociones.dosis(id)), dosis = llenos.reduce((suma, { id }) => suma + pociones.dosis(id), 0);
      return {
        va: 'pociones.html?hoja=botiquin', nombre: 'Tu Botiquín', como: !dosis ? 'Vacío por ahora' : dosis === 1 ? 'Te queda 1 dosis' : `Llevas ${dosis} dosis`,
        dibujo: trazos.frasco(llenos.length ? llenos[0].id : FRASCO, LADO, { velado: !llenos.length }),
      };
    }

    function laConsulta() {
      const pacientes = alacena.pacientes(), faltan = pacientes.length - alacena.turnoEnLaFila();
      const quien = (pacientes[Math.min(alacena.turnoEnLaFila(), pacientes.length - 1)] || { quien: pociones.vecinos[0] }).quien;
      const como = faltan > 0 ? (faltan === 1 ? `${quien.nombre} espera` : `Esperan ${faltan} vecinos`) : pacientes.length ? 'Mañana llegan más' :
        alacena.conocidas().length < recetario.PARA_CONSULTAR ? `Abre cuando sepas ${recetario.PARA_CONSULTAR}` : 'Abre mañana';
      return {
        va: 'pociones.html?hoja=consulta', nombre: 'La Consulta', como, listo: faltan > 0,
        dibujo: `<img class="${pacientes.length ? '' : 'velado'}" src="img/personajes/${quien.id}.webp" height="${LADO}" alt="" decoding="async">`,
      };
    }

    const puerta = ({ va, nombre, como, dibujo, listo }) =>
      `<li${listo ? ' class="listo"' : ''}><a href="${va}"><span class="tr-dibujo">${dibujo}</span><b>${nombre}</b><small>${escapa(como)}</small></a></li>`;

    surtido.insertAdjacentHTML('beforebegin',
      `<section class="trastienda" aria-labelledby="trastienda"><h2 id="trastienda">Pásale a la trastienda</h2><ul>${[elCaldero(), elPocionario(), elBotiquin(), laConsulta()].map(puerta).join('')}</ul></section>`);
    return true;
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
