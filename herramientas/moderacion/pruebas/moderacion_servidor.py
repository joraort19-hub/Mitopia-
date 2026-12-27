"""Revisión del servidor · la respuesta a cada reporte, la cola del Centro de mando y el silencio general.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y hace lo que hace el sitio: Luna reporta
a Sol, la administración contesta y Luna lee la respuesta; la administración pone el silencio y nadie más escribe.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256).
La base de pruebas se crea de nuevo en cada corrida.

Uso:  python3 moderacion_servidor.py
"""
import json
import pathlib
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
HERRAMIENTAS = AQUI.parents[1]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import REGLAS_SQL, aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

(REGLAS_DE_MODERACION,) = (reglas.name for reglas in REGLAS_SQL.glob('v*-moderacion.sql'))
UNA_MANZANA = {'coins': 0, 'inv': {'manzana': 5}, 'pets': []}
SILENCIO = 'Mitopía está en silencio'


class ConServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.servidor.raiz('truncate public.silencios, public.eliminados')
        self.luna, self.sol, self.mar = (self.servidor.jugador(nombre) for nombre in ('Luna', 'Sol', 'Mar'))
        self.jrov = self.servidor.jugador('Quien cuida')
        self.servidor.raiz('insert into admins(id) values (%s)', self.jrov)

    # ---------- lo que hace cada quien ----------

    def reporta(self, de: str, sobre: str | None, motivo: str = 'groserias', texto: str = '', hace_horas: float = 0) -> int:
        """Un reporte como lo manda el sitio; ``hace_horas`` lo deja con esa antigüedad."""
        self.servidor.como(de, 'insert into reportes(sobre, motivo, texto) values (%s, %s, %s)', sobre, motivo, texto)
        (numero,), = self.servidor.raiz("update reportes set creado = now() - make_interval(secs => %s) "
                                        'where id = (select max(id) from reportes) returning id', hace_horas * 3600)
        return numero

    def mis_reportes(self, jugador: str) -> list:
        return self.servidor.como(jugador, 'select mis_reportes()')

    def contesta(self, numero: int, respuesta: str = 'gracias') -> dict:
        return self.servidor.como(self.jrov, 'select adm_atender_reporte(%s, %s)', numero, respuesta)

    def cola(self, todos: bool = False) -> list:
        return self.servidor.como(self.jrov, 'select adm_reportes(%s)', todos)

    def silencia(self, minutos: int = 0, motivo: str = '') -> dict:
        return self.servidor.como(self.jrov, 'select adm_silenciar(%s, %s)', minutos, motivo)

    def en_la_plaza(self, jugador: str, texto: str = 'hola a todos', tipo: str = 'msg') -> None:
        self.servidor.como(jugador, "insert into plaza(sala, tipo, texto) values ('plaza', %s, %s)", tipo, texto)

    def en_el_muro(self, jugador: str, de_quien: str, texto: str = 'que bonito') -> None:
        self.servidor.como(jugador, 'insert into muro(para, texto) values (%s, %s)', de_quien, texto)

    def no_deja(self, mensaje: str, accion, *argumentos) -> None:
        with self.assertRaisesRegex(psycopg2.Error, mensaje):
            accion(*argumentos)


