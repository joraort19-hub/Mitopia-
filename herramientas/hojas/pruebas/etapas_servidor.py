"""Revisión del servidor · lo social por etapas, los seis temas y las doce fiestas (v32.0).

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y hace lo que hace el sitio.
Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256).

Uso:  python3 etapas_servidor.py
"""
import datetime
import json
import pathlib
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

ESTAS_REGLAS = ('v32.0-social.sql', 'v32.0-temas.sql', 'v32.0-fiestas.sql')
FIESTAS = json.loads((AQUI.parents[1] / 'portal' / 'src' / 'datos' / 'fiestas.json').read_text('utf-8'))
PARTIDA = json.dumps({'coins': 90000, 'inv': {'manzana': 3, 'taco': 3}, 'owned': [], 'pets': [], 'sem': {}})
FUNDA_UN_CLUB = 'select club_crear(%s, 1, 1, 1, 1)'
RETA = "select reto_lanzar(%s, 'nado')"
PROPONE = 'select trueque_proponer(%s, %s, %s, null)'
UNA = {cosa: json.dumps([{'o': cosa, 'n': 1}]) for cosa in ('manzana', 'taco')}
SEIS_TEMAS = ('bosque', 'retazos', 'cine', 'maquinitas', 'globos', 'nevada')
YA_NO_SON_TEMAS = ('aurora', 'real', 'clasico', 'nochebuena', 'jengibre', 'principal')


class ConServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()                   # deja lo social encendido
        self.luna, self.sol = (self.servidor.jugador(nombre) for nombre in ('Luna', 'Sol'))
        for quien, nombre in ((self.luna, 'Luna'), (self.sol, 'Sol')):
            self.servidor.como(quien, 'select guardar_partida(%s, %s, 0)', PARTIDA, json.dumps({'nick': nombre}))
        self.servidor.juega(self.luna, 'nado', 500)

    def como_de_fabrica(self) -> None:
        """Nadie ha tocado los interruptores del Centro de mando."""
        self.servidor.raiz("delete from centro_ajustes where clave = 'apagados'")

    def no_deja(self, aviso: str, hace, *argumentos) -> None:
        with self.assertRaisesRegex(psycopg2.Error, aviso):
            hace(*argumentos)


class LoSocialPorEtapas(ConServidor):
    def propone(self):
        return self.servidor.como(self.luna, PROPONE, self.sol, UNA['manzana'], UNA['taco'])

    def test_de_fabrica_nada_social_empieza(self):
        self.como_de_fabrica()
        abren = 'abren cuando haya más gente en Mitopía'
        self.no_deja('Los clubes ' + abren, self.servidor.como, self.luna, FUNDA_UN_CLUB, 1)
        self.no_deja('Los retos ' + abren, self.servidor.como, self.luna, RETA, self.sol)
        self.no_deja('Los trueques ' + abren, self.propone)
        self.assertEqual(self.servidor.raiz('select (select count(*) from clubes), (select count(*) from retos), (select count(*) from trueques)'), [(0, 0, 0)])
        ((partida,),) = self.servidor.raiz('select datos from partidas where id = %s', self.luna)
        self.assertEqual(partida['inv'], {'manzana': 3, 'taco': 3})         # nada se descontó

    def test_encendido_todo_vuelve(self):
        self.assertTrue(self.servidor.como(self.luna, FUNDA_UN_CLUB, 1)['ok'])
        self.assertTrue(self.servidor.como(self.luna, RETA, self.sol)['ok'])
        self.propone()

    def test_un_club_que_ya_existia_se_conserva_y_se_puede_dejar(self):
        club = self.servidor.como(self.luna, FUNDA_UN_CLUB, 2)['club']['id']
        self.como_de_fabrica()
        self.no_deja('Los clubes abren', self.servidor.como, self.sol, 'select club_unirse(%s)', club)
        self.no_deja('Los clubes abren', self.servidor.como, self.luna, "select club_chat_enviar('Hola')")
        self.assertEqual(self.servidor.como(self.luna, 'select mi_club()')['club']['id'], club)
        self.assertTrue(self.servidor.como(self.luna, 'select club_salir()')['ok'])

    def test_lo_que_no_es_social_sigue_igual(self):
        self.como_de_fabrica()
        self.assertTrue(self.servidor.juega(self.sol, 'nado', 400)['ok'])
        self.assertTrue(self.servidor.como(self.luna, "select enviar_regalo(%s, 'manzana', 1, '')", self.sol)['ok'])

    def test_se_enciende_uno_por_uno(self):
        self.servidor.raiz("update centro_ajustes set valor = '[\"clubes\", \"trueques\", \"metas\"]' where clave = 'apagados'")
        self.assertTrue(self.servidor.como(self.luna, RETA, self.sol)['ok'])
        self.no_deja('Los clubes abren', self.servidor.como, self.luna, FUNDA_UN_CLUB, 3)


