/* La Escalada del Gran Árbol: el reto del día. Se sube el Gran Árbol piso por piso, cada piso es uno de los
   juegos del Salón en versión relámpago, y todos reciben la misma escalada cada día. El juego en sí vive en
   herramientas/juegos3d (src/escalada/); para el portal es un juego más: se abre, premia y guarda su récord con lo
   mismo que los demás (M.juego). Aquí va lo único que es suyo: la tabla del día, que guarda el servidor.

   El servidor vuelve a sacar los puntos de cada escalada antes de anotarla (supabase/v26.0-escalada.sql). La manda
   en-linea.js al terminar la partida, y cuando el servidor contesta avisa con «record»: ahí se vuelve a pintar. */
import { tieneCuenta } from '../cuenta/sesion.js';
import { conectaConLaNube, llamaAlServidor } from '../enlinea/nube.js';
import { busca, escapa } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

export function escalada() {
  const JUEGO = 'escalada';
  const MESES = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];
  const MEDALLAS = {
    1: '🥇',
    2: '🥈',
    3: '🥉',
  };
  const CARGANDO = '<p class="centro mini">Cargando la tabla de hoy…</p>';
  const PIDE_CUENTA =
    '<p class="nota">Con tu cuenta, tu mejor escalada del día entra a esta tabla y compites con todos.</p>';
  const SIN_LA_TABLA = {
    titulo: 'No llegó la tabla de hoy',
    texto: 'Puedes subir igual, pero sin conexión esa escalada no entrará a la tabla.',
    chica: true,
  };
  const NO_ENTRO =
    '<p class="aviso mal">El servidor no pudo validar tu última escalada, así que no entró a la tabla.</p>';

  /* «2026-12-26» → «26 de diciembre». */
  function fechaLarga(dia) {
    const partes = String(dia).split('-');
    return `${Number(partes[2])} de ${MESES[Number(partes[1]) - 1]}`;
  }
  function pisos(cuantos) {
    return cuantos === 1 ? '1 piso' : `${miles(cuantos)} pisos`;
  }
  function renglon(fila) {
    return `<tr${fila.yo ? ' class="yo"' : ''}><td class="c">${MEDALLAS[fila.lugar] || fila.lugar}</td><td>${nombreQueSeToca(fila.nick)} <small class="nota">nivel ${miles(fila.nivel)}</small></td><td class="n">${miles(fila.pisos)}</td><td class="n">${miles(fila.puntos)}</td></tr>`;
  }

  /* La tabla del día como la manda el servidor: { dia, jugadores, tabla: [{ lugar, nick, nivel, puntos, pisos, yo }],
     yo: { lugar, puntos, pisos } o nada si quien mira no ha subido hoy }. */
  function tablaDelDia(datos) {
    const encabezado = `<p class="esc-hoy"><b>Hoy, ${escapa(fechaLarga(datos.dia))}</b> · ${datos.jugadores === 1 ? '1 jugador ha subido' : `${miles(datos.jugadores)} jugadores han subido`}</p>`;
    if (!datos.tabla.length) return `${encabezado}<p class="vacio">Nadie ha subido hoy todavía. ¡Estrena la tabla!</p>`;
    const estaEnLaTabla = datos.tabla.some(fila => fila.yo);
    return `${encabezado}<table class="tabla esc-tabla"><tr><th>Lugar</th><th>Jugador</th><th>Pisos</th><th>Puntos</th></tr>${datos.tabla.map(renglon).join('')}</table>${datos.yo && !estaEnLaTabla ? `<p class="nota">Tú vas en el lugar ${miles(datos.yo.lugar)} con ${miles(datos.yo.puntos)} puntos (${pisos(datos.yo.pisos)}).</p>` : ''}${datos.yo ? '' : '<p class="nota">Todavía no subes hoy: tu primera escalada te pone en la tabla.</p>'}`;
  }

  /* Pide la tabla al servidor y la pinta. `antes` es un aviso que va arriba de ella. */
  function trae(caja, conexion, antes) {
    return llamaAlServidor(conexion, 'escalada_tabla', {}).then(
      datos => {
        caja.innerHTML = antes + tablaDelDia(datos);
      },
      error => {
        MITOPIA_ESTADO.fallo(
          caja,
          error,
          Object.assign(
            {
              alReintentar: function () {
                trae(caja, conexion, antes);
              },
            },
            SIN_LA_TABLA,
          ),
        );
        caja.insertAdjacentHTML('afterbegin', antes);
      },
    );
  }
  return {
    /* Página de un juego: si es la de la Escalada, pinta la tabla del día y la renueva con cada escalada anotada. */
    pagina: function (juego) {
      const caja = busca('#escalada-dyn');
      if (juego !== JUEGO || !caja) return;
      if (!tieneCuenta()) {
        caja.innerHTML = PIDE_CUENTA;
        return;
      }
      caja.innerHTML = CARGANDO;
      conectaConLaNube().then(conexion => {
        if (!conexion) {
          MITOPIA_ESTADO.sinMundo(
            caja,
            Object.assign(
              {
                alReintentar: function () {
                  escalada().pagina(juego);
                },
              },
              SIN_LA_TABLA,
            ),
          );
          return;
        }
        trae(caja, conexion, '');
        conexion.n.on('record', anotada => {
          trae(caja, conexion, anotada && anotada.ok ? '' : NO_ENTRO);
        });
      });
    },
  };
}
