/* Los mapas despejados: encima de la ilustración no va nada, y lo que se hacía tocando figuras del mapa se hace ahora en las
   tarjetas de «Hoy por aquí», con los mismos premios de siempre. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import HALLAZGOS from '../src/datos/hallazgos.json' with { type: 'json' };
import TIERRAS from '../src/datos/tierras-y-hilos.json' with { type: 'json' };
import { abreUnaPagina, laPartidaGuardada as guardada } from './navegador.mjs';

const MAPAS = {
  central: 'mapa.html',
  isla: 'isla.html',
  aurora: 'ciudad-aurora.html',
  caldera: 'ciudad-caldera.html',
  coralina: 'ciudad-coralina.html',
  cempasuchil: 'ciudad-cempasuchil.html',
  draco: 'ciudad-draco.html',
  dulce: 'ciudad-dulce.html',
  heroes: 'ciudad-heroes.html',
  oasis: 'ciudad-oasis.html',
};
const MITPET = {
  id: 'uno',
  name: 'Nube',
  species: 'pompon',
  persona: 'dulce',
  born: 1,
  needs: { h: 80, e: 80, f: 80, l: 80 },
};
const tocandoEnMitopia = partida => ({ partida, vieneDe: 'https://mitopia.test/index.html' });
const conCuenta = (clasico = {}) => tocandoEnMitopia({ coins: 1000, pets: [MITPET], active: 0, clasico });

/* Lo único que puede haber dentro del cuadro de un mapa: su ilustración, sus zonas y la luz de la que se está tocando. */
const DEL_MAPA = '.lienzo,img[usemap],map,area,.luz';
const loQueEstorba = ({ document }) =>
  [...document.querySelectorAll('.mapa *')].filter(parte => !parte.matches(DEL_MAPA)).map(parte => parte.outerHTML);

const tarjeta = ({ document }, cual) => document.querySelector(`.por-aqui [data-cual="${cual}"]`);
const enlaceDe = (ventana, cual) => tarjeta(ventana, cual)?.querySelector('a[href]')?.getAttribute('href');

test('encima de un mapa no hay nada: ni personajes, ni objetos, ni adornos', async t => {
  const deTodo = {
    mapa: 4,
    listones: [{ k: 'bolsa', d: '2026-12-01' }],
    m240: { mis: { fin: '2026-12-01' } },
    pociones: { activas: { esencia: { p: 'antifaz', desde: Date.now(), hasta: Date.now() + 600000 } } },
  };
  await Promise.all(
    Object.values(MAPAS).flatMap(pagina =>
      [conCuenta(), conCuenta(deTodo), {}].map(async estado => {
        const { ventana, errores } = await abreUnaPagina(t, pagina, estado);
        assert.deepEqual(errores, [], pagina);
        assert.deepEqual(loQueEstorba(ventana), [], pagina);
      }),
    ),
  );
});

test('lo recién hallado se enseña en su tarjeta, no en el mapa', async t => {
  const { ventana } = await abreUnaPagina(
    t,
    'isla.html?secreto=isla-1',
    conCuenta({ m237: { hz: { 'isla-1': 'hoy' } } }),
  );
  assert.deepEqual(loQueEstorba(ventana), []);
  assert.match(tarjeta(ventana, 'explorar').querySelector('img').src, /hallazgos\/isla-2\.webp$/);
});

/* Toca «Explorar» hasta que ya no queda nada y devuelve cómo quedó la partida. */
async function exploraTodo(t, pagina) {
  let estado = conCuenta();
  let toques = 0;
  for (;;) {
    const { ventana } = await abreUnaPagina(t, pagina, estado);
    const href = enlaceDe(ventana, 'explorar');
    if (!href) return { toques, partida: guardada(ventana) };
    assert.ok(toques < 10, `${pagina}: «Explorar» no se acaba`);
    const { ventana: despues } = await abreUnaPagina(t, href, estado);
    estado = tocandoEnMitopia(guardada(despues));
    toques += 1;
  }
}

