/* Los menús del celular: la tira «Ir a», el cajón y la barra de abajo. */
import { cuentaId } from '../cuenta/sesion.js';
import { caraEnLaBarra, conexionEnElMenu } from '../nucleo/avisos.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { cuerpo, PAGINA } from '../nucleo/pagina.js';

export function ponBarraDeAbajo() {
  barraDeAbajo();
}

export function ponLasMigas() {
  const titulo = busca('.titulo-pag h1');
  const volver = busca('.titulo-pag .volver');
  if (!!titulo && !busca('.migas') && PAGINA !== 'portada') {
    const atributo = volver ? volver.getAttribute('href') : 'index.html';
    const html =
      {
        'index.html': 'Inicio',
        'mapa.html': 'Mapa',
        'isla.html': 'Centro de Mitopía',
        'boutique.html': 'Tienda de Magia',
        'juegos.html': 'Juegos',
        'regiones.html': 'Tierras',
        'comedor.html': 'Comedor',
      }[atributo] || '';
    busca('.titulo-pag').insertAdjacentHTML(
      'beforebegin',
      `<nav class="migas" aria-label="Dónde estás"><a href="index.html">Inicio</a>${html && atributo !== 'index.html' ? `<i></i><a href="${atributo}">${html}</a>` : ''}<i></i><span aria-current="page">${escapa(titulo.textContent)}</span></nav>`,
    );
  }
}

/* Menús desplegables del listón (Ayuda, Eventos, Lugares, Criaturas, Juegos, Tiendas, Comunidad, Mi cuenta).
   Un toque o un clic en el botón abre su panel y lo deja abierto; el siguiente toque elige una opción. Se cierra
   con el mismo botón, con la tecla Escape, al tocar fuera o al llevar el foco a otra parte. Al tocar, el panel
   nunca se abre por «pasar encima»: así no aparece bajo el dedo ni se elige una opción sin querer.
   La hoja de estilo decide cómo se ve (menus.css); aquí solo se decide cuál está abierto. */
export function menus(tira) {
  if (!tira) return;
  const ABIERTO = 'abierto'; /* clase del menú abierto */
  const HAY_MENU_ABIERTO = 'menu-abierto'; /* clase de <html> mientras hay uno abierto */
  const MARGEN_AL_SUBIR = 8; /* px que quedan sobre el listón al acercar el panel */
  const raiz = document.documentElement;
  const botones = [].slice.call(tira.querySelectorAll(':scope > div > button'));

  /* Telón: en pantallas táctiles cubre la página mientras hay un panel abierto, para que tocar fuera solo lo cierre. */
  const telon = document.createElement('div');
  telon.className = 'telon-menus';
  tira.insertAdjacentElement('afterend', telon);
  function menuAbierto() {
    return tira.querySelector(`:scope > div.${ABIERTO}`);
  }
  function cierra(devuelveElFoco) {
    const menu = menuAbierto();
    if (!menu) return;
    const boton = menu.querySelector('button');
    menu.classList.remove(ABIERTO);
    boton.setAttribute('aria-expanded', 'false');
    raiz.classList.remove(HAY_MENU_ABIERTO);
    if (devuelveElFoco)
      boton.focus({
        preventScroll: true,
      });
  }

  /* En el celular el panel cuelga del listón: si el listón quedó en la mitad baja de la pantalla, la página sube. */
  function acercaElPanel() {
    const telonVisible = getComputedStyle(telon).display !== 'none';
    const caja = tira.getBoundingClientRect();
    if (!telonVisible || caja.bottom <= innerHeight / 2) return;
    scrollBy({
      top: caja.top - MARGEN_AL_SUBIR,
      behavior: raiz.classList.contains('quieto') ? 'auto' : 'smooth',
    });
  }
  function abre(boton) {
    cierra(false);
    boton.parentNode.classList.add(ABIERTO);
    boton.setAttribute('aria-expanded', 'true');
    raiz.classList.add(HAY_MENU_ABIERTO);
    acercaElPanel();
  }
  botones.forEach(boton => {
    boton.setAttribute('aria-haspopup', 'true');
    boton.setAttribute('aria-expanded', 'false');
    boton.addEventListener('click', () => {
      if (boton.parentNode.classList.contains(ABIERTO)) cierra(false);
      else abre(boton);
    });
  });
  telon.addEventListener('click', () => {
    cierra(false);
  });
  document.addEventListener('pointerdown', evento => {
    if (evento.target !== telon && !tira.contains(evento.target)) cierra(false);
  });
  document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape') cierra(true);
  });
  tira.addEventListener('focusout', evento => {
    if (evento.relatedTarget && !tira.contains(evento.relatedTarget)) cierra(false);
  });
  /* al volver con «atrás», la página guardada no debe traer un menú abierto */
  addEventListener('pageshow', evento => {
    if (evento.persisted) cierra(false);
  });
}

/* La barra «Ir a» se desliza de lado en pantallas angostas: si la página actual queda fuera de la vista,
   la tira se recorre para dejarla al centro. */
