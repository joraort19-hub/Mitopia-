/* El rincón de los avisos: un solo lugar para lo que Mitopía dice, en fila y sin tapar lo que se toca. */
import { preferencias } from '../cuenta/preferencias.js';
import { cuentaId } from '../cuenta/sesion.js';
import { loQuePiensa } from '../mitpet/fichas.js';
import { expresion, imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { busca, escapa, signo, todos } from './dom.js';
import { consulta, cuerpo, PAGINA } from './pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { esElPrimerDia } from './turnos.js';

export function avisoDeLaPagina(texto, esMalo) {
  const aviso = busca('#aviso');
  if (aviso) {
    aviso.className = `aviso${esMalo ? ' mal' : ''}`;
    aviso.textContent = texto;
    aviso.hidden = false;
  }
}

const porAvisar = [];

export function apuntaElAviso(icono, titulo, texto, regalo, pri, sola) {
  porAvisar[pri ? 'unshift' : 'push']({
    ic: icono,
    t: titulo,
    x: texto,
    r: regalo || '',
    pri: pri,
    sola: sola,
  });
}

/* Tarjetitas de premio, abajo a la derecha (o abajo en el celular). No bloquean nada. */
export function muestraLosAvisos() {
  premios(porAvisar.splice(0).filter(({ pri }) => pri || !esElPrimerDia()));
}

export function avisaJunto(icono, titulo, texto, regalo, pri) {
  apuntaElAviso(icono, titulo, texto, regalo, pri, 1);
}

let avisoPendiente = 0;

export function avisaYa(icono, titulo, texto) {
  avisaJunto(signo(icono), titulo, texto || '', '', 1);
  clearTimeout(avisoPendiente);
  avisoPendiente = setTimeout(muestraLosAvisos, 60);
}

/* El rincón de avisos: un solo lugar para todo lo que flota sobre la página.

   Antes había seis cosas flotando sin saber unas de otras: las tarjetitas de premio, el resultado de lo que acabas de
   hacer, la respuesta a un reporte, el aviso de versión nueva, la pastilla de conexión y tu Mitpet con su globo. Cada
   una elegía su esquina y se tapaban entre ellas, tapaban el panel de tu criatura y tapaban los botones de una carta.

   Ahora viven en una sola columna, abajo a la derecha (en el celular, arriba de la barra):

     lista   lo que se lee y se va: premios, resultados, respuestas. Sale de a poco y lo demás espera su turno.
     globo   lo que dice tu Mitpet. Solo habla si no hay nada más que leer.
     base    la conexión y tu Mitpet. Cada uno se quita si debajo tiene un botón, un texto o la ilustración de un lugar, y
             vuelve cuando hay lugar.

   En el celular no sobra una esquina: ahí la base no flota. Tu Mitpet va en la barra de abajo, en su pestaña, y la
   conexión es el primer renglón del menú. Lo demás es igual.

   Mientras hay una ventana abierta (una carta, un premio, el menú) o un duelo a la mitad, nada sale y ningún reloj corre. */

/* Cuánto dura a la vista un texto para que dé tiempo de leerlo, en milisegundos. */
export function tiempoDeLectura(texto) {
  const MINIMO = 6500;
  const MAXIMO = 14000;
  const SALUDO = 4000;
  const POR_LETRA = 55;
  return Math.max(MINIMO, Math.min(MAXIMO, SALUDO + POR_LETRA * String(texto || '').trim().length));
}

/* El rincón es uno por página: la primera vez que alguien lo pide se arma y después siempre es el mismo. */
export function rincon() {
  if (rincon.unico) return rincon.unico;
  const texto = 'rincon-avisos';
  /* Lo que pide toda la atención: lo que cubre la página entera y un duelo a la mitad. Mientras tanto, los avisos esperan. */
  const VENTANAS = '[aria-modal="true"]:not([hidden]),dialog[open],.manta-mundo,.ts-mesa:not([data-fase="final"])';
  const ALTO_MAXIMO = 0.55; /* parte de la pantalla que puede ocupar la lista */
  const LATIDO = 250;
  const SALIDA = 260;
  const DURA_EL_GLOBO = 6500;
  const SE_LEYO = 2000; /* con este tiempo a la vista, un aviso ya se leyó */
  const SE_VA = 'se-va';
  /* Lo que hay en la base y la marca que lleva la base cuando esa pieza no tiene lugar. La marca no va en la pieza
     porque en-linea.js vuelve a dibujar la suya a cada rato. */
  const CONEXION = {
    pieza: '.nube-pildora',
    sinLugar: 'sin-lugar-conexion',
  };
  const MITPET = {
    pieza: '#comp',
    sinLugar: 'sin-lugar-mitpet',
  };
  /* Lo que se toca: si está debajo de la base, la base se quita. */
  const SE_TOCA =
    'a[href],button,input,select,textarea,summary,label,area,iframe,canvas,video,img[usemap],[role="button"]';
  const ILUSTRACION = [300, 160]; /* desde este tamaño, una imagen es la vista de un lugar: tampoco se tapa */
  let caja = null;
  let lista = null;
  let globo = null;
  let base = null;
  let aLaVista = [];
  const enFila = [];
  const esperan = []; /* avisos a la vista, avisos en espera y funciones que esperan */
  let reloj = 0;
  let relojDelGlobo = 0;

  /* ---------- la columna ---------- */

  function crea(clase, dentroDe) {
    const parte = document.createElement('div');
    parte.className = clase;
    dentroDe.appendChild(parte);
    return parte;
  }
  function arma() {
    if (caja && caja.isConnected) return;
    caja = crea('', cuerpo);
    caja.id = texto;
    base = crea('ra-base', caja);
    apartaLaBarra(); /* antes del primer aviso, para que no brinque al aparecer */
    vigilaLaPagina();
  }
  function laLista() {
    arma();
    if (!lista || !lista.isConnected) {
      lista = document.createElement('div');
      lista.className = 'ra-lista avisos236';
      caja.insertBefore(lista, caja.firstChild);
      aLaVista = [];
    }
    return lista;
  }
  function laBase() {
    arma();
    return base;
  }

  /* Hay una ventana encima, o la página todavía no se muestra. */
  function hayVentana() {
    return !!busca(VENTANAS) || document.documentElement.classList.contains('cargando245');
  }

  /* ---------- la lista ---------- */

  function encuentra(donde, elemento) {
    return donde.filter(uno => uno.elemento === elemento)[0];
  }
  function esDemasiadoAlta() {
    return aLaVista.length > 1 && lista.offsetHeight > innerHeight * ALTO_MAXIMO;
  }
  function pon(uno) {
    laLista().appendChild(uno.elemento);
    aLaVista.push(uno);
    pintaLosRetratos(); /* si trae un retrato de criatura, se pinta */
  }

  /* Saca de la vista al aviso más viejo que no urge y lo deja primero en la fila. */
  function regresaUno() {
    const viejo = aLaVista.filter(uno => !uno.urge)[0];
    if (!viejo) return false;
    aLaVista.splice(aLaVista.indexOf(viejo), 1);
    viejo.elemento.remove();
    enFila.unshift(viejo);
    return true;
  }

  /* Un aviso a la vez: el que sigue sale cuando se va el que está. */
  function atiende() {
    if (!hayVentana() && enFila.length && !aLaVista.length) pon(enFila.shift());
  }

  /* Muestra un aviso. `elemento` es su tarjeta, ya armada. Opciones:
       dura      milisegundos a la vista; sin él se queda hasta que alguien lo quite
       urge      es la respuesta a lo que acabas de tocar: sale ya, sin hacer fila
       alLeerse  función que se llama una vez, cuando ya dio tiempo de leerlo o alguien lo cerró
       alIrse    función que se llama cuando el aviso ya no está */
  function mensaje(elemento, opciones) {
    const pedido = opciones || {};
    let uno = encuentra(aLaVista, elemento) || encuentra(enFila, elemento);
    const esNuevo = !uno;
    uno = uno || {
      elemento: elemento,
    };
    uno.falta = pedido.dura || Infinity;
    uno.visto = 0;
    uno.urge = !!pedido.urge;
    uno.alLeerse = pedido.alLeerse;
    uno.alIrse = pedido.alIrse;
    callaElGlobo();
    laLista();
    elemento.classList.remove(SE_VA);
    clearTimeout(uno.salida);
    if (esNuevo && uno.urge) {
      pon(uno);
      while (esDemasiadoAlta() && regresaUno());
    } else if (esNuevo) {
      enFila.push(uno);
      atiende();
    }
    late();
  }
  function yaSeLeyo(uno) {
    const avisa = uno.alLeerse;
    uno.alLeerse = null;
    if (avisa) avisa();
  }
  function quita(elemento) {
    const enEspera = encuentra(enFila, elemento);
    const uno = encuentra(aLaVista, elemento);
    if (enEspera) enFila.splice(enFila.indexOf(enEspera), 1);
    if (!uno || elemento.classList.contains(SE_VA)) return;
    yaSeLeyo(uno);
    elemento.classList.add(SE_VA);
    uno.salida = setTimeout(() => {
      aLaVista = aLaVista.filter(otro => otro !== uno);
      elemento.classList.remove(SE_VA);
      elemento.remove();
      if (uno.alIrse) uno.alIrse();
      atiende();
      acomoda();
    }, SALIDA);
  }

  /* ---------- el reloj: solo corre con algo que leer, la página a la vista y ninguna ventana encima ---------- */

  function seLee() {
    if (lista.querySelector(':focus-visible')) return true;
    return matchMedia('(hover:hover)').matches && lista.matches(':hover');
  }
  function unLatido() {
    if (!lista || !lista.isConnected) aLaVista = [];
    if (!aLaVista.length && !enFila.length && !esperan.length) {
      clearInterval(reloj);
      reloj = 0;
      return;
    }
    if (document.hidden || hayVentana()) return;
    if (esperan.length) {
      esperan.shift()();
      return;
    }
    atiende();
    aLaVista.forEach(uno => {
      uno.visto += LATIDO;
      if (uno.visto >= SE_LEYO) yaSeLeyo(uno);
    });
    if (!aLaVista.length || seLee()) return;
    aLaVista.forEach(uno => {
      uno.falta -= LATIDO;
      if (uno.falta <= 0) quita(uno.elemento);
    });
  }
  function late() {
    if (!reloj) reloj = setInterval(unLatido, LATIDO);
  }

  /* Corre `accion` cuando no haya otra ventana abierta: dos ventanas nunca salen una encima de la otra. */
  function cuandoSeDesocupe(accion) {
    if (!hayVentana() && !esperan.length) {
      accion();
      return;
    }
    esperan.push(accion);
    late();
  }

  /* ---------- tu Mitpet ---------- */

  function callaElGlobo() {
    clearTimeout(relojDelGlobo);
    if (globo) globo.remove();
    globo = null;
  }
  function seVeTuMitpet() {
    const enLaBarra = busca('#abajo .ab-cara');
    const enLaBase = busca('#comp');
    if (enLaBarra && enLaBarra.getClientRects().length) return true;
    return !!enLaBase && enLaBase.getClientRects().length > 0 && !base.classList.contains(MITPET.sinLugar);
  }

  /* Tu Mitpet dice algo. Si hay algo más importante que leer, si él no está a la vista o si su globo taparía un botón,
     se lo guarda. */
  function dice(texto, seQueda) {
    arma();
    callaElGlobo();
    acomoda();
    if (aLaVista.length || enFila.length || hayVentana() || !seVeTuMitpet()) return;
    globo = document.createElement('span');
    globo.className = `ra-globo${seQueda ? ' suena' : ''}`;
    globo.setAttribute('role', 'status');
    globo.textContent = texto;
    caja.insertBefore(globo, base);
    if (!seQueda) relojDelGlobo = setTimeout(callaElGlobo, DURA_EL_GLOBO);
    acomoda();
  }

  /* ---------- la base no estorba ---------- */

  /* Una letra del elemento cae en `zona`. Cuentan también sus partes en línea (<b>, <small>…): entre renglón y renglón,
     lo que se toca no es la parte, sino el párrafo. */
  function tieneTextoEn(elemento, zona) {
    return [].some.call(elemento.childNodes, nodo => {
      if (nodo.nodeType === 1) return getComputedStyle(nodo).display === 'inline' && tieneTextoEn(nodo, zona);
      if (nodo.nodeType !== 3 || !nodo.nodeValue.trim()) return false;
      const tramo = document.createRange();
      tramo.selectNodeContents(nodo);
      return [].some.call(
        tramo.getClientRects(),
        renglon =>
          renglon.left < zona.right &&
          renglon.right > zona.left &&
          renglon.top < zona.bottom &&
          renglon.bottom > zona.top,
      );
    });
  }

  /* Lo primero de la página que queda debajo de un punto (sin contar el rincón). */
  function loDeAbajo(x, y) {
    return document.elementsFromPoint(x, y).filter(elemento => !caja.contains(elemento))[0];
  }

  /* De `desde` a `hasta` sin saltos de más de unos pixeles: por ahí no cabe un botón ni una palabra sin que se note. */
  function pasos(desde, hasta) {
    const SALTO = 12;
    const ORILLA = 1;
    const largo = hasta - desde - 2 * ORILLA;
    const cuantos = Math.max(1, Math.ceil(largo / SALTO));
    const puntos = [];
    for (let vuelta = 0; vuelta <= cuantos; vuelta++) puntos.push(desde + ORILLA + (largo * vuelta) / cuantos);
    return puntos;
  }

  /* Debajo de `zona` hay algo que cumple `importa`. */
  function hayDebajo(zona, importa) {
    const columnas = pasos(zona.left, zona.right);
    let anterior = null;
    return pasos(zona.top, zona.bottom).some(alto =>
      columnas.some(ancho => {
        const debajo = loDeAbajo(ancho, alto);
        if (!debajo || debajo === anterior) return false;
        anterior = debajo;
        return importa(debajo, zona);
      }),
    );
  }
  function esIlustracion(elemento) {
    if (elemento.tagName !== 'IMG') return false;
    const { width, height } = elemento.getBoundingClientRect();
    return width > ILUSTRACION[0] && height > ILUSTRACION[1];
  }
  function seTocaOSeMira(elemento) {
    return !!elemento.closest(SE_TOCA) || esIlustracion(elemento);
  }
  function seTocaOSeLee(elemento, zona) {
    return seTocaOSeMira(elemento) || tieneTextoEn(elemento, zona);
  }
  function laEstanUsando() {
    return !!base.querySelector('[aria-expanded="true"]') || !!base.querySelector(':focus-visible');
  }
  function apartaLaBarra() {
    const barra = document.getElementById('abajo');
    caja.style.setProperty('--alto-barra', `${barra ? barra.offsetHeight : 0}px`);
  }
  function acomoda() {
    apartaLaBarra();
    if (document.documentElement.classList.contains('cargando245')) return;
    [CONEXION, MITPET].forEach(parte => {
      const pieza = base.querySelector(parte.pieza);
      const zona = pieza && pieza.getBoundingClientRect();
      if (zona && zona.width) base.classList.toggle(parte.sinLugar, !laEstanUsando() && hayDebajo(zona, seTocaOSeLee));
    });
    if (globo && (!seVeTuMitpet() || hayDebajo(globo.getBoundingClientRect(), seTocaOSeMira))) callaElGlobo();
  }

  /* Se vuelve a acomodar cuando la página queda quieta: al deslizar, al cambiar de tamaño, al llenarse, al tocar algo. */
  function vigilaLaPagina() {
    const QUIETA = 140;
    let pendiente = 0;
    const pronto = () => {
      clearTimeout(pendiente);
      pendiente = setTimeout(acomoda, QUIETA);
    };
    addEventListener('scroll', pronto, {
      passive: true,
    });
    addEventListener('resize', pronto);
    addEventListener('load', pronto);
    document.addEventListener('click', pronto);
    new MutationObserver(pronto).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    new MutationObserver(pronto).observe(base, {
      childList: true,
      subtree: true,
    });
    if (window.ResizeObserver) new ResizeObserver(pronto).observe(cuerpo);
    pronto();
  }
  return (rincon.unico = {
    mensaje: mensaje,
    quita: quita,
    dice: dice,
    base: laBase,
    cuandoSeDesocupe: cuandoSeDesocupe,
  });
}

/* Los premios y las noticias de tu partida que todavía no has leído. Pasan de una página a otra: si te vas antes de que
   salgan (había una carta abierta, o tocaste otro enlace), salen en la siguiente. */
export function porLeer() {
  if (porLeer.unico) return porLeer.unico;
  const LLAVE = 'mitopia_por_leer';
  let lista = [];
  function guarda() {
    try {
      if (lista.length)
        sessionStorage.setItem(
          LLAVE,
          JSON.stringify({
            de: cuentaId,
            lista: lista,
          }),
        );
      else sessionStorage.removeItem(LLAVE);
    } catch (error) {
      /* sin memoria de la visita: cada aviso sale solo en su página */
    }
  }
  function deLaPaginaAnterior() {
    try {
      const guardado = JSON.parse(sessionStorage.getItem(LLAVE));
      return guardado && guardado.de === cuentaId ? guardado.lista : [];
    } catch (error) {
      return [];
    }
  }
  return (porLeer.unico = {
    /* Suma los nuevos y devuelve lo que hay que enseñar: primero lo de ahora y, la primera vez en cada página, después
       lo que quedó pendiente. */
    suma: function (nuevos) {
      const pendientes = porLeer.retomado ? [] : deLaPaginaAnterior();
      porLeer.retomado = true;
      const porEnsenar = nuevos.concat(pendientes);
      lista = lista.concat(porEnsenar);
      if (porEnsenar.length) guarda();
      return porEnsenar;
    },
    leidos: function (vistos) {
      lista = lista.filter(uno => vistos.indexOf(uno) < 0);
      guarda();
    },
  });
}

/* Cómo se reparten en tarjetas. Lo que solo se dice una vez (`sola`: un encargo terminado, una especie nueva) sale
   siempre completo; los premios del día, que después se ven en los logros, salen los primeros y el resto en un renglón. */
export function repartePremios(lista, cuantas) {
  const solas = lista.filter(uno => uno.sola);
  const premios = lista.filter(uno => !uno.sola);
  const caben = premios.length > cuantas + 1 ? cuantas : premios.length;
  return {
    completas: solas.concat(premios.slice(0, caben)),
    juntas: premios.slice(caben),
  };
}

/* Las tarjetitas de premio. */
function premios(nuevos) {
  const reparto = repartePremios(porLeer().suma(nuevos), 1);
  function muestra(tarjeta, cuales) {
    rincon().mensaje(tarjeta, {
      dura: tiempoDeLectura(tarjeta.textContent),
      alLeerse: function () {
        porLeer().leidos(cuales);
      },
    });
  }
  reparto.completas.forEach(premio => {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'ra-tarjeta aviso236';
    tarjeta.setAttribute('role', 'status');
    tarjeta.innerHTML = `<span class="a236-ic">${premio.ic}</span><b>${escapa(premio.t)}</b><small>${escapa(premio.x)}${premio.r ? ` <span class="a236-r">${escapa(premio.r)}</span>` : ''}</small><button type="button" class="ra-cierra" aria-label="Cerrar">×</button>`;
    busca('.ra-cierra', tarjeta).addEventListener('click', () => {
      rincon().quita(tarjeta);
    });
    muestra(tarjeta, [premio]);
  });
  if (!reparto.juntas.length) return;
  const mas = document.createElement('a');
  mas.className = 'ra-tarjeta aviso236 mas';
  mas.href = 'album.html?hoja=logros';
  mas.textContent = `Y ${reparto.juntas.length} premios más · ver mis logros`;
  mas.addEventListener('click', () => {
    porLeer().leidos(reparto.juntas);
  });
  muestra(mas, reparto.juntas);
}

/* Cuenta que hay algo y lo abre solo si lo tocas: así nada cubre la página sin que lo pidas. */
export function avisaYEspera({ dibujo, titulo, texto, boton, alTocar }) {
  const tarjeta = document.createElement('div');
  tarjeta.className = 'ra-tarjeta aviso236';
  tarjeta.setAttribute('role', 'status');
  tarjeta.innerHTML = `<span class="a236-ic">${dibujo}</span><b>${escapa(titulo)}</b><small>${escapa(texto)}</small><button type="button" class="chico azul">${escapa(boton)}</button><button type="button" class="ra-cierra" aria-label="Cerrar">×</button>`;
  const [abre, cierra] = todos('button', tarjeta);
  abre.addEventListener('click', () => {
    rincon().quita(tarjeta);
    alTocar();
  });
  cierra.addEventListener('click', () => rincon().quita(tarjeta));
  rincon().mensaje(tarjeta, { dura: tiempoDeLectura(tarjeta.textContent) });
}

/* El aviso de lo que acabas de hacer (#aviso). Si llegas a la página con él, está arriba, en su lugar. Si llega con la
   página ya a la vista (comprar, alimentar, guardar), sale en el rincón: no empuja el contenido ni queda fuera de la
   vista. Al irse vuelve a su lugar, escondido. */
export function avisoDeAccion() {
  if (avisoDeAccion.unico) return avisoDeAccion.unico;
  const aviso = document.getElementById('aviso');
  const raiz = document.documentElement;
  let lugar = null; /* de dónde salió el aviso; ahí vuelve */
  let altoArriba = 0; /* lo que ocupa el aviso con el que llegaste, mientras siga arriba */
  if (!aviso)
    return (avisoDeAccion.unico = {
      flota: function () {
        /* esta página no tiene avisos */
      },
      lugar: function () {
        return null;
      },
    });
  function vuelveASuLugar() {
    aviso.hidden = true;
    aviso.classList.remove('ra-tarjeta');
    if (lugar.isConnected) lugar.before(aviso);
    else (busca('#contenido') || cuerpo).prepend(aviso);
    if (!lugar.style.height) lugar.remove();
  }

  /* Marca de dónde sale. Si estaba ocupando un renglón de la página, deja ese hueco: el contenido no brinca. */
  function marcaSuLugar() {
    if (!lugar) {
      lugar = document.createElement('div');
      lugar.className = 'lugar-del-aviso';
      lugar.setAttribute('aria-hidden', 'true');
    }
    if (altoArriba) lugar.style.height = `${altoArriba}px`;
    altoArriba = 0;
    aviso.after(lugar);
  }
  function flota() {
    if (aviso.hidden) return;
    if (!aviso.closest('.ra-lista')) marcaSuLugar();
    aviso.classList.add('ra-tarjeta');
    aviso.setAttribute('role', 'status');
    rincon().mensaje(aviso, {
      dura: tiempoDeLectura(aviso.textContent),
      urge: true,
      alIrse: vuelveASuLugar,
    });
  }
  function seVe() {
    const orilla = aviso.getBoundingClientRect();
    return orilla.height > 0 && orilla.bottom > 0 && orilla.top < innerHeight;
  }

  /* Con la página ya a la vista, cada cambio del aviso lo lleva al rincón. El que se está viendo arriba cambia ahí. */
  function vigila() {
    if (!aviso.closest('.ra-lista')) altoArriba = aviso.offsetHeight;
    new MutationObserver(() => {
      if (aviso.hidden) {
        altoArriba = 0;
        if (aviso.closest('.ra-lista')) rincon().quita(aviso);
      } else if (altoArriba && seVe()) {
        altoArriba = aviso.offsetHeight;
      } else {
        flota();
      }
    }).observe(aviso, {
      attributes: true,
      attributeFilter: ['hidden'],
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
  aviso.addEventListener('click', () => {
    if (aviso.closest('.ra-lista')) rincon().quita(aviso);
  });
  if (raiz.classList.contains('cargando245')) {
    new MutationObserver((cambios, vigia) => {
      if (raiz.classList.contains('cargando245')) return;
      vigia.disconnect();
      vigila();
    }).observe(raiz, {
      attributes: true,
      attributeFilter: ['class'],
    });
  } else {
    vigila();
  }
  /* El sitio del aviso dentro de la página, para quien quiera poner algo junto a él. */
  function suLugar() {
    return aviso.closest('.ra-lista') ? lugar : aviso;
  }
  return (avisoDeAccion.unico = {
    flota: flota,
    lugar: suLugar,
  });
}

/* Tu Mitpet te acompaña si tienes uno y no lo apagaste en Ajustes. */
function teAcompana() {
  return !!(cuentaId && partida && partida.pets && partida.pets.length) && preferencias().comp !== false;
}

/* De noche, o si está muy cansado, tu Mitpet duerme. */
function duerme(mitpet) {
  const hora = new Date().getHours();
  return hora >= 22 || hora < 6 || (mitpet.needs || {}).e < 25;
}

function caraDe(mitpet, lado, atributos) {
  return imagenDe('activa', lado, '', ` data-expr="${duerme(mitpet) ? 'sleep' : expresion(mitpet)}"${atributos || ''}`);
}

/* En la barra de abajo del celular, la pestaña «Criatura» lleva la cara de tu Mitpet. Mientras llega su retrato, o si
   no te acompaña, se ve el icono de siempre. */
export function caraEnLaBarra(icono) {
  if (!teAcompana()) return icono;
  return `<span class="ab-cara">${icono}${caraDe(mitpetActivo(), 30, ' aria-hidden="true"')}</span>`;
}

/* La conexión con el mundo en línea, como primer renglón del menú del celular: quiénes están y si te espera un regalo. */
export function conexionEnElMenu() {
  const nube = window.MitopiaNube;
  const ahora = nube ? nube.estado().estado : 'apagado';
  if (ahora === 'apagado' || ahora === 'sin-cuenta') return '';
  const conectado = ahora === 'conectado';
  const cuantos = Object.keys(nube.gente()).length;
  const regalos = nube.pendientes();
  const dice = conectado ? `${cuantos} en línea` : ahora === 'conectando' ? 'Conectando…' : 'Sin conectar';
  return `<a class="menu-conexion" href="plaza.html?hoja=jugadores${regalos ? '#buzon' : ''}"><i class="nube-punto ${conectado ? 'si' : ahora === 'conectando' ? 'medio' : 'no'}" aria-hidden="true"></i><b>${dice}</b><span>${regalos ? `🎁 ${regalos}${regalos === 1 ? ' regalo te espera' : ' regalos te esperan'}` : 'Mundo en línea'}</span></a>`;
}

/* Tu Mitpet en el rincón y lo que dice al llegar. No sale en una página de juego ni al entrar. */
export function companera() {
  const TARDA_EN_HABLAR = 900;
  const GANAS_DE_HABLAR = 0.75;
  if (!teAcompana() || PAGINA === 'juego' || PAGINA === 'entrar' || busca('#comp')) return;
  const mitpet = mitpetActivo();
  const estaDormida = duerme(mitpet);
  const necesita = mitpet.needs || {};
  const enlace = document.createElement('a');
  enlace.id = 'comp';
  enlace.href = 'criatura.html';
  enlace.className = estaDormida ? 'duerme' : '';
  enlace.setAttribute('aria-label', `Tu Mitpet ${mitpet.name} te acompaña. Ir a su página.`);
  enlace.innerHTML = `${caraDe(mitpet, 64)}<i></i>`;
  rincon().base().appendChild(enlace);
  if (consulta.get('dlg') === 'ok') enlace.classList.add('brinca');
  setTimeout(() => {
    rincon().cuandoSeDesocupe(() => {
      if (estaDormida && !(necesita.h < 30)) rincon().dice('z z z', true);
      else if (Math.random() < GANAS_DE_HABLAR || expresion(mitpet) !== 'happy') rincon().dice(loQuePiensa(mitpet));
    });
  }, TARDA_EN_HABLAR);
}

/* Hay una versión nueva: se queda en el rincón hasta que la actualices o la cierres. */
export function versionNueva() {
  if (busca('#nueva-version')) return;
  const tarjeta = document.createElement('div');
  tarjeta.id = 'nueva-version';
  tarjeta.className = 'ra-tarjeta ra-nota';
  tarjeta.setAttribute('role', 'status');
  tarjeta.innerHTML =
    '<p>Hay una versión nueva de Mitopía.</p><button type="button" class="chico verde-b">Actualizar</button><button type="button" class="ra-cierra" aria-label="Ahora no">×</button>';
  busca('.verde-b', tarjeta).addEventListener('click', () => {
    location.reload();
  });
  busca('.ra-cierra', tarjeta).addEventListener('click', () => {
    rincon().quita(tarjeta);
  });
  rincon().mensaje(tarjeta);
}
