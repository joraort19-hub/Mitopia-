// La Copa del Gran Árbol en el navegador: sus cinco páginas antes, durante y después; una llave jugada en la mesa; la final que
// da la copa, la corona y la placa; las estampas y los pronósticos de los duelos en vivo.
//   node herramientas/copa/pruebas/copa.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, cambiaLaPartida, idsDelCatalogo, partida, captura, sinDesborde, botonesAlDedo, corre } = require('../../tesoros/pruebas/escenario.cjs');
const { aLaHora, MOMENTOS } = require('./tiempo.cjs');
const COPA = require('../datos/copa.json');

// Cada página de la Copa, con el módulo que la pinta. La llave es la página; las otras cuatro, sus hojas.
const PAGINAS = { estadio: 'estadio', copa: 'torneo', estelar: 'envivo', 'los-diez': 'fichas', campeones: 'campeones' };
const direccion = (pagina) => (pagina === 'copa' ? 'copa.html' : `copa.html?hoja=${pagina}`);
const DUELOS_A_LO_MAS = 25;        // los que se dan para ganar uno: el reparto de las cartas es al azar

const enLaCopa = (navegador, pagina, pantalla, momento, opciones = {}) => abre(navegador, direccion(pagina), pantalla, { modulo: PAGINAS[pagina], antes: aLaHora(momento), ...opciones });
const lee = (pagina, selector) => pagina.locator(selector).first().textContent();

/** Juega el duelo de la mesa con la carta más fuerte de la mano en cada ronda. Devuelve el título de la tarjeta final. */
async function juegaElDuelo(pagina) {
  await pagina.waitForSelector('.ts-mesa[data-fase="elige"]');
  for (let ronda = 1; await pagina.locator('.ts-mesa[data-fase="final"]').count() === 0; ronda++) {
    assert.ok(ronda <= 8, 'el duelo no termina');
    const fuerte = await pagina.locator('.ts-mano .ts-naipe').evaluateAll((cartas) => {
      const fuerza = (carta) => parseInt((carta.querySelector('.ts-fuerza') || carta).textContent.replace(/\D+/, ''), 10) || 0;
      return cartas.map((carta, lugar) => [fuerza(carta), lugar]).sort((una, otra) => otra[0] - una[0])[0][1];
    });
    await pagina.locator('.ts-mano .ts-naipe').nth(fuerte).click();
    await pagina.locator('.ts-juega').click();
    await pagina.waitForSelector('.ts-mesa[data-fase="fallo"]');
    await pagina.locator('.ts-sigue').click();
    await pagina.waitForSelector('.ts-mesa:not([data-fase="fallo"])'); // con la máquina cargada, el clic llega un poco después
  }
  return lee(pagina, '.ts-final h3');
}

/** Las cinco páginas se ven bien en ese momento de la Copa. */
async function lasPaginas(navegador, pantalla, momento, errores) {
  for (const nombre of Object.keys(PAGINAS)) {
    const abierta = await enLaCopa(navegador, nombre, pantalla, momento), { pagina } = abierta;
    await sinDesborde(pagina, `${nombre} (${momento})`);
    if (pantalla === 'celular') await botonesAlDedo(pagina, `[id$="-dyn"] :is(button, .btn, summary)`, `${nombre} (${momento})`);
    await captura(pagina, `copa-${momento}-${nombre}-${pantalla}`);
    errores.push(...abierta.errores);
    await abierta.cierra();
  }
}

