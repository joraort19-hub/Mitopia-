/* La cinta que, una sola vez, le cuenta a quien ya tenía cuenta que Mitopía estrenó sus Términos y su Aviso de
   privacidad. Sale en la portada, debajo de lo de hoy. */
import { busca } from '../nucleo/dom.js';
import { PAGINA } from '../nucleo/pagina.js';
import { CUENTA } from './cuentas.js';

const CINTA = `<aside class="textos-nuevos" aria-label="Términos y privacidad"><img src="img/tenderos22/centro-retrato.webp" width="56" height="56" alt="Don Sabio"><div><p><b>Mitopía estrena sus Términos y su Aviso de privacidad.</b> Dicen qué guardamos, quién lo ve y cómo cuidamos a quien juega. Si tienes menos de 18 años, léelos con tu mamá, tu papá o quien te cuida.</p><p class="fila"><a class="btn chico azul" href="terminos.html">Leer los Términos</a><a class="btn chico azul" href="privacidad.html">Leer el Aviso</a><button type="button" class="btn chico verde-b">Entendido</button></p></div></aside>`;

export function avisaDeLosTextosNuevos() {
  const hoy = PAGINA === 'portada' && busca('#hoy');
  if (!hoy || CUENTA.alDia()) return;
  (busca('#destacados-hoy') || hoy).insertAdjacentHTML('afterend', CINTA);
  busca('.textos-nuevos button').addEventListener('click', evento => {
    CUENTA.acepta();
    evento.currentTarget.closest('.textos-nuevos').remove();
  });
}
