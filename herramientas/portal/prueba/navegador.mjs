/* El navegador de las pruebas de Node.

     ponLaPagina()       deja `window`, `document`… como globales, con las tablas del sitio, para importar módulos sueltos de
                         src/. Los módulos leen la página al cargarse: se llama antes de importarlos, una vez por archivo.
     abreUnaPagina(…)    abre una página de verdad con el portal ya armado, como la abre quien juega. */
import { readdirSync, readFileSync } from 'node:fs';
import { JSDOM, requestInterceptor, VirtualConsole } from 'jsdom';
import { arma } from '../build.mjs';
import { vistasDelSitio } from '../vistas.mjs';
import { PARTES } from '../src/partida/almacen.js';

const SITIO = new URL('../../../', import.meta.url);
export const LUGAR = 'https://mitopia.test/';
const CUENTA = 'cuenta-de-prueba';
export const VISITA = 'visita'; /* la clave de quien juega sin cuenta */

export const delSitio = archivo => readFileSync(new URL(archivo, SITIO), 'utf8');
export const archivosDelSitio = () => readdirSync(SITIO).filter(archivo => archivo.endsWith('.html'));
/* Las direcciones que se pueden abrir: las páginas solas y cada hoja de las que se juntaron. */
export const paginasDelSitio = () => vistasDelSitio().map(({ direccion }) => direccion);
/* Las tablas del sitio: datos.<huella>.js y luego datos-obj.<huella>.js, que les suma el catálogo de objetos. */
const lasTablas = () =>
  [/^datos\.[0-9a-f]+\.js$/, /^datos-obj\.[0-9a-f]+\.js$/].map(patron =>
    delSitio(readdirSync(SITIO).find(archivo => patron.test(archivo))),
  );

/** Deja correr las promesas pendientes. */
export const unMomento = () => new Promise(listo => setTimeout(listo, 0));

/** Lo que tarda un instante en salir, como un aviso del rincón: espera hasta que esté y lo entrega. */
export async function cuandoHaya(documento, selector) {
  const ESPERA = 4000;
  for (const desde = Date.now(); Date.now() - desde < ESPERA; await new Promise(listo => setTimeout(listo, 20))) {
    const elemento = documento.querySelector(selector);
    if (elemento) return elemento;
  }
  throw new Error(`no salió ${selector}`);
}

/** Lo que jsdom no trae y las páginas dan por hecho. */
function completa(ventana) {
  ventana.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  ventana.scrollTo = () => {};
  ventana.HTMLCanvasElement.prototype.getContext = () => null;
  ventana.CanvasRenderingContext2D = class {};
  ventana.fetch = async () => {
    throw new TypeError('Failed to fetch');
  };
}

/* ------------------------------------------------------------ módulos sueltos */

/* Node ya trae estos dos con el mismo nombre, pero los que valen son los de la página. */
const SON_DE_LA_PAGINA = ['Event', 'navigator'];
/* Y estos los hereda la ventana: no salen en su lista de nombres. */
const HEREDADOS = ['addEventListener', 'removeEventListener', 'dispatchEvent'];

export function ponLaPagina({ html = '<!doctype html><body data-pagina="portada"></body>' } = {}) {
  const { window: ventana } = new JSDOM(html, { url: LUGAR, pretendToBeVisual: true });
  completa(ventana);
  for (const nombre of [...Object.getOwnPropertyNames(ventana), ...HEREDADOS]) {
    if (nombre in globalThis && !SON_DE_LA_PAGINA.includes(nombre)) continue;
    const valor = ventana[nombre];
    const suelta = typeof valor === 'function' && /^[a-z]/.test(nombre);
    Object.defineProperty(globalThis, nombre, {
      value: suelta ? valor.bind(ventana) : valor,
      configurable: true,
      writable: true,
    });
  }
  globalThis.window = globalThis;
  for (const guion of [delSitio('pref.js'), ...lasTablas()]) new Function(guion)();
}

/* ------------------------------------------------------------ páginas enteras */

let elPortal;

