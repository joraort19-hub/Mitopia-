// Ningún texto ajeno se vuelve parte de una página: ni el de una partida editada, ni el de una dirección armada para engañar.
//   node html_ajeno.cjs partida|direccion|visita [--parte 1/3] [--solo <trozo de la dirección>]
//     partida     cada página, hoja e interior, con la partida llena de HTML (partida_hostil.cjs)
//     direccion   lo mismo en todos los datos que una página lee de su dirección, con una cuenta normal
//     visita      igual que «direccion», sin cuenta
const arnes = require('../../juegos3d/prueba/arnes.cjs');
const { AJENO, partidaHostil } = require('./partida_hostil.cjs');

const A_LA_VEZ = 4;
const LO_QUE_LEEN = `aviso mal nick j m241 m241a volver sorbo dlg pz h secreto e t id q pa pb j3d gira i especie reac tipo u prev ver puerta m con juego
  nombre pet sala dia mes cual lugar de a n x k lleva tema piel`.split(/\s+/);
const SIN_RED = /Failed to load resource|ERR_|image/;      // las imágenes de esta prueba no existen
const ESTADOS = { partida: partidaHostil, direccion: arnes.cuentaDePrueba, visita: () => undefined };

const [, , modo = 'partida', ...resto] = process.argv;
const opciones = { parte: '1/1', solo: '' };
for (let i = 0; i < resto.length; i += 2) opciones[resto[i].replace(/^--/, '')] = resto[i + 1];

function direcciones() {
  if (modo === 'partida') return [...arnes.lasPaginas(), ...arnes.losLugares()];
  const datos = new URLSearchParams(LO_QUE_LEEN.map((dato) => [dato, `v${AJENO}`]));
  return [...arnes.lasPaginas(), ...arnes.losLugares().slice(0, 6)]
    .map((pagina) => `${pagina}${pagina.includes('?') ? '&' : '?'}${datos}#${encodeURIComponent(AJENO)}`);
}

/** Corre en la página: dónde quedó una etiqueta ajena y dónde se ve un texto escapado dos veces. */
function loQueSeColo() {
  const donde = (elemento) => `${elemento.parentElement.tagName.toLowerCase()} «${elemento.parentElement.textContent.trim().slice(0, 40)}»`;
  return {
    ajenos: [...new Set([...document.querySelectorAll('[data-ajeno]')].map(donde))],
    doble: [...document.querySelectorAll('#contenido *')].filter((uno) => !uno.children.length && /&(lt|quot|#39|amp);/.test(uno.textContent)).map(donde),
  };
}

const sinImagenes = (contexto) => contexto.route(/\.(webp|avif|png|jpe?g|woff2)(\?|$)/, (ruta) => ruta.fulfill({ status: 200, contentType: 'image/webp', body: '' }));

(async () => {
  const [parte, partes] = opciones.parte.split('/').map(Number);
  const pendientes = direcciones().filter((una, lugar) => una.includes(opciones.solo) && lugar % partes === parte - 1);
  const cuantas = pendientes.length, fallas = [], estado = ESTADOS[modo]();
  const navegador = await arnes.abreNavegador();
  const revisa = async (direccion) => {
    const corta = direccion.slice(0, 60);
    const abierta = await arnes.abrePagina(navegador, direccion, { ancho: 1000, alto: 700, estado, hasta: 'domcontentloaded', prepara: sinImagenes });
    try {
      await abierta.pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'), null, { timeout: 9000 });
      await abierta.pagina.waitForTimeout(600);      // lo que se dibuja un instante después
      const { ajenos, doble } = await abierta.pagina.evaluate(loQueSeColo);
      fallas.push(...ajenos.map((lugar) => `${corta}: HTML ajeno en ${lugar}`), ...doble.map((lugar) => `${corta}: escapado dos veces en ${lugar}`));
    } catch (error) {
      fallas.push(`${corta}: ${error.message.split('\n')[0]}`);
    }
    fallas.push(...new Set(abierta.errores.filter((error) => !SIN_RED.test(error)).map((error) => `${corta}: ${error}`)));
    await abierta.cierra();
  };
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (pendientes.length) await revisa(pendientes.shift()); }));
  await navegador.close();
  fallas.forEach((falla) => console.log('FALLA', falla));
  console.log(`html_ajeno ${modo}: ${cuantas} páginas, ${fallas.length} fallas`);
  process.exit(fallas.length ? 1 : 0);
})();
