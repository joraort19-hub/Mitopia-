// Las 40 revisiones de «Avisos que no se enciman» que pidió JROV: 40 situaciones distintas (página, pantalla, tema, de
// noche, de visita o con cuenta, y lo que está pasando). En cada una se mide lo que se ve en cada momento y la página
// entera al deslizarla (ver `loMalAcomodado` en escenario.cjs), y no puede haber ningún error en la consola.
//
//   node cuarenta.cjs [--solo 3,17] [--de-noche] [--capturas <carpeta>] [--informe <archivo.md>]
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador } = require('../../juegos3d/prueba/arnes.cjs');
const E = require('./escenario.cjs');

const GENTE = ['Luna', 'Beto', 'Citlali', 'Dante', 'Emilia', 'Fernanda', 'Gabo', 'Hugo', 'Ivonne', 'Julián', 'Karina', 'Lalo'];
const RESPUESTA = [{ nueva: true, atendido_en: '2026-12-27T10:00:00Z', sobre: 'NombreLargoDeVeinte1', respuesta: 'Gracias por avisar. Revisamos la plática, quitamos el mensaje y hablamos con esa persona para que no se repita.' }];
const PREMIO = [{ mitopuntos: 25000, objeto: null, cantidad: 0, tipo: null, nota: 'Por ayudar a encontrar un error.' }];
const A_LA_VEZ = 4;                           // páginas abiertas al mismo tiempo

/** Pone un aviso como lo ponen las páginas después de una acción: escribiendo en #aviso. */
const dice = (pagina, texto, mal = false) => pagina.evaluate(([elTexto, esMalo]) => {
  const aviso = document.getElementById('aviso');
  aviso.className = esMalo ? 'aviso mal' : 'aviso';
  aviso.textContent = elTexto;
  aviso.hidden = false;
}, [texto, mal]);

const versionNueva = (pagina) => pagina.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));

/** Hace creer a la página que ya la atendía una copia sin conexión: así sale el aviso de versión nueva. */
const CON_VERSION_ANTERIOR = { content: 'Object.defineProperty(navigator, "serviceWorker", { value: Object.assign(new EventTarget(), { controller: { postMessage() {} }, register: () => Promise.resolve({}), ready: new Promise(() => {}), getRegistration: () => Promise.resolve() }) });' };

/** Lo de siempre: como llega la página, sus tarjetas al cerrar las ventanas y la página entera sin tarjetas. */
async function recorrido(pagina, mira) {
  await mira('al llegar');
  await E.cierraLasVentanas(pagina);
  await pagina.waitForTimeout(500);
  await mira('con las tarjetas del día');
  await E.quitaLasTarjetas(pagina);
  await mira('sin tarjetas');
  await mira.alDeslizar();
}

/** Lo mismo que `recorrido`, pero primero hace algo con la página ya despejada. */
const despuesDe = (accion) => async (pagina, mira) => {
  await E.cierraLasVentanas(pagina);
  await E.quitaLasTarjetas(pagina);
  await accion(pagina, mira);
  await E.quitaLasTarjetas(pagina);
  await mira.alDeslizar();
};

async function abreLaConexion(pagina, mira) {
  await pagina.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await pagina.waitForTimeout(430);
  for (let y = 0; y < 3000 && !(await pagina.locator('.nube-pildora').isVisible()); y += 120) {
    await pagina.evaluate((donde) => scrollTo({ top: donde, behavior: 'instant' }), y);
    await pagina.waitForTimeout(430);
  }
  await pagina.locator('.nube-pildora').click();
  await pagina.waitForTimeout(350);
  await mira('con la lista de quién está en línea abierta');
  await pagina.locator('.nube-pildora').click();
  await pagina.mouse.click(2, 2);
}

async function abreElMenu(pagina, mira) {
  await pagina.locator('#abre-menu').click();
  await pagina.waitForTimeout(400);
  await mira('con el menú abierto');
  await pagina.locator('#cierra-menu').click();
  await pagina.waitForTimeout(300);
  await mira('al cerrar el menú');
}

