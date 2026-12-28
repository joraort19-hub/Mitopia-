"""Revisión del servidor · la Gran Colección cuenta los 29 accesorios nuevos: 510, y todos están en el sitio.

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

ESTAS_REGLAS = 'v28.2-coleccion.sql'
LISTA = re.compile(r'(?<=accs text\[\] := array\[)[^\]]*')
UN_SEPTIMO = 14.29                          # los accesorios son una de las siete partes de la Gran Colección


def _del_sitio() -> set[str]:
    """Los accesorios que el sitio publica en su catálogo."""
    catalogo = next(HERRAMIENTAS.parent.glob('datos-obj.[0-9a-f]*.js')).read_text(encoding='utf-8')
    del_catalogo = set()
    for inicio in re.finditer(r'MDAT\.mete\("\w+",', catalogo):
        filas, _ = json.JSONDecoder().raw_decode(catalogo, inicio.end())
        del_catalogo |= {fila[0] for fila in filas}
    return del_catalogo


class LaGranColeccion(unittest.TestCase):
    antes = ''

    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def definicion(self) -> str:
        (texto,), = self.servidor.raiz("select pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure)")
        return texto

    def accesorios(self) -> list[str]:
        return re.findall(r"'([^']+)'", LISTA.search(self.definicion()).group())

    def nota(self, accesorios: list[str]) -> float:
        """Lo que vale la colección de alguien que solo tiene esos accesorios."""
        self.servidor.vacia()
        luna = self.servidor.jugador('Luna Estelar')
        partida = {'coins': 0, 'inv': {}, 'pets': [], 'owned': accesorios}
        self.servidor.como(luna, 'select guardar_partida(%s, %s, 0)', json.dumps(partida), json.dumps({'nick': 'Luna Estelar'}))
        (valor,), = self.servidor.raiz('select mitopia_coleccion_pc(%s)', luna)
        return float(valor)

    def test_son_510_y_todos_estan_en_el_sitio(self):
        accesorios = self.accesorios()             # la v28.3 suma los que faltan: ../../sin-cuarto/pruebas/coleccion_servidor.py
        self.assertEqual(len(accesorios), 510)
        self.assertLessEqual(set(accesorios), _del_sitio())

    def test_tenerlos_todos_da_la_parte_completa(self):
        self.assertEqual(self.nota(self.accesorios()), UN_SEPTIMO)
        self.assertLess(self.nota(self.accesorios()[:481]), UN_SEPTIMO)

    def test_nadie_de_fuera_la_puede_llamar(self):
        for papel in ('anon', 'authenticated'):
            with self.subTest(papel):
                self.assertEqual(self.servidor.raiz("select has_function_privilege(%s, 'public.mitopia_coleccion_pc(uuid)', 'execute')", papel),
                                 [(False,)])

    def test_solo_cambio_la_lista_de_accesorios(self):
        self.assertEqual(LISTA.sub('', self.definicion()), LISTA.sub('', self.antes))

    def test_si_la_lista_no_es_la_que_se_espera_se_detiene(self):
        try:
            self.servidor.raiz(self.definicion().replace("'mago',", '', 1))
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
