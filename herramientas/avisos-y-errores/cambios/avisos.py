"""Un solo lugar para avisos, conexión y el globo del Mitpet (mejora P14).

Seis cosas flotaban sin saber unas de otras y se tapaban: las tarjetitas de premio, el resultado de lo que acabas de
hacer, la respuesta a un reporte, la versión nueva, la pastilla de conexión y tu Mitpet. Ahora viven en una columna:

1. El portal: el bloque «avisos» (``portal/src/nucleo/avisos.js``) arma el rincón, y las funciones que antes ponían cada
   cosa por su lado lo usan. Una ventana encima de otra se cierra de una en una con Escape.
2. en-linea.js: la pastilla de conexión, la respuesta a un reporte y el premio de JROV pasan por el rincón.
3. mando-nube.js y tesoros/: ya no desplazan la página para que se vea el aviso, porque siempre se ve.
4. Hojas de estilo: entra ``recursos/avisos.css`` y salen las reglas viejas, renglón por renglón
   (``recursos/reglas-que-salen.*.css``).

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'avisos'

ANCLA_EN_LINEA = '  /* ---------- aviso flotante ---------- */\n'
CAMBIOS_EN_LINEA: tuple[parches.Cambio, ...] = (
    ('la pastilla de conexión vive en la base del rincón',
     '    if (/^(jugadores)$/.test((document.body.dataset || {}).pagina || "")) return;\n    if (!caja) {',
     '    if (/^(jugadores)$/.test((document.body.dataset || {}).pagina || "")) return;\n'
     '    if (!window.MITOPIA_AVISOS) return;      /* sin el portal no hay dónde ponerla */\n    if (!caja) {'),
    ('la pastilla ya no elige su esquina',
     '      document.body.appendChild(caja);\n      document.addEventListener("keydown"',
     '      window.MITOPIA_AVISOS.base().appendChild(caja);\n      document.addEventListener("keydown"'),
    ('al repintar la pastilla se guarda si tenía el foco',
     '    caja.innerHTML = "";\n    var b = el("button", "nube-pildora");',
     '    var teniaElFoco = !!document.activeElement && document.activeElement.classList.contains("nube-pildora");\n'
     '    caja.innerHTML = "";\n    var b = el("button", "nube-pildora");'),
    ('al repintar la pastilla se le devuelve el foco',
     '    caja.appendChild(b);\n    if (!abierto) return;\n    var pan',
     '    caja.appendChild(b);\n    if (teniaElFoco) b.focus({ preventScroll: true });\n    if (!abierto) return;\n    var pan'),
    ('la respuesta a un reporte es una tarjeta del rincón',
     'c = el("aside", "nube-respuesta"); c.setAttribute("role", "status");',
     'c = el("aside", "nube-respuesta ra-tarjeta"); c.setAttribute("role", "status");'),
    ('«Entendido» quita la tarjeta del rincón',
     'leiMisRespuestas(); c.remove(); });\n    document.body.appendChild(c);',
     'leiMisRespuestas(); window.MITOPIA_AVISOS.quita(c); });\n    window.MITOPIA_AVISOS.mensaje(c);'),
    ('el premio de JROV sale una sola vez aunque esté esperando turno',
     '  function revisaPremios() {\n    if (document.querySelector(".premio-jrov")) return;',
     '  var premioEnFila = false;      /* ya hay uno armado, esperando a que se cierre otra ventana */\n'
     '  function revisaPremios() {\n    if (premioEnFila || document.querySelector(".premio-jrov")) return;'),
    ('el premio de JROV espera a que no haya otra ventana abierta',
     '      document.body.appendChild(d); b.focus();\n    });\n  }',
     '      premioEnFila = true;\n'
     '      window.MITOPIA_AVISOS.cuandoSeDesocupe(function () { premioEnFila = false; document.body.appendChild(d); b.focus(); });\n    });\n  }'),
)

# El aviso de «te espera un regalo», que antes solo se veía en la pastilla, sale una vez por visita.
CAMBIOS_EN_LINEA += (
    ('el portal puede preguntar cuántos regalos esperan',
     'cliente: function () { return cliente; }, gente: function () { return gente; },',
     'cliente: function () { return cliente; }, gente: function () { return gente; }, pendientes: function () { return pendientes; },'),
    ('un regalo que espera se avisa una vez por visita',
     'pendientes = (r && r.count) || 0; emite("regalos", pendientes); pinta(); });',
     'pendientes = (r && r.count) || 0; emite("regalos", pendientes); pinta(); avisaDeLosRegalos(); });'),
)

CAMBIOS_EN_EL_MANDO: tuple[parches.Cambio, ...] = (
    ('el aviso del Centro de mando ya no mueve la página ni lleva su propio reloj',
     'a.classList.toggle("mal", !!mal); a.scrollIntoView({ block: "nearest" }); clearTimeout(aviso.t); '
     'aviso.t = setTimeout(function () { a.hidden = true; }, 6000); }',
     'a.classList.toggle("mal", !!mal); }'),
)

CAMBIOS_EN_LA_MALETA: tuple[parches.Cambio, ...] = (
    ('el aviso de la maleta ya no mueve la página',
     "      portal.avisa(dicho);\n      portal.uno('#aviso').scrollIntoView({ block: 'nearest' });\n",
     '      portal.avisa(dicho);\n'),
)

CAMBIOS_EN_RESONANCIAS: tuple[parches.Cambio, ...] = (
    ('la llamada de las resonancias va en la página, no en el rincón',
     "const aviso = portal.uno('#aviso');", 'const aviso = window.MITOPIA_AVISOS.lugarDelAviso();'),
)

CAMBIOS_EN_LA_HOJA: tuple[parches.Cambio, ...] = (
    ('la versión nueva ya no se esconde aparte al imprimir',
     '@media print{#abajo,#globito,#nueva-version,.migas', '@media print{#abajo,#globito,.migas'),
    ('las tarjetas de premio ya no llevan aparte su versión sin movimiento',
     '.quieto .aviso236,.quieto .sabio236{animation:none}', '.quieto .sabio236{animation:none}'),
    ('las tarjetas de premio ya no llevan aparte su versión sin movimiento (la del sistema)',
     '@media (prefers-reduced-motion:reduce){.aviso236,.sabio236{animation:none}}',
     '@media (prefers-reduced-motion:reduce){.sabio236{animation:none}}'),
    ('de noche: fondo de las tarjetas', '.noche .aviso236,.noche .sabio236{', '.noche .sabio236{'),
    ('de noche: letra chica de las tarjetas', '.noche .aviso236 small,.noche .sabio236 .s236-cab{', '.noche .sabio236 .s236-cab{'),
    ('de noche: título de las tarjetas', '.noche .aviso236 b,.noche .sabio236 h3{', '.noche .sabio236 h3{'),
)

# Lo que salió al mirar las 40 revisiones y no es de los avisos.
CAMBIOS_EN_LOS_TEMAS: tuple[parches.Cambio, ...] = (
    ('el botón «Tema» de la columna se lee sobre los paneles oscuros',
     'html[data-piel=nevada] #lateral .pl-botones,html[data-piel=nochebuena] #lateral .pl-botones{color:#fff}',
     'html[data-piel=nevada] #lateral .pl-botones,html[data-piel=nochebuena] #lateral .pl-botones,'
     'html[data-piel=nevada] #lateral .elige-piel,html[data-piel=nochebuena] #lateral .elige-piel{color:#fff}'),
)

# Lo que no puede quedar en ninguna hoja: si aparece, otra versión cambió una regla que este paso debía retirar.
YA_NO_EXISTEN = ('#comp.anda', '#comp .glo', '#comp.fija', 'flota245', 'flota247', 'vivo247', '.nube-aviso{position:fixed', '.nube-respuesta{position:fixed')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def retira_reglas(hoja: str, reglas: str) -> str:
    """Quita de la hoja de estilo cada renglón de ``reglas``. Los que ya no están se saltan."""
    for renglon in reglas.splitlines():
        hoja = parches.quita(hoja, renglon + '\n')
    return hoja


def revisa_que_no_queden(hoja: str) -> str:
    for viejo in YA_NO_EXISTEN:
        if viejo in hoja:
            raise parches.ParcheNoAplica('todavía hay «%s» en la hoja de estilo' % viejo)
    return hoja


def cambia_en_linea(codigo: str) -> str:
    codigo = parches.pon_bloque_antes(codigo, ANCLA_EN_LINEA, BLOQUE, recurso('avisos.en-linea.js'))
    return parches.aplica_cambios(codigo, CAMBIOS_EN_LINEA)


def cambia_la_hoja(hoja: str) -> str:
    hoja = retira_reglas(hoja, recurso('reglas-que-salen.portal.css'))
    hoja = parches.aplica_cambios(hoja, CAMBIOS_EN_LA_HOJA)
    return parches.pon_bloque(revisa_que_no_queden(hoja), BLOQUE, recurso('avisos.css'))


def cambia_los_temas(hoja: str) -> str:
    hoja = retira_reglas(hoja, recurso('reglas-que-salen.pieles.css'))
    return revisa_que_no_queden(parches.aplica_cambios(hoja, CAMBIOS_EN_LOS_TEMAS))


def cambia_la_hoja_en_linea(hoja: str) -> str:
    hoja = retira_reglas(hoja, recurso('reglas-que-salen.en-linea.css'))
    return parches.pon_bloque(revisa_que_no_queden(hoja), BLOQUE, recurso('avisos.en-linea.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('en-linea.js', cambia_en_linea)
    sitio.cambia('mando-nube.js', lambda codigo: parches.aplica_cambios(codigo, CAMBIOS_EN_EL_MANDO))
    sitio.cambia('tesoros/maleta.js', lambda codigo: parches.aplica_cambios(codigo, CAMBIOS_EN_LA_MALETA))
    sitio.cambia('tesoros/resonancias.js', lambda codigo: parches.aplica_cambios(codigo, CAMBIOS_EN_RESONANCIAS))
    sitio.cambia(sitio.unico('portal.*.css'), cambia_la_hoja)
    sitio.cambia('pieles.css', cambia_los_temas)
    sitio.cambia('en-linea.css', cambia_la_hoja_en_linea)
    print('avisos: el rincón queda puesto en portal.js, en-linea.js y sus hojas de estilo')
