"""Revisión del servidor · la Gran Colección cuenta los mismos accesorios que vende el sitio.

Las versiones de abajo le sumaron accesorios a su lista; cada una se revisa sobre la base como estaba antes de ella. Corre las reglas
SQL del repositorio (``supabase/``) en un Postgres local. Necesita psycopg2 y un Postgres donde dice
``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base de pruebas se crea de nuevo para cada versión.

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

VERSIONES = (                               # y cuántos accesorios deja cada una
    ('v28.2-coleccion.sql', 510), ('v28.3-coleccion.sql', 755), ('v29.4-coleccion.sql', 761), ('v29.9-coleccion.sql', 894),
    ('v30.1-coleccion.sql', 913), ('v30.3-coleccion.sql', 947), ('v30.4-coleccion.sql', 959),
    ('v34.0-coleccion.sql', 963))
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


def _definicion(servidor: Servidor) -> str:
    (texto,), = servidor.raiz("select pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure)")
    return texto


def _accesorios(definicion: str) -> list[str]:
    return re.findall(r"'([^']+)'", LISTA.search(definicion).group())


class LaGranColeccion(unittest.TestCase):
    reglas, cuantos = VERSIONES[-1]

    @classmethod
    def setUpClass(cls):
        base_nueva(antes_de=cls.reglas)
        cls.servidor = Servidor()
        cls.antes = _definicion(cls.servidor)
        aplica_reglas(cls.reglas)
        aplica_reglas(cls.reglas)           # se puede correr dos veces

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def accesorios(self) -> list[str]:
        return _accesorios(_definicion(self.servidor))

    def nota(self, accesorios: list[str]) -> float:
        """Lo que vale la colección de alguien que solo tiene esos accesorios."""
        self.servidor.vacia()
        luna = self.servidor.jugador('Luna Estelar')
        partida = {'coins': 0, 'inv': {}, 'pets': [], 'owned': accesorios}
        self.servidor.como(luna, 'select guardar_partida(%s, %s, 0)', json.dumps(partida), json.dumps({'nick': 'Luna Estelar'}))
        (valor,), = self.servidor.raiz('select mitopia_coleccion_pc(%s)', luna)
        return float(valor)

    def test_no_se_repiten_y_todos_estan_en_el_sitio(self):
        accesorios = self.accesorios()
        self.assertEqual((len(accesorios), len(set(accesorios))), (self.cuantos, self.cuantos))
        self.assertLessEqual(set(accesorios), _del_sitio())

    def test_la_ultima_version_cuenta_los_mismos_que_el_sitio(self):
        if (self.reglas, self.cuantos) == VERSIONES[-1]:
            self.assertEqual(set(self.accesorios()), _del_sitio())

    def test_tenerlos_todos_da_la_parte_completa_y_los_nuevos_suman(self):
        todos, los_de_antes = self.accesorios(), _accesorios(self.antes)
        self.assertEqual(self.nota(todos), UN_SEPTIMO)
        self.assertLess(self.nota(los_de_antes), UN_SEPTIMO)
        self.assertGreater(self.nota([id_ for id_ in todos if id_ not in los_de_antes]), 0)

    def test_nadie_de_fuera_la_puede_llamar(self):
        for papel in ('anon', 'authenticated'):
            with self.subTest(papel):
                self.assertEqual(self.servidor.raiz("select has_function_privilege(%s, 'public.mitopia_coleccion_pc(uuid)', 'execute')", papel), [(False,)])

    def test_solo_cambio_la_lista_de_accesorios(self):
        self.assertEqual(LISTA.sub('', _definicion(self.servidor)), LISTA.sub('', self.antes))

    def test_si_la_lista_no_es_la_que_se_espera_se_detiene(self):
        try:
            self.servidor.raiz(self.antes.replace("'mago',", '', 1))
            with self.assertRaises(subprocess.CalledProcessError):
                aplica_reglas(self.reglas)
        finally:
            self.servidor.raiz(self.antes)
            aplica_reglas(self.reglas)


def load_tests(cargador, _pruebas, _patron) -> unittest.TestSuite:
    """Las mismas revisiones para cada versión, una después de otra: comparten la base de pruebas."""
    de_cada_una = [type('LaGranColeccion_' + reglas.split('-')[0], (LaGranColeccion,), {'reglas': reglas, 'cuantos': cuantos}) for reglas, cuantos in VERSIONES]
    return unittest.TestSuite(cargador.loadTestsFromTestCase(clase) for clase in de_cada_una)


if __name__ == '__main__':
    unittest.main(verbosity=1)
