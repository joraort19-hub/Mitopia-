/* Cómo se abre una página: quién entra, qué acción se pidió, qué se pinta y cuándo se muestra. */
import { avataresNuevos, presentaLosAvatares } from '../cuenta/avatares.js';
import { marcosNuevos } from '../cuenta/marcos.js';
import { cuentaId, soyAdmin, tieneLlaveDeMando } from '../cuenta/sesion.js';
import { escuchaElBoton } from '../economia/rueda-que-gira.js';
import { ajustesDelSitio, surtido } from '../economia/surtido.js';
import { preparaLasTarjetas } from '../economia/tarjetas.js';
import { hablaElTendero } from '../economia/tiendas.js';
import { revisaSiEstaBloqueada } from '../enlinea/nube.js';
import { puenteConLaApp } from '../marco/adornos.js';
import { meGustas } from '../marco/me-gusta.js';
import { pintaLaBarra, ponElReloj } from '../marco/barra.js';
import { menus } from '../marco/menus.js';
import { vuelve, vuelveALaPosicion } from '../marco/posicion.js';
import { marcaLasEspeciales, panelDeCuidados } from '../mitpet/cuidados.js';
import { enciclopedia } from '../mitpet/especies.js';
import { pintaLosRetratos } from '../mitpet/retrato.js';
import { preparaLosMapas } from '../mundo/mapas.js';
import { cuentaLaVisita } from '../mundo/tierras.js';
import { almacenDePestana } from './almacen.js';
import { avisoDeLaPagina } from './avisos.js';
import { consultaConAviso, puertaDeAcciones, quedoFuera, vuelveA } from './direccion.js';
import { busca, todos } from './dom.js';
import { laPaginaFallo } from './errores.js';
import { intenta } from './intenta.js';
import {
  cambiaLaConsulta,
  conLugar,
  consulta,
  cuerpo,
  DATOS,
  estampaNueva,
  estaPagina,
  PAGINA,
  TIERRA,
} from './pagina.js';
import { DE_MANDO, SIN_CUENTA } from '../acciones.js';
import { EN_TODAS } from '../paginas.js';
import { existeLaAccion, hazAccion, PAGINAS_SIN_CUENTA, pintaLaPagina } from './registro.js';
import { pideConfirmacion, ventanaDeCompra, ventanaDePedazo } from './ventanas.js';
import { guardaLaPartida, leeLaPartida, partida } from '../partida/partida.js';
import { tesorosYaPintaron } from '../tesoros/tesoros.js';
import { atiendeLosNombres } from '../viajeros/tarjeta.js';

export function arranca() {
  intenta(puertaDeAcciones);
  try {
    abreLaPagina();
    EN_TODAS.forEach(intenta);
  } catch (error) {
    laPaginaFallo(error);
  }
  intenta(() => {
    if (PAGINA === 'criatura') {
      panelDeCuidados();
    }
    if (PAGINA === 'mochila') {
      marcaLasEspeciales();
    }
    if (PAGINA === 'rueda') {
      escuchaElBoton();
    }
    if (PAGINA === 'especies') {
      enciclopedia();
    }
    vuelve();
  });
  muestraLaPagina();
  intenta(revisaSiEstaBloqueada);
  if (quedoFuera) {
    avisoDeLaPagina(
      'Por seguridad, ese enlace no hizo nada en tu cuenta. Si querías hacerlo, usa los botones de Mitopía.',
      true,
    );
  }
}

const CAMBIAN_DE_PAGINA = /^(salir|sonido|adm_|activa|adoptar|renombrar)/;

export function enUnRato() {
  return new Promise(listo => {
    if (window.requestIdleCallback) {
      requestIdleCallback(
        () => {
          listo();
        },
        {
          timeout: 700,
        },
      );
    } else {
      setTimeout(listo, 60);
    }
  });
}

export function recargaAlVolverConElBoton() {
  addEventListener('pageshow', evento => {
    if (evento.persisted) {
      location.reload();
    }
  });
}

export function sirveSinConexion() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    try {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    } catch (error) {}
  }
}

/* se muestra cuando ya está todo: las letras (Fredoka, Comic Neue) y el catálogo de objetos (puestos, tiendas), que llega después */
function muestraLaPagina() {
  let hecho = 0;
  function fin() {
    if (hecho) {
      return;
    }
    hecho = 1;
    try {
      vuelveALaPosicion();
    } catch (error) {}
    document.documentElement.classList.remove('cargando245');
  }
  const esp = [];
  const fonts = document.fonts;
  if (fonts && fonts.ready && fonts.status !== 'loaded') {
    esp.push(fonts.ready);
  }
  if (DATOS.__cat && typeof DATOS.__cat.then === 'function') {
    esp.push(
      DATOS.__cat.then(
        () =>
          new Promise(listo => {
            setTimeout(listo, 0);
          }),
      ),
    );
  }
  esp.push(tesorosYaPintaron);
  /* y luego, que el acomodo ya no cambie (menú lateral, criatura activa, avisos que llegan un instante después) */
  function quieto() {
    const ahora = Date.now();
    let ult = '';
    let igual = 0;
    const lateral = busca('#lateral');
    const contenido = busca('#contenido');
    (function paso() {
      if (hecho) {
        return;
      }
      const texto = `${document.documentElement.scrollHeight}/${contenido ? contenido.offsetHeight : 0}/${lateral ? lateral.offsetHeight : 0}/${document.fonts ? document.fonts.status : ''}`;
      if (texto === ult) {
        igual++;
      } else {
        igual = 0;
        ult = texto;
      }
      if (igual >= 2 || Date.now() - ahora > 900) {
        fin();
      } else {
        setTimeout(paso, 45);
      }
    })();
  }
  setTimeout(fin, 2400);
  if (esp.length) {
    Promise.all(esp).then(quieto, quieto);
  } else {
    quieto();
  }
}

