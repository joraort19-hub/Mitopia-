"""Los datos que usan a la vez el sitio y el servidor dicen lo mismo en los dos lados."""
import glob
import json
import os
import re
import unittest

import cambios

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO


def lee(*partes: str) -> str:
    with open(os.path.join(RAIZ_DEL_SITIO, *partes), encoding='utf8') as archivo:
        return archivo.read()


def reglas(tema: str) -> str:
    (ruta,) = glob.glob(os.path.join(RAIZ_DEL_SITIO, 'supabase', 'v*-%s.sql' % tema))
    return lee('supabase', os.path.basename(ruta))


class LasPalancas(unittest.TestCase):
    def test_lo_de_fabrica_es_igual_en_el_sitio_y_en_el_servidor(self):
        en_el_servidor = json.loads(re.search(r"when 'palancas'\s+then '(\{.*?\})'", reglas('centro')).group(1))
        en_el_sitio = {'tope': json.loads(lee('herramientas', 'v268', 'datos', 'medidor.json'))['tope'], **cambios.dato('palancas')}
        self.assertEqual(en_el_servidor, en_el_sitio)


class LosOrigenes(unittest.TestCase):
    def test_cada_pagina_va_en_un_solo_origen_y_existe(self):
        paginas = [pagina for grupo in cambios.dato('origenes').values() for pagina in grupo]
        self.assertEqual(len(paginas), len(set(paginas)))
        existen = {pagina for ruta in glob.glob(os.path.join(RAIZ_DEL_SITIO, '*.html')) for pagina in re.findall(r'data-pagina="?([\w-]+)', lee(os.path.basename(ruta)))}
        self.assertEqual(set(paginas) - existen, set())

    def test_el_servidor_acepta_todos(self):
        aceptados = re.search(r'origen\s+text\s+not null check \(origen in \((.*?)\)\)', reglas('centro')).group(1)
        self.assertLessEqual(set(cambios.dato('origenes')), set(re.findall(r"'(\w+)'", aceptados)))


class LasListas(unittest.TestCase):
    def test_los_cronistas_tienen_nombre_y_retrato(self):
        for clave, (nombre, retrato) in cambios.dato('cronistas').items():
            self.assertTrue(nombre, clave)
            self.assertTrue(os.path.exists(os.path.join(RAIZ_DEL_SITIO, retrato)), retrato)

    def test_las_tiendas_existen(self):
        for clave in cambios.dato('tiendas'):
            self.assertTrue(os.path.exists(os.path.join(RAIZ_DEL_SITIO, clave + '.html')), clave)

    def test_los_pasos_del_embudo_son_los_del_servidor(self):
        del_servidor = re.findall(r"'(\w+)'", re.search(r'mitopia_pasos_de_quien_llega\(\).*?\$\$;', reglas('cimientos'), re.S).group(0))
        self.assertEqual(re.findall(r'(\w+): "', re.search(r'var PASOS = \{(.*?)\}', cambios.recurso('mando-salud.js'), re.S).group(1)), del_servidor)

    def test_el_buzon_recibe_los_temas_que_ofrece_el_sitio(self):
        del_servidor = re.search(r"buzon_tema_check\s+check \(tema in \((.*?)\)\)", reglas('cimientos')).group(1)
        for guion, tema in (('heraldo.js', r'\["(\w+)", "'), ('mando-heraldo.js', r'(\w+): "')):
            with self.subTest(guion=guion):
                del_sitio = re.search(r'var TEMAS = (.*);', cambios.recurso(guion)).group(1)
                self.assertEqual(re.findall(tema, del_sitio), re.findall(r"'(\w+)'", del_servidor))


class LosAvisosAlCelular(unittest.TestCase):
    def test_la_funcion_conoce_todos_los_tipos_de_aviso(self):
        tipos = re.search(r"tipo\s+text not null check \(tipo in \((.*?)\)\)", reglas('celular')).group(1)
        entrega = re.search(r'const ENTREGA = \{(.*?)\n\};', lee('supabase', 'functions', 'avisa-celular', 'empuje.js'), re.S).group(1)
        self.assertEqual(sorted(re.findall(r"'(\w+)'", tipos)), sorted(re.findall(r'^\s+(\w+): \{', entrega, re.M)))

    def test_la_base_llama_al_proyecto_del_sitio(self):
        proyecto = re.search(r'url: "(https://[^"]+)"', lee('social-config.js')).group(1)
        self.assertIn("url := '%s/functions/v1/avisa-celular'" % proyecto, reglas('celular'))


if __name__ == '__main__':
    unittest.main()
