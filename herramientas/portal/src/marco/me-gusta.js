/* Los «me gusta» de las noticias. */
import { cuentaId } from '../cuenta/sesion.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { marcaElPase } from '../nucleo/direccion.js';
import { busca, todos } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { enEstaPagina } from '../nucleo/pagina.js';
import { partida } from '../partida/partida.js';

export function daMeGusta(datos) {
  const noticia = String(datos.get('post') || '').slice(0, 20);
  if (!noticia) return ['Ese mensaje no existe.', 1];
  const { megusta } = partida.clasico;
  if (megusta[noticia]) delete megusta[noticia];
  else megusta[noticia] = 1;
  return [megusta[noticia] ? '¡Te gustó esta noticia!' : 'Quitaste tu «me gusta».', 0, null, { h: noticia }];
}

export function meGustas() {
  todos('.meg[data-post]').forEach(boton => {
    const { post } = boton.dataset;
    const leGusta = cuentaId && partida.clasico.megusta[post];
    busca('span', boton).textContent = 2 + Math.floor(azarDe(`mg${post}`)() * 8) + (leGusta ? 1 : 0);
    boton.classList.toggle('si', !!leGusta);
    boton.addEventListener('click', () => {
      if (!cuentaId) {
        avisoDeLaPagina('Entra con tu cuenta para dar «me gusta».', true);
        return;
      }
      marcaElPase(location.pathname, 'megusta');
      location.href = enEstaPagina(`accion=megusta&post=${encodeURIComponent(post)}`);
    });
  });
}
