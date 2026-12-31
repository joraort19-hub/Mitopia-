/* El Centro de Mitopía: el Gran Árbol, su fruto, el manantial, la playa, los rincones, los listones de deseo y su mapa de cerca. */
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { marcasDeHoy, medallas } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { estampa } from '../nucleo/dibujos.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { cuantasTierras, DATOS, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia, estacion, HOY } from '../nucleo/tiempo.js';
import { ganaUnaComida, icono, regalaObjetoDeColeccion } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { gasta, vigente } from '../pociones/estado.js';

const SUSURROS = [
  'Lo que se cuida, crece.',
  'Hoy es buen día para visitar un lugar nuevo.',
  'Un Mitopunto guardado también es una semilla.',
  'Quien comparte su comida nunca come solo.',
  'Las raíces no se ven, pero sostienen todo.',
  'Descansa: hasta las hojas duermen de noche.',
  'Pregunta al río: siempre sabe por dónde seguir.',
  'Lo pequeño de hoy es la sombra de mañana.',
  'Un amigo nuevo vale más que un cofre lleno.',
  'Mira hacia arriba de vez en cuando.',
  'El que siembra con paciencia cosecha con calma.',
  'Cada anillo de mi tronco fue un año difícil y un año bueno.',
  'No hay prisa: el fruto cae cuando está listo.',
  'Hoy alguien necesita un saludo tuyo.',
  'La lluvia también es un regalo.',
  'Guarda un poco, regala un poco, disfruta un poco.',
  'Las mejores cosas se aprenden jugando.',
  'Quien conoce muchas tierras entiende mejor la suya.',
  'Una casa es donde te esperan.',
  'El viento trae noticias: lee El Heraldo.',
  'Tu Mitpet te mira más de lo que crees.',
  'Barre tu rincón y el mundo queda más limpio.',
  'Lo torcido también tiene su encanto, mira mis ramas.',
  'Una rama sola se rompe; muchas juntas, no.',
  'Si no sabes qué hacer, haz algo amable.',
  'El faro no persigue a los barcos: solo brilla.',
  'Cada concha guarda el ruido del mar.',
  'Hoy puedes empezar otra vez.',
  'Lo que das al árbol, el árbol lo devuelve.',
  'Gracias por venir a verme.',
];

function susurroDeHoy() {
  return SUSURROS[Math.floor(azarDe(`susurro${claveDelDia()}`)() * SUSURROS.length)];
}

const DESEOS_DEL_ARBOL = [
  [
    'bolsa',
    'Juntar 100,000 Mitopuntos en la bolsa',
    function () {
      return partida.coins >= 100000;
    },
  ],
  [
    'viajes',
    'Visitar las 9 tierras',
    function () {
      return cuantasTierras(clasico().visTie) >= 9;
    },
  ],
  [
    'medallas',
    'Ganar 5 medallas',
    function () {
      return medallas().filter(medalla => medalla[2]).length >= 5;
    },
  ],
  [
    'familia',
    'Cuidar a 2 Mitpets',
    function () {
      return partida.pets.length >= 2;
    },
  ],
  [
    'nivel',
    'Llegar al nivel 5',
    function () {
      return partida.level >= 5;
    },
  ],
  [
    'pesca',
    'Pescar o recolectar 10 veces',
    function () {
      return (clasico().pescas | 0) >= 10;
    },
  ],
  [
    'conchas',
    'Juntar 10 conchas en la playa',
    function () {
      return (clasico().conchas | 0) >= 10;
    },
  ],
  [
    'libros',
    'Llenar 7 días de tu diario',
    function () {
      return (clasico().diario || []).length >= 7;
    },
  ],
  [
    'frutos',
    'Recoger 7 frutos del Gran Árbol',
    function () {
      return (clasico().frutos | 0) >= 7;
    },
  ],
];

function deseoPorClave(clave) {
  for (let cuenta = 0; cuenta < DESEOS_DEL_ARBOL.length; cuenta++) {
    if (DESEOS_DEL_ARBOL[cuenta][0] === clave) {
      return DESEOS_DEL_ARBOL[cuenta];
    }
  }
  return null;
}