/** Entra a una llave y juega sus primeros duelos: perder la termina y ganar pasa de ronda. */
async function laLlave(navegador, pantalla, errores) {
  const abierta = await enLaCopa(navegador, 'copa', pantalla, 'primerDia'), { pagina } = abierta;
  assert.deepEqual(await pagina.locator('.co-copa small').allTextContents().then((dichos) => dichos.map((dicho) => dicho.split(' ')[0])), ['Abierta', 'Abre', 'Abre'], 'el primer día solo está abierta la primera');
  await pagina.locator('.co-entrar').click();
  assert.equal(await pagina.locator('.co-llave > li').count(), 3);
  assert.equal(await pagina.locator('.co-llave > li:first-child .co-lugar').count(), 8, 'ocho lugares en los cuartos');
  assert.equal((await partida(pagina)).clasico.copa.torneos.raiz.intentos, 1);
  await captura(pagina, `copa-llave-${pantalla}`);
  const elRival = await lee(pagina, '.co-tu-duelo h3');

  // La llave es la misma si se vuelve a abrir la página.
  await pagina.reload();
  await pagina.waitForSelector('.co-tu-duelo');
  assert.equal(await lee(pagina, '.co-tu-duelo h3'), elRival);

  const vistos = { gano: false, perdio: false };
  for (let duelo = 1; duelo <= DUELOS_A_LO_MAS && !(vistos.gano && vistos.perdio); duelo++) {
    const { llave: antes, intentos } = (await partida(pagina)).clasico.copa.torneos.raiz;
    await pagina.locator('.co-juega').click();
    const titulo = await juegaElDuelo(pagina), { torneos: { raiz }, estampas } = (await partida(pagina)).clasico.copa;
    if (/^¡?Ganaste/.test(titulo)) {
      vistos.gano = true;
      assert.ok(Object.values(estampas).includes(2), 'vencer a alguien de Los Diez da su estampa dorada');
      if (antes.ronda < 2) {
        assert.equal(raiz.llave.ronda, antes.ronda + 1);
        assert.match(await lee(pagina, '.ts-ganado'), /¡Pasas a (la semifinal|la final)!/);
        await pagina.locator('.ts-sale').click();
        assert.equal(await pagina.locator('.co-llave .pasa').count() > antes.ronda, true, 'los demás partidos de la ronda ya tienen ganador');
        if (!antes.ronda) await captura(pagina, `copa-llave-semifinal-${pantalla}`);
      } else {
        await pagina.locator('.ts-sale').click();
        await pagina.locator('.co-entrar').click();
      }
    } else if (/^Empat/.test(titulo)) {
      assert.deepEqual(raiz.llave, antes);
      await pagina.locator('.ts-sale').click().catch(() => {});
    } else {
      if (!vistos.perdio) await captura(pagina, `copa-llave-perdida-${pantalla}`, { completa: false });
      vistos.perdio = true;
      assert.equal(raiz.llave, null, 'perder termina la llave');
      await pagina.locator('.ts-final .co-entrar').click();
      const { torneos: { raiz: otra } } = (await partida(pagina)).clasico.copa;
      assert.equal(otra.intentos, intentos + 1);
      assert.equal(otra.llave.porra, Math.min(COPA.porra_a_lo_mas, intentos), 'la Fronda echa más porras en cada intento');
      assert.match(await lee(pagina, '.co-porra'), /entra con \d más/);
    }
  }
  assert.ok(vistos.gano, `no se ganó ni un duelo en ${DUELOS_A_LO_MAS}`);
  errores.push(...abierta.errores);
  await abierta.cierra();
}

/** La final de la tercera copa, con las otras dos ganadas: da el trofeo, los premios, el título, los marcos y la corona. */
async function laFinal(navegador, pantalla, errores) {
  const dato = { cuando: Date.parse(MOMENTOS.primerDia), objetos: idsDelCatalogo() };
  const enLaFinal = (laPartida, { cuando, objetos }) => {
    laPartida.owned = objetos;          // con de dónde escoger: un mazo de principiante gana la final una de cada quince veces
    laPartida.clasico.copa = { torneos: { raiz: { intentos: 2, llave: null, ganada: cuando }, rama: { intentos: 1, llave: null, ganada: cuando }, estrella: { intentos: 4, ganada: 0, llave: { semilla: 7, ronda: 2, porra: 3 } } }, corona: 0, estampas: {} };
  };
  const abierta = await enLaCopa(navegador, 'copa', pantalla, 'ultimoDia', { prepara: enLaFinal, dato }), { pagina } = abierta;
  assert.equal(await lee(pagina, '.co-torneo h2').then((titulo) => titulo.trim().startsWith('Copa de la Estrella')), true, 'abre en la copa de hoy');
  const mitopuntos = (await partida(pagina)).coins;
  let titulo = '';
  for (let duelo = 1; duelo <= DUELOS_A_LO_MAS && !/^¡?Ganaste/.test(titulo); duelo++) {
    if (duelo > 1) {
      await cambiaLaPartida(pagina, enLaFinal, dato);
      await pagina.reload();
      await pagina.waitForSelector('.co-juega');
    }
    await pagina.locator('.co-juega').click();
    titulo = await juegaElDuelo(pagina);
  }
  assert.match(titulo, /^¡?Ganaste/, `no se ganó la final en ${DUELOS_A_LO_MAS} duelos`);
  assert.match(await lee(pagina, '.ts-ganado'), /¡La Copa de la Estrella es tuya!.*50,000 MP.*¡Y con ella, la Corona del Gran Árbol!.*100,000 MP/s);
  await captura(pagina, `copa-ganada-${pantalla}`, { completa: false });
  const despues = await partida(pagina), { torneos, corona } = despues.clasico.copa;
  assert.ok(torneos.estrella.ganada && corona);
  assert.ok(despues.coins >= mitopuntos + 150000, `pagó ${despues.coins - mitopuntos}`);

  // Volver a ganar no vuelve a pagar: la copa ya es suya.
  await pagina.goto(new URL('copa.html?copa=estrella', pagina.url()).href);
  assert.match(await lee(pagina, '.co-torneo .ts-nota'), /Esta copa ya es tuya/);
  assert.equal(await pagina.locator('.co-copa.ganada').count(), 3);

  await pagina.goto(new URL('copa.html?hoja=campeones', pagina.url()).href);
  assert.equal(await pagina.locator('.co-vitrina li:not(.falta)').count(), 5, 'la vitrina está completa');
  assert.ok(await pagina.locator('#hueco-del-muro').count());
  await captura(pagina, `copa-vitrina-${pantalla}`);

  // Los trofeos ya son cartas del mazo y los marcos se pueden poner.
  await pagina.goto(new URL('duelo.html', pagina.url()).href);
  await pagina.locator('.ts-arma[data-liga="1"]').click();
  assert.ok(await pagina.locator('dialog.ts-ventana[open] .ts-naipe[data-id="copa-raiz"]').count(), 'la copa sale entre las cartas');
  await captura(pagina, `copa-cartas-${pantalla}`, { completa: false });
  errores.push(...abierta.errores);
  await abierta.cierra();
}