test('con «Explorar» se encuentra todo lo escondido en un mapa', async t => {
  const enLaIsla = await exploraTodo(t, 'isla.html');
  assert.equal(enLaIsla.toques, 7);
  assert.equal(HALLAZGOS.isla.filter((_, cual) => enLaIsla.partida.clasico.m237.hz[`isla-${cual}`]).length, 3);
  assert.deepEqual(Object.keys(enLaIsla.partida.clasico.rincones).sort(), ['ardilla', 'cueva', 'nido']);
  assert.ok(enLaIsla.partida.clasico.huevos.isla);

  const enDulce = await exploraTodo(t, 'ciudad-dulce.html');
  assert.equal(enDulce.toques, 4);
  assert.ok(enDulce.partida.clasico.huevos.dulce);
  assert.equal((await exploraTodo(t, 'mapa.html')).toques, 3);
});

test('con el Antifaz de Ánima se ve qué hay escondido y se elige', async t => {
  const antifaz = { activas: { esencia: { p: 'antifaz', desde: Date.now(), hasta: Date.now() + 600000 } } };
  const { ventana } = await abreUnaPagina(t, 'ciudad-dulce.html', conCuenta({ pociones: antifaz }));
  const nombres = [...tarjeta(ventana, 'explorar').querySelectorAll('a[href*="accion="]')].map(uno => uno.textContent);
  assert.equal(nombres.length, 4);
  HALLAZGOS.dulce.forEach(([nombre]) =>
    assert.ok(
      nombres.some(texto => texto.includes(nombre)),
      nombre,
    ),
  );
});

test('el agua, el fruto, los rumores y el tesoro tienen su tarjeta', async t => {
  const { ventana } = await abreUnaPagina(t, 'isla.html', conCuenta({ mapa: 4 }));
  assert.equal(enlaceDe(ventana, 'agua'), 'isla.html?accion=agua');
  assert.equal(enlaceDe(ventana, 'fruto'), 'isla.html?accion=fruto');
  assert.ok(tarjeta(ventana, 'corrillo'));
  assert.equal(enlaceDe(ventana, 'hoja'), 'cuaderno.html?hoja=anillos#misterios');
  assert.equal(enlaceDe(ventana, 'tesoro'), 'isla.html?accion=excavar');
  const { ventana: despues } = await abreUnaPagina(t, 'isla.html?accion=fruto', conCuenta());
  assert.equal(tarjeta(despues, 'fruto'), null);
  const { ventana: sinPedazos } = await abreUnaPagina(t, 'isla.html', conCuenta({ mapa: 3 }));
  assert.equal(tarjeta(sinPedazos, 'tesoro'), null);
  assert.equal(sinPedazos.document.querySelectorAll('.mapa-tesoro img').length, 3);
});

test('a los viajeros de hoy se les saluda desde su tarjeta, una vez', async t => {
  let saludados = 0;
  for (const pagina of Object.values(MAPAS)) {
    const { ventana } = await abreUnaPagina(t, pagina, conCuenta());
    const href = enlaceDe(ventana, 'viajero');
    if (!href) continue;
    saludados += 1;
    const antes = guardada(ventana).coins;
    const { ventana: despues } = await abreUnaPagina(t, href, tocandoEnMitopia(guardada(ventana)));
    assert.ok(guardada(despues).coins - antes >= 1500, pagina);
    assert.equal(tarjeta(despues, 'viajero'), null, pagina);
  }
  assert.equal(saludados, 3);
});

test('cada tierra empieza por lo que solo hay ahí, y el mapa del mundo no lo repite', async t => {
  await Promise.all(
    Object.entries(MAPAS).map(async ([mapa, pagina]) => {
      const { ventana } = await abreUnaPagina(t, pagina, conCuenta());
      assert.equal(enlaceDe(ventana, 'solo-aqui'), TIERRAS[mapa]?.soloAqui.enlace, pagina);
      if (TIERRAS[mapa])
        assert.equal(ventana.document.querySelector('.por-aqui [data-cual]').dataset.cual, 'solo-aqui', pagina);
    }),
  );
});

test('de visita hay lo mismo que con cuenta', async t => {
  const cualesHay = async opciones => {
    const { ventana } = await abreUnaPagina(t, 'ciudad-dulce.html', opciones);
    return [...ventana.document.querySelectorAll('.por-aqui [data-cual]')].map(({ dataset }) => dataset.cual);
  };
  const deVisita = await cualesHay({});
  assert.equal(deVisita[0], 'solo-aqui');
  assert.ok(deVisita.includes('personaje') && deVisita.includes('explorar'), deVisita.join(' '));
});
