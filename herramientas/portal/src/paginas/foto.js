import { cuentaId } from '../cuenta/sesion.js';
import { pideDibujo } from '../mitpet/dibujante.js';
import { retrato } from '../mitpet/retrato.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { consulta, cuerpo, DATOS, DE_NOCHE, TIERRAS } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';

export function pintaFoto() {
  const fotoDyn = busca('#foto-dyn');
  if (fotoDyn) {
    if (!cuentaId || !partida.pets.length) {
      fotoDyn.innerHTML = `<p>${cuentaId ? '<a href="adoptar.html">Adopta un Mitpet</a>' : '<a href="entrar.html">Entra</a>'} para tomar fotos.</p>`;
      return;
    }
    const mitpet = mitpetActivo();
    const lista = [
      ['happy', 'Feliz'],
      ['proud', 'Orgullo'],
      ['naughty', 'Travesura'],
      ['shy', 'Pena'],
      ['focus', 'Concentración'],
      ['surprised', 'Sorpresa'],
      ['love', 'Amor'],
      ['sleep', 'Sueño'],
    ];
    const otroLista = [
      ['stand', 'De pie'],
      ['wave', 'Saludando'],
      ['jump', 'Saltando'],
      ['curl', 'Acurrucándose'],
    ];
    function carga(direccion, lista) {
      return `<label>${direccion[1]} <select id="f-${direccion[0]}">${lista.map(uno => `<option value="${uno[0]}">${escapa(uno[1])}</option>`).join('')}</select></label>`;
    }
    fotoDyn.innerHTML = `<form class="fila centro" id="f-form">${carga(['esc', 'Escenario'], [['isla', 'Centro de Mitopía']].concat(Object.keys(DATOS.reg).map(clave => [clave, DATOS.reg[clave][0]])))}${carga(['ges', 'Gesto'], lista)}${carga(['pos', 'Pose'], otroLista)}<label>Lado <select id="f-lado"><option value="0">Izquierda</option><option value="1">Centro</option><option value="2">Derecha</option></select></label></form><canvas id="f-lienzo" width="860" height="430" class="foto-lienzo" role="img" aria-label="Vista previa de la foto"></canvas><p class="centro"><button type="button" class="verde-b" id="f-guarda">${signo('cuadro')} Guardar foto</button></p>`;
    const fLienzo = busca('#f-lienzo');
    const pincel = fLienzo.getContext('2d');
    let cuenta = 0;
    function pinta() {
      const vuelta = ++cuenta;
      const valor = busca('#f-esc').value;
      const imagen = new Image();
      const otroImagen = new Image();
      let otroCuenta = 0;
      function acaba() {
        if (!(++otroCuenta < 2) && vuelta === cuenta) {
          pincel.clearRect(0, 0, 860, 430);
          try {
            const naturalWidth = imagen.naturalWidth;
            const naturalHeight = imagen.naturalHeight;
            let ancho = naturalWidth;
            let alto = naturalWidth / 2;
            if (alto > naturalHeight) {
              alto = naturalHeight;
              ancho = naturalHeight * 2;
            }
            pincel.drawImage(
              imagen,
              (naturalWidth - ancho) / 2,
              (naturalHeight - alto) * 0.55,
              ancho,
              alto,
              0,
              0,
              860,
              430,
            );
          } catch (error) {}
          const lugarX = [90, 330, 570][+busca('#f-lado').value];
          pincel.fillStyle = '#0000002e';
          pincel.beginPath();
          pincel.ellipse(lugarX + 100, 396, 62, 10, 0, 0, 7);
          pincel.fill();
          try {
            pincel.drawImage(otroImagen, lugarX, 200, 200, 200);
          } catch (error) {}
          fLienzo.dataset.listo = vuelta;
        }
      }
      imagen.onload = imagen.onerror = acaba;
      otroImagen.onload = otroImagen.onerror = acaba;
      imagen.src = valor === 'isla' ? 'img/isla.webp' : `img/regiones/${valor}${DE_NOCHE ? '-n' : ''}.webp`;
      retrato(mitpet, {
        expr: busca('#f-ges').value,
        pose: busca('#f-pos').value,
      }).then(respuesta => {
        otroImagen.src = respuesta || `img/especies/${mitpet.species}.svg`;
      });
    }
    todos('#f-form select').forEach(elemento => {
      elemento.addEventListener('change', pinta);
    });
    pinta();
    busca('#f-guarda').addEventListener('click', () => {
      try {
        fLienzo.toBlob(dibujo => {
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
}

export function ponLaPoseSentada() {
  const fPos = busca('#f-pos');
  if (fPos && !busca('option[value=sit]', fPos)) {
    fPos.insertAdjacentHTML('beforeend', '<option value="sit">Descansando</option>');
  }
}

export function ponLasVistas() {
  const fForm = busca('#f-form');
  const fPos = busca('#f-pos');
  if (!!fForm && !busca('#f-vis')) {
    fForm.insertAdjacentHTML(
      'beforeend',
      '<label>Vista <select id="f-vis"><option value="">De frente</option><option value="tres">Tres cuartos</option><option value="perfil">Perfil</option></select></label>',
    );
    busca('#f-vis').addEventListener('change', () => {
      fPos.dispatchEvent(new Event('change'));
    });
  }
}

export function pintaColorear() {
  const colorearDyn = busca('#colorear-dyn');
  if (colorearDyn) {
    const claves = Object.keys(DATOS.esp);
    const clave = consulta.get('e') && DATOS.esp[consulta.get('e')] ? consulta.get('e') : claves[0];
    colorearDyn.innerHTML = `<form class="fila centro no-imprime"><label for="col-e">Especie</label> <select id="col-e">${claves.map(otroClave => `<option value="${otroClave}"${otroClave === clave ? ' selected' : ''}>${escapa(DATOS.esp[otroClave][0])}</option>`).join('')}</select> <button type="button" class="btn chico azul" id="col-imp">Imprimir</button></form><div class="colorear-hoja" id="col-hoja" aria-live="polite"></div><p class="mini centro no-imprime">Se imprime solo el dibujo. Dibujos para colorear trazados de las ilustraciones de cada especie.</p>`;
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

export function pintaFondos() {
  const fondosDyn = busca('#fondos-dyn');
  if (fondosDyn) {
    if (!cuentaId || !partida.pets.length) {
      fondosDyn.innerHTML = `<p>${cuentaId ? '<a href="adoptar.html">Adopta un Mitpet</a>' : '<a href="entrar.html">Entra</a>'} para hacer tu fondo de pantalla.</p>`;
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
      const partes = busca('#fp-t').value.split('x');
      const parte = +partes[0];
      const otroParte = +partes[1];
      const valor = busca('#fp-r').value;
      const imagen = new Image();
      fpC.width = parte;
      fpC.height = otroParte;
      fpC.dataset.listo = '';
      imagen.onload = imagen.onerror = () => {
        if (vuelta === cuenta) {
          const degradado = pincel.createLinearGradient(0, 0, 0, otroParte);
          degradado.addColorStop(0, '#bfe6ff');
          degradado.addColorStop(1, '#ffd6e6');
          pincel.fillStyle = degradado;
          pincel.fillRect(0, 0, parte, otroParte);
          if (imagen.naturalWidth) {
            const tope = Math.max(parte / imagen.naturalWidth, otroParte / imagen.naturalHeight);
            const ancho = imagen.naturalWidth * tope;
            const alto = imagen.naturalHeight * tope;
            pincel.drawImage(imagen, (parte - ancho) / 2, (otroParte - alto) / 2, ancho, alto);
          }
          dibujo.then(texto => {
            if (vuelta === cuenta) {
              const entero = Math.round(Math.min(parte, otroParte) * 0.5);
              const centroX = parte / 2;
              const lado = otroParte * (otroParte > parte ? 0.66 : 0.64);
              function acaba() {
                pincel.fillStyle = '#fff';
                pincel.strokeStyle = '#3b2416';
                pincel.lineWidth = Math.max(6, parte / 180);
                pincel.font = `700 ${Math.round(entero * 0.13)}px Fredoka, system-ui, sans-serif`;
                pincel.textAlign = 'center';
                pincel.strokeText(mitpet.name, centroX, lado + entero * 0.62);
                pincel.fillText(mitpet.name, centroX, lado + entero * 0.62);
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
