"""Revisión de las reglas SQL de la versión 33.0 (``supabase/v33.0-puertas-abiertas.sql``), en un Postgres local.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base de pruebas se
crea de nuevo en cada corrida.

Uso:  python3 servidor.py
"""
import pathlib
import sys
import unittest

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

import psycopg2  # noqa: E402  (va después de poner la ruta)

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS = 'v33.0-puertas-abiertas.sql'
DEJA = 'select deja_opinion(%s, %s, %s, %s, %s, %s, %s, %s, %s)'
UNA = ('si', 'mas-o-menos', 'tal-vez', 'El pingüino', 'No vi el botón', 'iphone', 390, ['juega', 'adopta', 'inventado'], '33.0.28.3')
DE_VISITA = None


class PuertasAbiertas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Servidor()
        cls.addClassCleanup(cls.mundo.cierra)

    def setUp(self):
        self.mundo.vacia()
        self.mundo.raiz('truncate opiniones')

    def libre(self, nombre: str) -> bool:
        return self.mundo.como(DE_VISITA, 'select nombre_libre(%s)', nombre)

    def administra(self) -> str:
        quien = self.mundo.jugador('Dueña')
        self.mundo.raiz('insert into admins(id) values (%s)', quien)
        return quien

    def opiniones(self) -> list[dict]:
        return self.mundo.como(self.administra(), 'select adm_opiniones()')

    def test_correrlas_de_nuevo_no_borra_nada(self):
        self.mundo.como(DE_VISITA, DEJA, *UNA)
        aplica_reglas(REGLAS)
        self.assertEqual(len(self.opiniones()), 1)

    def test_el_nombre_de_alguien_no_esta_libre_escrito_como_sea(self):
        self.mundo.jugador('Lucero')
        self.assertEqual([self.libre(n) for n in ('Lucero', ' LUCERO ', 'Lucerito')], [False, False, True])

    def test_los_nombres_del_equipo_tampoco(self):
        self.assertFalse(self.libre('Soporte'))

    def test_una_visita_cuenta_como_le_fue(self):
        self.mundo.como(DE_VISITA, DEJA, *UNA)
        (opinion,) = self.opiniones()
        self.assertEqual({dato: opinion[dato] for dato in ('entendio', 'facil', 'volveria', 'gusto', 'confundio', 'aparato', 'ancho', 'hizo', 'version')},
                         {'entendio': 'si', 'facil': 'mas-o-menos', 'volveria': 'tal-vez', 'gusto': 'El pingüino', 'confundio': 'No vi el botón',
                          'aparato': 'iphone', 'ancho': 390, 'hizo': ['adopta', 'juega'], 'version': '33.0'})

    def test_no_se_guardan_correos_ni_telefonos_ni_enlaces(self):
        self.mundo.como(DE_VISITA, DEJA, *UNA[:3], 'soy ana@correo.com', 'mi cel 55 1234 5678 y https://sitio.com/yo', *UNA[5:])
        (opinion,) = self.opiniones()
        self.assertEqual((opinion['gusto'], opinion['confundio']), ('soy …', 'mi cel … y …'))

    def test_una_respuesta_que_no_existe_no_entra(self):
        with self.assertRaises(psycopg2.Error):
            self.mundo.como(DE_VISITA, DEJA, 'quiza', *UNA[1:])

    def test_cien_al_dia_y_no_mas(self):
        for _ in range(100):
            self.mundo.como(DE_VISITA, DEJA, *UNA)
        with self.assertRaisesRegex(psycopg2.Error, 'Vuelve mañana'):
            self.mundo.como(DE_VISITA, DEJA, *UNA)

    def test_a_los_180_dias_se_borran(self):
        self.mundo.como(DE_VISITA, DEJA, *UNA)
        self.mundo.como(DE_VISITA, DEJA, *UNA)
        self.mundo.raiz("update opiniones set creada = now() - interval '181 days' where id = (select min(id) from opiniones)")
        [(horario, borra)] = self.mundo.raiz("select schedule, command from cron.job where jobname = 'mitopia-opiniones'")
        self.assertEqual(horario, '0 9 * * *')
        self.mundo.raiz(borra)
        self.assertEqual(self.mundo.raiz('select count(*) from opiniones'), [(1,)])

    def test_solo_la_administracion_las_lee_y_las_quita(self):
        self.mundo.como(DE_VISITA, DEJA, *UNA)
        alguien = self.mundo.jugador('Alguien')
        for quien in (DE_VISITA, alguien):
            for pide in ('select adm_opiniones()', 'select adm_opinion_quitar(1)', 'select count(*) from opiniones', 'delete from opiniones'):
                with self.subTest(quien=quien, pide=pide), self.assertRaises(psycopg2.Error):
                    self.mundo.como(quien, pide)
        duena = self.administra()
        (opinion,) = self.mundo.como(duena, 'select adm_opiniones()')
        self.mundo.como(duena, 'select adm_opinion_quitar(%s)', opinion['id'])
        self.assertEqual(self.mundo.como(duena, 'select adm_opiniones()'), [])


if __name__ == '__main__':
    unittest.main()