const REVISIONES = [
  // --- lo que JROV señaló: en computadora tapaban el panel de tu criatura
  { que: 'Perfil de tu criatura', ruta: 'criatura.html', pantalla: 'laptop', hace: recorrido },
  { que: 'Perfil de tu criatura', ruta: 'criatura.html', pantalla: 'computadora', preferencias: { piel: 'bosque' }, nube: { gente: GENTE }, hace: recorrido },
  { que: 'Perfil de tu criatura, con la lista de conectados abierta', ruta: 'criatura.html', pantalla: 'pantalla ancha', preferencias: { piel: 'real' }, nube: { gente: GENTE, regalos: 3 }, hace: despuesDe(abreLaConexion) },
  { que: 'Perfil de tu criatura', ruta: 'criatura.html', pantalla: 'celular', hace: recorrido },
  { que: 'Perfil de tu criatura, letra enorme', ruta: 'criatura.html', pantalla: 'celular chico', preferencias: { letra: 'enorme' }, hace: recorrido },
  // --- la portada
  { que: 'Portada con cuenta', ruta: 'index.html', pantalla: 'laptop', preferencias: { piel: 'nevada' }, nube: { gente: GENTE.slice(0, 2) }, hace: recorrido },
  { que: 'Portada con cuenta, de noche', ruta: 'index.html', pantalla: 'celular', preferencias: { noche: 'si' }, hace: recorrido },
  { que: 'Portada de visita', ruta: 'index.html', pantalla: 'celular chico', visita: true, hace: recorrido },
  { que: 'Portada de visita', ruta: 'index.html', pantalla: 'pantalla ancha', visita: true, preferencias: { piel: 'nochebuena' }, hace: recorrido },
  // --- mapas y tierras
  { que: 'Mapa del mundo', ruta: 'mapa.html', pantalla: 'laptop', preferencias: { piel: 'aurora' }, nube: { gente: GENTE }, hace: recorrido },
  { que: 'Centro de Mitopía', ruta: 'isla.html', pantalla: 'celular acostado', hace: recorrido },
  { que: 'Centro de Mitopía, de noche', ruta: 'isla.html', pantalla: 'tableta', preferencias: { noche: 'si', piel: 'aurora' }, hace: recorrido },
  { que: 'Mapa del mundo de visita', ruta: 'mapa.html', pantalla: 'celular', visita: true, hace: recorrido },
  // --- lo que acabas de hacer
  { que: 'Mochila: resultado de una acción', ruta: 'mochila.html', pantalla: 'celular', hace: despuesDe(async (pagina, mira) => {
    await dice(pagina, 'Le diste Pan de nube a Grifito. ¡Quedó muy contenta y con ganas de jugar!');
    await pagina.waitForTimeout(350);
    await mira('con el resultado de darle de comer');
    await dice(pagina, 'Ya no tienes Pan de nube.', true);
    await pagina.waitForTimeout(350);
    await mira('con un segundo resultado, que no salió bien');
  }) },
  { que: 'Mochila: resultado de una acción, de noche', ruta: 'mochila.html', pantalla: 'laptop', preferencias: { noche: 'si', piel: 'bosque' }, hace: despuesDe(async (pagina, mira) => {
    await dice(pagina, 'La Linterna de latón ya está en tu mochila. Puedes ver para qué sirve cuando quieras en la página de Tus tesoros.');
    await pagina.waitForTimeout(350);
    await mira('con el resultado');
  }) },
  { que: 'Banco: depósito de verdad', ruta: 'banco.html', pantalla: 'laptop', preferencias: { piel: 'clasico' }, hace: despuesDe(async (pagina, mira) => {
    await pagina.locator('main form input[type=number]:visible').first().fill('100');
    await pagina.locator('main form:has(input[type=number]) button:visible').first().click();
    await E.esperaLaPagina(pagina);
    await mira('después de depositar 100 Mitopuntos');
  }) },
  { que: 'Ajustes: guardar de verdad', ruta: 'ajustes.html', pantalla: 'celular', hace: despuesDe(async (pagina, mira) => {
    await pagina.locator('#ajustes-dyn form button:visible').first().click();
    await E.esperaLaPagina(pagina);
    await mira('después de guardar');
  }) },
  // --- ventanas: una a la vez
  { que: 'Carta de un vecino y premio de JROV el mismo día', ruta: 'criatura.html', pantalla: 'laptop', nube: { gente: GENTE, premio: PREMIO }, hace: async (pagina, mira) => {
    await pagina.waitForTimeout(700);
    await mira('con la carta abierta');
    await pagina.evaluate(() => document.querySelector('.dlg .dlg-cab button')?.click());
    await pagina.waitForTimeout(700);
    await mira('al cerrar la carta');
    await recorrido(pagina, mira);
  } },
  { que: 'Carta de un vecino y premio de JROV el mismo día', ruta: 'index.html', pantalla: 'celular', nube: { gente: GENTE, premio: PREMIO }, hace: async (pagina, mira) => {
    await pagina.waitForTimeout(700);
    await mira('con la carta abierta');
    await pagina.evaluate(() => document.querySelector('.dlg .dlg-cab button')?.click());
    await pagina.waitForTimeout(700);
    await mira('al cerrar la carta');
    await recorrido(pagina, mira);
  } },
  { que: 'Respuesta a un reporte y dos regalos en el buzón', ruta: 'tiendas.html', pantalla: 'laptop', nube: { gente: GENTE, respuestas: RESPUESTA, regalos: 2 }, hace: recorrido },
  { que: 'Respuesta a un reporte y un regalo en el buzón', ruta: 'tiendas.html', pantalla: 'celular chico', preferencias: { piel: 'jengibre' }, nube: { gente: GENTE, respuestas: RESPUESTA, regalos: 1 }, hace: async (pagina, mira) => {
    await E.cierraLasVentanas(pagina);
    await pagina.waitForTimeout(400);
    for (let turno = 1; turno <= 4 && await pagina.locator('.ra-lista > *').count(); turno++) {
      await mira(`tarjetas, turno ${turno}`);
      await pagina.evaluate(() => window.MITOPIA_AVISOS.quita(document.querySelector('.ra-lista > *')));
      await pagina.waitForTimeout(600);
    }
    await mira.alDeslizar();
  } },
  // --- todo al mismo tiempo
  { que: 'Todo a la vez: premios, resultado, respuesta, regalos y versión nueva', ruta: 'diarias.html?hoja=misiones', pantalla: 'laptop', antes: CON_VERSION_ANTERIOR, nube: { gente: GENTE, respuestas: RESPUESTA, regalos: 5 }, hace: async (pagina, mira) => {
    await E.cierraLasVentanas(pagina);
    await versionNueva(pagina);
    await dice(pagina, '¡Misión cumplida! Ganaste 1,500 Mitopuntos y una estampa para tu álbum.');
    for (let turno = 1; turno <= 6; turno++) {
      await pagina.waitForTimeout(400);
      if (!await pagina.locator('.ra-lista > *').count()) break;
      await mira(`tarjetas, turno ${turno}`);
      await pagina.evaluate(() => window.MITOPIA_AVISOS.quita(document.querySelector('.ra-lista > *')));
    }
    await E.quitaLasTarjetas(pagina);
    await mira.alDeslizar();
  } },
  { que: 'Todo a la vez: premios, resultado, respuesta, regalos y versión nueva', ruta: 'diarias.html?hoja=misiones', pantalla: 'celular', antes: CON_VERSION_ANTERIOR, nube: { gente: GENTE, respuestas: RESPUESTA, regalos: 5 }, hace: async (pagina, mira) => {
    await E.cierraLasVentanas(pagina);
    await versionNueva(pagina);
    await dice(pagina, '¡Misión cumplida! Ganaste 1,500 Mitopuntos y una estampa para tu álbum.');
    for (let turno = 1; turno <= 6; turno++) {
      await pagina.waitForTimeout(400);
      if (!await pagina.locator('.ra-lista > *').count()) break;
      await mira(`tarjetas, turno ${turno}`);
      await pagina.evaluate(() => window.MITOPIA_AVISOS.quita(document.querySelector('.ra-lista > *')));
    }
    await E.quitaLasTarjetas(pagina);
    await mira.alDeslizar();
  } },
  // --- el menú del celular
  { que: 'Menú del celular con la conexión', ruta: 'mapa.html', pantalla: 'celular', nube: { gente: GENTE, regalos: 2 }, hace: despuesDe(abreElMenu) },
  { que: 'Menú del celular, de noche y sin conexión', ruta: 'album.html?hoja=coleccion', pantalla: 'celular chico', preferencias: { noche: 'si' }, hace: despuesDe(abreElMenu) },
  // --- comunidad
  { que: 'Plaza en vivo: al escribir', ruta: 'plaza.html', pantalla: 'celular', nube: { gente: GENTE }, hace: despuesDe(async (pagina, mira) => {
    const caja = pagina.locator('main input[type=text]:visible, main textarea:visible').first();
    if (await caja.count()) await caja.focus();
    await pagina.waitForTimeout(300);
    await mira('con el cursor en la caja de texto');
  }) },
  { que: 'Plaza en vivo', ruta: 'plaza.html', pantalla: 'laptop', nube: { gente: GENTE }, hace: recorrido },
  { que: 'Clubes', ruta: 'plaza.html?hoja=clubes', pantalla: 'tableta acostada', preferencias: { piel: 'aurora' }, hace: recorrido },
  { que: 'Trueques', ruta: 'plaza.html?hoja=trueques', pantalla: 'computadora', preferencias: { noche: 'si', piel: 'real' }, hace: recorrido },
  // --- tiendas y listas largas
  { que: 'Supermercado: lo que vende y sus vecinas', ruta: 'tiendas.html?hoja=mercado', pantalla: 'laptop', nube: { gente: GENTE }, hace: recorrido },
  { que: 'Códice de Mitopía: todas las tiendas, letra grande', ruta: 'codice.html?ver=tiendas', pantalla: 'celular', preferencias: { letra: 'grande', piel: 'nevada' }, hace: recorrido },
  { que: 'Especies: la lista completa', ruta: 'especies.html', pantalla: 'tableta', visita: true, preferencias: { piel: 'jengibre' }, hace: recorrido },
  { que: 'Juegos', ruta: 'juegos.html', pantalla: 'celular acostado', visita: true, preferencias: { noche: 'si' }, hace: recorrido },
  { que: 'El Heraldo', ruta: 'noticias.html', pantalla: 'laptop', preferencias: { letra: 'enorme' }, hace: recorrido },
  // --- jugar y entrar: ahí tu Mitpet no sale
  { que: 'Un juego abierto', ruta: 'juego.html?hoja=memorama', pantalla: 'laptop', nube: { gente: GENTE }, hace: recorrido },
  { que: 'Un juego abierto', ruta: 'juego.html?hoja=trineo', pantalla: 'celular', visita: true, hace: recorrido },
  { que: 'Entrar o crear cuenta', ruta: 'entrar.html', pantalla: 'celular chico', visita: true, hace: recorrido },
  // --- quien necesita otra lectura
  { que: 'La Orquesta, sin animaciones y con alto contraste', ruta: 'tesoros.html?hoja=orquesta', pantalla: 'laptop', preferencias: { quieto: true, contraste: true }, hace: recorrido },
  { que: 'Diarias, con lectura fácil, más espacio y una mano', ruta: 'diarias.html', pantalla: 'celular', preferencias: { facil: true, espacio: true, unamano: true }, hace: recorrido },
  { que: 'Logros, de noche, letra enorme', ruta: 'album.html?hoja=logros', pantalla: 'celular acostado', preferencias: { noche: 'si', letra: 'enorme' }, hace: recorrido },
];

