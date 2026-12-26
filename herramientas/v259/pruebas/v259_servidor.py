"""Revisión de v25.9 · el servidor separa las marcas «con talento» y «sin talento».

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y juega partidas como las juega el sitio:
abre la sesión, deja pasar un minuto y registra la marca con el talento que contó.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256). La base
de pruebas se crea de nuevo en cada corrida.

Uso:  python3 v259_servidor.py
"""
import pathlib
import sys
import unittest

import psycopg2
import psycopg2.extras

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva, supabase_falso  # noqa: E402  (va después de poner la ruta)

REGLAS_DE_TALENTOS = 'v25.9-talentos.sql'
UN_MINUTO_JUGADO = "interval '60 seconds'"      # con un minuto el servidor acepta hasta 11,000 puntos
SIN_TALENTO = ''


class Servidor:
    """La base de pruebas: quién pregunta (su ``auth.uid()``) y con qué permisos."""

    def __init__(self):
        self.db = psycopg2.connect(supabase_falso.DSN)

    def cierra(self) -> None:
        self.db.close()

    def raiz(self, sql: str, *argumentos) -> list:
        """Como dueño de la base, sin las reglas de seguridad: para preparar el escenario y para mirar el resultado."""
        with self.db.cursor() as cursor:
            cursor.execute(sql, argumentos)
            filas = cursor.fetchall() if cursor.description else []
        self.db.commit()
        return filas

    def como(self, jugador: str | None, sql: str, *argumentos):
        """Como lo pide el sitio: con la sesión de ``jugador`` (o sin sesión, si es ``None``). Devuelve el primer valor."""
        try:
            with self.db.cursor() as cursor:
                cursor.execute('set local role %s' % ('authenticated' if jugador else 'anon'))
                cursor.execute("select set_config('request.jwt.claim.sub', %s, true)", (jugador or '',))
                cursor.execute(sql, argumentos)
                fila = cursor.fetchone() if cursor.description else None
            self.db.commit()
            return fila[0] if fila else None
        except psycopg2.Error:
            self.db.rollback()
            raise

    def jugador(self, nombre: str) -> str:
        """Crea una cuenta con su perfil y devuelve su id."""
        (quien,), = self.raiz('insert into auth.users(id) values (gen_random_uuid()) returning id::text')
        self.como(quien, 'insert into perfiles(id, nick) values (auth.uid(), %s)', nombre)
        return quien

    def juega(self, jugador: str, juego: str, puntos: int, talento: str | None = SIN_TALENTO) -> dict:
        """Una partida completa. Con ``talento=None`` registra como las páginas de antes, sin decir el talento."""
        sesion = self.como(jugador, 'select iniciar_juego(%s)', juego)
        self.raiz('update juegos_sesiones set inicio = now() - %s where id = %%s' % UN_MINUTO_JUGADO, sesion)
        if talento is None:
            return self.como(jugador, 'select registrar_record(%s, %s)', sesion, puntos)
        return self.como(jugador, 'select registrar_record(%s, %s, %s)', sesion, puntos, talento)

    def marcas(self, tabla: str, jugador: str, juego: str) -> dict:
        """Las marcas de un jugador en un juego: {talento: puntos}."""
        return dict(self.raiz('select talento, puntos from %s where jugador = %%s and juego = %%s' % tabla, jugador, juego))

    def vacia(self) -> None:
        """Quita cuentas, marcas y retos: cada prueba arma su propio escenario."""
        self.raiz('truncate public.perfiles, public.admins cascade')
        self.raiz('delete from auth.users')


class MarcasDeAntes(unittest.TestCase):
    """Lo que ya estaba guardado antes de la v25.9 sigue ahí, como marcas sin talento."""

    @classmethod
    def setUpClass(cls):
        base_nueva(salvo=(REGLAS_DE_TALENTOS,))
        cls.servidor = Servidor()
        cls.ana = cls.servidor.jugador('Ana')
        cls.servidor.raiz("insert into records(jugador, juego, puntos) values (%s, 'trineo', 700)", cls.ana)
        cls.servidor.raiz("insert into records_semana(jugador, juego, semana, puntos) values (%s, 'trineo', mitopia_semana(), 650)", cls.ana)
        aplica_reglas(REGLAS_DE_TALENTOS)

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def test_las_marcas_de_antes_quedan_sin_talento(self):
        self.assertEqual(self.servidor.marcas('records', self.ana, 'trineo'), {SIN_TALENTO: 700})
        self.assertEqual(self.servidor.marcas('records_semana', self.ana, 'trineo'), {SIN_TALENTO: 650})

    def test_correr_las_reglas_otra_vez_no_pierde_nada(self):
        self.servidor.juega(self.ana, 'nado', 300, 'aletas')
        aplica_reglas(REGLAS_DE_TALENTOS)
        self.assertEqual(self.servidor.marcas('records', self.ana, 'trineo'), {SIN_TALENTO: 700})
        self.assertEqual(self.servidor.marcas('records', self.ana, 'nado'), {'aletas': 300})
        self.assertTrue(self.servidor.juega(self.ana, 'nado', 350, 'aletas')['nuevo'])