function cumpleDeseos() {
  const avance = clasico();
  let cuenta = 0;
  (avance.listones || []).forEach(liston => {
    const deseo = deseoPorClave(liston.k);
    if (deseo && !liston.ok && deseo[2]()) {
      liston.ok = claveDelDia();
      partida.coins += 3000;
      cuenta++;
      escribeEnElDiario('Cumplimos un deseo del Gran Árbol.');
    }
  });
  if (cuenta) {
    guardaLaPartida();
  }
  return cuenta;
}

export function frutosDelArbol() {
  return (
    medallas().filter(medalla => medalla[2]).length + (clasico().listones || []).filter(liston => liston.ok).length
  );
}

export function comeElFruto() {
  if (PAGINA !== 'isla' && PAGINA !== 'arbol') {
    return ['El fruto cae en el Centro de Mitopía.', 1];
  }
  const marcas = marcasDeHoy('explora');
  if (marcas['isla:fruto']) {
    return ['El Gran Árbol ya te dio su fruto de hoy. Mañana madura otro.', 1];
  }
  marcas['isla:fruto'] = 1;
  const avance = partida.clasico;
  avance.frutos = (avance.frutos | 0) + 1;
  if (Math.random() < 0.6) {
    const comida = ganaUnaComida();
    escribeEnElDiario('Cayó un fruto del Gran Árbol.');
    return [`El fruto cayó en tus manos: dentro venía ${DATOS.com[comida][0]}. Ya está en tu mochila.`];
  }
  const suma = 1000 + Math.floor(Math.random() * 3100);
  partida.coins += suma;
  escribeEnElDiario('Cayó un fruto del Gran Árbol.');
  return [`El fruto se abrió y soltó ${miles(suma)} Mitopuntos dorados.`];
}

export function pideAlManantial() {
  if (PAGINA !== 'isla') {
    return ['El manantial está en el Centro de Mitopía.', 1];
  }
  const marcas = marcasDeHoy('explora');
  if (marcas['pesca:isla']) {
    return ['Ya pescaste hoy en el manantial. Los peces también descansan.', 1];
  }
  marcas['pesca:isla'] = 1;
  const avance = partida.clasico;
  const azar = Math.random();
  avance.pescas = (avance.pescas | 0) + 1;
  if (vigente('anzuelo')) {
    gasta('anzuelo');
    const tesoro = regalaObjetoDeColeccion();
    if (tesoro) {
      escribeEnElDiario('El Anzuelo de Plata pescó un tesoro.');
      return [`¡El Anzuelo de Plata picó hondo! Del manantial salió ${tesoro}, que no se vende en ninguna tienda.`];
    }
    partida.coins += 15000;
    return ['El Anzuelo de Plata pescó 15,000 Mitopuntos: ya tienes todos los objetos que no se venden.'];
  }
  if (azar < 0.55) {
    const comida = ganaUnaComida();
    escribeEnElDiario('Pescamos en el manantial de las raíces.');
    return [`¡Picó! Del manantial salió ${DATOS.com[comida][0]}. Ya está en tu mochila.`];
  }
  const suma = 1200 + Math.floor(Math.random() * 4000);
  partida.coins += suma;
  return [`Entre las raíces del manantial brillaban ${miles(suma)} Mitopuntos.`];
}

export function buscaEnLaPlaya() {
  if (PAGINA !== 'isla') {
    return ['La playa está en el Centro de Mitopía.', 1];
  }
  const marcas = marcasDeHoy('explora');
  if (marcas['isla:playa']) {
    return ['Hoy ya recorriste la playa. La marea traerá más conchas mañana.', 1];
  }
  marcas['isla:playa'] = 1;
  const avance = partida.clasico;
  const suma = 1 + Math.floor(Math.random() * 3);
  const monedas = 500 + Math.floor(Math.random() * 1600);
  avance.conchas = (avance.conchas | 0) + suma;
  partida.coins += monedas;
  escribeEnElDiario('Juntamos conchas en la playa.');
  return [
    `Encontraste ${suma}${suma === 1 ? ' concha' : ' conchas'} y ${miles(monedas)} Mitopuntos que dejó la marea. Llevas ${avance.conchas} conchas.`,
  ];
}

