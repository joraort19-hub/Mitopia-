/* Jugar sin cuenta: la partida de la visita se guarda en el dispositivo, se muda completa a la cuenta nueva y nunca pisa la de
   una cuenta que ya existía. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, laPartidaGuardada, unMomento, VISITA } from './navegador.mjs';

const LUNA = { id: 'm1', name: 'Luna', species: 'pelusi', c1: '#f90', needs: { h: 50, e: 50, f: 50, l: 50 } };
const SOL = { ...LUNA, id: 'm2', name: 'Sol', species: 'rulito' };
const DE_VISITA = { visita: { pets: [LUNA], coins: 23456, inv: { manzana: 7 } } };
const quedaDeLaVisita = ({ localStorage }) =>
  Object.keys(localStorage).filter(clave => clave.startsWith(`mitopia_v1:${VISITA}`));
/* Los enlaces que hacen algo solo valen si se tocan dentro de Mitopía. */
const TOCADO = { vieneDe: 'https://mitopia.test/index.html' };

test('quien apenas llega ya tiene partida: puede recorrer un mapa y nada lo manda a Entrar', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'ciudad-dulce.html');
  assert.deepEqual(errores, []);
  assert.equal(ventana.location.pathname, '/ciudad-dulce.html');
  const guardada = laPartidaGuardada(ventana, VISITA);
  assert.ok(guardada.coins >= 20000);
  assert.equal(guardada.clasico.visitas, 1);
});

test('la nube no toma a la visita por una cuenta, aunque en el dispositivo quede la sesión de alguien', async t => {
  const { ventana } = await abreUnaPagina(t, 'plaza.html');
  assert.equal(ventana.localStorage.getItem('mitopia_sesion'), null);
  assert.equal(ventana.document.querySelector('#msj-form'), null);
});

async function crea(t, archivo, opciones) {
  const { ventana, errores } = await abreUnaPagina(t, archivo, opciones);
  const formulario = ventana.document.querySelector('#form-crear');
  const { nick, clave, clave2 } = formulario.elements;
  nick.value = 'Mari Sol';
  clave.value = clave2.value = 'secreta';
  formulario.querySelectorAll('[type=checkbox]').forEach(casilla => (casilla.checked = true));
  formulario.dispatchEvent(new ventana.Event('submit', { cancelable: true, bubbles: true }));
  for (let turno = 0; turno < 200 && !ventana.localStorage.getItem('mitopia_sesion'); turno += 1) {
    await new Promise(listo => setTimeout(listo, 50));
  }
  await unMomento();
  return { ventana, errores: errores.filter(error => !/navigation/i.test(error)) };
}

test('al crear la cuenta se muda todo: Mitpets, Mitopuntos y objetos', async t => {
  const { ventana, errores } = await crea(t, 'entrar.html', DE_VISITA);
  const cuenta = ventana.localStorage.getItem('mitopia_sesion');
  assert.match(cuenta, /^L/);
  const suya = laPartidaGuardada(ventana, cuenta);
  assert.equal(suya.pets[0].name, 'Luna');
  assert.equal(suya.inv.manzana, 7);
  assert.ok(suya.coins >= 23456);
  assert.deepEqual(quedaDeLaVisita(ventana), []);
  assert.deepEqual(errores, []);
});

test('entrar.html dice quién se va contigo y pone primero «Crear cuenta»', async t => {
  const { ventana } = await abreUnaPagina(t, 'entrar.html', DE_VISITA);
  const { document } = ventana;
  assert.match(document.querySelector('#entrar-dyn').textContent, /Luna se va contigo/);
  const crear = document.querySelector('#form-crear');
  assert.ok(crear.compareDocumentPosition(document.querySelector('#form-entrar')) & 4);
});

test('quien entra a una cuenta que ya tenía puede llevarse al Mitpet que adoptó, sin perder nada de ninguna', async t => {
  const conDos = { ...DE_VISITA, partida: { pets: [SOL], coins: 90000 } };
  const { ventana } = await abreUnaPagina(t, 'index.html', conDos);
  assert.match(ventana.document.querySelector('.de-visita h2').textContent, /Luna te espera/);

  const { ventana: despues } = await abreUnaPagina(t, 'index.html?accion=traer', { ...conDos, ...TOCADO });
  const suya = laPartidaGuardada(despues);
  assert.deepEqual(
    suya.pets.map(({ name }) => name),
    ['Sol', 'Luna'],
  );
  assert.ok(suya.coins >= 90000);
  const queda = laPartidaGuardada(despues, VISITA);
  assert.deepEqual(queda.pets, []);
  assert.equal(queda.coins, 23456);
});

test('si se queda aquí, no se vuelve a preguntar por él', async t => {
  const conDos = { ...DE_VISITA, partida: { pets: [SOL] } };
  const { ventana } = await abreUnaPagina(t, 'index.html?accion=dejar', { ...conDos, ...TOCADO });
  const visita = laPartidaGuardada(ventana, VISITA);
  assert.equal(visita.seQueda, 1);
  const { ventana: otra } = await abreUnaPagina(t, 'index.html', { ...conDos, visita });
  assert.equal(otra.document.querySelector('.de-visita'), null);
});

test('la invitación a guardarlo sale en la portada cuando ya hay a quién guardar, y con cuenta nunca', async t => {
  const hay = async opciones => {
    const { ventana } = await abreUnaPagina(t, 'index.html', opciones);
    return ventana.document.querySelector('.guarda-mitpet')?.textContent ?? '';
  };
  const enSuGuia = p => ({ visita: { ...DE_VISITA.visita, clasico: { m236: { guia: { ini: 1, p } } } } });
  assert.equal(await hay({}), '');
  assert.equal(await hay(enSuGuia(1)), '', 'mientras la guía le enseña a darle de comer');
  assert.match(await hay(enSuGuia(2)), /te espere mañana/);
  assert.equal(await hay({ partida: { pets: [LUNA] } }), '');
});

test('en Ajustes se ve dónde vive la partida de visita y se puede borrar; con cuenta sigue «Cerrar sesión»', async t => {
  const { ventana } = await abreUnaPagina(t, 'ajustes.html', DE_VISITA);
  const { document } = ventana;
  assert.ok(document.querySelector('#ajustes-dyn a[href="entrar.html#form-crear"]'));
  assert.equal(document.querySelector('a[href*="accion=salir"]'), null);
  document.querySelector('a[href*="accion=olvida"]').click();
  assert.match(document.querySelector('.ventana, .vent, [role=dialog]').textContent, /No se puede deshacer/);

  const { ventana: despues } = await abreUnaPagina(t, 'ajustes.html?accion=olvida', { ...DE_VISITA, ...TOCADO });
  assert.deepEqual(quedaDeLaVisita(despues), []);

  const deCuenta = { partida: { pets: [SOL] } };
  const { ventana: conCuenta } = await abreUnaPagina(t, 'ajustes.html', deCuenta);
  assert.ok(conCuenta.document.querySelector('#ajustes-dyn a[href*="accion=salir"]'));
  assert.equal(conCuenta.document.querySelector('a[href*="accion=olvida"]'), null);
  const { ventana: terca } = await abreUnaPagina(t, 'ajustes.html?accion=olvida', { ...deCuenta, ...TOCADO });
  assert.equal(laPartidaGuardada(terca).pets[0].name, 'Sol');
});
