// Las botellas al mar en el navegador: lanzar, esperar la marea y pescar; con los habitantes de Mitopía (sin
// conexión) y con el Mundo en línea. El Mundo en línea de esta prueba es de mentira (`mundoDePrueba`): contesta lo
// que la prueba le dicta, para ver qué hace la página con cada respuesta, incluida una carta mal intencionada.
// Las reglas del servidor de verdad se prueban en botellas_servidor.py.
//   node herramientas/tesoros/pruebas/botellas.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { COLECCION, abre, partida, cambiaLaPartida, esperaLosTesoros, captura, sinDesborde, botonesAlDedo, corre } = require('./escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const HORA = 3600e3;
const VECINOS = ['Pétalo', 'Pompón Dulce', 'Nutro', 'Pogu Peluche', 'Pincelito', 'Dr. Herbita', 'Misha', 'Aria', 'Kiko', 'Barnaby', 'Don Oro', 'Don Sabio'];
const hoy = () => new Date().toLocaleDateString('sv-SE');

/** Corre en la página antes que el sitio: pone un Mundo en línea que contesta lo que diga `localStorage.prueba_mundo`. */
function mundoDePrueba() {
  localStorage.setItem('mitopia_mundo', JSON.stringify({ t: Date.now(), m: { hora: new Date().toISOString(), apagados: [] } }));   // con los trueques abiertos
  const lee = () => JSON.parse(localStorage.getItem('prueba_mundo') || '{}');
  const anota = (cambia) => { const estado = lee(); cambia(estado); localStorage.setItem('prueba_mundo', JSON.stringify(estado)); };
  // Lo que el portal le pida a este mundo y la prueba no dictó: una respuesta vacía, sin error.
  const vacio = () => new Proxy(function nada() {}, {
    get: (_, nombre) => (nombre === 'then' ? (sigue) => Promise.resolve({ data: null, error: null, count: 0 }).then(sigue) : vacio),
    apply: () => vacio(),
  });
  const cliente = {
    rpc(funcion, argumentos) {
      anota((estado) => { (estado.llamadas = estado.llamadas || []).push([funcion, argumentos || {}]); });
      const dictado = (lee().responde || {})[funcion];
      return Promise.resolve(dictado ? { data: dictado.datos === undefined ? null : dictado.datos, error: dictado.error || null } : { data: null, error: { code: 'PGRST202', message: 'no existe' } });
    },
    from: vacio(), channel: vacio(), removeChannel() {}, auth: vacio(),
  };
  const propio = {
    activo: true,
    listo: () => Promise.resolve({ cliente, yo: { id: 'yo' } }),
    yo: () => ({ id: 'yo' }),
    cliente: () => cliente,
    sincronizaAhora() {
      anota((estado) => { (estado.llamadas = estado.llamadas || []).push(['sincroniza']); });
      return Promise.resolve(lee().alDia !== false);
    },
    anotaVersion(version) { anota((estado) => { (estado.versiones = estado.versiones || []).push(version); }); },
  };
  // Lo demás que el portal le pida no hace nada. Sin «then»: si lo tuviera, una promesa lo tomaría por otra promesa.
  window.MitopiaNube = new Proxy(propio, { get: (objeto, nombre) => (nombre in objeto ? objeto[nombre] : nombre === 'then' ? undefined : () => null) });
}

const dicta = (pagina, cambios) => pagina.evaluate((nuevos) => {
  localStorage.setItem('prueba_mundo', JSON.stringify({ ...JSON.parse(localStorage.getItem('prueba_mundo') || '{}'), ...nuevos }));
}, cambios);
const delMundo = (pagina) => pagina.evaluate(() => JSON.parse(localStorage.getItem('prueba_mundo') || '{}'));

