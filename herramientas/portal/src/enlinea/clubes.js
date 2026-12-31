/* Los clubes del barrio: buscarlos, entrar, salir y su página. */
import { tieneCuenta } from '../cuenta/sesion.js';
import { chatDelClub } from './chat.js';
import { enPausa, estaAbierto, ponLaPausa } from './en-pausa.js';
import { aplicaLoDelServidor, conectaConLaNube, enPalabras, llamaAlServidor, subeLaPartida } from './nube.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { barraDeAvance, busca, caja, escapa, signo } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { pintaLaPagina } from '../nucleo/registro.js';
import { haceCuanto } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

let paletaDeClubes = null;

function insigniaDeClub(paleta, club, grande) {
  return `<span class="ins240${grande ? ' g' : ''}" style="--club:${escapa(paleta.colores[club.color - 1] || '#7b5cd6')}">${signo(paleta.insignias[club.insignia - 1] || 'estrella')}</span>`;
}

export function pintaClubes() {
  const clubesDyn = busca('#clubes-dyn');
  if (!clubesDyn) {
    return;
  }
  if (!tieneCuenta()) {
    if (!ponLaPausa(clubesDyn, 'clubes')) MITOPIA_ESTADO.faltaCuenta(clubesDyn, 'ver los clubes');
    return;
  }
  MITOPIA_ESTADO.pon(clubesDyn, 'espera', {
    alReintentar: pintaClubes,
  });
  function msg(titulo, mal) {
    const clubMsg = busca('.club-msg', clubesDyn);
    if (clubMsg) {
      clubMsg.textContent = titulo;
      clubMsg.className = `club-msg ${mal ? 'mal' : 'bien'}`;
    }
  }
  conectaConLaNube().then(ctx => {
    if (!ctx) {
      if (ponLaPausa(clubesDyn, 'clubes')) return;
      MITOPIA_ESTADO.sinMundo(clubesDyn, {
        para: 'entrar a los clubes, que se juegan con otras personas',
        alReintentar: pintaClubes,
      });
      return;
    }
    Promise.all([
      paletaDeClubes ? Promise.resolve(paletaDeClubes) : llamaAlServidor(ctx, 'club_palabras'),
      llamaAlServidor(ctx, 'mi_club'),
      llamaAlServidor(ctx, 'clubes_lista'),
    ])
      .then(respuesta => {
        const paleta = (paletaDeClubes = respuesta[0]);
        const miClub = respuesta[1];
        const lista = respuesta[2] || [];
        let html = '';
        if (miClub.club) {
          const club = miClub.club;
          const lleno = club.avance >= club.meta;
          html += `<div class="caja club240" style="--club:${escapa(paleta.colores[club.color - 1])}"><div class="club-cab">${insigniaDeClub(paleta, club, 1)}<div><h2>${escapa(club.nombre)}</h2><p class="lema">«${escapa(paleta.lemas[club.lema - 1])}»</p></div></div><div class="in"><h3>Misión de la semana</h3><p>Entre todo el club, jueguen <b>${club.meta}</b> partidas con su cuenta (cualquier juego). Llevan <b>${club.avance}</b>.</p>${barraDeAvance(club.avance, club.meta)}<p>${miClub.cobrado ? '<span class="ok240">Ya cobraste el premio de esta semana</span>' : lleno ? '<button class="btn verde-b club-cobra">Cobrar 10,000 MP</button>' : 'Si la logran, cada quien que haya jugado al menos una partida gana <b>10,000 MP</b>.'}</p><h3>Tu barrio (${club.miembros} de 20)</h3><table class="tabla239"><thead><tr><th>Jugador</th><th>Nivel</th><th>Partidas esta semana</th><th>Visto</th></tr></thead><tbody>${miClub.miembros.map(miembro => `<tr${miembro.yo ? ' class="yo"' : ''}><td>${nombreQueSeToca(miembro.nick)}</td><td>${miembro.nivel | 0}</td><td>${miembro.partidas | 0}</td><td>${escapa(haceCuanto(miembro.visto))}</td></tr>`).join('')}</tbody></table><div class="chat241"></div><p class="club-msg" role="status"></p><p class="mini"><button class="btn club-sale">Salir del club</button></p></div></div>`;
        } else if (!estaAbierto('clubes')) {
          html += enPausa('clubes');
        } else {
          function opciones(arr, pref) {
            return arr
              .map((cada, indice) => `<option value="${indice + 1}">${escapa(pref ? pref(cada) : cada)}</option>`)
              .join('');
          }
          html += `${caja('Crea tu club', 'personas', 'club-crea')}<p>Un club es un grupo de hasta 20 jugadores con una misión semanal en equipo. El nombre, el lema y la insignia se eligen de estas listas (así todo es amable para todas las edades).</p><form class="club-form"><label>Nombre: <span class="fila240">Las <select name="n">${opciones(paleta.nombres)}</select> <select name="a">${opciones(paleta.apellidos)}</select></span></label><label>Lema: <select name="l">${opciones(paleta.lemas)}</select></label><label>Insignia: <select name="i">${opciones(
            paleta.insignias,
            clave =>
              ({
                estrella: 'Estrella',
                corazon: 'Corazón',
                hoja: 'Hoja',
                luna: 'Luna',
                sol: 'Sol',
                trofeo: 'Trofeo',
                arbol: 'Árbol',
                nube: 'Nube',
                rayo: 'Rayo',
                huella: 'Huella',
                campana: 'Campana',
                pastel: 'Pastel',
              })[clave] || clave,
          )}</select></label><label>Color: <select name="c">${opciones(['Rosa', 'Naranja', 'Dorado', 'Verde', 'Turquesa', 'Azul', 'Morado', 'Lila'])}</select></label><div class="club-vista"></div><button class="btn verde-b">Crear el club</button></form><p class="club-msg" role="status"></p></div></div>${caja('O únete a un club', 'casa')}${lista.length ? `<ul class="clubes240">${lista.map(uno => `<li style="--club:${escapa(paleta.colores[uno.color - 1])}">${insigniaDeClub(paleta, uno)}<div><b>${escapa(uno.nombre)}</b><br><small>«${escapa(paleta.lemas[uno.lema - 1])}» · ${uno.miembros} de 20 · misión ${uno.avance}/${uno.meta}</small></div>${uno.miembros < 20 ? `<button class="btn club-une" data-id="${uno.id}">Unirme</button>` : '<small class="nota">Lleno</small>'}</li>`).join('')}</ul>` : '<p class="nota">Todavía no hay clubes. ¡Funda uno!</p>'}</div></div>`;
        }
        clubesDyn.innerHTML = html;
        function hazlo(nom, args, salioBien) {
          msg('Un momento…');
          llamaAlServidor(ctx, nom, args)
            .then(respuesta => {
              if (salioBien) {
                salioBien(respuesta);
              }
            })
            .catch(error => {
              msg(enPalabras(error), 1);
            });
        }
        const clubForm = busca('.club-form', clubesDyn);
        if (clubForm) {
          function vista() {
            const elements = clubForm.elements;
            busca('.club-vista', clubForm).innerHTML =
              `<span class="club-prev" style="--club:${escapa(paleta.colores[elements.c.value - 1])}">${insigniaDeClub(
                paleta,
                {
                  color: +elements.c.value,
                  insignia: +elements.i.value,
                },
              )} <b>Las ${escapa(paleta.nombres[elements.n.value - 1])} ${escapa(paleta.apellidos[elements.a.value - 1])}</b> <small>«${escapa(paleta.lemas[elements.l.value - 1])}»</small></span>`;
          }
          clubForm.addEventListener('change', vista);
          vista();
          clubForm.addEventListener('submit', evento => {
            evento.preventDefault();
            const elements = clubForm.elements;
            hazlo(
              'club_crear',
              {
                p_nombre: +elements.n.value,
                p_apellido: +elements.a.value,
                p_lema: +elements.l.value,
                p_insignia: +elements.i.value,
                p_color: +elements.c.value,
              },
              () => {
                avisoDeLaPagina('¡Creaste tu club!');
                pintaLaPagina('clubes');
              },
            );
          });
        }
        [].forEach.call(clubesDyn.querySelectorAll('.club-une'), elemento => {
          elemento.addEventListener('click', () => {
            hazlo(
              'club_unirse',
              {
                p_club: +elemento.dataset.id,
              },
              () => {
                avisoDeLaPagina('¡Te uniste al club!');
                pintaLaPagina('clubes');
              },
            );
          });
        });
        const clubSale = busca('.club-sale', clubesDyn);
        if (clubSale) {
          clubSale.addEventListener('click', () => {
            ventana({
              titulo: '¿Salir del club?',
              texto: 'Puedes volver a unirte después si hay lugar.',
              botones: [
                {
                  txt: 'Sí, salir',
                  cls: 'rosa',
                  fn: function () {
                    hazlo('club_salir', {}, () => {
                      avisoDeLaPagina('Saliste del club.');
                      pintaLaPagina('clubes');
                    });
                  },
                },
                {
                  txt: 'Me quedo',
                  cls: 'verde-b',
                },
              ],
            });
          });
        }
        const chat = busca('.chat241', clubesDyn);
        if (chat) {
          chatDelClub(chat, ctx);
        }
        const clubCobra = busca('.club-cobra', clubesDyn);
        if (clubCobra) {
          clubCobra.addEventListener('click', () => {
            clubCobra.disabled = true;
            msg('Cobrando…');
            subeLaPartida(ctx)
              .then(() => llamaAlServidor(ctx, 'club_reclamar'))
              .then(respuesta => {
                if (respuesta.mp > 0) {
                  aplicaLoDelServidor(ctx, respuesta);
                  avisoDeLaPagina(`¡Ganaste ${miles(respuesta.mp)} MP con tu club!`);
                } else {
                  msg('Todavía no hay premio para cobrar.');
                }
                pintaLaPagina('clubes');
              })
              .catch(error => {
                clubCobra.disabled = false;
                msg(enPalabras(error), 1);
              });
          });
        }
      })
      .catch(error => {
        MITOPIA_ESTADO.fallo(clubesDyn, error, {
          alReintentar: pintaClubes,
        });
      });
  });
}
