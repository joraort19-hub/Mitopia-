"""Revisión de las botellas al mar en el servidor.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y hace lo que hace el sitio: un jugador
lanza un objeto de su partida guardada y otro lo pesca.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base
de pruebas se crea de nuevo en cada corrida.

Uso:  python3 botellas_servidor.py
"""
import json
import pathlib
import sys
import unittest

import psycopg2

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import REGLAS_SQL, aplica_reglas, base_nueva, supabase_falso  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS_DE_BOTELLAS, = (reglas.name for reglas in REGLAS_SQL.glob('v*-botellas.sql'))
TOPE_AL_DIA = 6


class Mar(Servidor):
    """La base de pruebas con lo que hace falta para lanzar y pescar."""

    def con_partida(self, nombre: str, *objetos: str, galeria: tuple = ()) -> str:
        """Un jugador con su partida guardada en la nube y esos objetos en la mochila."""
        quien = self.jugador(nombre)
        datos = {'owned': list(objetos), 'galeria': list(galeria), 'inv': {}, 'coins': 100}
        self.raiz("insert into partidas(id, datos, cuenta) values (%s, %s::jsonb, '{}'::jsonb)", quien, json.dumps(datos))
        return quien

    def partida(self, quien: str) -> tuple[dict, int]:
        (datos, version), = self.raiz('select datos, version from partidas where id = %s', quien)
        return datos, version

    def lanza(self, quien: str, objeto: str, nivel: int = 5, nota: int = 0, historia: dict | None = None) -> dict:
        return self.como(quien, 'select botella_lanzar(%s, %s, %s, %s::jsonb)', objeto, nivel, nota, json.dumps(historia or {}))

    def pesca(self, quien: str, nivel: int = 5) -> dict:
        return self.como(quien, 'select botella_pescar(%s)', nivel)

    def noticias(self, quien: str) -> dict:
        return self.como(quien, 'select botellas_noticias()')

    def en_el_mar(self) -> list:
        return [objeto for objeto, in self.raiz('select objeto from botellas where pescada is null order by id')]


