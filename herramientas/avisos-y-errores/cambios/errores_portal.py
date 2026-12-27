"""Cargas y errores con salida (P15), en portal.js: páginas que no terminan de dibujarse, juegos y Mundo en línea.

Lo que antes se quedaba en «Cargando…», en blanco o con un renglón rojo usa las tarjetas de window.MITOPIA_ESTADO
(``recursos/errores.pref.js``) y el marco de los juegos de ``recursos/errores.portal.js``.
"""
import re

from comun import parches
from comun.parches import Cambio

from cambios import ANCLA_EN_EL_PORTAL, recurso

ERROR_DE_ANTES = 'function(e){return e&&e.message||"No se pudo conectar."}'
EN_PALABRAS = 'function(e){return MITOPIA_ESTADO.dicho(e)}'
PIDE_ENTRAR = '{el.innerHTML=\'<p class="centro"><a href="entrar.html">Entra</a> para ver \'+t+".</p>"}'
FALTA_LA_CUENTA = '{MITOPIA_ESTADO.faltaCuenta(el,"ver "+t)}'
# «<p><a href="entrar.html">Entra</a> para cuidar tu jardín.</p>» y otras diez, en las páginas que piden cuenta.
PAGINA_QUE_PIDE_CUENTA = re.compile(
    r"""(\w)\.innerHTML='<p(?: class="centro")?><a href="entrar\.html">Entra</a> para ([^<'"]+)\.</p>';return\}""")
CUANTAS_PIDEN_CUENTA = 11

ABRE_EL_MARCO = ('s=z.createElement("iframe"),u=performance.now();s.src=Jg(e),s.title="Minijuego",'
                 's.setAttribute("allow","autoplay; fullscreen"),s.setAttribute("allowfullscreen",""),addEventListener(')

