/* Los objetos del catálogo que todavía no tienen su dibujo grande (img/objetos/arte/<id>.webp): { id: 1 }. Hoy, ninguno. Los que sí
   lo tienen están en src/datos/dibujo-propio.json, que llenan las herramientas al sumar un objeto. */
import { readFileSync } from 'node:fs';
import ARCHIVOS from './archivos-con-huella.js';
import CON_DIBUJO_PROPIO from '../datos/dibujo-propio.json' with { type: 'json' };

const objetos = [];
const catalogo = { mete: (lista, filas) => objetos.push(...filas.map(([id]) => id)) };
new Function('MDAT', readFileSync(new URL(`../../../../${ARCHIVOS.catalogo}`, import.meta.url), 'utf8'))(catalogo);

export default Object.fromEntries(objetos.filter(id => !CON_DIBUJO_PROPIO[id]).map(id => [id, 1]));