class RespuestaAQuienReporta(ConServidor):
    def test_un_reporte_nuevo_espera(self):
        self.reporta(self.luna, self.sol, 'acoso', 'me sigue por todas las salas')
        reporte, = self.mis_reportes(self.luna)
        self.assertEqual((reporte['sobre'], reporte['motivo'], reporte['atendido'], reporte['respuesta'], reporte['nueva']),
                         ('Sol', 'acoso', False, None, False))

    def test_la_respuesta_llega_a_quien_reporto_y_a_nadie_mas(self):
        self.assertTrue(self.contesta(self.reporta(self.luna, self.sol), 'medidas')['ok'])
        reporte, = self.mis_reportes(self.luna)
        self.assertIn('tomamos medidas', reporte['respuesta'])
        self.assertTrue(reporte['atendido'] and reporte['nueva'])
        self.assertEqual(self.mis_reportes(self.sol), [])
        self.assertEqual(self.mis_reportes(self.mar), [])

    def test_leerla_le_quita_lo_nuevo(self):
        self.contesta(self.reporta(self.luna, self.sol))
        espera = self.reporta(self.luna, self.mar)
        self.servidor.como(self.luna, 'select mis_reportes_vistos()')
        self.assertEqual([reporte['nueva'] for reporte in self.mis_reportes(self.luna)], [False, False])
        self.contesta(espera)                                    # el que seguía esperando sí avisa cuando se contesta
        self.assertEqual(sum(reporte['nueva'] for reporte in self.mis_reportes(self.luna)), 1)

    def test_eliminar_la_cuenta_reportada_contesta_y_conserva_el_reporte(self):
        self.reporta(self.luna, self.sol)
        self.reporta(self.mar, self.sol)
        self.servidor.como(self.jrov, 'select adm_eliminar_jugador(%s, %s, %s)', self.sol, 'Sol', 'insultos')
        for quien in (self.luna, self.mar):
            reporte, = self.mis_reportes(quien)
            self.assertEqual((reporte['sobre'], reporte['nueva']), ('Sol', True))
            self.assertIn('tomamos medidas', reporte['respuesta'])
        self.assertEqual(self.cola(), [])
        self.assertEqual({reporte['sobre_nick'] for reporte in self.cola(todos=True)}, {'Sol'})

    def test_un_reporte_es_sobre_otra_persona(self):
        self.no_deja('a quién reportas', self.reporta, self.luna, None)
        self.no_deja('reportarte a ti', self.reporta, self.luna, self.luna)

    def test_quien_reporta_no_escribe_su_propia_respuesta(self):
        for columna in ('respuesta', 'atendido', 'sobre_nick'):
            self.no_deja('permission denied', self.servidor.como, self.luna,
                         "insert into reportes(sobre, motivo, %s) values (%%s, 'otro', 'true')" % columna, self.sol)

    def test_el_chat_de_un_club_tambien_recibe_respuesta(self):
        self.servidor.raiz("insert into clubes(nombre, lema, insignia, color) values ('Los Soles', 1, 1, 1)")
        self.servidor.raiz('insert into club_miembros(jugador, club) select id, (select max(id) from clubes) from perfiles where id in (%s, %s)',
                           self.luna, self.sol)
        self.servidor.como(self.sol, 'select club_chat_enviar(%s)', 'yo mando aqui')
        (mensaje,), = self.servidor.raiz('select max(id) from club_mensajes')
        self.servidor.como(self.luna, "select club_chat_reportar(%s, 'acoso')", mensaje)
        reporte, = self.cola()
        self.assertIn('yo mando aqui', reporte['texto'])
        self.contesta(reporte['id'], 'sin_falta')
        self.assertIn('no encontramos una falta', self.mis_reportes(self.luna)[0]['respuesta'])


