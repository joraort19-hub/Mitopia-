// El Duelo de tesoros en el navegador: la sala, el mazo del rival, armar el mazo propio, un duelo completo y cómo
// entran al medidor del día los Mitopuntos de las victorias repetidas.
//   node herramientas/tesoros/pruebas/duelo.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, aLaVista, cabeceraAlDia, corre } = require('./escenario.cjs');

const TOPE_DEL_DIA = require('../../v268/datos/medidor.json').tope;
const PREMIO_DIARIO = 500;                // el de la primera liga
const FALTABAN = 300;                     // lo que le queda al medidor en la prueba: menos que un premio diario
const DUELOS_A_LO_MAS = 12;               // los que se dan para ganar uno: el reparto de las cartas es al azar

/** El día de hoy como lo escribe el portal (AAAA-MM-DD, hora del dispositivo). */
function hoy() {
  const fecha = new Date();
  return [fecha.getFullYear(), String(fecha.getMonth() + 1).padStart(2, '0'), String(fecha.getDate()).padStart(2, '0')].join('-');
}

/** Juega el duelo que está en la mesa hasta el final, siempre con la primera carta de la mano. Devuelve las rondas. */
async function juegaHastaElFinal(pagina, alJugar = async () => {}) {
  let rondas = 0;
  while (await pagina.locator('.ts-mesa[data-fase="final"]').count() === 0) {
    assert.ok(++rondas <= 8, 'el duelo no termina');
    await pagina.locator('.ts-mano .ts-naipe').first().click();
    await pagina.locator('.ts-juega').click();
    await pagina.waitForSelector('.ts-mesa[data-fase="fallo"]');
    await alJugar(rondas);
    await pagina.locator('.ts-sigue').click();
    await pagina.waitForSelector('.ts-mesa:not([data-fase="fallo"])'); // con la máquina cargada, el clic llega un poco después
  }
  return rondas;
}

/** Reta a ese rival las veces que haga falta hasta ganarle. Devuelve lo que dice del premio la tarjeta final. */
async function ganaUnDuelo(pagina, rival) {
  await pagina.locator(`.ts-reta[data-rival="${rival}"]`).first().click();
  for (let duelos = 1; duelos <= DUELOS_A_LO_MAS; duelos++) {
    await pagina.waitForSelector('.ts-mesa[data-fase="elige"]');
    await juegaHastaElFinal(pagina);
    const final = pagina.locator('.ts-final');
    if (/Ganaste/.test(await final.locator('h3').textContent())) return (await final.locator('.ts-ganado').textContent()).trim();
    await final.locator('.ts-reta').click();
  }
  throw new Error(`no se le pudo ganar a ${rival} en ${DUELOS_A_LO_MAS} duelos`);
}

/** Lo que la tarjeta final dice del premio empieza así (después puede venir lo que se ganó de experiencia). */
const diceDelPremio = (dicho, esperado) => assert.ok(dicho.startsWith(esperado), `la tarjeta final dice «${dicho}» y se esperaba «${esperado}»`);

