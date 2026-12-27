import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { marcasDeHoy, medallas } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { ANIMALITOS, DIBUJO_DE_LA_RAMA, DIBUJO_DEL_PUESTO, RINCONES_DE_ANTES } from '../economia/curiosidades.js';
import { hayBazar } from '../economia/surtido.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { fiestasDeLaFecha } from './fiestas.js';
import { enElLienzo, leeLosDatosDeLaIsla } from './mapas.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { cuantasTierras, DATOS, dibujoDeTierra, PAGINA, paginaDeTierra, QUIETO, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, estacion, HOY } from '../nucleo/tiempo.js';
import { comidaAlAzar } from '../partida/objetos.js';
import { guardaLaPartida, mitpetActivo, partida } from '../partida/partida.js';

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
    'Leer 3 libros de la Biblioteca',
    function () {
      return Object.keys(clasico().leidos || {}).length >= 3;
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
    const comida = comidaAlAzar();
    partida.inv[comida] = (partida.inv[comida] | 0) + 1;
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
  if (azar < 0.55) {
    const comida = comidaAlAzar();
    partida.inv[comida] = (partida.inv[comida] | 0) + 1;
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
  const otroSuma = 500 + Math.floor(Math.random() * 1600);
  avance.conchas = (avance.conchas | 0) + suma;
  partida.coins += otroSuma;
  escribeEnElDiario('Juntamos conchas en la playa.');
  return [
    `Encontraste ${suma}${suma === 1 ? ' concha' : ' conchas'} y ${miles(otroSuma)} Mitopuntos que dejó la marea. Llevas ${avance.conchas} conchas.`,
  ];
}

const RINCONES = {
  cueva: 'Detrás de la cascada hay una cueva fresca. Alguien dejó ahí una bolsita con 4,000 Mitopuntos.',
  nido: 'En lo alto de la copa hay un nido vacío… con 4,000 Mitopuntos brillantes.',
  ardilla: 'La ardilla guardaba 4,000 Mitopuntos en su hueco y te los presta «para siempre».',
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
    return [`¡Rincón secreto! ${RINCONES[clave]}`];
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

export function daVidaALaIsla() {
  if (PAGINA === 'isla') {
    const suPuntos = leeLosDatosDeLaIsla();
    const islaM = busca('.isla-m');
    const lienzo = busca('.isla-m .lienzo');
    const img = lienzo && busca('img', lienzo);
    if (!!suPuntos && !!lienzo && !!img) {
      let html = '';
      const hora = HOY.getHours();
      const puntos = suPuntos.puntos;
      const avance = clasico() || {};
      const marcas = cuentaId ? marcasDeHoy('explora') : {};
      const azar = azarDe(`isla${claveDelDia()}`);
      const laEstacion = estacion();
      const cumple = Date.now() % 21600000 < 3600000;
      let cuenta;
      let vuelta;
      let indice;
      if (laEstacion !== 'verano' && suPuntos.copa) {
        const copa = suPuntos.copa;
        const texto = `img/copa-${laEstacion}`;
        html += `<img class="copa-est" alt="" src="${texto}.webp" srcset="${texto}.webp 700w, ${texto}-2x.webp 1400w" sizes="(max-width:520px) 350px, 700px" width="${copa[2] - copa[0]}" height="${copa[3] - copa[1]}" style="${enElLienzo(copa[0], copa[1])};width:${(((copa[2] - copa[0]) / suPuntos.w) * 100).toFixed(2)}%">`;
      }
      if (!QUIETO) {
        suPuntos.chimeneas.forEach((chimenea, indice) => {
          html += `<i class="humo" style="${enElLienzo(chimenea[0], chimenea[1])};animation-delay:-${(indice * 0.9).toFixed(1)}s"></i>`;
        });
      }
      if (cuentaId) {
        const tope = Math.min(10, frutosDelArbol());
        const ramaX = puntos.rama[0];
        const liston = puntos.listones[0];
        for (cuenta = 0; cuenta < tope; cuenta++) {
          html += `<i class="farolito" style="${enElLienzo(ramaX[0] + ((liston[0] - ramaX[0]) * (cuenta + 0.5)) / 10, ramaX[1] + ((liston[1] - ramaX[1]) * (cuenta + 0.5)) / 10 + 10)}"></i>`;
        }
        const otroListon = puntos.listones[1];
        const ramaY = puntos.rama[1];
        (avance.listones || []).slice(-6).forEach((liston, indice) => {
          html += `<i class="liston l${indice % 6}${liston.ok ? ' ok' : ''}" style="${enElLienzo(otroListon[0] + ((ramaY[0] - otroListon[0]) * (indice + 0.5)) / 6, otroListon[1] + ((ramaY[1] - otroListon[1]) * (indice + 0.5)) / 6 + 8)}"></i>`;
        });
      }
      if (cuentaId && !marcas['isla:fruto']) {
        const punto = puntos.fruto[Math.floor(azar() * puntos.fruto.length)];
        html += `<a class="fruto" href="isla.html?accion=fruto" style="${enElLienzo(punto[0], punto[1])}" aria-label="El fruto de hoy: tócalo para que caiga" title="El fruto de hoy"></a>`;
      }
      if (cuentaId) {
        puntos.secretos.forEach(secreto => {
          if (!(avance.rincones || {})[secreto[0]]) {
            html += `<a class="rincon" href="isla.html?accion=rincon&k=${secreto[0]}" style="${enElLienzo(secreto[1], secreto[2])}" aria-label="Algo se mueve por aquí"></a>`;
          }
        });
      }
      puntos.animales.forEach(animal => {
        html += `<i class="animalito a-${animal[0]}" style="${enElLienzo(animal[1], animal[2])}">${ANIMALITOS[animal[0]]}</i>`;
      });
      if (!QUIETO) {
        const claves = Object.keys(suPuntos.senderos);
        const otroClaves = Object.keys(DATOS.esp);
        const otroCuenta = hora >= 9 && hora < 19 ? 6 : 4;
        for (cuenta = 0; cuenta < otroCuenta; cuenta++) {
          const sendero = suPuntos.senderos[claves[Math.floor(azar() * claves.length)]];
          const desde = sendero[0];
          const hasta = sendero[sendero.length - 1];
          const clave = otroClaves[Math.floor(azar() * otroClaves.length)];
          html += `<i class="habitante" title="${escapa(DATOS.esp[clave][0])}" style="--x0:${((desde[0] / suPuntos.w) * 100).toFixed(1)}%;--y0:${((desde[1] / suPuntos.h) * 100).toFixed(1)}%;--x1:${((hasta[0] / suPuntos.w) * 100).toFixed(1)}%;--y1:${((hasta[1] / suPuntos.h) * 100).toFixed(1)}%;animation-duration:${(16 + azar() * 14).toFixed(0)}s;animation-delay:-${(azar() * 12).toFixed(0)}s;background-image:url(img/criaturas/b-${clave}.webp)${hasta[0] < desde[0] ? ';--giro:-1' : ''}"></i>`;
        }
      }
      if (cuentaId && partida.pets.length) {
        html += `<span class="mi-cria" style="${enElLienzo(puntos.casa[0], puntos.casa[1])}" title="${escapa(mitpetActivo().name)} te espera">${imagenDe('activa', 48, `${mitpetActivo().name} junto a Tu casa`, ' data-expr="happy"')}</span>`;
      }
      if (HOY.getDay() === 0 || HOY.getDay() === 6) {
        [
          [560, 455],
          [330, 565],
        ].forEach(cada => {
          html += `<a class="puesto" href="curiosidades.html?en=coralina-baul-de-las-mareas" style="${enElLienzo(cada[0], cada[1])}" aria-label="El Capitán Ancla vino de Ciudad Coralina con su baúl: ver las curiosidades" title="El baúl del Capitán Ancla, solo en fin de semana">${DIBUJO_DEL_PUESTO}</a>`;
        });
      }
      const fiestas = fiestasDeLaFecha();
      if (fiestas.length) {
        const fiesta = fiestas[0][0];
        const otroTexto = /navidad|invierno|posada|nieve|reyes/.test(fiesta)
          ? 'nieve'
          : /muert|ofrenda|hallow/.test(fiesta)
            ? 'ofrenda'
            : /faro|luna|linterna/.test(fiesta)
              ? 'faroles'
              : 'picado';
        html += `<i class="fiesta-esc fe-${otroTexto} isla-fiesta" title="Hoy: ${escapa(fiestas[0][1])}"></i>`;
      }
      const datos = {
        mercado: 1,
        boutique: 1,
        bazar: 1,
        pinceles: 1,
        banco: 1,
      };
      Object.keys(suPuntos.puertas).forEach(clave => {
        const puerta = suPuntos.puertas[clave];
        if (datos[clave]) {
          const texto =
            clave === 'banco'
              ? hora >= 8 && hora < 20
                ? 'Abierto'
                : 'Cajero 24 h'
              : clave === 'bazar' && !hayBazar()
                ? 'Hoy no vino'
                : cumple
                  ? '¡Llegó mercancía!'
                  : 'Abierto';
          html += `<span class="estado-t${/mercancía/.test(texto) ? ' nuevo' : ''}" style="${enElLienzo(puerta[0] - 14, puerta[1] - 78)}">${texto}</span>`;
        }
        if (RINCONES_DE_ANTES[clave]) {
          html += `<span class="rot-isla" style="${enElLienzo(puerta[0], puerta[1] + 4)}">${RINCONES_DE_ANTES[clave]}</span>`;
        }
      });
      lienzo.insertAdjacentHTML('beforeend', html);
      if (!QUIETO) {
        islaM.insertAdjacentHTML(
          'beforeend',
          `<i class="nube-i n1"></i><i class="nube-i n2"></i><i class="hojas-pp h1">${DIBUJO_DE_LA_RAMA}</i><i class="hojas-pp h2">${DIBUJO_DE_LA_RAMA}</i>`,
        );
        function ponLosRotulos(evento) {
          const recuadro = islaM.getBoundingClientRect();
          islaM.style.setProperty('--px', (((evento.clientX - recuadro.left) / recuadro.width) * 2 - 1).toFixed(3));
          islaM.style.setProperty('--py', (((evento.clientY - recuadro.top) / recuadro.height) * 2 - 1).toFixed(3));
        }
        islaM.addEventListener('pointermove', ponLosRotulos, {
          passive: true,
        });
        addEventListener(
          'scroll',
          () => {
            const recuadro = islaM.getBoundingClientRect();
            islaM.style.setProperty('--py', Math.max(-1, Math.min(1, -(recuadro.top / (innerHeight || 1)))).toFixed(3));
          },
          {
            passive: true,
          },
        );
      }
      pintaLosRetratos();
      const miCria = busca('.mi-cria', lienzo);
      if (miCria && !QUIETO) {
        todos('map[name=m-isla] area').forEach(elemento => {
          elemento.addEventListener('click', evento => {
            if (evento.detail !== 0 && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !islaM.dataset.yendo) {
              const lista = (elemento.dataset.orig || elemento.coords).split(',').map(Number);
              evento.preventDefault();
              islaM.dataset.yendo = '1';
              miCria.classList.add('anda');
              miCria.style.left = `${((lista[0] + lista[2]) / 2 / suPuntos.w) * 100}%`;
              miCria.style.top = `${(lista[3] / suPuntos.h) * 100}%`;
              setTimeout(() => {
                location.href = elemento.getAttribute('href');
              }, 620);
            }
          });
        });
      }
      addEventListener('pageshow', evento => {
        if (evento.persisted) {
          delete islaM.dataset.yendo;
          if (miCria) {
            miCria.classList.remove('anda');
            miCria.style.cssText = enElLienzo(puntos.casa[0], puntos.casa[1]);
          }
        }
      });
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
      let lista = null;
      islaM.addEventListener('pointerdown', evento => {
        if (!!islaM.classList.contains('zoom') && evento.pointerType !== 'touch') {
          lista = [evento.clientX, evento.clientY, islaM.scrollLeft, islaM.scrollTop, 0];
        }
      });
      addEventListener(
        'pointermove',
        evento => {
          if (lista) {
            const dx = evento.clientX - lista[0];
            const dy = evento.clientY - lista[1];
            if (Math.abs(dx) + Math.abs(dy) > 6) {
              lista[4] = 1;
            }
            islaM.scrollLeft = lista[2] - dx;
            islaM.scrollTop = lista[3] - dy;
          }
        },
        {
          passive: true,
        },
      );
      addEventListener('pointerup', () => {
        if (lista && lista[4]) {
          islaM.dataset.arrastro = '1';
          setTimeout(() => {
            delete islaM.dataset.arrastro;
          }, 60);
        }
        lista = null;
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
  }
}

export function pintaElDiaEnElCentro() {
  const islaDyn = busca('#isla-dyn');
  if (!!islaDyn && !islaDyn.dataset.listo) {
    islaDyn.dataset.listo = '1';
    const clave = estacion();
    const datos = {
      invierno: 'Invierno: la copa amaneció nevada',
      primavera: 'Primavera: el árbol está en flor',
      verano: 'Verano: el árbol está cargado de frutos',
      otono: 'Otoño: la copa se puso dorada',
    };
    const marcas = cuentaId ? marcasDeHoy('explora') : {};
    if (cuentaId) {
      cumpleDeseos();
    }
    islaDyn.innerHTML = `<p class="fila isla-barra"><button type="button" class="btn chico" id="isla-zoom" aria-pressed="false">Acercar</button><a class="btn chico verde" href="arbol.html">${signo('arbol')} Entrar al árbol</a><a class="btn chico azul" href="mirador.html">${signo('mapa')} Mirador</a><a class="btn chico" href="tiendas.html">${signo('bolsa')} Tiendas</a>${cuentaId ? `<a class="btn chico azul${marcas['pesca:isla'] ? ' hecho' : ''}" href="isla.html?accion=manantial">${signo('gota')} Manantial${marcas['pesca:isla'] ? ' (mañana)' : ''}</a><a class="btn chico${marcas['isla:playa'] ? ' hecho' : ''}" href="isla.html?accion=playa">${signo('estrella')} Playa${marcas['isla:playa'] ? ' (mañana)' : ''}</a>` : ''}</p><p class="isla-susurro"><b>El árbol susurra:</b> «${escapa(susurroDeHoy())}»</p><p class="isla-nota">${escapa(datos[clave])}${cuentaId ? ` · tu rama tiene ${frutosDelArbol()}${frutosDelArbol() === 1 ? ' farolito' : ' farolitos'}` : ''}</p>`;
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
      html += `<div class="caja" id="rama"><h2>Tu rama</h2><div class="in"><p>Tu rama tiene <b>${cuenta}</b> ${cuenta === 1 ? 'farolito' : 'farolitos'}: uno por cada medalla ganada y por cada deseo cumplido. Se ven colgados en el Centro de Mitopía.</p><p class="arbol-rama">${new Array(Math.min(cuenta, 24) + 1).join('<i class="farolito fijo"></i>')}${cuenta ? '' : '<span class="mini">Aún no hay farolitos. Gana tu primera medalla en el <a href="pasaporte.html">Pasaporte</a>.</span>'}</p><h3>Listones de deseos</h3>${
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
      html += `<div class="caja"><h2>El fruto de hoy</h2><div class="in"><p>${marcas['isla:fruto'] ? 'Hoy ya recogiste tu fruto. Mañana madura otro.' : 'Hay un fruto maduro en la copa. <a class="btn chico verde" href="arbol.html?accion=fruto">Sacudir la rama</a>'} Llevas ${avance.frutos | 0} frutos.</p></div></div>`;
    }
    html += `<p class="fila"><a class="btn" href="regalo.html">${signo('regalo')} Regalo diario</a><a class="btn azul" href="mirador.html">${signo('mapa')} Subir al mirador</a><a class="btn gris" href="isla.html">Salir al Centro de Mitopía</a></p>`;
    arbolDyn.innerHTML = html;
  }
}

export function pintaMirador() {
  const miradorDyn = busca('#mirador-dyn');
  if (miradorDyn) {
    const visTie = (clasico() || {}).visTie || {};
    const claves = Object.keys(TIERRAS);
    let cuenta = 0;
    let html = '<div class="mirador"><i class="mir-sol"></i><div class="mir-mar"></div><div class="mir-islas">';
    claves.forEach((clave, indice) => {
      const si = !!visTie[clave];
      if (si) {
        cuenta++;
      }
      html += si
        ? `<a class="mir-isla f${indice % 3}" href="${paginaDeTierra(clave)}"><img src="${dibujoDeTierra(clave)}" width="96" height="54" loading="lazy" alt=""><b>${escapa(TIERRAS[clave])}</b></a>`
        : `<span class="mir-isla f${indice % 3} lejos" title="Una tierra que aún no visitas"><i></i><b>¿?</b></span>`;
    });
    html += `</div><i class="mir-baranda"></i></div><p class="centro">Desde aquí distingues <b>${cuenta}</b> de ${claves.length} tierras. Las que aún no visitas se pierden en la bruma: viaja a ellas desde el <a href="mapa.html">mapa del mundo</a>.</p><p class="fila"><a class="btn" href="cielo.html">${signo('estrella')} Mirar el cielo</a><a class="btn gris" href="arbol.html">Bajar</a></p>`;
    miradorDyn.innerHTML = html;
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
