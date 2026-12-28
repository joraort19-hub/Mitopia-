// Mitopía · Los Anillos del Gran Árbol: el tronco vivo.
//
// Dibuja el corte del Gran Árbol con un anillo por versión de Mitopía, del corazón a la corteza. El anillo elegido se abre
// y se enciende; el más nuevo tiene savia dorada que todavía corre. Con WebGL2 lo pinta un programa de la tarjeta gráfica;
// sin él, un lienzo común con el mismo dibujo, quieto.
//
// La forma se decide aquí y la comparten el dibujo y el dedo: `ondula` es la misma función en los dos lados, así que se
// toca justo el anillo que se ve. Mientras nada cambia y no se ve en pantalla, no se dibuja.

const CORAZON = 0.035, MADERA = 0.82;        // dónde empieza y dónde acaba la madera, en radios del lienzo
const LENTE = 9;                             // cuántas veces más ancho se ve el anillo elegido
const ALCANCE = 1.15;                        // hasta qué vecinos llega la lente
const RESORTE = 9;                           // qué tan rápido se abre un anillo
const TOPE_DE_PIXELES = 2;

const VERTICES = `#version 300 es
in vec2 aPunto;
out vec2 vPunto;
void main(){ vPunto = aPunto; gl_Position = vec4(aPunto, 0., 1.); }`;