/** De día o de noche según la revisión, no según la hora en que se corre (el sitio se oscurece solo de 8 pm a 6 am). */
const TODO_DE_NOCHE = process.argv.includes('--de-noche');
const esDeNoche = (revision) => TODO_DE_NOCHE || !!(revision.preferencias && revision.preferencias.noche);

const deCadaTipo = (revision) => [
  revision.visita ? 'de visita' : 'con cuenta',
  revision.nube ? `en línea, ${revision.nube.gente.length + 1} conectados` : revision.visita ? '' : 'sin conexión',
  revision.preferencias && revision.preferencias.piel ? `tema ${revision.preferencias.piel}` : '',
  esDeNoche(revision) ? 'de noche' : 'de día',
].filter(Boolean).join(', ');

async function revisa(navegador, revision, numero, capturas) {
  const males = [], momentos = [];
  const { pagina, errores, cierra } = await E.abre(navegador, revision.ruta, {
    ...revision, preferencias: { ...revision.preferencias, noche: esDeNoche(revision) ? 'si' : 'no' }, antes: revision.antes || [],
  });
  const mira = async (momento) => {
    momentos.push(momento);
    for (const mal of await E.mide(pagina)) males.push(`${momento}: ${mal}`);
    if (capturas) await pagina.screenshot({ path: path.join(capturas, `${String(numero).padStart(2, '0')}-${momentos.length}.jpg`), type: 'jpeg', quality: 82 });
  };
  mira.alDeslizar = async () => {
    const { males: deslizando, paradas } = await E.mideAlDeslizar(pagina);
    momentos.push(`al deslizar (${paradas} paradas)`);
    males.push(...deslizando.map((mal) => `al deslizar: ${mal}`));
  };
  try {
    await E.esperaLaPagina(pagina);
    const llego = new URL(pagina.url()).pathname.slice(1);
    if (llego !== revision.ruta.split('?')[0]) males.push(`la revisión era de ${revision.ruta} y la página mandó a ${llego}`);
    await revision.hace(pagina, mira);
  } catch (error) {
    males.push(`no se pudo terminar: ${String(error.message || error).split('\n')[0]}`);
  }
  males.push(...errores.map((error) => `error en la consola: ${error}`));
  await cierra();
  return { numero, revision, momentos, males };
}

