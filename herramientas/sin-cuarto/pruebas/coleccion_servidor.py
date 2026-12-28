"""Revisión del servidor · la Gran Colección cuenta todos los accesorios, con las piezas que se hicieron para el Cuarto.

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

ESTAS_REGLAS = 'v28.3-coleccion.sql'
_LISTA = re.compile(r'(?<=accs text\[\] := array\[)[^\]]*')
DEL_CUARTO = {id_ for familia, piezas in json.loads((AQUI.parent / 'datos' / 'objetos.json').read_text(encoding='utf-8')).items() if familia != '_' for id_ in piezas}
LOS_DE_ANTES = 510                          # los accesorios de la v28.2
UN_SEPTIMO = 14.29                          # los accesorios son una de las siete partes de la Gran Colección


def definicion(servidor: Servidor) -> str:
    (texto,), = servidor.raiz("select pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure)")
    return texto


class LaGranColeccion(unittest.TestCase):
    antes = ''

    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def accesorios(self) -> list[str]:
        return re.findall(r"'([\w-]+)'", _LISTA.search(definicion(self.servidor)).group())

    def nota(self, accesorios: list[str]) -> float:
        """Lo que vale la colección de alguien que solo tiene esos accesorios."""
        self.servidor.vacia()
        luna = self.servidor.jugador('Luna Estelar')
        partida = {'coins': 0, 'inv': {}, 'pets': [], 'owned': accesorios}
        self.servidor.como(luna, 'select guardar_partida(%s, %s, 0)', json.dumps(partida), json.dumps({'nick': 'Luna Estelar'}))
        (valor,), = self.servidor.raiz('select mitopia_coleccion_pc(%s)', luna)
        return float(valor)

    def test_no_se_repiten_y_estan_las_del_cuarto(self):
        accesorios, cuantos = self.accesorios(), LOS_DE_ANTES + len(DEL_CUARTO)
        self.assertEqual((len(accesorios), len(set(accesorios))), (cuantos, cuantos))
        self.assertLessEqual(DEL_CUARTO, set(accesorios))

    def test_son_los_mismos_que_cuenta_el_sitio(self):
        guion = next(HERRAMIENTAS.parent.glob('datos-obj.*.js')).read_text(encoding='utf-8')
        del_sitio = {fila[0] for _, filas in re.findall(r'MDAT\.mete\("(\w+)",(\[\[.*?\]\])\)', guion) for fila in json.loads(filas)}
        self.assertEqual(set(self.accesorios()), del_sitio)

    def test_tenerlos_todos_da_la_parte_completa_y_los_del_cuarto_suman(self):
        todos = self.accesorios()
        self.assertEqual(self.nota(todos), UN_SEPTIMO)
        self.assertLess(self.nota([id_ for id_ in todos if id_ not in DEL_CUARTO]), UN_SEPTIMO)
        self.assertGreater(self.nota(sorted(DEL_CUARTO)), 0)

    def test_nadie_de_fuera_la_puede_llamar(self):
        for papel in ('anon', 'authenticated'):
            with self.subTest(papel):
                self.assertEqual(self.servidor.raiz("select has_function_privilege(%s, 'public.mitopia_coleccion_pc(uuid)', 'execute')", papel), [(False,)])

    def test_solo_cambio_la_lista_de_accesorios(self):
        self.assertEqual(_LISTA.sub('', definicion(self.servidor)), _LISTA.sub('', self.antes))

    def test_si_la_lista_no_es_la_que_se_espera_se_detiene(self):
        try:
            self.servidor.raiz(self.antes.replace(",'o25_relicario_de_la_memoria'", '', 1))
            with self.assertRaises(subprocess.CalledProcessError):
                aplica_reglas(ESTAS_REGLAS)
        finally:
            self.servidor.raiz(self.antes)
            aplica_reglas(ESTAS_REGLAS)


if __name__ == '__main__':
    base_nueva(antes_de=ESTAS_REGLAS)
    servidor = Servidor()
    LaGranColeccion.antes = definicion(servidor)
    servidor.cierra()
    aplica_reglas(ESTAS_REGLAS)
    aplica_reglas(ESTAS_REGLAS)             # se puede correr dos veces
    unittest.main(verbosity=1)
