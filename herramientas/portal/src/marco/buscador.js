import { surtido } from '../economia/surtido.js';
import { guardaRetrato, leeRetrato } from '../mitpet/almacen-de-retratos.js';
import { vacio } from '../mitpet/fichas.js';
import { mascotaDePapel } from '../mitpet/retrato.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { consulta, cuerpo, DATOS, nombreDeRango } from '../nucleo/pagina.js';
import { icono, nivelPorNombre, pedazoDe, RAREZAS } from '../partida/objetos.js';

export function catalogoCompleto() {
  if (DATOS.__cat) {
    return DATOS.__cat;
  }
  function normaliza(mitpet) {
    for (const clave in mitpet.acc) {
      DATOS.mete(clave, mitpet.acc[clave]);
    }
    DATOS.bazar = mitpet.bazar;
    DATOS.mision = mitpet.mision;
    DATOS.idx = mitpet.idx;
    DATOS.pags = mitpet.pags;
    return true;
  }
  DATOS.__cat = leeRetrato(`cat:${DATOS.ver}`).then(respuesta => {
    if (respuesta && typeof respuesta == 'string') {
      try {
        DATOS.__catIdb = 1;
        return normaliza(JSON.parse(respuesta));
      } catch (error) {}
    }
    return new Promise(listo => {
      try {
        for (
          var texto = atob(DATOS.cat), octetos = new Uint8Array(texto.length), cuenta = 0;
          cuenta < texto.length;
          cuenta++
        ) {
          octetos[cuenta] = texto.charCodeAt(cuenta);
        }
        new Response(new Blob([octetos]).stream().pipeThrough(new DecompressionStream('gzip')))
          .json()
          .then(respuesta => {
            try {
              guardaRetrato(`cat:${DATOS.ver}`, JSON.stringify(respuesta));
            } catch (error) {}
            listo(normaliza(respuesta));
          })
          .catch(() => {
            listo(false);
          });
      } catch (error) {
        listo(false);
      }
    });
  });
  return DATOS.__cat;
}

const resultados = [];

export function pintaBuscar() {
  const buscarDyn = busca('#buscar-dyn');
  if (buscarDyn) {
    const texto = String(consulta.get('q') || '').trim();
    const donde = consulta.get('en') || 'todo';
    const elemento = busca('#q');
    const en = busca('#en');
    if (elemento) {
      elemento.value = texto;
    }
    if (en) {
      en.value = donde;
    }
    cuerpo.classList.add('cur-lupa');
    if (texto.length < 2 && donde === 'todo') {
      buscarDyn.innerHTML =
        '<p class="centro">Escribe al menos 2 letras. Por ejemplo: <a href="buscar.html?q=corona">corona</a>, <a href="buscar.html?q=pastel">pastel</a>, <a href="buscar.html?q=dorado">dorado</a>.</p>';
      return;
    }
    buscarDyn.innerHTML = '<p class="centro"><span class="andar"></span><br>Buscando…</p>';
    const otroTexto = String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const ahora = performance.now();
    catalogoCompleto().then(respuesta => {
      if (!respuesta) {
        buscarDyn.innerHTML = '<div class="aviso mal">Este navegador no pudo abrir la base de datos.</div>';
        return;
      }
      return buscaEnElIndice(otroTexto, donde).then(mitpet => {
        let html = '';
        let numero = 0;
        function sinAcentos(uno, otro) {
          return (
            surtido.enlaces('acc', otro) ||
            (uno === 'g:arbol'
              ? '<a href="misterio.html">Reliquia del misterio del Gran Árbol</a>'
              : 'Premio especial (explora, adviento o rueda)')
          );
        }
        function renglon(dibujo, texto, enlace) {
          if (texto && ((numero += texto.length), !!texto.length)) {
            const cuantos = resultados.length;
            resultados.push([texto, enlace]);
            html += `<div class="caja"><h2>${dibujo} (${texto.length})</h2><div class="in"><table class="tabla fichas">${texto.slice(0, 20).map(enlace).join('')}</table>${texto.length > 20 ? `<p class="centro"><button type="button" class="chico azul mas-res" data-k="${cuantos}" data-n="20">Ver 20 más (quedan ${texto.length - 20})</button></p>` : ''}</div></div>`;
          }
        }
        resultados.length = 0;
        renglon('Accesorios', mitpet.acc, id => {
          const objeto = DATOS.acc[id];
          return `<tr><td class="c">${icono('acc', id, 40)}</td><td><b><a href="${surtido.ficha('acc', id)}">${escapa(objeto[0])}</a></b><br><small>${escapa(nombreDeRango(objeto[1]))} · <span class="rz rz${nivelPorNombre(objeto[3])}">${escapa(objeto[3])}</span></small></td><td class="n">${objeto[2] > 0 && !objeto[5] ? `${miles(objeto[2])} MP` : '—'}</td><td>${sinAcentos(objeto[6], id)}</td></tr>`;
        });
        renglon('Comidas', mitpet.com, clave => {
          const objeto = DATOS.com[clave];
          return `<tr><td class="c">${icono('com', clave, 40)}</td><td><b><a href="${surtido.ficha('com', clave)}">${escapa(objeto[0])}</a></b></td><td class="n">${miles(objeto[5])} MP</td><td>${DATOS.platoDe && DATOS.platoDe[clave] ? `<a href="${DATOS.platoDe[clave]}.html">${escapa(DATOS.platos[DATOS.platoDe[clave]][0])}</a> · ${RAREZAS[pedazoDe(clave).tier]}` : surtido.enlaces('com', clave) || 'Premio especial'}</td></tr>`;
        });
        renglon('Pinceles', mitpet.pin, id => {
          const objeto = DATOS.pin[id];
          return `<tr><td class="c">${icono('pin', id, 40)}</td><td><b><a href="${surtido.ficha('pin', id)}">${escapa(objeto[0])}</a></b></td><td class="n">${miles(objeto[1])} MP</td><td>${surtido.enlaces('pin', id)}</td></tr>`;
        });
        renglon(
          'Especies',
          mitpet.esp,
          especie =>
            `<tr><td class="c">${mascotaDePapel(especie, 0, 40)}</td><td><a href="especies.html#${especie}">${escapa(DATOS.esp[especie][0])}</a></td><td colspan="2">${escapa(DATOS.esp[especie][1])}</td></tr>`,
        );
        renglon('Páginas', mitpet.pag, clave => {
          const pagina = DATOS.pags[clave];
          return `<tr><td colspan="4"><a href="${pagina[0]}">${escapa(pagina[1])}</a></td></tr>`;
        });
        buscarDyn.innerHTML = `<p class="centro" id="buscar-res">${miles(numero)} resultado${numero === 1 ? '' : 's'}${texto ? ` para «<b>${escapa(texto)}</b>»` : ''} <span class="nota">(${Math.round(performance.now() - ahora)} ms)</span></p>${html || vacio('pip', 4, 'No encontramos nada. Prueba con otra palabra.')}`;
        todos('.mas-res', buscarDyn).forEach(elemento => {
          elemento.addEventListener('click', () => {
            const resultado = resultados[+elemento.dataset.k];
            let numero = +elemento.dataset.n;
            const previousElementSibling = elemento.parentNode.previousElementSibling;
            previousElementSibling.insertAdjacentHTML(
              'beforeend',
              resultado[0]
                .slice(numero, numero + 20)
                .map(resultado[1])
                .join(''),
            );
            numero += 20;
            elemento.dataset.n = numero;
            if (numero >= resultado[0].length) {
              elemento.parentNode.remove();
            } else {
              elemento.textContent = `Ver 20 más (quedan ${resultado[0].length - numero})`;
            }
          });
        });
      });
    });
  }
}

