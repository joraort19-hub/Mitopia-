/* Las contraseñas de este dispositivo: la huella es SHA-256 de verdad y la clave derivada no cambia nunca. */
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { ponLaPagina } from './navegador.mjs';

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