export const RINCONES = {
  cueva: {
    nombre: 'La cueva de la cascada',
    dice: 'Detrás de la cascada hay una cueva fresca. Alguien dejó ahí una bolsita con 4,000 Mitopuntos.',
  },
  nido: {
    nombre: 'El nido de la copa',
    dice: 'En lo alto de la copa hay un nido vacío… con 4,000 Mitopuntos brillantes.',
  },
  ardilla: {
    nombre: 'El hueco de la ardilla',
    dice: 'La ardilla guardaba 4,000 Mitopuntos en su hueco y te los presta «para siempre».',
  },
};

export function miraEnElRincon(datos) {
  const clave = datos.get('k');
  if (PAGINA !== 'isla' || !RINCONES[clave]) {
    return ['Ese rincón no existe.', 1];
  }
  const avance = partida.clasico;
  avance.rincones = avance.rincones || {};
  if (avance.rincones[clave]) {
    return ['Ya conoces este rincón.', 1];
  } else {
    avance.rincones[clave] = claveDelDia();
    partida.coins += 4000;
    escribeEnElDiario('Descubrimos un rincón secreto del Centro de Mitopía.');
    return [`¡Rincón secreto! ${RINCONES[clave].dice}`];
  }
}

export function cuelgaUnListon(datos) {
  const clave = datos.get('k');
  const deseo = deseoPorClave(clave);
  if (PAGINA !== 'arbol' || !deseo) {
    return ['Ese deseo no existe.', 1];
  }
  const avance = partida.clasico;
  avance.listones = avance.listones || [];
  if (avance.listones.some(liston => liston.k === clave)) {
    return ['Ese listón ya cuelga de tu rama.', 1];
  } else if (avance.listones.filter(liston => !liston.ok).length >= 3) {
    return ['Tu rama sostiene tres deseos a la vez. Cumple uno y cuelga otro.', 1];
  } else {
    avance.listones.push({
      k: clave,
      d: claveDelDia(),
    });
    escribeEnElDiario('Colgamos un listón de deseo en el Gran Árbol.');
    return [`Colgaste un listón: «${deseo[1]}». Cuando lo cumplas, el árbol lo marcará y te dará 3,000 Mitopuntos.`];
  }
}

export function descuelgaElListon(datos) {
  const clave = datos.get('k');
  const avance = partida.clasico;
  if (PAGINA !== 'arbol') {
    return ['Los listones se cuelgan dentro del árbol.', 1];
  } else {
    avance.listones = (avance.listones || []).filter(liston => liston.k !== clave || liston.ok);
    return ['Descolgaste ese listón.'];
  }
}

/** El fruto de hoy del Gran Árbol, para «Hoy por aquí» en el Centro, mientras no lo hayas recogido. */
export function tarjetaDelFruto(mapa) {
  if (mapa !== 'isla' || !cuentaId || marcasDeHoy('explora')['isla:fruto']) return null;
  return {
    cual: 'fruto',
    dibujo: icono('com', 'mango', 84),
    titulo: 'El fruto de hoy',
    dice: 'Maduró uno en la copa del Gran Árbol. Sacude la rama y mira qué trae.',
    botones: [{ txt: 'Sacudir la rama', cls: 'verde-b', href: 'isla.html?accion=fruto' }],
  };
}

/** El Capitán Ancla viene al Centro los fines de semana con su baúl. */
export function tarjetaDelCapitan(mapa) {
  const esFinDeSemana = HOY.getDay() === 0 || HOY.getDay() === 6;
  if (mapa !== 'isla' || !esFinDeSemana) return null;
  return {
    cual: 'capitan',
    dibujo: estampa('puestos/coralina', 96),
    titulo: 'El baúl del Capitán Ancla',
    dice: 'Vino de Ciudad Coralina con sus curiosidades. Se queda solo el fin de semana.',
    botones: [
      {
        txt: 'Ver las curiosidades',
        cls: 'azul',
        href: 'tiendas.html?hoja=curiosidades&en=coralina-baul-de-las-mareas',
      },
    ],
  };
}