function buscaEnElIndice(texto, tipo) {
  const tabla = {};
  const partes = texto.split(/[^a-z0-9]+/).filter(parte => parte.length > 1);
  ['acc', 'com', 'pin', 'esp', 'pag'].forEach(clave => {
    if (tipo === 'todo' || tipo === clave) {
      const lista = DATOS.idx[clave] || [];
      if (!texto) {
        tabla[clave] = lista.map(uno => uno[0]);
        return;
      }
      DATOS.pre = DATOS.pre || {};
      let previa = DATOS.pre[clave];
      if (!previa) {
        const otroTabla = {};
        lista.forEach((uno, indice) => {
          (uno[1].match(/[a-z0-9]{2,}/g) || []).forEach(clave => {
            if ((otroTabla[clave] = otroTabla[clave] || []).indexOf(indice) < 0) {
              otroTabla[clave].push(indice);
            }
          });
        });
        previa = DATOS.pre[clave] = Object.keys(otroTabla)
          .sort()
          .map(clave => [clave, otroTabla[clave]]);
      }
      if (!texto) {
        tabla[clave] = lista.map(uno => uno[0]);
        return;
      }
      const esteTabla = {};
      const otroLista = [];
      if (partes.length) {
        const parte = partes[0];
        for (var cuenta = 0, cuantos = previa.length; cuenta < cuantos;) {
          const otroClave = (cuenta + cuantos) >> 1;
          if (previa[otroClave][0] < parte) {
            cuenta = otroClave + 1;
          } else {
            cuantos = otroClave;
          }
        }
        for (; cuenta < previa.length && previa[cuenta][0].lastIndexOf(parte, 0) === 0; cuenta++) {
          previa[cuenta][1].forEach(clave => {
            if (!esteTabla[clave] && partes.every(parte => lista[clave][1].indexOf(parte) >= 0)) {
              esteTabla[clave] = 1;
              otroLista.push(lista[clave][0]);
            }
          });
        }
      }
      for (let otroCuenta = 0; otroCuenta < lista.length; otroCuenta++) {
        if (!esteTabla[otroCuenta] && lista[otroCuenta][1].indexOf(texto) >= 0) {
          otroLista.push(lista[otroCuenta][0]);
        }
      }
      tabla[clave] = otroLista;
    }
  });
  return Promise.resolve(tabla);
}

export function pintaLasRamasDelSitio() {
  const elementos = todos('#contenido .caja');
  const elemento = elementos[0];
  if (!!elemento && !busca('.ramas-sitio')) {
    let html = '<nav class="ramas-sitio" aria-label="Las ramas del sitio"><i class="as-copa"></i><ul>';
    elementos.forEach((elemento, indice) => {
      const titulo = busca('h2', elemento);
      if (titulo) {
        elemento.id = elemento.id || `rama-${indice}`;
        html += `<li class="${indice % 2 ? 'der' : 'izq'}"><a href="#${elemento.id}">${escapa(titulo.textContent)} <small>${todos('a', elemento).length}</small></a></li>`;
      }
    });
    elemento.insertAdjacentHTML('beforebegin', `${html}</ul><i class="as-tronco"></i></nav>`);
  }
}
