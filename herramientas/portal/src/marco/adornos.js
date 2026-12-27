/* Detalles de todas las páginas: globos con explicación, «me gusta», contadores que suben, tablas que se deslizan, el
   puente con la app y lo que mide cuánto tardan en cargar y en responder. */
import { cuantoFaltaHoy } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { claveDeRetrato, mascotaDePapel, retrato } from '../mitpet/retrato.js';
import { almacen } from '../nucleo/almacen.js';
import { avisoDeLaPagina, versionNueva } from '../nucleo/avisos.js';
import { marcaElPase } from '../nucleo/direccion.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { consulta, cuerpo, DATOS, PAGINA, QUIETO } from '../nucleo/pagina.js';
import { icono } from '../partida/objetos.js';
import { mitpetActivo, partida } from '../partida/partida.js';

export function meGustas() {
  todos('.meg[data-post]').forEach(elemento => {
    const post = elemento.dataset.post;
    const texto = 2 + Math.floor(azarDe(`mg${post}`)() * 8);
    const leGusta = cuentaId && partida.clasico.megusta[post];
    busca('span', elemento).textContent = texto + (leGusta ? 1 : 0);
    if (leGusta) {
      elemento.classList.add('si');
    }
    elemento.addEventListener('click', () => {
      if (!cuentaId) {
        avisoDeLaPagina('Entra con tu cuenta para dar «me gusta».', true);
        return;
      }
      marcaElPase(location.pathname, 'megusta');
      location.href = `${location.pathname.split('/').pop()}?accion=megusta&post=${encodeURIComponent(post)}`;
    });
  });
}

export function puenteConLaApp() {
  const app = window.MitopiaApp;
  if (app) {
    try {
      if (app.colorBarra) {
        app.colorBarra(getComputedStyle(cuerpo).getPropertyValue('--borde').trim() || '#6b4fd8');
      }
    } catch (error) {}
    if (cuentaId) {
      try {
        const mitpet = mitpetActivo();
        if (app.widget && mitpet) {
          const datos = {
            nombre: mitpet.name,
            especie: (DATOS.esp[mitpet.species] || [''])[0],
            needs: mitpet.needs,
            t: partida.last,
            monedas: partida.coins,
            diarias: cuantoFaltaHoy(),
          };
          const texto = 'mitopia_widget_k';
          const clave = claveDeRetrato(mitpet, {
            expr: 'happy',
            pose: 'stand',
          });
          if (almacen.raw(texto) !== clave) {
            retrato(mitpet, {
              expr: 'happy',
              pose: 'stand',
            }).then(respuesta => {
              const imagen = new Image();
              imagen.onload = () => {
                try {
                  const lienzo = document.createElement('canvas');
                  lienzo.width = lienzo.height = 160;
                  lienzo.getContext('2d').drawImage(imagen, 0, 0, 160, 160);
                  app.widget(JSON.stringify(datos), lienzo.toDataURL('image/png'));
                  localStorage.setItem(texto, clave);
                } catch (error) {
                  app.widget(JSON.stringify(datos), '');
                }
              };
              imagen.src = respuesta;
            });
          } else {
            app.widget(JSON.stringify(datos), '');
          }
        }
      } catch (error) {}
    }
  }
}

export function ponElContador(elemento) {
  const contador = busca('#contador');
  if (contador) {
    contador.innerHTML = `000000${elemento}`
      .slice(-6)
      .split('')
      .map(parte => `<i><b style="--d:${parte}">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</b></i>`)
      .join('');
    contador.setAttribute('aria-label', `${elemento} visitas`);
  }
}

export function globoDeAyuda() {
  const recuadro = document.createElement('div');
  recuadro.id = 'globito';
  recuadro.setAttribute('role', 'tooltip');
  recuadro.hidden = true;
  cuerpo.appendChild(recuadro);
  let globo = null;
  function quitaElGlobo(evento) {
    const cercano = evento.target.closest && evento.target.closest('[title],[data-ayuda]');
    if (!!cercano && !cercano.closest('#comp')) {
      if (cercano.title) {
        cercano.dataset.ayuda = cercano.title;
        cercano.removeAttribute('title');
      }
      const ayuda = cercano.dataset.ayuda;
      if (ayuda) {
        globo = cercano;
        recuadro.textContent = ayuda;
        recuadro.hidden = false;
        const delEnlace = cercano.getBoundingClientRect();
        const ancho = recuadro.offsetWidth;
        recuadro.style.left = `${Math.max(4, Math.min(innerWidth - ancho - 4, delEnlace.left + delEnlace.width / 2 - ancho / 2))}px`;
        recuadro.style.top = `${(delEnlace.top > 48 ? delEnlace.top - recuadro.offsetHeight - 8 : delEnlace.bottom + 8) + scrollY}px`;
      }
    }
  }
  function fin(hora) {
    if (globo && (!hora.relatedTarget || !globo.contains(hora.relatedTarget))) {
      recuadro.hidden = true;
      globo = null;
    }
  }
  document.addEventListener('mouseover', quitaElGlobo, {
    passive: true,
  });
  document.addEventListener('focusin', quitaElGlobo);
  document.addEventListener('mouseout', fin, {
    passive: true,
  });
  document.addEventListener('focusout', fin);
  addEventListener(
    'scroll',
    () => {
      recuadro.hidden = true;
    },
    {
      passive: true,
    },
  );
}

