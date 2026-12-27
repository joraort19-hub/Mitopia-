/* Web Push sin bibliotecas: cifra un aviso para un dispositivo (RFC 8291 sobre RFC 8188) y lo entrega firmado (VAPID, RFC 8292).
   Solo usa Web Crypto y fetch: corre igual en la función de Supabase (Deno) y en las pruebas (Node). */

const CURVA = { name: 'ECDH', namedCurve: 'P-256' };
const TAMANO_DE_RENGLON = 4096;                      // un aviso cabe siempre en un solo renglón
const FIN_DEL_ULTIMO_RENGLON = 2;
const HORA = 3600;
const VIGENCIA_DE_LA_FIRMA = 12 * HORA;              // los servicios de avisos aceptan hasta 24 h
const ESPERA_MAXIMA_MS = 8000;

/* cuánto lo guarda el servicio si el celular está apagado, y qué tanta prisa lleva */
const ENTREGA = {
  resumen: { dura: 12 * HORA, prisa: 'normal' },
  grave: { dura: 48 * HORA, prisa: 'high' },
  prueba: { dura: HORA, prisa: 'high' },
};

const aBytes = (texto) => new TextEncoder().encode(texto);

export const aBase64url = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

export const deBase64url = (texto) => Uint8Array.from(atob(texto.replaceAll('-', '+').replaceAll('_', '/')), (letra) => letra.charCodeAt(0));

function junta(...partes) {
  const todo = new Uint8Array(partes.reduce((largo, parte) => largo + parte.length, 0));
  let donde = 0;
  for (const parte of partes) {
    todo.set(parte, donde);
    donde += parte.length;
  }
  return todo;
}

async function deriva(sal, secreto, para, largo) {
  const base = await crypto.subtle.importKey('raw', secreto, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info: para }, base, largo * 8));
}

/* Devuelve el cuerpo cifrado que solo ese dispositivo puede leer. `azar` ({ par, sal }) solo se da en las pruebas, para repetir
   el ejemplo de la norma; sin él, cada aviso lleva los suyos. */
export async function cifra(mensaje, { p256dh, auth }, azar = {}) {
  const par = azar.par ?? await crypto.subtle.generateKey(CURVA, true, ['deriveBits']);
  const sal = azar.sal ?? crypto.getRandomValues(new Uint8Array(16));
  const suya = deBase64url(p256dh);
  const nuestra = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const delDispositivo = await crypto.subtle.importKey('raw', suya, CURVA, false, []);
  const compartido = await crypto.subtle.deriveBits({ name: 'ECDH', public: delDispositivo }, par.privateKey, 256);
  const secreto = await deriva(deBase64url(auth), compartido, junta(aBytes('WebPush: info\0'), suya, nuestra), 32);
  const clave = await deriva(sal, secreto, aBytes('Content-Encoding: aes128gcm\0'), 16);
  const vez = await deriva(sal, secreto, aBytes('Content-Encoding: nonce\0'), 12);

  const cabeza = new Uint8Array(5);
  new DataView(cabeza.buffer).setUint32(0, TAMANO_DE_RENGLON);
  cabeza[4] = nuestra.length;
  const candado = await crypto.subtle.importKey('raw', clave, 'AES-GCM', false, ['encrypt']);
  const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: vez }, candado, junta(mensaje, [FIN_DEL_ULTIMO_RENGLON]));
  return junta(sal, cabeza, nuestra, new Uint8Array(cifrado));
}

/* La firma que le dice al servicio de avisos que el mensaje viene de Mitopía. `llave`: { publica, privada (JWK) }. */
export async function firma(servicio, llave, sitio, ahora = Date.now()) {
  const parte = (datos) => aBase64url(aBytes(JSON.stringify(datos)));
  const porFirmar = parte({ typ: 'JWT', alg: 'ES256' }) + '.' + parte({ aud: servicio, exp: Math.floor(ahora / 1000) + VIGENCIA_DE_LA_FIRMA, sub: sitio });
  const privada = await crypto.subtle.importKey('jwk', llave.privada, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const rubrica = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privada, aBytes(porFirmar));
  return `vapid t=${porFirmar}.${aBase64url(new Uint8Array(rubrica))}, k=${llave.publica}`;
}

/* El aviso como lo pide «Declarative Web Push»: Safari lo enseña sin despertar a nadie; en los demás lo enseña sw.js. */
export function mensaje(envio, aparato) {
  return {
    web_push: 8030,
    notification: { title: envio.titulo, body: envio.cuerpo, lang: 'es-MX', dir: 'ltr', tag: 'mando-' + envio.tipo, renotify: true, navigate: aparato.centro + '#' + envio.pestana },
  };
}

/* Lo entrega y devuelve lo que contestó el servicio (201 si lo aceptó; 404 o 410 si el dispositivo ya no existe). */
export async function empuja(envio, aparato) {
  const { dura, prisa } = ENTREGA[envio.tipo];
  const respuesta = await fetch(aparato.endpoint, {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    headers: {
      Authorization: await firma(new URL(aparato.endpoint).origin, envio.llave, aparato.centro),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(dura),
      Urgency: prisa,
      Topic: 'mando-' + envio.tipo,                  // si el celular estaba apagado, solo recibe el último de cada tipo
    },
    body: await cifra(aBytes(JSON.stringify(mensaje(envio, aparato))), aparato),
  });
  await respuesta.body?.cancel();
  return respuesta.status;
}
