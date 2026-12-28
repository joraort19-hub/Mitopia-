"""Revisión de las pociones y los títulos en el servidor (``supabase/v29.0-pociones.sql``), en un Postgres local.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base de pruebas se
crea de nuevo en cada corrida.

Uso:  python3 pociones_servidor.py
"""
import json
import pathlib
import re
import sys
import time
import unittest

import psycopg2

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS = 'v29.0-pociones.sql'
HORA = 3600
LA_CAPA_BIEN_MEDIDA = 24 * HORA * 1.35
ZONA = 360                                          # la de México


class Mundo(Servidor):
    """La base de pruebas con lo que hace el Mundo vivo."""

    def con_mundo(self, nombre: str, **clasico) -> str:
        """Un jugador con su partida guardada en la nube y su mundo ya pasado al servidor."""
        quien = self.jugador(nombre)
        self.raiz("insert into partidas(id, datos, cuenta) values (%s, %s::jsonb, '{}'::jsonb)", quien, json.dumps({'inv': {}, 'coins': 100, 'clasico': clasico}))
        self.como(quien, "select mundo_migrar('{}'::jsonb, %s)", ZONA)
        return quien

    def con_tonico(self, nombre: str, cual: str, tierra: str = '', dura: float = HORA) -> str:
        return self.con_mundo(nombre, pociones=tomada(cual, tierra, dura))

    def hace(self, quien: str, accion: str, con: str = '') -> dict:
        return self.como(quien, 'select mundo_accion(%s, %s, %s)', accion, con, ZONA)

    def quedan(self, quien: str) -> float:
        """Los segundos que le quedan al tónico, según el servidor."""
        (segundos,), = self.raiz("select extract(epoch from (pociones->'tonico'->>'hasta')::timestamptz - now()) from mundo_jugador where jugador = %s", quien)
        return float(segundos)

    def tierras(self) -> tuple[str, str]:
        """Dos tierras donde ahora no es la hora dorada ni hay fiesta: así solo cuenta lo que hagan las pociones."""
        libres = [tierra for tierra, in self.raiz('''
            select k from unnest(mitopia_tierras()) k, mitopia_local(%s) l
            where extract(hour from l)::int <> mitopia_hora_dorada(l::date, k) and coalesce(mitopia_fiesta(l::date)->>'k', '') <> k''', ZONA)]
        return libres[0], libres[1]


def tomada(cual: str, tierra: str = '', dura: float = HORA) -> dict:
    """Lo que la partida guarda de un tónico que hace efecto."""
    return {'activas': {'tonico': {'p': cual, 'desde': int(time.time() * 1000), 'hasta': int((time.time() + dura) * 1000), **({'t': tierra} if tierra else {})}}}


