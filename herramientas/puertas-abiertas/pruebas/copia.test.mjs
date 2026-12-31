/* La copia que deja abrir Mitopía sin red (recursos/copia.sw.js), con las copias y la red de mentira.
   node --test herramientas/puertas-abiertas/pruebas/copia.test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const SITIO = 'https://sitio.prueba/mitopia/';
const GUION = readFileSync(new URL('../../../sw.js', import.meta.url), 'utf8');
const HOY = 'mitopia-clasica-hoy';
const AYER = 'mitopia-clasica-ayer';

/* Una copia guarda por dirección completa, sin lo que va después del «?». */
class Copia {
  constructor(archivos) {
    this.guardado = new Map(Object.entries(archivos).map(([ruta, texto]) => [SITIO + ruta, texto]));
  }
  ruta(pedido) {
    return new URL(pedido.url || pedido, SITIO).href.split('?')[0];
  }
  async match(pedido) {
    const texto = this.guardado.get(this.ruta(pedido));
    return texto === undefined ? undefined : new Response(texto);
  }
  async put(pedido, respuesta) {
    this.guardado.set(this.ruta(pedido), await respuesta.text());
  }
  async keys() {
    return [...this.guardado.keys()].map(url => ({ url }));
  }
}

function abre({ man, copias, red = {} }) {
  const cajon = new Map(Object.entries(copias).map(([nombre, archivos]) => [nombre, new Copia(archivos)]));
  const pedidos = [];
  const oye = {};
  const caches = {
    keys: async () => [...cajon.keys()],
    open: async nombre => cajon.get(nombre) || cajon.set(nombre, new Copia({})).get(nombre),
    delete: async nombre => cajon.delete(nombre),
    match: async pedido => {
      for (const copia of cajon.values()) {
        const hallado = await copia.match(pedido);
        if (hallado) return hallado;
      }
    },
  };
  const trae = async pedido => {
    const ruta = new URL(pedido.url || pedido, SITIO).href.slice(SITIO.length);
    pedidos.push(ruta);
    if (red === null) throw new TypeError('sin red');
    const archivo = ruta.split('?')[0];
    const respuesta = archivo in red ? new Response(red[archivo]) : new Response('', { status: 404 });
    Object.defineProperty(respuesta, 'type', { value: 'basic' });
    return respuesta;
  };
  const self = {
    registration: { scope: SITIO },
    addEventListener: (cual, hace) => (oye[cual] ||= []).push(hace),
    clients: { claim() {} },
    skipWaiting() {},
  };
  const guion = GUION.replace(/const CACHE='[^']*'/, `const CACHE='${HOY}'`).replace(
    /const MAN=\{.*?\};/s,
    `const MAN=${JSON.stringify(man)};`,
  );
  const importScripts = () => {
    self.MITOPIA_MUDADA = () => '';
  };
  const mundo = vm.createContext({ self, caches, fetch: trae, URL, Response, Set, Map, importScripts, location: new URL(SITIO) });
  mundo.MITOPIA_MUDADA = () => '';
  vm.runInContext(guion, mundo);
  const manda = async (cual, evento) => {
    const espera = [];
    let contesta;
    for (const hace of oye[cual]) {
      hace({ ...evento, waitUntil: algo => espera.push(algo), respondWith: algo => (contesta = algo) });
    }
    const respuesta = await contesta;
    await Promise.all(espera);
    return respuesta;
  };
  return {
    pedidos,
    tiene: nombre => (cajon.has(nombre) ? [...cajon.get(nombre).guardado].map(([url, texto]) => `${url.slice(SITIO.length)}=${texto}`) : null),
    recado: data => manda('message', { data }),
    pide: async (ruta, mode = 'no-cors') => {
      const respuesta = await manda('fetch', { request: { url: SITIO + ruta, method: 'GET', mode } });
      return respuesta.text();
    },
  };
}

const manifiesto = man => ({ __manifiesto: JSON.stringify(man) });

for (const recado of ['ponte-al-dia', 'llena']) {
  test(`al salir una versión («${recado}») pasa lo que ya se tenía y no baja nada más`, async () => {
    const sitio = abre({
      man: { 'igual.webp': '1', 'cambio.webp': '2', 'nunca-vista.webp': '3' },
      copias: {
        [AYER]: { ...manifiesto({ 'igual.webp': '1', 'cambio.webp': 'x', 'jubilada.webp': '9' }), 'igual.webp': 'a', 'cambio.webp': 'viejo', 'jubilada.webp': 'z' },
        [HOY]: {},
      },
      red: { 'cambio.webp': 'nuevo', 'nunca-vista.webp': 'n' },
    });
    await sitio.recado(recado);
    assert.deepEqual(sitio.pedidos, ['cambio.webp']);
    assert.deepEqual(sitio.tiene(HOY), ['igual.webp=a', 'cambio.webp=nuevo']);
    assert.equal(sitio.tiene(AYER), null, 'la copia de antes ya no hace falta');
  });
}

test('si algo no se pudo bajar, la copia de antes se queda para la próxima', async () => {
  const sitio = abre({
    man: { 'cambio.webp': '2' },
    copias: { [AYER]: { ...manifiesto({ 'cambio.webp': 'x' }), 'cambio.webp': 'viejo' }, [HOY]: {} },
    red: null,
  });
  await sitio.recado('ponte-al-dia');
  assert.ok(sitio.tiene(AYER));
  assert.equal(await sitio.pide('cambio.webp'), 'viejo', 'sin red se ve la de antes');
});

test('un archivo que cambió no sale de la copia de antes; el que sigue igual, sí', async () => {
  const sitio = abre({
    man: { 'igual.webp': '1', 'cambio.webp': '2' },
    copias: { [AYER]: { ...manifiesto({ 'igual.webp': '1', 'cambio.webp': 'x' }), 'igual.webp': 'a', 'cambio.webp': 'viejo' }, [HOY]: {} },
    red: { 'cambio.webp': 'nuevo' },
  });
  assert.equal(await sitio.pide('igual.webp'), 'a');
  assert.equal(await sitio.pide('cambio.webp?v=3'), 'nuevo');
  assert.deepEqual(sitio.pedidos, ['cambio.webp?v=3']);
  assert.equal(await sitio.pide('cambio.webp'), 'nuevo');
  assert.equal(sitio.pedidos.length, 1, 'la segunda vez ya está guardado');
});

test('una página nueva viene de la red; la ya guardada sale al instante y se renueva por detrás', async () => {
  const sitio = abre({
    man: {},
    copias: { [AYER]: { ...manifiesto({}), 'mapa.html': 'mapa de antes' }, [HOY]: { 'index.html': 'portada', 'sin-conexion.html': 'sin red' } },
    red: { 'mapa.html': 'mapa de hoy', 'index.html': 'portada recién' },
  });
  assert.equal(await sitio.pide('mapa.html?x=1', 'navigate'), 'mapa de hoy');
  assert.equal(await sitio.pide('index.html', 'navigate'), 'portada');
  assert.equal(await sitio.pide('index.html', 'navigate'), 'portada recién');
});

test('sin red: la página de antes, y si nunca se abrió, la que explica qué pasó', async () => {
  const sitio = abre({
    man: {},
    copias: { [AYER]: { ...manifiesto({}), 'mapa.html': 'mapa de antes' }, [HOY]: { 'sin-conexion.html': 'sin red' } },
    red: null,
  });
  assert.equal(await sitio.pide('mapa.html', 'navigate'), 'mapa de antes');
  assert.equal(await sitio.pide('rueda.html', 'navigate'), 'sin red');
});
