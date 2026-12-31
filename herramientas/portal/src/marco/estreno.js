/* El estreno de un tema pintado: al elegirlo se ve un momento su dibujo con su nombre, y detrás la página ya se cambió. En los que traen
   telón, llena la pantalla y el nombre va en su emblema; en los demás es una escena con un listón.
   Sus estilos están en herramientas/pieles/recursos/piezas.pieles.css. */
const SE_QUEDA = 1700; /* milésimas */
const SE_VA = 350; /* lo que tarda en irse; la hoja de estilos usa lo mismo */
const CON_TELON = ['cine', 'maquinitas', 'globos'];

function sinMovimiento() {
  return document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion:reduce)').matches;
}

function dibujo(clave, pieza) {
  const imagen = new Image();
  imagen.src = `img/temas/${clave}/${pieza}.webp`;
  imagen.alt = '';
  return imagen;
}

/* Llama a `cambia` y estrena el tema `clave`. Si la persona pidió menos movimiento, solo cambia. */
export function conEstreno(clave, nombre, cambia) {
  if (sinMovimiento()) {
    return cambia();
  }
  const [fondo, letrero] = CON_TELON.includes(clave) ? ['telon', 'emblema'] : ['escena', 'liston'];
  const dibujos = [dibujo(clave, fondo), dibujo(clave, letrero)];
  Promise.all(dibujos.map(cada => cada.decode())).then(() => {
    const estreno = document.createElement('div');
    estreno.className = `estreno-tema con-${fondo}`;
    estreno.setAttribute('aria-hidden', 'true');
    const conNombre = document.createElement('b');
    const letras = document.createElement('span');
    letras.textContent = nombre;
    conNombre.append(dibujos[1], letras);
    estreno.append(dibujos[0], conNombre);
    document.body.appendChild(estreno);
    cambia();
    const cierra = () => {
      estreno.classList.add('se-va');
      setTimeout(() => estreno.remove(), SE_VA);
    };
    const solo = setTimeout(cierra, SE_QUEDA);
    estreno.addEventListener('click', () => {
      clearTimeout(solo);
      cierra();
    });
  }, cambia);
}
