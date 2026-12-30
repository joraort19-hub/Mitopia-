// Tres especies se despidieron: quien tenía una conserva su Mitpet, ya de otra especie, y se entera una sola vez; en las
// páginas donde salían no queda ni su nombre ni un hueco.
//   node herramientas/especies-retiradas/pruebas/especies.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, corre } = require('../../tesoros/pruebas/escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const RETIRADAS = require('../datos/especies.json');

const RASTRO = new RegExp(`(?<![\\p{L}\\p{N}])(${Object.values(RETIRADAS).map(({ nombre }) => nombre).join('|')})(?![\\p{L}\\p{N}])`, 'iu');
const QUEDAN = 34;

// Una partida guardada antes de la v28.0: un Mitpet de cada especie retirada, y uno de una especie aún más vieja que ya
// se había convertido en una de ellas.
const DE_ANTES = [
  { name: 'Nube', species: 'pelusa', brush: 'faraon' }, { name: 'Musgo', species: 'brotin' }, { name: 'Roca', species: 'rino' },
  { name: 'Copo', species: 'conejo' },
];
const AHORA = { Nube: 'chispita', Musgo: 'rulito', Roca: 'jabato', Copo: 'chispita' };
const conLosDeAntes = {
  prepara: (laPartida, deAntes) => {
    const molde = laPartida.pets[0];
    laPartida.pets = deAntes.map((uno) => ({ ...JSON.parse(JSON.stringify(molde)), id: undefined, ...uno, vin: 700, av250: undefined, antes: undefined }));
    laPartida.active = 0;
  },
  dato: DE_ANTES,
};

// Las páginas donde salían, y lo que hay que ver en cada una.
const PAGINAS = [
  { ruta: 'adoptar.html', revisa: async (pagina) => assert.equal(await pagina.locator('[data-esp]').count(), QUEDAN) },
  { ruta: 'especies.html', revisa: async (pagina) => {
    assert.equal(await pagina.locator('.mp245').count(), QUEDAN);
    assert.equal(await pagina.locator('.mp245-cuenta').textContent(), '', 'con todos a la vista no hay nada que contar');
    for (const boton of await pagina.locator('[data-f]').all()) {
      const [, dice] = (await boton.textContent()).match(/\((\d+)\)/) || [];
      if (!dice) continue;
      await boton.click();
      assert.equal(await pagina.locator('.mp245:visible').count(), Number(dice), `el filtro «${await boton.textContent()}» no cuenta bien`);
    }
    await pagina.locator('[data-f=""], [data-f="todos"]').first().click().catch(() => {});
  } },
  { ruta: 'pastel.html', revisa: async (pagina) => {
    assert.equal(await pagina.locator('h1').textContent(), 'Panadería de Pompón Dulce');
    assert.equal(await pagina.locator('.dice b').first().textContent(), 'Pompón Dulce');
  } },
  { ruta: 'pastel.html?en=dulce-villa-dulce', nombre: 'villa-dulce' },
  { ruta: 'comedor.html' }, { ruta: 'logros.html' }, { ruta: 'cielo.html' }, { ruta: 'criaturas.html' }, { ruta: 'pinceles.html' },
  { ruta: 'calendario.html' }, { ruta: 'codice.html?q=panaderia', nombre: 'codice' }, { ruta: 'juego-pelota.html' }, { ruta: 'juego-dunas.html' },
  { ruta: 'juego-petalos.html' }, { ruta: 'noticias.html' }, { ruta: 'heraldo-2026-12.html' }, { ruta: 'guia.html' }, { ruta: 'index.html', nombre: 'portada' },
  { ruta: 'colorear.html' }, { ruta: 'coleccion.html' }, { ruta: 'duelo.html' }, { ruta: 'secretos.html' }, { ruta: 'mapa.html' },
];
const A_LA_VEZ = 5;

/** Todo lo que se lee o se escucha en la página: el texto y los letreros para lectores de pantalla. */
const loQueDice = (pagina) => pagina.evaluate(() => [document.title, document.body.innerText,
  ...[...document.querySelectorAll('[alt], [aria-label], [title], option')].map((uno) => [uno.getAttribute('alt'), uno.getAttribute('aria-label'), uno.title, uno.textContent].join(' '))].join('\n'));

/** Los dibujos de la página que no cargaron, después de bajar hasta el final (los de más abajo se piden al llegar a ellos). Los
    de una noticia plegada no se piden hasta que se abre: a esos no se les espera más de `SIN_PEDIR`. */