const PINTURA = `#version 300 es
precision highp float;
in vec2 vPunto;
out vec4 fColor;
uniform sampler2D uAnillos;   // por anillo: radio de afuera, tono de su época, ángulo de su nudo, tamaño del nudo
uniform int uCuantos;
uniform float uTiempo;        // segundos
uniform float uElegido;       // el anillo abierto, con decimales mientras pasa de uno a otro
uniform float uBrillo;        // 0 a 1: qué tan encendido está
uniform float uLectura;       // hasta dónde ha leído el árbol en voz alta, o -1
uniform float uPixel;         // lo que mide un píxel

const float PI = 3.14159265;

float azar(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
float nube(vec2 p){ return ruido(p) * .55 + ruido(p * 2.1 + 7.) * .3 + ruido(p * 4.3 + 3.) * .15; }

// La misma cuenta que ondula() en JavaScript.
float ondula(float a){ return 1. + .024 * sin(2. * a + .6) + .015 * sin(3. * a + 2.1) + .006 * sin(5. * a + 4.); }

float radio(int i){ return i < 0 ? ${CORAZON.toFixed(3)} : texelFetch(uAnillos, ivec2(i, 0), 0).r; }

// La paleta de la madera: del corazón oscuro a la albura clara, con el tono de cada época.
vec3 madera(float t, float tono){
  vec3 base = mix(vec3(.46, .25, .12), vec3(.89, .68, .42), smoothstep(0., .95, t));
  vec3 rojiza = base * vec3(1.1, .9, .78), miel = base * vec3(1.05, 1.02, .8), fresca = base * vec3(.93, 1.02, .9);
  return tono < .5 ? mix(rojiza, miel, tono * 2.) : mix(miel, fresca, tono * 2. - 1.);
}

void main(){
  float a = atan(vPunto.y, vPunto.x), lejos = length(vPunto), r = lejos / ondula(a);
  vec2 vuelta = vPunto / max(lejos, 1e-4);                        // para el ruido que da la vuelta completa sin costura
  float corteza = ${MADERA.toFixed(3)} + .08 + .034 * nube(vuelta * 4.5) + .013 * ruido(vuelta * 17.);
  float orilla = smoothstep(corteza + uPixel * 1.5, corteza, r);

  // Lo de afuera: la sombra del tronco y un resplandor que respira con el anillo nuevo.
  float halo = exp(-max(r - .93, 0.) * 21.);
  vec4 fuera = vec4(vec3(1., .78, .3) * halo * (.17 + .05 * sin(uTiempo * 1.3)), halo * .3);
  if (orilla <= 0.) { fColor = fuera; return; }

  vec3 color;
  float relieve = 0.;                                              // de la corteza y de lo suelto; la veta lleva su pendiente aparte
  vec2 cuesta = vec2(0.);
  if (r > ${MADERA.toFixed(3)}) {
    // La corteza: surcos hondos y musgo del lado del norte.
    float dentro = (r - ${MADERA.toFixed(3)}) / (corteza - ${MADERA.toFixed(3)});
    float surco = nube(vuelta * 11. + vuelta.yx * r * 9.);
    relieve = surco * .055 + .03 * sin(dentro * PI);
    color = mix(vec3(.16, .09, .05), vec3(.44, .29, .18), surco * (1. - .45 * dentro));
    float musgo = smoothstep(.42, .7, nube(vuelta * 3.6 + r * 7.)) * smoothstep(-.35, .75, sin(a));
    color = mix(color, vec3(.31, .43, .16) * (.65 + .6 * surco), musgo * .85);
    color = mix(vec3(.09, .05, .03), color, smoothstep(0., .16, dentro));
  } else {
    // En qué anillo cae este punto: se busca por mitades en la tabla de radios.
    int abajo = 0, arriba = uCuantos - 1;
    for (int paso = 0; paso < 9; paso++) {
      if (abajo >= arriba) break;
      int medio = (abajo + arriba) / 2;
      if (r > radio(medio)) abajo = medio + 1; else arriba = medio;
    }
    vec4 suyo = texelFetch(uAnillos, ivec2(abajo, 0), 0);
    float desde = radio(abajo - 1), ancho = max(suyo.r - desde, 1e-4), f = clamp((r - desde) / ancho, 0., 1.);
    float finura = clamp(ancho / uPixel / 3.5, 0., 1.);            // los anillos delgadísimos se promedian, para que no hagan aguas
    float t = r / ${MADERA.toFixed(3)};
    color = madera(t, suyo.g);

    // La veta: clara cuando el árbol creció aprisa y oscura al final de cada anillo.
    float tardia = smoothstep(.4, .93, f) * (1. - smoothstep(.965, 1., f) * .35);
    cuesta = vuelta * finura * (smoothstep(.4, .7, f) * smoothstep(1., .8, f) * -.5 + smoothstep(.22, .0, f) * .75);
    relieve = .012 * nube(vPunto * 9.);
    color *= mix(.84, mix(1.1, .56, tardia), finura);
    float fibra = ruido(vuelta * 34. + r * 2.) * .6 + ruido(vuelta * 88. + r * 1.4) * .4;     // los radios de la madera
    color *= .86 + .28 * fibra;
    color *= .9 + .2 * nube(vPunto * 3.2 + 11.);

    // Las rajaduras que salen del corazón cuando un tronco se seca. Este no está seco: son por donde respira.
    for (int g = 0; g < 4; g++) {
      float gf = float(g), donde = gf * 1.71 + .5 + .1 * sin(r * 9. + gf);
      float junto = abs(atan(sin(a - donde), cos(a - donde))) * r;
      float largo = smoothstep(.02, .1, r) * (1. - smoothstep(.2 + .13 * gf, .34 + .13 * gf, r));
      float raja = largo * smoothstep(.0065, .0012, junto);
      color *= 1. - .62 * raja;
      relieve -= raja * .01;
    }

    // La savia: corre por el anillo nuevo, por el elegido y por los que el árbol va diciendo.
    float i = float(abajo);
    float corre = .62 + .38 * sin(a * 3. - uTiempo * 1.1 + 4. * nube(vuelta * 1.6 + uTiempo * .1));
    float chispa = pow(ruido(vuelta * 19. + vec2(uTiempo * .5, i * 3. - uTiempo * .35)), 6.) * 1.3;
    float nuevo = abajo == uCuantos - 1 ? .75 : 0.;
    float elegido = uBrillo * exp(-pow((i - uElegido) * 1.5, 2.));
    float leido = uLectura < 0. || i > uLectura ? 0. : .13 + .95 * exp(-(uLectura - i) * .55);
    float luz = max(max(nuevo * corre, elegido * (.8 + .2 * corre)), leido * (.75 + .25 * corre));
    float centro = mix(1., smoothstep(0., .3, f) * smoothstep(1., .72, f), finura);
    vec3 oro = mix(vec3(1., .6, .12), vec3(1., .92, .55), corre);
    color = mix(color, oro, clamp(luz * centro, 0., 1.) * .86) + oro * chispa * luz * centro * .6;

    // Los nudos: los anillos que traen un recuerdo escrito.
    for (int d = -2; d <= 2; d++) {
      int cual = abajo + d;
      if (cual < 0 || cual >= uCuantos) continue;
      vec4 otro = texelFetch(uAnillos, ivec2(cual, 0), 0);
      if (otro.a <= 0.) continue;
      float medio = (otro.r + radio(cual - 1)) * .5;
      vec2 nudo = medio * ondula(otro.b) * vec2(cos(otro.b), sin(otro.b));
      float d1 = distance(vPunto, nudo) / otro.a;
      color = mix(color, vec3(.2, .1, .05), smoothstep(1.7, 1.2, d1) * .8);
      color = mix(color, mix(vec3(1., .72, .25), vec3(1., .96, .74), smoothstep(.7, 0., d1)) * (.88 + .12 * sin(uTiempo * 2. + float(cual))), smoothstep(1.15, .85, d1));
    }

    // El corazón: donde estuvo la semilla.
    float semilla = smoothstep(${(CORAZON * 1.1).toFixed(4)}, ${(CORAZON * 0.72).toFixed(4)}, r);
    color = mix(color, vec3(1., .85, .45) * (.8 + .2 * sin(uTiempo * 1.7)), semilla);
    color *= mix(.55, 1., smoothstep(${MADERA.toFixed(3)}, ${(MADERA - 0.02).toFixed(3)}, r));
  }

  // La luz rasante, que pasea despacio alrededor del tronco.
  float giro = 2.2 + .35 * sin(uTiempo * .23);
  cuesta += vec2(dFdx(relieve), dFdy(relieve)) / uPixel;
  vec3 normal = normalize(vec3(-cuesta, 1.)), desdeDonde = normalize(vec3(cos(giro) * .75, sin(giro) * .75, .85));
  float da = max(dot(normal, desdeDonde), 0.);
  color *= .5 + .74 * da;
  color += vec3(1., .9, .7) * pow(max(dot(reflect(-desdeDonde, normal), vec3(0., 0., 1.)), 0.), 26.) * .1;
  color *= 1.06 - .26 * lejos * lejos;
  fColor = mix(fuera, vec4(color, 1.), orilla);
}`;