/** El mapa del Centro se acerca con su botón y, ya de cerca, se arrastra. */
export function acercaElCentro() {
  const islaM = busca('.isla-m');
  const img = islaM && busca('.lienzo img', islaM);
  if (!img) return;
  const islaZoom = busca('#isla-zoom');
  if (islaZoom) {
    islaZoom.addEventListener('click', () => {
      const ampliada = islaM.classList.toggle('zoom');
      islaZoom.textContent = ampliada ? 'Alejar' : 'Acercar';
      islaZoom.setAttribute('aria-pressed', ampliada ? 'true' : 'false');
      img.sizes = ampliada ? '1920px' : '(max-width:520px) 480px, 960px';
      if (ampliada) {
        islaM.scrollLeft = (islaM.scrollWidth - islaM.clientWidth) / 2;
        islaM.scrollTop = (islaM.scrollHeight - islaM.clientHeight) * 0.35;
      }
      dispatchEvent(new Event('resize'));
    });
  }
  let arrastre = null;
  islaM.addEventListener('pointerdown', evento => {
    if (!!islaM.classList.contains('zoom') && evento.pointerType !== 'touch') {
      arrastre = [evento.clientX, evento.clientY, islaM.scrollLeft, islaM.scrollTop, 0];
    }
  });
  addEventListener(
    'pointermove',
    evento => {
      if (arrastre) {
        const dx = evento.clientX - arrastre[0];
        const dy = evento.clientY - arrastre[1];
        if (Math.abs(dx) + Math.abs(dy) > 6) {
          arrastre[4] = 1;
        }
        islaM.scrollLeft = arrastre[2] - dx;
        islaM.scrollTop = arrastre[3] - dy;
      }
    },
    {
      passive: true,
    },
  );
  addEventListener('pointerup', () => {
    if (arrastre && arrastre[4]) {
      islaM.dataset.arrastro = '1';
      setTimeout(() => {
        delete islaM.dataset.arrastro;
      }, 60);
    }
    arrastre = null;
  });
  islaM.addEventListener(
    'click',
    evento => {
      if (islaM.dataset.arrastro) {
        evento.preventDefault();
        evento.stopPropagation();
      }
    },
    true,
  );
}

export function pintaElDiaEnElCentro() {
  const islaDyn = busca('#isla-dyn');
  if (!!islaDyn && !islaDyn.dataset.listo) {
    islaDyn.dataset.listo = '1';
    const clave = estacion();
    const datos = {
      invierno: 'Invierno: el árbol descansa y guarda su savia',
      primavera: 'Primavera: al árbol le brotan hojas nuevas',
      verano: 'Verano: el árbol está cargado de frutos',
      otono: 'Otoño: el árbol suelta sus primeras hojas',
    };
    const marcas = cuentaId ? marcasDeHoy('explora') : {};
    if (cuentaId) {
      cumpleDeseos();
    }
    islaDyn.innerHTML = `<p class="fila isla-barra"><button type="button" class="btn chico" id="isla-zoom" aria-pressed="false">Acercar</button><a class="btn chico verde-b" href="arbol.html">${signo('arbol')} Entrar al árbol</a><a class="btn chico azul" href="arbol.html?hoja=mirador">${signo('mapa')} Mirador</a><a class="btn chico" href="tiendas.html">${signo('bolsa')} Tiendas</a>${cuentaId ? `<a class="btn chico azul${marcas['pesca:isla'] ? ' hecho' : ''}" href="isla.html?accion=manantial">${signo('gota')} Manantial${marcas['pesca:isla'] ? ' (mañana)' : ''}</a><a class="btn chico${marcas['isla:playa'] ? ' hecho' : ''}" href="isla.html?accion=playa">${signo('estrella')} Playa${marcas['isla:playa'] ? ' (mañana)' : ''}</a>` : ''}</p><p class="isla-susurro"><b>El árbol susurra:</b> «${escapa(susurroDeHoy())}»</p><p class="isla-nota">${escapa(datos[clave])}${cuentaId ? ` · tu rama tiene ${frutosDelArbol()}${frutosDelArbol() === 1 ? ' farolito' : ' farolitos'}` : ''}</p>`;
  }
}

