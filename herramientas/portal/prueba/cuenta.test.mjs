/* Las contraseñas de este dispositivo: la huella es SHA-256 de verdad y la clave derivada no cambia nunca. Y la cinta que
   avisa, una sola vez, de los Términos y el Aviso de privacidad nuevos. */
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';
import TEXTOS_LEGALES from '../src/tablas/textos-legales.js';

ponLaPagina();
const { derivaLaClave, sha256 } = await import('../src/cuenta/sha256.js');

const deNode = (...partes) => {
  const huella = createHash('sha256');
  partes.forEach(parte => huella.update(parte));
  return huella.digest();
};

test('la huella es la misma que la de Node, para cualquier largo', () => {
  for (let largo = 0; largo <= 200; largo++) {
    const octetos = randomBytes(largo);
    assert.deepEqual(Buffer.from(sha256(octetos)), deNode(octetos), `${largo} octetos`);
  }
});

test('la clave derivada es la que ya tienen guardada las cuentas', () => {
  const [contrasena, sal, pimienta, VUELTAS] = ['contraseña de prueba', 'sal', 'pimienta', 50];
  let huella = deNode(`${pimienta}|${contrasena}|${sal}`);
  for (let vuelta = 0; vuelta < VUELTAS; vuelta++) huella = deNode(huella, pimienta);
  assert.equal(derivaLaClave(contrasena, sal, pimienta, VUELTAS), huella.toString('hex'));
});

const laCinta = ventana => ventana.document.querySelector('.textos-nuevos');
const abreLaPortada = (t, cuenta) => abreUnaPagina(t, 'index.html', { partida: { pets: [], clasico: {} }, cuenta });

test('quien nunca aceptó los textos sabe que se estrenan; quien aceptó otros, qué cambió', async t => {
  const deAntes = await abreLaPortada(t, {});
  assert.match(laCinta(deAntes.ventana).textContent, /estrena sus Términos/);

  const { ventana } = await abreLaPortada(t, { terminos: '2026-01-01' });
  assert.ok(laCinta(ventana).textContent.includes(TEXTOS_LEGALES.queCambio));
  assert.doesNotMatch(laCinta(ventana).textContent, /estrena/);
});

test('con «Entendido» la cinta se quita, y quien está al día no la ve', async t => {
  const { ventana } = await abreLaPortada(t, { terminos: '2026-01-01' });
  laCinta(ventana).querySelector('button').click();
  assert.equal(laCinta(ventana), null);
  const [cuenta] = Object.values(JSON.parse(ventana.localStorage.getItem('mitopia_cuentas')));
  assert.equal(cuenta.terminos, TEXTOS_LEGALES.desde);

  const alDia = await abreLaPortada(t, { terminos: TEXTOS_LEGALES.desde });
  assert.equal(laCinta(alDia.ventana), null);
});
