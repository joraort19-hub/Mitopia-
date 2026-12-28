/* Trae en-linea.js (cuentas y nube) a las páginas que no lo piden por su cuenta, si el sitio tiene servidor. */
function trae(archivo, alLlegar) {
  const guion = document.createElement('script');
  guion.src = archivo;
  guion.onload = alLlegar;
  document.head.appendChild(guion);
}

export function traeElMundoEnLinea() {
  if (window.MitopiaNube || document.querySelector('script[src="en-linea.js"]')) return;
  trae('social-config.js', () => {
    if (window.MITOPIA_SOCIAL?.url) trae('en-linea.js', null);
  });
}
