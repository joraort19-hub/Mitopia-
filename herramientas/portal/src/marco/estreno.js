/* El estreno de un tema pintado: al elegirlo se ve su escena con el listón de su nombre, y detrás la página ya se cambió.
   Sus estilos están en herramientas/pieles/recursos/piezas.pieles.css. */
const SE_QUEDA = 1700; /* milésimas */
const SE_VA = 350; /* lo que tarda en irse; la hoja de estilos usa lo mismo */

function sinMovimiento() {
  return document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion:reduce)').matches;
}

/* Llama a `cambia` y estrena el tema `clave`. Si la persona pidió menos movimiento, solo cambia. */
export function conEstreno(clave, nombre, cambia) {
  if (sinMovimiento()) {
    return cambia();
  }
  const escena = new Image();
  escena.src = `img/temas/${clave}/escena.webp`;
  escena.alt = '';
  escena.decode().then(() => {
    const estreno = document.createElement('div');
    estreno.className = 'estreno-tema';
    estreno.setAttribute('aria-hidden', 'true');
    estreno.style.setProperty('--liston', `url("img/temas/${clave}/liston.webp")`);
    const liston = document.createElement('b');
    liston.textContent = nombre;
    estreno.append(escena, liston);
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
