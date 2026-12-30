/* Paisaje sonoro: la música de cada tierra y el ambiente de cada lugar.

   Cada tierra tiene su tema. En su mapa suena la base; dentro de un edificio entra la melodía; en un juego entra el
   ritmo, y eso lo toca el juego mismo con la misma partitura. El tema sigue el reloj del mundo: al cambiar de
   página retoma donde iba. En la Orquesta puede sonar uno de los discos ganados (discos) o la banda del jugador
   (herramientas/tesoros: orquesta.js), que calla a la música mientras toca.

   Y cada lugar tiene su ambiente: el horno y la campanita en la panadería, monedas en el banco, burbujas en Coralina.
   Una página que no es un lugar (Ajustes, la mochila) no tiene ambiente.

   Las dos cosas vienen apagadas. Se encienden con los botones «Música» y «Ambiente» que van al final de las migas de cada
   página (o en Ajustes) y con ese mismo botón se callan.

   Cómo suenan vive en paisaje-sonoro.js (fuente: herramientas/paisaje-sonoro/src), que solo se pide si algo está
   encendido. Aquí va lo que decide el portal: qué le toca a cada página, las preferencias y los botones. */
import { preferencias } from '../cuenta/preferencias.js';
import { almacen } from '../nucleo/almacen.js';
import { busca } from '../nucleo/dom.js';
import { consulta, CUAL, PAGINA, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { sonido } from './efectos.js';

/* El ambiente de cada mapa, por su tierra. */
export const AMBIENTE_DEL_MAPA = {
  central: 'mar',
  isla: 'bosque',
  aurora: 'nevada',
  caldera: 'maquinas',
  coralina: 'submarino',
  cempasuchil: 'ofrenda',
  draco: 'cumbre',
  dulce: 'golosinas',
  heroes: 'plaza',
  oasis: 'desierto',
};

/* El ambiente de cada edificio, por el tipo de su página. Los platillos gigantes comparten tipo: van con su nombre. */
export const AMBIENTE_DE_LA_PAGINA = {
  bosque: 'arbol donaciones jardin mirador',
  agua: 'diarias fuente regalo',
  horno: 'pastel platillo:pan',
  cocina: 'cocina platillo:omelette platillo:sopa',
  golosinas: 'platillo:gelatina',
  fonda: 'comedor',
  mercado: 'ambulante bazar mercado puesto tienda tiendas trueques',
  monedas: 'banco caja-fuerte',
  costura: 'boutique',
  pintura: 'colorear pinceles',
  biblioteca: 'biblioteca bitacora cuaderno farmacia jugadores noticias',
  museo: 'album especies estampas galeria records',
  estrellas: 'cielo',
  feria: 'juegos pinata rueda',
  plaza: 'plaza',
  refugio: 'adoptar',
  hogar: 'adviento criaturas',
};

/* Los lugares de las tierras que no suenan como su página: el salón de juegos de las Grutas de hielo es una cueva. */
export const AMBIENTE_DEL_LUGAR = {
  agua: 'isla-orilla-del-rio isla-rio oasis-puente-de-las-palmeras',
  cocina: 'caldera-fonda-del-fogon cempasuchil-botica-de-pociones',
  costura: 'aurora-ropa-de-invierno caldera-sastreria-de-tuercas',
  cueva: 'aurora-grutas-de-hielo caldera-grutas-de-cuarzo',
  cumbre: 'draco-barrio-de-las-gargolas draco-puerto-de-dirigibles isla-globo',
  golosinas: 'dulce-casa-barquillo dulce-torre-dona',
  hogar: 'isla-casitas-de-los-vecinos',
  forja: 'caldera-taller-del-hojalatero draco-forja-de-cristales',
  maquinas: 'caldera-casa-del-consejo caldera-estacion-de-vapor dulce-fabrica-de-caramelos',
  mar: 'heroes-faro-del-puerto heroes-puerto-viejo',
  ofrenda: 'cempasuchil-panteon-de-las-ofrendas',
  pintura: 'coralina-taller-submarino',
  plaza: 'cempasuchil-mariachi-del-mas-alla',
  submarino: 'coralina-baul-de-las-mareas coralina-casitas-de-concha',
  taller: 'aurora-taller-de-juguetes aurora-taller-de-regalos caldera-faroles-de-chispa',
};

/* Qué suena en una página, sin página: se prueba suelto.
   pagina: el tipo de página. muestra: lo que esa página muestra. deLaPagina: la tierra de un mapa («central» en el mapa
   del mundo). lugar: la clave «?en=<tierra>-<lugar>» de un interior. tierras: las que tienen tema. recordada: la última
   por la que pasó el jugador.
   Devuelve { tierra, sitio, ambiente }, con el ambiente vacío si la página no es un lugar, o null si el sonido de esa
   página lo lleva el juego. */
export function paisajeDe(pagina, muestra, deLaPagina, lugar, tierras, recordada) {
  const LO_LLEVA_EL_JUEGO = {
    juego: 1,
    aventura: 1,
  };
  const DE_CASA = 'isla';
  const clave = String(lugar || '');
  const delLugar = clave.split('-')[0];
  const conocida = tierra => tierras.indexOf(tierra) >= 0;
  const busca = (tabla, que) =>
    Object.keys(tabla).filter(ambiente => tabla[ambiente].split(' ').indexOf(que) >= 0)[0] || '';
  const deLaTabla = () =>
    busca(AMBIENTE_DEL_LUGAR, clave) ||
    busca(AMBIENTE_DE_LA_PAGINA, pagina) ||
    busca(AMBIENTE_DE_LA_PAGINA, `${pagina}:${muestra}`);
  if (LO_LLEVA_EL_JUEGO[pagina]) return null;
  if (conocida(delLugar))
    return {
      tierra: delLugar,
      sitio: 'lugar',
      ambiente: deLaTabla(),
    };
  if (conocida(deLaPagina))
    return {
      tierra: deLaPagina,
      sitio: 'mapa',
      ambiente: AMBIENTE_DEL_MAPA[deLaPagina],
    };
  return {
    tierra: conocida(recordada) ? recordada : DE_CASA,
    sitio: 'lugar',
    ambiente: deLaTabla(),
  };
}

export function paisaje() {
  const GUION = 'paisaje-sonoro.js';
  const PREFERENCIAS = 'mitopia_pref';
  const RECORDADA = 'mitopia_tierra_sonora';
  const MUNDO = 'central'; // el tema del mapa del mundo, que no es de ninguna tierra
  const GESTOS = ['pointerdown', 'keydown']; // los navegadores solo dejan sonar después de uno
  let que = null;
  let disco = null;
  let banda = null; /* lo que se le pide a la orquesta mientras toca: [tierra, y el timbre de cada silla] */
  let pedido = null;
  let alCambiar = null;

  /* Las dos cosas que suenan. La clave es el nombre de su preferencia y de su parte en paisaje-sonoro.js. */
  const musica = {
    clave: 'musica',
    nombre: '♪ Música',
    apagada: '♪ Música (apagada)',
    boton: null,
    pide: function () {
      return disco ? [disco.tierra, 'disco'] : [que.tierra, que.sitio];
    },
    ayuda: function (si) {
      const cual = disco
        ? `el disco «${disco.titulo}»`
        : `la música de esta tierra: ${TIERRAS[que.tierra] || 'Mapa del mundo'}`;
      return si ? `Suena ${cual}. Toca para callar.` : `Toca para oír ${cual}.`;
    },
  };
  const ambiente = {
    clave: 'ambiente',
    nombre: '≈ Ambiente',
    apagada: '≈ Ambiente (apagado)',
    boton: null,
    pide: function () {
      return [que.ambiente, que.tierra, que.sitio];
    },
    ayuda: function (si) {
      return si ? 'Suena este lugar. Toca para callar.' : 'Toca para oír cómo suena este lugar.';
    },
  };
  const sonidos = [ambiente, musica];
  function encendido(sonido) {
    return preferencias()[sonido.clave] === true;
  }

  /* La tierra del mapa que se está viendo; en una página que no es un mapa, ninguna. */
  function delMapa() {
    return PAGINA === 'mapa' ? MUNDO : TIERRA;
  }
  function conTema() {
    return Object.keys(TIERRAS).concat(MUNDO);
  }
  function recordada() {
    try {
      return sessionStorage.getItem(RECORDADA) || '';
    } catch (error) {
      return '';
    }
  }
  function recuerda(tierra) {
    try {
      sessionStorage.setItem(RECORDADA, tierra);
    } catch (error) {
      /* sin guardado, las páginas sin tierra suenan al Centro de Mitopía */
    }
  }

  /* Pide el guion de los sonidos, una sola vez. */
  function pide() {
    if (!pedido) {
      pedido = new Promise((listo, falla) => {
        const guion = document.createElement('script');
        guion.src = GUION;
        guion.onload = listo;
        guion.onerror = falla;
        document.head.appendChild(guion);
      });
    }
    return pedido;
  }

  /* Donde el botón no se ve (una página que esconde sus migas) tampoco suena: nada suena sin su botón para callarlo. */
  function puedeSonar(sonido) {
    if (banda && sonido === musica) return false;
    return encendido(sonido) && !document.hidden && !!sonido.boton && sonido.boton.getClientRects().length > 0;
  }
  function suena() {
    const contexto = (sonidos.some(puedeSonar) || banda) && sonido.ctx();
    if (!contexto) return Promise.resolve(false);
    if (contexto.state === 'suspended') contexto.resume();
    return pide().then(
      () => {
        const orquesta = window.MitopiaPaisaje.orquesta;
        if (banda && !document.hidden) orquesta.toca.apply(orquesta, [contexto].concat(banda));
        sonidos.filter(puedeSonar).forEach(sonido => {
          const aparato = window.MitopiaPaisaje[sonido.clave];
          aparato.toca.apply(aparato, [contexto].concat(sonido.pide()));
        });
        return true;
      },
      () => false /* sin el guion (sin conexión, por ejemplo) la página se queda en silencio */,
    );
  }
  function calla(sonido) {
    if (window.MitopiaPaisaje) window.MitopiaPaisaje[sonido.clave].calla();
  }
  function callaLaOrquesta() {
    if (window.MitopiaPaisaje) window.MitopiaPaisaje.orquesta.calla();
  }
  function pinta(sonido) {
    const si = encendido(sonido);
    if (!sonido.boton) return;
    sonido.boton.classList.toggle('on', si);
    sonido.boton.setAttribute('aria-pressed', si ? 'true' : 'false');
    sonido.boton.textContent = si ? sonido.nombre : sonido.apagada;
    sonido.boton.title = sonido.ayuda(si);
  }
  function pon(sonido, si) {
    const lasPreferencias = preferencias();
    lasPreferencias[sonido.clave] = si;
    almacen.set(PREFERENCIAS, lasPreferencias);
    pinta(sonido);
    if (si) suena();
    else calla(sonido);
    if (alCambiar) alCambiar();
  }
  function ponBoton(sonido, fila) {
    sonido.boton = document.createElement('button');
    sonido.boton.type = 'button';
    sonido.boton.addEventListener('click', () => {
      pon(sonido, !encendido(sonido));
    });
    fila.appendChild(sonido.boton);
    pinta(sonido);
  }

  /* Los botones van al final del caminito de migas, que está en todas las páginas menos la portada: ahí van arriba. */
  function ponLosBotones() {
    const migas = busca('.migas');
    const contenido = busca('#contenido');
    const fila = document.createElement('div');
    fila.className = 'sonidos';
    if (que.ambiente) ponBoton(ambiente, fila);
    ponBoton(musica, fila);
    if (migas) migas.appendChild(fila);
    else if (contenido) contenido.insertBefore(fila, contenido.firstChild);
  }
  return {
    /* Al cargar una página, ya pintada por el portal (lo llama el arranque que pone la herramienta). */
    empieza: function () {
      if (busca('.sonidos') || !(window.AudioContext || window.webkitAudioContext)) return;
      que = paisajeDe(
        PAGINA,
        CUAL,
        delMapa(),
        document.documentElement.getAttribute('data-lugar') || consulta.get('en'),
        conTema(),
        recordada(),
      );
      if (!que) return;
      recuerda(que.tierra);
      ponLosBotones();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          sonidos.forEach(calla);
          callaLaOrquesta();
        } else suena();
      });
      if (!sonidos.some(encendido)) return;
      GESTOS.forEach(gesto => {
        document.addEventListener(gesto, suena, {
          once: true,
          passive: true,
        });
      });
      suena();
    },
    /* Para el estante de discos: pone uno ({ tierra, titulo }) en lugar del tema de la página, o lo quita con null. */
    ponDisco: function (cual) {
      disco = cual;
      pinta(musica);
      suena();
    },
    /* Para la Orquesta: la banda del jugador toca el tema de una tierra ({ tierra, timbres: uno por silla o '' }) en lugar
       de la música de la página; con null calla y la música vuelve, si estaba encendida. Devuelve una promesa que dice
       si empezó a sonar. */
    tocaLaBanda: function (cual) {
      banda = cual ? [cual.tierra].concat(cual.timbres) : null;
      if (banda) calla(musica);
      else callaLaOrquesta();
      return suena();
    },
    /* Enciende la música, como si se tocara su botón. */
    enciendeLaMusica: function () {
      pon(musica, true);
    },
    musicaEncendida: function () {
      return encendido(musica);
    },
    /* Avisa cuando se enciende o se apaga algo con un botón. */
    cuandoCambie: function (hace) {
      alCambiar = hace;
    },
  };
}
