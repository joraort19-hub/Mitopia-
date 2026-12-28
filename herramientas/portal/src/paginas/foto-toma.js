/* La toma del Modo foto: el paisaje, el Mitpet, los adornos y el marco, dibujados en un lienzo de cualquier tamaño. */
import ADORNOS from '../datos/adornos-de-foto.json' with { type: 'json' };
import MARCOS from '../datos/marcos-de-foto.json' with { type: 'json' };

export { ADORNOS, MARCOS };

const SUELO = 0.93; // a qué altura de la foto pisa el Mitpet
const vaEnElSuelo = adorno => adorno[0] === 'chispas';
const imagenes = {};

/* Una imagen lista para dibujarse, o null si no llegó: la foto sale con lo que haya. */
export function traeImagen(direccion) {
  if (!imagenes[direccion]) {
    imagenes[direccion] = new Promise(resuelve => {
      const imagen = new Image();
      imagen.onload = () => resuelve(imagen);
      imagen.onerror = () => {
        delete imagenes[direccion];
        resuelve(null);
      };
      imagen.src = direccion;
    });
  }
  return imagenes[direccion];
}

export function dibujoDeAdorno(id) {
  const carpeta = ADORNOS.findIndex(adorno => adorno[0] === id) < 3 ? 'decorado' : 'calcomania';
  return `img/foto/${carpeta}-${id}.webp`;
}

/* La imagen llena el lienzo sin deformarse; lo que sobra se recorta parejo. */
function llena(pincel, imagen, ancho, alto) {
  const escala = Math.max(ancho / imagen.naturalWidth, alto / imagen.naturalHeight);
  const suAncho = imagen.naturalWidth * escala;
  const suAlto = imagen.naturalHeight * escala;
  pincel.drawImage(imagen, (ancho - suAncho) / 2, (alto - suAlto) * 0.55, suAncho, suAlto);
}

function ponElMitpet(pincel, mitpet, ancho, alto, lugar) {
  const lado = Math.min(alto * 0.62, ancho * 0.72);
  const centro = lado / 2 + (ancho - lado) * lugar;
  pincel.fillStyle = '#00000033';
  pincel.beginPath();
  pincel.ellipse(centro, alto * SUELO, lado * 0.32, lado * 0.05, 0, 0, 7);
  pincel.fill();
  pincel.drawImage(mitpet, centro - lado / 2, alto * SUELO - lado * 0.96, lado, lado);
}

/* En adornos-de-foto.json: [id, nombre, lado (del lado corto), centro x, centro y]. Lo que va en el suelo se pone del
   lado donde no está el Mitpet. */
function ponElAdorno(pincel, adorno, imagen, ancho, alto, lugar) {
  const tope = Math.min(ancho, alto) * adorno[2];
  const escala = tope / Math.max(imagen.naturalWidth, imagen.naturalHeight);
  const chocan = vaEnElSuelo(adorno) && lugar < 0.3;
  const enX = Math.min(Math.max((chocan ? 1 - adorno[3] : adorno[3]) * ancho, tope / 2), ancho - tope / 2);
  const enY = Math.min(Math.max(adorno[4] * alto, tope / 2), alto - tope / 2);
  const suAncho = imagen.naturalWidth * escala;
  const suAlto = imagen.naturalHeight * escala;
  pincel.drawImage(imagen, enX - suAncho / 2, enY - suAlto / 2, suAncho, suAlto);
}

/* toma: { paisaje, mitpet, lugar (0 izquierda, 1 derecha), adornos: [[adorno, imagen]…] }, con las imágenes ya traídas. */
function dibujaLaToma(pincel, ancho, alto, toma) {
  if (toma.paisaje) {
    llena(pincel, toma.paisaje, ancho, alto);
  }
  toma.adornos
    .filter(([adorno]) => vaEnElSuelo(adorno))
    .forEach(([adorno, imagen]) => ponElAdorno(pincel, adorno, imagen, ancho, alto, toma.lugar));
  if (toma.mitpet) {
    ponElMitpet(pincel, toma.mitpet, ancho, alto, toma.lugar);
  }
  toma.adornos
    .filter(([adorno]) => !vaEnElSuelo(adorno))
    .forEach(([adorno, imagen]) => ponElAdorno(pincel, adorno, imagen, ancho, alto, toma.lugar));
}

function distancia([x, y], [otraX, otraY]) {
  return Math.hypot(otraX - x, otraY - y);
}

/* La foto puesta en la ventana de su marco, con su inclinación; el marco va encima y tapa las orillas. */
function dibujaEnmarcada(pincel, lado, toma, marco, dibujo) {
  const [esquina, derecha, abajo] = marco.toma.map(punto => punto.map(parte => (parte * lado) / 100));
  const ancho = distancia(esquina, derecha);
  const alto = distancia(esquina, abajo);
  const fondo = pincel.createRadialGradient(lado / 2, lado * 0.42, lado * 0.1, lado / 2, lado / 2, lado * 0.75);
  marco.fondo.forEach((color, indice) => fondo.addColorStop(indice, color));
  pincel.fillStyle = fondo;
  pincel.fillRect(0, 0, lado, lado);
  pincel.save();
  pincel.transform(
    (derecha[0] - esquina[0]) / ancho,
    (derecha[1] - esquina[1]) / ancho,
    (abajo[0] - esquina[0]) / alto,
    (abajo[1] - esquina[1]) / alto,
    esquina[0],
    esquina[1],
  );
  pincel.beginPath();
  pincel.rect(0, 0, ancho * 1.02, alto * 1.01);
  pincel.clip();
  dibujaLaToma(pincel, ancho * 1.02, alto * 1.01, toma);
  pincel.restore();
  pincel.drawImage(dibujo, 0, 0, lado, lado);
}

/* Deja la foto en el lienzo: apaisada, o cuadrada si lleva marco. */
export function tomaLaFoto(lienzo, toma, claveDeMarco, dibujoDelMarco) {
  const marco = dibujoDelMarco && MARCOS[claveDeMarco];
  const pincel = lienzo.getContext('2d');
  lienzo.width = marco ? 1080 : 1280;
  lienzo.height = marco ? 1080 : 640;
  if (marco) {
    dibujaEnmarcada(pincel, lienzo.width, toma, marco, dibujoDelMarco);
  } else {
    dibujaLaToma(pincel, lienzo.width, lienzo.height, toma);
  }
}