class ConYSinTalento(unittest.TestCase):
    """Las reglas nuevas: registrar, tablas, torneo, retos y Centro de mando."""

    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.ana, self.beto, self.caro = (self.servidor.jugador(nombre) for nombre in ('Ana', 'Beto', 'Caro'))

    def administra(self, jugador: str) -> None:
        self.servidor.raiz('insert into admins(id) values (%s)', jugador)

    # ---- registrar ----

    def test_la_pagina_de_antes_registra_sin_talento(self):
        resultado = self.servidor.juega(self.ana, 'trineo', 500, talento=None)
        self.assertTrue(resultado['ok'])
        self.assertEqual(self.servidor.marcas('records', self.ana, 'trineo'), {SIN_TALENTO: 500})

    def test_cada_categoria_guarda_su_propia_marca(self):
        servidor = self.servidor
        self.assertEqual(servidor.juega(self.ana, 'trineo', 500)['talento'], SIN_TALENTO)
        con_talento = servidor.juega(self.ana, 'trineo', 900, 'alas')
        self.assertEqual((con_talento['talento'], con_talento['nuevo'], con_talento['semana']), ('alas', True, True))
        self.assertFalse(servidor.juega(self.ana, 'trineo', 400)['nuevo'], 'una marca más baja no es récord')
        self.assertTrue(servidor.juega(self.ana, 'trineo', 950, 'alas')['nuevo'])
        for tabla in ('records', 'records_semana'):
            self.assertEqual(servidor.marcas(tabla, self.ana, 'trineo'), {SIN_TALENTO: 500, 'alas': 950}, tabla)

    def test_un_talento_inventado_se_rechaza(self):
        with self.assertRaisesRegex(psycopg2.Error, 'Talento inválido'):
            self.servidor.juega(self.ana, 'trineo', 500, 'trampa')
        self.assertEqual(self.servidor.marcas('records', self.ana, 'trineo'), {})

    def test_nadie_escribe_marcas_por_fuera(self):
        with self.assertRaises(psycopg2.Error):
            self.servidor.como(self.ana, "insert into records(jugador, juego, talento, puntos) values (auth.uid(), 'trineo', 'alas', 9999)")
        sesion = self.servidor.como(self.ana, "select iniciar_juego('trineo')")
        with self.assertRaises(psycopg2.Error):
            self.servidor.como(None, 'select registrar_record(%s, 100, %s)', sesion, 'alas')

    # ---- tabla de la semana ----

    def test_la_tabla_de_la_semana_es_por_categoria(self):
        servidor = self.servidor
        servidor.juega(self.ana, 'trineo', 500)
        servidor.juega(self.beto, 'trineo', 300)
        servidor.juega(self.beto, 'trineo', 900, 'alas')
        servidor.juega(self.caro, 'trineo', 1200, 'alas')

        sin_talento = servidor.como(self.beto, "select tabla_semanal('trineo')")
        self.assertEqual([(fila['nick'], fila['puntos']) for fila in sin_talento['tabla']], [('Ana', 500), ('Beto', 300)])
        self.assertEqual(sin_talento['yo'], {'lugar': 2, 'puntos': 300})

        con_talento = servidor.como(self.beto, "select tabla_semanal('trineo', true)")
        self.assertEqual([(fila['nick'], fila['puntos']) for fila in con_talento['tabla']], [('Caro', 1200), ('Beto', 900)])
        self.assertEqual(con_talento['yo'], {'lugar': 2, 'puntos': 900})
        self.assertIsNone(servidor.como(self.ana, "select tabla_semanal('trineo', true)")['yo'], 'Ana no jugó con talento')

    # ---- torneo por tierra ----

    def test_el_torneo_mide_cada_marca_contra_las_de_su_categoria(self):
        servidor = self.servidor
        juego = servidor.raiz("select torneo_tierra(mitopia_semana())->'juegos'->>0")[0][0]
        dani = servidor.jugador('Dani')
        servidor.juega(self.ana, juego, 500)                 # la mejor sin talento: 1000 puntos de torneo
        servidor.juega(self.ana, juego, 600, 'memoria')      # con talento le daría 600: no le baja lo que ya tiene
        servidor.juega(self.beto, juego, 250)                # la mitad de la mejor sin talento
        servidor.juega(self.caro, juego, 1000, 'memoria')    # la mejor de todas
        servidor.juega(dani, juego, 800, 'memoria')          # con talento se mide contra la mejor de todas

        del_torneo = dict(servidor.raiz('select jugador::text, puntos from mitopia_torneo_tabla(mitopia_semana())'))
        self.assertEqual(del_torneo, {self.ana: 1000, self.beto: 500, self.caro: 1000, dani: 800})
        juegos = dict(servidor.raiz('select jugador::text, juegos from mitopia_torneo_tabla(mitopia_semana())'))
        self.assertEqual(juegos[self.ana], 1, 'dos categorías del mismo juego cuentan como un juego')

        semana = servidor.como(self.beto, 'select torneo_semana()')
        self.assertEqual(semana['jugadores'], 4)
        self.assertEqual(semana['yo']['puntos'], 500)

    # ---- retos ----

    def test_un_reto_se_lanza_y_se_gana_sin_talento(self):
        servidor = self.servidor
        servidor.juega(self.ana, 'trineo', 500)
        servidor.juega(self.ana, 'trineo', 2000, 'alas')
        self.assertEqual(servidor.como(self.ana, "select reto_lanzar(%s, 'trineo')", self.beto)['meta'], 500,
                         'la meta es la marca sin talento, no la mejor con talento')

        self.assertEqual(servidor.juega(self.beto, 'trineo', 900, 'alas')['retos'], 0, 'con talento no se gana el reto')
        self.assertEqual(servidor.raiz('select estado from retos')[0][0], 'abierto')
        self.assertEqual(servidor.juega(self.beto, 'trineo', 600)['retos'], 1)
        self.assertEqual(servidor.raiz('select estado, logrado from retos')[0], ('ganado', 600))

    def test_sin_marca_sin_talento_no_hay_reto(self):
        self.servidor.juega(self.caro, 'trineo', 900, 'alas')
        with self.assertRaisesRegex(psycopg2.Error, 'sin talento'):
            self.servidor.como(self.caro, "select reto_lanzar(%s, 'trineo')", self.ana)

    # ---- Centro de mando ----

    def test_el_centro_de_mando_ve_la_categoria_de_cada_marca(self):
        servidor = self.servidor
        self.administra(self.ana)
        servidor.juega(self.beto, 'trineo', 500)
        servidor.juega(self.beto, 'trineo', 900, 'alas')
        servidor.juega(self.caro, 'trineo', 700)

        lista = servidor.como(self.ana, 'select adm_records()')
        self.assertEqual([(fila['nick'], fila['talento'], fila['lugar']) for fila in lista],
                         [('Caro', SIN_TALENTO, 1), ('Beto', SIN_TALENTO, 2), ('Beto', 'alas', 1)])

        ficha = servidor.como(self.ana, 'select adm_jugador(%s)', self.beto)
        self.assertEqual([(marca['talento'], marca['puntos']) for marca in ficha['records']], [('alas', 900), (SIN_TALENTO, 500)])

        de_trineo, = [juego for juego in servidor.como(self.ana, 'select adm_resumen()')['juegos'] if juego['juego'] == 'trineo']
        self.assertEqual(de_trineo['jugadores'], 2, 'Beto tiene dos marcas pero es un jugador')

    def test_el_centro_de_mando_quita_una_categoria_o_las_dos(self):
        servidor = self.servidor
        self.administra(self.ana)
        for juego in ('trineo', 'lava'):
            servidor.juega(self.beto, juego, 500)
            servidor.juega(self.beto, juego, 900, 'alas' if juego == 'trineo' else 'zancada')

        quitada = servidor.como(self.ana, "select adm_borrar_record(%s, 'trineo', 'alas')", self.beto)
        self.assertEqual(quitada, {'ok': True, 'quitados': 1})
        self.assertEqual(servidor.marcas('records', self.beto, 'trineo'), {SIN_TALENTO: 500})

        self.assertEqual(servidor.como(self.ana, "select adm_borrar_record(%s, 'lava')", self.beto), {'ok': True, 'quitados': 2})
        self.assertEqual(servidor.marcas('records', self.beto, 'lava'), {})
        self.assertEqual(servidor.como(self.ana, "select adm_borrar_record(%s, 'lava')", self.beto), {'ok': False, 'quitados': 0})

    def test_solo_la_administracion_usa_el_centro_de_mando(self):
        for consulta in ('select adm_records()', 'select adm_resumen()'):
            with self.assertRaisesRegex(psycopg2.Error, 'Solo la administración'):
                self.servidor.como(self.beto, consulta)
        with self.assertRaisesRegex(psycopg2.Error, 'Solo la administración'):
            self.servidor.como(self.beto, "select adm_borrar_record(%s, 'trineo')", self.ana)


if __name__ == '__main__':
    unittest.main(verbosity=2)
