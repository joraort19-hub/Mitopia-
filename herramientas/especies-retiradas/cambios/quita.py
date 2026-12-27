"""Salen tres especies de Mitpet y todo rastro de ellas (pedido de JROV, 27-dic-2026).

Quien tenía una no pierde nada: su Mitpet pasa a la especie más parecida, con el mismo talento para los juegos, y el
portal se lo cuenta una sola vez. Es el mismo trato que tuvieron las seis especies de la v25.0.

1. datos.*.js: la lista de especies, sus cumpleaños, las que adornan cada tema y la equivalencia de especies viejas.
2. motor/ (las 4 copias): las medidas con las que el motor coloca cada dibujo.
3. portal.js: logros, avisos vacíos, viñetas, un viajero, los talentos y el aviso del cambio.
4. Las páginas: el Refugio, la Enciclopedia, la frase de talentos de los juegos, el pie y las noticias.
5. img/: sus dibujos, y los de «criaturas/e-*» que ya ninguna página usaba y las seguían mostrando.

De ellas solo queda su id en la tabla de equivalencias, que nadie ve: sin ella, una partida guardada con una de las tres
no sabría en qué especie se convierte. Lo que sale de las tablas de otras herramientas (el reparto de talentos de los
juegos, los anfitriones de las tiendas, los secretos) ya se corrigió ahí: después de este paso se corren las que dice
LEEME.md. Se puede volver a correr: no cambia nada más.
"""
import os
import re

from comun import catalogo, parches
from comun.sitio import Sitio

from cambios import RETIRADAS, SUCESORA, dato

MOTORES = ('motor/arte-w.js', 'motor/arte.html', 'motor/juegos.html', 'motor/motor.html')
MEDIDAS_DEL_MOTOR = ('var N22=', 'var N24P=', 'var N25=', 'N25NO=')      # llaves «especie» o «especie|pincel»
EQUIVALENCIAS_DEL_MOTOR = 'N22MAP='
EQUIVALENCIAS_DE_DATOS = 'Object.defineProperty(MDAT.esp,o,{value:MDAT.esp[m[o]],enumerable:false})})('

# Quien atendía la Panadería era una de las tres; ahora la atiende otro Mitpet de JROV que ya tenía su dibujo.
PANADERA, PANADERO = 'Pelusa Hada', 'Pompón Dulce'


# ------------------------------------------------------------------------------------------------ las tablas
def sin_retiradas(tabla: dict) -> None:
    """Quita de una tabla las llaves de las especies que se van, solas o con su pincel («especie|pincel»)."""
    for llave in [llave for llave in tabla if llave.split('|')[0] in SUCESORA]:
        del tabla[llave]


def equivalencias(tabla: dict) -> None:
    """Lo que llevaba a una especie retirada lleva a su sucesora, y ellas mismas entran a la tabla."""
    for vieja, actual in tabla.items():
        tabla[vieja] = SUCESORA.get(actual, actual)
    tabla.update(SUCESORA)


def con_sucesoras(especies: list[str]) -> list[str]:
    """La misma lista con cada retirada cambiada por su sucesora, sin repetir a nadie."""
    return list(dict.fromkeys(SUCESORA.get(especie, especie) for especie in especies))


# ------------------------------------------------------------------------------------------------ datos.*.js y motor
CRIATURAS_DE_UN_TEMA = re.compile(r'(?<="cr":)\[[^\]]*\]')


def cambia_datos(datos_js: str) -> str:
    for tabla in ('"esp":', '"dias":'):
        datos_js = parches.cambia_tabla(datos_js, tabla, sin_retiradas)
    datos_js = parches.cambia_tabla(datos_js, EQUIVALENCIAS_DE_DATOS, equivalencias)
    datos_js = CRIATURAS_DE_UN_TEMA.sub(
        lambda lista: parches.json_compacto(con_sucesoras(re.findall(r'"(\w+)"', lista.group()))), datos_js)
    return catalogo.con_la_clave_de_la_copia(datos_js, dato('version')['version'])


