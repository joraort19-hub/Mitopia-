// Lo que comparten las pruebas de Node de los tesoros: una página de mentira con el catálogo de objetos que el sitio
// tiene hoy y los módulos de recursos/tesoros/ cargados como en el navegador, y un azar que se repite.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

export const SITIO = new URL('../../../', import.meta.url);
export const RECURSOS = new URL('../recursos/', import.meta.url);
export const HOY = '2026-12-27';
const MODULOS = ['base', 'papeles', 'maleta', 'suenos', 'ecos', 'resonancias', 'capsulas', 'rivales', 'cartas', 'firmas', 'campos', 'mazos', 'mesa', 'duelo', 'botellas', 'orquesta', 'prestamos', 'flota', 'subastas'];

/**
 * Compara por contenido. Lo que devuelven los módulos nace en la página de mentira, con sus propias clases Array y
 * Object, y `deepEqual` las tomaría por distintas de las de aquí: primero se traen los dos lados a este.
 */
export function igual(real, esperado, mensaje) {
  const deAqui = (valor) => (valor === undefined ? valor : JSON.parse(JSON.stringify(valor)));
  assert.deepEqual(deAqui(real), deAqui(esperado), mensaje);
}

const delSitio = (patron) => {
  const [nombre] = readdirSync(SITIO).filter((archivo) => patron.test(archivo));
  return readFileSync(new URL(nombre, SITIO), 'utf8');
};

/** Si una dirección del sitio abre algo: su archivo está y, si pide una hoja, la tiene. */
export function existeLaPagina(direccion) {
  const [archivo, pedido = ''] = direccion.split('#')[0].split('?'), hoja = new URLSearchParams(pedido).get('hoja');
  const url = new URL(archivo, SITIO);
  return existsSync(url) && (!hoja || readFileSync(url, 'utf8').includes(`<template data-hoja="${hoja}">`));
}

/** La página de mentira: su `window` trae MDAT (los datos del sitio) y MITOPIA_TESOROS (los módulos). */
function abreElSitio() {
  const ventana = vm.createContext({ console });
  ventana.window = ventana;
  vm.runInContext(delSitio(/^datos\.[0-9a-f]+\.js$/), ventana);
  vm.runInContext(delSitio(/^datos-obj\.[0-9a-f]+\.js$/), ventana);
  for (const modulo of MODULOS) vm.runInContext(readFileSync(new URL(`tesoros/${modulo}.js`, RECURSOS), 'utf8'), ventana, { filename: `${modulo}.js` });
  return ventana;
}

const VENTANA = abreElSitio();
/** Carga otro guion en la misma página de mentira (los módulos de otra herramienta). */
export const carga = (url) => vm.runInContext(readFileSync(url, 'utf8'), VENTANA, { filename: url.pathname });
export const TESOROS = VENTANA.MITOPIA_TESOROS, MDAT = VENTANA.MDAT;

/** La base de los tesoros con un portal de mentira: `partida` es lo que el jugador tiene guardado y `delPortal`, lo que cambia de la puerta. */
export function baseCon(partida = {}, delPortal = {}) {
  const guardada = { owned: [], pets: [], clasico: {}, ...partida };
  return TESOROS.base({ datos: MDAT, tierras: MDAT.tierras, partida: () => guardada, hoy: () => HOY, tiendasDe: () => [], ...delPortal });
}

/** Un generador de números entre 0 y 1 que siempre da la misma serie. */
export function azarFijo(semilla = 1) {
  let estado = semilla;
  return () => {
    estado = (estado * 1103515245 + 12345) % 2147483648;
    return estado / 2147483648;
  };
}