class BotellasAlMar(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mar = Mar()

    @classmethod
    def tearDownClass(cls):
        cls.mar.cierra()

    def setUp(self):
        self.mar.vacia()

    def assertRechaza(self, mensaje: str, hace, *argumentos, **opciones):
        with self.assertRaises(psycopg2.Error) as fallo:
            hace(*argumentos, **opciones)
        self.assertIn(mensaje, str(fallo.exception))

    # ------------------------------------------------------------ lanzar

    def test_lanzar_saca_el_objeto_de_la_partida_guardada(self):
        ana = self.mar.con_partida('Ana', 'capa', 'brujula', galeria=('brujula', 'capa'))
        respuesta = self.mar.lanza(ana, 'brujula', nivel=5, nota=3, historia={'h': {'v': 2}})
        datos, version = self.mar.partida(ana)
        self.assertEqual(respuesta, {'ok': True, 'version': 2})
        self.assertEqual((datos['owned'], datos['galeria'], version), (['capa'], ['capa'], 2))
        self.assertEqual(self.mar.raiz('select de::text, objeto, nivel, nota, historia, para, pescada, vista from botellas'),
                         [(ana, 'brujula', 5, 3, {'h': {'v': 2}}, None, None, False)])

    def test_no_se_lanza_lo_que_no_esta_en_la_partida_guardada(self):
        ana = self.mar.con_partida('Ana', 'capa')
        self.assertRechaza('no está en tu partida guardada', self.mar.lanza, ana, 'brujula')
        self.assertEqual((self.mar.partida(ana)[1], self.mar.en_el_mar()), (1, []))

    def test_sin_partida_en_la_nube_no_se_lanza(self):
        ana = self.mar.jugador('Ana')
        self.assertRechaza('Primero guarda tu partida en la nube', self.mar.lanza, ana, 'brujula')

    def test_una_botella_mal_hecha_no_se_lanza(self):
        ana = self.mar.con_partida('Ana', 'brujula')
        for mala in ({'objeto': 'Brújula <b>'}, {'nivel': 0}, {'nivel': 12}, {'nota': 13}, {'nota': -1},
                     {'historia': {'h': 'x' * 30000}}):
            with self.subTest(mala):
                self.assertRechaza('no se puede lanzar', self.mar.lanza, ana, **{'objeto': 'brujula', **mala})
        self.assertRechaza('no se puede lanzar', self.mar.como, ana, "select botella_lanzar('brujula', 5, 0, '[1]'::jsonb)")
        self.assertEqual(self.mar.partida(ana)[0]['owned'], ['brujula'])

    def test_sin_sesion_no_hay_mar(self):
        self.mar.con_partida('Ana', 'brujula')
        for consulta in ("select botella_lanzar('brujula', 5)", 'select botella_pescar(5)', 'select botellas_noticias()'):
            with self.subTest(consulta):
                self.assertRechaza('permission denied', self.mar.como, None, consulta)

    def test_la_tabla_no_se_toca_directamente(self):
        ana = self.mar.con_partida('Ana', 'brujula')
        self.mar.lanza(ana, 'brujula')
        for consulta in ('select count(*) from botellas', "update botellas set objeto = 'capa'", 'delete from botellas',
                         "insert into botellas(de, objeto, nivel) values (auth.uid(), 'capa', 5)"):
            with self.subTest(consulta):
                self.assertRechaza('permission denied', self.mar.como, ana, consulta)

    def test_con_la_cuenta_en_pausa_no_se_lanza(self):
        ana = self.mar.con_partida('Ana', 'brujula')
        self.mar.raiz("insert into suspensiones(jugador, hasta) values (%s, now() + interval '1 day')", ana)
        self.assertRechaza('Tu cuenta está en pausa', self.mar.lanza, ana, 'brujula')
        self.assertEqual((self.mar.partida(ana)[0]['owned'], self.mar.en_el_mar()), (['brujula'], []))

    def test_la_cuenta_familiar_sin_intercambios_no_lanza_ni_pesca(self):
        ana, beto = self.mar.con_partida('Ana', 'brujula', 'capa'), self.mar.con_partida('Beto', 'farol')
        self.mar.lanza(ana, 'brujula')
        self.mar.lanza(beto, 'farol')
        self.mar.raiz("insert into familiar(jugador, pin, sin_trueques) values (%s, 'x', true)", ana)
        self.assertEqual(self.mar.lanza(ana, 'capa'), {'ok': False, 'motivo': 'familiar'})
        self.assertEqual(self.mar.pesca(ana), {'ok': False, 'motivo': 'familiar'})
        self.assertEqual((self.mar.partida(ana)[0]['owned'], self.mar.en_el_mar()), (['capa'], ['brujula', 'farol']))

    def test_el_tope_de_botellas_en_un_dia(self):
        objetos = ['objeto%d' % numero for numero in range(TOPE_AL_DIA + 1)]
        ana = self.mar.con_partida('Ana', *objetos)
        for objeto in objetos[:TOPE_AL_DIA]:
            self.mar.lanza(ana, objeto)
        self.assertRechaza('Ya lanzaste muchas botellas hoy', self.mar.lanza, ana, objetos[-1])
        self.mar.raiz("update botellas set lanzada = lanzada - interval '25 hours'")
        self.assertTrue(self.mar.lanza(ana, objetos[-1])['ok'])

    # ------------------------------------------------------------ pescar

    def test_quien_lanzo_pesca_la_botella_de_otro(self):
        ana, beto = self.mar.con_partida('Ana', 'brujula'), self.mar.con_partida('Beto', 'farol', 'capa')
        self.mar.lanza(ana, 'brujula', nivel=5, nota=4, historia={'a': [2026, 30]})
        self.mar.lanza(beto, 'farol', nivel=4)
        respuesta = self.mar.pesca(beto, nivel=4)
        datos, version = self.mar.partida(beto)
        botella = respuesta.pop('botella')
        self.assertEqual(respuesta, {'ok': True, 'version': 3})
        self.assertEqual((datos['owned'], version), (['capa', 'brujula'], 3))
        self.assertEqual({clave: botella[clave] for clave in ('objeto', 'nivel', 'nota', 'historia', 'de')},
                         {'objeto': 'brujula', 'nivel': 5, 'nota': 4, 'historia': {'a': [2026, 30]}, 'de': 'Ana'})
        self.assertEqual(self.mar.en_el_mar(), ['farol'])

    def test_nadie_pesca_su_propia_botella(self):
        ana = self.mar.con_partida('Ana', 'brujula')
        self.mar.lanza(ana, 'brujula')
        self.assertEqual(self.mar.pesca(ana), {'ok': True, 'vacia': True})
        self.assertEqual(self.mar.partida(ana)[0]['owned'], [])

    def test_nadie_pesca_mas_botellas_de_las_que_lanzo(self):
        ana, beto = self.mar.con_partida('Ana', 'brujula', 'capa'), self.mar.con_partida('Beto', 'farol')
        self.mar.lanza(ana, 'brujula')
        self.mar.lanza(ana, 'capa')
        self.assertEqual(self.mar.pesca(beto), {'ok': True, 'vacia': True}, 'Beto todavía no lanza nada')
        self.mar.lanza(beto, 'farol')
        self.assertEqual(self.mar.pesca(beto)['botella']['objeto'], 'brujula')
        self.assertEqual(self.mar.pesca(beto), {'ok': True, 'vacia': True}, 'lanzó una y ya pescó una')
        self.assertEqual(self.mar.en_el_mar(), ['capa', 'farol'])

    def test_no_llega_un_objeto_que_ya_se_tiene(self):
        ana, beto = self.mar.con_partida('Ana', 'brujula', 'capa'), self.mar.con_partida('Beto', 'farol', 'brujula')
        self.mar.lanza(ana, 'brujula')
        self.mar.lanza(ana, 'capa')
        self.mar.lanza(beto, 'farol')
        self.assertEqual(self.mar.pesca(beto)['botella']['objeto'], 'capa')

    def test_llega_la_de_rareza_mas_parecida_y_luego_la_mas_antigua(self):
        ana = self.mar.con_partida('Ana', 'lejana', 'cercana', 'igual_nueva', 'igual_vieja', 'fuera')
        beto = self.mar.con_partida('Beto', 'uno', 'dos', 'tres', 'cuatro', 'cinco')
        for objeto, nivel in (('lejana', 7), ('cercana', 6), ('igual_nueva', 5), ('igual_vieja', 5), ('fuera', 8)):
            self.mar.lanza(ana, objeto, nivel=nivel)
        self.mar.raiz("update botellas set lanzada = lanzada - interval '1 hour' where objeto = 'igual_vieja'")
        for objeto in ('uno', 'dos', 'tres', 'cuatro', 'cinco'):
            self.mar.lanza(beto, objeto, nivel=5)
        pescadas = [(self.mar.pesca(beto, nivel=5).get('botella') or {}).get('objeto') for _ in range(5)]
        self.assertEqual(pescadas, ['igual_vieja', 'igual_nueva', 'cercana', 'lejana', None],
                         'la de nivel 8 queda a tres niveles: no es para quien lanzó una de nivel 5')

    def test_dos_que_pescan_a_la_vez_no_se_llevan_la_misma(self):
        ana = self.mar.con_partida('Ana', 'brujula')
        beto, caro = self.mar.con_partida('Beto', 'farol'), self.mar.con_partida('Caro', 'capa')
        self.mar.lanza(ana, 'brujula')
        self.mar.raiz("update botellas set lanzada = lanzada - interval '1 hour'")      # la de Ana es la más antigua
        self.mar.lanza(beto, 'farol')
        self.mar.lanza(caro, 'capa')
        otra = psycopg2.connect(supabase_falso.DSN)
        try:
            with otra.cursor() as cursor:                    # Beto pesca y todavía no termina: su botella queda apartada
                cursor.execute('set local role authenticated')
                cursor.execute("select set_config('request.jwt.claim.sub', %s, true)", (beto,))
                cursor.execute('select botella_pescar(5)')
                de_beto = cursor.fetchone()[0]['botella']['objeto']
                de_caro = self.mar.pesca(caro)['botella']['objeto']
            otra.commit()
        finally:
            otra.close()
        self.assertEqual((de_beto, de_caro), ('brujula', 'farol'))
        self.assertEqual(self.mar.en_el_mar(), ['capa'])

    def test_el_tope_de_pesca_en_un_dia(self):
        objetos = ['objeto%d' % numero for numero in range(TOPE_AL_DIA + 1)]
        ana = self.mar.con_partida('Ana', *objetos)
        beto = self.mar.con_partida('Beto', *('mio%d' % numero for numero in range(TOPE_AL_DIA + 1)))
        for numero, objeto in enumerate(objetos):
            self.mar.lanza(ana, objeto)
            self.mar.lanza(beto, 'mio%d' % numero)
            self.mar.raiz("update botellas set lanzada = lanzada - interval '25 hours'")
        pescadas = [self.mar.pesca(beto).get('vacia', False) for _ in objetos]
        self.assertEqual(pescadas, [False] * TOPE_AL_DIA + [True])

    # ------------------------------------------------------------ noticias

    def test_quien_lanzo_se_entera_una_vez_de_quien_la_pesco(self):
        ana, beto = self.mar.con_partida('Ana', 'brujula', 'capa'), self.mar.con_partida('Beto', 'farol')
        self.mar.lanza(ana, 'brujula')
        self.mar.lanza(ana, 'capa')
        self.mar.lanza(beto, 'farol')
        self.assertEqual(self.mar.noticias(ana), {'en_el_mar': 1, 'pescadas': []})
        self.mar.pesca(beto)
        self.assertEqual(self.mar.noticias(ana), {'en_el_mar': 1, 'pescadas': [{'objeto': 'brujula', 'por': 'Beto'}]})
        self.assertEqual(self.mar.noticias(ana), {'en_el_mar': 1, 'pescadas': []})
        self.assertEqual(self.mar.noticias(beto), {'en_el_mar': 1, 'pescadas': []}, 'la de Ana que sigue en el agua')

    # ------------------------------------------------------------ cuentas que se van y reglas que se repiten

    def test_al_eliminarse_una_cuenta(self):
        ana, beto = self.mar.con_partida('Ana', 'brujula', 'capa'), self.mar.con_partida('Beto', 'farol')
        self.mar.lanza(ana, 'brujula')
        self.mar.lanza(ana, 'capa')
        self.mar.lanza(beto, 'farol')
        self.mar.pesca(beto)
        self.mar.raiz('delete from perfiles where id = %s', beto)
        self.assertEqual(self.mar.raiz('select objeto, para, pescada is not null from botellas order by id'),
                         [('brujula', None, True), ('capa', None, False)], 'se van sus botellas; la que pescó queda sin dueño')
        self.assertEqual(self.mar.noticias(ana), {'en_el_mar': 0, 'pescadas': [{'objeto': 'brujula', 'por': None}]})

    def test_correr_las_reglas_otra_vez_no_pierde_botellas(self):
        ana = self.mar.con_partida('Ana', 'brujula')
        self.mar.lanza(ana, 'brujula')
        aplica_reglas(REGLAS_DE_BOTELLAS)
        self.assertEqual(self.mar.en_el_mar(), ['brujula'])


if __name__ == '__main__':
    unittest.main()
