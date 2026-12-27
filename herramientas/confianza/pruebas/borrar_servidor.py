"""Revisión del servidor · «Borrar mi cuenta»: quién puede, qué se va y qué conservan los demás.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y hace lo que hace el sitio.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256).
La base de pruebas se crea de nuevo en cada corrida.

Uso:  python3 borrar_servidor.py
"""
import json
import pathlib
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
HERRAMIENTAS = AQUI.parents[1]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

ESTAS_REGLAS = 'v27.5.1-borrar-cuenta.sql'
CON_COSAS = {'coins': 0, 'inv': {'manzana': 5, 'pan': 5}, 'pets': []}
MANZANA, PAN = [{'o': 'manzana', 'n': 1}], [{'o': 'pan', 'n': 1}]
PIN = '4321'


class ConServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.servidor.raiz('truncate public.eliminados')
        self.luna, self.sol = (self.servidor.jugador(nombre) for nombre in ('Luna Estelar', 'Sol'))
        for jugador, nombre in ((self.luna, 'Luna Estelar'), (self.sol, 'Sol')):
            self.servidor.como(jugador, 'select guardar_partida(%s, %s, 0)', json.dumps(CON_COSAS), json.dumps({'nick': nombre}))
        self.acaba_de_entrar(self.luna)

    # ---------- lo que hace cada quien ----------

    def acaba_de_entrar(self, jugador: str, hace_minutos: float = 0) -> None:
        self.servidor.raiz('update auth.users set last_sign_in_at = now() - make_interval(secs => %s) where id = %s', hace_minutos * 60, jugador)

    def borra(self, jugador: str, nombre: str = 'Luna Estelar', pin: str | None = None) -> dict:
        return self.servidor.como(jugador, 'select borrar_mi_cuenta(%s, %s)', nombre, pin)

    def sigue(self, jugador: str) -> bool:
        (en_auth,), = self.servidor.raiz('select count(*) from auth.users where id = %s', jugador)
        (perfil,), = self.servidor.raiz('select count(*) from perfiles where id = %s', jugador)
        self.assertEqual(en_auth, perfil, 'la cuenta y su perfil se van juntos')
        return bool(perfil)

    def tiene(self, jugador: str, comida: str) -> int:
        (cuantas,), = self.servidor.raiz("select coalesce((datos->'inv'->>%s)::int, 0) from partidas where id = %s", comida, jugador)
        return cuantas

    def no_deja(self, mensaje: str, accion, *argumentos) -> None:
        with self.assertRaisesRegex(psycopg2.Error, mensaje):
            accion(*argumentos)


class QuienPuede(ConServidor):
    def test_borra_la_suya(self):
        self.assertEqual(self.borra(self.luna), {'ok': True})
        self.assertFalse(self.sigue(self.luna))
        self.assertTrue(self.sigue(self.sol))

    def test_sin_sesion_no(self):
        self.no_deja('permission denied', self.borra, None)

    def test_con_otro_nombre_no(self):
        for nombre in ('Sol', 'luna estelar', '', None):
            with self.subTest(nombre=nombre):
                self.no_deja('El nombre no coincide', self.borra, self.luna, nombre)
        self.assertTrue(self.sigue(self.luna))

    def test_pide_la_contrasena_de_hace_un_momento(self):
        self.acaba_de_entrar(self.luna, hace_minutos=11)
        self.assertEqual(self.borra(self.luna), {'ok': False, 'motivo': 'clave'})
        self.servidor.raiz('update auth.users set last_sign_in_at = null where id = %s', self.luna)
        self.assertEqual(self.borra(self.luna), {'ok': False, 'motivo': 'clave'})
        self.assertTrue(self.sigue(self.luna))

    def test_la_administracion_no(self):
        self.servidor.raiz('insert into admins(id) values (%s)', self.luna)
        self.no_deja('administración no se borra', self.borra, self.luna)
        self.assertTrue(self.sigue(self.luna))

    def test_quien_ya_no_esta_no(self):
        self.borra(self.luna)
        self.no_deja('ya no está en el mundo en línea', self.borra, self.luna)

    def test_nadie_llama_a_las_piezas_internas(self):
        for funcion in ('mitopia_quita_cuenta', 'mitopia_acaba_de_entrar'):
            with self.subTest(funcion=funcion):
                self.no_deja('permission denied', self.servidor.como, self.luna, 'select %s(%%s)' % funcion, self.sol)
        self.assertTrue(self.sigue(self.sol))


