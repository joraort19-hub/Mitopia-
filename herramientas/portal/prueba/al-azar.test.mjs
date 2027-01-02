/* Cada acción de Mitopía con miles de direcciones al azar, buenas y malas, sobre una partida con de todo: nunca truena, nunca
   deja la partida rota y nunca regala lo que no toca. Lo azaroso sale de una semilla: si algo falla, vuelve a fallar igual.

     VECES=5000 node --test prueba/al-azar.test.mjs      más a fondo; SOLO=comprar,cocinar para mirar unas cuantas acciones */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { URLSearchParams } from 'node:url';
import { ponLaPagina } from './navegador.mjs';

const VECES = Number(process.env.VECES || 60);
const SOLO = (process.env.SOLO || '').split(',').filter(Boolean);
const LLAVE = 'luna';

ponLaPagina();
globalThis.MITOPIA_MUNDO = { lee: () => undefined };
const { ACCIONES } = await import('../src/acciones.js');
const { hazAccion } = await import('../src/nucleo/registro.js');
const { cierraLaCuenta } = await import('../src/cuenta/sesion.js');
const { escribePartidaDe, leePartidaDe } = await import('../src/partida/almacen.js');
const laPartida = await import('../src/partida/partida.js');
const { MDAT } = window;

cierraLaCuenta(LLAVE);

/* ------------------------------------------------------------ el azar, con semilla */

let semilla = 1;
function azar() {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
}
const unoDe = lista => lista[Math.floor(azar() * lista.length)];

/* ------------------------------------------------------------ una partida con de todo */

const clavesDe = (tabla, cuantas) => Object.keys(tabla || {}).slice(0, cuantas);
const COMIDAS = clavesDe(MDAT.com, 40);
const ACCESORIOS = clavesDe(MDAT.acc, 40);
const PINCELES = clavesDe(MDAT.pin, 12);
const muchos = (lista, n) => Object.fromEntries(lista.map(id => [id, n]));
const AYER = Date.now() - 86400000;

const mitpet = (name, species) => ({
  name, species, c1: '#ffcc88', c2: '#ffffff', c3: '#885533', eye: '#3a2a2a', pattern: 'liso', eyes: 'brillantes', mouth: 'sonrisa',
  cheeks: true, size: 1, build: 1, persona: 'juguetona', acc: {}, needs: { h: 50, e: 50, f: 50, l: 50 }, bond: 40, born: AYER - 9e8,
}); // prettier-ignore

const conDeTodo = () => ({
  ...laPartida.partidaNueva(),
  coins: 5000000,
  level: 20,
  pets: [mitpet('Sol', 'pelusi'), mitpet('Mar', 'pompon'), mitpet('Lía', 'draco')],
  active: 0,
  owned: ACCESORIOS.slice(0, 30),
  inv: muchos(COMIDAS.slice(0, 30), 3),
  brushes: muchos(PINCELES, 2),
  cajaFuerte: { [`acc:${ACCESORIOS[31]}`]: 2, [`com:${COMIDAS[1]}`]: 3 },
  tienda: {
    nombre: 'El Farol', desc: '', tierra: 'isla', tendero: 'pompon', saludo: '', ampliaciones: 1, caja: 900, ultima: AYER, ventas: [],
    stock: { [`com:${COMIDAS[2]}`]: { n: 3, p: 500 }, [`acc:${ACCESORIOS[32]}`]: { n: 1, p: 0 } },
  }, // prettier-ignore
  banco: { boveda: 300000, libro: [] },
});

/* ------------------------------------------------------------ una dirección al azar */

