/* El Modo foto, las páginas para colorear y los fondos de pantalla. */
import { cuentaId } from '../cuenta/sesion.js';
import ESTUDIOS from '../datos/estudios-de-foto.json' with { type: 'json' };
import { pideDibujo } from '../mitpet/dibujante.js';
import { sinMitpets } from '../mitpet/fichas.js';
import { retrato } from '../mitpet/retrato.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { consulta, cuerpo, DATOS, dibujoDeTierra, TIERRAS } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { ADORNOS, dibujoDeAdorno, MARCOS, tomaLaFoto, traeImagen } from './foto-toma.js';

const GESTOS = [
  ['happy', 'Feliz'],
  ['proud', 'Orgullo'],
  ['naughty', 'Travesura'],
  ['shy', 'Pena'],
  ['focus', 'Concentración'],
  ['surprised', 'Sorpresa'],
  ['love', 'Amor'],
  ['sleep', 'Sueño'],
];
const POSES = [
  ['stand', 'De pie'],
  ['wave', 'Saludando'],
  ['jump', 'Saltando'],
  ['curl', 'Acurrucándose'],
];
const LADOS = [
  ['0.1', 'Izquierda'],
  ['0.5', 'Centro'],
  ['0.9', 'Derecha'],
];

const opcionesDe = pares => pares.map(uno => `<option value="${uno[0]}">${escapa(uno[1])}</option>`).join('');

function lista(id, rotulo, opciones) {
  return `<label>${rotulo} <select id="f-${id}">${opcionesDe(opciones)}</select></label>`;
}

/* El escenario: una de las tierras o uno de los estudios (estudios-de-foto.json). */
function escenarios() {
  const tierras = Object.keys(TIERRAS).map(clave => [clave, TIERRAS[clave]]);
  return `<label>Escenario <select id="f-esc"><optgroup label="Las tierras">${opcionesDe(tierras)}</optgroup><optgroup label="El estudio">${opcionesDe(ESTUDIOS)}</optgroup></select></label>`;
}

function dibujoDelEscenario(cual) {
  return TIERRAS[cual] ? dibujoDeTierra(cual).replace('-480', '-2x') : `img/foto/${cual}.webp`;
}

/* Fichas con dibujo: de una sola (radio) o de varias (checkbox). */
function fichas(rotulo, nombre, tipo, opciones) {
  return `<fieldset class="foto-fichas"><legend>${rotulo}</legend>${opciones
    .map(
      ([valor, dice, dibujo], indice) =>
        `<label title="${escapa(dice)}"><input type="${tipo}" name="${nombre}" value="${valor}"${tipo === 'radio' && !indice ? ' checked' : ''}><span>${dibujo ? `<img src="${dibujo}" alt="${escapa(dice)}" width="64" height="64" loading="lazy" decoding="async">` : escapa(dice)}</span></label>`,
    )
    .join('')}</fieldset>`;
}

export function pintaFoto() {
  const fotoDyn = busca('#foto-dyn');
  if (!fotoDyn) {
    return;
  }
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(fotoDyn, 'tomarle fotos a tu Mitpet');
    return;
  }
  if (!partida.pets.length) {
    fotoDyn.innerHTML = sinMitpets();
    return;
  }
  const mitpet = mitpetActivo();
  const marcos = Object.keys(MARCOS).map(clave => [clave, MARCOS[clave].nombre, `img/foto/marco-${clave}.webp`]);
  const adornos = ADORNOS.map(([id, nombre]) => [id, nombre, dibujoDeAdorno(id)]);
  fotoDyn.innerHTML = `<form class="fila centro" id="f-form">${escenarios()}${lista('ges', 'Gesto', GESTOS)}${lista('pos', 'Pose', POSES)}${lista('lado', 'Lado', LADOS)}${fichas('Marco', 'marco', 'radio', [['', 'Sin marco']].concat(marcos))}${fichas('Adornos', 'adorno', 'checkbox', adornos)}</form><canvas id="f-lienzo" width="1280" height="640" class="foto-lienzo" role="img" aria-label="Vista previa de la foto"></canvas><p class="centro"><button type="button" class="verde-b" id="f-guarda">${signo('cuadro')} Guardar foto</button></p>${partida.pets.length > 1 ? '<p class="centro">¿Quieres a todos juntos? Haz el <a href="criaturas.html#retrato-de-familia">retrato de familia</a>.</p>' : ''}`;
  const formulario = busca('#f-form');
  const lienzo = busca('#f-lienzo');
  let cuenta = 0;
  function pinta() {
    const vuelta = ++cuenta;
    const marco = busca('[name=marco]:checked', formulario).value;
    const puestos = ADORNOS.filter(adorno => busca(`[name=adorno][value=${adorno[0]}]`, formulario).checked);
    const gesto = {
      expr: busca('#f-ges').value,
      pose: busca('#f-pos').value,
    };
    Promise.all([
      traeImagen(dibujoDelEscenario(busca('#f-esc').value)),
      retrato(mitpet, gesto).then(respuesta => traeImagen(respuesta || `img/especies/${mitpet.species}.webp`)),
      marco ? traeImagen(`img/foto/marco-${marco}.webp`) : null,
      Promise.all(puestos.map(adorno => traeImagen(dibujoDeAdorno(adorno[0])))),
    ]).then(([paisaje, suRetrato, dibujoDelMarco, dibujos]) => {
      if (vuelta !== cuenta) {
        return;
      }
      tomaLaFoto(
        lienzo,
        {
          paisaje,
          mitpet: suRetrato,
          lugar: +busca('#f-lado').value,
          adornos: puestos.map((adorno, indice) => [adorno, dibujos[indice]]).filter(uno => uno[1]),
        },
        marco,
        dibujoDelMarco,
      );
      lienzo.dataset.listo = vuelta;
    });
  }
  formulario.addEventListener('change', pinta);
  pinta();
  busca('#f-guarda').addEventListener('click', () => {
    try {
      lienzo.toBlob(dibujo => {
        if (!dibujo) {
          return avisoDeLaPagina('No se pudo guardar la foto.', true);
        }
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(dibujo);
        enlace.download = `foto-${busca('#f-esc').value}.png`;
        cuerpo.appendChild(enlace);
        enlace.click();
        enlace.remove();
        avisoDeLaPagina('Foto guardada.');
      }, 'image/png');
    } catch (error) {
      avisoDeLaPagina('Este navegador no dejó guardar la foto.', true);
    }
  });
}