/** Las victorias repetidas pagan por el medidor del día: lo que quepa, y nada cuando ya está lleno. */
async function revisaElMedidor(navegador, pantalla) {
  const abierta = await abre(navegador, 'duelo.html', pantalla, { modulo: 'duelo', dato: { dia: hoy(), pagado: TOPE_DEL_DIA - PREMIO_DIARIO - FALTABAN }, prepara: (laPartida, dato) => {
    laPartida.clasico.tesoros = { duelo: { vencidos: { floristeria: '2026-12-01' }, dia: dato.dia, pagados: 0, jugados: 1, ganados: 1 } };
    laPartida.clasico.medidor = { d: dato.dia, n: dato.pagado, p: 4, j: { lava: dato.pagado } };
  } });
  const { pagina } = abierta;
  const cuenta = async () => {
    const guardada = await partida(pagina);
    return { mitopuntos: guardada.coins, medidor: guardada.clasico.medidor, pagados: guardada.clasico.tesoros.duelo.pagados };
  };
  const alEmpezar = await cuenta();

  // Cabe entero.
  diceDelPremio(await ganaUnDuelo(pagina, 'floristeria'), `Ganaste ${PREMIO_DIARIO} MP.`);
  const trasLaPrimera = await cuenta();
  assert.equal(trasLaPrimera.mitopuntos - alEmpezar.mitopuntos, PREMIO_DIARIO);
  assert.deepEqual(trasLaPrimera.medidor, { d: hoy(), n: TOPE_DEL_DIA - FALTABAN, p: 4, j: { lava: alEmpezar.medidor.n, 'duelo-de-tesoros': PREMIO_DIARIO } },
    'el premio entra al medidor a nombre del duelo, sin gastar las partidas que dan experiencia');
  assert.equal(trasLaPrimera.pagados, 1);

  // Cabe a medias: paga lo que le faltaba al medidor.
  await pagina.locator('.ts-final .ts-sale').click();
  diceDelPremio(await ganaUnDuelo(pagina, 'floristeria'), `Ganaste ${FALTABAN} MP, lo que le faltaba a tu medidor de hoy.`);
  const trasLaSegunda = await cuenta();
  assert.equal(trasLaSegunda.mitopuntos - trasLaPrimera.mitopuntos, FALTABAN);
  assert.equal(trasLaSegunda.medidor.n, TOPE_DEL_DIA);
  assert.equal(trasLaSegunda.pagados, 2);
  await captura(pagina, `duelo-8-medidor-lleno-${pantalla}`, { completa: false });

  // Ya no cabe: la victoria cuenta, pero no paga ni gasta uno de los tres pagos del día.
  await pagina.locator('.ts-final .ts-sale').click();
  diceDelPremio(await ganaUnDuelo(pagina, 'floristeria'), 'Tu medidor de hoy ya está lleno: esta victoria fue por el gusto de jugar.');
  const trasLaTercera = await cuenta();
  assert.equal(trasLaTercera.mitopuntos, trasLaSegunda.mitopuntos);
  assert.equal(trasLaTercera.pagados, 2);

  // El premio de la primera vez contra un rival no pasa por el medidor: se paga aunque esté lleno.
  await pagina.locator('.ts-final .ts-sale').click();
  diceDelPremio(await ganaUnDuelo(pagina, 'panaderia'), 'Ganaste 2,000 MP por vencerle por primera vez.');
  const alFinal = await cuenta();
  assert.equal(alFinal.mitopuntos - trasLaTercera.mitopuntos, 2000);
  assert.equal(alFinal.medidor.n, TOPE_DEL_DIA);
  await abierta.cierra();
  return abierta.errores;
}

