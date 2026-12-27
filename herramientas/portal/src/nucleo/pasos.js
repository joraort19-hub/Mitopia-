/* Los pasos que se dan en todas las páginas después de pintarlas. */
import { preferencias } from '../cuenta/preferencias.js';
import { tituloDeNivel } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import {
  adornaElEstante,
  etiquetaElEstante,
  ponLasInsignias,
  ponLaVajilla,
  ponLoMasRaro,
  ponLosTrazos,
} from '../economia/tarjetas.js';
import { gestosDelTendero, pintaElEncargo, ponAlVendedor } from '../economia/tiendas.js';
import { rotulaElJuego } from '../juegos/puente.js';
import {
  comeEnElAviso,
  dibujaElAviso,
  dibujaLaGuia,
  globoDeAyuda,
  mideLaCarga,
  mideLaRespuesta,
  pantallaDeArranque,
  ponElContador,
  tablasQueSeDeslizan,
  vigilaLaVersion,
} from '../marco/adornos.js';
import { cuentaLasMonedas } from '../marco/barra.js';
import { preparaLaSiguiente } from '../marco/instante.js';
import { ponBarraDeAbajo, ponLasMigas } from '../marco/menus.js';
import { lomosDeEspecies } from '../mitpet/especies.js';
import { parpadea, pintaLosRetratos, trucosAlTocar } from '../mitpet/retrato.js';
import { adornaElEstandarte, luzDelDia } from '../mundo/fiestas.js';
import { daVidaALaIsla } from '../mundo/isla.js';
import { nieblaDelMundo } from '../mundo/mapas.js';
import { vistePinata } from '../paginas/diarias.js';
import { comprime, descomprime } from '../partida/compresion.js';
import { partida } from '../partida/partida.js';
import { heraldoTuyo } from '../portada/portada.js';
import { sonido } from '../sonido/efectos.js';
import { enUnRato } from './arranque.js';
import { companera, muestraLosAvisos } from './avisos.js';
import { busca, escapa } from './dom.js';
import { consulta, cuerpo, DE_NOCHE, PAGINA, raiz } from './pagina.js';
import { estacion } from './tiempo.js';
import { confeti, vuelaALaMochila } from './ventanas.js';

export function animaLaPagina() {
  enUnRato().then(() => {
    ponElContador(cuentaId && partida ? partida.clasico.visitas : 0);
  });
  adornaElEstandarte();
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
      navigator.serviceWorker.controller.postMessage('llena');
    });
  }
}

export function ambientaLaPagina() {
  raiz.classList.add(`est-${estacion()}`);
  const small = busca('#jugador .quien small');
  if (small && cuentaId) {
    small.insertAdjacentHTML('afterbegin', `<span class="titulo-j">${escapa(tituloDeNivel())}</span> · `);
  }
  if (DE_NOCHE) {
    const link = document.querySelector('link[rel=icon]');
    if (link) {
      link.href = 'icon-noche.png';
    }
  }
  nieblaDelMundo();
  daVidaALaIsla();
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

export function ponEncargoYVendedor() {
  if (cuentaId && partida) {
    pintaElEncargo();
    const formFila = busca('#ajustes-dyn fieldset form.fila');
    if (PAGINA === 'ajustes' && formFila && !busca('[name=musica]', formFila)) {
      busca('button', formFila).insertAdjacentHTML(
        'beforebegin',
        `<input type="hidden" name="musica" value="0"><label><input type="checkbox" name="musica" value="1"${preferencias().musica === true ? ' checked' : ''}> Música de cada tierra</label>`,
      );
    }
    ponAlVendedor();
  }
}

export function abreLaVentanaDeLaTienda() {
  const interior = busca('.interior');
  if (interior && !busca('.ventana', interior) && /^(mercado|boutique|bazar|pinceles|banco)$/.test(PAGINA)) {
    interior.insertAdjacentHTML(
      'afterbegin',
      '<i class="ventana isla" role="img" aria-label="Ventana hacia el Centro de Mitopía"></i>',
    );
  }
}

export function ponAvisosYGuia() {
  dibujaElAviso();
  dibujaLaGuia();
  enUnRato().then(ponLasInsignias);
}

export function ponMascotaYEstante() {
  pantallaDeArranque();
  adornaElEstante();
  enUnRato().then(() => {
    etiquetaElEstante();
    vuelaALaMochila();
  });
}

export function ponMotivosYComida() {
  comeEnElAviso();
}

export function ponLuzYVitrinas() {
  try {
    window.MITOPIA_CLASICA.lz = [comprime, descomprime];
  } catch (error) {}
  luzDelDia();
  vistePinata();
  ponLaVajilla();
  trucosAlTocar();
  mideLaRespuesta();
  enUnRato().then(parpadea);
}

export function ponTablasYRotulos() {
  gestosDelTendero();
  rotulaElJuego();
  tablasQueSeDeslizan();
}

export function muestraLosAvisosPendientes() {
  if (cuentaId && partida) {
    muestraLosAvisos();
  }
}
