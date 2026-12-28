"""El Mundo en línea: la tarjeta de viajero viaja con el perfil, su avatar sale en él, los nombres de la Plaza la abren y las
calcomanías se ven y se mandan en la Plaza, los muros y las notas de los regalos."""
from comun import parches
from comun.sitio import Sitio

from cambios import sin_opciones

configura = sin_opciones

EN_EL_PERFIL: tuple[parches.Cambio, ...] = (
    ('el perfil lleva la tarjeta de viajero',
     'criaturas: L.criaturas, pagina: pagina().p };\n',
     'criaturas: L.criaturas, pagina: pagina().p };\n'
     '    if (M().tarjeta) perfil.tarjeta = M().tarjeta(L.datos);\n'),
)
EN_LOS_JUGADORES: tuple[parches.Cambio, ...] = (
    ('el perfil pide también la tarjeta',
     'select("id,nick,nivel,criatura,criaturas,lema,visto,creado")',
     'select("id,nick,nivel,criatura,criaturas,lema,visto,creado,tarjeta")'),
    ('su avatar con marco junto al nombre',
     '      dd.appendChild(el("h3", null, p.nick)); dd.appendChild(el("p", null, "Nivel "',
     '      var nom = el("h3", null, p.nick), tj = p.tarjeta || {}; nom.insertAdjacentHTML("afterbegin", window.MITOPIA_CLASICA.medallon(tj.avatar, 56, tj.marco));\n'
     '      dd.appendChild(nom); dd.appendChild(el("p", null, "Nivel "'),
    ('las calcomanías del muro se ven',
     'tx.appendChild(el("p", null, N.amable(x.texto, 160))); li.appendChild(tx);',
     'var dice = el("p"); dice.innerHTML = window.MITOPIA_CLASICA.calcomanias.enTexto(N.amable(x.texto, 160)); tx.appendChild(dice); li.appendChild(tx);'),
    ('y se ponen',
     '      N.respeta("silencio", f, [f], "Por ahora nadie puede escribir, pero puedes seguir jugando.");\n',
     '      N.respeta("silencio", f, [f], "Por ahora nadie puede escribir, pero puedes seguir jugando.");\n'
     '      window.MITOPIA_CLASICA.calcomanias.pon(f, i);\n'),
    ('las de la nota de un regalo se ven',
     'li.appendChild(el("span", null, g.cantidad + " × " + nombreObjeto(g.objeto) + " de " + ((g.perfiles || {}).nick || "alguien") + (g.nota ? ": «" + N.amable(g.nota, 80) + "»" : "")));',
     'var de = el("span", null, g.cantidad + " × " + nombreObjeto(g.objeto) + " de " + ((g.perfiles || {}).nick || "alguien")); if (g.nota) de.insertAdjacentHTML("beforeend", ": «" + window.MITOPIA_CLASICA.calcomanias.enTexto(N.amable(g.nota, 80)) + "»"); li.appendChild(de);'),
    ('y se ponen en la nota',
     '    N.respeta("congelado", f, [f], "");\n',
     '    N.respeta("congelado", f, [f], "");\n'
     '    window.MITOPIA_CLASICA.calcomanias.pon(f, nt, { soloEscribe: true });\n'),
)
EN_LA_PLAZA: tuple[parches.Cambio, ...] = (
    ('un renglón de la charla sabe de quién es',
     '  function linea(cls, quien, txt) {\n',
     '  function linea(cls, quien, txt, id) {\n'),
    ('el nombre abre la tarjeta de viajero',
     '    if (quien) { p.appendChild(el("b", null, quien)); p.appendChild(document.createTextNode(" ")); }\n',
     '    if (quien) { p.appendChild(id ? nombreConTarjeta(quien, id) : el("b", null, quien)); p.appendChild(document.createTextNode(" ")); }\n'),
    ('el enlace de un nombre es el mismo en la charla y en la gente de la sala',
     '  function burbuja(per, txt) {\n',
     '  /* el portal enseña la tarjeta de viajero al tocarlo */\n'
     '  function nombreConTarjeta(n, id) { var a = el("a", "plz-nom", n); a.href = "jugadores.html?j=" + id; a.title = "Ver quién es " + n; return a; }\n'
     '  function burbuja(per, txt) {\n'),
    ('la gente de la sala',
     '    if (d.id && !soyYo) { var pa = el("a", "plz-nom", d.n); pa.href = "jugadores.html?j=" + d.id; pa.title = "Ver el perfil de " + d.n; t.appendChild(pa); } else t.appendChild(el("b", null, d.n));\n',
     '    t.appendChild(d.id && !soyYo ? nombreConTarjeta(d.n, d.id) : el("b", null, d.n));\n'),
    ('lo que dice alguien',
     'linea(m.viejo ? "antes" : "", p.n, x);',
     'linea(m.viejo ? "antes" : "", p.n, x, p.id);'),
    ('las calcomanías se ven en la charla',
     '    p.appendChild(el("span", null, txt));\n',
     '    var dice = el("span"); dice.innerHTML = window.MITOPIA_CLASICA.calcomanias.enTexto(txt); p.appendChild(dice);\n'),
    ('y en el globo de quien habla',
     '    per.burbuja.textContent = txt; per.burbuja.hidden = false;',
     '    per.burbuja.innerHTML = window.MITOPIA_CLASICA.calcomanias.enTexto(txt); per.burbuja.hidden = false;'),
    ('y se ponen',
     'form.appendChild(inp); form.appendChild(btn); cin.appendChild(form);\n',
     'form.appendChild(inp); form.appendChild(btn); cin.appendChild(form); window.MITOPIA_CLASICA.calcomanias.pon(form, inp);\n'),
)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('en-linea.js', lambda guion: parches.aplica_cambios(guion, EN_EL_PERFIL))
    sitio.cambia('jugadores.js', lambda guion: parches.aplica_cambios(guion, EN_LOS_JUGADORES))
    sitio.cambia('plaza.js', lambda guion: parches.aplica_cambios(guion, EN_LA_PLAZA))
    print('en_linea: en-linea.js, jugadores.js y plaza.js')