const NUMEROS = ['0', '1', '2', '3', '10', '1000'];
const MALOS = ['', '-1', '-5000', '1.5', '1e9', '1e400', '99999999999999999999', 'NaN', 'Infinity', '0x10', ' 7 ', 'undefined', 'null', '[]', '{}', '%00', '<b>x</b>', 'ñ'.repeat(3000)]; // prettier-ignore
const DE_CUALQUIER_OBJETO = ['__proto__', 'constructor', 'hasOwnProperty', 'com:constructor', 'acc:__proto__'];
const TIERRAS = ['isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];
const TIPOS = ['com', 'acc', 'pin', 'cosa', 'acariciar', 'jugar', 'banar', 'dormir', 'cepillar', 'pasear'];

const PALABRAS = (() => {
  const halladas = new Set();
  for (const { hace, antes = [], siSaleBien = [] } of Object.values(ACCIONES))
    for (const paso of [hace, ...antes, ...siSaleBien])
      for (const [, palabra] of String(paso).matchAll(/'([a-z][a-z0-9_-]{1,24})'/gi)) halladas.add(palabra);
  return [...halladas];
})();

/* Todo dato que el portal lee de una dirección. */
const DATOS_DE_LA_DIRECCION = (() => {
  const carpeta = new URL('../src/', import.meta.url);
  const modulos = readdirSync(carpeta, { recursive: true }).filter(archivo => archivo.endsWith('.js'));
  const textos = modulos.map(archivo => readFileSync(new URL(archivo.replaceAll('\\', '/'), carpeta), 'utf8'));
  return [...new Set(textos.flatMap(texto => [...texto.matchAll(/\.get\('(\w{1,10})'\)/g)].map(([, dato]) => dato)))];
})();

function valorAlAzar() {
  const suerte = azar();
  if (suerte < 0.15) return unoDe(MALOS);
  if (suerte < 0.4) return unoDe(NUMEROS);
  if (suerte < 0.58) return unoDe(COMIDAS);
  if (suerte < 0.7) return unoDe(ACCESORIOS);
  if (suerte < 0.76) return unoDe(PINCELES);
  if (suerte < 0.86) return unoDe(TIPOS);
  if (suerte < 0.94) return unoDe(TIERRAS);
  return unoDe(PALABRAS);
}

const alguna = (lista, ...mas) => [...lista, ...mas];
const LUGARES = ['0', '1', '2'];
const CANTIDADES = ['1', '50', '1000', '300000', '5000000', '9999999'];
const AL_ALMACEN = ['mochila', 'tienda', 'caja', 'donar', 'galeria', 'quedar'];

/* Lo que mandan los enlaces y formularios de las páginas: cada dato con lo que puede valer. */
const DE_LAS_PAGINAS = {
  adoptar: { especie: clavesDe(MDAT.esp, 40), nombre: ['Nube', 'Sol'], persona: ['juguetona', 'timida', 'glotona'] },
  activa: { i: LUGARES },
  renombrar: { i: LUGARES, nombre: ['Nube', 'Sol'] },
  cuidar: { i: LUGARES, tipo: ['acariciar', 'jugar', 'banar', 'dormir'] },
  comer: { i: LUGARES, comida: COMIDAS },
  comprar: { t: ['com', 'acc', 'pin'], id: alguna(COMIDAS, ...ACCESORIOS, ...PINCELES) },
  pintar: { i: LUGARES, pincel: PINCELES },
  lavar: { i: LUGARES },
  depositar: { n: CANTIDADES },
  retirar: { n: CANTIDADES },
  sonido: { v: ['0', '1'] },
  megusta: { post: ['n35-0', 'n34-2'] },
  platillo: { p: ['gelatina', 'omelette', 'sopa', 'pan'] },
  donar: { k: alguna(COMIDAS, ...ACCESORIOS).map((id, lugar) => `${lugar < COMIDAS.length ? 'com' : 'acc'}:${id}`) },
  avatar: { id: ['banquero', 'misha'] },
  marco: { id: ['bronce', 'plata', ''] },
  tienda_guardar: {
    nombre: ['El Farol', 'La Luna'],
    saludo: ['Hola'],
    tendero: LUGARES,
    desc: ['Todo bonito'],
    diseno: ['clasica'],
  },
  tienda_precios: { [`p_acc:${ACCESORIOS[32]}`]: CANTIDADES, [`p_com:${COMIDAS[2]}`]: CANTIDADES },
  tienda_sacar: { k: [`com:${COMIDAS[2]}`, `acc:${ACCESORIOS[32]}`] },
  almacen: {
    [`m_com:${COMIDAS[0]}`]: AL_ALMACEN,
    [`m_acc:${ACCESORIOS[0]}`]: AL_ALMACEN,
    [`m_pin:${PINCELES[0]}`]: AL_ALMACEN,
  },
  cf_sacar: { k: [`acc:${ACCESORIOS[31]}`, `com:${COMIDAS[1]}`] },
  galeria: { id: ACCESORIOS.slice(0, 30) },
  encargo: { t: ['mercado', 'sopa', 'libros'] },
  sembrar: { n: LUGARES },
  cosechar: { n: LUGARES },
  cocinar: { a: COMIDAS, b: COMIDAS },
  pinata: { g: ['6', '7', '9'] },
  emblema: { f: ['escudo', 'hoja'], c: ['#ff6fa5', '#22b8cf'], g: ['huella', 'sol'] },
  expedicion: { i: LUGARES, tierra: TIERRAS, dur: ['paseo', 'aventura', 'viaje'] },
  cadena: { t: ['misha', 'leoncio'] },
  hallazgo: { k: ['aurora-2', 'isla-1'] },
  visita240: { k: ['coralina', 'isla'] },
  titulo240: { t: [''] },
};

/** La de una página, tal cual o con uno de sus datos cambiado; de vez en cuando, una con todo al azar. Una de cada doce trae,
    además, un nombre que tiene cualquier objeto. */
function direccionAlAzar(nombre) {
  const buenos = Object.entries(DE_LAS_PAGINAS[nombre] || {});
  const consulta = new URLSearchParams(buenos.map(([dato, valores]) => [dato, unoDe(valores)]));
  const suerte = azar();
  if (buenos.length && suerte < 0.4) consulta.set(unoDe(buenos)[0], valorAlAzar());
  if (!buenos.length || suerte < 0.1)
    for (const dato of DATOS_DE_LA_DIRECCION) if (azar() < 0.9) consulta.set(dato, valorAlAzar());
  if (azar() < 1 / 12) consulta.set(unoDe([...consulta.keys(), 'k']), unoDe(DE_CUALQUIER_OBJETO));
  return consulta;
}

/* ------------------------------------------------------------ qué es una partida sana */

const enteroPositivo = valor => Number.isSafeInteger(valor) && valor >= 0;

/** Todo número que se volvió NaN o infinito, con el camino para llegar a él. */
function rotos(valor, camino = '', hallados = []) {
  if (typeof valor === 'number' ? !Number.isFinite(valor) : typeof valor === 'function') hallados.push(camino);
  else if (valor && typeof valor === 'object')
    for (const clave in valor) rotos(valor[clave], `${camino}.${clave}`, hallados);
  return hallados;
}

function queTieneMal(partida) {
  const mal = rotos(partida).map(camino => `vale algo imposible en ${camino}`);
  if (!enteroPositivo(partida.coins)) mal.push(`coins: ${partida.coins}`);
  if (!enteroPositivo(partida.banco.boveda)) mal.push(`banco.boveda: ${partida.banco.boveda}`);
  if (!enteroPositivo(partida.active) || (partida.pets.length && !partida.pets[partida.active]))
    mal.push(`active: ${partida.active}`);
  for (const cajon of ['inv', 'brushes', 'cajaFuerte'])
    for (const [id, n] of Object.entries(partida[cajon] || {}))
      if (!enteroPositivo(n)) mal.push(`${cajon}.${id}: ${n}`);
  for (const id of Object.keys(partida.inv)) if (!MDAT.com[id]) mal.push(`inv: «${id}» no es una comida`);
  for (const id of Object.keys(partida.brushes)) if (!MDAT.pin[id]) mal.push(`brushes: «${id}» no es un pincel`);
  for (const id of partida.owned) if (!MDAT.acc[id]) mal.push(`owned: «${id}» no es un accesorio`);
  if (new Set(partida.owned).size !== partida.owned.length) mal.push('owned: repetidos');
  for (const [clave, renglon] of Object.entries((partida.tienda && partida.tienda.stock) || {}))
    if (!enteroPositivo(renglon.n) || !enteroPositivo(renglon.p))
      mal.push(`tienda.stock.${clave}: ${JSON.stringify(renglon)}`);
  if (partida.pets.length > 5) mal.push(`${partida.pets.length} Mitpets`);
  return mal;
}

/* Un hueco en lo que se contesta, si no lo escribió quien juega (como nombre de su Mitpet, por ejemplo). */
const HUECO = /\b(undefined|NaN|Infinity|null)\b|\[object/;
const tieneUnHueco = (dicho, consulta) => {
  const [hallado] = HUECO.exec(dicho) || [];
  return hallado && ![...consulta.values()].some(valor => valor.includes(hallado));
};

/* ------------------------------------------------------------ las pruebas */

/** Una dirección que anota qué datos le pidieron, para que una falla diga solo lo que importa. */
function escuchada(consulta) {
  consulta.pedidos = new Set();
  const get = consulta.get.bind(consulta);
  consulta.get = dato => {
    consulta.pedidos.add(dato);
    return get(dato);
  };
  return consulta;
}
const loQuePidio = consulta =>
  [...consulta.pedidos].map(dato => `${dato}=${String(consulta.get(dato)).slice(0, 40)}`).join('&');

const nombres = Object.keys(ACCIONES).filter(nombre => !SOLO.length || SOLO.includes(nombre));

function haz(nombre, consulta) {
  const mensajes = [];
  const respuesta = hazAccion(nombre, consulta, mensajes) || [];
  return { dicho: [respuesta[0], ...mensajes].join(' '), salio: !respuesta[1] };
}

test('ninguna dirección al azar truena, rompe la partida ni contesta con un hueco', () => {
  const sana = conDeTodo();
  const fallas = new Map();
  const ganancias = {};
  const salieron = {};
  for (const nombre of nombres) {
    semilla = 7;
    for (let vez = 0; vez < VECES; vez++) {
      escribePartidaDe(LLAVE, structuredClone(sana));
      cierraLaCuenta(LLAVE);
      laPartida.leeLaPartida();
      const consulta = escuchada(direccionAlAzar(nombre));
      const anota = que => {
        const clave = `${nombre}: ${que.replace(/«[^»]*»|\d+/g, '…')}`;
        if (!fallas.has(clave)) fallas.set(clave, `${que} ← ?${loQuePidio(consulta)}`);
      };
      try {
        const { dicho, salio } = haz(nombre, consulta);
        salieron[nombre] = (salieron[nombre] | 0) + salio;
        if (tieneUnHueco(dicho, consulta)) anota(`contesta ${dicho.slice(0, 160)}`);
      } catch (error) {
        anota(`truena: ${error.stack.split('\n').slice(0, 2).join(' ')}`);
      }
      if (!laPartida.partida) continue; // salió de su cuenta
      queTieneMal(laPartida.partida).forEach(anota);
      laPartida.guardaLaPartida();
      const guardada = leePartidaDe(LLAVE);
      if (guardada && guardada.__alt) anota('al guardarla parece editada');
      const gano = laPartida.partida.coins + laPartida.partida.banco.boveda - sana.coins - sana.banco.boveda;
      if (gano > (ganancias[nombre]?.gano || 0)) ganancias[nombre] = { gano, con: loQuePidio(consulta) };
    }
  }
  if (process.env.GANANCIAS) console.log(ganancias, salieron);
  assert.deepEqual(
    [...fallas.entries()].map(([clave, ejemplo]) => `${clave} | ${ejemplo}`),
    [],
  );
});

test('una tarde entera de acciones seguidas deja la partida sana', () => {
  const SE_VAN = ['salir', 'dejar', 'olvida', 'traer'];
  const queda = nombres.filter(nombre => !SE_VAN.includes(nombre));
  for (const tarde of [11, 23, 47]) {
    semilla = tarde;
    escribePartidaDe(LLAVE, conDeTodo());
    cierraLaCuenta(LLAVE);
    laPartida.leeLaPartida();
    for (let vez = 0; vez < VECES * 4; vez++) {
      const nombre = unoDe(queda);
      const consulta = escuchada(direccionAlAzar(nombre));
      haz(nombre, consulta);
      laPartida.guardaLaPartida();
      if (vez % 10 === 0) laPartida.leeLaPartida();
      assert.deepEqual(
        queTieneMal(laPartida.partida),
        [],
        `tarde ${tarde}, acción ${vez}: ${nombre}?${loQuePidio(consulta)}`,
      );
    }
  }
});
