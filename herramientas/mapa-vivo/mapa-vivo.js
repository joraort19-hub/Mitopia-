// Mitopía · mapas con profundidad: la ilustración de un mapa dibujada como un diorama vivo.
//
// La página marca su mapa con `data-vivo="<mapa>"` en la caja `.mapa`. Este archivo dibuja la ilustración en un
// lienzo WebGL2 puesto justo encima de la imagen de siempre, que se queda en su sitio: sigue recibiendo los toques
// y es lo que se ve si el lienzo no llega a encenderse. El lienzo le agrega:
//   · profundidad: cielo, colinas, suelo y lo que está de pie se desplazan apenas, cada plano a su paso, al mover
//     el ratón o inclinar el celular (y, si nadie lo mueve, con un vaivén lento);
//   · zonas vivas: el agua corre por su cauce, las copas y las banderas se mecen, los globos suben y bajan y pasan
//     pájaros por el cielo.
// El relieve y las zonas de cada mapa son dos imágenes de datos (img/vivo/<mapa>-relieve.webp y -zonas.webp) que
// arma herramientas/mapa-vivo/arma.py. En un aparato modesto, sin WebGL2 o con «menos movimiento», no hace nada.
(function () {
  'use strict';

  const CARPETA = 'img/vivo/';
  const NITIDEZ_MAXIMA = 2;          // pixeles del lienzo por pixel de pantalla, como mucho
  const ANCHO_MAXIMO = 1920;         // el lienzo nunca es más ancho que la ilustración más grande
  const CUADROS_EN_CALMA = 30;       // por segundo, mientras nadie mueve el mapa
  const SUAVIDAD = 5;                // qué tan pronto alcanza la inclinación a su destino (más es más rápido)
  const GRADOS_DE_INCLINACION = 22;  // inclinar el celular esto lleva el desplazamiento al tope
  const VAIVEN = { espera: 2.5, amplitud: 0.3, ritmo: [0.09, 0.07] }; // si nadie lo mueve: segundos de espera, tope y vueltas por segundo
  const VIGIA = { cuadros: 45, lento: 0.07, tolerados: 0.5 };          // si la mitad de los primeros cuadros tarda, se apaga
  const LENTO = 'mapa-vivo:lento';   // en sessionStorage: el aparato no pudo con el diorama, y no se insiste en esta visita al sitio
  const HORA = 3600;                 // el reloj del sombreador da la vuelta cada hora, para no perder precisión

  const VERTICES = `#version 300 es
in vec2 esquina;
out vec2 vLugar;
void main() {
  vLugar = vec2(esquina.x * 0.5 + 0.5, 0.5 - esquina.y * 0.5); // (0, 0) arriba a la izquierda, como la imagen
  gl_Position = vec4(esquina, 0.0, 1.0);
}`;

  const PINTURA = `#version 300 es
precision highp float;
in vec2 vLugar;
out vec4 color;
uniform sampler2D uMapa;     // la ilustración
uniform sampler2D uRelieve;  // rojo: profundidad · verde y azul: hacia dónde corre el agua
uniform sampler2D uZonas;    // rojo: agua · verde: lo que mece el viento · azul: lo que flota
uniform vec2 uInclina;       // de -1 a 1 en cada eje
uniform float uTiempo;       // segundos
uniform float uAspecto;      // ancho entre alto
uniform float uCielo;        // fracción del alto que es cielo; 0 si el mapa no tiene

// Todas las distancias van en anchos de mapa.
const float PIVOTE = 0.55;         // la profundidad que no se mueve: el suelo donde están los edificios
const float DESPLAZA = 0.022;      // lo que se corre el plano más cercano respecto al pivote
const float A_LO_ALTO = 0.6;       // el desplazamiento vertical, más corto que el horizontal
const float MARGEN = 0.06;         // junto a la orilla el desplazamiento se apaga, para no estirar el borde
const float MECIDA = 0.0017;
const float FLOTA = 0.0045;
const float CAUCE = 0.03;          // tramo que recorre la pintura del agua en cada ciclo
const float CICLOS = 0.35;         // ciclos del agua por segundo
const float ONDA = 0.0013;         // temblor del agua quieta
const float BRILLO = 0.22;         // destellos sobre el agua
const vec3 PLUMA = vec3(0.23, 0.14, 0.09);
const float PAJAROS = 3.0;
const float ALA = 0.011;
const float DESCANSO = 2.2;       // cada pájaro cruza y luego falta un rato: de cada vuelta, vuela 1 / DESCANSO

float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float ruido(vec2 p) {
  vec2 celda = floor(p), dentro = fract(p);
  dentro = dentro * dentro * (3.0 - 2.0 * dentro);
  return mix(mix(azar(celda), azar(celda + vec2(1.0, 0.0)), dentro.x),
             mix(azar(celda + vec2(0.0, 1.0)), azar(celda + vec2(1.0, 1.0)), dentro.x), dentro.y);
}

float aLaRaya(vec2 p, vec2 a, vec2 b) {
  vec2 tramo = b - a;
  return length(p - a - tramo * clamp(dot(p - a, tramo) / dot(tramo, tramo), 0.0, 1.0));
}

// Cuánto tapa un pájaro este punto: cada uno cruza el cielo a su altura y a su paso, batiendo las alas.
float pajaros(vec2 lugar) {
  float tapa = 0.0;
  for (float i = 0.0; i < PAJAROS; i++) {
    float vuelta = 26.0 + i * 9.0;
    float numero = floor(uTiempo / vuelta + i * 0.37);
    float cruce = fract(uTiempo / vuelta + i * 0.37) * DESCANSO; // pasa de 1 cuando ya salió del mapa
    float sentido = azar(vec2(numero, i)) < 0.5 ? 1.0 : -1.0;
    float altura = uCielo * mix(0.2, 0.8, azar(vec2(i, numero)));
    vec2 centro = vec2(0.5 + sentido * (cruce * 1.3 - 0.65), altura + sin(cruce * 9.0 + i) * uCielo * 0.07);
    vec2 p = (lugar - centro) * vec2(1.0, 1.0 / uAspecto);
    float aleteo = sin(uTiempo * 9.0 + i * 2.0) * ALA * 0.55;
    float trazo = min(aLaRaya(p, vec2(0.0), vec2(-ALA, -aleteo)), aLaRaya(p, vec2(0.0), vec2(ALA, -aleteo)));
    tapa = max(tapa, 1.0 - smoothstep(ALA * 0.1, ALA * 0.24, trazo));
  }
  return tapa;
}

void main() {
  vec2 aLoAlto = vec2(1.0, uAspecto);

  // 1. Profundidad: lo lejano acompaña a la inclinación y lo cercano va en contra.
  vec2 p = vLugar;
  float orilla = smoothstep(0.0, MARGEN, p.x) * smoothstep(0.0, MARGEN, 1.0 - p.x)
               * smoothstep(0.0, MARGEN, p.y) * smoothstep(0.0, MARGEN, 1.0 - p.y);
  float fondo = texture(uRelieve, p).r;
  p += uInclina * vec2(1.0, A_LO_ALTO * uAspecto) * (fondo - PIVOTE) * DESPLAZA * orilla;

  // 2. Lo que mece el viento y lo que flota.
  vec3 zona = texture(uZonas, p).rgb;
  float oleada = sin(uTiempo * 1.7 + p.x * 21.0 + p.y * 9.0) + 0.5 * sin(uTiempo * 2.9 + p.x * 47.0);
  p.x += oleada * zona.g * MECIDA;
  p.y += sin(uTiempo * 0.8 + p.x * 12.0) * zona.b * FLOTA * uAspecto;
  vec3 tinta = texture(uMapa, p).rgb;

  // 3. El agua.
  if (zona.r > 0.02) {
    vec2 corre = texture(uRelieve, p).gb * 2.0 - 1.0;
    float corriente = smoothstep(0.15, 0.5, length(corre));
    // La pintura del río se desliza río abajo en dos tiempos que se relevan: así nunca se nota el regreso.
    float primero = fract(uTiempo * CICLOS), segundo = fract(uTiempo * CICLOS + 0.5);
    vec2 tramo = corre * aLoAlto * CAUCE;
    vec2 lugarUno = p - tramo * (primero - 0.5), lugarDos = p - tramo * (segundo - 0.5);
    // Donde el tramo se sale del agua (un puente, la orilla) se queda la pintura de su sitio.
    vec3 uno = mix(tinta, texture(uMapa, lugarUno).rgb, texture(uZonas, lugarUno).r);
    vec3 dos = mix(tinta, texture(uMapa, lugarDos).rgb, texture(uZonas, lugarDos).r);
    vec3 rio = mix(uno, dos, abs(primero * 2.0 - 1.0));
    // El agua quieta (estanques y fuentes) solo tiembla.
    vec2 grano = p * vec2(90.0, 90.0 / uAspecto);
    vec2 temblor = vec2(ruido(grano + uTiempo * 0.7), ruido(grano + 7.3 - uTiempo * 0.6)) - 0.5;
    vec3 quieta = texture(uMapa, p + temblor * aLoAlto * ONDA).rgb;
    vec3 agua = mix(quieta, rio, corriente);
    // Destellos que bajan con la corriente.
    float destello = pow(ruido(p * vec2(170.0, 170.0 / uAspecto) - corre * uTiempo * 2.0 + uTiempo * 0.25), 7.0);
    tinta = mix(tinta, agua + destello * BRILLO, zona.r);
  }

  // 4. Los pájaros.
  if (uCielo > 0.0) tinta = mix(tinta, PLUMA, pajaros(vLugar) * 0.85);

  color = vec4(tinta, 1.0);
}`;

  /** ¿Ya se vio, en esta visita al sitio, que el aparato no puede con el diorama? */
  function fueLento() {
    try { return sessionStorage.getItem(LENTO) === '1'; } catch (sinAlmacen) { return false; }
  }

  function anotaQueFueLento() {
    try { sessionStorage.setItem(LENTO, '1'); } catch (sinAlmacen) { /* sin almacén, se vuelve a medir en la página que sigue */ }
  }

  /** Un aparato que pidió menos movimiento, que ahorra datos o que anda justo de fuerzas se queda con la imagen. */
  function convieneLaImagen() {
    const conexion = navigator.connection;
    return document.documentElement.classList.contains('quieto')
      || matchMedia('(prefers-reduced-motion: reduce)').matches
      || (conexion && conexion.saveData)
      || navigator.deviceMemory <= 2
      || navigator.hardwareConcurrency <= 2
      || fueLento();
  }

  /** Carga una imagen de datos; la promesa se rechaza si no llega. */
  function carga(ruta) {
    return new Promise((listo, falla) => {
      const imagen = new Image();
      imagen.onload = () => listo(imagen);
      imagen.onerror = () => falla(new Error('No llegó ' + ruta));
      imagen.src = ruta;
    });
  }

  /** Espera a que la ilustración de la página esté cargada. */
  function yaCargada(imagen) {
    if (imagen.complete && imagen.naturalWidth) return Promise.resolve(imagen);
    return new Promise((listo, falla) => {
      imagen.addEventListener('load', () => listo(imagen), { once: true });
      imagen.addEventListener('error', () => falla(new Error('No llegó la ilustración')), { once: true });
    });
  }

  function compila(gl, tipo, fuente) {
    const sombreador = gl.createShader(tipo);
    gl.shaderSource(sombreador, fuente);
    gl.compileShader(sombreador);
    if (!gl.getShaderParameter(sombreador, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sombreador));
    return sombreador;
  }

  function creaPrograma(gl) {
    const programa = gl.createProgram();
    gl.attachShader(programa, compila(gl, gl.VERTEX_SHADER, VERTICES));
    gl.attachShader(programa, compila(gl, gl.FRAGMENT_SHADER, PINTURA));
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa));
    return programa;
  }

  /**
   * Sube una imagen a la tarjeta gráfica. `esDibujo` distingue la ilustración (se ve: lleva el color tal como lo
   * muestra el navegador) de las imágenes de datos (números exactos). El navegador ya trae la ilustración a un
   * tamaño cercano al de la pantalla, así que no hacen falta versiones reducidas.
   */
  function subeTextura(gl, unidad, imagen, esDibujo) {
    const textura = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unidad);
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, esDibujo ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return textura;
  }

  /**
   * Hacia dónde se inclina el mapa, de -1 a 1 en cada eje: sigue al ratón, a la inclinación del celular o, si
   * nadie lo mueve, a un vaivén lento.
   * @returns {{ destino: (segundos: number) => number[], suelta: () => void }}
   */
  function creaInclinacion(caja) {
    const pedido = [0, 0];
    let ultimoGesto = -Infinity, reposo = null;
    const ahora = () => performance.now() / 1000;
    const limita = (valor) => Math.max(-1, Math.min(1, valor));

    const conElRaton = (evento) => {
      if (evento.pointerType !== 'mouse') return;
      const marco = caja.getBoundingClientRect();
      pedido[0] = limita((evento.clientX - marco.left) / marco.width * 2 - 1);
      pedido[1] = limita((evento.clientY - marco.top) / marco.height * 2 - 1);
      ultimoGesto = ahora();
    };
    const conElCelular = (evento) => {
      if (evento.gamma === null || evento.beta === null) return;
      // La postura en que se sostiene el celular es el punto de reposo, y se va acomodando despacio.
      reposo = reposo === null ? evento.beta : reposo + (evento.beta - reposo) * 0.02;
      pedido[0] = limita(evento.gamma / GRADOS_DE_INCLINACION);
      pedido[1] = limita((evento.beta - reposo) / GRADOS_DE_INCLINACION);
      ultimoGesto = ahora();
    };
    caja.addEventListener('pointermove', conElRaton, { passive: true });
    // En iPhone la inclinación pide un permiso con ventana propia: ahí el mapa se queda con el vaivén.
    const sinPermiso = window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function';
    if (sinPermiso) addEventListener('deviceorientation', conElCelular, { passive: true });

    return {
      destino(segundos) {
        if (ahora() - ultimoGesto < VAIVEN.espera) return pedido;
        pedido[0] = Math.sin(segundos * VAIVEN.ritmo[0] * 2 * Math.PI) * VAIVEN.amplitud;
        pedido[1] = Math.sin(segundos * VAIVEN.ritmo[1] * 2 * Math.PI) * VAIVEN.amplitud;
        return pedido;
      },
      suelta() {
        caja.removeEventListener('pointermove', conElRaton);
        removeEventListener('deviceorientation', conElCelular);
      },
    };
  }

  /** Enciende el diorama de un mapa. Si algo falla, la página se queda con su imagen de siempre. */
  async function enciende(caja) {
    const ilustracion = caja.querySelector('img[usemap]');
    if (!ilustracion) return;
    const mapa = caja.dataset.vivo;
    const [relieve, zonas] = await Promise.all([
      carga(CARPETA + mapa + '-relieve.webp'), carga(CARPETA + mapa + '-zonas.webp'), yaCargada(ilustracion),
    ]);

    const lienzo = document.createElement('canvas');
    lienzo.className = 'mapa-vivo';
    lienzo.setAttribute('aria-hidden', 'true');
    const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return;

    const programa = creaPrograma(gl);
    gl.useProgram(programa);
    const esquinas = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, esquinas);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // un triángulo que cubre todo
    const esquina = gl.getAttribLocation(programa, 'esquina');
    gl.enableVertexAttribArray(esquina);
    gl.vertexAttribPointer(esquina, 2, gl.FLOAT, false, 0, 0);

    const en = (nombre) => gl.getUniformLocation(programa, nombre);
    let texturaDelMapa = subeTextura(gl, 0, ilustracion, true);
    subeTextura(gl, 1, relieve, false);
    subeTextura(gl, 2, zonas, false);
    gl.uniform1i(en('uMapa'), 0);
    gl.uniform1i(en('uRelieve'), 1);
    gl.uniform1i(en('uZonas'), 2);
    gl.uniform1f(en('uCielo'), Number(caja.dataset.cielo) || 0);
    const uInclina = en('uInclina'), uTiempo = en('uTiempo'), uAspecto = en('uAspecto');

    const inclinacion = creaInclinacion(caja);
    const inclina = [0, 0];
    let pendiente = 0, ultimoCuadro = 0, aLaVista = true, apagado = false;
    let medidos = 0, lentos = 0;
    let ancho = 0, alto = 0;           // los puntos del lienzo; en cero hasta que se le da tamaño

    /** Pinta con la inclinación y el tiempo que el sombreador ya tiene. */
    const pinta = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

    function ajustaElTamano() {
      const marco = lienzo.getBoundingClientRect();
      const nitidez = Math.min(devicePixelRatio || 1, NITIDEZ_MAXIMA, ANCHO_MAXIMO / Math.max(1, marco.width));
      const anchoNuevo = Math.max(1, Math.round(marco.width * nitidez)), altoNuevo = Math.max(1, Math.round(marco.height * nitidez));
      if (anchoNuevo === ancho && altoNuevo === alto) return;
      lienzo.width = ancho = anchoNuevo;
      lienzo.height = alto = altoNuevo;
      gl.viewport(0, 0, ancho, alto);
      gl.uniform1f(uAspecto, ancho / alto);
      pinta(); // cambiar de tamaño borra el lienzo: se pinta en el acto para que no parpadee en negro
    }

    function apaga() {
      if (apagado) return;
      apagado = true;
      cancelAnimationFrame(pendiente);
      inclinacion.suelta();
      vigiaDeTamano.disconnect();
      vigiaDeVista.disconnect();
      document.removeEventListener('visibilitychange', alCambiarDeVista);
      ilustracion.removeEventListener('load', alCambiarLaIlustracion);
      lienzo.remove();
      delete caja.dataset.vivoListo;
      const suelta = gl.getExtension('WEBGL_lose_context');
      if (suelta) suelta.loseContext();
    }

    function dibuja(milisegundos) {
      pendiente = 0;
      const segundos = milisegundos / 1000, pasaron = Math.min(0.1, segundos - ultimoCuadro);
      const destino = inclinacion.destino(segundos);
      const enCalma = Math.abs(destino[0] - inclina[0]) + Math.abs(destino[1] - inclina[1]) < 0.004;
      if (!enCalma || segundos - ultimoCuadro >= 1 / CUADROS_EN_CALMA - 0.004) {
        if (ultimoCuadro && medidos < VIGIA.cuadros) {
          medidos++;
          if (segundos - ultimoCuadro > VIGIA.lento) lentos++;
          if (medidos === VIGIA.cuadros && lentos > VIGIA.cuadros * VIGIA.tolerados) { anotaQueFueLento(); apaga(); return; }
        }
        ultimoCuadro = segundos;
        const paso = 1 - Math.exp(-pasaron * SUAVIDAD);
        inclina[0] += (destino[0] - inclina[0]) * paso;
        inclina[1] += (destino[1] - inclina[1]) * paso;
        gl.uniform2f(uInclina, inclina[0], inclina[1]);
        gl.uniform1f(uTiempo, segundos % HORA);
        pinta();
      }
      pide();
    }

    function pide() {
      if (!pendiente && !apagado && aLaVista && !document.hidden) pendiente = requestAnimationFrame(dibuja);
    }

    const alCambiarDeVista = () => { ultimoCuadro = 0; pide(); };
    // Al acercar el mapa o girar el celular el navegador puede traer otra versión de la ilustración: se sube de nuevo.
    const alCambiarLaIlustracion = () => {
      gl.deleteTexture(texturaDelMapa);
      texturaDelMapa = subeTextura(gl, 0, ilustracion, true);
    };
    const vigiaDeTamano = new ResizeObserver(ajustaElTamano);
    const vigiaDeVista = new IntersectionObserver(([entrada]) => { aLaVista = entrada.isIntersecting; alCambiarDeVista(); });

    lienzo.addEventListener('webglcontextlost', apaga);
    ilustracion.insertAdjacentElement('afterend', lienzo);
    gl.uniform2f(uInclina, 0, 0);
    gl.uniform1f(uTiempo, 0);
    ajustaElTamano();                  // pinta el primer cuadro, igual a la imagen: el cambio no se nota
    vigiaDeTamano.observe(lienzo);
    vigiaDeVista.observe(lienzo);
    document.addEventListener('visibilitychange', alCambiarDeVista);
    ilustracion.addEventListener('load', alCambiarLaIlustracion);
    caja.dataset.vivoListo = '1';
    pide();
  }

  function arranca() {
    const cajas = document.querySelectorAll('.mapa[data-vivo]');
    if (!cajas.length || convieneLaImagen()) return;
    // El lienzo ocupa el mismo lugar que la imagen y la acompaña cuando la cámara se acerca a un edificio.
    document.head.insertAdjacentHTML('beforeend', '<style id="mapa-vivo-css">'
      + '.mapa-vivo{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}'
      + '.mapa.zoom238>.mapa-vivo{transform-origin:var(--zx,50%) var(--zy,50%);transform:scale(2.4);opacity:.25;'
      + 'transition:transform .45s cubic-bezier(.5,0,.75,0),opacity .45s}</style>');
    cajas.forEach((caja) => { enciende(caja).catch(() => { /* sin diorama: queda la imagen de siempre */ }); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca, { once: true });
  else arranca();
})();
