/* «Hoy en Mitopía», lo primero de la portada: lo que tu partida tiene para ti en este momento. */
import { senalDeLaCopa } from '../copa/en-el-mundo.js';
import { preferencias } from '../cuenta/preferencias.js';
import { cuantoFaltaHoy, loMirado } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { expresion, imagenDe, pintaLosRetratos, quejas } from '../mitpet/retrato.js';
import { fiestasDeLaFecha } from '../mundo/fiestas.js';
import { almacen } from '../nucleo/almacen.js';
import { enUnRato } from '../nucleo/arranque.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { CUAL, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { loQueTarda } from '../paginas/jardin-piezas.js';
import { misionesDeHoy } from '../paginas/misiones.js';
import { guardaLaPartida, mitpetActivo, partida } from '../partida/partida.js';
import { yaSeEnfrioElCaldero } from '../pociones/en-el-mundo.js';

/* Portada «Hoy en Mitopía» (mejora 3): al entrar con tu cuenta, lo primero es tu Mitpet en grande y tres cosas
   para hoy: lo que volvió (expedición, cosecha, ventas de tu tienda), lo que te espera (misión, diarias, fiesta) y
   dónde te quedaste (tu Aventura). El Heraldo queda un escalón abajo.

   La página trae el hueco vacío (<section id="hoy" hidden>): se llena al cargar, antes de que la página se muestre,
   así que nada brinca. De visita el hueco sigue escondido y la portada es la de siempre. */

const TARJETAS_DE_HOY = {
  UN_MINUTO: 6e4,
  UNA_HORA: 36e5,
  UN_DIA: 864e5,
  NIVELES_POR_AVENTURA: 10,
  ESTRELLAS_POR_NIVEL: 3,
  PRIMERA_AVENTURA: 'isla',
};

