/* El cifrado y la firma de los avisos al celular, contra el ejemplo de la norma (RFC 8291, sección 5 y apéndice A).
   Uso:  node --test empuje.test.mjs */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aBase64url, cifra, deBase64url, firma, mensaje } from '../../../supabase/functions/avisa-celular/empuje.js';

const DE_LA_NORMA = {
  texto: 'When I grow up, I want to be a watermelon',
  servidor: { publica: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', privada: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' },
  dispositivo: { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' },
  sal: 'DGv6ra1nlYgDCS1FRnbzlw',
  cifrado: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
};
const CURVA = { name: 'ECDH', namedCurve: 'P-256' };
const texto = (bytes) => new TextDecoder().decode(bytes);

async function parDeLlaves({ publica, privada }) {
  const puntos = deBase64url(publica);
  const jwk = { kty: 'EC', crv: 'P-256', x: aBase64url(puntos.slice(1, 33)), y: aBase64url(puntos.slice(33)), ext: true };
  return {
    publicKey: await crypto.subtle.importKey('jwk', jwk, CURVA, true, []),
    privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d: privada }, CURVA, true, ['deriveBits']),
  };
}

test('cifra byte por byte como el ejemplo de la norma', async () => {
  const { servidor, dispositivo, sal, cifrado } = DE_LA_NORMA;
  const cuerpo = await cifra(new TextEncoder().encode(DE_LA_NORMA.texto), dispositivo, { par: await parDeLlaves(servidor), sal: deBase64url(sal) });
  assert.equal(aBase64url(cuerpo), cifrado);
});

test('cada aviso se cifra distinto aunque diga lo mismo', async () => {
  const [uno, otro] = await Promise.all([1, 2].map(() => cifra(new TextEncoder().encode('hola'), DE_LA_NORMA.dispositivo)));
  assert.notDeepEqual(uno, otro);
});

test('la firma dice para qué servicio es, vence en medio día y se comprueba con la llave pública', async () => {
  const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const llave = { publica: aBase64url(new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey))), privada: await crypto.subtle.exportKey('jwk', par.privateKey) };
  const ahora = Date.UTC(2026, 11, 28, 14);
  const cabecera = await firma('https://fcm.googleapis.com', llave, 'https://mitopia.test/mando.html', ahora);
  const [, ficha, publica] = /^vapid t=([\w-]+\.[\w-]+\.[\w-]+), k=([\w-]{87})$/.exec(cabecera);
  const [encabezado, datos, rubrica] = ficha.split('.');
  assert.equal(publica, llave.publica);
  assert.deepEqual(JSON.parse(texto(deBase64url(encabezado))), { typ: 'JWT', alg: 'ES256' });
  assert.deepEqual(JSON.parse(texto(deBase64url(datos))), { aud: 'https://fcm.googleapis.com', exp: ahora / 1000 + 12 * 3600, sub: 'https://mitopia.test/mando.html' });
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, par.publicKey, deBase64url(rubrica), new TextEncoder().encode(encabezado + '.' + datos)));
});

test('el aviso lleva lo que Safari necesita para enseñarlo solo', () => {
  const { web_push, notification } = mensaje({ tipo: 'grave', titulo: 'T', cuerpo: 'C', pestana: 'moderacion' }, { centro: 'https://mitopia.test/mando.html' });
  assert.equal(web_push, 8030);
  assert.equal(notification.navigate, 'https://mitopia.test/mando.html#moderacion');
  assert.equal(notification.tag, 'mando-grave');
});
