// Mitopía · pociones: el caldero que se ve.
//
// La olla, la lumbre y el cucharón son un dibujo (SVG) y lo que hierve adentro es un shader: vetas que giran con el cucharón,
// burbujas, vapor y, en la espuma, el signo de la clase, que se aclara conforme la poción llega a su punto. Si el navegador no
// tiene WebGL, el caldo se pinta en un lienzo normal y se juega igual.
//
// No sabe de recetas: caldero.js le dice de qué color es el caldo, cuánto hierve y dónde anda el cucharón.
(function (tesoros) {
  'use strict';

  // El dibujo mide 400 × 470. El caldo es una elipse vista desde arriba y el lienzo cubre desde el vapor hasta su orilla.
  const CALDO = { x: 200, y: 210, rx: 124, ry: 62 };
  const LIENZO = { ancho: 400, alto: 280 };
  const NITIDEZ = { empieza: 0.3, seVa: 1.06, seFue: 1.35 };   // en qué parte del camino aparece y se borra el signo
  const DENSIDAD = 1.75, POCA_DENSIDAD = 0.9;                  // puntos por pixel; en un equipo lento, menos
  const LENTO = 28, CUADROS_DE_PRUEBA = 40;                    // milisegundos por cuadro
  const SIGNO = 256;                                           // lado de la textura con el signo de la clase

  const TINTA = '#1d1326';
  const DIBUJO = `
    <svg class="olla-atras" viewBox="0 0 400 470" aria-hidden="true">
      <defs>
        <radialGradient id="olla-hierro" cx=".3" cy=".2" r=".95"><stop offset="0" stop-color="#8d84a8"/><stop offset=".35" stop-color="#5a5276"/><stop offset=".75" stop-color="#37304f"/><stop offset="1" stop-color="#241d38"/></radialGradient>
        <linearGradient id="olla-borde" x1="0" x2="1" y2=".3"><stop offset="0" stop-color="#a59dbf"/><stop offset=".5" stop-color="#655c84"/><stop offset="1" stop-color="#3f375a"/></linearGradient>
        <linearGradient id="olla-cobre" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f2b27a"/><stop offset=".55" stop-color="#c97a3f"/><stop offset="1" stop-color="#8a4a24"/></linearGradient>
        <radialGradient id="olla-lumbre"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".95"/><stop offset=".5" stop-color="#ff8a2a" stop-opacity=".45"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse class="olla-luz" cx="200" cy="414" rx="196" ry="56" fill="url(#olla-lumbre)"/>
      <g stroke="${TINTA}" stroke-width="4" stroke-linejoin="round">
        <path d="M96 440 298 402l8 16-202 38z" fill="#7a4a28"/><path d="M304 440 102 402l-8 16 202 38z" fill="#93602f"/>
        <g class="olla-fuego"><path d="M112 432c-14-34 14-46 8-78 26 18 22 34 30 44 0-26 20-42 14-70 34 22 30 50 38 66 8-16 4-44 38-66-6 28 14 44 14 70 8-10 4-26 30-44-6 32 22 44 8 78z" fill="#ff8a24"/><path d="M140 434c-8-22 8-30 6-48 16 12 14 22 20 30 4-18 18-24 22-48 14 16 12 32 14 44 6-10 6-22 18-34 0 20 14 26 14 42 6-8 6-14 14-22 2 16 8 20 4 36z" fill="#ffd24a" stroke="none"/></g>
      </g>
      <g stroke="${TINTA}" stroke-width="4.5" fill="#8b8597"><path d="M22 432c0-20 16-26 34-26s32 8 32 26-14 24-34 24-32-6-32-24z"/><path d="M82 446c0-16 14-22 32-22s34 6 34 22-16 20-34 20-32-4-32-20z" fill="#a19bab"/><path d="M146 450c0-14 14-20 40-20s42 6 42 20-18 18-42 18-40-4-40-18z"/><path d="M224 448c0-16 16-22 38-22s36 6 36 22-16 20-36 20-38-4-38-20z" fill="#a19bab"/><path d="M296 440c0-18 14-26 34-26s36 8 36 26-16 24-36 24-34-6-34-24z"/></g>
      <g fill="none" stroke="${TINTA}" stroke-width="20"><path d="M54 236c-34-6-38 46 6 48"/><path d="M346 236c34-6 38 46-6 48"/></g>
      <g fill="none" stroke="#6b628a" stroke-width="10"><path d="M54 236c-34-6-38 46 6 48"/><path d="M346 236c34-6 38 46-6 48"/></g>
      <path d="M96 372c-6 26-2 44 14 46s22-18 22-34zM304 372c6 26 2 44-14 46s-22-18-22-34z" fill="#37304f" stroke="${TINTA}" stroke-width="5"/>
      <path d="M52 214C24 306 72 402 200 404s176-98 148-190z" fill="url(#olla-hierro)" stroke="${TINTA}" stroke-width="6"/>
      <path d="M74 262c-2 48 20 92 58 112" fill="none" stroke="#c9c2dd" stroke-width="9" stroke-linecap="round" opacity=".5"/>
      <path class="olla-reflejo" d="M96 372c34 26 170 28 210 0-20 24-60 30-106 30s-86-8-104-30z" fill="#ff9a3a" opacity=".55"/>
      <g fill="none" stroke="#241d38" stroke-width="3.5" opacity=".85"><path d="M62 292c52 30 224 30 276 0"/><path d="M68 316c50 28 214 28 264 0"/></g>
      <g fill="#8d84a8" stroke="#241d38" stroke-width="2.5"><g id="olla-flor"><circle cx="200" cy="327" r="11"/><path d="M200 313v28M186 327h28M190 317l20 20M210 317l-20 20" fill="none"/></g><use href="#olla-flor" transform="translate(56 -5)"/></g>
      <g transform="translate(6 56) rotate(14 104 268)"><rect x="72" y="238" width="62" height="50" rx="8" fill="url(#olla-cobre)" stroke="${TINTA}" stroke-width="4"/><g fill="#ffe0b8" stroke="#6b3417" stroke-width="2"><circle cx="82" cy="248" r="4"/><circle cx="124" cy="248" r="4"/><circle cx="82" cy="278" r="4"/><circle cx="124" cy="278" r="4"/></g><path d="M92 264c8-8 14 8 24-2" fill="none" stroke="#6b3417" stroke-width="2.5"/></g>
      <ellipse cx="200" cy="206" rx="154" ry="82" fill="url(#olla-borde)" stroke="${TINTA}" stroke-width="6"/>
      <path d="M58 196c14-36 70-62 142-62" fill="none" stroke="#e5e0f2" stroke-width="6" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="200" cy="205" rx="130" ry="66" fill="#140d1f" stroke="${TINTA}" stroke-width="5"/>
    </svg>`;
  const ADELANTE = `
    <svg class="olla-adelante" viewBox="0 0 400 470" aria-hidden="true">
      <g class="olla-cucharon"><path d="M-7 0-5-168c0-14 10-14 10 0L7 0z" fill="#b5793f" stroke="${TINTA}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-3-12-2-160" stroke="#e8b57c" stroke-width="3" stroke-linecap="round"/><path d="M-7-150H7" stroke="#6b3417" stroke-width="4"/><ellipse cy="1" rx="15" ry="6" fill="none" stroke="#fff" stroke-width="2.5" opacity=".65"/></g>
    </svg>`;

  const VERTICES = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
  const PINTURA = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 uTamano, uCuchara;
    uniform float uT, uGiro, uVel, uAvance, uNitidez, uVapor, uHervor, uGolpe, uBrillo;
    uniform vec3 uA, uB, uC, uNube;
    uniform sampler2D uSigno;

    float azar(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float ruido(vec2 p) {
      vec2 c = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(azar(c), azar(c + vec2(1., 0.)), f.x), mix(azar(c + vec2(0., 1.)), azar(c + 1.), f.x), f.y);
    }
    float nubes(vec2 p) { return ruido(p) * .55 + ruido(p * 2.1 + 5.3) * .3 + ruido(p * 4.3 + 9.1) * .15; }
    vec2 gira(vec2 p, float a) { float s = sin(a), c = cos(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

    // Un aro de burbuja por casilla, que crece y revienta; uHervor dice cuántas casillas hierven.
    float burbujas(vec2 p) {
      vec2 c = floor(p), f = fract(p) - .5;
      float suyo = azar(c + .5), vida = fract(uT * (.35 + suyo * .5) + suyo * 9.);
      float radio = .3 * sqrt(vida) * (.45 + .55 * suyo), lejos = length(f - (vec2(azar(c + 3.1), azar(c + 7.7)) - .5) * .4);
      float aro = smoothstep(.07, .0, abs(lejos - radio)) + smoothstep(radio, radio * .2, lejos) * .35;
      return aro * (1. - smoothstep(.85, 1., vida)) * step(1. - uHervor, azar(c + 1.7));
    }

    float signo(vec2 q) {
      vec2 s = gira(q, (1. - uNitidez) * uGiro * .5) / .66;
      s += (1. - uNitidez) * 1.5 * (vec2(nubes(q * 3. + uT * .2), nubes(q * 3. + 8. - uT * .2)) - .5);
      vec2 t = s * .5 + .5;
      if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return 0.;
      return smoothstep(.3, .62, texture2D(uSigno, t).a);
    }

    vec3 caldo(vec2 q) {
      float r = length(q), a = atan(q.y, q.x), giro = uGiro * .6 + uVel * (1. - r) * .5;
      vec2 g = gira(q, -giro);
      float vetas = nubes(g * 2.7 + vec2(uT * .05, -uT * .04));
      float espiral = sin(a * 2. - giro * 2. + r * 8. + vetas * 4.);
      vec3 color = mix(uB, uA, smoothstep(.36, .5, vetas + espiral * .07));
      color = mix(color, mix(uA, uC, .75), smoothstep(.6, .64, vetas + espiral * .06));
      float estela = length(q - uCuchara);
      color += .16 * abs(uVel) * sin(estela * 24. - uT * 10.) * exp(-estela * 5.);
      float onda = abs(r - uGolpe * 1.25);
      color += .35 * smoothstep(.09, .0, onda) * (1. - uGolpe);
      color = mix(color, vec3(1., .98, .92), burbujas(g * 4.2) * .75);
      float orilla = smoothstep(.8, .93, r + (nubes(g * 6.) - .5) * .22);
      color = mix(color, mix(uC, vec3(1.), .55), orilla * .75);
      float espuma = signo(q) * smoothstep(.12, .5, uAvance);
      color = mix(color, color * .55, signo(q - vec2(.02, .035)) * smoothstep(.12, .5, uAvance) * .8 * (1. - espuma));
      color = mix(color, vec3(1., .98, .9), espuma);
      color *= 1. - .45 * smoothstep(.35, 1., -q.y) * smoothstep(.55, 1., r);
      color += .35 * smoothstep(.05, .0, abs(length(q - vec2(.08, .1)) - .8)) * smoothstep(.5, .9, -q.x) * smoothstep(.75, .3, abs(q.y));
      return color + uBrillo * vec3(.16, .12, .02) * smoothstep(.2, 1., r);
    }

    void main() {
      vec2 p = vec2(gl_FragCoord.x, uTamano.y - gl_FragCoord.y) / uTamano * vec2(${LIENZO.ancho}., ${LIENZO.alto}.);
      vec2 q = (p - vec2(${CALDO.x}., ${CALDO.y}.)) / vec2(${CALDO.rx}., ${CALDO.ry}.);
      float adentro = smoothstep(1.012, .988, length(q));
      vec3 color = adentro > 0. ? caldo(q) : vec3(0.);
      float alto = (${CALDO.y}. - p.y) / ${CALDO.y}., sesgo = p.x - ${CALDO.x}. - 20. * sin(alto * 5. - uT * .6) * alto;
      float lado = abs(sesgo) / (100. + 60. * alto);
      vec2 aire = vec2(sesgo * .021, alto * 4.2 + uT * .5);
      aire += .9 * vec2(ruido(aire * 1.3 + uT * .12), ruido(aire * 1.3 + 7.7)) - .45;
      float humo = smoothstep(.42, .85, nubes(aire) + .18 * (1. - lado) - .12 * alto);
      humo *= smoothstep(1., .15, lado) * smoothstep(-.2, .22, alto) * smoothstep(1., .35, alto) * uVapor;
      float opaco = adentro + humo * (1. - adentro);
      gl_FragColor = vec4(mix(color * adentro, uNube * opaco, humo * .7), opaco);
    }`;
  const SUELTOS = ['uT', 'uGiro', 'uVel', 'uAvance', 'uNitidez', 'uVapor', 'uHervor', 'uGolpe', 'uBrillo'];
  const COLORES = ['uA', 'uB', 'uC', 'uNube'];

  /** «#f08a2c» → [0.94, 0.54, 0.17] */
  const enPartes = (color) => [1, 3, 5].map((desde) => parseInt(color.slice(desde, desde + 2), 16) / 255);
  const acerca = (de, a, parte) => de + (a - de) * parte;

  /** El signo de la clase, blanco y con la orilla suave, para la espuma. */
  function lienzoDelSigno(trazo) {
    const lienzo = document.createElement('canvas'), pincel = lienzo.getContext('2d');
    lienzo.width = lienzo.height = SIGNO;
    if (!pincel) return lienzo;
    pincel.scale(SIGNO / 28, SIGNO / 28);
    pincel.translate(2, 2);
    pincel.fillStyle = '#fff';
    pincel.shadowColor = '#fff';
    pincel.shadowBlur = 8;
    pincel.fill(new Path2D(trazo), 'evenodd');
    return lienzo;
  }

  /** El pintor de WebGL, o null si el navegador no puede. */
  function conShader(lienzo) {
    const gl = lienzo.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const programa = gl.createProgram();
    for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PINTURA]]) {
      const pieza = gl.createShader(tipo);
      gl.shaderSource(pieza, texto);
      gl.compileShader(pieza);
      gl.attachShader(programa, pieza);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
    gl.useProgram(programa);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const vertice = gl.getAttribLocation(programa, 'p');
    gl.enableVertexAttribArray(vertice);
    gl.vertexAttribPointer(vertice, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const cual of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, cual, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const lugar = Object.fromEntries([...SUELTOS, ...COLORES, 'uTamano', 'uCuchara'].map((nombre) => [nombre, gl.getUniformLocation(programa, nombre)]));
    return {
      signo(trazo) {
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lienzoDelSigno(trazo));
      },
      pinta(estado) {
        gl.viewport(0, 0, lienzo.width, lienzo.height);
        gl.uniform2f(lugar.uTamano, lienzo.width, lienzo.height);
        gl.uniform2f(lugar.uCuchara, estado.cuchara[0], estado.cuchara[1]);
        for (const nombre of SUELTOS) gl.uniform1f(lugar[nombre], estado[nombre]);
        for (const nombre of COLORES) gl.uniform3fv(lugar[nombre], estado[nombre]);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  /** El pintor de siempre: el mismo caldo, más sencillo. */
  function conPincel(lienzo) {
    const pincel = lienzo.getContext('2d');
    if (!pincel) return { signo() {}, pinta() {} };
    const enTexto = (partes, opaco = 1) => `rgba(${partes.map((parte) => Math.round(parte * 255)).join(',')},${opaco})`;
    let elSigno = null;
    return {
      signo(trazo) { elSigno = lienzoDelSigno(trazo); },
      pinta(estado) {
        const escala = lienzo.width / LIENZO.ancho;
        pincel.setTransform(escala, 0, 0, escala, 0, 0);
        pincel.clearRect(0, 0, LIENZO.ancho, LIENZO.alto);
        pincel.save();
        pincel.translate(CALDO.x, CALDO.y);
        pincel.scale(CALDO.rx, CALDO.ry);
        pincel.beginPath();
        pincel.arc(0, 0, 1, 0, Math.PI * 2);
        pincel.clip();
        const fondo = pincel.createRadialGradient(0, 0.1, 0.1, 0, 0, 1);
        [[0, estado.uC], [0.3, estado.uA], [1, estado.uB]].forEach(([parte, color]) => fondo.addColorStop(parte, enTexto(color)));
        pincel.fillStyle = fondo;
        pincel.fillRect(-1, -1, 2, 2);
        pincel.save();
        pincel.rotate(estado.uGiro * 0.6);
        pincel.lineWidth = 0.05;
        pincel.lineCap = 'round';
        for (let veta = 0; veta < 6; veta++) {
          pincel.strokeStyle = enTexto(veta % 2 ? estado.uC : estado.uB, 0.6);
          pincel.beginPath();
          pincel.arc(0, 0, 0.3 + veta * 0.11, veta * 1.3, veta * 1.3 + 1.9);
          pincel.stroke();
        }
        pincel.restore();
        if (elSigno) {
          pincel.globalAlpha = Math.min(1, estado.uAvance) * estado.uNitidez;
          pincel.drawImage(elSigno, -0.66, -0.66, 1.32, 1.32);
        }
        pincel.restore();
      },
    };
  }

  tesoros.olla = function (portal) {
    /**
     * Monta un caldero dentro de `zona` y devuelve cómo manejarlo. `quieto`: sin movimiento por su cuenta (quien lo pidió en
     * su equipo); entonces solo se vuelve a pintar cuando algo cambia.
     */
    function monta(zona, { quieto = false } = {}) {
      zona.classList.add('olla');
      zona.insertAdjacentHTML('afterbegin', `${DIBUJO}<canvas aria-hidden="true"></canvas>${ADELANTE}`);
      const lienzo = zona.querySelector('canvas'), cucharon = zona.querySelector('.olla-cucharon');
      const pintor = conShader(lienzo) || conPincel(lienzo);
      const estado = {
        uT: 3, uGiro: 0, uVel: 0, uAvance: 0, uNitidez: 0, uVapor: 0.5, uHervor: 0.25, uGolpe: 1, uBrillo: 0, cuchara: [9, 9],
        uA: enPartes('#8f7bd8'), uB: enPartes('#4a3a8a'), uC: enPartes('#d9c8ff'), uNube: enPartes('#cdbcff'),
      };
      const meta = { uVel: 0, uVapor: 0.5, uHervor: 0.25, uBrillo: 0, uA: estado.uA, uB: estado.uB, uC: estado.uC, uNube: estado.uNube };
      let densidad = Math.min(window.devicePixelRatio || 1, DENSIDAD), a_la_vista = true, antes = 0, vuelta = 0, tardo = 0, cuadros = 0;

      function mide() {
        const { width } = zona.getBoundingClientRect(), ancho = Math.max(1, Math.round(width * densidad));
        if (lienzo.width === ancho) return;
        lienzo.width = ancho;
        lienzo.height = Math.round(ancho * LIENZO.alto / LIENZO.ancho);
      }
      function acercaTodo(parte) {
        for (const nombre of ['uVel', 'uVapor', 'uHervor', 'uBrillo']) estado[nombre] = acerca(estado[nombre], meta[nombre], parte);
        for (const nombre of COLORES) estado[nombre] = estado[nombre].map((valor, canal) => acerca(valor, meta[nombre][canal], parte));
      }
      function pinta() {
        mide();
        pintor.pinta(estado);
      }
      /** En un equipo al que le cuesta, se pintan menos puntos: el caldo se ve igual y no se traba. */
      function cuidaElRitmo(paso) {
        tardo += paso;
        if (++cuadros < CUADROS_DE_PRUEBA) return;
        if (tardo / cuadros > LENTO && densidad > POCA_DENSIDAD) densidad = POCA_DENSIDAD;
        tardo = cuadros = 0;
      }
      function cuadro(ahora) {
        vuelta = 0;
        const paso = Math.min(50, ahora - antes || 16);
        antes = ahora;
        cuidaElRitmo(paso);
        estado.uT += paso / 1000;
        estado.uGolpe = Math.min(1, estado.uGolpe + paso / 900);
        acercaTodo(1 - Math.exp(-paso / 260));
        pinta();
        sigue();
      }
      function sigue() {
        if (!vuelta && a_la_vista && !quieto && zona.isConnected) vuelta = requestAnimationFrame(cuadro);
      }
      /** Con el movimiento apagado, cada cambio se ve de una vez. */
      function alMomento() {
        if (!quieto) return;
        acercaTodo(1);
        pinta();
      }
      if (typeof IntersectionObserver === 'function') {
        new IntersectionObserver(([visto]) => {
          a_la_vista = visto.isIntersecting;
          antes = 0;
          sigue();
        }).observe(zona);
      }

      const control = {
        /** Cambia el caldo: tres colores (el principal, el oscuro y el claro), cuánto hierve y el vapor. */
        caldo({ colores, hervor, vapor, nube }) {
          if (colores) [meta.uA, meta.uB, meta.uC] = colores.map(enPartes);
          if (hervor !== undefined) meta.uHervor = hervor;
          if (vapor !== undefined) meta.uVapor = vapor;
          if (nube) meta.uNube = enPartes(nube);
          alMomento();
        },
        /** El signo que se va a dibujar en la espuma. */
        signo(trazo) {
          pintor.signo(trazo);
          alMomento();
        },
        /** Qué tanto lleva la poción: de ahí sale qué tan claro se ve el signo. */
        avance(avance) {
          const llega = Math.min(1, Math.max(0, (avance - NITIDEZ.empieza) / (1 - NITIDEZ.empieza)));
          const seVa = Math.min(1, Math.max(0, (avance - NITIDEZ.seVa) / (NITIDEZ.seFue - NITIDEZ.seVa)));
          estado.uAvance = Math.min(1, avance);
          estado.uNitidez = llega * llega * (1 - seVa);
          alMomento();
        },
        /** El cucharón en ese ángulo (0, a la derecha; crece como el reloj) y a esa velocidad; sin ángulo, se guarda. */
        cuchara(angulo, velocidad = 0) {
          zona.classList.toggle('con-cucharon', angulo !== undefined);
          if (angulo === undefined) {
            estado.cuchara = [9, 9];
            meta.uVel = 0;
          } else {
            estado.cuchara = [Math.cos(angulo) * 0.62, Math.sin(angulo) * 0.62];
            estado.uGiro = angulo;
            meta.uVel = Math.max(-2, Math.min(2, velocidad));
            const x = CALDO.x + estado.cuchara[0] * CALDO.rx, y = CALDO.y + estado.cuchara[1] * CALDO.ry;
            cucharon.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.cos(angulo) * 13).toFixed(1)})`);
          }
          alMomento();
        },
        /** Algo cayó adentro: una onda que se abre. */
        golpe() {
          estado.uGolpe = quieto ? 1 : 0;
        },
        brillo(cuanto) {
          meta.uBrillo = cuanto;
          alMomento();
        },
        /** El ángulo de un punto de la pantalla visto desde el centro del caldo, como si se mirara desde arriba. */
        anguloDe(x, y) {
          const caja = zona.getBoundingClientRect(), escala = caja.width / LIENZO.ancho;
          return Math.atan2((y - caja.top - CALDO.y * escala) / CALDO.ry, (x - caja.left - CALDO.x * escala) / CALDO.rx);
        },
      };
      pintor.signo('');
      pinta();
      sigue();
      return control;
    }
    return { monta, suena: (nombre) => portal.sonido.fx(nombre) };
  };
  tesoros.olla.reglas = { CALDO, LIENZO };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