/** Cuánto se aparta del círculo el tronco en ese ángulo. La misma cuenta que ondula() en la pintura. */
export function ondula(angulo) {
  return 1 + 0.024 * Math.sin(2 * angulo + 0.6) + 0.015 * Math.sin(3 * angulo + 2.1) + 0.006 * Math.sin(5 * angulo + 4);
}

/** Escribe en `tabla` (de cuatro en cuatro) el radio de afuera de cada anillo, con la lente puesta sobre `elegido`. */
export function acomoda(tabla, gruesos, elegido, abierto) {
  let suma = 0;
  for (let i = 0; i < gruesos.length; i++) {
    const lejos = (i - elegido) / ALCANCE;
    suma += gruesos[i] * (1 + LENTE * abierto * Math.exp(-lejos * lejos));
    tabla[i * 4] = suma;
  }
  const escala = (MADERA - CORAZON) / suma;
  for (let i = 0; i < gruesos.length; i++) tabla[i * 4] = CORAZON + tabla[i * 4] * escala;
}

/** El anillo que está en ese punto (de -1 a 1 en los dos ejes), o -1 si cae fuera de la madera. */
export function anilloEn(tabla, cuantos, x, y) {
  const r = Math.hypot(x, y) / ondula(Math.atan2(y, x));
  if (r > MADERA + 0.05) return -1;
  for (let i = 0; i < cuantos; i++) if (r <= tabla[i * 4]) return i;
  return cuantos - 1;
}