function noEntraAlMando() {
  if (PAGINA !== 'mando' || tieneLlaveDeMando()) {
    return false;
  }
  const delAviso = location.hash.slice(1);
  if (delAviso) {
    almacenDePestana.set('mitopia_mando_pest', delAviso);
  }
  location.replace(delAviso && !soyAdmin ? 'entrar.html' : 'index.html');
  return true;
}

function noEntraSinCuenta() {
  if (cuentaId || PAGINAS_SIN_CUENTA[PAGINA]) {
    return false;
  }
  location.replace(`entrar.html?volver=${encodeURIComponent(estaPagina())}`);
  return true;
}

function hazLaAccion(nombre) {
  if (!cuentaId) {
    vuelveA('entrar.html', 'Primero entra con tu cuenta.', 1);
    return true;
  }
  const hace = existeLaAccion(nombre) ? hazAccion : tieneLlaveDeMando() && DE_MANDO[nombre];
  if (!hace) {
    vuelveA(null, 'Esa acción no existe.', 1);
    return true;
  }
  const mensajes = [];
  const lista = (hace === hazAccion ? hazAccion(nombre, consulta, mensajes) : hace(consulta, mensajes)) || ['Listo.'];
  if (cuentaId) {
    guardaLaPartida();
  }
  const dicho = [lista[0]].concat(mensajes).join(' ');
  if (!lista[2] && cuentaId && existeLaAccion(nombre) && !CAMBIAN_DE_PAGINA.test(nombre)) {
    try {
      const valor = consultaConAviso(consulta, dicho, lista[1], lista[3]);
      history.replaceState(null, '', `${location.pathname}?${valor.toString()}${location.hash}`);
      cambiaLaConsulta(valor);
      cuerpo.dataset.enSitio = '1';
      return false;
    } catch (error) {
      console.error(error);
    }
  }
  vuelveA(lista[2] || null, dicho, lista[1], lista[3]);
  return true;
}

function avisaAlLlegar() {
  if (consulta.get('aviso')) {
    avisoDeLaPagina(consulta.get('aviso'), consulta.get('mal') === '1');
  } else if (estampaNueva) {
    avisoDeLaPagina(`¡Estampa nueva! Encontraste la ${estampaNueva} de 4 ${conLugar('de', TIERRA)} para tu álbum.`);
  }
  const aviso = ajustesDelSitio().aviso;
  const avisoGeneral = busca('#aviso-general');
  if (aviso && avisoGeneral) {
    avisoGeneral.textContent = `📢 ${aviso}`;
    avisoGeneral.hidden = false;
  }
}

function abreLaPagina() {
  if (noEntraAlMando()) {
    return;
  }
  const accion = consulta.get('accion');
  if (accion && SIN_CUENTA[accion]) {
    if (cuentaId) {
      leeLaPartida();
    }
    vuelveA(null, SIN_CUENTA[accion](consulta)[0]);
    return;
  }
  if (noEntraSinCuenta()) {
    return;
  }
  if (cuentaId) {
    leeLaPartida();
  }
  if (accion && hazLaAccion(accion)) {
    return;
  }
  let lista = [];
  if (cuentaId) {
    cuentaLaVisita();
    partida.clasico.visitas++;
    lista = avataresNuevos();
    marcosNuevos();
    guardaLaPartida();
  }
  avisaAlLlegar();
  pintaLaBarra();
  menus(busca('#tira'));
  hablaElTendero();
  try {
    pintaLaPagina(PAGINA);
  } catch (error) {
    laPaginaFallo(error);
  }
  surtido.pinta();
  preparaLasTarjetas();
  atiendeLosNombres();
  preparaLosMapas();
  pideConfirmacion();
  pintaLosRetratos();
  ponElReloj();
  meGustas();
  todos('select.auto-envio').forEach(elemento => {
    elemento.addEventListener('change', () => {
      elemento.form.submit();
    });
  });
  const contador = busca('#contador');
  if (contador) {
    contador.textContent = `000000${cuentaId ? partida.clasico.visitas : 0}`.slice(-6);
  }
  if (consulta.get('dlg') === 'ok') {
    ventanaDeCompra(consulta.get('t'), consulta.get('id'));
  }
  if (consulta.get('pz')) {
    ventanaDePedazo(consulta.get('pz'));
  }
  if (lista.length && !consulta.get('dlg')) {
    presentaLosAvatares(lista);
  }
  const elemento = consulta.get('h') && document.getElementById(consulta.get('h'));
  if (elemento) {
    elemento.scrollIntoView();
  }
  puenteConLaApp();
}
