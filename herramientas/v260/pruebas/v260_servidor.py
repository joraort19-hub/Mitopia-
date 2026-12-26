"""Revisión de v26.0 · el servidor repite cada Escalada del Gran Árbol y lleva la tabla del día.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y registra escaladas como las registra el
sitio: abre la sesión, deja pasar el tiempo que duró y manda el registro de pisos y mejoras.

Además compara al servidor con el juego: ``escaladas_al_azar.mjs`` juega cientos de escaladas con las reglas del
juego (``herramientas/juegos3d/src/escalada/reglas.js``) y el servidor debe sacar los mismos puntos de cada una.

Necesita psycopg2, Node y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256).
La base de pruebas se crea de nuevo en cada corrida.

Uso:  python3 v260_servidor.py
"""
import json
import pathlib
import subprocess
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
HERRAMIENTAS = AQUI.parents[1]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import SIN_TALENTO, Servidor  # noqa: E402

REGLAS_DE_LA_ESCALADA = 'v26.0-escalada.sql'
ESCALADAS_AL_AZAR = 300
LOGRADO, FALLADO = [1, 0], [0, 0]

# Una escalada corta y completa: tres pisos fallados. Y una buena, de 9 pisos, con sus dos mejoras:
# el escudo para el fallo del piso 4 y el doble premio vale en los pisos 7, 8 y 9.
TRES_FALLOS = {'pisos': [FALLADO, FALLADO, FALLADO], 'mejoras': []}
NUEVE_PISOS = {'pisos': [[1, 5], [1, 0], [1, 15], FALLADO, [1, 3], FALLADO, [1, 2], FALLADO, FALLADO], 'mejoras': ['escudo', 'doble']}
PUNTOS_DE_NUEVE_PISOS = 150 + 100 + 250 + 130 + 2 * 120
UNA_HORA = 3600


def con(registro: dict, **cambios) -> dict:
    """El mismo registro con algo cambiado."""
    return {**registro, **cambios}


class ServidorDeEscaladas(Servidor):
    def escala(self, jugador: str, registro, segundos: float = 600) -> dict:
        """Una escalada completa que duró ``segundos``."""
        sesion = self.como(jugador, "select iniciar_juego('escalada')")
        self.raiz("update juegos_sesiones set inicio = now() - make_interval(secs => %s) where id = %s", segundos, sesion)
        return self.como(jugador, 'select escalada_registrar(%s, %s::jsonb)', sesion, json.dumps(registro))

    def escalada_de_ayer(self, jugador: str, puntos: int, pisos: int) -> str:
        """Deja guardada una escalada del día anterior (no se puede jugar ayer) y devuelve ese día."""
        (ayer,), = self.raiz('insert into escaladas(jugador, dia, puntos, pisos) values (%s, mitopia_hoy() - 1, %s, %s) returning dia::text', jugador, puntos, pisos)
        return ayer

    def repite(self, registro) -> tuple:
        """(puntos, pisos, segundos mínimos) que el servidor saca de un registro; puntos ``None`` si no vale."""
        (fila,) = self.raiz('select puntos, pisos, segundos_minimos from escalada_repite(%s::jsonb)', json.dumps(registro))
        return fila

    def tabla(self, jugador: str | None = None, dia: str | None = None) -> dict:
        return self.como(jugador, 'select escalada_tabla(%s)', dia)

    def alertas(self, jugador: str) -> list:
        return [detalle for (detalle,) in self.raiz("select detalle from alertas where jugador = %s and tipo = 'record' order by id", jugador)]


class ConServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.servidor = ServidorDeEscaladas()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.ana, self.beto, self.caro = (self.servidor.jugador(nombre) for nombre in ('Ana', 'Beto', 'Caro'))