def cambia_motor(motor: str) -> str:
    for tabla in MEDIDAS_DEL_MOTOR:
        motor = parches.cambia_tabla(motor, tabla, sin_retiradas)
    return parches.cambia_tabla(motor, EQUIVALENCIAS_DEL_MOTOR, equivalencias)


# ------------------------------------------------------------------------------------------------ portal.js
CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('logro de donar', '"Corazón generoso (donar)","pelusa"', '"Corazón generoso (donar)","zumbis"'),
    ('logro de comer', '"Buen apetito (50 comidas)","rino"', '"Buen apetito (50 comidas)","gordis"'),
    ('logro de El Heraldo', '"Fan de El Heraldo (3 me gusta)","brotin"', '"Fan de El Heraldo (3 me gusta)","rulito"'),
    ('logro del vínculo', '"Alma gemela (vínculo máximo)","pelusa"', '"Alma gemela (vínculo máximo)","nutro"'),
    ('libro de visitas vacío', 'Re("brotin",2,"Las páginas están en blanco.', 'Re("rulito",2,"Las páginas están en blanco.'),
    ('viñetas de Primeros pasos', '["nebulo","pelusi","brotin","chispita","pelusa","pip"]',
     '["nebulo","pelusi","rulito","chispita","pompon","pip"]'),
    ('viajero de los mapas', '["brotin","Brotín","el cuentacuentos",', '["rulito","Rulito","el cuentacuentos",'),
    ('talento de Zancada', '"chispita":"zancada","pelusa":"zancada",', '"chispita":"zancada",'),
    ('talento de Fuerza', '"pintas":"fuerza","rino":"fuerza",', '"pintas":"fuerza",'),
    ('talento de Suerte', '"brotin":"suerte","kipo":"suerte",', '"kipo":"suerte",'),
    ('de dónde viene el aviso',
     '/* Mitopía v25.0 · seis especies se despiden: Boti, Ardita, Melenas, Pogu, Velo y Zafir (tierras.py, paso 26).\n',
     '/* Especies que se despidieron (v25.0, herramientas/mejoras/v250.py; v28.0, herramientas/especies-retiradas).\n'),
    ('a quién se le avisa', 'velo:"aullo",zafir:"zarpon"};\n',
     'velo:"aullo",zafir:"zarpon",%s};\n' % ','.join('%s:"%s"' % par for par in SUCESORA.items())),
    ('el texto del aviso',
     'ya.join(" · ")+". Boti, Ardita, Melenas, Pogu, Velo y Zafir se despidieron de Mitopía; su nombre, sus accesorios '
     'y su historia siguen iguales."',
     'ya.join(" · ")+". Su especie se despidió de Mitopía; su nombre, sus accesorios y su historia siguen iguales."'),
)


def cambia_portal(portal: str) -> str:
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


# ------------------------------------------------------------------------------------------------ las páginas
TARJETA_DEL_REFUGIO = '<a class="tarjeta cuna" href="adoptar.html?especie=%s#adoptar-form"'
TARJETA_DE_LA_ENCICLOPEDIA = '<a class="mp245" id="%s"'
FRASE_DE_TALENTOS = re.compile(r'(?<=Nacen con este talento: )(<a href="especies\.html#\w+">.*?</a>)(?=\.</p>)')
ENLACE_A_UNA_ESPECIE = re.compile(r'<a href="especies\.html#(\w+)">[^<]*</a>')
DIBUJO = re.compile(r'(img/(?:criaturas/[mb]-|especies/|colorear/))(%s)(?=[.-])' % '|'.join(SUCESORA))
TIPOS_DE_LA_ENCICLOPEDIA = ('animal', 'mitopia', 'leyenda')


def cambia_el_refugio(pagina: str) -> str:
    for especie in SUCESORA:
        pagina = parches.quita_entre(pagina, TARJETA_DEL_REFUGIO % especie, '</a>')
    return pagina


