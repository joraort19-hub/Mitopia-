// Las tarjetas de todos los sucesos, una por una: que su dibujo cargue, que el texto quepa y que ninguna tape media pantalla.
//   NODE_PATH=/opt/node-tools/node_modules node sucesos/pruebas/todas.cjs [--modo compu|celular|chico] [--capturas carpeta] [--noche]
const assert = require('node:assert/strict');
const path = require('node:path');
const { PANTALLAS, abre, corre } = require('./escenario.cjs');

const CAPTURAS = process.argv.includes('--capturas') ? process.argv[process.argv.indexOf('--capturas') + 1] : '';
const NOCHE = process.argv.includes('--noche') ? 'si' : 'no';
const ALTO_MAXIMO = 0.55;                    // lo mismo que el rincón deja ocupar a sus avisos
const NOTICIA = { id: 'vida', lugar: true, titulo: 'Torre Dona', dice: 'Una dona gigante rodó tres pisos y nadie la alcanzó.', hace: 'hace 12 min', dibujo: 'interiores/int-dulce-torre-dona-640', ve: ['juego.html', 'Ir a ver'] };

corre({
  'todas las tarjetas': async (navegador, pantalla) => {
    const { pagina, errores, cierra } = await abre(navegador, 'ayuda.html', pantalla, { conCuenta: true, llega: 99999, gustos: { noche: NOCHE }, densidad: CAPTURAS ? 1.5 : 1 });
    const { ancho, alto } = PANTALLAS[pantalla];
    await pagina.waitForFunction(() => window.__puerta);
    // Una página larga con todas las tarjetas y el nombre más largo que puede tener un Mitpet.
    const males = await pagina.evaluate(async ({ noticia, ancho, alto, tope }) => {
      const [{ tarjetaDe }, { default: MAZO }] = await Promise.all([import('./sucesos/sorpresa.js'), import('./sucesos/mazo.js')]);
      const puerta = { ...window.__puerta, mitpet: 'Maximiliano Riveros' };
      document.querySelectorAll('.dlg,#rincon-avisos,#abajo').forEach((estorba) => estorba.remove());
      document.body.innerHTML = '<div id="todas"></div>';
      const caja = document.getElementById('todas'), deAncho = Math.min(400, ancho - 20);
      caja.style.cssText = `display:grid;grid-template-columns:repeat(auto-fill,${deAncho}px);gap:12px;padding:10px;align-items:start`;
      const males = [];
      for (const suceso of [noticia, ...MAZO]) {
        const tarjeta = tarjetaDe(suceso, puerta);
        tarjeta.style.animation = 'none';
        caja.append(tarjeta);
        const imagen = tarjeta.querySelector('.su-dibujo img');
        if (imagen) await imagen.decode().catch(() => males.push(`${suceso.id}: no carga ${imagen.src}`));
        else if (getComputedStyle(tarjeta.querySelector('.ico')).backgroundImage === 'none') males.push(`${suceso.id}: sin dibujo`);
        if (tarjeta.scrollWidth > tarjeta.clientWidth) males.push(`${suceso.id}: se desborda ${tarjeta.scrollWidth - tarjeta.clientWidth}`);
        if (tarjeta.offsetHeight > alto * tope) males.push(`${suceso.id}: mide ${tarjeta.offsetHeight} de alto`);
      }
      return males;
    }, { noticia: NOTICIA, ancho, alto, tope: ALTO_MAXIMO });
    if (CAPTURAS) await pagina.locator('#todas').screenshot({ path: path.join(CAPTURAS, `todas-${pantalla}${NOCHE === 'si' ? '-noche' : ''}.png`) });
    assert.deepEqual(males, []);
    assert.deepEqual(errores, []);
    await cierra();
  },
});
