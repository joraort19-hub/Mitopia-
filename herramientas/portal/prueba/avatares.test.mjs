/* Los avatares: que cada uno tenga su dibujo, que se ganen con lo que dicen y que nadie use uno que no es suyo. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import AVATARES from '../src/datos/avatares.json' with { type: 'json' };
import { abreUnaPagina, cuandoHaya, ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { avatarPorId } = await import('../src/cuenta/avatares.js');
const { LOGROS } = await import('../src/cuenta/progreso.js');

const SITIO = new URL('../../../', import.meta.url);
const RETRATOS = Object.values(AVATARES.retratos).flat();
const esta = archivo => existsSync(new URL(archivo, SITIO));
const conCuenta = (clasico = {}, mas = {}) => ({ partida: { pets: [], clasico, ...mas } });
const guardada = ventana => JSON.parse(ventana.localStorage.getItem('mitopia_v1:cuenta-de-prueba')).clasico;

test('cada avatar tiene su dibujo y ninguno se repite', () => {
  for (const { id } of AVATARES.obras) {
    for (const archivo of [id, `${id}-m`, `${id}-c`]) assert.ok(esta(`img/avatares/${archivo}.webp`), archivo);
  }
  for (const [id] of RETRATOS) assert.ok(esta(`img/avatares/${id}-c.webp`), id);
  const especies = LOGROS.map(logro => logro[2]);
  assert.equal(new Set(especies).size, especies.length, 'dos logros con el mismo Mitpet');
  const ids = [...AVATARES.obras.map(obra => obra.id), ...RETRATOS.map(([id]) => id), ...LOGROS.map(logro => logro[0])];
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach(id => assert.equal(avatarPorId(id).id, id));
});

test('las tierras dan sus retratos según las visitas, y las obras, al cumplir su meta', async t => {
  const { ventana } = await abreUnaPagina(
    t,
    'album.html?hoja=avatares',
    conCuenta({ visitas: 9, visTie: { oasis: 4, dulce: 1 }, cosechas: 3, diario: [] }),
  );
  const { logros } = guardada(ventana);
  const ganados = Object.keys(logros).filter(id => /^[gr]-/.test(id));
  assert.deepEqual(ganados.sort(), ['g-celeste', 'r-antifaz', 'r-cocolin', 'r-quesito', 'r-rocio']);
  /* El aviso espera en el rincón; la ventana con todos solo se abre si se toca. */
  const { document } = ventana;
  assert.equal(document.querySelector('.dlg-cab'), null);
  (await cuandoHaya(document, '.ra-tarjeta .azul')).click();
  assert.equal(document.querySelector('.dlg-cab').textContent.trim(), '¡5 avatares nuevos!');
  assert.equal(ventana.document.querySelectorAll('.av-obra').length, AVATARES.obras.length);
});

test('se usa un avatar ganado o de bienvenida, y nunca uno que falta', async t => {
  const usa = async id => {
    const { ventana } = await abreUnaPagina(t, `album.html?hoja=avatares&accion=avatar&id=${id}`, {
      ...conCuenta({ logros: { 'g-draco': 1 }, avatar: 'g-draco' }),
      vieneDe: 'https://mitopia.test/album.html?hoja=avatares',
    });
    return guardada(ventana).avatar;
  };
  assert.equal(await usa('r-azulin'), 'r-azulin');
  assert.equal(await usa('g-draco'), 'g-draco');
  assert.equal(await usa('g-krok'), 'g-draco');
  assert.equal(await usa('no-existe'), 'g-draco');
  assert.equal(await usa(''), '');
});

test('de visita se ve la galería completa y se puede usar un retrato de bienvenida', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'album.html?hoja=avatares');
  assert.deepEqual(errores, []);
  assert.equal(ventana.document.querySelectorAll('.av-racimo li').length, RETRATOS.length);
  assert.equal(ventana.document.querySelectorAll('[href*="accion=avatar"]').length, 5);
});
