"""Revisión del servidor · la Gran Colección cuenta 34 especies y completarlas todas vuelve a dar la nota entera.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local. Necesita psycopg2 y un Postgres donde dice
``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base de pruebas se crea de nuevo en cada corrida.

Uso:  python3 coleccion_servidor.py
"""
import json
import pathlib
import re
import subprocess
import sys
import unittest

AQUI = pathlib.Path(__file__).resolve().parent
HERRAMIENTAS = AQUI.parents[1]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

ESTAS_REGLAS = 'v28.0-coleccion.sql'
RETIRADAS = set(json.loads((AQUI.parent / 'datos' / 'especies.json').read_text(encoding='utf-8')))
UN_SEPTIMO = 14.29                          # las especies son una de las siete partes de la Gran Colección


class LaGranColeccion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def definicion(self) -> str:
        (texto,), = self.servidor.raiz("select pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure)")
        return texto

    def especies(self) -> list[str]:
        return re.findall(r"'(\w+)'", re.search(r'esp text\[\] := array\[([^\]]*)\]', self.definicion()).group(1))

    def nota(self, especies: list[str]) -> float:
        """Lo que vale la colección de alguien que solo tiene esos Mitpets."""
        self.servidor.vacia()
        luna = self.servidor.jugador('Luna Estelar')
        partida = {'coins': 0, 'inv': {}, 'pets': [{'name': 'Uno', 'species': especie} for especie in especies]}
        self.servidor.como(luna, 'select guardar_partida(%s, %s, 0)', json.dumps(partida), json.dumps({'nick': 'Luna Estelar'}))
        (valor,), = self.servidor.raiz('select mitopia_coleccion_pc(%s)', luna)
        return float(valor)

    def test_quedan_34_y_son_las_del_sitio(self):
        especies = self.especies()
        self.assertEqual(len(especies), 34)
        self.assertFalse(RETIRADAS & set(especies))
        datos = next(HERRAMIENTAS.parent.glob('datos.[0-9a-f]*.js')).read_text(encoding='utf-8')
        del_sitio, _ = json.JSONDecoder().raw_decode(datos, datos.index('"esp":') + len('"esp":'))
        self.assertEqual(set(especies), set(del_sitio))

    def test_tenerlas_todas_da_la_parte_completa(self):
        self.assertEqual(self.nota(self.especies()), UN_SEPTIMO)
        self.assertLess(self.nota(self.especies()[1:]), UN_SEPTIMO)

    def test_una_partida_que_aun_no_se_convierte_no_cuenta_de_mas_ni_falla(self):
        self.assertEqual(self.nota(sorted(RETIRADAS)), 0)

    def test_nadie_de_fuera_la_puede_llamar(self):
        for papel in ('anon', 'authenticated'):
            with self.subTest(papel):
                self.assertEqual(self.servidor.raiz("select has_function_privilege(%s, 'public.mitopia_coleccion_pc(uuid)', 'execute')", papel),
                                 [(False,)])

    def test_solo_cambio_la_lista_de_especies(self):
        como_estaba = re.sub(r'(?<=esp text\[\] := array\[)[^\]]*', '', self.antes)
        self.assertEqual(re.sub(r'(?<=esp text\[\] := array\[)[^\]]*', '', self.definicion()), como_estaba)

    def test_si_la_lista_no_es_la_que_se_espera_se_detiene(self):
        try:
            self.servidor.raiz(self.definicion().replace("'aeris',", '', 1))
            with self.assertRaises(subprocess.CalledProcessError):
                aplica_reglas(ESTAS_REGLAS)
        finally:
            self.servidor.raiz(self.antes)
            aplica_reglas(ESTAS_REGLAS)


if __name__ == '__main__':
    base_nueva(antes_de=ESTAS_REGLAS)
    servidor = Servidor()
    LaGranColeccion.antes = LaGranColeccion.definicion(type('_', (), {'servidor': servidor}))
    servidor.cierra()
    aplica_reglas(ESTAS_REGLAS)
    aplica_reglas(ESTAS_REGLAS)             # se puede correr dos veces
    unittest.main(verbosity=1)