export function ponLaPoseSentada() {
  const fPos = busca('#f-pos');
  if (fPos && !busca('option[value=sit]', fPos)) {
    fPos.insertAdjacentHTML('beforeend', '<option value="sit">Descansando</option>');
  }
}

export function ponLasVistas() {
  const fPos = busca('#f-pos');
  if (fPos && !busca('#f-vis')) {
    fPos.parentNode.insertAdjacentHTML(
      'afterend',
      '<label>Vista <select id="f-vis"><option value="">De frente</option><option value="tres">Tres cuartos</option><option value="perfil">Perfil</option></select></label>',
    );
  }
}

export function pintaColorear() {
  const colorearDyn = busca('#colorear-dyn');
  if (colorearDyn) {
    const claves = Object.keys(DATOS.esp);
    const clave = consulta.get('e') && DATOS.esp[consulta.get('e')] ? consulta.get('e') : claves[0];
    colorearDyn.innerHTML = `<form class="fila centro no-imprime"><label for="col-e">Especie</label> <select id="col-e">${claves.map(especie => `<option value="${especie}"${especie === clave ? ' selected' : ''}>${escapa(DATOS.esp[especie][0])}</option>`).join('')}</select> <button type="button" class="btn chico azul" id="col-imp">Imprimir</button></form><div class="colorear-hoja" id="col-hoja" aria-live="polite"></div><p class="mini centro no-imprime">Se imprime solo el dibujo. Dibujos para colorear trazados de las ilustraciones de cada especie.</p>`;
    function carga() {
      const valor = busca('#col-e').value;
      const colHoja = busca('#col-hoja');
      colHoja.innerHTML = `<div class="col-caja"><span>Dibujando…</span></div><p class="colorear-nom">${escapa(DATOS.esp[valor][0])}</p>`;
      fetch(`img/colorear/${valor}.svg`)
        .then(respuesta => {
          if (!respuesta.ok) {
            throw new Error('Ese dibujo no llegó. Vuelve a intentarlo.');
          }
          return respuesta.text();
        })
        .then(texto => {
          texto = texto
            .replace(/<(linearGradient|radialGradient)[\s\S]*?<\/\1>/g, '')
            .replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"')
            .replace(/stop-color="[^"]*"/g, 'stop-color="#fff"')
            .replace(/\sopacity="[^"]*"/g, '')
            .replace(/<(ellipse|circle|path)[^>]*fill-opacity="[^"]*"[^>]*\/>/g, '');
          colHoja.innerHTML = `<div class="col-caja">${texto}</div><p class="colorear-nom">${escapa(DATOS.esp[valor][0])}</p>`;
          const svg = busca('svg', colHoja);
          if (svg) {
            svg.removeAttribute('width');
            svg.removeAttribute('height');
            svg.setAttribute('role', 'img');
            svg.setAttribute('aria-label', `Contorno de ${DATOS.esp[valor][0]} para colorear`);
          }
        })
        .catch(error => {
          MITOPIA_ESTADO.fallo(colHoja, error, {
            chica: true,
            alReintentar: carga,
          });
        });
    }
    busca('#col-e').addEventListener('change', carga);
    busca('#col-imp').addEventListener('click', () => {
      print();
    });
    carga();
  }
}