export function centraIrA(tira) {
  const MARGEN_DEL_DESVANECIDO = 28; /* px del borde derecho donde la tira se desvanece */
  const actual = tira && tira.querySelector('[aria-current="page"]');
  if (!actual || actual.offsetLeft + actual.offsetWidth <= tira.clientWidth - MARGEN_DEL_DESVANECIDO) return;
  tira.scrollLeft = actual.offsetLeft - (tira.clientWidth - actual.offsetWidth) / 2;
}

/* Cabecera que se recoge: en el celular los ocho menús del listón, el buscador y la cuenta pasan al botón «Menú» de
   la barra de abajo; la hoja de estilo ya no los dibuja arriba (cabecera.css). Con eso lo primero que se ve es la
   página: el Mitpet, el mapa o la tienda.

   La barra de abajo sale también de visita (con «Juegos» y «Entrar» en vez de la criatura y la mochila) y deja
   encendida la pestaña de donde estás. No hay barra en una página de juego, donde el juego ocupa la pantalla, ni
   al entrar o crear la cuenta, donde taparía el formulario al abrirse el teclado.

   El menú completo es una hoja que cubre la página: buscador, tu cuenta y las ocho secciones del listón, plegadas
   y de una en una. Sus enlaces se copian del listón (marco.*.js), que sigue siendo la única lista de páginas. */

/* Las pestañas de la barra de abajo, en orden: a dónde lleva, su icono, su nombre y los tipos de página donde queda
   encendida. La última abre el menú completo. */
function pestanasDeAbajo(hayCuenta) {
  const inicio = {
    va: 'index.html',
    icono: 'isla',
    nombre: 'Inicio',
    paginas: ['portada'],
  };
  const mapa = {
    va: 'mapa.html',
    icono: 'mapa',
    nombre: 'Mapa',
    paginas: ['mapa', 'isla', 'ciudad'],
  };
  const menu = {
    va: '#menu',
    icono: 'engrane',
    nombre: 'Menú',
    paginas: [],
  };
  if (hayCuenta) {
    return [
      inicio,
      {
        va: 'criatura.html',
        icono: 'huella',
        nombre: 'Mitpet',
        paginas: ['criatura', 'criaturas'],
      },
      {
        va: 'mochila.html',
        icono: 'mochila',
        nombre: 'Mochila',
        paginas: ['mochila'],
      },
      mapa,
      menu,
    ];
  }
  return [
    inicio,
    mapa,
    {
      va: 'juegos.html',
      icono: 'control',
      nombre: 'Juegos',
      paginas: ['juegos', 'aventura'],
    },
    {
      va: 'entrar.html',
      icono: 'feliz',
      nombre: 'Entrar',
      paginas: [],
    },
    menu,
  ];
}

/* El menú completo. `tira` es el listón de la página (de ahí salen las secciones); `boton`, quien lo abre y lo cierra. */
function menuCompleto(tira, boton, hayCuenta) {
  const HOJA = 'menu-total'; /* id de la hoja */
  const ABIERTO = 'menu-completo'; /* clase de <html> mientras está abierta: la página de atrás no se desliza */
  const ICONOS = {
    Ayuda: 'ayuda',
    Eventos: 'calendario',
    Lugares: 'mapa',
    Mitpets: 'huella',
    Juegos: 'control',
    Tiendas: 'tienda',
    Comunidad: 'personas',
    'Mi cuenta': 'engrane',
  };
  const ICONO_SI_NO_HAY = 'estrella';
  const raiz = document.documentElement;
  function hoja() {
    return document.getElementById(HOJA);
  }
  function secciones() {
    const nombres = todos(':scope > div > button', tira);
    const paneles = todos(':scope > div > .mega', tira);
    return paneles
      .map((panel, indice) => {
        const nombre = nombres[indice] ? nombres[indice].textContent.trim() : '';
        return `<details class="menu-seccion" name="menu-seccion"><summary>${signo(ICONOS[nombre] || ICONO_SI_NO_HAY, 'g')}${escapa(nombre)}</summary><div class="panel">${panel.innerHTML}</div></details>`;
      })
      .join('');
  }
  function cuenta() {
    return hayCuenta
      ? `<a class="btn azul" href="ajustes.html">${signo('engrane')}Mi cuenta</a><a class="btn gris" href="ajustes.html?accion=salir">${signo('salir')}Salir</a>`
      : '<a class="btn azul" href="entrar.html">Entrar</a><a class="btn verde-b" href="entrar.html#form-crear">Crear cuenta</a>';
  }
  function cierra(devuelveElFoco) {
    const abierta = hoja();
    if (!abierta) return;
    abierta.remove();
    raiz.classList.remove(ABIERTO);
    boton.setAttribute('aria-expanded', 'false');
    if (devuelveElFoco)
      boton.focus({
        preventScroll: true,
      });
  }

  /* Al abrir una sección se pliega la que estaba abierta: si iba arriba, todo sube y su nombre quedaría detrás de la
     cabecera de la hoja. Se corrige antes de que se dibuje; cuando el nombre ya se ve, no se mueve nada. */
  function dejaElNombreALaVista(nombre) {
    requestAnimationFrame(() => {
      nombre.scrollIntoView({
        block: 'nearest',
      });
    });
  }
  function abre() {
    const nueva = document.createElement('div');
    nueva.id = HOJA;
    nueva.setAttribute('role', 'dialog');
    nueva.setAttribute('aria-modal', 'true');
    nueva.setAttribute('aria-label', 'Menú de Mitopía');
    nueva.innerHTML = `<div class="menu-cab"><h2>Menú</h2><button type="button" class="chico gris" id="cierra-menu">Cerrar</button></div><form class="menu-busca" action="buscar.html" method="get" role="search"><input type="search" name="q" placeholder="Buscar en Mitopía…" aria-label="Buscar en Mitopía"><button class="azul" aria-label="Buscar">${signo('lupa')}</button></form><p class="menu-cuenta">${cuenta()}</p>${conexionEnElMenu()}${secciones()}`;
    cuerpo.appendChild(nueva);
    raiz.classList.add(ABIERTO);
    boton.setAttribute('aria-expanded', 'true');
    busca('#cierra-menu', nueva).addEventListener('click', () => {
      cierra(true);
    });
    busca('#cierra-menu', nueva).focus({
      preventScroll: true,
    });
    todos('.menu-seccion > summary', nueva).forEach(nombre => {
      nombre.addEventListener('click', () => {
        dejaElNombreALaVista(nombre);
      });
    });
  }
  boton.setAttribute('aria-haspopup', 'dialog');
  boton.setAttribute('aria-expanded', 'false');
  boton.addEventListener('click', evento => {
    evento.preventDefault();
    if (hoja()) cierra(false);
    else abre();
  });
  document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape') cierra(true);
  });
  /* al volver con «atrás», la página guardada no debe traer la hoja abierta */
  addEventListener('pageshow', evento => {
    if (evento.persisted) cierra(false);
  });
  /* al ensanchar la pantalla (girar la tableta) el listón vuelve a estar arriba y la hoja sobra */
  addEventListener('resize', () => {
    if (hoja() && getComputedStyle(hoja()).display === 'none') cierra(false);
  });
}

