/* Función «avisa-celular»: entrega en el celular de JROV los avisos del Centro de mando (opción 29).
   La base la despierta con un pase de un solo uso (supabase/v27.1.3-celular.sql). Aquí se canjea por el aviso y los
   dispositivos, se entrega a cada uno y se regresa a decir cómo le fue. No usa la clave «secret» ni la «service_role»: solo
   puede hacer lo que permite ese pase. Se publica con verify_jwt = false porque el pase es su permiso. */
import { empuja } from './empuje.js';

const LLAVES_PUBLICAS = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}');
const LLAVE_PUBLICA = LLAVES_PUBLICAS.default ?? Deno.env.get('SUPABASE_ANON_KEY');
const ES_UN_PASE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const NO_CONTESTO = 0;

async function pregunta(funcion, datos) {
  const respuesta = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/${funcion}`, {
    method: 'POST',
    headers: { apikey: LLAVE_PUBLICA, 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  if (!respuesta.ok) throw new Error(`${funcion}: ${respuesta.status} ${await respuesta.text()}`);
  return respuesta.status === 204 ? null : respuesta.json();
}

async function entrega(envio, aparato) {
  try {
    return { id: aparato.id, estado: await empuja(envio, aparato) };
  } catch (error) {
    console.error('avisa-celular: no se pudo entregar', error);
    return { id: aparato.id, estado: NO_CONTESTO };
  }
}

Deno.serve(async (pedido) => {
  if (pedido.method !== 'POST') return new Response(null, { status: 405 });
  const { pase } = await pedido.json().catch(() => ({}));
  if (!ES_UN_PASE.test(pase)) return new Response(null, { status: 400 });

  const envio = await pregunta('celular_recoge', { p_pase: pase });
  if (!envio) return new Response(null, { status: 404 });
  const resultados = await Promise.all(envio.aparatos.map((aparato) => entrega(envio, aparato)));
  await pregunta('celular_entrega', { p_pase: pase, p_resultados: resultados });
  return Response.json({ entregados: resultados.filter(({ estado }) => estado >= 200 && estado < 300).length, de: resultados.length });
});