async function dibujosRotos(pagina) {
  const SIN_PEDIR = 3000;
  await pagina.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((sigue) => { setTimeout(sigue, 60); }); }
    scrollTo(0, 0);
  });
  await pagina.evaluate((espera) => Promise.race([
    Promise.all([...document.images].filter((una) => una.checkVisibility()).map((una) => una.decode().catch(() => { /* rota: se cuenta abajo */ }))),
    new Promise((sigue) => { setTimeout(sigue, espera); }),
  ]), SIN_PEDIR);
  return pagina.evaluate(() => [...document.images].filter((una) => una.complete && !una.naturalWidth && una.getAttribute('src'))
    .map((una) => una.getAttribute('src').slice(0, 80)));
}

/** Cierra los avisos que van delante hasta que salga el que se busca (en el celular salen de uno en uno). */
async function esperaElAviso(pagina, titulo) {
  const aviso = pagina.locator('.avisos236 > *', { hasText: titulo });
  for (let vuelta = 0; vuelta < 40 && !await aviso.isVisible(); vuelta++) {
    await pagina.evaluate((elTitulo) => {
      document.querySelectorAll('.dlg').forEach((carta) => carta.remove());      // con una carta abierta, los avisos esperan
      const primero = document.querySelector('.avisos236 > *');
      if (primero && !primero.textContent.includes(elTitulo)) window.MITOPIA_AVISOS.quita(primero);
    }, titulo);
    await pagina.waitForTimeout(350);
  }
  await aviso.waitFor({ timeout: 1000 });
  return aviso;
}

corre('tres especies se despiden', async (navegador, pantalla) => {
  const errores = [];
  const con = async ({ ruta, nombre = ruta.replace('.html', ''), revisa }, opciones = conLosDeAntes) => {
    const abierta = await abre(navegador, ruta, pantalla, opciones), { pagina } = abierta;
    const faltan = [];
    pagina.on('response', (respuesta) => { if (respuesta.status() === 404) faltan.push(respuesta.url()); });
    try {
      if (revisa) await revisa(pagina);
      const rastro = (await loQueDice(pagina)).match(RASTRO);
      assert.equal(rastro && rastro[0], null, 'todavía nombra a una especie retirada');
      assert.deepEqual(await dibujosRotos(pagina), []);
      assert.deepEqual(faltan, []);
      await sinDesborde(pagina, nombre);
      await captura(pagina, `${nombre}-${pantalla}`);
    } catch (error) { error.message = `${ruta}: ${error.message}`; throw error; }
    errores.push(...abierta.errores.map((texto) => `${ruta}: ${texto}`));
    await abierta.cierra();
  };

  // La partida de antes se convierte, el aviso sale una vez y nada más cambia.
  const seConvierte = () => con({ ruta: 'criatura.html', nombre: 'criatura', revisa: async (pagina) => {
    const aviso = await esperaElAviso(pagina, 'Tu Mitpet tiene nueva especie');
    const texto = await aviso.innerText();
    for (const frase of ['Nube ahora es Chispita', 'Musgo ahora es Rulito', 'Roca ahora es Jabato', 'siguen iguales']) assert.ok(texto.includes(frase), `al aviso le falta «${frase}»: ${texto}`);
    await captura(pagina, `aviso-${pantalla}`, { completa: false });

    const { pets } = await partida(pagina);
    assert.deepEqual(Object.fromEntries(pets.map(({ name, species }) => [name, species])), AHORA);
    assert.equal(pets[0].brush, 'faraon', 'perdió su pincel');
    assert.ok(pets.every(({ vin }) => vin >= 700), 'perdió su vínculo');

    await apartaLosAvisos(pagina);              // un aviso que nadie alcanzó a ver pasa a la página siguiente: se cierran todos
    await pagina.goto(new URL('criaturas.html', pagina.url()).href);
    await pagina.waitForTimeout(2500);
    assert.equal(await pagina.locator('.avisos236 > *', { hasText: 'nueva especie' }).count(), 0, 'el aviso salió otra vez');
  } }, { ...conLosDeAntes, conAvisos: true });

  // En el tema «Clásico» el estandarte lleva una fila de Mitpets, distinta en cada tema de página.
  const elClasico = () => con({ ruta: 'index.html', nombre: 'clasico', revisa: async (pagina) => {
    await pagina.evaluate(() => {
      const preferencias = JSON.parse(localStorage.getItem('mitopia_pref') || '{}');
      localStorage.setItem('mitopia_pref', JSON.stringify({ ...preferencias, piel: 'clasico' }));
    });
    await pagina.reload();
    const fila = pagina.locator('.estandarte .cr:visible');
    await fila.first().waitFor();
    const carga = await fila.first().evaluate((criatura) => {
      const dibujo = new Image();
      dibujo.src = getComputedStyle(criatura).backgroundImage.slice(5, -2);
      return dibujo.decode().then(() => true, () => false);
    });
    assert.ok(carga, 'la fila de Mitpets del estandarte no carga');
  } });

  const pendientes = [seConvierte, elClasico, ...PAGINAS.map((una) => () => con(una))];
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (pendientes.length) await pendientes.shift()(); }));
  return errores;
});
