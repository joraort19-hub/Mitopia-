"""Lo que se lee, separado del código: casos chicos y, con todo el sitio, contra un analizador de HTML y uno de JavaScript de verdad."""
import bisect
import html.parser
import json
import os
import re
import subprocess
import unittest

from comun.sitio import Sitio

import cambios
from cambios.revisa import APARTE
from cambios.textos import DEL_SITIO
from reglas.textos import ATRIBUTOS, CLAVE, LETRERO, de_guion, de_html

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(cambios.CARPETA))
CADENAS = os.path.join(cambios.CARPETA, 'pruebas', 'cadenas.cjs')
CON_LAS_HERRAMIENTAS_DE_NODE = {**os.environ, 'NODE_PATH': os.pathsep.join(filter(None, (os.environ.get('NODE_PATH'), '/opt/node-tools/node_modules')))}
LETRAS = re.compile(r'[^\W\d_]')


def hay_acorn() -> bool:
    return subprocess.run(['node', '-e', 'require("acorn")'], env=CON_LAS_HERRAMIENTAS_DE_NODE, capture_output=True).returncode == 0


def leidos(hallados) -> list[str]:
    return [texto.texto for texto in hallados]


class DeUnaPagina(unittest.TestCase):
    def test_lo_que_hay_entre_etiquetas_y_los_atributos_que_se_leen(self):
        pagina = '<a class="criatura" href="criatura.html" title="Tu Mitpet">Ver <b>más</b></a><!-- criatura --><style>.criatura{}</style>'
        self.assertEqual(leidos(de_html(pagina)), ['Tu Mitpet', 'Ver ', 'más'])

    def test_los_textos_de_un_guion_de_la_pagina_llevan_su_lugar_en_ella(self):
        pagina = '<p>Hola</p><script>var a="Tu Mitpet duerme";</script>'
        for texto in de_html(pagina):
            self.assertEqual(pagina[texto.inicio:texto.fin], texto.texto)
        self.assertEqual(leidos(de_html(pagina)), ['Hola', 'Tu Mitpet duerme'])


class DeUnGuion(unittest.TestCase):
    def test_las_cadenas_que_dicen_algo_y_no_las_del_codigo(self):
        guion = '''if (pagina === "criatura") { abre("criatura.html?ver=criatura"); di("Tu criatura duerme"); busca(".criatura .nombre"); }'''
        self.assertEqual(leidos(de_guion(guion)), ['Tu criatura duerme'])

    def test_los_datos_comprimidos_no_dicen_nada(self):
        self.assertEqual(leidos(de_guion('MDAT.cat="H4sIAAAC/6S9/HM/8Dt+mZ5pm/Criatura7am+Qk==";di("Tu Mitpet duerme")')), ['Tu Mitpet duerme'])

    def test_un_pedazo_de_pagina_partido_en_una_suma(self):
        guion = '''x = '<a class="criatura" title="Ver a ' + nombre + ' de cerca" href="criatura.html">Mira a ' + b(nombre) + "</a>";'''
        self.assertEqual(leidos(de_guion(guion)), ['Ver a ', ' de cerca', 'Mira a '])

    def test_las_plantillas_con_codigo_adentro(self):
        guion = 'x = `<b class="criatura">Hola, ${nombre || "criatura sin nombre"}</b>`;'
        self.assertEqual(leidos(de_guion(guion)), ['Hola, ', 'criatura sin nombre'])

    def test_una_llave_se_distingue_de_un_texto(self):
        (llave, valor) = de_guion('var t = {"Nombre viejo": "Nombre nuevo"};')
        self.assertEqual((llave.clase, valor.clase), (CLAVE, LETRERO))

    def test_un_patron_con_comillas_no_revuelve_lo_que_sigue(self):
        self.assertEqual(leidos(de_guion('''a = s.replace(/["']/g, ""); b = c / 2; di("Tu Mitpet come");''')), ['Tu Mitpet come'])

    def test_una_division_despues_de_un_numero_no_es_un_patron(self):
        self.assertEqual(leidos(de_guion('a = .5/b; di("Tu Mitpet come"); c = 1/d;')), ['Tu Mitpet come'])


