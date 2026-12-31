/* La prueba con personas: quien entra por la invitación puede contar cómo le fue una vez, sin cuenta; a nadie más se le pide. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, unMomento } from './navegador.mjs';

const LUNA = { id: 'm1', name: 'Luna', species: 'pelusi', c1: '#f90', needs: { h: 50, e: 50, f: 50, l: 50 } };
const POR_LA_INVITACION = 'index.html?prueba=1';
const cinta = ({ document }) => document.querySelector('.en-prueba');

/* Una nube que solo sabe recibir opiniones, o que está caída. */
function conUnaNube(ventana, { contesta = true } = {}) {
  const llegaron = [];
  ventana.MitopiaNube = {
    activo: true,
    consulta(funcion, datos) {
      llegaron.push([funcion, datos]);
      return contesta ? Promise.resolve(null) : Promise.reject(new Error('sin red'));
    },
  };
  return llegaron;
}

async function contesta(ventana, respuestas) {
  cinta(ventana).querySelector('button').click();
  const formulario = ventana.document.querySelector('.opinion');
  Object.entries(respuestas).forEach(([dato, valor]) => (formulario.elements[dato].value = valor));
  formulario.dispatchEvent(new ventana.Event('submit', { cancelable: true, bubbles: true }));
  for (let turno = 0; turno < 5; turno += 1) await unMomento();
  return formulario;
}

const RESPUESTAS = { entendio: 'si', facil: 'mas-o-menos', volveria: 'tal-vez', gusto: 'El pingüino', confundio: '' };

test('sin invitación no se pide nada', async t => {
  const { ventana } = await abreUnaPagina(t, 'index.html');
  assert.equal(cinta(ventana), null);
});

test('en la portada la cinta va al final, para no cambiar la primera impresión', async t => {
  const { ventana, errores } = await abreUnaPagina(t, POR_LA_INVITACION);
  assert.equal(ventana.document.querySelector('main').lastElementChild, cinta(ventana));
  assert.deepEqual(errores, []);
});

test('lo que contesta llega sin nombre, con el aparato y lo que alcanzó a hacer', async t => {
  const { ventana } = await abreUnaPagina(t, POR_LA_INVITACION, { visita: { pets: [LUNA] } });
  const llegaron = conUnaNube(ventana);
  await contesta(ventana, RESPUESTAS);
  const [[funcion, datos]] = llegaron;
  assert.equal(funcion, 'deja_opinion');
  assert.deepEqual(Object.keys(datos).sort(), [
    'p_ancho',
    'p_aparato',
    'p_confundio',
    'p_entendio',
    'p_facil',
    'p_gusto',
    'p_hizo',
    'p_version',
    'p_volveria',
  ]);
  assert.equal(datos.p_volveria, 'tal-vez');
  assert.deepEqual([...datos.p_hizo], ['adopta']);
  assert.equal(cinta(ventana), null);
  assert.match(ventana.document.querySelector('.gracias').textContent, /ya llegó/);
  assert.equal(JSON.parse(ventana.localStorage.getItem('mitopia_prueba')), 'lista');
});

test('si no se pudo enviar lo dice, y lo escrito sigue ahí', async t => {
  const { ventana } = await abreUnaPagina(t, POR_LA_INVITACION);
  conUnaNube(ventana, { contesta: false });
  const formulario = await contesta(ventana, RESPUESTAS);
  assert.match(formulario.querySelector('.falla').textContent, /No se pudo enviar/);
  assert.equal(formulario.elements.gusto.value, 'El pingüino');
  assert.equal(formulario.querySelector('[type=submit]').disabled, false);
  assert.ok(cinta(ventana));
});