/** `partida` es lo que tiene guardado quien juega con su cuenta; sin ella es una visita, y `visita` es lo que lleva guardado
    en este dispositivo (nada, si apenas llega). `cuenta`: lo que dice su cuenta además del nombre; `noLlegan`, qué archivos se
    pierden; `vieneDe`, la página donde se tocó el enlace; `fecha`, qué día es ahí («2026-11-01», al mediodía; si no, hoy).
    La página se cierra al acabar la prueba `t`, le haya ido como le haya ido. */
export async function abreUnaPagina(
  t,
  archivo,
  { partida = null, visita = null, cuenta = {}, noLlegan = () => false, vieneDe, fecha } = {},
) {
  elPortal ||= arma();
  const portal = await elPortal;
  const pedidos = [];
  const errores = [];
  const sirve = requestInterceptor(({ url }) => {
    const pedido = new URL(url).pathname.slice(1);
    pedidos.push(pedido);
    if (noLlegan(pedido)) return new Response('', { status: 404 });
    if (pedido.endsWith('.html')) return new Response(''); // los marcos (los juegos, el arte en 3D) se quedan vacíos
    return new Response(pedido === 'portal.js' ? portal : delSitio(pedido), {
      headers: { 'Content-Type': pedido.endsWith('.css') ? 'text/css' : 'text/javascript' },
    });
  });
  const consola = new VirtualConsole();
  consola.on('error', (...cosas) => {
    /* jsdom no sabe traer módulos con import(…): los secretos de los interiores se revisan con un navegador de verdad. */
    if (!cosas.some(cosa => cosa?.code === 'ERR_VM_DYNAMIC_IMPORT_CALLBACK_MISSING')) errores.push(cosas.join(' '));
  });
  consola.on('jsdomError', error => {
    if (error.type === 'unhandled-exception') errores.push(String(error.cause));
  });
  const { window: ventana } = new JSDOM(delSitio(archivo.split('?')[0]), {
    url: LUGAR + archivo,
    referrer: vieneDe,
    runScripts: 'dangerously',
    resources: { interceptors: [sirve] },
    pretendToBeVisual: true,
    virtualConsole: consola,
    beforeParse(ventana) {
      completa(ventana);
      if (fecha) ponLaFecha(ventana, fecha);
      const guarda = (quien, suya) =>
        ventana.localStorage.setItem(`mitopia_v1:${quien}`, JSON.stringify({ v: 1, eco: 100, coins: 20000, ...suya }));
      if (visita) guarda(VISITA, visita);
      if (!partida) return;
      ventana.localStorage.setItem('mitopia_cuentas', JSON.stringify({ [CUENTA]: { nick: 'Prueba', ...cuenta } }));
      ventana.localStorage.setItem('mitopia_sesion', CUENTA);
      guarda(CUENTA, partida);
    },
  });
  t.after(() => ventana.close());
  await seMuestra(ventana.document);
  return { ventana, pedidos, errores };
}

/* El reloj de la página: camina igual, pero empieza al mediodía de ese día. */
function ponLaFecha(ventana, fecha) {
  const { Date: DeVerdad } = ventana;
  const adelanto = new DeVerdad(`${fecha}T12:00:00`) - DeVerdad.now();
  ventana.Date = class extends DeVerdad {
    constructor(...cuando) {
      super(...(cuando.length ? cuando : [DeVerdad.now() + adelanto]));
    }
    static now() {
      return DeVerdad.now() + adelanto;
    }
  };
}

/** La partida de `quien` como quedó guardada en esa página, con todas sus partes. */
export function laPartidaGuardada({ localStorage }, quien = CUENTA) {
  const parte = cual => JSON.parse(localStorage.getItem(`mitopia_v1:${quien}${cual}`) || '{}');
  return Object.assign(parte(''), ...Object.keys(PARTES).map(cual => parte(`:${cual}`)));
}

/** El portal quita la clase «cargando245» cuando la página ya está completa. */
async function seMuestra(documento) {
  const ESPERA = 10000;
  for (const desde = Date.now(); Date.now() - desde < ESPERA; await new Promise(listo => setTimeout(listo, 20))) {
    if (documento.readyState === 'complete' && !documento.documentElement.classList.contains('cargando245')) return;
  }
  throw new Error('la página no terminó de cargar');
}
