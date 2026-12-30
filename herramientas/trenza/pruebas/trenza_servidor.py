"""Revisión de los títulos de la Trenza en el servidor (``supabase/v31.0-trenza.sql``), en un Postgres local.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base de pruebas se
crea de nuevo en cada corrida.

Uso:  python3 trenza_servidor.py
"""
import json
import pathlib
import re
import sys
import unittest

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS = 'v31.0-trenza.sql'
NUDOS = [nudo['id'] for ruta in sorted((HERRAMIENTAS / 'trenza/datos/nudos').glob('*.json')) for nudo in json.loads(ruta.read_text(encoding='utf-8'))]
MANOS, PUNTA, MEMORIA = re.findall(r"^  \['([^']+)', mio =>", (HERRAMIENTAS / 'portal/src/mundo/trenza.js').read_text(encoding='utf-8'), re.M)
DIA = '2026-12-31'


def apretados(*ids: str) -> dict:
    return {'nudos': dict.fromkeys(ids, DIA)}


class LosTitulosDeLaTrenza(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Servidor()
        cls.addClassCleanup(cls.mundo.cierra)

    def setUp(self):
        self.mundo.vacia()

    def titulos(self, **clasico) -> list[str]:
        quien = self.mundo.jugador('Ana')
        self.mundo.raiz("insert into partidas(id, datos, cuenta) values (%s, %s::jsonb, '{}'::jsonb) on conflict (id) do update set datos = excluded.datos",
                        quien, json.dumps({'clasico': clasico}))
        (ganados,), = self.mundo.raiz('select mitopia_titulos_de_la_partida(%s)', quien)
        self.mundo.vacia()
        return ganados

    def test_cada_titulo_es_de_quien_lo_gano(self):
        sin_la_punta = [nudo for nudo in NUDOS if nudo != 'la-punta']
        casos = (
            ('nada', {}, []),
            ('ocho nudos', apretados(*sin_la_punta[:8]), []),
            ('nueve nudos', apretados(*sin_la_punta[:9]), [MANOS]),
            ('toda la trenza', apretados(*NUDOS), [MANOS, PUNTA]),
            ('casi todos los secretos', {'secretos': dict.fromkeys(NUDOS[1:], DIA)}, []),
            ('todos los secretos', {**apretados(*NUDOS), 'secretos': dict.fromkeys(NUDOS, DIA)}, [MANOS, PUNTA, MEMORIA]),
        )
        for nombre, trenza, espera in casos:
            with self.subTest(nombre):
                self.assertEqual(self.titulos(trenza=trenza), espera)

    def test_lo_descompuesto_no_da_titulos_ni_estorba(self):
        for trenza in (None, 7, 'x', [], {'nudos': ['la-punta'], 'secretos': 36}, {'nudos': None}):
            with self.subTest(trenza=trenza):
                self.assertEqual(self.titulos(trenza=trenza), [])

    def test_los_titulos_de_antes_se_ganan_igual(self):
        antes = {'secretos': {'tesoros': {'isla': DIA}, 'fin': DIA}, 'pociones': {'rep': 90}, 'copa': {'torneos': {'raiz': {'ganada': 1767000000000}}}}
        self.assertEqual(self.titulos(**antes), ['Alma de los Primeros Días', 'Cronista de Mitopía', 'Alquimista de la Botica', 'Gran alquimista de la Botica', 'Orgullo de la Primera Copa'])

    def test_nadie_la_llama_directamente_y_se_puede_correr_otra_vez(self):
        aplica_reglas(REGLAS)
        ana = self.mundo.jugador('Ana')
        with self.assertRaisesRegex(Exception, 'permission denied'):
            self.mundo.como(ana, 'select mitopia_titulos_de_la_partida(auth.uid())')


if __name__ == '__main__':
    unittest.main()