class RepetirUnaEscalada(ConServidor):
    """El servidor saca los puntos del registro con las mismas reglas del juego."""

    def test_el_servidor_y_el_juego_dan_los_mismos_puntos(self):
        salida = subprocess.run(['node', str(AQUI / 'escaladas_al_azar.mjs'), str(ESCALADAS_AL_AZAR)], capture_output=True, text=True, check=True).stdout
        escaladas = json.loads(salida)
        self.assertEqual(len(escaladas), ESCALADAS_AL_AZAR)
        self.assertTrue(any(len(e['registro']['pisos']) == 200 for e in escaladas), 'la muestra debe traer escaladas que llegan al piso 200')
        for escalada in escaladas:
            puntos, pisos, _ = self.servidor.repite(escalada['registro'])
            self.assertEqual((puntos, pisos), (escalada['puntos'], escalada['pisos']), escalada['registro'])

    def test_una_escalada_de_nueve_pisos(self):
        puntos, pisos, minimo = self.servidor.repite(NUEVE_PISOS)
        self.assertEqual((puntos, pisos), (PUNTOS_DE_NUEVE_PISOS, 5))
        self.assertGreater(minimo, 9 * 3)

    def test_un_registro_que_no_sale_de_una_escalada_no_vale(self):
        pisos, mejoras = NUEVE_PISOS['pisos'], NUEVE_PISOS['mejoras']
        imposibles = {
            'sin terminar (dos fallos)': con(TRES_FALLOS, pisos=[FALLADO, FALLADO]),
            'sigue después del tercer fallo': con(TRES_FALLOS, pisos=[FALLADO, FALLADO, FALLADO, LOGRADO], mejoras=['doble']),
            'le falta una mejora': con(NUEVE_PISOS, mejoras=mejoras[:1]),
            'le sobra una mejora': con(NUEVE_PISOS, mejoras=mejoras + ['doble']),
            'una mejora inventada': con(NUEVE_PISOS, mejoras=['escudo', 'triple']),
            'sobran más segundos que el tope': con(NUEVE_PISOS, pisos=[[1, 16]] + pisos[1:]),
            'un piso fallado con segundos de sobra': con(TRES_FALLOS, pisos=[[0, 5], FALLADO, FALLADO]),
            'un piso con decimales': con(NUEVE_PISOS, pisos=[[1, 2.5]] + pisos[1:]),
            'un piso con un resultado que no existe': con(NUEVE_PISOS, pisos=[[2, 0]] + pisos[1:]),
            'un piso con segundos negativos': con(NUEVE_PISOS, pisos=[[1, -3]] + pisos[1:]),
            'un piso que no es una pareja': con(TRES_FALLOS, pisos=[[0], FALLADO, FALLADO]),
            'sin pisos': con(TRES_FALLOS, pisos=[]),
            'los pisos no son una lista': con(TRES_FALLOS, pisos='todos'),
            'sin mejoras': {'pisos': TRES_FALLOS['pisos']},
            'más de 200 pisos': {'pisos': [LOGRADO] * 201, 'mejoras': ['escudo'] * 66},
            'no es un registro': [1, 2, 3],
        }
        for caso, registro in imposibles.items():
            with self.subTest(caso):
                self.assertIsNone(self.servidor.repite(registro)[0])

    def test_el_escudo_guarda_hasta_dos_y_el_doble_dura_tres_pisos(self):
        # Tres escudos elegidos, pero solo se guardan dos: el tercer fallo sin escudo ya cuenta.
        guardados = {'pisos': [LOGRADO] * 9 + [FALLADO] * 5, 'mejoras': ['escudo', 'escudo', 'escudo', 'tiempo']}
        self.assertEqual(self.servidor.repite(guardados)[:2], (900, 9))
        # El doble de antes del piso 4 vale en los pisos 4, 5 y 6; el 7 ya no.
        doble = {'pisos': [LOGRADO] * 7 + [FALLADO] * 3, 'mejoras': ['doble', 'tiempo', 'tiempo']}
        self.assertEqual(self.servidor.repite(doble)[:2], (300 + 3 * 200 + 100, 7))


