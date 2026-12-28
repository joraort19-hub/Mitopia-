// Lo que comparten las pruebas de Node de la Copa: la página de mentira de los tesoros con los módulos de la Copa encima.
import { readFileSync } from 'node:fs';
import { baseCon, carga, MDAT, TESOROS } from '../../tesoros/pruebas/sitio_de_mentira.mjs';

export * from '../../tesoros/pruebas/sitio_de_mentira.mjs';
export const COPA = new URL('../', import.meta.url);
export const dato = (nombre) => JSON.parse(readFileSync(new URL(`datos/${nombre}.json`, COPA), 'utf8'));
export const cargaDeLaCopa = (...modulos) => modulos.forEach((modulo) => carga(new URL(`recursos/copa/${modulo}.js`, COPA)));

cargaDeLaCopa('combatientes', 'partidos', 'tabla');

export const BASE = baseCon();
export const PORTAL = { datos: MDAT, tierras: MDAT.tierras, escapa: (texto) => String(texto) };
export const PUBLICADO = { diez: dato('combatientes'), firmas: TESOROS.firmas(), cartas: { reglas: TESOROS.cartas.reglas } };
PUBLICADO.combatientes = TESOROS.combatientes(PORTAL, BASE, PUBLICADO);
PUBLICADO.partidos = TESOROS.partidos(PORTAL, BASE, PUBLICADO);
