import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { vuelveA } from '../nucleo/direccion.js';
import { ventana } from '../nucleo/ventanas.js';
import { cambiaLaPartida, guardaLaPartida, ponAlDia } from '../partida/partida.js';

/* Tu partida en un archivo: cargar una copia descargada antes desde Ajustes. */
export function restauraDesdeTexto(texto) {
  try {
    const datos = JSON.parse(texto);
    const estado = datos && datos.estado ? datos.estado : datos;
    if (!estado || typeof estado !== 'object' || !Array.isArray(estado.pets) || typeof estado.coins !== 'number') {
      throw new Error('formato');
    }
    ventana({
      titulo: '¿Cargar la copia?',
      texto: `Se reemplazará tu partida actual con la del archivo (${datos.nick || 'sin nombre'}).`,
      botones: [
        {
          txt: 'Cancelar',
        },
        {
          txt: 'Cargar',
          cls: 'verde-b',
          fn: function () {
            delete estado.firma;
            cambiaLaPartida(ponAlDia(estado));
            guardaLaPartida();
            vuelveA(null, 'Partida cargada.');
          },
        },
      ],
    });
  } catch (error) {
    avisoDeLaPagina('Ese archivo no es una partida de Mitopía.', true);
  }
}
