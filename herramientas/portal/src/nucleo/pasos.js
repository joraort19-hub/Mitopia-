import { clasico } from '../cuenta/diario.js';
import { preferencias } from '../cuenta/preferencias.js';
import { tituloDeNivel } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { efectoActivo } from '../economia/curiosidades.js';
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
import { almacen } from './almacen.js';
import { enUnRato } from './arranque.js';
import { companera, muestraLosAvisos } from './avisos.js';
import { busca, escapa, todos } from './dom.js';
import { miles } from './numeros.js';
import { consulta, cuerpo, DE_NOCHE, PAGINA, QUIETO, raiz } from './pagina.js';
import { estacion } from './tiempo.js';
import { confeti, vuelaALaMochila } from './ventanas.js';
import { vistePinata } from '../paginas/diarias.js';
import { comprime, descomprime } from '../partida/almacen.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { heraldoTuyo } from '../portada/portada.js';
import { sonido } from '../sonido/efectos.js';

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

export function ponEfectosPuestos() {
  const avance = clasico();
  if (!cuentaId || !avance) {
    return;
  }
  if (efectoActivo('brillo')) {
    cuerpo.classList.add('con-brillo');
  }
  if (avance.transporte) {
    cuerpo.dataset.tra = avance.transporte.slice(4);
  }
}

export function respondeALosGestos() {
  const gustos = preferencias();
  const mitpet = cuentaId && partida && partida.pets.length ? mitpetActivo() : null;
  if (gustos.acento && mitpet && mitpet.c1 && gustos.acentoC !== mitpet.c1) {
    gustos.acentoC = mitpet.c1;
    almacen.set('mitopia_pref', gustos);
    raiz.style.setProperty('--acento-p', mitpet.c1);
    raiz.classList.add('acento-p');
  }
  const ten = busca(
    '#contenido .mapa img, #contenido img[data-criatura], #contenido .marco-obj img, #contenido .interior .ten',
  );
  if (ten && !QUIETO) {
    ten.style.viewTransitionName = 'viaje';
  }
  document.addEventListener(
    'click',
    evento => {
      const cercano = evento.target.closest && evento.target.closest('a[href]');
      const img = cercano && (cercano.querySelector('img') || cercano.querySelector('.ico-obj,.marco-obj'));
      if (!!img && !QUIETO) {
        if (ten) {
          ten.style.viewTransitionName = '';
        }
        img.style.viewTransitionName = 'viaje';
      }
    },
    true,
  );
  if (!QUIETO) {
    document.addEventListener(
      'pointerup',
      evento => {
        const cercano = evento.target.closest && evento.target.closest('.btn');
        if (cercano) {
          cercano.classList.remove('rebota');
          cercano.offsetWidth;
          cercano.classList.add('rebota');
          setTimeout(() => {
            cercano.classList.remove('rebota');
          }, 360);
        }
      },
      {
        passive: true,
      },
    );
  }
  if (gustos.unamano && cuentaId) {
    const lista = todos('#abajo a').map(elemento => elemento.getAttribute('href'));
    const texto = location.pathname.split('/').pop() || 'index.html';
    const lugar = lista.indexOf(texto);
    let otroLista = null;
    if (lista.length) {
      addEventListener(
        'touchstart',
        evento => {
          const touche = evento.touches[0];
          otroLista =
            evento.touches.length === 1 &&
            !evento.target.closest('.mapa,.pano-v,.tabla-rueda,input,select,textarea,canvas,#applet')
              ? [touche.clientX, touche.clientY]
              : null;
        },
        {
          passive: true,
        },
      );
      addEventListener(
        'touchend',
        evento => {
          if (otroLista) {
            const otroEvento = evento.changedTouches[0];
            const dx = otroEvento.clientX - otroLista[0];
            const dy = otroEvento.clientY - otroLista[1];
            otroLista = null;
            if (!(Math.abs(dx) < 90) && !(Math.abs(dy) > 50)) {
              const cuenta =
                lugar < 0 ? (dx < 0 ? 0 : lista.length - 1) : (lugar + (dx < 0 ? 1 : -1) + lista.length) % lista.length;
              location.href = lista[cuenta];
            }
          }
        },
        {
          passive: true,
        },
      );
    }
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let elemento = null;
    let cuenta = 0;
    function cierra() {
      clearTimeout(cuenta);
      if (elemento) {
        elemento.remove();
        elemento = null;
      }
    }
    document.addEventListener('mouseover', evento => {
      const cercano = evento.target.closest && evento.target.closest('.tarjeta.comprable');
      if (!!cercano && (!elemento || elemento._de !== cercano)) {
        cierra();
        cuenta = setTimeout(() => {
          const recuadro = cercano.getBoundingClientRect();
          const marcoObj = busca('.marco-obj', cercano);
          const lista = todos('small', cercano)
            .map(elemento => elemento.textContent.trim())
            .filter(cada => cada && cada !== '\xA0');
          elemento = document.createElement('div');
          elemento._de = cercano;
          elemento.className = 'vista-r';
          elemento.setAttribute('role', 'tooltip');
          elemento.innerHTML = `<div class="vr-ico">${marcoObj ? marcoObj.innerHTML : ''}</div><b>${escapa(cercano.dataset.n || '')}</b>${lista
            .slice(0, 3)
            .map(uno => `<small>${escapa(uno)}</small>`)
            .join(
              '',
            )}<span class="precio">${miles(+cercano.dataset.p || 0)} MP</span>${cuentaId ? `<small>${partida.coins >= (+cercano.dataset.p || 0) ? 'Te alcanza' : `Te faltan ${miles((+cercano.dataset.p || 0) - partida.coins)} MP`}</small>` : ''}`;
          cuerpo.appendChild(elemento);
          const ancho = elemento.offsetWidth;
          const suma = recuadro.right + 10 + ancho > innerWidth ? recuadro.left - ancho - 10 : recuadro.right + 10;
          elemento.style.left = `${Math.max(6, suma + scrollX)}px`;
          elemento.style.top = `${Math.max(6, recuadro.top + scrollY - 6)}px`;
        }, 420);
      }
    });
    document.addEventListener('mouseout', evento => {
      const cercano = evento.target.closest && evento.target.closest('.tarjeta.comprable');
      if (cercano && !cercano.contains(evento.relatedTarget)) {
        cierra();
      }
    });
    addEventListener(
      'scroll',
      () => {
        if (elemento) {
          elemento.remove();
          elemento = null;
        }
      },
      {
        passive: true,
      },
    );
    document.addEventListener('click', cierra, true);
  }
}

export function muestraLosAvisosPendientes() {
  if (cuentaId && partida) {
    muestraLosAvisos();
  }
}