class RegistrarUnaEscalada(ConServidor):
    """Guardar la mejor del día, la marca de siempre y lo que no se acepta."""

    def test_la_primera_del_dia_entra_y_solo_una_mejor_la_reemplaza(self):
        primera = self.servidor.escala(self.ana, NUEVE_PISOS)
        self.assertEqual((primera['ok'], primera['puntos'], primera['pisos'], primera['mejor_del_dia'], primera['nuevo']), (True, PUNTOS_DE_NUEVE_PISOS, 5, True, True))
        peor = self.servidor.escala(self.ana, TRES_FALLOS)
        self.assertEqual((peor['ok'], peor['puntos'], peor['mejor_del_dia'], peor['nuevo']), (True, 0, False, False))
        self.assertEqual(self.servidor.raiz('select puntos, pisos from escaladas where jugador = %s', self.ana), [(PUNTOS_DE_NUEVE_PISOS, 5)])
        self.assertEqual(self.servidor.marcas('records', self.ana, 'escalada'), {SIN_TALENTO: PUNTOS_DE_NUEVE_PISOS})
        self.assertEqual(self.servidor.marcas('records_semana', self.ana, 'escalada'), {SIN_TALENTO: PUNTOS_DE_NUEVE_PISOS})

    def test_cuenta_para_el_dia_de_mitopia_en_que_empezo(self):
        """Una escalada de hora y media: si en medio dio la medianoche del centro de México, es la de ayer."""
        (al_empezar,), = self.servidor.raiz("select ((now() - interval '90 minutes') at time zone 'America/Mexico_City')::date::text")
        self.assertEqual(self.servidor.escala(self.ana, NUEVE_PISOS, segundos=90 * 60)['dia'], al_empezar)

    def test_la_de_ayer_no_estorba_a_la_de_hoy(self):
        self.servidor.escalada_de_ayer(self.ana, 5000, 30)
        hoy = self.servidor.escala(self.ana, TRES_FALLOS)
        self.assertEqual((hoy['mejor_del_dia'], hoy['nuevo']), (True, True))
        (cuantos,), = self.servidor.raiz('select count(*) from escaladas where jugador = %s', self.ana)
        self.assertEqual(cuantos, 2)

    def test_una_sesion_sirve_una_sola_vez_y_solo_a_su_dueno(self):
        sesion = self.servidor.como(self.ana, "select iniciar_juego('escalada')")
        self.servidor.raiz("update juegos_sesiones set inicio = now() - interval '10 minutes' where id = %s", sesion)
        registro = json.dumps(TRES_FALLOS)
        self.assertEqual(self.servidor.como(self.beto, 'select escalada_registrar(%s, %s::jsonb)', sesion, registro), {'ok': False, 'motivo': 'sesion'})
        self.assertTrue(self.servidor.como(self.ana, 'select escalada_registrar(%s, %s::jsonb)', sesion, registro)['ok'])
        self.assertEqual(self.servidor.como(self.ana, 'select escalada_registrar(%s, %s::jsonb)', sesion, registro), {'ok': False, 'motivo': 'sesion'})

    def test_la_sesion_de_otro_juego_no_sirve(self):
        sesion = self.servidor.como(self.ana, "select iniciar_juego('trineo')")
        self.servidor.raiz("update juegos_sesiones set inicio = now() - interval '10 minutes' where id = %s", sesion)
        self.assertEqual(self.servidor.como(self.ana, 'select escalada_registrar(%s, %s::jsonb)', sesion, json.dumps(TRES_FALLOS)), {'ok': False, 'motivo': 'sesion'})

    def test_la_escalada_no_se_registra_como_un_juego_cualquiera(self):
        """Por `registrar_record` cualquiera podría mandar los puntos que quisiera: ahí la Escalada no entra."""
        resultado = self.servidor.juega(self.ana, 'escalada', 9000)
        self.assertEqual(resultado, {'ok': False, 'motivo': 'imposible'})
        self.assertEqual(self.servidor.marcas('records', self.ana, 'escalada'), {})
        self.assertEqual(len(self.servidor.alertas(self.ana)), 1)

    def test_un_registro_imposible_deja_una_alerta_y_no_guarda_nada(self):
        resultado = self.servidor.escala(self.ana, con(NUEVE_PISOS, mejoras=['escudo']))
        self.assertEqual(resultado, {'ok': False, 'motivo': 'imposible'})
        self.assertEqual(self.servidor.raiz('select count(*) from escaladas'), [(0,)])
        self.assertEqual([alerta['juego'] for alerta in self.servidor.alertas(self.ana)], ['escalada'])

    def test_una_escalada_mas_rapida_de_lo_posible_no_entra(self):
        _, _, minimo = self.servidor.repite(NUEVE_PISOS)
        self.assertEqual(self.servidor.escala(self.ana, NUEVE_PISOS, segundos=float(minimo) - 2), {'ok': False, 'motivo': 'imposible'})
        self.assertTrue(self.servidor.escala(self.ana, NUEVE_PISOS, segundos=float(minimo) + 2)['ok'])
        self.assertEqual(self.servidor.escala(self.beto, NUEVE_PISOS, segundos=2 * UNA_HORA + 60), {'ok': False, 'motivo': 'imposible'})
        self.assertEqual(len(self.servidor.alertas(self.ana)), 1)

    def test_un_registro_enorme_no_entra(self):
        relleno = con(TRES_FALLOS, basura='x' * 5000)
        self.assertEqual(self.servidor.escala(self.ana, relleno), {'ok': False, 'motivo': 'imposible'})

    def test_sin_cuenta_no_se_registra(self):
        with self.assertRaises(psycopg2.Error):
            self.servidor.como(None, 'select escalada_registrar(gen_random_uuid(), %s::jsonb)', json.dumps(TRES_FALLOS))

    def test_un_reto_de_escalada_se_gana_superando_la_marca(self):
        self.servidor.escala(self.ana, NUEVE_PISOS)
        self.assertTrue(self.servidor.como(self.ana, "select reto_lanzar(%s, 'escalada')", self.beto)['ok'])
        mejor = con(NUEVE_PISOS, pisos=[[1, 15]] + NUEVE_PISOS['pisos'][1:])
        self.assertEqual(self.servidor.escala(self.beto, mejor)['retos'], 1)