/** El programa de la tarjeta gráfica, o null si este aparato no puede con él. */
function conWebGL(lienzo, tabla, cuantos) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const programa = gl.createProgram();
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PINTURA]]) {
    const pieza = gl.createShader(tipo);
    gl.shaderSource(pieza, fuente);
    gl.compileShader(pieza);
    if (!gl.getShaderParameter(pieza, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.warn('El tronco se dibuja sin WebGL:', gl.getShaderInfoLog(pieza));
      return null;
    }
    gl.attachShader(programa, pieza);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const punto = gl.getAttribLocation(programa, 'aPunto');
  gl.enableVertexAttribArray(punto);
  gl.vertexAttribPointer(punto, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [cual, valor] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, cual, valor);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, cuantos, 1, 0, gl.RGBA, gl.FLOAT, tabla);
  const dato = {};
  for (const nombre of ['uCuantos', 'uTiempo', 'uElegido', 'uBrillo', 'uLectura', 'uPixel']) dato[nombre] = gl.getUniformLocation(programa, nombre);
  gl.uniform1i(dato.uCuantos, cuantos);
  return {
    vivo: true,
    pinta(estado) {
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cuantos, 1, gl.RGBA, gl.FLOAT, tabla);
      gl.uniform1f(dato.uTiempo, estado.tiempo);
      gl.uniform1f(dato.uElegido, estado.elegido);
      gl.uniform1f(dato.uBrillo, estado.abierto);
      gl.uniform1f(dato.uLectura, estado.lectura);
      gl.uniform1f(dato.uPixel, 2 / lienzo.width);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** El mismo tronco en un lienzo común: sin luz que se mueva, pero con sus anillos, sus nudos y el elegido encendido. */
function conLienzo(lienzo, tabla, cuantos) {
  const pincel = lienzo.getContext('2d'), VUELTAS = 120;
  const contorno = (radio) => {
    pincel.beginPath();
    for (let paso = 0; paso <= VUELTAS; paso++) {
      const angulo = (paso / VUELTAS) * 2 * Math.PI, lejos = radio * ondula(angulo);
      pincel.lineTo(lejos * Math.cos(angulo), -lejos * Math.sin(angulo));
    }
    pincel.closePath();
  };
  return {
    vivo: false,
    pinta(estado) {
      const mitad = lienzo.width / 2;
      pincel.setTransform(1, 0, 0, 1, 0, 0);
      pincel.clearRect(0, 0, lienzo.width, lienzo.height);
      pincel.setTransform(mitad, 0, 0, mitad, mitad, mitad);
      contorno(MADERA + 0.1);
      pincel.fillStyle = '#4a3020';
      pincel.fill();
      for (let i = cuantos - 1; i >= 0; i--) {
        const adentro = i / cuantos, radio = tabla[i * 4], ancho = radio - (i ? tabla[i * 4 - 4] : CORAZON);
        contorno(radio);
        const encendido = i === cuantos - 1 || Math.round(estado.elegido) === i || (estado.lectura >= 0 && Math.floor(estado.lectura) === i);
        pincel.fillStyle = encendido ? '#ffc94a' : `hsl(${28 + 6 * tabla[i * 4 + 1]} ${46 + 8 * adentro}% ${33 + 30 * adentro}%)`;
        pincel.fill();
        pincel.strokeStyle = '#4a2a1499';
        pincel.lineWidth = Math.min(0.006, ancho * 0.3);
        pincel.stroke();
      }
      for (let i = 0; i < cuantos; i++) {
        if (!tabla[i * 4 + 3]) continue;
        const medio = (tabla[i * 4] + (i ? tabla[i * 4 - 4] : CORAZON)) / 2, angulo = tabla[i * 4 + 2], lejos = medio * ondula(angulo);
        pincel.beginPath();
        pincel.arc(lejos * Math.cos(angulo), -lejos * Math.sin(angulo), tabla[i * 4 + 3], 0, 7);
        pincel.fillStyle = '#ffe08a';
        pincel.strokeStyle = '#3a2010';
        pincel.lineWidth = 0.006;
        pincel.fill();
        pincel.stroke();
      }
      pincel.beginPath();
      pincel.arc(0, 0, CORAZON, 0, 7);
      pincel.fillStyle = '#ffd98a';
      pincel.fill();
    },
  };
}

/**
 * Pone el tronco en `lienzo`. `anillos` va del más viejo al más nuevo: { g: grueso (1 a 5), tono: 0 a 1, nudo: si trae recuerdo }.
 * `alTocar(i)` avisa qué anillo se tocó. Devuelve { elige(i), lee(hasta), termina() }.
 */
export function ponElTronco(lienzo, anillos, { quieto, alTocar }) {
  const cuantos = anillos.length, tabla = new Float32Array(cuantos * 4), gruesos = new Float32Array(cuantos);
  anillos.forEach(({ g, tono, nudo }, i) => {
    gruesos[i] = 0.72 + 0.2 * g;
    tabla[i * 4 + 1] = tono;
    tabla[i * 4 + 2] = (i * 2.39996) % (2 * Math.PI);            // el ángulo de oro: ningún nudo queda encima de otro
    tabla[i * 4 + 3] = nudo ? 0.0135 : 0;
  });
  const estado = { tiempo: 0, elegido: cuantos - 1, abierto: 0, lectura: -1 };
  let destino = cuantos - 1, alaVista = true, cuadro = 0, antes = 0;
  acomoda(tabla, gruesos, estado.elegido, 0);
  let pintor = conWebGL(lienzo, tabla, cuantos) || conLienzo(lienzo, tabla, cuantos);

  const animado = () => pintor.vivo && !quieto;
  const falta = () => Math.abs(destino - estado.elegido) > 0.002 || estado.abierto < 0.998;

  function pinta(ahora) {
    cuadro = 0;
    const paso = Math.min((ahora - antes) / 1000 || 0, 0.05), jala = quieto ? 1 : 1 - Math.exp(-RESORTE * paso);
    antes = ahora;
    estado.tiempo += quieto ? 0 : paso;
    if (falta()) {
      estado.elegido += (destino - estado.elegido) * jala;
      estado.abierto += (1 - estado.abierto) * jala;
      acomoda(tabla, gruesos, estado.elegido, estado.abierto);
    }
    pintor.pinta(estado);
    if (animado() || falta()) pide();
  }
  function pide() {
    if (!cuadro && alaVista && !document.hidden) cuadro = requestAnimationFrame(pinta);
  }
  function mide() {
    const lado = Math.round(lienzo.clientWidth * Math.min(devicePixelRatio || 1, TOPE_DE_PIXELES));
    if (!lado || lienzo.width === lado) return;
    lienzo.width = lienzo.height = lado;
    pide();
  }

  const donde = (toque) => {
    const caja = lienzo.getBoundingClientRect();
    return anilloEn(tabla, cuantos, ((toque.clientX - caja.left) / caja.width) * 2 - 1, 1 - ((toque.clientY - caja.top) / caja.height) * 2);
  };
  let arrastra = false;
  const toca = (toque) => {
    const cual = donde(toque);
    if (cual >= 0 && cual !== destino) alTocar(cual);
  };
  lienzo.addEventListener('pointerdown', (toque) => { arrastra = toque.pointerType !== 'touch'; toca(toque); });
  lienzo.addEventListener('pointermove', (toque) => { if (arrastra && toque.buttons) toca(toque); });
  lienzo.addEventListener('webglcontextlost', (aviso) => aviso.preventDefault());
  lienzo.addEventListener('webglcontextrestored', () => {
    pintor = conWebGL(lienzo, tabla, cuantos) || pintor;
    pide();
  });

  const tamano = new ResizeObserver(mide), vista = new IntersectionObserver(([lo]) => { alaVista = lo.isIntersecting; pide(); });
  tamano.observe(lienzo);
  vista.observe(lienzo);
  document.addEventListener('visibilitychange', pide);
  mide();
  pide();

  return {
    elige(cual) { destino = cual; pide(); },
    lee(hasta) { estado.lectura = hasta; pide(); },
    termina() {
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      vista.disconnect();
      document.removeEventListener('visibilitychange', pide);
    },
  };
}
