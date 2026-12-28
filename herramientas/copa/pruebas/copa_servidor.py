"""Revisión de la Copa en el servidor (``supabase/v29.1-copa.sql``), en un Postgres local.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base de pruebas se
crea de nuevo en cada corrida.

Uso:  python3 copa_servidor.py
"""
import json
import pathlib
import sys
import unittest
from datetime import datetime, timedelta

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

import psycopg2  # noqa: E402

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS = 'v29.1-copa.sql'
COPA = json.loads((HERRAMIENTAS / 'copa/datos/copa.json').read_text(encoding='utf-8'))
TORNEOS = [torneo['clave'] for torneo in COPA['torneos']]
MEDIA_HORA = timedelta(minutes=30)


def momento(texto: str) -> datetime:
    return datetime.fromisoformat(texto.replace('Z', '+00:00'))


ABRE, CIERRA = momento(COPA['abre']), momento(COPA['cierra'])


class LaCopa(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Servidor()
        cls.addClassCleanup(cls.mundo.cierra)
        cls.de_verdad, = cls.mundo.raiz("select pg_get_functiondef('public.copa_abierta(text,timestamptz)'::regprocedure)")

    def setUp(self):
        self.mundo.vacia()
        self.mundo.raiz(self.de_verdad[0])

    def assertRechaza(self, por_que: str, funcion, *argumentos):
        with self.assertRaisesRegex(psycopg2.Error, por_que):
            funcion(*argumentos)

    def abre(self, *torneos: str) -> None:
        """Hace como si esas copas estuvieran abiertas ahora."""
        self.mundo.raiz("create or replace function public.copa_abierta(p_torneo text, p_cuando timestamptz default now()) returns boolean "
                        "language sql stable as $f$ select p_torneo = any('{%s}'::text[]) $f$" % ','.join(torneos))

    def gana(self, quien: str | None, torneo: str) -> int:
        return self.mundo.como(quien, 'select copa_gana(%s)', torneo)

    def muro(self, quien: str | None = None) -> dict:
        return self.mundo.como(quien, 'select copa_muro()')

    # ------------------------------------------------------------ cuándo se puede

    def test_cada_copa_abre_en_su_dia_y_las_tres_cierran_juntas(self):
        un_segundo = timedelta(seconds=1)
        for dia, torneo in enumerate(TORNEOS):
            abre = ABRE + timedelta(days=dia)
            for cuando, abierta in ((abre - un_segundo, False), (abre, True), (CIERRA, True), (CIERRA + MEDIA_HORA - un_segundo, True), (CIERRA + MEDIA_HORA, False)):
                with self.subTest(torneo, cuando=cuando):
                    (dice,), = self.mundo.raiz('select copa_abierta(%s, %s)', torneo, cuando)
                    self.assertEqual(dice, abierta)
        self.assertEqual(self.mundo.raiz("select copa_abierta('luna', %s)", CIERRA), [(False,)])

    def test_fuera_de_sus_dias_no_hay_placa(self):
        self.abre('raiz')
        ana = self.mundo.jugador('Ana')
        self.assertRechaza('no está abierta', self.gana, ana, 'rama')
        self.assertEqual(self.muro()['total'], 0)

    # ------------------------------------------------------------ las placas

    def test_las_placas_van_numeradas_y_no_se_repiten(self):
        self.abre(*TORNEOS)
        ana, beto = self.mundo.jugador('Ana'), self.mundo.jugador('Beto')
        primera = self.gana(ana, 'raiz')
        self.assertEqual([self.gana(beto, 'raiz'), self.gana(ana, 'raiz'), self.gana(ana, 'rama')], [primera + 1, primera, primera + 2])
        self.assertEqual([(placa['numero'] - primera, placa['nombre'], placa['copa'], placa['corona']) for placa in self.muro()['placas']],
                         [(0, 'Ana', 'raiz', False), (1, 'Beto', 'raiz', False), (2, 'Ana', 'rama', False)])

    def test_quien_ya_la_tenia_la_conserva_despues_de_cerrar(self):
        self.abre('raiz')
        ana = self.mundo.jugador('Ana')
        suya = self.gana(ana, 'raiz')
        self.abre()
        self.assertEqual(self.gana(ana, 'raiz'), suya)

    def test_la_corona_es_de_quien_junta_las_tres(self):
        self.abre(*TORNEOS)
        ana, beto = self.mundo.jugador('Ana'), self.mundo.jugador('Beto')
        self.gana(beto, 'raiz')
        for torneo in TORNEOS:
            self.gana(ana, torneo)
        self.assertEqual({placa['nombre']: placa['corona'] for placa in self.muro()['placas']}, {'Ana': True, 'Beto': False})

    def test_si_son_muchas_se_ven_las_primeras_y_las_mas_nuevas(self):
        self.mundo.raiz("insert into auth.users(id) select gen_random_uuid() from generate_series(1, 150)")
        self.mundo.raiz("insert into perfiles(id, nick) select id, 'J' || row_number() over () from auth.users")
        self.mundo.raiz("insert into copa_placas(jugador, torneo) select id, 'raiz' from perfiles")
        muro = self.muro()
        numeros = [placa['numero'] for placa in muro['placas']]
        self.assertEqual((muro['total'], len(numeros), numeros), (150, 120, sorted(numeros)))
        self.assertEqual((numeros[29] - numeros[0], numeros[30] - numeros[29], numeros[-1] - numeros[0]), (29, 31, 149))

    def test_lo_que_no_se_acepta(self):
        self.abre(*TORNEOS)
        ana = self.mundo.jugador('Ana')
        self.assertRechaza('permission denied', self.gana, None, 'raiz')
        self.assertRechaza('permission denied', self.mundo.como, None, "select copa_apoya('isla')")
        for invento in ('luna', '', None, "raiz'; drop table partidas; --"):
            self.assertRechaza('Esa copa no existe', self.gana, ana, invento)
        for tabla in ('copa_placas', 'copa_aficion'):
            for quien in (ana, None):
                self.assertRechaza('permission denied', self.mundo.como, quien, 'select count(*) from ' + tabla)
        self.assertRechaza('permission denied', self.mundo.como, ana, "insert into copa_placas(jugador, torneo) values (auth.uid(), 'raiz')")
        self.assertRechaza('permission denied', self.mundo.como, ana, "select copa_abierta('raiz')")

    def test_quien_tiene_la_cuenta_en_pausa_no_pone_placas(self):
        self.abre(*TORNEOS)
        ana = self.mundo.jugador('Ana')
        self.mundo.raiz("insert into suspensiones(jugador, hasta, motivo) values (%s, now() + interval '1 day', 'prueba')", ana)
        self.assertRechaza('en pausa', self.gana, ana, 'raiz')
        self.mundo.raiz('delete from suspensiones')
        self.assertTrue(self.gana(ana, 'raiz'))

    def test_al_borrar_la_cuenta_se_va_todo_lo_suyo(self):
        self.abre(*TORNEOS)
        ana = self.mundo.jugador('Ana')
        self.gana(ana, 'raiz')
        self.mundo.como(ana, "select copa_apoya('isla')")
        self.mundo.raiz('select mitopia_quita_cuenta(%s)', ana)
        self.assertEqual(self.muro(), {'placas': [], 'total': 0, 'fronda': {}})

    # ------------------------------------------------------------ la Fronda

    def test_la_fronda_cuenta_a_cada_quien_una_vez(self):
        ana, beto = self.mundo.jugador('Ana'), self.mundo.jugador('Beto')
        for quien, tierra in ((ana, 'isla'), (beto, 'draco'), (ana, 'draco'), (ana, 'draco')):
            self.mundo.como(quien, 'select copa_apoya(%s)', tierra)
        self.assertEqual(self.muro()['fronda'], {'draco': 2})
        for invento in ('luna', '', None):
            self.assertRechaza('Esa tierra no existe', self.mundo.como, ana, 'select copa_apoya(%s)', invento)

    # ------------------------------------------------------------ los títulos

    def test_los_titulos_de_la_copa_son_de_quien_la_gano(self):
        una, todas = {'raiz': {'ganada': 1767000000000}, 'rama': {'ganada': 0}}, {torneo: {'ganada': 1767000000000} for torneo in TORNEOS}
        copa, corona = COPA['titulos']['copa'], COPA['titulos']['corona']
        for nombre, torneos, espera in (('Ana', una, [copa]), ('Beto', todas, [copa, corona]), ('Caro', {}, [])):
            quien = self.mundo.jugador(nombre)
            self.mundo.raiz("insert into partidas(id, datos, cuenta) values (%s, %s::jsonb, '{}'::jsonb)", quien, json.dumps({'clasico': {'copa': {'torneos': torneos}}}))
            self.assertEqual(self.mundo.raiz('select mitopia_titulos_de_la_partida(%s)', quien), [(espera,)])

    # ------------------------------------------------------------ se puede correr otra vez

    def test_correrlo_otra_vez_no_cambia_nada(self):
        self.abre(*TORNEOS)
        ana = self.mundo.jugador('Ana')
        self.gana(ana, 'raiz')
        self.mundo.como(ana, "select copa_apoya('isla')")
        antes = self.muro()
        aplica_reglas(REGLAS)
        self.assertEqual(self.muro(), antes)


if __name__ == '__main__':
    unittest.main()