const renglon = ({ numero, revision, momentos, males }) => {
  const { ancho, alto } = E.PANTALLAS[revision.pantalla];
  return `${numero}. **${revision.que}** (${revision.pantalla} ${ancho}×${alto}, ${deCadaTipo(revision)}): ${males.length ? `✗ ${males.join('; ')}` : `✓ bien en ${momentos.length === 1 ? 'su momento' : `sus ${momentos.length} momentos`}: ${momentos.join(', ')}`}.`;
};

(async () => {
  const solo = E.argumento('--solo').split(',').filter(Boolean).map(Number);
  const capturas = E.argumento('--capturas'), informe = E.argumento('--informe');
  if (capturas) fs.mkdirSync(capturas, { recursive: true });
  const navegador = await abreNavegador();
  const pendientes = REVISIONES.map((revision, i) => ({ revision, numero: i + 1 })).filter(({ numero }) => !solo.length || solo.includes(numero));
  const resultados = [];
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    while (pendientes.length) {
      const { revision, numero } = pendientes.shift();
      resultados.push(await revisa(navegador, revision, numero, capturas));
    }
  }));
  await navegador.close();
  resultados.sort((uno, otro) => uno.numero - otro.numero);
  const lista = resultados.map(renglon).join('\n');
  const mal = resultados.filter(({ males }) => males.length).length;
  console.log(lista);
  console.log(`\n${resultados.length} revisiones: ${resultados.length - mal} bien, ${mal} con algo que corregir`);
  if (informe) fs.writeFileSync(informe, `${lista}\n`);
  process.exitCode = mal ? 1 : 0;
})();