export function mideLaCarga() {
  try {
    let cuenta = 0;
    let saltos = 0;
    new PerformanceObserver(respuesta => {
      respuesta.getEntries().forEach(cada => {
        cuenta = cada.startTime;
      });
    }).observe({
      type: 'largest-contentful-paint',
      buffered: true,
    });
    new PerformanceObserver(versiones => {
      versiones.getEntries().forEach(cada => {
        if (!cada.hadRecentInput) {
          saltos += cada.value;
        }
      });
    }).observe({
      type: 'layout-shift',
      buffered: true,
    });
    let yaEsta = false;
    function quitala() {
      if (!yaEsta && !!cuenta) {
        yaEsta = true;
        const vit = almacen.get('mitopia_vit', {}) || {};
        const texto = (location.pathname.split('/').pop() || 'index.html')
          .replace(/-(\d+|[a-z]+-\d+)\.html$/, '-*.html')
          .replace(/^(region|juego)-.*$/, '$1-*.html');
        const lista = vit[texto] || [0, 0, 0];
        lista[0]++;
        lista[1] += cuenta;
        lista[2] += saltos;
        if (lista[0] > 300) {
          lista[1] = (lista[1] / lista[0]) * 100;
          lista[2] = (lista[2] / lista[0]) * 100;
          lista[0] = 100;
        }
        vit[texto] = lista;
        almacen.set('mitopia_vit', vit);
        window.__vit = [cuenta, saltos];
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        quitala();
      }
    });
    addEventListener('pagehide', quitala);
    setTimeout(quitala, 4000);
  } catch (error) {}
}

export function vigilaLaVersion() {
  const serviceWorker = navigator.serviceWorker;
  if (!!serviceWorker && !!serviceWorker.controller) {
    serviceWorker.addEventListener('controllerchange', versionNueva);
  }
}

export function dibujaElAviso() {
  const aviso = busca('#aviso');
  if (!!aviso && !aviso.hidden && !busca('.mo', aviso)) {
    const esMalo = aviso.classList.contains('mal');
    aviso.classList.add('con-dibujo');
    aviso.insertAdjacentHTML('afterbegin', mascotaDePapel(esMalo ? 'pip' : 'nebulo', esMalo ? 1 : 3, 44));
  }
}

export function dibujaLaGuia() {
  if (PAGINA === 'guia') {
    todos('#contenido ol>li').forEach((elemento, indice) => {
      if (!busca('.mo', elemento)) {
        elemento.insertAdjacentHTML(
          'afterbegin',
          `<span class="vin">${mascotaDePapel(['nebulo', 'pelusi', 'rulito', 'chispita', 'pompon', 'pip'][indice % 6], indice % 5, 64)}<span class="paso-n">${indice + 1}</span></span>`,
        );
      }
    });
  }
}

export function pantallaDeArranque() {
  const cumple = consulta.get('arranque') === '1';
  if ((!!window.MitopiaApp || !!cumple) && !QUIETO) {
    try {
      if (!cumple && sessionStorage.getItem('mitopia_arr')) {
        return;
      }
      sessionStorage.setItem('mitopia_arr', '1');
    } catch (error) {}
    cuerpo.insertAdjacentHTML(
      'beforeend',
      '<div id="arranque" aria-hidden="true"><svg viewBox="0 0 420 120"><text x="210" y="84" text-anchor="middle">Mitopía</text></svg></div>',
    );
    const arranque = busca('#arranque');
    setTimeout(() => {
      arranque.classList.add('fin');
    }, 1500);
    setTimeout(() => {
      arranque.remove();
    }, 2000);
  }
}

export function recuerdaLoQueComio(respuesta, datos) {
  sessionStorage.setItem('mitopia_comio', datos.get('comida') || '');
}

export function comeEnElAviso() {
  let clave;
  const aviso = busca('#aviso');
  if (!!aviso && !aviso.hidden && !consulta.get('accion')) {
    try {
      clave = sessionStorage.getItem('mitopia_comio');
      sessionStorage.removeItem('mitopia_comio');
    } catch (error) {}
    if (!!clave && !!DATOS.com[clave]) {
      aviso.insertAdjacentHTML(
        'beforeend',
        `<span class="come" role="img" aria-label="${escapa(DATOS.com[clave][0])}: entera, mordida y migas">${icono('com', clave, 40)}<i class="migas-c"></i></span>`,
      );
    }
  }
}

export function mideLaRespuesta() {
  try {
    let cuenta = 0;
    new PerformanceObserver(tabla => {
      tabla.getEntries().forEach(cada => {
        if (cada.duration > cuenta) {
          cuenta = cada.duration;
        }
      });
    }).observe({
      type: 'event',
      buffered: true,
      durationThreshold: 16,
    });
    function revisa() {
      if (cuenta) {
        const inp = almacen.get('mitopia_inp', {}) || {};
        const texto = (location.pathname.split('/').pop() || 'index.html').replace(
          /^(region|juego|boutique)-.*$/,
          '$1-*.html',
        );
        const lista = inp[texto] || [0, 0, 0];
        lista[0]++;
        lista[1] += cuenta;
        lista[2] = Math.max(lista[2], cuenta);
        inp[texto] = lista;
        almacen.set('mitopia_inp', inp);
        cuenta = 0;
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        revisa();
      }
    });
    addEventListener('pagehide', revisa);
  } catch (error) {}
}

export function tablasQueSeDeslizan() {
  todos('table.tabla').forEach(elemento => {
    const padre = elemento.parentNode;
    if (!!padre && !padre.classList.contains('tabla-rueda') && !(elemento.scrollWidth <= padre.clientWidth + 1)) {
      const recuadro = document.createElement('div');
      recuadro.className = 'tabla-rueda';
      recuadro.tabIndex = 0;
      recuadro.setAttribute('role', 'region');
      recuadro.setAttribute('aria-label', 'Tabla: desliza hacia los lados para verla completa');
      padre.insertBefore(recuadro, elemento);
      recuadro.appendChild(elemento);
    }
  });
}
