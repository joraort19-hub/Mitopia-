// Las tarjetas de objetos en cada vista del catálogo: el dibujo sin marco y a su tamaño, el precio en un solo renglón y nada
// fuera de la tarjeta.
//   node tarjetas.cjs [--parte 1/3] [--solo boutique] [--capturas <carpeta>]
const { corre, esperaQuieta, mezcla } = require('./comun.cjs');

const LUGARES = [
  ...['comedor.html', 'tiendas.html?hoja=mercado', 'tiendas.html?hoja=boutique', 'tiendas.html?hoja=pinceles', 'tiendas.html?hoja=bazar', 'puesto.html?t=draco'].map((ruta) => ({ nombre: ruta.split('.')[0], ruta })),
  { nombre: 'codice', ruta: 'codice.html?ver=acc' },
  { nombre: 'cofres', ruta: 'tiendas.html?hoja=curiosidades&ver=cof' },
];
const MODOS = [
  { pantalla: 'laptop', lado: 96 },
  { nombre: 'compacta de noche', pantalla: 'laptop', lado: 64, preferencias: { dens: 'compacta', noche: 'si' } },
  { pantalla: 'celular', lado: 84 },
  { nombre: 'compacta', pantalla: 'celular', lado: 64, preferencias: { dens: 'compacta' } },
  { nombre: 'en lista', pantalla: 'celular', lado: 52, preferencias: { dens: 'lista' } },
];

/** Corre en la página. `lado` es lo menos que debe medir el dibujo de una tarjeta en esta vista. */
function loMalDeLasTarjetas(lado) {
  const males = [];
  const tarjetas = [...document.querySelectorAll('.de-objeto')].filter((tarjeta) => tarjeta.offsetWidth);
  if (!tarjetas.length) return ['no hay tarjetas de objetos'];
  for (const tarjeta of tarjetas) {
    const suya = tarjeta.getBoundingClientRect(), pieza = tarjeta.querySelector('.pieza'), precio = tarjeta.querySelector('.precio');
    const nombre = tarjeta.dataset.n || tarjeta.querySelector('b')?.textContent;
    for (const hijo of tarjeta.children) {
      const caja = hijo.getBoundingClientRect();
      if (caja.width && (caja.left < suya.left - 1 || caja.right > suya.right + 1 || caja.bottom > suya.bottom + 1)) males.push(`«${nombre}» se sale: ${hijo.className || hijo.localName}`);
    }
    if (!pieza) {
      males.push(`«${nombre}» no enseña su objeto`);
      continue;
    }
    if (pieza.offsetWidth < lado) males.push(`«${nombre}» se ve a ${pieza.offsetWidth} px y debe verse al menos a ${lado}`);
    if (parseFloat(getComputedStyle(pieza).borderTopWidth) || tarjeta.querySelector('.marco-obj')) males.push(`«${nombre}» trae marco`);
    if (precio && precio.getClientRects().length && precio.offsetHeight > 34) males.push(`«${nombre}» parte su precio en dos renglones`);
  }
  return males.slice(0, 8);
}

corre('las tarjetas de objetos', mezcla(LUGARES, MODOS), async (pagina, { lado }) => {
  await esperaQuieta(pagina);
  return pagina.evaluate(loMalDeLasTarjetas, lado);
});
