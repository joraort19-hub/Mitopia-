// «Tus tesoros» en el navegador: los usos, la colección con su filtro, la ficha de una pieza y su bitácora.
//   node herramientas/tesoros/pruebas/cofre.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abre, captura, cuantasPiezas, sinDesborde, botonesAlDedo, corre } = require('./escenario.cjs');

const SITIO = path.resolve(__dirname, '../../..');

corre('tus tesoros', async (navegador, pantalla) => {
  // Una partida con historia: un sombrero legendario que viajó, ganó duelos, despertó, es tesoro y salió de una cápsula.
  const prepara = (laPartida) => {
    laPartida.pets[0].tesoros = ['mago'];
    laPartida.pets[0].sueno = { id: 'o24_catalejo', d: '2026-12-27' };
    laPartida.clasico.tesoros = {
      ecos: { mago: '2026-12-20' }, anejo: { mago: { a: 2026, d: 30 } }, capsulas: [{ id: 'x_no_existe', ini: Date.now() - 40 * 864e5, dias: 30 }],
      duelo: { vencidos: { floristeria: '2026-12-21' } },
      bitacora: { mago: { desde: '2026-12-01', u: 2, v: 3, g: 2, s: 1, n: [['2026-12-02', 'viaje', 'aurora'], ['2026-12-05', 'sueno', 'Grifito'], ['2026-12-20', 'eco', 'la Tienda de Magia'],
        ['2026-12-21', 'duelo', 'Pétalo'], ['2026-12-26', 'anejo', 30], ['2026-12-27', 'mar', 'Luna']] } },
    };
  };
  const { pagina, errores, cierra } = await abre(navegador, 'tesoros.html', pantalla, { modulo: 'cofre', prepara });
  const zona = pagina.locator('#tesoros-dyn');
  assert.equal(await zona.locator('.ts-uso').count(), 13, 'los trece usos, cada uno con su enlace');
  for (const enlace of await zona.locator('.ts-uso').evaluateAll((usos) => usos.map((uso) => uso.getAttribute('href').split('#')[0]))) {
    assert.ok(fs.existsSync(path.join(SITIO, enlace.split('?')[0])), `${enlace} existe`);
  }
  assert.match(await zona.locator('.ts-usos').textContent(), /Grifito sueña con «Catalejo»/);
  assert.match(await zona.locator('.ts-usos').textContent(), new RegExp(`Has despertado 1 de ${cuantasPiezas()}`));
  assert.match(await zona.locator('.ts-usos').textContent(), /Has vencido a 1 rival\./);
  assert.match(await zona.locator('.ts-usos').textContent(), /1 cápsula lista para desenterrar/);
  assert.equal(await zona.locator('.ts-ficha').count(), 13);
  assert.equal(await zona.locator('.ts-fam').count(), 11, 'las once familias');
  assert.equal(await zona.locator('.ts-rueda li img').count(), 9, 'las nueve tierras en la rueda');
  assert.equal(await zona.locator('img').evaluateAll((imagenes) => imagenes.filter((imagen) => imagen.complete && !imagen.naturalWidth).length), 0, 'ninguna imagen rota');
  await sinDesborde(pagina, 'Tus tesoros');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#tesoros-dyn button', 'Tus tesoros');
  assert.equal(await pagina.locator('.ts-rareza.rz4').first().evaluate((etiqueta) => getComputedStyle(etiqueta).textShadow), 'none', 'la etiqueta de las legendarias se lee: letra oscura sin contorno oscuro');
  await captura(pagina, `cofre-1-pagina-${pantalla}`);

  // El filtro por familia.
  await zona.locator('.ts-familia[data-familia="alas"]').click();
  assert.equal(await zona.locator('.ts-ficha').count(), 2, 'dos alas en la colección de prueba');
  await zona.locator('.ts-familia[data-familia=""]').click();
  assert.equal(await zona.locator('.ts-ficha').count(), 13);

  // La ficha de una legendaria con historia.
  const sombrero = zona.locator('.ts-ficha[data-id="mago"]');
  assert.match(await sombrero.textContent(), /Tesoro de Grifito.*Añeja 2026.*Despertó/s);
  await sombrero.click();
  const ficha = pagina.locator('dialog.ts-ventana-ficha[open]');
  const texto = await ficha.textContent();
  // 3 viajes + 2 duelos × 2 + 1 dueño anterior × 2 + 3 hitos × 3 = 18 puntos: «célebre», +20 %, y +10 % por añeja.
  assert.match(texto, /18 puntos de historia: es una pieza célebre y vale 20 % más\. Con 30 será «de leyenda»/);
  assert.match(texto, /345,000 de catálogo, más 20 % por su historia y 10 % por añeja/);
  assert.match(texto, /Contigo desde el 1 de diciembre de 2026 · 1 dueño antes que tú · 3 viajes · 2 duelos ganados/);
  assert.match(texto, /En la maleta · Bien abrigado/);
  assert.match(texto, /En el duelo: fuerza 9 \(\+1 por ser un tesoro\).*Aguante/s);
  assert.match(texto, /Su rincón: despertó en la Tienda de Magia/);
  assert.match(texto, /Añeja de 2026: pasó 30 días/);
  assert.deepEqual(await ficha.locator('.ts-bitacora li span').allTextContents(), [
    'Cruzó el mar en una botella que lanzó Luna.', 'Salió de una cápsula del tiempo después de 30 días bajo tierra.', 'Ganó un duelo contra Pétalo.',
    'Despertó en la Tienda de Magia.', 'Grifito soñó con ella y ahora es su tesoro.', 'Fue de expedición a Aldea Aurora.',
  ]);
  await captura(pagina, `cofre-2-ficha-${pantalla}`, { completa: false });
  await ficha.locator('.ts-cierra').click();

  // Una pieza común no lleva bitácora.
  await zona.locator('.ts-ficha[data-id="o24_regadera"]').click();
  assert.match(await pagina.locator('dialog.ts-ventana-ficha[open]').textContent(), /Solo los objetos legendarios guardan una bitácora/);
  await pagina.locator('dialog.ts-ventana-ficha[open] .ts-cierra').click();
  await cierra();

  // La dirección puede traer una pieza abierta o un ancla; sin objetos, la página invita a conseguirlos.
  const directa = await abre(navegador, 'tesoros.html?pieza=capa_estelar', pantalla, { modulo: 'cofre' });
  assert.match(await directa.pagina.locator('dialog.ts-ventana-ficha[open] h2').textContent(), /Capa estelar/);
  errores.push(...directa.errores);
  await directa.cierra();
  const alAncla = await abre(navegador, 'tesoros.html#familias', pantalla, { modulo: 'cofre' });
  const arriba = await alAncla.pagina.locator('#familias').evaluate((caja) => caja.getBoundingClientRect().top);
  assert.ok(arriba < 400, `la página baja hasta las familias (quedó a ${Math.round(arriba)} px)`);
  errores.push(...alAncla.errores);
  await alAncla.cierra();
  const vacia = await abre(navegador, 'tesoros.html', pantalla, { modulo: 'cofre', prepara: (laPartida) => { laPartida.owned = []; } });
  assert.match(await vacia.pagina.locator('#coleccion').textContent(), /Todavía no tienes objetos de colección/);
  errores.push(...vacia.errores);
  await vacia.cierra();
  return errores;
});