class ColaDelCentroDeMando(ConServidor):
    def test_primero_el_que_mas_ha_esperado(self):
        reciente = self.reporta(self.luna, self.sol, hace_horas=1)
        viejo = self.reporta(self.luna, self.mar, hace_horas=50)
        medio = self.reporta(self.mar, self.sol, hace_horas=20)
        self.assertEqual([reporte['id'] for reporte in self.cola()], [viejo, medio, reciente])

    def test_lo_contestado_sale_de_la_cola_y_queda_al_final(self):
        uno, dos, tres = (self.reporta(self.luna, self.sol, hace_horas=horas) for horas in (9, 8, 7))
        self.contesta(uno)
        self.contesta(dos, 'sin_falta')
        self.assertEqual([reporte['id'] for reporte in self.cola()], [tres])
        self.assertEqual([(reporte['id'], reporte['respuesta']) for reporte in self.cola(todos=True)],
                         [(tres, None), (dos, 'sin_falta'), (uno, 'gracias')])

    def test_los_tiempos(self):
        vacio = self.servidor.como(self.jrov, 'select adm_reportes_tiempos()')
        self.assertEqual((vacio['pendientes'], vacio['mas_antiguo'], vacio['contestados'], vacio['espera_s']), (0, None, 0, None))
        self.assertEqual([respuesta['clave'] for respuesta in vacio['respuestas']], ['gracias', 'medidas', 'sin_falta'])
        for horas in (1, 2, 30):
            self.contesta(self.reporta(self.luna, self.sol, hace_horas=horas))
        self.reporta(self.luna, self.sol, hace_horas=5)
        tiempos = self.servidor.como(self.jrov, 'select adm_reportes_tiempos()')
        self.assertEqual((tiempos['pendientes'], tiempos['contestados']), (1, 3))
        self.assertAlmostEqual(tiempos['espera_s'], 2 * 3600, delta=5)

    def test_se_contesta_una_sola_vez_y_con_una_respuesta_que_existe(self):
        numero = self.reporta(self.luna, self.sol)
        self.no_deja('no existe', self.contesta, numero, 'expulsado')
        self.assertTrue(self.contesta(numero, 'medidas')['ok'])
        self.assertFalse(self.contesta(numero, 'sin_falta')['ok'])
        self.assertIn('tomamos medidas', self.mis_reportes(self.luna)[0]['respuesta'])

    def test_el_sitio_anterior_sigue_pudiendo_atender(self):
        numero = self.reporta(self.luna, self.sol)
        self.servidor.como(self.jrov, 'select adm_atender_reporte(p_id => %s)', numero)
        self.assertIn('ya lo revisamos', self.mis_reportes(self.luna)[0]['respuesta'])


class SilencioGeneral(ConServidor):
    def vigente(self, jugador: str | None = None):
        return self.servidor.como(jugador, 'select silencio_vigente()')

    def test_sin_silencio_se_escribe(self):
        self.assertIsNone(self.vigente())
        self.en_la_plaza(self.luna)
        self.en_el_muro(self.luna, self.sol)

    def test_con_silencio_nadie_escribe_en_ningun_lado(self):
        self.servidor.raiz("insert into clubes(nombre, lema, insignia, color) values ('Los Soles', 1, 1, 1)")
        self.servidor.raiz('insert into club_miembros(jugador, club) select %s::uuid, max(id) from clubes', self.luna)
        self.silencia(60)
        self.no_deja(SILENCIO, self.en_la_plaza, self.luna)
        self.no_deja(SILENCIO, self.en_el_muro, self.luna, self.sol)
        self.no_deja(SILENCIO, self.en_el_muro, self.luna, self.luna)
        self.no_deja(SILENCIO, self.servidor.como, self.luna, 'select club_chat_enviar(%s)', 'hola club')
        self.no_deja(SILENCIO, self.servidor.como, self.luna, 'update perfiles set lema = %s where id = auth.uid()', 'viva la luna')

    def test_lo_que_no_es_escribir_sigue(self):
        self.servidor.raiz("update perfiles set lema = 'el de siempre' where id = %s", self.luna)
        self.silencia()
        self.en_la_plaza(self.luna, '', 'hola')
        self.en_la_plaza(self.luna, 'abrazo', 'gesto')
        self.servidor.como(self.luna, 'update perfiles set nivel = 9, lema = %s where id = auth.uid()', 'el de siempre')
        self.servidor.como(self.luna, "update perfiles set lema = '' where id = auth.uid()")
        self.reporta(self.luna, self.sol, texto='sigue molestando')          # avisar nunca se calla

    def test_los_regalos_van_sin_nota(self):
        self.servidor.raiz('insert into partidas(id, datos, cuenta) values (%s, %s::jsonb, %s::jsonb)', self.luna, json.dumps(UNA_MANZANA), '{}')
        self.silencia()
        regala = 'select enviar_regalo(%s, %s, 1, %s)'
        self.no_deja('sin nota', self.servidor.como, self.luna, regala, self.sol, 'manzana', 'para ti')
        self.assertEqual(self.servidor.como(self.luna, regala, self.sol, 'manzana', '')['quedan'], 4)       # el intento con nota no gastó nada

    def test_la_administracion_si_escribe(self):
        self.silencia()
        self.en_la_plaza(self.jrov, 'volvemos pronto')

    def test_dice_por_que_y_hasta_cuando(self):
        self.silencia(30, '  Estamos revisando la Plaza  ')
        for quien in (None, self.luna):
            silencio = self.vigente(quien)
            self.assertEqual(silencio['motivo'], 'Estamos revisando la Plaza')
            self.assertIsNotNone(silencio['hasta'])
        self.no_deja(r'hasta el \d\d/\d\d/\d{4} \d\d:\d\d\)\.', self.en_la_plaza, self.luna)
        self.silencia()                                                    # sin fecha: hasta que se quite
        self.assertIsNone(self.vigente()['hasta'])
        self.no_deja(r'nadie puede escribir\.', self.en_la_plaza, self.luna)

    def test_se_acaba_solo_o_se_quita(self):
        self.silencia(30)
        self.servidor.raiz("update silencios set hasta = now() - interval '1 second'")
        self.assertIsNone(self.vigente())
        self.en_la_plaza(self.luna)
        self.silencia()
        self.servidor.como(self.jrov, 'select adm_quitar_silencio()')
        self.assertIsNone(self.vigente())
        self.en_la_plaza(self.luna, 'ya volvimos')

    def test_uno_nuevo_sustituye_al_anterior(self):
        self.silencia()
        self.silencia(10, 'corto')
        self.servidor.raiz("update silencios set hasta = now() - interval '1 second' where motivo = 'corto'")
        self.assertIsNone(self.vigente())