/** Vuelve a abrir el muelle, con la marea ya de vuelta si se pide. */
async function alMuelle(pagina, { llegoLaMarea = false } = {}) {
  if (llegoLaMarea) await cambiaLaPartida(pagina, (laPartida) => { for (const botella of laPartida.clasico.tesoros.mar.enCamino) botella.llega = Date.now() - 1000; });
  await pagina.reload();
  await esperaLosTesoros(pagina, 'botellas');
  await apartaLosAvisos(pagina);
}

/** Lanza una pieza desde la página: la elige, le pone la nota y la manda. */
async function lanza(pagina, id, nota = 0) {
  await pagina.locator('#botellas-dyn .ts-lanza').click();
  await pagina.locator(`dialog.ts-ventana[open] .ts-pieza[data-id="${id}"]`).click();
  const ventana = pagina.locator('dialog.ts-ventana[open]');
  await ventana.locator(`input[name="ts-nota"][value="${nota}"]`).check();
  await ventana.locator('.ts-al-mar').click();
  await pagina.waitForSelector('dialog.ts-ventana[open]', { state: 'detached' });
}

corre('botellas con los habitantes', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'tesoros.html?hoja=botellas', pantalla, {
    modulo: 'botellas',
    prepara: (laPartida) => {
      laPartida.pets[0].tesoros = ['mago'];
      laPartida.pets[1].exp = { tierra: 'aurora', dur: 'paseo', ini: Date.now(), fin: Date.now() + 3600e3, mp: 2000, com: [], maleta: ['hada'] };
    },
  });
  const zona = pagina.locator('#botellas-dyn');
  assert.match(await zona.locator('#ts-estado-mar').textContent(), /une a los habitantes de Mitopía/);
  assert.match(await zona.locator('.ts-lanzar').textContent(), /Hoy puedes lanzar 3 botellas\./);
  assert.match(await zona.textContent(), /La marea no te debe ninguna botella/);
  await sinDesborde(pagina, 'el muelle');
  await captura(pagina, `botellas-1-muelle-${pantalla}`);

  // Elegir la pieza: el tesoro de un Mitpet y la que anda de viaje no se lanzan.
  await zona.locator('.ts-lanza').click();
  let ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.equal(await ventana.locator('.ts-pieza').count(), COLECCION.length);
  assert.match(await ventana.locator('.ts-pieza[data-id="mago"]').textContent(), /es el tesoro de .+ y no quiere soltarla/);
  assert.match(await ventana.locator('.ts-pieza[data-id="hada"]').textContent(), /está de viaje con/);
  assert.ok(await ventana.locator('.ts-pieza[data-id="mago"]').isDisabled());
  if (pantalla === 'celular') await botonesAlDedo(pagina, 'dialog.ts-ventana[open] button', 'la lista de piezas');
  await captura(pagina, `botellas-2-pieza-${pantalla}`, { completa: false });
  await ventana.locator('.ts-pieza[data-id="o24_campanilla"]').click();

  // Elegir la nota y lanzar.
  ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.match(await ventana.locator('h2').textContent(), /Lanzar Campanilla/);
  assert.equal(await ventana.locator('.ts-nota-botella').count(), 9, 'sin nota y ocho frases');
  await ventana.locator('input[name="ts-nota"][value="3"]').check();
  if (pantalla === 'celular') await botonesAlDedo(pagina, 'dialog.ts-ventana[open] button, dialog.ts-ventana[open] .ts-nota-botella', 'las notas');
  await captura(pagina, `botellas-3-nota-${pantalla}`, { completa: false });
  await ventana.locator('.ts-al-mar').click();
  await pagina.waitForSelector('.ts-turno');
  let guardada = await partida(pagina);
  let mar = guardada.clasico.tesoros.mar;
  assert.ok(!guardada.owned.includes('o24_campanilla'), 'la pieza sale de la mochila');
  assert.equal(mar.enCamino.length, 1);
  assert.equal(mar.enCamino[0].nivel, 2);
  assert.ok(Math.abs(mar.enCamino[0].llega - Date.now() - 3 * HORA) < 60e3, 'la marea vuelve en tres horas');
  assert.deepEqual([mar.dia, mar.hoy], [hoy(), 1]);
  assert.deepEqual(mar.diario, [[hoy(), 'lanza', 'o24_campanilla', '']]);
  assert.match(await zona.locator('.ts-turno').textContent(), /La marea viene en camino.*Por tu botella con campanilla: llega en 3 h/s);
  assert.equal(await zona.locator('.ts-pesca').count(), 0, 'todavía no hay qué pescar');
  assert.match(await zona.locator('.ts-lanzar').textContent(), /Hoy puedes lanzar 2 botellas\./);
  assert.match(await pagina.locator('#aviso').textContent(), /Tu botella con campanilla ya va mar adentro/);

  // Pasan las tres horas: la marea trae la botella de un habitante, de rareza parecida.
  await alMuelle(pagina, { llegoLaMarea: true });
  assert.match(await zona.locator('.ts-turno.llego').textContent(), /¡La marea trajo una botella!/);
  await sinDesborde(pagina, 'el muelle con la marea de vuelta');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#botellas-dyn button', 'el muelle');
  await captura(pagina, `botellas-4-marea-${pantalla}`);
  await zona.locator('.ts-pesca').click();
  await pagina.waitForSelector('.dlg');
  const carta = await pagina.locator('.dlg').textContent();
  assert.match(carta, /¡Pescaste una botella!/);
  assert.ok(VECINOS.some((vecino) => carta.includes(`Te la manda ${vecino}.`)), `la manda un habitante: ${carta}`);
  assert.match(carta, /Su nota dice: «.+»/);
  assert.equal(await pagina.locator('.dlg .ts-quien').count(), 1, 'con el retrato de quien la manda');
  assert.ok(await pagina.locator('.dlg .ts-quien').evaluate((retrato) => retrato.complete && retrato.naturalWidth > 0), 'el retrato existe');
  await captura(pagina, `botellas-5-pescada-${pantalla}`, { completa: false });
  guardada = await partida(pagina);
  mar = guardada.clasico.tesoros.mar;
  const [nueva] = guardada.owned.filter((id) => !COLECCION.includes(id));
  const ficha = await pagina.evaluate((id) => window.MDAT.acc[id], nueva);
  assert.ok(ficha, 'llegó una pieza del catálogo que no tenías');
  assert.ok(ficha[2] > 0, 'los habitantes mandan piezas con precio de catálogo');
  assert.equal(mar.enCamino.length, 0);
  assert.deepEqual(mar.diario.map(([, tipo, id]) => [tipo, id]), [['lanza', 'o24_campanilla'], ['pesca', nueva]]);
  assert.ok(VECINOS.includes(mar.diario[1][3]));
  await pagina.locator('.dlg button', { hasText: '¡Qué bien!' }).click();
  assert.match(await zona.locator('.ts-bitacora').textContent(), /Pescaste una botella de .+ con .+Lanzaste una botella con campanilla\./s);

  // Una legendaria que manda un habitante estrena su bitácora con el cruce del mar.
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.clasico.tesoros.mar.enCamino = [{ id: 'capa_estelar', nivel: 9, llega: Date.now() - 1000 }]; });
  await alMuelle(pagina);
  await zona.locator('.ts-pesca').click();
  await pagina.waitForSelector('.dlg');
  guardada = await partida(pagina);
  const [, legendaria] = guardada.owned.filter((id) => !COLECCION.includes(id));
  const hoja = guardada.clasico.tesoros.bitacora[legendaria];
  const rareza = await pagina.evaluate((id) => window.MDAT.acc[id][3], legendaria);
  if (/legend|único/i.test(rareza)) {
    assert.deepEqual([hoja.u, hoja.v, hoja.n.length, hoja.n[0][1]], [1, 1, 1, 'mar'], 'un dueño (tú) y el cruce del mar como viaje');
    assert.ok(VECINOS.includes(hoja.n[0][2]));
  } else {
    assert.equal(hoja, undefined, `${rareza} no lleva bitácora`);
  }
  await pagina.locator('.dlg button', { hasText: '¡Qué bien!' }).click();

  // Los topes: tres botellas esperando, o tres lanzadas hoy.
  await cambiaLaPartida(pagina, (laPartida) => {
    laPartida.clasico.tesoros.mar.enCamino = [1, 2, 3].map((nivel) => ({ id: 'o24_regadera', nivel, llega: Date.now() + 3600e3 }));
    laPartida.clasico.tesoros.mar.hoy = 1;
  });
  await alMuelle(pagina);
  assert.ok(await zona.locator('.ts-lanza').isDisabled());
  assert.match(await zona.locator('.ts-lanzar').textContent(), /La marea ya te guarda tres botellas/);
  assert.equal(await zona.locator('.ts-flota').count(), 3, 'las tres botellas flotan en el mar');
  await cambiaLaPartida(pagina, (laPartida) => { Object.assign(laPartida.clasico.tesoros.mar, { enCamino: [], hoy: 3 }); });
  await alMuelle(pagina);
  assert.ok(await zona.locator('.ts-lanza').isDisabled());
  assert.match(await zona.locator('.ts-lanzar').textContent(), /Hoy ya lanzaste tus 3 botellas/);
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.clasico.tesoros.mar.dia = '2026-01-01'; });
  await alMuelle(pagina);
  assert.ok(await zona.locator('.ts-lanza').isEnabled(), 'al día siguiente se puede lanzar otra vez');

  await cierra();
  return errores;
}).then(() => corre('botellas con el Mundo en línea', async (navegador, pantalla) => {
  const bitacoraDelMago = { desde: '2026-12-01', u: 2, v: 3, g: 2, s: 1, n: [['2026-12-20', 'eco', 'la Tienda de Magia'], ['2026-12-21', 'duelo', 'Pétalo'], ['2026-12-22', 'sueno', 'Grifito'], ['2026-12-23', 'mar', 'Luna']] };
  const { pagina, errores, cierra } = await abre(navegador, 'tesoros.html?hoja=botellas', pantalla, {
    antes: mundoDePrueba,
    prepara: (laPartida, bitacora) => {
      laPartida.clasico.tesoros = { bitacora: { mago: bitacora }, anejo: { mago: { a: 2026, d: 30 } } };
    },
    dato: bitacoraDelMago,
  });
  const zona = pagina.locator('#botellas-dyn');

  // Al llegar pregunta por las noticias: cuántas botellas hay y quién pescó las tuyas.
  await dicta(pagina, { responde: { botellas_noticias: { datos: { en_el_mar: 4, pescadas: [{ objeto: 'o24_regadera', por: 'Beto' }] } } } });
  await alMuelle(pagina);
  await pagina.waitForFunction(() => /Mundo en línea/.test(document.querySelector('#ts-estado-mar').textContent));
  assert.match(await zona.locator('#ts-estado-mar').textContent(), /conectado con el Mundo en línea.*Ahora hay 4 botellas de otros jugadores en el agua\./s);
  assert.match(await pagina.locator('#aviso').textContent(), /Beto pescó tu botella con regadera\./);
  assert.match(await zona.locator('.ts-bitacora').textContent(), /Beto pescó tu botella con regadera\./);
  await captura(pagina, `botellas-6-mundo-${pantalla}`);

  // Lanzar una legendaria: primero se pone al día la partida, y la carta viaja sin los nombres que alguien escribió.
  await dicta(pagina, { llamadas: [], responde: { botella_lanzar: { datos: { ok: true, version: 8 } } } });
  await lanza(pagina, 'mago', 2);
  await pagina.waitForSelector('.ts-turno');
  let mundo = await delMundo(pagina);
  assert.deepEqual(mundo.llamadas.slice(0, 2).map(([funcion]) => funcion), ['sincroniza', 'botella_lanzar']);
  assert.deepEqual(mundo.llamadas[1][1], {
    p_objeto: 'mago', p_nivel: 9, p_nota: 2,
    p_historia: { a: [2026, 30], h: { u: 2, v: 3, g: 2, s: 1, n: [['2026-12-20', 'eco', 'la Tienda de Magia'], ['2026-12-21', 'duelo', 'Pétalo'], ['2026-12-22', 'sueno', ''], ['2026-12-23', 'mar', '']] } },
  });
  assert.deepEqual(mundo.versiones, [8], 'este dispositivo anota la versión que dejó el servidor');
  let guardada = await partida(pagina);
  assert.ok(!guardada.owned.includes('mago'));
  assert.equal(guardada.clasico.tesoros.mar.enCamino[0].nivel, 9);

  // Pescar la de otro jugador. Su carta llega con trampas: nada que no esté en las listas de este sitio se guarda.
  const legendaria = await pagina.evaluate((mias) => Object.keys(window.MDAT.acc).find((id) => window.MDAT.acc[id][3] === 'Legendario' && window.MDAT.acc[id][2] > 0 && !mias.includes(id)), COLECCION);
  const historia = {
    a: [2026, 90],
    h: {
      u: 3, v: '<img src=x onerror=alert(1)>', g: 1e12, s: 'sí',
      n: [['2026-12-01', 'viaje', 'aurora'], ['2026-12-02', 'viaje', '<b>x</b>'], ['2026-12-03', 'duelo', 'Pétalo'], ['2026-12-03', 'duelo', 'Malote'],
        ['ayer', 'eco', 'la Tienda de Magia'], ['2026-12-04', 'eco', '<script>alert(1)</script>'], ['2026-12-05', 'sueno', 'Grosería'], ['2026-12-06', 'mar', 'Grosería'],
        ['2026-12-07', 'anejo', 90], ['2026-12-07', 'anejo', 5], ['2026-12-08', 'invento', 'x'], 'basura', null],
    },
  };
  await dicta(pagina, { llamadas: [], versiones: [], responde: { botellas_noticias: { datos: { en_el_mar: 3, pescadas: [] } }, botella_pescar: { datos: { ok: true, version: 9, botella: { objeto: legendaria, nivel: 9, nota: 2, historia, de: 'Beto<b>negritas</b>' } } } } });
  await alMuelle(pagina, { llegoLaMarea: true });
  await zona.locator('.ts-pesca').click();
  await pagina.waitForSelector('.dlg');
  mundo = await delMundo(pagina);
  assert.deepEqual(mundo.llamadas.filter(([funcion]) => funcion !== 'botellas_noticias').slice(0, 2), [['sincroniza'], ['botella_pescar', { p_nivel: 9 }]]);
  assert.deepEqual(mundo.versiones, [9]);
  guardada = await partida(pagina);
  const mio = guardada.clasico.tesoros;
  assert.ok(guardada.owned.includes(legendaria));
  assert.deepEqual(mio.anejo[legendaria], { a: 2026, d: 90 });
  assert.deepEqual(mio.bitacora[legendaria], {
    desde: hoy(), u: 4, v: 1, g: 999, s: 1,
    n: [['2026-12-01', 'viaje', 'aurora'], ['2026-12-02', 'viaje', ''], ['2026-12-03', 'duelo', 'Pétalo'], ['2026-12-03', 'duelo', ''], ['2026-12-04', 'eco', ''],
      ['2026-12-05', 'sueno', ''], ['2026-12-06', 'mar', ''], ['2026-12-07', 'anejo', 90], [hoy(), 'mar', 'Beto<b>negritas</b>']],
  }, 'un dueño más, los números acotados y solo renglones que este sitio conoce');
  const carta = pagina.locator('.dlg');
  assert.match(await carta.textContent(), /Te la manda Beto<b>negritas<\/b>\. Su nota dice: «Cuídala mucho: fue mi favorita\.».*Trae su bitácora: 999 duelos ganados y 3 dueños antes que tú\./s);
  assert.equal(await carta.locator('p b, p script, p img').count(), 0, 'el nombre se enseña como texto, no como página');
  await captura(pagina, `botellas-7-de-un-jugador-${pantalla}`, { completa: false });
  await carta.locator('a', { hasText: 'Ver mis tesoros' }).click();
  await esperaLosTesoros(pagina, 'cofre');
  const hojaVista = pagina.locator('dialog.ts-ventana[open]');
  await hojaVista.waitFor();
  assert.match(await hojaVista.textContent(), /Cruzó el mar en una botella que lanzó Beto<b>negritas<\/b>\..*Un Mitpet soñó con ella y fue su tesoro\..*Despertó en su rincón\..*Ganó un duelo\./s);
  assert.equal(await hojaVista.locator('.ts-bitacora b, .ts-bitacora script, .ts-bitacora img').count(), 0);
  await captura(pagina, `botellas-8-su-historia-${pantalla}`, { completa: false });

  // Si en el agua no hay botella para ti, llega la de un habitante.
  await pagina.goto(new URL('tesoros.html?hoja=botellas', pagina.url()).href);
  await esperaLosTesoros(pagina, 'botellas');
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.clasico.tesoros.mar.enCamino = [{ id: 'o24_regadera', nivel: 2, llega: Date.now() - 1000 }]; });
  await dicta(pagina, { llamadas: [], versiones: [], responde: { botella_pescar: { datos: { ok: true, vacia: true } } } });
  await alMuelle(pagina);
  await zona.locator('.ts-pesca').click();
  await pagina.waitForSelector('.dlg');
  const deVecino = await pagina.locator('.dlg').textContent();
  assert.ok(VECINOS.some((vecino) => deVecino.includes(`Te la manda ${vecino}.`)), deVecino);
  assert.deepEqual((await delMundo(pagina)).versiones, [], 'la partida de la nube no cambió: no hay versión que anotar');
  await pagina.locator('.dlg button', { hasText: '¡Qué bien!' }).click();

  // El servidor dice que no (cuenta en pausa): se enseña su mensaje y la pieza no se va.
  await dicta(pagina, { llamadas: [], responde: { botella_lanzar: { error: { code: 'P0001', message: 'Tu cuenta está en pausa hasta el 01/01/2027 10:00.' } } } });
  await lanza(pagina, 'o24_regadera');
  await pagina.waitForFunction(() => /en pausa/.test(document.querySelector('#aviso').textContent));
  assert.ok(await pagina.locator('#aviso').evaluate((aviso) => aviso.classList.contains('mal')));
  guardada = await partida(pagina);
  assert.ok(guardada.owned.includes('o24_regadera'));
  assert.equal(guardada.clasico.tesoros.mar.enCamino.length, 0);

  // La cuenta familiar sin intercambios, un servidor que todavía no trae las reglas y una partida que no se pudo
  // poner al día: en los tres casos la botella va con los habitantes y la nube no se toca.
  const sinMundo = [
    ['o24_regadera', { responde: { botella_lanzar: { datos: { ok: false, motivo: 'familiar' } } } }, ['sincroniza', 'botella_lanzar']],
    ['o24_linterna_de_laton', { responde: {} }, ['sincroniza', 'botella_lanzar']],
    ['escudo', { alDia: false, responde: { botella_lanzar: { datos: { ok: true, version: 99 } } } }, ['sincroniza']],
  ];
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.clasico.tesoros.mar.hoy = 0; });      // un día nuevo: tres botellas por lanzar
  await alMuelle(pagina);
  for (const [id, dictado, llamadas] of sinMundo) {
    await dicta(pagina, { llamadas: [], versiones: [], alDia: true, ...dictado });
    await lanza(pagina, id);
    await pagina.waitForFunction((cual) => !window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).owned.includes(cual), id);
    mundo = await delMundo(pagina);
    assert.deepEqual(mundo.llamadas.map(([funcion]) => funcion), llamadas, id);
    assert.deepEqual(mundo.versiones, [], id);
  }
  assert.equal((await partida(pagina)).clasico.tesoros.mar.enCamino.length, 3);

  await cierra();
  return errores;
}));
