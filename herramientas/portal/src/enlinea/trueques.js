/* Trueques entre jugadores y retos de puntos. */
import { abrenDespues, enPausa, estaAbierto, ponLaPausa } from './en-pausa.js';
import { refrescaLaFamilia } from './familia.js';
import { aplicaLoDelServidor, conectaConLaNube, enPalabras, llamaAlServidor, subeLaPartida } from './nube.js';
import { NOMBRES_DE_JUEGOS } from './torneo.js';
import { avisaYa, avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { acota, miles } from '../nucleo/numeros.js';
import { consulta, DATOS } from '../nucleo/pagina.js';
import { pintaLaPagina } from '../nucleo/registro.js';
import { horasQueQuedan } from '../nucleo/tiempo.js';
import { cosasEnFrase, nombreDeComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

export function cajaAbierta(titulo, icono, clase) {
  return `<div class="caja ${clase || ''}"><h2>${icono ? `<i class="ic ic-${icono}" aria-hidden="true"></i> ` : ''}${titulo}</h2><div class="in">`;
}

/* ---------- Trueques y retos ---------- */
function eligeComidas(cls, ids, max) {
  const html = `<option value="">Nada</option>${ids.map(texto => `<option value="${escapa(texto)}">${escapa(nombreDeComida(texto))}${max ? ` (tienes ${max[texto]})` : ''}</option>`).join('')}`;
  return [0, 1, 2]
    .map(
      cada =>
        `<div class="cosa239"><select class="${cls}" aria-label="Objeto ${cada + 1}">${html}</select><input type="number" min="1" max="5" value="1" aria-label="Cantidad" class="${cls}-n"></div>`,
    )
    .join('');
}

function leeLasComidas(formulario, cls) {
  const elementos = todos(`.${cls}`, formulario);
  const cuantas = todos(`.${cls}-n`, formulario);
  const lista = [];
  const tabla = {};
  elementos.forEach((elemento, indice) => {
    if (elemento.value && !tabla[elemento.value]) {
      tabla[elemento.value] = 1;
      lista.push({
        o: elemento.value,
        n: acota(parseInt(cuantas[indice].value, 10) || 1, 1, 5),
      });
    }
  });
  return lista;
}

function buscaJugador(ctx, nick) {
  return ctx.cl
    .from('perfiles')
    .select('id,nick')
    .ilike('nick', nick.trim())
    .maybeSingle()
    .then(respuesta => {
      if (respuesta.error || !respuesta.data) {
        throw new Error(`No encontramos a nadie llamado «${nick.trim()}».`);
      }
      if (respuesta.data.id === ctx.yo.id) {
        throw new Error('Ese eres tú.');
      }
      return respuesta.data;
    });
}

export function pintaTrueques() {
  const truequesDyn = busca('#trueques-dyn');
  if (!truequesDyn) {
    return;
  }
  MITOPIA_ESTADO.pon(truequesDyn, 'espera', {
    alReintentar: pintaTrueques,
  });
  conectaConLaNube().then(ctx => {
    if (!ctx) {
      if (!estaAbierto('retos') && ponLaPausa(truequesDyn, 'trueques')) return;
      MITOPIA_ESTADO.sinMundo(truequesDyn, {
        para: 'intercambiar con otras personas',
        alReintentar: pintaTrueques,
      });
      return;
    }
    /* primero se recibe lo que haya llegado: trueques cerrados y retos terminados */
    subeLaPartida(ctx)
      .then(() => Promise.all([llamaAlServidor(ctx, 'trueque_cobrar'), llamaAlServidor(ctx, 'retos_cobrar')]))
      .then(respuesta => {
        const cambios = respuesta[0];
        const retos = respuesta[1];
        if (cambios && cambios.lista && cambios.lista.length) {
          aplicaLoDelServidor(ctx, cambios);
          cambios.lista.forEach(uno => {
            avisaYa(
              'regalo',
              uno.estado === 'aceptado' ? '¡Trueque aceptado!' : 'Te regresamos tu oferta',
              cosasEnFrase(uno.cosas),
            );
          });
        }
        if (retos && retos.mp > 0) {
          aplicaLoDelServidor(ctx, retos);
          avisaYa(
            'trofeo',
            'Retos',
            `+${miles(retos.mp)} MP${retos.ganados ? ` · superaste ${retos.ganados}` : ''}${retos.resistieron ? ` · tu marca resistió ${retos.resistieron}` : ''}`,
          );
        }
      })
      .catch(error => {
        avisoDeLaPagina(enPalabras(error), true);
      })
      .then(() =>
        Promise.all([
          llamaAlServidor(ctx, 'mis_trueques'),
          llamaAlServidor(ctx, 'mis_retos'),
          refrescaLaFamilia(ctx, true),
        ]),
      )
      .then(respuesta => {
        const lista = respuesta[0] || [];
        const losRetos = respuesta[1] || [];
        const tabla = respuesta[2] || {};
        const con = consulta.get('nick') || '';
        const inv = partida.inv || {};
        const mias = Object.keys(inv)
          .filter(clave => (inv[clave] | 0) > 0 && DATOS.com[clave])
          .sort((una, otra) => nombreDeComida(una).localeCompare(nombreDeComida(otra)));
        const todas = Object.keys(DATOS.com)
          .filter(clave => !/^plato/.test(clave))
          .sort((una, otra) => nombreDeComida(una).localeCompare(nombreDeComida(otra)));
        const rec = lista.filter(uno => !uno.yo_propuse && uno.estado === 'abierto');
        const env = lista.filter(uno => uno.yo_propuse && uno.estado === 'abierto');
        const hist = lista.filter(uno => uno.estado !== 'abierto').slice(0, 10);
        const est = {
          aceptado: 'aceptado ✔',
          rechazado: 'rechazado',
          cancelado: 'cancelado',
          vencido: 'venció',
        };
        const hayTrueques = estaAbierto('trueques');
        const hayRetos = estaAbierto('retos');
        const comoFunciona = `${cajaAbierta('Cómo funciona', 'ayuda', 'tq-ayuda')}<p>Un <b>trueque</b> es cambiar comida o pedazos con otro jugador: lo que ofreces se guarda en el servidor hasta que la otra persona acepta o pasa el tiempo (48 h). Si no acepta, te lo regresamos. Un <b>reto</b> es invitar a alguien a superar tu marca sin talento en un juego: si lo logra gana 5,000 MP y, si nadie lo supera en 48 h, tú ganas 2,000 MP.</p></div></div>`;
        let html = hayTrueques || hayRetos ? comoFunciona : enPausa('trueques');
        if (hayTrueques || rec.length) {
          html += `${cajaAbierta(`Trueques para ti${rec.length ? ` (${rec.length})` : ''}`, 'regalo') + (rec.length ? `<ul class="lista239">${rec.map(cada => `<li data-id="${cada.id}"><p><b>${escapa(cada.otro)}</b> te ofrece <b>${escapa(cosasEnFrase(cada.da))}</b> a cambio de <b>${escapa(cosasEnFrase(cada.pide))}</b>${cada.nota ? ` · «${escapa(cada.nota)}»` : ''} <small>(${horasQueQuedan(cada.vence)})</small></p><p><button type="button" class="btn chico verde-b tq-si">Aceptar</button> <button type="button" class="btn chico gris tq-no">No, gracias</button></p></li>`).join('')}</ul>` : '<p class="vacio">No tienes trueques esperando respuesta.</p>')}</div></div>`;
        }
        if (!hayTrueques) {
          if (hayRetos) html += abrenDespues('trueques');
        } else if (tabla.activo && tabla.sin_trueques) {
          html += `${cajaAbierta('Proponer un trueque', 'regalo')}<p class="aviso-fam">Los trueques están apagados por la cuenta familiar.</p></div></div>`;
        } else {
          html += `${cajaAbierta('Proponer un trueque', 'regalo') + (mias.length ? `<form class="tq-form"><p><label>¿Con quién? <input class="tq-nick" maxlength="20" required placeholder="Nombre de jugador" value="${escapa(con)}"></label></p><div class="tq-lados"><fieldset><legend>Tú das</legend>${eligeComidas('tq-da', mias, inv)}</fieldset><fieldset><legend>Tú pides</legend>${eligeComidas('tq-pide', todas)}</fieldset></div><p><label>Nota (opcional): <input class="tq-nota" maxlength="80" placeholder="¡Hola! ¿Cambiamos?"></label></p><p><button class="btn verde-b" type="submit">Proponer trueque</button></p><p class="mini">Puedes tener hasta 5 trueques esperando y proponer 10 al día.</p></form>` : '<p class="vacio">No tienes comida en tu mochila para ofrecer. Consigue algo en el <a href="tiendas.html?hoja=mercado">Supermercado</a>.</p>')}</div></div>`;
        }
        if (hayTrueques || env.length || hist.length) {
          html += `${cajaAbierta('Tus trueques enviados', 'flecha') + (env.length ? `<ul class="lista239">${env.map(cada => `<li data-id="${cada.id}"><p>A <b>${escapa(cada.otro)}</b>: das <b>${escapa(cosasEnFrase(cada.da))}</b>, pides <b>${escapa(cosasEnFrase(cada.pide))}</b> <small>(${horasQueQuedan(cada.vence)})</small></p><p><button type="button" class="btn chico gris tq-cancela">Cancelar y recuperar</button></p></li>`).join('')}</ul>` : '<p class="vacio">No tienes trueques esperando.</p>') + (hist.length ? `<details><summary>Últimos trueques</summary><ul class="lista239 hist">${hist.map(cada => `<li>${cada.yo_propuse ? 'A ' : 'De '}<b>${escapa(cada.otro)}</b>: ${escapa(cosasEnFrase(cada.da))} ⇄ ${escapa(cosasEnFrase(cada.pide))} · ${est[cada.estado] || cada.estado}</li>`).join('')}</ul></details>` : '')}</div></div>`;
        }
        const meRetaron = losRetos.filter(cada => !cada.yo_rete && cada.estado === 'abierto');
        const mandados = losRetos.filter(cada => cada.yo_rete && cada.estado === 'abierto');
        const parte = losRetos.filter(cada => cada.estado !== 'abierto').slice(0, 10);
        if (hayRetos || losRetos.length) {
          html += `${
            cajaAbierta('Retos', 'trofeo') +
            (meRetaron.length
              ? `<ul class="lista239">${meRetaron.map(cada => `<li><p><b>${escapa(cada.otro)}</b> te reta a superar <b>${miles(cada.meta)}</b> puntos en <b>${escapa(NOMBRES_DE_JUEGOS[cada.juego] || cada.juego)}</b> <small>(${horasQueQuedan(cada.vence)})</small></p><p><a class="btn chico verde-b" href="juego.html?hoja=${escapa(cada.juego)}">Jugar</a></p></li>`).join('')}</ul>`
              : `<p class="vacio">Nadie te ha retado${hayRetos ? '. ¡Reta tú a alguien!' : ' todavía.'}</p>`) +
            (!hayRetos
              ? ''
              : tabla.activo && tabla.sin_retos
                ? '<p class="aviso-fam">Los retos están apagados por la cuenta familiar.</p>'
                : `<form class="rt-form"><p><label>Retar a <input class="rt-nick" maxlength="20" required placeholder="Nombre de jugador" value="${escapa(con)}"></label> <label>en <select class="rt-juego">${Object.keys(
                    NOMBRES_DE_JUEGOS,
                  )
                    .sort((una, otra) => NOMBRES_DE_JUEGOS[una].localeCompare(NOMBRES_DE_JUEGOS[otra]))
                    .map(clave => `<option value="${clave}">${escapa(NOMBRES_DE_JUEGOS[clave])}</option>`)
                    .join(
                      '',
                    )}</select></label> <button class="btn verde-b" type="submit">Retar</button></p><p class="mini">La meta es tu mejor marca sin talento (de la semana o de siempre) y se supera jugando sin talento. Hasta 5 retos al día.</p></form>`) +
            (mandados.length
              ? `<p><b>Tus retos esperando:</b></p><ul class="lista239">${mandados.map(uno => `<li><b>${escapa(uno.otro)}</b> · ${escapa(NOMBRES_DE_JUEGOS[uno.juego] || uno.juego)} · meta ${miles(uno.meta)} <small>(${horasQueQuedan(uno.vence)})</small></li>`).join('')}</ul>`
              : '') +
            (parte.length
              ? `<details><summary>Resultados</summary><ul class="lista239 hist">${parte.map(cada => `<li>${cada.yo_rete ? 'Retaste a ' : 'Te retó '}<b>${escapa(cada.otro)}</b> en ${escapa(NOMBRES_DE_JUEGOS[cada.juego] || cada.juego)}: ${cada.estado === 'ganado' ? `lo superó con ${miles(cada.logrado)}` : `la marca de ${miles(cada.meta)} resistió`}</li>`).join('')}</ul></details>`
              : '')
          }</div></div>`;
        }
        if (hayTrueques && !hayRetos) html += abrenDespues('retos');
        truequesDyn.innerHTML = html;
        function ocupa(boton, hace) {
          boton.disabled = true;
          return hace().then(
            () => {
              pintaLaPagina('trueques');
            },
            error => {
              boton.disabled = false;
              avisoDeLaPagina(enPalabras(error), true);
            },
          );
        }
        todos('.tq-si,.tq-no', truequesDyn).forEach(elemento => {
          elemento.addEventListener('click', () => {
            const id = +elemento.closest('li').dataset.id;
            const si = elemento.classList.contains('tq-si');
            ocupa(elemento, () =>
              (si ? subeLaPartida(ctx) : Promise.resolve())
                .then(() =>
                  llamaAlServidor(ctx, 'trueque_responder', {
                    p_id: id,
                    p_acepta: si,
                  }),
                )
                .then(respuesta => {
                  if (si) {
                    aplicaLoDelServidor(ctx, respuesta);
                    avisaYa('regalo', '¡Trueque hecho!', 'Ya está en tu mochila');
                  }
                }),
            );
          });
        });
        todos('.tq-cancela', truequesDyn).forEach(elemento => {
          elemento.addEventListener('click', () => {
            const id = +elemento.closest('li').dataset.id;
            ocupa(elemento, () =>
              subeLaPartida(ctx)
                .then(() =>
                  llamaAlServidor(ctx, 'trueque_cancelar', {
                    p_id: id,
                  }),
                )
                .then(respuesta => {
                  aplicaLoDelServidor(ctx, respuesta);
                }),
            );
          });
        });
        const tqForm = busca('.tq-form', truequesDyn);
        const cercano = tqForm && busca('.tq-nota', tqForm).closest('p');
        if (tqForm) {
          ctx.n.respeta('silencio', cercano, [cercano], 'Los trueques sí se pueden proponer, sin nota.');
          ctx.n.respeta('congelado', tqForm, [tqForm], '');
        }
        if (tqForm) {
          tqForm.addEventListener('submit', evento => {
            evento.preventDefault();
            const ofrece = leeLasComidas(tqForm, 'tq-da');
            const pide = leeLasComidas(tqForm, 'tq-pide');
            const button = busca('button[type=submit]', tqForm);
            if (!ofrece.length || !pide.length) {
              avisoDeLaPagina('Elige al menos una cosa que das y una que pides.', true);
              return;
            }
            for (let vueltas = 0; vueltas < ofrece.length; vueltas++) {
              if ((inv[ofrece[vueltas].o] | 0) < ofrece[vueltas].n) {
                avisoDeLaPagina(`No tienes ${ofrece[vueltas].n} × ${nombreDeComida(ofrece[vueltas].o)}.`, true);
                return;
              }
            }
            ocupa(button, () =>
              buscaJugador(ctx, busca('.tq-nick', tqForm).value).then(respuesta =>
                subeLaPartida(ctx)
                  .then(() =>
                    llamaAlServidor(ctx, 'trueque_proponer', {
                      p_para: respuesta.id,
                      p_da: ofrece,
                      p_pide: pide,
                      p_nota: ctx.n.amable(busca('.tq-nota', tqForm).value, 80),
                    }),
                  )
                  .then(delServidor => {
                    aplicaLoDelServidor(ctx, delServidor);
                    avisaYa(
                      'regalo',
                      `Trueque enviado a ${respuesta.nick}`,
                      'Tu oferta queda guardada hasta que responda',
                    );
                  }),
              ),
            );
          });
        }
        const rtForm = busca('.rt-form', truequesDyn);
        if (rtForm) {
          rtForm.addEventListener('submit', evento => {
            evento.preventDefault();
            const button = busca('button', rtForm);
            ocupa(button, () =>
              buscaJugador(ctx, busca('.rt-nick', rtForm).value).then(respuesta =>
                llamaAlServidor(ctx, 'reto_lanzar', {
                  p_para: respuesta.id,
                  p_juego: busca('.rt-juego', rtForm).value,
                }).then(reto => {
                  avisaYa(
                    'trofeo',
                    `Reto enviado a ${respuesta.nick}`,
                    `Tiene 48 h para superar ${miles(reto.meta)} puntos`,
                  );
                }),
              ),
            );
          });
        }
      })
      .catch(error => {
        MITOPIA_ESTADO.fallo(truequesDyn, error, {
          alReintentar: pintaTrueques,
        });
      });
  });
}
