// Cada ventana del sitio, abierta como la abre quien juega: cabe en la pantalla, nada se le sale y su X se ve.
//   node ventanas.cjs [--parte 1/3] [--solo lupa] [--capturas <carpeta>]
const { corre, esperaLaVentana, mezcla, loMalDeLaVentana } = require('./comun.cjs');
const { esperaLaPagina } = require('../../avisos-y-errores/pruebas/escenario.cjs');

const pica = (selector) => (pagina) => pagina.evaluate((cual) => {
  const boton = document.querySelector(cual);
  if (!boton) throw new Error(`no está ${cual}`);
  boton.scrollIntoView({ block: 'center' });
  boton.click();
}, selector);
const picaElQueDice = (texto) => (pagina) => pagina.evaluate((dice) => {
  const boton = [...document.querySelectorAll('main button,main a.btn')].find((cada) => cada.textContent.includes(dice));
  if (!boton) throw new Error(`no hay botón que diga «${dice}»`);
  boton.scrollIntoView({ block: 'center' });
  boton.click();
}, texto);
/** Los avisos salen de a uno: el que trae este botón puede tardar en llegar. */
const picaEnSuAviso = (texto) => (pagina) => pagina.getByRole('button', { name: texto }).click({ timeout: 40000 });
/** Lo que nadie pidió sale una vez por visita: la primera es del avatar que se acaba de ganar. */
const enOtraVisita = (haz) => async (pagina) => {
  await pagina.evaluate(() => sessionStorage.clear());
  await pagina.reload();
  await haz(pagina);
};
/** Para los botones que recargan la página y abren su ventana al volver. */
const picaYVuelve = (selector) => async (pagina) => {
  await Promise.all([pagina.waitForNavigation(), pica(selector)(pagina)]);
  await esperaLaPagina(pagina, 1500);
};

const VENTANAS = [
  { nombre: 'lupa', ruta: 'tiendas.html?hoja=boutique', abre: pica('.de-objeto .ver') },
  { nombre: 'lupa de comida', ruta: 'comedor.html', abre: pica('.de-objeto .ver') },
  { nombre: 'lupa de leyenda', ruta: 'tiendas.html?hoja=boutique', abre: pica('.surt-vitrina .ver') },
  { nombre: 'agotado', ruta: 'tiendas.html?hoja=boutique', abre: pica('.tarjeta.comprable.agotado') },
  { nombre: 'pincel', ruta: 'tiendas.html?hoja=pinceles', abre: pica('.tarjeta.comprable:not(.agotado)') },
  { nombre: 'personaje', ruta: 'isla.html', abre: pica('.por-aqui [data-cual="personaje"] button') },
  { nombre: 'viajero', ruta: 'album.html?hoja=pasaporte', abre: pica('[data-vecino]') },
  { nombre: 'avatar', ruta: 'album.html?hoja=avatares', abre: pica('.av-galeria li button,.av-galeria li a') },
  { nombre: 'pedazo', ruta: 'comedor.html?hoja=omelette', abre: picaYVuelve('#platillo-dyn a.btn') },
  { nombre: 'rueda', ruta: 'rueda.html', abre: picaElQueDice('Girar la rueda') },
  { nombre: 'carta', ruta: 'ciudad-aurora.html', conVentanas: true, abre: enOtraVisita(picaEnSuAviso('Leer la carta')) },
];
const MODOS = [{ pantalla: 'laptop' }, { pantalla: 'celular' }, { pantalla: 'celular acostado' }];

corre('las ventanas del sitio', mezcla(VENTANAS, MODOS), async (pagina, { abre }) => {
  if (abre) await abre(pagina);
  await esperaLaVentana(pagina);       // la rueda tarda en pararse
  return pagina.evaluate(loMalDeLaVentana);
});