export function pintaArbol() {
  const arbolDyn = busca('#arbol-dyn');
  if (arbolDyn) {
    const avance = clasico() || {};
    const marcas = cuentaId ? marcasDeHoy('explora') : {};
    const cuenta = cuentaId ? frutosDelArbol() : 0;
    const listones = cuentaId ? avance.listones || [] : [];
    let html = '';
    if (cuentaId) {
      cumpleDeseos();
    }
    html += `<div class="caja" id="susurro"><h2>El susurro de hoy</h2><div class="in"><p class="arbol-susurro">«${escapa(susurroDeHoy())}»</p><p class="mini">El corazón del árbol dice algo distinto cada día.</p></div></div>`;
    if (cuentaId) {
      html += `<div class="caja" id="rama"><h2>Tu rama</h2><div class="in"><p>Tu rama tiene <b>${cuenta}</b> ${cuenta === 1 ? 'farolito' : 'farolitos'}: uno por cada medalla ganada y por cada deseo cumplido. Cuelgan ahí arriba.</p><p class="arbol-rama">${new Array(Math.min(cuenta, 24) + 1).join('<i class="farolito fijo"></i>')}${cuenta ? '' : '<span class="mini">Aún no hay farolitos. Gana tu primera medalla en el <a href="album.html?hoja=pasaporte">Pasaporte</a>.</span>'}</p><h3>Listones de deseos</h3>${
        listones.length
          ? `<ul class="arbol-listones">${listones
              .map((liston, indice) => {
                const deseo = deseoPorClave(liston.k);
                if (deseo) {
                  return `<li class="${liston.ok ? 'ok' : ''}"><i class="liston l${indice % 6}${liston.ok ? ' ok' : ''} fijo"></i> ${escapa(deseo[1])}${liston.ok ? ` <b>· cumplido el ${escapa(liston.ok)}</b>` : ` <a class="btn chico gris" href="arbol.html?accion=liston_quita&k=${liston.k}">Descolgar</a>`}</li>`;
                } else {
                  return '';
                }
              })
              .join('')}</ul>`
          : '<p class="mini">Cuelga una meta tuya. Cuando la cumplas, el árbol la marca y te da 3,000 Mitopuntos.</p>'
      }<form action="arbol.html" method="get" class="fila"><input type="hidden" name="accion" value="liston"><label for="ls-k">Nuevo deseo:</label> <select id="ls-k" name="k">${DESEOS_DEL_ARBOL.filter(
        deseo => !listones.some(liston => liston.k === deseo[0]),
      )
        .map(deseo => `<option value="${deseo[0]}">${escapa(deseo[1])}</option>`)
        .join('')}</select> <button class="btn chico" type="submit">Colgar listón</button></form></div></div>`;
      html += `<div class="caja"><h2>El fruto de hoy</h2><div class="in"><p>${marcas['isla:fruto'] ? 'Hoy ya recogiste tu fruto. Mañana madura otro.' : 'Hay un fruto maduro en la copa. <a class="btn chico verde-b" href="arbol.html?accion=fruto">Sacudir la rama</a>'} Llevas ${avance.frutos | 0} frutos.</p></div></div>`;
    }
    html += `<p class="fila"><a class="btn" href="diarias.html?hoja=regalo">${signo('regalo')} Regalo diario</a><a class="btn azul" href="arbol.html?hoja=mirador">${signo('mapa')} Subir al mirador</a><a class="btn gris" href="isla.html">Salir al Centro de Mitopía</a></p>`;
    arbolDyn.innerHTML = html;
  }
}

export function acercaElMapaAlTocar() {
  /* v24.7: «Acercar» en el mapa del Centro de Mitopía acerca dentro del mismo cuadro: el mapa ya no crece y no empuja hacia abajo los botones (en celular el botón se iba 270 px) */
  document.addEventListener(
    'click',
    evento => {
      const cercano = evento.target && evento.target.closest && evento.target.closest('#isla-zoom');
      if (!cercano) {
        return;
      }
      const mapaIslaM = document.querySelector('.mapa.isla-m');
      if (!mapaIslaM) {
        return;
      }
      if (mapaIslaM.classList.contains('zoom')) {
        mapaIslaM.style.height = '';
        mapaIslaM.style.maxHeight = '';
      } else {
        mapaIslaM.style.height = `${mapaIslaM.offsetHeight}px`;
        mapaIslaM.style.maxHeight = 'none';
      }
    },
    true,
  );
}