corre('duelo', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'duelo.html', pantalla, { modulo: 'duelo' });
  const zona = pagina.locator('#duelo-dyn');
  assert.equal(await zona.locator('.ts-liga').count(), 4);
  assert.equal(await zona.locator('.ts-liga.cerrada').count(), 2, 'al empezar están abiertas la primera liga y la Nacional');
  assert.equal(await zona.locator('.ts-rival').count(), 22, 'doce tenderos y Los Diez');
  assert.equal(await zona.locator('.ts-reta').count(), 14, 'solo se puede retar a los de las ligas abiertas');
  // Los de abajo no cargan hasta que se acercan a la vista: aquí se piden todos.
  assert.deepEqual(await zona.locator('.ts-retrato').evaluateAll((retratos) => Promise.all(retratos.map((retrato) => {
    retrato.loading = 'eager';
    return retrato.decode().then(() => '', () => retrato.src);
  })).then((fallas) => fallas.filter(Boolean))), [], 'todos los retratos cargan');
  assert.equal(await zona.locator('.ts-elige-campo').count(), 11, 'la casa del rival, los nueve campos y el cielo');
  await sinDesborde(pagina, 'la sala del duelo');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#duelo-dyn button', 'la sala');
  await captura(pagina, `duelo-1-sala-${pantalla}`);

  // El mazo del rival está a la vista, con la tierra que le gana.
  await zona.locator('.ts-ve-mazo[data-rival="floristeria"]').click();
  let ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.equal(await ventana.locator('.ts-carta').count(), 6);
  assert.match(await ventana.textContent(), /Centro de Mitopía.*Les ganan las del Oasis Espejismo/s);
  await captura(pagina, `duelo-2-mazo-rival-${pantalla}`, { completa: false });
  await ventana.locator('.ts-cierra').click();

  // Armar el mazo: el peso manda.
  await zona.locator('.ts-arma[data-liga="1"]').click();
  ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.equal(await ventana.locator('.ts-naipe').count(), 13);
  const peso = async () => (await ventana.locator('.ts-peso').textContent()).trim();
  assert.match(await peso(), /de 6 cartas · peso \d+ de 18/);
  while (await ventana.locator('.ts-naipe.elegida').count()) await ventana.locator('.ts-naipe.elegida').first().click();
  assert.match(await peso(), /^0 de 6 cartas · peso 6 de 18$/, 'un mazo vacío son seis cartas de práctica');
  await ventana.locator('.ts-naipe[data-id="o24_diadema_de_estrellas"]').click();      // una legendaria: fuerza 9
  assert.match(await peso(), /^1 de 6 cartas · peso 14 de 18$/);
  await ventana.locator('.ts-naipe[data-id="mago"]').click();                          // otra legendaria: ya no cabe
  assert.match(await peso(), /pesaría más de 18/);
  await ventana.locator('.ts-naipe[data-id="o24_brujula_dorada"]').click();            // fuerza 5: 9 + 5 + 4 de práctica
  assert.match(await peso(), /^2 de 6 cartas · peso 18 de 18$/);
  await ventana.locator('.ts-solo').click();
  assert.match(await peso(), /^6 de 6 cartas · peso 1[5-8] de 18$/, 'armarlo solo llena el mazo sin pasarse');
  if (pantalla === 'celular') await botonesAlDedo(pagina, 'dialog.ts-ventana[open] button', 'el armado del mazo');
  await captura(pagina, `duelo-3-mi-mazo-${pantalla}`, { completa: false });
  await ventana.locator('.ts-listo').click();
  assert.equal((await partida(pagina)).clasico.tesoros.mazos['1'].length, 6, 'el mazo queda guardado');

  // El campo que se elige queda guardado y es el de la mesa.
  await zona.locator('.ts-elige-campo[data-campo="aurora"]').click();
  assert.equal(await zona.locator('.ts-elige-campo.elegida').getAttribute('data-campo'), 'aurora');
  assert.equal((await partida(pagina)).clasico.tesoros.duelo.campo, 'aurora');

  // Un duelo completo.
  const antes = await partida(pagina);
  // Desde la v27.4, en el celular va en la barra de abajo, en su pestaña; en computadora, en el rincón.
  // En la sala, tu criatura te acompaña como en el resto del sitio. Desde la v33.0 se quita, a propósito, de lo que se
  // lee o se toca: en computadora puede estar escondida, pero solo por eso.
  const teAcompana = () => pagina.waitForFunction((pieza) => {
    const criatura = document.querySelector(pieza);
    return !!criatura && criatura.getClientRects().length > 0
      && (getComputedStyle(criatura).visibility === 'visible' || !!criatura.closest('.ra-base.sin-lugar-mitpet'));
  }, pantalla === 'celular' ? '#abajo .ab-cara' : '#comp', { timeout: 5000 });
  await teAcompana();
  await zona.locator('.ts-reta[data-rival="floristeria"]').click();
  await pagina.waitForSelector('.ts-mesa[data-fase="elige"]');
  assert.equal(await zona.locator('.ts-mano .ts-naipe').count(), 3);
  assert.equal(await zona.locator('.ts-tablero').getAttribute('data-campo'), 'aurora');
  assert.equal(await zona.locator('.ts-casillas > li').count(), 6, 'la Mesa Raíz tiene un lugar por ronda');
  assert.ok(await pagina.locator('#comp').isHidden(), 'en la mesa no pasea tu criatura: taparía las cartas de tu mano');
  await sinDesborde(pagina, 'la mesa');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#duelo-dyn button', 'la mesa');
  // El toque va directo a la carta, sin que la prueba acomode la página: lo que se ve después lo decide el sitio.
  await zona.locator('.ts-mano .ts-naipe').nth(1).dispatchEvent('click');
  assert.match(await zona.locator('.ts-detalle').textContent(), /fuerza \d+.*(Es de|No tiene tierra)/s);
  await aLaVista(pagina, '.ts-juega', 'al elegir una carta, «Jugar esta carta»');
  await captura(pagina, `duelo-4-mesa-${pantalla}`, { completa: false });
  const rondas = await juegaHastaElFinal(pagina, async (ronda) => {
    assert.equal(await zona.locator('.ts-cuenta').count(), 2, 'cada lado enseña su cuenta');
    if (ronda === 1) {
      await sinDesborde(pagina, 'la mesa con el fallo');
      await captura(pagina, `duelo-5-fallo-${pantalla}`, { completa: false });
    }
  });
  assert.ok(rondas >= 3 && rondas <= 7, `un duelo dura entre 3 y 7 rondas (duró ${rondas})`);
  const final = zona.locator('.ts-final');
  assert.match(await final.locator('h3').textContent(), /Ganaste|Ganó Pétalo|Empate/);
  await captura(pagina, `duelo-6-final-${pantalla}`, { completa: false });
  let despues = await partida(pagina);
  assert.equal(despues.clasico.tesoros.duelo.jugados, 1);
  const gane = /Ganaste/.test(await final.locator('h3').textContent());
  assert.equal(despues.coins - antes.coins, gane ? 2000 : 0, 'vencer a un rival de la primera liga por primera vez da 2,000 MP');
  assert.equal(!!despues.clasico.tesoros.duelo.vencidos.floristeria, gane);
  await cabeceraAlDia(pagina, 'al terminar un duelo');

  // Revancha y vuelta a la sala.
  await final.locator('.ts-reta').click();
  await pagina.waitForSelector('.ts-mesa[data-fase="elige"]');
  await zona.locator('.ts-sale').click();
  assert.equal(await zona.locator('.ts-liga').count(), 4, 'dejar el duelo regresa a la sala');
  await teAcompana();                                                // de vuelta en la sala, regresa
  assert.equal((await partida(pagina)).clasico.tesoros.duelo.jugados, 1, 'un duelo que se deja no cuenta');
  await cierra();

  // Con tres rivales vencidos se abre la segunda liga; la revancha paga el premio del día, tres veces.
  const segunda = await abre(navegador, 'duelo.html', pantalla, { modulo: 'duelo', prepara: (laPartida) => {
    laPartida.clasico.tesoros = { duelo: { vencidos: { floristeria: '2026-12-01', panaderia: '2026-12-02', supermercado: '2026-12-03' }, dia: '', pagados: 0, jugados: 3, ganados: 3 } };
  } });
  assert.equal(await segunda.pagina.locator('.ts-liga.cerrada').count(), 1);
  assert.equal(await segunda.pagina.locator('.ts-reta').count(), 18);
  assert.equal(await segunda.pagina.locator('.ts-rival.vencido').count(), 3);
  assert.match(await segunda.pagina.locator('#duelo-dyn').textContent(), /hoy te quedan 3/);
  await captura(segunda.pagina, `duelo-7-segunda-liga-${pantalla}`);

  // Sin objetos se juega con cartas de práctica.
  errores.push(...segunda.errores);
  await segunda.cierra();
  const sinNada = await abre(navegador, 'duelo.html', pantalla, { modulo: 'duelo', prepara: (laPartida) => { laPartida.owned = []; } });
  assert.match(await sinNada.pagina.locator('#duelo-dyn').textContent(), /jugarás con cartas de práctica/);
  await sinNada.pagina.locator('.ts-reta').first().click();
  await sinNada.pagina.waitForSelector('.ts-mesa[data-fase="elige"]');
  assert.match(await sinNada.pagina.locator('.ts-mano').textContent(), /Carta de práctica/);
  await juegaHastaElFinal(sinNada.pagina);
  errores.push(...sinNada.errores);
  await sinNada.cierra();

  errores.push(...await revisaElMedidor(navegador, pantalla));
  return errores;
});
