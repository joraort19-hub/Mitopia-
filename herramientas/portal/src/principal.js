/* El arranque del portal: qué se pone a andar en cada página y en qué orden.
   Ningún otro módulo hace nada al cargarse; todo empieza aquí. */
import { avisaDeLosTextosNuevos } from './cuenta/avisos-de-la-cuenta.js';
import { cierraSiLaBorraron } from './cuenta/cuentas.js';
import { empiezaLaSesion } from './cuenta/sesion.js';
import { sigueALaCuenta } from './cuenta/visita.js';
import { atiendeAlMundo } from './economia/libro.js';
import { traeElMundoEnLinea } from './enlinea/carga.js';
import { cuentaLosToquesAlReloj, vibraAlTocar } from './marco/gestos.js';
import { alInstante, marcoFijo } from './marco/instante.js';
import { centraIrA } from './marco/menus.js';
import { terminaElMarco } from './marco/pie.js';
import { recuerdaLaAlturaAlActuar, recuerdaLaPosicion } from './marco/posicion.js';
import { temas } from './marco/temas.js';
import { regresaPasoAPaso } from './marco/volver.js';
import { borraElAlmacenDeAntes } from './mitpet/almacen-de-retratos.js';
import { anillos } from './mundo/anillos.js';
import { acercaElMapaAlTocar } from './mundo/isla.js';
import { trenza } from './mundo/trenza.js';
import { arranca, recargaAlVolverConElBoton, sirveSinConexion } from './nucleo/arranque.js';
import { avisoDeAccion } from './nucleo/avisos.js';
import { ponElPaseAlTocar } from './nucleo/direccion.js';
import { busca } from './nucleo/dom.js';
import { avisaSiSeVaLaSenal } from './nucleo/errores.js';
import { intenta } from './nucleo/intenta.js';
import { alCargar } from './nucleo/registro.js';
import { escuchaLaInvitacion } from './paginas/instalar.js';
import { revisaLasReliquias } from './paginas/reliquias.js';
import { avisaDeRetiradas, cambiaObjetosRetirados, cuentaQueYaNoHayCuarto } from './partida/retirados.js';
import { avisosDeHoy, hoyEnMitopia } from './portada/hoy.js';
import { mudanza } from './portada/mudanza.js';
import { seDejaProbar } from './para-las-pruebas.js';
import { publica } from './publico.js';
import { discos } from './sonido/discos.js';
import { paisaje } from './sonido/paisaje.js';
import { secretos } from './tesoros/secretos.js';
import { cuentaLoQueHizoElAyudante } from './tesoros/ayudante.js';
import { tesoros, tesorosAvisaQueYaPintaron } from './tesoros/tesoros.js';

/* ---------- enseguida, sin esperar a que la página termine de leerse ---------- */

regresaPasoAPaso();
empiezaLaSesion();
borraElAlmacenDeAntes();
vibraAlTocar();
recargaAlVolverConElBoton();
sirveSinConexion();
escuchaLaInvitacion();
recuerdaLaAlturaAlActuar();
recuerdaLaPosicion();
acercaElMapaAlTocar();
ponElPaseAlTocar();
cuentaLosToquesAlReloj();
publica();
seDejaProbar();
atiendeAlMundo();
cierraSiLaBorraron();
sigueALaCuenta();
avisaSiSeVaLaSenal();
avisoDeAccion();
centraIrA(busca('.ir-a'));
traeElMundoEnLinea();

/* ---------- con la página leída: cada paso aparte, para que si uno falla los demás sigan ---------- */

function enCuantoCargue(paso) {
  alCargar(() => intenta(paso));
}

/* Lo que revisa tu partida espera un momento a que la página ya se vea. */
function unPocoDespues(paso, milisegundos) {
  alCargar(() => setTimeout(() => intenta(paso), milisegundos));
}

unPocoDespues(revisaLasReliquias, 400);
unPocoDespues(cambiaObjetosRetirados, 450);
unPocoDespues(cuentaQueYaNoHayCuarto, 500);
unPocoDespues(cuentaLoQueHizoElAyudante, 550);
unPocoDespues(avisaDeRetiradas, 650);

alCargar(arranca);
alCargar(temas);

const elPaisaje = paisaje();

alCargar(async () => {
  try {
    await tesoros(elPaisaje).empieza();
  } catch (error) {
    console.error(error);
  }
  /* pase lo que pase con los tesoros, la página no se queda esperándolos para mostrarse */
  tesorosAvisaQueYaPintaron();
});
enCuantoCargue(() => secretos().empieza());
enCuantoCargue(() => anillos().empieza());
enCuantoCargue(trenza);
enCuantoCargue(() => {
  elPaisaje.empieza();
  discos(elPaisaje).empieza();
});
enCuantoCargue(() => {
  const portada = hoyEnMitopia();
  portada.empieza();
  avisosDeHoy(portada).empieza();
});
enCuantoCargue(() => mudanza().empieza());
enCuantoCargue(() => {
  marcoFijo().empieza();
  alInstante.empieza();
});
enCuantoCargue(avisaDeLosTextosNuevos);
alCargar(terminaElMarco);