class CuentaFamiliar(ConServidor):
    def setUp(self):
        super().setUp()
        self.servidor.como(self.luna, 'select familiar_guardar(%s, %s)', PIN, '{}')

    def test_pide_el_pin_del_adulto(self):
        for sin_pin in (None, ''):
            self.assertEqual(self.borra(self.luna, pin=sin_pin), {'ok': False, 'motivo': 'falta_pin'})
        self.assertEqual(self.borra(self.luna, pin='0000'), {'ok': False, 'motivo': 'pin'})
        self.assertTrue(self.sigue(self.luna))
        self.assertEqual(self.borra(self.luna, pin=PIN), {'ok': True})
        self.assertFalse(self.sigue(self.luna))

    def test_los_intentos_se_cuentan(self):
        for _ in range(5):
            self.assertEqual(self.borra(self.luna, pin='0000'), {'ok': False, 'motivo': 'pin'})
        self.no_deja('Demasiados intentos', self.borra, self.luna, 'Luna Estelar', PIN)
        self.assertTrue(self.sigue(self.luna))


class LoQueSeVa(ConServidor):
    def test_no_queda_nada_con_su_id(self):
        """Se llena de datos y se busca su id en todas las columnas de todas las tablas."""
        s = self.servidor
        s.como(self.luna, "insert into muro(para, texto) values (%s, 'que bonito')", self.sol)
        s.como(self.sol, "insert into muro(para, texto) values (%s, 'gracias')", self.luna)
        s.como(self.luna, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'hola a todos')")
        s.como(self.luna, "insert into reportes(sobre, motivo) values (%s, 'spam')", self.sol)
        s.como(self.sol, "insert into reportes(sobre, motivo) values (%s, 'spam')", self.luna)
        s.como(self.luna, 'select trueque_proponer(%s, %s, %s)', self.sol, json.dumps(MANZANA), json.dumps(PAN))
        s.como(self.sol, 'select trueque_proponer(%s, %s, %s)', self.luna, json.dumps(PAN), json.dumps(MANZANA))
        s.juega(self.luna, 'coco', 10)
        s.como(self.luna, 'select familiar_guardar(%s, %s)', PIN, '{}')
        antes = self.tablas_con(self.luna)
        self.assertGreaterEqual(len(antes), 9, antes)
        self.assertEqual(self.borra(self.luna, pin=PIN), {'ok': True})
        self.assertEqual(self.tablas_con(self.luna), [])

    def tablas_con(self, jugador: str) -> list[str]:
        columnas = self.servidor.raiz("""
            select c.table_name, c.column_name from information_schema.columns c join information_schema.tables t using (table_schema, table_name)
            where c.table_schema = 'public' and t.table_type = 'BASE TABLE' and c.data_type = 'uuid'""")
        return sorted({tabla for tabla, columna in columnas
                       if self.servidor.raiz('select 1 from public.%s where %s = %%s limit 1' % (tabla, columna), jugador)})

    def test_no_queda_apuntada_como_eliminada(self):
        self.borra(self.luna)
        self.assertEqual(self.servidor.raiz('select nick from eliminados'), [])

    def test_su_nombre_queda_libre(self):
        self.borra(self.luna)
        self.assertTrue(self.sigue(self.servidor.jugador('Luna Estelar')))


