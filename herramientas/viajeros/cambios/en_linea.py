"""El Mundo en línea: la tarjeta de viajero viaja con el perfil, su avatar sale en él y los nombres de la Plaza la abren."""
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
)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('en-linea.js', lambda guion: parches.aplica_cambios(guion, EN_EL_PERFIL))
    sitio.cambia('jugadores.js', lambda guion: parches.aplica_cambios(guion, EN_LOS_JUGADORES))
    sitio.cambia('plaza.js', lambda guion: parches.aplica_cambios(guion, EN_LA_PLAZA))
    print('en_linea: en-linea.js, jugadores.js y plaza.js')
