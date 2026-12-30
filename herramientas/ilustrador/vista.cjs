/* La vista de los temas pintados en el selector del portal: el mapa del mundo con el tema puesto, como en las maquetas de JROV.
   NODE_PATH=$(npm root -g) node vista.cjs <carpeta> [tema…]   →  <carpeta>/<tema>.png
   Después, `cose.py --vistas <carpeta>` las lleva a img/pieles/. */
const fs = require('fs');
const path = require('path');
const { abreNavegador, abrePagina, apartaLosAvisos, cuentaDePrueba, enElDia } = require('../juegos3d/prueba/arnes.cjs');

const ANCHO = 1420, ALTO = 799;
const UN_DIA_CUALQUIERA = '2027-02-14T12:00:00';      /* sin fiestas ni adornos de temporada en la página */
/* Lo que cabe en una miniatura: la barra, el estandarte, el menú, el Mitpet y el mapa. */
const EN_MINIATURA = `
 #sitio{grid-template-areas:"barra barra" "est est" "lat main"!important}
 #jugador,#pie,.tira,.elige-piel,#contenido>:not(.mapa){display:none!important}
 #contenido{padding:14px!important;margin-top:4px!important}
 .estandarte{margin:8px 200px 0!important}
 #lateral .pl-botones{gap:2px!important}
 #comp,.nube-pildora,.nube238{display:none!important}`;

async function retrata(navegador, tema, carpeta) {
  const { pagina } = await abrePagina(navegador, 'ayuda.html', { ancho: ANCHO, alto: ALTO, densidad: 1.4, estado: cuentaDePrueba(), antes: enElDia(UN_DIA_CUALQUIERA) });
  await pagina.addInitScript((piel) => {
    localStorage.setItem('mitopia_pref', JSON.stringify({ ...JSON.parse(localStorage.getItem('mitopia_pref') || '{}'), piel, noche: 'no' }));
  }, tema);
  await pagina.goto(new URL('mapa.html', pagina.url()).href);
  await pagina.waitForTimeout(1500);
  await apartaLosAvisos(pagina);
  await pagina.addStyleTag({ content: EN_MINIATURA });
  await pagina.waitForTimeout(1000);
  await pagina.screenshot({ path: path.join(carpeta, `${tema}.png`) });
}

(async () => {
  const [carpeta, ...elegidos] = process.argv.slice(2);
  const todos = fs.readdirSync(path.join(__dirname, 'datos', 'temas')).map((archivo) => path.basename(archivo, '.json'));
  const navegador = await abreNavegador();
  await Promise.all((elegidos.length ? elegidos : todos).map((tema) => retrata(navegador, tema, carpeta)));
  await navegador.close();
})();