def cambia_la_enciclopedia(pagina: str) -> str:
    """Salen sus fichas y se vuelven a contar las que quedan, en total y por filtro."""
    for especie in SUCESORA:
        pagina = parches.quita_entre(pagina, TARJETA_DE_LA_ENCICLOPEDIA % especie, '</a>')
    fichas = re.findall(r'<a class="mp245" id="\w+" href="#\w+" data-tipo="(\w+)"', pagina)
    pagina = re.sub(r'(?<=Los <b>)\d+(?= Mitpets</b>)', str(len(fichas)), pagina, count=1)
    pagina = re.sub(r'(?<=role="status">)\d+(?= Mitpets</p>)', str(len(fichas)), pagina, count=1)
    for tipo in TIPOS_DE_LA_ENCICLOPEDIA:
        pagina = re.sub(r'(data-f="%s"[^>]*>[^<(]*\()\d+(?=\))' % tipo, r'\g<1>%d' % fichas.count(tipo), pagina, count=1)
    return pagina


def en_lista(partes: list[str]) -> str:
    """«a, b y c»."""
    return partes[0] if len(partes) == 1 else '%s y %s' % (', '.join(partes[:-1]), partes[-1])


def cambia_los_talentos_de_un_juego(pagina: str) -> str:
    """«Nacen con este talento: …», con las que quedan."""
    def con_las_que_quedan(frase: re.Match) -> str:
        return en_lista([enlace.group() for enlace in ENLACE_A_UNA_ESPECIE.finditer(frase.group())
                         if enlace.group(1) not in SUCESORA])
    return FRASE_DE_TALENTOS.sub(con_las_que_quedan, pagina)


def cambia_las_menciones(texto: str) -> str:
    """Retratos y nombres sueltos (noticias, pie, la Panadería): su lugar lo toma la sucesora."""
    texto = texto.replace(PANADERA, PANADERO)
    texto = DIBUJO.sub(lambda dibujo: dibujo.group(1) + SUCESORA[dibujo.group(2)], texto)
    for datos in RETIRADAS.values():
        texto = re.sub(r'\b%s\b' % datos['nombre'], datos['nombre_nuevo'], texto)
    return texto


# ------------------------------------------------------------------------------------------------ las imágenes
# Láminas de cinco criaturas de los mapas viejos: las páginas ya solo usan la del Comedor.
LAMINA_EN_USO = 'img/criaturas/e-mercado.webp'
DIBUJOS_DE_UNA_ESPECIE = ('img/especies/%s.*', 'img/especies/%s-*', 'img/especies/pintados/%s-*',
                          'img/criaturas/?-%s.*', 'img/colorear/%s.*')


def imagenes_que_salen(sitio: Sitio) -> list[str]:
    de_ellas = [archivo for especie in SUCESORA for patron in DIBUJOS_DE_UNA_ESPECIE for archivo in sitio.archivos(patron % especie)]
    sin_uso = [archivo for archivo in sitio.archivos('img/criaturas/e-*.webp') if archivo != LAMINA_EN_USO]
    return de_ellas + sin_uso


def configura(argumentos) -> None:
    """Este paso no pide opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), cambia_datos)
    for motor in MOTORES:
        sitio.cambia(motor, cambia_motor)
    sitio.cambia('portal.js', cambia_portal)
    sitio.cambia(sitio.unico('marco.*.js'), cambia_las_menciones)
    sitio.cambia('adoptar.html', cambia_el_refugio)
    sitio.cambia('especies.html', cambia_la_enciclopedia)
    cambiadas = sum(sitio.cambia(pagina, lambda texto: cambia_las_menciones(cambia_los_talentos_de_un_juego(texto)))
                    for pagina in sitio.archivos('*.html'))
    salen = imagenes_que_salen(sitio)
    for imagen in salen:
        os.remove(sitio.ruta(imagen))
    print('quita: datos, motor, portal y pie al día · %d páginas · %d imágenes menos' % (cambiadas, len(salen)))