class _Analizador(html.parser.HTMLParser):
    """Lo que se lee de una página, según el analizador de Python."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.leidos, self._en_crudo = [], False

    def handle_starttag(self, tag, attrs):
        self._en_crudo = tag in ('script', 'style')
        self.leidos += [valor for atributo, valor in attrs if atributo in ATRIBUTOS and valor]

    def handle_endtag(self, tag):
        self._en_crudo = False

    def handle_data(self, data):
        if not self._en_crudo:
            self.leidos.append(data)


def _letras(textos) -> str:
    """Solo las letras, en orden: los dos analizadores parten los textos en lugares distintos."""
    return ''.join(sorted(letra for texto in textos for letra in LETRAS.findall(texto)))


class ConTodoElSitio(unittest.TestCase):
    def test_en_cada_pagina_se_leen_las_mismas_letras_que_dice_un_analizador_de_html(self):
        sitio = Sitio(RAIZ_DEL_SITIO)
        for archivo in sitio.archivos('*.html'):
            with self.subTest(archivo):
                pagina = re.sub(r'(<script\b[^>]*>).*?(</script>)', r'\1\2', re.sub(r'&\w+;|&#\w+;', ' ', sitio.lee(archivo)), flags=re.S)
                analizador = _Analizador()
                analizador.feed(pagina)
                self.assertEqual(_letras(leidos(de_html(pagina))), _letras(analizador.leidos))

    @unittest.skipUnless(hay_acorn(), 'falta acorn (NODE_PATH)')
    def test_en_los_guiones_cada_texto_esta_dentro_de_una_cadena_y_ninguna_frase_se_escapa(self):
        sitio = Sitio(RAIZ_DEL_SITIO)
        guiones = sorted({archivo for patron in DEL_SITIO if patron.endswith('.js') for archivo in sitio.archivos(patron)} - set(APARTE))
        analizados = json.loads(subprocess.run(['node', CADENAS, *guiones], cwd=RAIZ_DEL_SITIO, env=CON_LAS_HERRAMIENTAS_DE_NODE,
                                               capture_output=True, text=True, encoding='utf-8', check=True).stdout)
        # Lo que se compara con otra cosa («if (nombre === "Mapa del mundo")») es código, aunque parezca una frase.
        se_compara = re.compile(r'(?:[=!]==?|\bcase)\s*["\']$')
        frase = re.compile(r'^[A-ZÁÉÍÓÚÑ¡¿][a-záéíóúñ]+(?: [\wáéíóúñ]+){2,}[.!?…]?$')
        for guion, cadenas in analizados.items():
            with self.subTest(guion):
                contenido = sitio.lee(guion)
                textos = de_guion(contenido)
                # acorn cuenta como JavaScript: una letra fuera del plano básico (un emoji) ocupa dos lugares.
                lugar = _lugares_en_javascript(contenido)
                de_cadena = set()
                for inicio, fin, _ in cadenas:
                    de_cadena.update(range(inicio, fin))
                fuera = [texto.texto for texto in textos if not {lugar(texto.inicio), lugar(texto.fin) - 1} <= de_cadena]
                self.assertEqual(fuera, [])
                inicios = {lugar(texto.inicio) for texto in textos}
                perdidas = [cadena for inicio, _, cadena in cadenas if frase.match(cadena) and inicio not in inicios
                            and not se_compara.search(contenido[max(0, inicio - 12):inicio])]
                self.assertEqual(perdidas, [])


def _lugares_en_javascript(contenido: str):
    dobles = [lugar for lugar, letra in enumerate(contenido) if ord(letra) > 0xFFFF]
    if not dobles:
        return lambda lugar: lugar
    return lambda lugar: lugar + bisect.bisect_left(dobles, lugar)


if __name__ == '__main__':
    unittest.main()