class LoQueConservanLosDemas(ConServidor):
    def test_lo_ofrecido_en_un_trueque_regresa(self):
        self.servidor.como(self.sol, 'select trueque_proponer(%s, %s, %s)', self.luna, json.dumps(MANZANA), json.dumps(PAN))
        self.assertEqual(self.tiene(self.sol, 'manzana'), 4)
        self.borra(self.luna)
        (trueque,) = self.servidor.como(self.sol, 'select mis_trueques()')
        self.assertEqual((trueque['otro'], trueque['otro_id'], trueque['estado']), ('Alguien que ya no está', None, 'rechazado'))
        self.servidor.como(self.sol, 'select trueque_cobrar()')
        self.assertEqual(self.tiene(self.sol, 'manzana'), 5)

    def test_lo_que_ya_le_aceptaron_tambien(self):
        self.servidor.como(self.sol, 'select trueque_proponer(%s, %s, %s)', self.luna, json.dumps(MANZANA), json.dumps(PAN))
        (numero,), = self.servidor.raiz('select id from trueques')
        self.servidor.como(self.luna, 'select trueque_responder(%s, true)', numero)
        self.borra(self.luna)
        self.servidor.como(self.sol, 'select trueque_cobrar()')
        self.assertEqual((self.tiene(self.sol, 'manzana'), self.tiene(self.sol, 'pan')), (4, 6))

    def test_su_reporte_se_queda_sin_su_nombre(self):
        self.servidor.como(self.luna, "insert into reportes(sobre, motivo, texto) values (%s, 'acoso', 'me sigue')", self.sol)
        self.borra(self.luna)
        jrov = self.administracion()
        (reporte,) = self.servidor.como(jrov, 'select adm_reportes(false)')
        self.assertEqual((reporte['sobre_nick'], reporte['de_nick'], reporte['texto']), ('Sol', None, 'me sigue'))
        self.assertTrue(self.servidor.como(jrov, 'select adm_atender_reporte(%s)', reporte['id'])['ok'])

    def test_un_reporte_sobre_quien_se_borra_sigue_en_la_cola(self):
        self.servidor.como(self.sol, "insert into reportes(sobre, motivo) values (%s, 'acoso')", self.luna)
        self.borra(self.luna)
        (reporte,) = self.servidor.como(self.administracion(), 'select adm_reportes(false)')
        self.assertEqual((reporte['sobre_nick'], reporte['atendido']), ('Luna Estelar', False))

    def test_el_club_se_queda_si_hay_alguien(self):
        club = self.club_de(self.luna)
        self.servidor.como(self.sol, 'select club_unirse(%s)', club)
        self.borra(self.luna)
        self.assertEqual(self.servidor.raiz('select id from clubes'), [(club,)])
        self.acaba_de_entrar(self.sol)
        self.borra(self.sol, 'Sol')
        self.assertEqual(self.servidor.raiz('select id from clubes'), [])

    def club_de(self, jugador: str) -> int:
        (club,), = self.servidor.raiz("insert into clubes(nombre, lema, insignia, color, creador) values ('Club Luna', 1, 1, 1, %s) returning id", jugador)
        self.servidor.raiz('insert into club_miembros(jugador, club) values (%s, %s)', jugador, club)
        return club

    def administracion(self) -> str:
        jrov = self.servidor.jugador('Quien cuida')
        self.servidor.raiz('insert into admins(id) values (%s)', jrov)
        return jrov


class LaAdministracion(LoQueConservanLosDemas):
    """Eliminar desde el Centro de mando sigue igual, y ahora también cuida lo de los demás."""

    def borra(self, jugador: str, nombre: str = 'Luna Estelar', pin: str | None = None) -> dict:
        jrov = self.servidor.jugador('Quien elimina ' + nombre[:4])
        self.servidor.raiz('insert into admins(id) values (%s)', jrov)
        return self.servidor.como(jrov, "select adm_eliminar_jugador(%s, %s, 'acoso')", jugador, nombre)

    def test_un_reporte_sobre_quien_se_borra_sigue_en_la_cola(self):
        """Aquí no: eliminar una cuenta contesta los reportes que había sobre ella."""
        self.servidor.como(self.sol, "insert into reportes(sobre, motivo) values (%s, 'acoso')", self.luna)
        self.borra(self.luna)
        self.assertEqual(self.servidor.como(self.administracion(), 'select adm_reportes(false)'), [])
        self.assertEqual(self.servidor.raiz('select nick, motivo from eliminados'), [('Luna Estelar', 'acoso')])


if __name__ == '__main__':
    base_nueva()
    aplica_reglas(ESTAS_REGLAS)             # se puede correr dos veces
    unittest.main(verbosity=1)
