// Las leyendas de los Oyentes y su escritura: se leen las nueve, se contesta qué se cree, aparece la que no está en la
// lista y, con las letras aprendidas, se leen las frases que estaban en ramas.
const assert = require('node:assert/strict');
const { CAPITULOS, CUANDO_TODO_ABRIO, LEYENDAS, abre, botonesAlDedo, cabeceraAlDia, captura, conCapitulos, corre, misAnillos, mitopuntos, sinDesborde, va } = require('./escenario.cjs');

const PREMIO = { leyenda: 1000, escrito: 2000 };
const OCULTA = LEYENDAS.find(({ oculta }) => oculta), A_LA_VISTA = LEYENDAS.filter(({ oculta }) => !oculta);

async function lee(pagina, pantalla, leyenda) {
  const antes = await mitopuntos(pagina), yaLeidas = Object.keys((await misAnillos(pagina)).leidas || {}).length;
  await pagina.locator(`[data-leyenda="${leyenda.id}"]`).click();
  const ventana = pagina.locator('.an-ventana[open]');
  assert.equal(await ventana.locator('h3').first().textContent(), leyenda.titulo);
  assert.equal(Object.keys((await misAnillos(pagina)).leidas || {}).length, yaLeidas, 'abrir una leyenda no debe contar como leída');
  await captura(pagina, `${pantalla}-${leyenda.id}`, { completa: false });
  // La ventana llega creciendo: se mide cuando ya está en su tamaño.
  await ventana.evaluate((caja) => Promise.all(caja.getAnimations().map((llegada) => llegada.finished)));
  await botonesAlDedo(pagina, '.an-ventana button', `${leyenda.id} en ${pantalla}`);
  await ventana.locator('[data-opcion="1"]').click();
  await ventana.locator('.an-ganado').waitFor();
  assert.equal(await mitopuntos(pagina), antes + PREMIO.leyenda, `${leyenda.id} no dio su premio`);
  await ventana.locator('[data-opcion="0"]').click();
  assert.equal(await mitopuntos(pagina), antes + PREMIO.leyenda, `cambiar de opinión en ${leyenda.id} volvió a pagar`);
  if (leyenda.letras) assert.equal(await ventana.locator('.an-runa.an-sabida').count(), leyenda.letras.length);
  await captura(pagina, `${pantalla}-${leyenda.id}-leida`, { completa: false });
  if (!leyenda.inscripcion) await ventana.locator('.an-botones [data-cierra]').click();
}

corre('leyendas', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'cuaderno.html?hoja=anillos', pantalla, { dias: CUANDO_TODO_ABRIO, anillos: { ...conCapitulos('c1'), escritos: {} } });

  // Sin saber ninguna letra se puede deducir la frase del primer capítulo, y Rulito ayuda.
  await va(pagina, 'cuaderno.html?hoja=anillos#misterios', '[data-capitulo="c1"]');
  await pagina.locator('[data-capitulo="c1"] summary').first().click();
  const escrito = pagina.locator('[data-capitulo="c1"] .an-escrito'), { texto, dice } = CAPITULOS[0].inscripcion;
  await escrito.locator('[data-sopla]').click();
  assert.match(await escrito.locator('[role=status]').textContent(), new RegExp(`Esa es la ${texto[0]}\\.`));
  await escrito.locator('[data-runa]').first().click();
  const porPoner = [...new Set(texto.replaceAll(' ', ''))].filter((letra) => letra !== texto[0]);
  await captura(pagina, `${pantalla}-ramas`);
  await botonesAlDedo(pagina, '.an-teclas button', `las teclas en ${pantalla}`);
  const antes = await mitopuntos(pagina);
  for (const letra of [porPoner[1], porPoner[0], ...porPoner.slice(2)]) await escrito.locator(`[data-letra="${letra}"]`).click();
  assert.match(await escrito.locator('[role=status]').textContent(), /Hay 2 letras que no van ahí/);
  for (const [cual, letra] of [[porPoner[0], porPoner[0]], [porPoner[1], porPoner[1]]]) {
    // Las dos están volteadas: para corregir una, primero se le quita la letra a la otra.
    const runas = escrito.locator('[data-runa]'), lugar = [...texto.replaceAll(' ', '')].filter((una) => una !== texto[0]).indexOf(cual);
    await runas.nth(lugar).click();
    const tecla = escrito.locator(`[data-letra="${letra}"]`);
    if (await tecla.isDisabled()) { await escrito.locator('[data-letra="W"]').click(); await runas.nth(lugar).click(); }
    if (await tecla.isEnabled()) await tecla.click();
  }
  if (!(await escrito.locator('.an-traducido').count())) {
    const lugar = [...texto.replaceAll(' ', '')].filter((una) => una !== texto[0]).indexOf(porPoner[0]);
    await escrito.locator('[data-runa]').nth(lugar).click();
    await escrito.locator(`[data-letra="${porPoner[0]}"]`).click();
  }
  assert.equal(await escrito.locator('.an-traducido').textContent(), `«${dice}»`);
  assert.equal(await mitopuntos(pagina), antes + PREMIO.escrito);

  await va(pagina, 'cuaderno.html?hoja=anillos#leyendas', '.an-leyendas');
  await captura(pagina, `${pantalla}-leyendas`);
  assert.equal(await pagina.locator('.an-la-oculta').count(), 0, 'la última leyenda salió antes de tiempo');
  for (const leyenda of A_LA_VISTA) await lee(pagina, pantalla, leyenda);
  await cabeceraAlDia(pagina, `las leyendas en ${pantalla}`);
  await sinDesborde(pagina, `las leyendas en ${pantalla}`);
  await captura(pagina, `${pantalla}-leyendas-todas`);

  await lee(pagina, pantalla, OCULTA);
  const ventana = pagina.locator('.an-ventana[open]'), conPremio = await mitopuntos(pagina);
  await ventana.locator('[data-lee]').click();
  assert.equal(await ventana.locator('.an-traducido').textContent(), `«${OCULTA.inscripcion.dice}»`);
  assert.equal(await mitopuntos(pagina), conPremio + PREMIO.escrito);
  await captura(pagina, `${pantalla}-oculta`, { completa: false });
  await cierra();
  return errores;
});