/* Dónde no va la barra de abajo: en una página de juego (por su dirección), donde el juego ocupa la pantalla, y al
   entrar o crear la cuenta (por su tipo), donde taparía el formulario al abrirse el teclado. */
export function barraDeAbajoNoVa() {
  return {
    direccion: 'juego-',
    tipo: 'entrar',
  };
}

/* Pone la barra de abajo en la página. La hoja de estilo solo la muestra en pantallas angostas. Si pref.js ya la
   adelantó con lo de la página anterior (bloque «instante»), se aprovecha esa misma y se vuelve a llenar. */
function barraDeAbajo() {
  const BARRA = 'abajo';
  const ADELANTADA = 'data-adelantada'; /* la marca que le pone pref.js */
  const noVa = barraDeAbajoNoVa();
  let barra = document.getElementById(BARRA);
  if (barra && !barra.hasAttribute(ADELANTADA)) return;
  if (location.pathname.indexOf(noVa.direccion) >= 0 || PAGINA === noVa.tipo) {
    if (barra) barra.remove();
    return;
  }
  const hayCuenta = !!cuentaId;
  barra = barra || document.createElement('nav');
  barra.id = BARRA;
  barra.removeAttribute(ADELANTADA);
  barra.setAttribute('aria-label', 'Accesos rápidos');
  barra.innerHTML = pestanasDeAbajo(hayCuenta)
    .map(pestana => {
      const esMenu = pestana.va === '#menu';
      return `<a href="${pestana.va}"${esMenu ? ' id="abre-menu" role="button"' : ` data-paginas="${pestana.paginas.join(' ')}"`}>${pestana.va === 'criatura.html' ? caraEnLaBarra(signo(pestana.icono, 'g')) : signo(pestana.icono, 'g')}<span>${pestana.nombre}</span></a>`;
    })
    .join('');
  cuerpo.appendChild(barra);

  /* Deja encendida una sola pestaña: la que diga `esLaEncendida`. */
  function enciende(esLaEncendida) {
    todos('a[data-paginas]', barra).forEach(pestana => {
      if (esLaEncendida(pestana)) pestana.setAttribute('aria-current', 'page');
      else pestana.removeAttribute('aria-current');
    });
  }
  function esLaDeAqui(pestana) {
    return pestana.getAttribute('data-paginas').split(' ').indexOf(PAGINA) >= 0;
  }
  enciende(esLaDeAqui);
  /* la pestaña que tocas se enciende de una vez, sin esperar a la página siguiente */
  barra.addEventListener('click', evento => {
    const tocada = evento.target.closest('a[data-paginas]');
    if (tocada) enciende(pestana => pestana === tocada);
  });
  /* al volver con «atrás», la página guardada vuelve a encender la suya */
  addEventListener('pageshow', evento => {
    if (evento.persisted) enciende(esLaDeAqui);
  });
  const tira = document.getElementById('tira');
  if (tira) menuCompleto(tira, busca('#abre-menu', barra), hayCuenta);
}