/** Un duelo en vivo: se dice a quién le vas, se ve una repetición hasta el final y se cobra lo atinado. */
async function losDuelosEnVivo(navegador, pantalla, errores) {
  const abierta = await enLaCopa(navegador, 'estelar', pantalla, 'enVivo', { prepara: (laPartida, dato) => {
    laPartida.clasico.copa = { pronosticos: dato };
  }, dato: { 0: 'bombon', 1: 'brasita', 2: 'torito', 3: 'colmillo' } }), { pagina } = abierta;
  assert.match(await lee(pagina, '.co-letrero'), /En vivo/);
  const guardada = await partida(pagina);
  assert.equal(Object.keys(guardada.clasico.copa.cobrados).length, 4, 'los pronósticos de duelos que ya terminaron se cuentan una vez');
  const atinados = Object.values(guardada.clasico.copa.cobrados).filter((como) => como === 2).length;
  assert.equal(((guardada.clasico.medidor || {}).j || {})['pronosticos-de-la-copa'] || 0, atinados * COPA.pronostico);

  const elQueViene = pagina.locator('.co-duelo .co-pronostica').first();
  await elQueViene.click();
  assert.equal(await elQueViene.getAttribute('aria-pressed'), 'true');
  const numero = await elQueViene.getAttribute('data-duelo');
  assert.equal((await partida(pagina)).clasico.copa.pronosticos[numero], await elQueViene.getAttribute('data-clave'));

  await pagina.locator('.co-repite').first().click();
  assert.match(await lee(pagina, '.co-letrero'), /Repetición/);
  await pagina.waitForTimeout(1500);          // la página se desliza hasta el tablero
  await captura(pagina, `copa-repeticion-${pantalla}`, { completa: false });
  await pagina.waitForFunction(() => /^Gana |^Empate/.test((document.querySelector('.co-pantalla .ts-rotulo') || document.querySelector('.co-pantalla .ts-tablero')).textContent.trim()) ||
    Object.keys(window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).clasico.copa.estampas || {}).length >= 2, null, { timeout: 60000 });
  assert.equal(Object.values((await partida(pagina)).clasico.copa.estampas).filter((como) => como === 1).length, 2, 'ver un duelo hasta el final da las estampas de quienes jugaron');
  await pagina.locator('.co-cierra-rep').click();
  assert.match(await lee(pagina, '.co-letrero'), /En vivo/, 'al cerrar la repetición vuelve el duelo en vivo');
  errores.push(...abierta.errores);
  await abierta.cierra();
}

const PARTES = { antes: lasPaginas, enVivo: lasPaginas, despues: lasPaginas, llave: laLlave, final: laFinal, vivo: losDuelosEnVivo };
const pedida = process.argv.indexOf('--parte') > 0 ? process.argv[process.argv.indexOf('--parte') + 1].split(',') : Object.keys(PARTES);

corre(`la Copa (${pedida.join(', ')})`, async (navegador, pantalla) => {
  const errores = [];
  for (const parte of pedida) {
    if (PARTES[parte] === lasPaginas) await lasPaginas(navegador, pantalla, parte, errores);
    else await PARTES[parte](navegador, pantalla, errores);
  }
  return errores;
});
