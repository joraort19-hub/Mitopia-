/* Los pasos que se dan en todas las páginas después de pintarlas. */
import { preferencias } from '../cuenta/preferencias.js';
import { cuentaId } from '../cuenta/sesion.js';
import { ponLoMasRaro, ponLosTrazos } from '../economia/tarjetas.js';
import { pintaElEncargo } from '../economia/tiendas.js';
import { rotulaElJuego } from '../juegos/puente.js';
import {
  comeEnElAviso,
  dibujaElAviso,
  dibujaLaGuia,
  globoDeAyuda,
  mideLaCarga,
  mideLaRespuesta,
  ponElContador,
  tablasQueSeDeslizan,
  vigilaLaVersion,
} from '../marco/adornos.js';
import { cuentaLasMonedas } from '../marco/barra.js';
import { preparaLaSiguiente } from '../marco/instante.js';
import { ponBarraDeAbajo, ponLasMigas } from '../marco/menus.js';
import { lomosDeEspecies } from '../mitpet/especies.js';
import { parpadea, pintaLosRetratos, trucosAlTocar } from '../mitpet/retrato.js';
import { comprime, descomprime } from '../partida/compresion.js';
import { partida } from '../partida/partida.js';
import { heraldoTuyo } from '../portada/portada.js';
import { sonido } from '../sonido/efectos.js';
import { enUnRato } from './arranque.js';
import { companera, muestraLosAvisos } from './avisos.js';
import { busca } from './dom.js';
import { consulta, cuerpo, DE_NOCHE, PAGINA, raiz } from './pagina.js';
import { estacion } from './tiempo.js';
import { confeti } from './ventanas.js';

export function animaLaPagina() {
  enUnRato().then(() => {
    ponElContador(partida.clasico.visitas);
  });
  preparaLaSiguiente();
  if (/tema-(mercado|boutique|bazar|pinceles|banco)/.test(cuerpo.className) || PAGINA === 'tienda') {
    cuerpo.classList.add('cur-varita');
  }
  if (consulta.get('pz')) {
    confeti();
  }
  companera();
  pintaLosRetratos();
  sonido.inicia();
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    enUnRato().then(() => {
      navigator.serviceWorker.controller.postMessage('ponte-al-dia');
    });
  }
}

export function ambientaLaPagina() {
  raiz.classList.add(`est-${estacion()}`);
  if (DE_NOCHE) {
    const link = document.querySelector('link[rel=icon]');
    if (link) {
      link.href = 'icon-noche.png';
    }
  }
  ponLasMigas();
  ponBarraDeAbajo();
  lomosDeEspecies();
  ponLoMasRaro();
  if (PAGINA === 'pinceles') {
    ponLosTrazos();
  }
  heraldoTuyo();
  enUnRato().then(() => {
    globoDeAyuda();
    cuentaLasMonedas();
    mideLaCarga();
    vigilaLaVersion();
  });
}

export function ponElEncargo() {
  if (cuentaId && partida) {
    pintaElEncargo();
    const formFila = busca('#ajustes-dyn fieldset form.fila');
    if (PAGINA === 'ajustes' && formFila && !busca('[name=musica]', formFila)) {
      busca('button', formFila).insertAdjacentHTML(
        'beforebegin',
        `<input type="hidden" name="musica" value="0"><label><input type="checkbox" name="musica" value="1"${preferencias().musica === true ? ' checked' : ''}> Música de cada tierra</label>`,
      );
    }
  }
}

export function ponAvisosYGuia() {
  dibujaElAviso();
  dibujaLaGuia();
}

export function ponMotivosYComida() {
  comeEnElAviso();
}

export function ponLuzYVitrinas() {
  try {
    window.MITOPIA_CLASICA.lz = [comprime, descomprime];
  } catch (error) {}
  trucosAlTocar();
  mideLaRespuesta();
  enUnRato().then(parpadea);
}

export function ponTablasYRotulos() {
  rotulaElJuego();
  tablasQueSeDeslizan();
}

export function muestraLosAvisosPendientes() {
  if (cuentaId && partida) {
    muestraLosAvisos();
  }
}