/* «12,000»: un número con comas, igual en cualquier navegador. */
function hoyMiles(numero) {
  return String(Math.round(+numero || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/* «35 min», «2 h 10 min», «1 día y 3 h»: cuánto falta, dicho corto. */
export function hoyFalta(milisegundos) {
  const minutos = Math.max(1, Math.ceil(milisegundos / TARJETAS_DE_HOY.UN_MINUTO));
  const horas = Math.floor(minutos / 60);
  const dias = Math.floor(horas / 24);
  if (dias) return (dias === 1 ? '1 día' : `${dias} días`) + (horas % 24 ? ` y ${horas % 24} h` : '');
  if (horas) return `${horas} h${minutos % 60 ? ` ${minutos % 60} min` : ''}`;
  return `${minutos} min`;
}

/* «de Aldea Aurora», «del Centro de Mitopía». */
export function hoyDe(nombre) {
  return MITOPIA_VOZ.lugar('de', nombre);
}

/* «Trajo 12,000 MP, Bollo de niebla y la estampa 3 de Aldea Aurora.» */
function hoyEnLista(cosas) {
  if (cosas.length < 2) return cosas.join('');
  return `${cosas.slice(0, -1).join(', ')} y ${cosas[cosas.length - 1]}`;
}

/* Las tres tarjetas de hoy, sin página. `partida` es lo que la portada sabe de tu partida:
     viajes       [{ quien, tierra, vuelve }]            expediciones en camino (`vuelve`, en milisegundos)
     regresos     [{ quien, tierra, cuando, trajo }]     las que ya volvieron, la más nueva primero
     macetas      [cuándo madura | null, …]              las macetas del jardín
     caja         Mitopuntos en la caja de tu tienda
     caldero      ¿se acaba de enfriar tu caldero en la Botica?
     misiones     [{ texto, icono, pagina, va, meta, premio, hecha }]
     diarias      cuántas diarias faltan hoy
     fiestas      [nombre de cada fiesta de hoy]
     aventuras    { tierra: [estrellas de cada nivel] }
     ultimaAventura   la tierra de la última Aventura que abriste, o ""
     tierras      { tierra: nombre }
     companera    el nombre de tu Mitpet, o ""
   Devuelve { volvio, espera, sigue }; cada una es { que, icono, rotulo, titulo, detalle, pagina }. */
export function hoyTarjetas(partida, ahora) {
  function tarjeta(que, icono, rotulo, titulo, detalle, pagina) {
    return {
      que: que,
      icono: icono,
      rotulo: rotulo,
      titulo: titulo,
      detalle: detalle,
      pagina: pagina,
    };
  }
  function nombreDe(tierra) {
    return partida.tierras[tierra] || 'Mitopía';
  }
  function elMasProximo(cuandos) {
    return cuandos.reduce((menor, cuando) => Math.min(menor, cuando), Infinity);
  }

  /* Lo que volvió: primero lo que ya está en tus manos, luego lo que viene en camino. */
  function volvio() {
    const regreso = partida.regresos.filter(uno => ahora - uno.cuando < TARJETAS_DE_HOY.UN_DIA)[0];
    const sembradas = partida.macetas.filter(madura => madura !== null);
    const conFruto = sembradas.filter(madura => madura <= ahora).length;
    const viaje = partida.viajes.slice().sort((uno, otro) => uno.vuelve - otro.vuelve)[0];
    if (regreso) {
      return tarjeta(
        'volvio',
        'mapa',
        'Volvió',
        `¡${regreso.quien} volvió ${hoyDe(nombreDe(regreso.tierra))}!`,
        regreso.trajo.length ? `Trajo ${hoyEnLista(regreso.trajo)}.` : 'Mira su bitácora de viaje.',
        'expediciones.html',
      );
    }
    if (conFruto) {
      return tarjeta(
        'volvio',
        'hoja',
        'Cosecha lista',
        conFruto === 1 ? 'Tu jardín dio fruto' : `Tu jardín dio ${conFruto} frutos`,
        'Cada fruto regala dos comidas. ¡A cosechar!',
        'jardin.html',
      );
    }
    if (partida.caja > 0) {
      return tarjeta(
        'volvio',
        'tienda',
        'Ventas',
        'Tu tienda vendió',
        `${hoyMiles(partida.caja)} Mitopuntos te esperan en la caja.`,
        'tienda.html?hoja=caja',
      );
    }
    if (partida.caldero) {
      return tarjeta(
        'volvio',
        'gota',
        'En la Botica',
        'Tu caldero ya se enfrió',
        'Doña Ruda lo dejó limpio para tu siguiente poción.',
        'pociones.html',
      );
    }
    if (viaje) {
      return tarjeta(
        'volvio',
        'mapa',
        'En camino',
        `${viaje.quien} anda de expedición`,
        `Vuelve ${hoyDe(nombreDe(viaje.tierra))} en ${hoyFalta(viaje.vuelve - ahora)}.`,
        'expediciones.html',
      );
    }
    if (sembradas.length) {
      return tarjeta(
        'volvio',
        'hoja',
        'En camino',
        'Tu jardín está creciendo',
        `El primer fruto madura en ${hoyFalta(elMasProximo(sembradas) - ahora)}.`,
        'jardin.html',
      );
    }
    return tarjeta(
      'volvio',
      'mapa',
      'En camino',
      'Nada en camino todavía',
      partida.companera
        ? `Manda a ${partida.companera} de expedición: vuelve con regalos.`
        : 'Siembra una semilla en el jardín: en dos días da fruto.',
      partida.companera ? 'expediciones.html' : 'jardin.html',
    );
  }

  /* Lo que te espera: la misión que sigue; sin misiones, las diarias; y si ya no queda nada, la fiesta o el descanso. */
  function espera() {
    const mision = partida.misiones.filter(una => !una.hecha)[0];
    if (mision) {
      return tarjeta(
        'espera',
        mision.icono,
        'Misión de hoy',
        mision.texto,
        `Vas ${mision.va} de ${mision.meta} · premio ${hoyMiles(mision.premio)} MP`,
        mision.pagina,
      );
    }
    if (partida.diarias > 0) {
      return tarjeta(
        'espera',
        'calendario',
        'Para hoy',
        partida.diarias === 1 ? 'Te queda 1 diaria' : `Te quedan ${partida.diarias} diarias`,
        'Regalo, ruedas y platillos: pasa antes de que acabe el día.',
        'diarias.html',
      );
    }
    if (partida.fiestas.length) {
      return tarjeta(
        'espera',
        'regalo',
        'Fiesta de hoy',
        partida.fiestas[0],
        'Mitopía está de fiesta: mira qué hay.',
        'noticias.html#fiestas',
      );
    }
    return tarjeta(
      'espera',
      'estrella',
      'Para mañana',
      '¡Día completo!',
      'Cumpliste tus misiones y tus diarias. Mañana hay nuevas.',
      'diarias.html?hoja=misiones',
    );
  }

  /* Dónde te quedaste: la Aventura que traes a medias; la última que abriste va primero. */
  function sigue() {
    const todas = TARJETAS_DE_HOY.NIVELES_POR_AVENTURA * TARJETAS_DE_HOY.ESTRELLAS_POR_NIVEL;
    function estrellas(tierra) {
      return (partida.aventuras[tierra] || []).reduce((suma, deUnNivel) => suma + (+deUnNivel || 0), 0);
    }
    function aMedias(tierra) {
      return estrellas(tierra) > 0 && estrellas(tierra) < todas;
    }
    const empezadas = Object.keys(partida.aventuras).filter(tierra => partida.tierras[tierra] && estrellas(tierra) > 0);
    const pendientes = empezadas.filter(aMedias).sort((una, otra) => estrellas(otra) - estrellas(una));
    const tierra =
      aMedias(partida.ultimaAventura) && partida.tierras[partida.ultimaAventura]
        ? partida.ultimaAventura
        : pendientes[0];
    if (tierra) {
      const niveles = partida.aventuras[tierra];
      let sinJugar = -1;
      let cuenta;
      for (cuenta = 0; cuenta < TARJETAS_DE_HOY.NIVELES_POR_AVENTURA && sinJugar < 0; cuenta++)
        if (!(+niveles[cuenta] > 0)) sinJugar = cuenta;
      return tarjeta(
        'sigue',
        'estrella',
        'Tu Aventura',
        `Aventura ${hoyDe(nombreDe(tierra))}`,
        `${sinJugar < 0 ? `Te faltan ${todas - estrellas(tierra)} estrellas para completarla` : `Sigue el nivel ${sinJugar + 1}`} · llevas ${estrellas(tierra)} de ${todas} ★`,
        `aventura.html?hoja=${tierra}`,
      );
    }
    if (empezadas.length && empezadas.length === Object.keys(partida.tierras).length) {
      return tarjeta(
        'sigue',
        'trofeo',
        'Tu Aventura',
        '¡Completaste todas las Aventuras!',
        'Ve por un récord nuevo en el Salón de juegos.',
        'juegos.html',
      );
    }
    const nueva = Object.keys(partida.tierras).filter(otra => !estrellas(otra));
    const primera = nueva.indexOf(TARJETAS_DE_HOY.PRIMERA_AVENTURA) >= 0 ? TARJETAS_DE_HOY.PRIMERA_AVENTURA : nueva[0];
    return tarjeta(
      'sigue',
      'estrella',
      'Tu Aventura',
      empezadas.length
        ? `Te espera la Aventura ${hoyDe(nombreDe(primera))}`
        : 'Tu Aventura empieza en el Centro de Mitopía',
      `${TARJETAS_DE_HOY.NIVELES_POR_AVENTURA} niveles y un duelo con su guardián.`,
      `aventura.html?hoja=${primera}`,
    );
  }
  return {
    volvio: volvio(),
    espera: espera(),
    sigue: sigue(),
  };
}

/* Cómo saluda tu Mitpet según su ánimo: { titulo, dice, boton, pagina }. `falta` es lo que le hace falta, en palabras. */
export function hoySaludo(nombre, animo, falta, deViaje) {
  if (deViaje) {
    return {
      titulo: `${nombre} anda de expedición`,
      dice: `Vuelve ${deViaje}. Mientras, mira lo que hay para hoy.`,
      boton: 'Ver su viaje',
      pagina: 'expediciones.html',
    };
  }
  if (animo === 'eat')
    return {
      titulo: `${nombre} tiene hambre`,
      dice: 'Dale algo rico de tu mochila y se pone feliz.',
      boton: 'Darle de comer',
      pagina: 'mochila.html',
    };
  if (animo === 'sleep')
    return {
      titulo: `${nombre} tiene sueño`,
      dice: 'Un descanso en su perfil y vuelve con energía.',
      boton: 'Ir a cuidar',
      pagina: 'criatura.html',
    };
  if (animo === 'sad')
    return {
      titulo: `${nombre} te extrañó`,
      dice: `Ahora ${hoyEnLista(falta)}. Un apapacho lo arregla.`,
      boton: 'Ir a cuidar',
      pagina: 'criatura.html',
    };
  return {
    titulo: `${nombre} te estaba esperando`,
    dice: 'Se siente feliz y con ganas de salir a jugar.',
    boton: `Ver a ${nombre}`,
    pagina: 'criatura.html',
  };
}

export function hoyEnMitopia() {
  const RETRATO = 176; /* px del retrato grande (la hoja de estilo lo ajusta al ancho de la pantalla) */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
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
  function nombreDeLaTierra(tierra) {
    const dato = tierra === 'isla' ? 'Centro de Mitopía' : TIERRAS[tierra];
    return typeof dato === 'string' ? dato : (dato && dato[0]) || '';
  }
  function tierras() {
    const nombres = {
      isla: nombreDeLaTierra('isla'),
    };
    Object.keys(TIERRAS).forEach(tierra => {
      nombres[tierra] = nombreDeLaTierra(tierra);
    });
    return nombres;
  }

  /* Lo que la portada sabe de tu partida (ver hoyTarjetas). */
  function leeLaPartida(ahora) {
    const expediciones = partida.clasico.m237 || {};
    let misiones = [];
    try {
      misiones = misionesDeHoy();
    } catch (error) {
      console.error(error);
    }
    return {
      viajes: partida.pets
        .filter(criatura => criatura.exp && criatura.exp.fin > ahora)
        .map(criatura => ({
          quien: criatura.name,
          tierra: criatura.exp.tie,
          vuelve: criatura.exp.fin,
        })),
      regresos: (expediciones.hist || []).map(viaje => ({
        quien: viaje.de,
        tierra: viaje.tie,
        cuando: viaje.t,
        trajo: viaje.out || [],
      })),
      macetas: (partida.clasico.jardin || []).map(maceta => (maceta ? maceta.t + loQueTarda() : null)),
      caja: partida.tienda ? partida.tienda.caja | 0 : 0,
      caldero: yaSeEnfrioElCaldero(ahora),
      misiones: misiones,
      diarias: Math.max(0, cuantoFaltaHoy() - misiones.filter(una => !una.hecha).length),
      fiestas: fiestasDeLaFecha().map(fiesta => fiesta[1]),
      aventuras: partida.clasico.aventuras || {},
      ultimaAventura: loMirado(partida).aventura || '',
      tierras: tierras(),
      companera: mitpetActivo() ? mitpetActivo().name : '',
    };
  }
  function escribeLaTarjeta(tarjeta) {
    return `<a class="hoy-tarjeta" data-que="${tarjeta.que}" href="${escapa(tarjeta.pagina)}">${signo(tarjeta.icono)}<span><em>${escapa(tarjeta.rotulo)}</em><b>${escapa(tarjeta.titulo)}</b><small>${escapa(tarjeta.detalle)}</small></span></a>`;
  }

  /* El encabezado del recuadro: «Hoy en Mitopía», la Copa mientras se anuncia, la fecha y, si hay, la fiesta del día. */
  function escribeElEncabezado(fiestas) {
    const hoy = new Date();
    const fecha = `${DIAS[hoy.getDay()]} ${hoy.getDate()} de ${MESES[hoy.getMonth()]}`;
    return `<div class="hoy-cab"><p class="hoy-rotulo"><b>Hoy en Mitopía</b>${senalDeLaCopa()}<span>${fecha}</span>${fiestas.length ? `<a href="noticias.html#fiestas">${escapa(fiestas[0])}</a>` : ''}</p></div>`;
  }

  /* Tu Mitpet en grande y cómo está. Si anda de expedición, su retrato sale desvanecido. */
  function escribeLaEscena(partida, ahora) {
    const criatura = mitpetActivo();
    const viaje = partida.viajes.filter(uno => uno.quien === criatura.name)[0];
    const saludo = hoySaludo(
      criatura.name,
      expresion(criatura),
      quejas(criatura).map(necesidad => necesidad[1]),
      viaje ? `${hoyDe(nombreDeLaTierra(viaje.tierra))} en ${hoyFalta(viaje.vuelve - ahora)}` : '',
    );
    return `<div class="hoy-escena"><a class="hoy-mitpet${viaje ? ' de-viaje' : ''}" href="criatura.html" aria-label="Ver a ${escapa(criatura.name)}">${imagenDe('activa', RETRATO, `Retrato de ${criatura.name}`, ' fetchpriority="high"')}</a><div class="hoy-dice"><h2 id="hoy-titulo">${escapa(saludo.titulo)}</h2><p>${escapa(saludo.dice)}</p><a class="btn chico verde-b" href="${saludo.pagina}">${escapa(saludo.boton)}</a></div></div>`;
  }

  /* Cuenta nueva, todavía sin Mitpet: la portada invita a ir por él. */
  function escribeLaInvitacion() {
    return '<div class="hoy-escena"><span class="hoy-mitpet sin-mitpet" aria-hidden="true"></span><div class="hoy-dice"><h2 id="hoy-titulo">Tu Mitpet te espera en el Refugio</h2><p>Elige al tuyo y hoy mismo se muda contigo.</p><a class="btn chico verde-b" href="adoptar.html">Ir al Refugio</a></div></div>';
  }

  /* Los botones de sonido de la portada, que van sueltos arriba de la página, pasan al encabezado del recuadro:
     así no ocupan un renglón propio. */
  function acomodaElSonido(caja) {
    const sonido = busca('#contenido > .sonidos');
    if (sonido) busca('.hoy-cab', caja).appendChild(sonido);
  }
  function pintaLaPortada(caja) {
    const ahora = Date.now();
    let laPartida;
    let tarjetas;
    if (!partida.pets.length) {
      caja.innerHTML = escribeElEncabezado(fiestasDeLaFecha().map(fiesta => fiesta[1])) + escribeLaInvitacion();
    } else {
      laPartida = leeLaPartida(ahora);
      tarjetas = hoyTarjetas(laPartida, ahora);
      caja.innerHTML = `${escribeElEncabezado(laPartida.fiestas) + escribeLaEscena(laPartida, ahora)}<div class="hoy-tarjetas">${escribeLaTarjeta(tarjetas.volvio)}${escribeLaTarjeta(tarjetas.espera)}${escribeLaTarjeta(tarjetas.sigue)}</div>`;
    }
    caja.setAttribute('aria-labelledby', 'hoy-titulo');
    caja.hidden = false;
    acomodaElSonido(caja);
    pintaLosRetratos();
  }

  /* En la página de una Aventura se anota cuál fue, para que la portada sepa dónde te quedaste. */
  function recuerdaLaAventura() {
    if (PAGINA !== 'aventura' || !CUAL || loMirado(partida).aventura === CUAL) return;
    loMirado(partida).aventura = CUAL;
    guardaLaPartida();
  }
  return {
    /* Lo que la portada sabe de tu partida en ese momento (para hoyTarjetas y avisosPendientes). */
    partida: leeLaPartida,
    /* Al cargar una página, ya pintada por el portal. */
    empieza: function () {
      const caja = busca('#hoy');
      if (!cuentaId || !partida || !partida.clasico) return;
      recuerdaLaAventura();
      if (PAGINA === 'portada' && caja) pintaLaPortada(caja);
    },
  };
}

/* Aviso opcional de la app instalada (mejora 3): si tú lo enciendes, Mitopía te avisa cuando vuelve una expedición o
   madura tu jardín aunque la app esté cerrada.

   Cómo funciona, sin servidor: la página deja escrito en el aparato qué va a estar listo y cuándo; el trabajador sin
   conexión (sw.js, bloque «avisos-de-hoy») lo revisa cuando el sistema le da turno y, si algo ya está listo y
   Mitopía no está a la vista, muestra el aviso. Solo existe donde el navegador ofrece esa revisión periódica: hoy,
   la app instalada en Android. El turno lo decide el sistema: el aviso llega en las horas siguientes, no al minuto. */

const AVISOS_DE_LA_APP = {
  NOMBRE: 'avisos-de-hoy',
  /* el caché donde queda lo pendiente y la etiqueta de la revisión periódica */
  GUARDADO: '__avisos-de-hoy',
  PREFERENCIAS: 'mitopia_pref',
  ELEGIDO: 'avisosDeHoy',
  /* true: encendidos; false: dijo que no; sin valor: no ha elegido */
  CADA_CUANTO: 3 * 36e5 /* lo mínimo que se le pide al sistema entre una revisión y otra */,
};

/* Lo que va a estar listo y cuándo, sin página: [{ cuando, titulo, texto, pagina }], lo más próximo primero.
   `partida` es la misma que usa hoyTarjetas. Lo que ya está listo no entra: eso lo dice la portada. */
export function avisosPendientes(partida, ahora) {
  const pendientes = [];
  partida.viajes.forEach(viaje => {
    if (viaje.vuelve <= ahora) return;
    pendientes.push({
      cuando: viaje.vuelve,
      titulo: `¡${viaje.quien} volvió de su expedición!`,
      texto: `Entra a ver qué trajo ${hoyDe(partida.tierras[viaje.tierra] || 'Mitopía')}.`,
      pagina: 'expediciones.html',
    });
  });
  partida.macetas.forEach(madura => {
    if (madura === null || madura <= ahora) return;
    pendientes.push({
      cuando: madura,
      titulo: 'Tu jardín dio fruto',
      texto: 'Hay una planta lista para cosechar.',
      pagina: 'jardin.html',
    });
  });
  return pendientes.sort((uno, otro) => uno.cuando - otro.cuando);
}

export function avisosDeHoy(portada) {
  const QUE_AVISA = 'cuando vuelva una expedición o madure tu jardín';

  /* ---------- lo que este aparato puede y lo que elegiste ---------- */

  function sePuede() {
    return (
      'serviceWorker' in navigator &&
      'Notification' in window &&
      'caches' in window &&
      'PeriodicSyncManager' in window &&
      window.matchMedia('(display-mode: standalone)').matches
    );
  }
  function elegido() {
    return preferencias()[AVISOS_DE_LA_APP.ELEGIDO];
  }
  function encendidos() {
    return elegido() === true && sePuede() && Notification.permission === 'granted';
  }
  function recuerda(valor) {
    const lasPreferencias = preferencias();
    lasPreferencias[AVISOS_DE_LA_APP.ELEGIDO] = valor;
    almacen.set(AVISOS_DE_LA_APP.PREFERENCIAS, lasPreferencias);
  }

  /* ---------- encender, apagar y dejar escrito lo pendiente ---------- */

  function guardaLoPendiente() {
    const ahora = Date.now();
    const pendientes = partida.pets.length ? avisosPendientes(portada.partida(ahora), ahora) : [];
    return caches.open(AVISOS_DE_LA_APP.NOMBRE).then(cache =>
      cache.put(
        AVISOS_DE_LA_APP.GUARDADO,
        new Response(
          JSON.stringify({
            pendientes: pendientes,
          }),
          {
            headers: {
              'content-type': 'application/json',
            },
          },
        ),
      ),
    );
  }
  function enciende() {
    return Notification.requestPermission()
      .then(permiso => {
        if (permiso !== 'granted') throw new Error('el dispositivo no dio permiso para avisos');
        return navigator.serviceWorker.ready;
      })
      .then(registro =>
        registro.periodicSync.register(AVISOS_DE_LA_APP.NOMBRE, {
          minInterval: AVISOS_DE_LA_APP.CADA_CUANTO,
        }),
      )
      .then(() => {
        recuerda(true);
        return guardaLoPendiente();
      });
  }
  function apaga() {
    recuerda(false);
    return Promise.all([
      navigator.serviceWorker.ready.then(
        registro => registro.periodicSync && registro.periodicSync.unregister(AVISOS_DE_LA_APP.NOMBRE),
      ),
      caches.delete(AVISOS_DE_LA_APP.NOMBRE),
    ]);
  }

  /* ---------- la invitación de la portada ---------- */

  function invitaEnLaPortada(caja) {
    const renglon = document.createElement('p');
    renglon.className = 'hoy-avisos';
    renglon.innerHTML = `<span>¿Te aviso ${QUE_AVISA}?</span><button type="button" class="chico verde-b" data-avisos="si">Sí, avísame</button><button type="button" class="chico gris" data-avisos="no">Ahora no</button>`;
    caja.appendChild(renglon);
    renglon.addEventListener('click', toque => {
      const boton = toque.target.closest('[data-avisos]');
      if (!boton) return;
      if (boton.dataset.avisos === 'no') {
        recuerda(false);
        renglon.remove();
        return;
      }
      enciende().then(
        () => {
          renglon.textContent = `Listo: te aviso ${QUE_AVISA}. Se apaga cuando quieras en Ajustes.`;
        },
        () => {
          renglon.innerHTML =
            'Este dispositivo no dejó encender los avisos. Puedes intentarlo otra vez en <a href="ajustes.html#avisos-de-hoy">Ajustes</a>.';
        },
      );
    });
  }

  /* ---------- el recuadro de Ajustes ---------- */

  function pintaLosAjustes(recuadro) {
    const si = encendidos();
    if (!sePuede()) {
      recuadro.innerHTML = `<legend>Avisos de la app</legend><p>Mitopía puede avisarte ${QUE_AVISA}. Por ahora solo funciona en la app instalada en un celular Android. <a href="ajustes.html?hoja=instalar">Cómo instalar Mitopía</a>.</p>`;
      return;
    }
    recuadro.innerHTML = `<legend>Avisos de la app</legend><p>Ahora están <b>${si ? 'encendidos' : 'apagados'}</b>. ${si ? 'Te avisamos ' : 'Si los enciendes, te avisamos '}${QUE_AVISA}. Llegan cuando tu celular revisa, no al minuto.</p><button type="button" class="${si ? 'gris' : 'verde-b'}">${si ? 'Apagar avisos' : 'Encender avisos'}</button><p class="nota" role="status"></p>`;
    busca('button', recuadro).addEventListener('click', () => {
      (si ? apaga() : enciende()).then(
        () => {
          pintaLosAjustes(recuadro);
        },
        () => {
          busca('.nota', recuadro).textContent =
            'Este dispositivo no dejó encender los avisos. Revisa en los ajustes de tu celular que Mitopía tenga permiso de notificaciones.';
        },
      );
    });
  }
  function ponLosAjustes(ajustes) {
    const recuadro = document.createElement('fieldset');
    recuadro.id = 'avisos-de-hoy';
    ajustes.appendChild(recuadro);
    pintaLosAjustes(recuadro);
  }
  return {
    /* Al cargar una página, después de la portada. */
    empieza: function () {
      const hoy = busca('#hoy');
      const ajustes = busca('#ajustes-dyn');
      if (!cuentaId || !partida || !partida.clasico) return;
      if (PAGINA === 'ajustes' && ajustes && !busca('#avisos-de-hoy')) ponLosAjustes(ajustes);
      if (PAGINA === 'portada' && hoy && !hoy.hidden && partida.pets.length && sePuede() && elegido() === undefined)
        invitaEnLaPortada(hoy);
      if (!encendidos()) return;
      if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
      enUnRato()
        .then(guardaLoPendiente)
        .catch(error => {
          console.error(error);
        });
    },
  };
}