class SoloLaAdministracion(ConServidor):
    FUNCIONES = ('adm_reportes(true)', 'adm_reportes_tiempos()', 'adm_atender_reporte(1)', "adm_silenciar(5, 'x')", 'adm_quitar_silencio()')

    def test_un_jugador_no_las_puede_usar(self):
        for funcion in self.FUNCIONES:
            self.no_deja('Solo la administración', self.servidor.como, self.luna, 'select %s' % funcion)

    def test_sin_cuenta_tampoco(self):
        for funcion in self.FUNCIONES + ('mis_reportes()', 'mis_reportes_vistos()', 'mitopia_respuestas()'):
            self.no_deja('permission denied', self.servidor.como, None, 'select %s' % funcion)

    def test_la_tabla_no_se_lee_ni_se_escribe(self):
        for sentencia in ('select * from silencios', 'insert into silencios default values', 'select * from reportes'):
            self.no_deja('permission denied', self.servidor.como, self.luna, sentencia)


class SobreDatosQueYaEstaban(unittest.TestCase):
    """La base como estaba antes de esta versión, con un reporte pendiente, y encima las reglas nuevas, dos veces."""

    def test_nada_se_pierde(self):
        base_nueva(salvo=(REGLAS_DE_MODERACION,))
        servidor = Servidor()
        self.addCleanup(servidor.cierra)
        luna, sol = servidor.jugador('Luna'), servidor.jugador('Sol')
        servidor.como(luna, "insert into reportes(sobre, motivo) values (%s, 'spam')", sol)
        for _ in range(2):
            aplica_reglas(REGLAS_DE_MODERACION)
        reporte, = servidor.como(luna, 'select mis_reportes()')
        self.assertEqual((reporte['sobre'], reporte['motivo'], reporte['atendido']), ('Sol', 'spam', False))


if __name__ == '__main__':
    base_nueva()
    unittest.main(verbosity=2)