class SeisTemas(ConServidor):
    def test_son_seis(self):
        for piel in (*SEIS_TEMAS, 'auto'):
            self.assertEqual(self.servidor.raiz('select mitopia_es_tema(%s)', piel), [(True,)], piel)
        for piel in (*YA_NO_SON_TEMAS, '', None):
            self.assertEqual(self.servidor.raiz('select mitopia_es_tema(%s)', piel), [(False,)], piel)

    def test_un_tema_para_todos_que_ya_no_existe_termina_y_queda_en_el_historial(self):
        self.servidor.raiz('truncate tema_global')
        self.servidor.raiz('alter table tema_global drop constraint tema_global_piel_check')
        self.servidor.raiz("insert into tema_global(piel, modo) values ('aurora', 'forzar'), ('cine', 'forzar')")
        aplica_reglas('v32.0-temas.sql')
        self.assertEqual(self.servidor.raiz('select piel, hasta is null or hasta > now() from tema_global order by piel'),
                         [('aurora', False), ('cine', True)])
        self.no_deja('tema_global_piel_check', self.servidor.raiz, "insert into tema_global(piel, modo) values ('real', 'forzar')")
        self.servidor.db.rollback()


class DoceFiestas(ConServidor):
    def en(self, dia: datetime.date) -> dict | None:
        ((fiesta,),) = self.servidor.raiz('select mitopia_fiesta(%s)', dia)
        return fiesta

    def test_la_lista_es_la_misma_que_la_del_sitio(self):
        """Los 366 días de un año bisiesto: el servidor y el sitio nombran la misma fiesta, comida y tierra."""
        self.assertEqual(len(FIESTAS), 12)
        for paso in range(366):
            dia = datetime.date(2028, 1, 1) + datetime.timedelta(days=paso)
            hoy = dia.strftime('%m-%d')
            del_sitio = [f for f in FIESTAS if (f['desde'] <= hoy <= f['hasta'] if f['desde'] <= f['hasta'] else hoy >= f['desde'] or hoy <= f['hasta'])]
            self.assertLessEqual(len(del_sitio), 1, hoy)
            esperada = (del_sitio[0]['id'], del_sitio[0]['comida'], del_sitio[0]['tierra']) if del_sitio else None
            del_servidor = self.en(dia)
            self.assertEqual((del_servidor['id'], del_servidor['com'], del_servidor['k']) if del_servidor else None, esperada, hoy)

    def test_la_que_cruza_el_ano_se_cobra_una_sola_vez(self):
        claves = {self.en(dia)['clave'] for dia in (datetime.date(2026, 12, 31), datetime.date(2027, 1, 1), datetime.date(2027, 1, 6))}
        self.assertEqual(claves, {'anio2026'})
        self.assertEqual(self.en(datetime.date(2026, 12, 25))['clave'], 'navidad2026')


if __name__ == '__main__':
    base_nueva()
    for reglas in ESTAS_REGLAS:                 # se pueden correr dos veces
        aplica_reglas(reglas)
    unittest.main(verbosity=1)