CAMBIOS_EN_EL_PORTAL: tuple[Cambio, ...] = (
    # toda la página
    ('una página que no terminó de dibujarse lo dice con salida',
     'catch(m){console.error(m),window.MITOPIA_AL_ABRIR&&MITOPIA_AL_ABRIR.fallas.push({error:m}),se("Esta página tuvo un problema al mostrarse. Recárgala.",!0)}',
     'catch(m){$laPaginaFallo(m)}'),
    ('y también si lo que falló fue el arranque',
     'ee=function(){try{ee5()}catch(e){console.error(e)}try{', 'ee=function(){try{ee5()}catch(e){$laPaginaFallo(e)}try{'),
    ('los tesoros que no llegan: solo se dice donde la página entera es de ellos',
     'return pideModulos(modulos).catch(function (error) { console.error(error); });',
     'return pideModulos(modulos).catch(function (error) {\n'
     '          if (modulos === DE_LA_PAGINA[_] && !M[_]) $laPaginaFallo(error); else console.error(error);\n'
     '        });'),
    ('el Álbum de secretos que no llega',
     '        return listos[0].empieza(puerta(), clave);\n      }).catch(function (error) { console.error(error); });',
     '        return listos[0].empieza(puerta(), clave);\n'
     '      }).catch(function (error) { if (_ === "secretos") $laPaginaFallo(error); else console.error(error); });'),
    ('el dibujo para colorear que no llega',
     'fetch("img/colorear/"+g+".svg").then(function(y){return y.text()})',
     'fetch("img/colorear/"+g+".svg").then(function(y){if(!y.ok)throw new Error("Ese dibujo no llegó. Vuelve a intentarlo.");return y.text()})'),
    ('y su salida',
     '.catch(function(){m.textContent="No se pudo cargar el dibujo."})',
     '.catch(function(y){MITOPIA_ESTADO.fallo(m,y,{chica:!0,alReintentar:f})})'),
    # los juegos
    ('el marco de un juego, en su página',
     'o.addEventListener("click",function(){var i=Y();if(!i){se("Necesitas una criatura para jugar. Adopta una en el Refugio.",!0);return}'
     'a.innerHTML=\'<div class="cargando">Cargando…</div>\';var ' + ABRE_EL_MARCO,
     'o.addEventListener("click",function abre(){var i=Y();if(!i){se("Necesitas una criatura para jugar. Adopta una en el Refugio.",!0);return}'
     'var s=$marcoDelJuego.abre(a,Jg(e),"Minijuego",abre),u=performance.now();addEventListener('),
    ('el juego ya cargó, en su página',
     'if(l.tipo==="listo"){var v=p(".cargando",a);v&&v.remove(),s.style.visibility="visible",s.dataset.carga=',
     'if(l.tipo==="listo"){$marcoDelJuego.ensena(s),s.dataset.carga='),
    ('el marco ya entra a la página al abrirse',
     'qe(),Wa(),ke()}}}),s.style.visibility="hidden",a.appendChild(s)})}},M.diarias=', 'qe(),Wa(),ke()}}})})}},M.diarias='),
    ('el marco de un juego, de visita',
     '    ventana = z.createElement("iframe");\n'
     '    marco.innerHTML = \'<div class="cargando">Cargando…</div>\';\n'
     '    ventana.src = Jg(juego);\n'
     '    ventana.title = "Minijuego";\n'
     '    ventana.setAttribute("allow", "autoplay; fullscreen");\n'
     '    ventana.setAttribute("allowfullscreen", "");\n'
     '    ventana.style.visibility = "hidden";\n'
     '    marco.appendChild(ventana);\n',
     '    ventana = $marcoDelJuego.abre(marco, Jg(juego), "Minijuego", function () { abre(marco, juego); });\n'),
    ('el juego ya cargó, de visita',
     '      var cargando = p(".cargando", marco);\n'
     '      if (cargando) cargando.remove();\n'
     '      ventana.style.visibility = "visible";\n',
     '      $marcoDelJuego.ensena(ventana);\n'),
    ('el marco de un juego, en la Aventura',
     'var marco = p("#av-marco", caja), lugar = p("#applet", caja), ventana = z.createElement("iframe");\n'
     '    lugar.innerHTML = \'<div class="cargando">Cargando…</div>\';\n'
     '    ventana.src = Jg(nivel.juego);\n'
     '    ventana.title = "Nivel " + nivel.numero + ": " + nivel.titulo;\n'
     '    ventana.setAttribute("allow", "autoplay; fullscreen");\n'
     '    ventana.setAttribute("allowfullscreen", "");\n'
     '    ventana.style.visibility = "hidden";\n'
     '    lugar.appendChild(ventana);\n',
     'var marco = p("#av-marco", caja);\n'
     '    var ventana = $marcoDelJuego.abre(p("#applet", caja), Jg(nivel.juego), "Nivel " + nivel.numero + ": " + nivel.titulo, abre);\n'),
    ('el juego ya cargó, en la Aventura',
     'var nivel = enJuego.nivel, ventana = enJuego.ventana, cargando = p(".cargando", caja);',
     'var nivel = enJuego.nivel, ventana = enJuego.ventana;'),
    ('y se enseña',
     '    if (cargando) cargando.remove();\n    ventana.style.visibility = "visible";\n    if (x) Jm(',
     '    $marcoDelJuego.ensena(ventana);\n    if (x) Jm('),
    # el Mundo en línea
    ('torneo: la espera y por qué no hay conexión',
     'e.innerHTML=\'<p class="centro">Cargando el torneo…</p>\';\n  nube().then(function(ctx){if(!ctx){sinNube(e);return}',
     'MITOPIA_ESTADO.pon(e,"espera",{alReintentar:M.torneo});\n  nube().then(function(ctx){if(!ctx){MITOPIA_ESTADO.sinMundo(e,{para:"competir en el torneo",alReintentar:M.torneo});return}'),
    ('torneo: la tabla que no llega',
     'function(er){out.innerHTML=\'<p class="mal">\'+b(err(er))+"</p>"})};',
     'function(er){MITOPIA_ESTADO.fallo(out,er,{chica:!0,alReintentar:pinta})})};'),
    ('torneo: la falla',
     '}).catch(function(er){e.innerHTML=\'<p class="mal centro">\'+b(err(er))+"</p>"})})};',
     '}).catch(function(er){MITOPIA_ESTADO.fallo(e,er,{alReintentar:M.torneo})})})};'),
    ('trueques: la espera y por qué no hay conexión',
     'M.trueques=function(){var e=p("#trueques-dyn");if(!e)return;e.innerHTML=\'<p class="centro">Cargando…</p>\';\n  nube().then(function(ctx){if(!ctx){sinNube(e);return}',
     'M.trueques=function(){var e=p("#trueques-dyn");if(!e)return;MITOPIA_ESTADO.pon(e,"espera",{alReintentar:M.trueques});\n  nube().then(function(ctx){if(!ctx){MITOPIA_ESTADO.sinMundo(e,{para:"intercambiar con otras personas",alReintentar:M.trueques});return}'),
    ('trueques: la falla (se quedaba en «Cargando…»)',
     '\n    })})};\n/* ---------- Cuenta familiar ---------- */',
     '\n    }).catch(function(er){MITOPIA_ESTADO.fallo(e,er,{alReintentar:M.trueques})})})};\n/* ---------- Cuenta familiar ---------- */'),
    ('familia: la espera, y pregunta de verdad al servidor (si no contestaba, la cuenta familiar salía apagada)',
     'e.innerHTML=\'<p class="centro">Cargando…</p>\';\n  nube().then(function(ctx){if(!ctx){sinNube(e);return}famRefresca(ctx,!0).then(function(F){\n',
     'MITOPIA_ESTADO.pon(e,"espera",{alReintentar:M.familia});\n  nube().then(function(ctx){if(!ctx){MITOPIA_ESTADO.sinMundo(e,{para:"ver tu cuenta familiar",alReintentar:M.familia});return}rpc(ctx,"familiar_estado").then(function(F){F.t=Date.now();famPon(F);\n'),
    ('familia: la falla',
     'M.familia()}).catch(function(er){msg.textContent=err(er)})});\n  })})};',
     'M.familia()}).catch(function(er){msg.textContent=err(er)})});\n  }).catch(function(er){MITOPIA_ESTADO.fallo(e,er,{alReintentar:M.familia})})})};'),
    ('clubes: la espera',
     'return entra(el,"los clubes");el.innerHTML=\'<p class="centro">Cargando los clubes…</p>\';',
     'return entra(el,"los clubes");MITOPIA_ESTADO.pon(el,"espera",{alReintentar:M.clubes});'),
    ('clubes: por qué no hay conexión',
     'if(!ctx){el.innerHTML=caja("Necesitas el Mundo en línea","personas")+\'<p>Los clubes se juegan con otras personas, así que hace falta tu cuenta del Mundo en línea. '
     '<a href="entrar.html">Entra</a> con tu nombre y contraseña y vuelve aquí.</p></div></div>\';return}',
     'if(!ctx){MITOPIA_ESTADO.sinMundo(el,{para:"entrar a los clubes, que se juegan con otras personas",alReintentar:M.clubes});return}'),
    ('clubes: la falla',
     '}).catch(function(e){el.innerHTML=caja("No se pudo cargar","personas")+"<p>"+b(err(e))+\'</p><p><a class="btn" href="clubes.html">Intentar otra vez</a></p></div></div>\'})',
     '}).catch(function(e){MITOPIA_ESTADO.fallo(el,e,{alReintentar:M.clubes})})'),
    ('chat del club: los primeros mensajes que no llegan',
     'pinta(d.mensajes||[]);t=setTimeout(trae,6e3)\n    }).catch(function(){t=setTimeout(trae,15e3)})};',
     'pinta(d.mensajes||[]);t=setTimeout(trae,6e3)\n    }).catch(function(e){var v=p(".chat-vacio",L);v&&!ultimo&&MITOPIA_ESTADO.fallo(v,e,{chica:!0,alReintentar:function(){clearTimeout(t);trae()}});t=setTimeout(trae,15e3)})};'),
    ('la rueda que no pudo girar por la conexión se puede volver a girar',
     'var errorRueda=function(m,rk){pintaDyn(rk);Te({titulo:"La rueda no pudo girar",icono:\'<span class="nada245" aria-hidden="true">\'+N("nube")+"</span>",texto:m,botones:[{txt:"Entendido",cls:""}]})};',
     'var errorRueda=function(m,rk,otraVez){pintaDyn(rk);Te({titulo:"La rueda no pudo girar",icono:\'<span class="nada245" aria-hidden="true">\'+N("nube")+"</span>",texto:m,'
     'botones:(otraVez?[{txt:"Reintentar",cls:"verde-b",fn:function(){giraAqui(rk)}}]:[]).concat([{txt:"Entendido",cls:""}])})};'),
    ('salvo que ya no queden vueltas',
     'errorRueda(m,rk);fin()})};', 'fin();errorRueda(m,rk,!/3 vueltas/.test(m))})};'),
    ('escalada: lo que se pierde sin la tabla del día',
     '  var SIN_CONEXION = \'<p class="nota">No se pudo traer la tabla de hoy. Revisa tu conexión con el Mundo en línea; puedes subir igual, pero esa escalada no entrará a la tabla.</p>\';\n',
     '  var SIN_LA_TABLA = { titulo: "No llegó la tabla de hoy", texto: "Puedes subir igual, pero sin conexión esa escalada no entrará a la tabla.", chica: true };\n'),
    ('escalada: la tabla que no llega',
     '    }, function () {\n      caja.innerHTML = antes + SIN_CONEXION;\n    });',
     '    }, function (error) {\n      MITOPIA_ESTADO.fallo(caja, error, Object.assign({ alReintentar: function () { trae(caja, conexion, antes); } }, SIN_LA_TABLA));\n'
     '      caja.insertAdjacentHTML("afterbegin", antes);\n    });'),
    ('escalada: por qué no hay conexión',
     '        if (!conexion) { caja.innerHTML = SIN_CONEXION; return; }\n',
     '        if (!conexion) { MITOPIA_ESTADO.sinMundo(caja, Object.assign({ alReintentar: function () { $escalada().pagina(juego); } }, SIN_LA_TABLA)); return; }\n'),
)

