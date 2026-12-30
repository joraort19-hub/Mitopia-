/* Lo último que se le pone al marco de cada página: la versión en el pie y, en las tiras de secciones que se escribieron
   antes de que existieran, las dos entradas del mundo en línea. */
import { VERSION } from '../version.js';

const EN_LAS_TIRAS = [
  { pagina: 'plaza.html?hoja=jugadores', icono: 'ic-mapa', nombre: 'Mundo en línea' },
  { pagina: 'plaza.html', icono: 'ic-personas', nombre: 'Plaza en vivo' },
];

function diceLaVersion() {
  const texto = document.querySelector('.copy')?.firstChild;
  if (texto?.nodeValue) texto.nodeValue = texto.nodeValue.replace(/v\d+\.\d+/, `v${VERSION}`);
}

function completaLasTiras() {
  document.querySelectorAll('.tira a[href="plaza.html?hoja=jugadores"]').forEach(vecinos => {
    if (vecinos.parentNode.querySelector('a[href="plaza.html"]')) return;
    vecinos.before(
      ...EN_LAS_TIRAS.map(({ pagina, icono, nombre }) => {
        const enlace = document.createElement('a');
        enlace.href = pagina;
        enlace.innerHTML = `<i class="ic ${icono}" aria-hidden="true"></i>${nombre}<span class="etiq">NUEVO</span>`;
        return enlace;
      }),
    );
  });
}

export function terminaElMarco() {
  setTimeout(() => {
    diceLaVersion();
    completaLasTiras();
  }, 0);
}
