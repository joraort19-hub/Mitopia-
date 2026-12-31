// Comprar en las tiendas: la ventana de confirmar y la de «¡Comprado!» enseñan el objeto en grande, sin marco cuadrado,
// sin nada encima, y caben en la pantalla.
//   node compra.cjs [--parte 1/3] [--solo comedor] [--capturas <carpeta>]
const { corre, esperaLaVentana, mezcla, loMalDeLaVentana } = require('./comun.cjs');
const { esperaLaPagina } = require('../../avisos-y-errores/pruebas/escenario.cjs');

const TIENDAS = [
  { nombre: 'comedor', ruta: 'comedor.html', tipo: 'com' },
  { nombre: 'boutique', ruta: 'tiendas.html?hoja=boutique', tipo: 'acc' },
  { nombre: 'pinceles', ruta: 'tiendas.html?hoja=pinceles', tipo: 'pin' },
  { nombre: 'puesto de Draco', ruta: 'puesto.html?t=draco', tipo: 'acc' },
  { nombre: 'bazar', ruta: 'tiendas.html?hoja=bazar', tipo: 'acc' },
  { nombre: 'nevería', ruta: 'puesto.html?en=aurora-neveria-copo-dulce', tipo: 'com' },
  { nombre: 'mercado', ruta: 'tiendas.html?hoja=mercado', tipo: 'com' },
];
const MODOS = [
  { pantalla: 'laptop', lado: 190 },
  { pantalla: 'celular', lado: 190 },
  { pantalla: 'celular acostado', lado: 115 },
];

/** Corre en la página: lo que está mal en el objeto de la ventana. `lado` es lo menos que debe medir. */
function loMalDelObjeto(lado) {
  const cuerpo = [...document.querySelectorAll('.dlg-cuerpo')].pop(), pieza = cuerpo && cuerpo.querySelector('.pieza');
  if (!pieza) return ['no se ve el objeto'];
  const males = [], dibujo = pieza.lastElementChild, caja = dibujo.getBoundingClientRect();
  if (Math.min(caja.width, caja.height) < lado) males.push(`el objeto mide ${Math.round(caja.width)}×${Math.round(caja.height)} y debe medir al menos ${lado}`);
  if (dibujo.matches('.ico') && !getComputedStyle(dibujo).backgroundImage.includes('url(')) males.push('el objeto no tiene dibujo');
  for (const foto of pieza.querySelectorAll('img')) if (!foto.naturalWidth) males.push(`no cargó ${foto.getAttribute('src')}`);
  const encima = document.elementFromPoint(caja.left + caja.width / 2, caja.top + caja.height / 2);
  if (!pieza.contains(encima)) males.push(`algo tapa el objeto: ${encima.localName}.${encima.className}`);
  for (let marco = pieza; marco !== cuerpo; marco = marco.parentElement) {
    const estilo = getComputedStyle(marco);
    if (parseFloat(estilo.borderTopWidth) || estilo.backgroundImage !== 'none' || estilo.backgroundColor !== 'rgba(0, 0, 0, 0)') males.push(`hay un marco detrás del objeto: ${marco.className}`);
  }
  return males;
}

/** Lo del Bazar cuesta más de lo que trae la cuenta de prueba. */
async function conMitopuntos(pagina) {
  await pagina.evaluate(() => {
    const cuenta = localStorage.getItem('mitopia_sesion').replace(/"/g, ''), suya = window.MITOPIA_CLASICA.lee(cuenta);
    window.MITOPIA_CLASICA.escribe(cuenta, { ...suya, coins: 5000000 });
  });
  await pagina.reload();
  await esperaLaPagina(pagina);
}

corre('comprar en las tiendas', mezcla(TIENDAS, MODOS), async (pagina, { tipo, lado }) => {
  const revisa = async (cual) => {
    await esperaLaVentana(pagina);
    return [...await pagina.evaluate(loMalDelObjeto, lado), ...await pagina.evaluate(loMalDeLaVentana)].map((mal) => `${cual}: ${mal}`);
  };
  await conMitopuntos(pagina);
  const barato = await pagina.evaluate((suTipo) => [...document.querySelectorAll(`.tarjeta.comprable[data-t="${suTipo}"]:not(.agotado)`)].sort((una, otra) => una.dataset.p - otra.dataset.p)[0]?.dataset.id, tipo);
  if (!barato) return ['no hay nada que comprar'];
  await pagina.locator(`.tarjeta.comprable[data-t="${tipo}"][data-id="${barato}"]`).first().click();
  const males = await revisa('al confirmar');
  await Promise.all([pagina.waitForNavigation(), pagina.locator('.dlg a.btn', { hasText: 'Comprar' }).click()]);
  await esperaLaPagina(pagina);
  males.push(...await revisa('ya comprado'));
  if (!/mochila/.test(await pagina.locator('.dlg').last().textContent())) males.push('no dice que ya está en la mochila');
  return males;
});