class TablaDelDia(ConServidor):
    def test_ordena_por_puntos_y_dice_el_lugar_de_quien_pregunta(self):
        self.servidor.escala(self.ana, TRES_FALLOS)
        self.servidor.escala(self.beto, NUEVE_PISOS)
        self.servidor.escala(self.caro, con(NUEVE_PISOS, pisos=[[1, 15]] + NUEVE_PISOS['pisos'][1:]))
        tabla = self.servidor.tabla(self.ana)
        self.assertEqual([(fila['lugar'], fila['nick'], fila['pisos']) for fila in tabla['tabla']], [(1, 'Caro', 5), (2, 'Beto', 5), (3, 'Ana', 0)])
        self.assertEqual([fila['yo'] for fila in tabla['tabla']], [False, False, True])
        self.assertEqual((tabla['yo']['lugar'], tabla['yo']['puntos'], tabla['jugadores']), (3, 0, 3))

    def test_de_visita_se_ve_la_tabla_sin_lugar_propio(self):
        self.servidor.escala(self.ana, NUEVE_PISOS)
        tabla = self.servidor.tabla(None)
        self.assertEqual((len(tabla['tabla']), tabla['yo']), (1, None))

    def test_cada_dia_empieza_de_cero(self):
        ayer = self.servidor.escalada_de_ayer(self.ana, 990, 5)
        self.assertEqual(self.servidor.tabla(self.ana)['tabla'], [])
        self.assertEqual([fila['nick'] for fila in self.servidor.tabla(self.ana, ayer)['tabla']], ['Ana'])

    def test_un_jugador_suspendido_no_sale_en_la_tabla(self):
        self.servidor.escala(self.ana, NUEVE_PISOS)
        self.servidor.escala(self.beto, TRES_FALLOS)
        self.servidor.raiz("insert into suspensiones(jugador, hasta, motivo) values (%s, now() + interval '1 day', 'prueba')", self.ana)
        tabla = self.servidor.tabla(self.beto)
        self.assertEqual(([fila['nick'] for fila in tabla['tabla']], tabla['yo']['lugar'], tabla['jugadores']), (['Beto'], 1, 1))

    def test_la_tabla_y_las_reglas_no_se_tocan_por_fuera(self):
        for consulta in ('select * from escaladas', "insert into escaladas(jugador, dia, puntos, pisos) values (auth.uid(), current_date, 99999, 99)",
                         "select * from escalada_repite('{}'::jsonb)", "select mitopia_anota_marca(auth.uid(), 'escalada', '', 99999)"):
            with self.subTest(consulta), self.assertRaises(psycopg2.Error):
                self.servidor.como(self.ana, consulta)


class CentroDeMando(ConServidor):
    def test_quitar_la_marca_de_la_escalada_quita_sus_dias(self):
        self.servidor.escala(self.ana, NUEVE_PISOS)
        self.servidor.escalada_de_ayer(self.ana, 990, 5)
        self.servidor.escala(self.beto, NUEVE_PISOS)
        self.servidor.raiz('insert into admins(id) values (%s)', self.caro)
        self.assertTrue(self.servidor.como(self.caro, "select adm_borrar_record(%s, 'escalada')", self.ana)['ok'])
        self.assertEqual(self.servidor.raiz('select count(*) from escaladas where jugador = %s', self.ana), [(0,)])
        self.assertEqual(self.servidor.raiz('select count(*) from escaladas where jugador = %s', self.beto), [(1,)])
        self.assertEqual(self.servidor.marcas('records', self.ana, 'escalada'), {})


class CorrerLasReglasOtraVez(unittest.TestCase):
    def test_no_pierde_escaladas_ni_marcas(self):
        base_nueva()
        servidor = ServidorDeEscaladas()
        try:
            ana = servidor.jugador('Ana')
            servidor.escala(ana, NUEVE_PISOS)
            servidor.juega(ana, 'trineo', 500)
            aplica_reglas(REGLAS_DE_LA_ESCALADA)
            self.assertEqual(servidor.raiz('select puntos from escaladas where jugador = %s', ana), [(PUNTOS_DE_NUEVE_PISOS,)])
            self.assertEqual(servidor.marcas('records', ana, 'trineo'), {SIN_TALENTO: 500})
            self.assertFalse(servidor.escala(ana, TRES_FALLOS)['mejor_del_dia'])
        finally:
            servidor.cierra()


if __name__ == '__main__':
    unittest.main(verbosity=1)
