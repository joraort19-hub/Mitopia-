/* Las tablas de páginas y de acciones: que nombren lo que el sitio tiene, y nada más. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { archivosDelSitio, delSitio, ponLaPagina } from './navegador.mjs';
import { vistasDelSitio } from '../vistas.mjs';

ponLaPagina();
const { ACCIONES, DE_MANDO, SIN_CUENTA } = await import('../src/acciones.js');
const { EN_TODAS, PAGINAS } = await import('../src/paginas.js');
const { existeLaAccion, hayPagina, PAGINAS_SIN_CUENTA } = await import('../src/nucleo/registro.js');

const FUENTE = new URL('../src/', import.meta.url);
const delSrc = readdirSync(FUENTE, { recursive: true })
  .filter(archivo => archivo.endsWith('.js'))
  .map(archivo => ({ archivo, texto: readFileSync(new URL(archivo, FUENTE), 'utf8') }));
const delHtml = archivosDelSitio().map(archivo => ({ archivo, texto: delSitio(archivo) }));
const TIPOS = new Set(vistasDelSitio().map(({ pagina }) => pagina));

test('cada página de la tabla está en el sitio', () => {
  assert.deepEqual(
    Object.keys(PAGINAS).filter(pagina => !TIPOS.has(pagina)),
    [],
  );
  assert.deepEqual(
    Object.keys(PAGINAS_SIN_CUENTA).filter(pagina => !TIPOS.has(pagina)),
    [],
  );
});

test('todo lo que se pinta y se hace es una función', () => {
  const pasos = [
    ...Object.values(PAGINAS).flat(),
    ...EN_TODAS,
    ...Object.values(SIN_CUENTA),
    ...Object.values(DE_MANDO),
  ];
  for (const { antes = [], hace, siSaleBien = [] } of Object.values(ACCIONES))
    pasos.push(...antes, hace, ...siSaleBien);
  for (const paso of pasos) assert.equal(typeof paso, 'function');
});

test('cada acción que pide un enlace o un formulario existe', () => {
  const existe = nombre => existeLaAccion(nombre) || nombre in SIN_CUENTA || nombre in DE_MANDO;
  const pedidas = [...delSrc, ...delHtml].flatMap(({ archivo, texto }) =>
    [...texto.matchAll(/accion=([a-z_]+\d*)|name="accion" value="([a-z_]+\d*)"/g)].map(([, enlace, campo]) => ({
      archivo,
      nombre: enlace || campo,
    })),
  );
  assert.ok(pedidas.length > 90); // que la búsqueda siga encontrándolas
  assert.deepEqual(
    pedidas.filter(({ nombre }) => !existe(nombre)).map(({ archivo, nombre }) => `${archivo}: ${nombre}`),
    [],
  );
});

test('lo que toda tabla de JavaScript hereda no cuenta como página ni como acción', () => {
  for (const nombre of ['constructor', 'toString', '__proto__', 'hasOwnProperty', '']) {
    assert.equal(hayPagina(nombre), false, nombre);
    assert.equal(existeLaAccion(nombre), false, nombre);
  }
});