/* El nombre va en su propio letrero: escrito sobre el mapa se encimaba con los rótulos de los edificios. */
function ponElLetrero(pincel, nombre, centroX, centroY, letra) {
  pincel.font = `700 ${Math.round(letra)}px Fredoka, system-ui, sans-serif`;
  pincel.textAlign = 'center';
  pincel.textBaseline = 'middle';
  const ancho = pincel.measureText(nombre).width + letra * 1.6;
  const alto = letra * 1.7;
  pincel.beginPath();
  pincel.roundRect(centroX - ancho / 2, centroY - alto / 2, ancho, alto, alto / 2);
  pincel.fillStyle = '#fffaf0';
  pincel.fill();
  pincel.strokeStyle = '#3b2416';
  pincel.lineWidth = letra * 0.12;
  pincel.stroke();
  pincel.fillStyle = '#3b2416';
  pincel.fillText(nombre, centroX, centroY + letra * 0.06);
}

export function pintaFondos() {
  const fondosDyn = busca('#fondos-dyn');
  if (fondosDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(fondosDyn, 'hacer tu fondo de pantalla');
      return;
    }
    if (!partida.pets.length) {
      fondosDyn.innerHTML = sinMitpets();
      return;
    }
    const mitpet = mitpetActivo();
    const claves = Object.keys(TIERRAS).filter(clave => clave !== 'isla');
    fondosDyn.innerHTML = `<form class="fila centro"><label>Escenario <select id="fp-r"><option value="isla">Centro de Mitopía</option><option value="isla-n">Centro de Mitopía de noche</option>${claves.map(clave => `<option value="${clave}">${escapa(TIERRAS[clave])}</option>`).join('')}</select></label><label>Tamaño <select id="fp-t"><option value="1080x1920">Celular (1080 × 1920)</option><option value="1920x1080">Computadora (1920 × 1080)</option></select></label><button type="button" class="btn chico azul" id="fp-b">Descargar</button></form><div class="fondo-p"><canvas id="fp-c" width="1080" height="1920" role="img" aria-label="Vista previa de tu fondo de pantalla"></canvas></div>`;
    const fpC = busca('#fp-c');
    const pincel = fpC.getContext('2d');
    let cuenta = 0;
    const dibujo = pideDibujo({
      tipo: 'criatura',
      pet: JSON.parse(JSON.stringify(mitpet)),
      o: {
        expr: 'happy',
        pose: 'stand',
      },
    });
    function pinta() {
      const vuelta = ++cuenta;
      const [ancho, alto] = busca('#fp-t').value.split('x').map(Number);
      const valor = busca('#fp-r').value;
      const imagen = new Image();
      fpC.width = ancho;
      fpC.height = alto;
      fpC.dataset.listo = '';
      imagen.onload = imagen.onerror = () => {
        if (vuelta === cuenta) {
          const degradado = pincel.createLinearGradient(0, 0, 0, alto);
          degradado.addColorStop(0, '#bfe6ff');
          degradado.addColorStop(1, '#ffd6e6');
          pincel.fillStyle = degradado;
          pincel.fillRect(0, 0, ancho, alto);
          if (imagen.naturalWidth) {
            const tope = Math.max(ancho / imagen.naturalWidth, alto / imagen.naturalHeight);
            const suAncho = imagen.naturalWidth * tope;
            const suAlto = imagen.naturalHeight * tope;
            pincel.drawImage(imagen, (ancho - suAncho) / 2, (alto - suAlto) / 2, suAncho, suAlto);
          }
          dibujo.then(texto => {
            if (vuelta === cuenta) {
              const entero = Math.round(Math.min(ancho, alto) * 0.5);
              const centroX = ancho / 2;
              const lado = alto * (alto > ancho ? 0.7 : 0.64);
              function acaba() {
                ponElLetrero(pincel, mitpet.name, centroX, lado + entero * 0.6, entero * 0.13);
                fpC.dataset.listo = '1';
              }
              if (!texto) {
                acaba();
                return;
              }
              const imagen = new Image();
              imagen.onload = () => {
                pincel.fillStyle = '#0000002e';
                pincel.beginPath();
                pincel.ellipse(centroX, lado + entero * 0.46, entero * 0.3, entero * 0.05, 0, 0, 7);
                pincel.fill();
                pincel.drawImage(imagen, centroX - entero / 2, lado - entero / 2, entero, entero);
                acaba();
              };
              imagen.onerror = acaba;
              imagen.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(/width=/.test(texto.slice(0, 200)) ? texto : texto.replace('<svg', `<svg width="${entero}" height="${entero}"`))}`;
            }
          });
        }
      };
      imagen.src = valor.indexOf('isla') === 0 ? `img/${valor}-2x.webp` : `img/ciudad-${valor}-2x.webp`;
    }
    busca('#fp-r').addEventListener('change', pinta);
    busca('#fp-t').addEventListener('change', pinta);
    busca('#fp-b').addEventListener('click', () => {
      fpC.toBlob(
        boton => {
          if (boton) {
            const enlace = document.createElement('a');
            enlace.download = `mitopia-${busca('#fp-r').value}-${busca('#fp-t').value}.jpg`;
            enlace.href = URL.createObjectURL(boton);
            enlace.click();
            setTimeout(() => {
              URL.revokeObjectURL(enlace.href);
            }, 4000);
          }
        },
        'image/jpeg',
        0.9,
      );
    });
    pinta();
  }
}