class PocionesEnElServidor(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Mundo()
        cls.una, cls.otra = cls.mundo.tierras()

    @classmethod
    def tearDownClass(cls):
        cls.mundo.cierra()

    def setUp(self):
        self.mundo.vacia()

    def assertRechaza(self, mensaje: str, hace, *argumentos):
        with self.assertRaises(psycopg2.Error) as fallo:
            hace(*argumentos)
        self.assertIn(mensaje, str(fallo.exception))

    # ------------------------------------------------------------ sin pociones, todo sigue igual

    def test_sin_pociones_la_fama_es_la_de_siempre(self):
        ana = self.mundo.con_mundo('Ana')
        visita = self.mundo.hace(ana, 'visita', self.una)
        self.assertEqual((visita['fama'], visita['doble'], visita['mp']), (10, False, 0))
        self.assertEqual(self.mundo.hace(ana, 'juego', 'trineo')['fama'] % 6, 0)

    def test_se_puede_correr_varias_veces(self):
        def definicion():
            return self.mundo.raiz("select pg_get_functiondef('public.mundo_accion(text,text,integer)'::regprocedure)")
        antes = definicion()
        aplica_reglas(REGLAS)
        self.assertEqual(definicion(), antes)

    # ------------------------------------------------------------ Capa al Viento

    def test_la_capa_dobla_la_fama(self):
        ana = self.mundo.con_tonico('Ana', 'capa')
        self.mundo.hace(ana, 'pocion', 'capa')
        self.assertEqual(self.mundo.hace(ana, 'visita', self.una)['fama'], 20)
        self.assertEqual(self.mundo.hace(ana, 'visita', self.una).get('fama'), None)          # una sola vez al día, con capa o sin ella

    def test_la_capa_se_acaba(self):
        ana = self.mundo.con_tonico('Ana', 'capa')
        self.mundo.hace(ana, 'pocion', 'capa')
        self.mundo.raiz("update mundo_jugador set pociones = jsonb_set(pociones, '{tonico,hasta}', to_jsonb(now() - interval '1 second'))")
        self.assertEqual(self.mundo.hace(ana, 'visita', self.una)['fama'], 10)

    def test_no_dura_mas_de_lo_que_puede_durar(self):
        ana = self.mundo.con_tonico('Ana', 'capa', dura=90 * 24 * HORA)
        self.mundo.hace(ana, 'pocion', 'capa')
        self.assertAlmostEqual(self.mundo.quedan(ana), LA_CAPA_BIEN_MEDIDA, delta=60)

    def test_repetir_el_aviso_no_alarga_nada(self):
        ana = self.mundo.con_tonico('Ana', 'capa')
        self.mundo.hace(ana, 'pocion', 'capa')
        self.mundo.raiz('update partidas set datos = datos || %s::jsonb where id = %s', json.dumps({'clasico': {'pociones': tomada('capa', dura=20 * HORA)}}), ana)
        self.assertTrue(self.mundo.hace(ana, 'pocion', 'capa')['ok'])
        self.assertAlmostEqual(self.mundo.quedan(ana), HORA, delta=60)

    # ------------------------------------------------------------ Eclipse Dorado

    def test_el_eclipse_pone_la_hora_dorada_en_su_tierra_y_en_ninguna_otra(self):
        ana = self.mundo.con_tonico('Ana', 'eclipse', self.una)
        self.mundo.hace(ana, 'pocion', 'eclipse:' + self.una)
        aqui, alla = self.mundo.hace(ana, 'visita', self.una), self.mundo.hace(ana, 'visita', self.otra)
        self.assertEqual((aqui['fama'], aqui['mp'], aqui['avisos'][0]['t']), (20, 2000, 'propina'))
        self.assertEqual((alla['fama'], alla['mp']), (10, 0))

    def test_un_tonico_quita_al_otro(self):
        ana = self.mundo.con_tonico('Ana', 'capa')
        self.mundo.hace(ana, 'pocion', 'capa')
        self.mundo.raiz('update partidas set datos = datos || %s::jsonb where id = %s', json.dumps({'clasico': {'pociones': tomada('eclipse', self.una)}}), ana)
        self.mundo.hace(ana, 'pocion', 'eclipse:' + self.una)
        self.assertEqual(self.mundo.hace(ana, 'visita', self.otra)['fama'], 10)
        self.assertEqual(self.mundo.hace(ana, 'visita', self.una)['fama'], 20)

    # ------------------------------------------------------------ lo que no se acepta

    def test_solo_se_anota_lo_que_dice_la_partida_guardada(self):
        ana = self.mundo.con_tonico('Ana', 'eclipse', self.una)
        for lo_que_pide in ('capa', 'eclipse:' + self.otra):
            self.assertRechaza('no está haciendo efecto', self.mundo.hace, ana, 'pocion', lo_que_pide)
        beto = self.mundo.con_mundo('Beto')
        self.assertRechaza('no está haciendo efecto', self.mundo.hace, beto, 'pocion', 'capa')

    def test_no_se_inventan_pociones(self):
        ana = self.mundo.con_tonico('Ana', 'capa')
        for invento in ('', 'savia', 'capa:' + self.una, 'eclipse', 'eclipse:luna', "capa'; drop table partidas; --"):
            self.assertRechaza('Esa poción no existe', self.mundo.hace, ana, 'pocion', invento)

    def test_los_ayudantes_no_se_llaman_desde_afuera(self):
        ana = self.mundo.con_mundo('Ana')
        self.assertRechaza('permission denied', self.mundo.como, ana, 'select mitopia_titulos_de_la_partida(auth.uid())')

    # ------------------------------------------------------------ los títulos que se ganan en la partida

    def test_los_titulos_del_album_y_de_la_botica(self):
        ana = self.mundo.con_mundo('Ana', secretos={'tesoros': {'aurora': '2026-12-1'}}, pociones={'rep': 95})
        for suyo in ('Amistad de la Aurora', 'Alquimista de la Botica', 'Gran alquimista de la Botica', ''):
            self.assertEqual(self.mundo.hace(ana, 'titulo', suyo)['estado']['tit'], suyo)
        for ajeno in ('Leyenda del caldero', 'Manos de Cempasúchil', 'Cronista de Mitopía', 'Quien mande'):
            self.assertRechaza('Ese título todavía no es tuyo', self.mundo.hace, ana, 'titulo', ajeno)

    def test_los_titulos_son_los_mismos_que_escribe_el_sitio(self):
        def lee(ruta):
            return json.loads((HERRAMIENTAS / ruta).read_text(encoding='utf-8'))
        del_album = {tierra: datos['titulo'] for tierra, datos in lee('secretos/datos/tierras.json').items()}
        de_la_botica = re.findall(r"\[(\d+), '([^']+)'\]", (HERRAMIENTAS / 'portal/src/pociones/en-el-mundo.js').read_text(encoding='utf-8'))
        self.assertEqual(len(de_la_botica), 3)
        todo = self.mundo.con_mundo('Todo', secretos={'tesoros': dict.fromkeys(del_album, 1), 'fin': 1}, pociones={'rep': 999})
        (ganados,), = self.mundo.raiz('select mitopia_titulos_de_la_partida(%s)', todo)
        self.assertEqual(sorted(ganados), sorted([*del_album.values(), lee('secretos/datos/epilogo.json')['tituloDelJugador'], *(titulo for _, titulo in de_la_botica)]))
        for desde, titulo in de_la_botica:
            for reputacion, lo_tiene in ((int(desde), True), (int(desde) - 1, False)):
                self.mundo.vacia()
                quien = self.mundo.con_mundo('Ana', pociones={'rep': reputacion})
                (ganados,), = self.mundo.raiz('select mitopia_titulos_de_la_partida(%s)', quien)
                self.assertEqual(titulo in ganados, lo_tiene)


if __name__ == '__main__':
    unittest.main()