# La caja de texto que antes hacía de «no hay Mundo en línea»: (dónde empieza, dónde acaba).
SIN_NUBE = ('var sinNube=function(e){', '</div></div>"};\n')
# El dibujo y el texto que 404.html y sin-conexion.html pintaban con el portal: ahora van en la página.
PINTORES_DE_PAGINAS_PERDIDAS = ('function n(d,l){var v=p("#"+d);', 'addEventListener("click",function(){location.reload()})};')


def _las_que_piden_cuenta(portal: str) -> str:
    portal, cuantas = PAGINA_QUE_PIDE_CUENTA.subn(r'MITOPIA_ESTADO.faltaCuenta(\1,"\2");return}', portal)
    if cuantas not in (0, CUANTAS_PIDEN_CUENTA):
        raise parches.ParcheNoAplica('hay %d páginas que piden cuenta y se esperaban %d' % (cuantas, CUANTAS_PIDEN_CUENTA))
    return portal


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'errores', recurso('errores.portal.js'))
    portal = parches.quita_entre(portal, *SIN_NUBE)
    portal = parches.quita_entre(portal, *PINTORES_DE_PAGINAS_PERDIDAS)
    portal = parches.reemplaza(portal, ERROR_DE_ANTES, EN_PALABRAS, veces=3)
    portal = parches.reemplaza(portal, PIDE_ENTRAR, FALTA_LA_CUENTA, veces=3)
    portal = _las_que_piden_cuenta(portal)
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)
