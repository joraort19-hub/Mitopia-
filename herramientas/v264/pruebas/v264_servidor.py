"""Revisión de v26.4 · en el servidor la tierra del centro también se llama «Centro de Mitopía».

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local. Deja la base como estaba antes de la
v26.4, con un título guardado con el nombre anterior, corre la v26.4 y revisa:

  · que el título guardado pasó al nombre nuevo y los demás no se tocaron;
  · que el título se elige con el nombre nuevo y ya no con el anterior;
  · que el servidor y el sitio escriben igual el nombre de las nueve tierras (títulos y torneo);
  · que las dos funciones conservan su ``search_path`` fijo y que correr las reglas otra vez no cambia nada.

Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256).
La base de pruebas se crea de nuevo en cada corrida.

Uso:  python3 v264_servidor.py
"""
import json
import pathlib
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
HERRAMIENTAS = AQUI.parents[1]
sys.path[:0] = [str(HERRAMIENTAS / 'v256' / 'pruebas'), str(HERRAMIENTAS / 'paquetes')]

from comun import parches  # noqa: E402  (va después de poner la ruta)
from comun.sitio import Sitio  # noqa: E402
from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS_DEL_NOMBRE = 'v26.4-centro-de-mitopia.sql'
TITULO_DE_ANTES, TITULO_NUEVO = 'Leyenda de Isla del Gran Árbol', 'Leyenda de Centro de Mitopía'
OTRO_TITULO = 'Guardián del Gran Árbol'
LEYENDA = 4                                  # el nivel de fama que da el título «Leyenda de <tierra>»
PRIMERA_SEMANA_DEL_TORNEO = '2026-12-14'     # la del Centro de Mitopía; después siguen las otras ocho, en orden
FUNCIONES_CON_EL_NOMBRE = ('mitopia_titulos', 'torneo_tierra')


def tierras_del_sitio() -> dict[str, str]:
    """El nombre de cada tierra como lo muestra el sitio (``tierras``, en datos.*.js)."""
    sitio = Sitio(str(HERRAMIENTAS.parent))
    return parches.lee_tabla(sitio.lee(sitio.unico('datos.*.js')), '"tierras":')


class ElNombreEnElServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva(salvo=(REGLAS_DEL_NOMBRE,))
        cls.servidor = Servidor()
        leyenda_en_todas = json.dumps({tierra: LEYENDA for tierra in tierras_del_sitio()})
        cls.ana = cls.con_mundo('Ana', 'fama_n', leyenda_en_todas, TITULO_DE_ANTES)
        cls.beto = cls.con_mundo('Beto', 'misterio', '{"fin": 1}', OTRO_TITULO)
        aplica_reglas(REGLAS_DEL_NOMBRE)

    @classmethod
    def con_mundo(cls, nombre: str, campo: str, valor: str, titulo: str) -> str:
        """Una cuenta con su partida en la nube y su mundo ya en el servidor, con un título puesto."""
        jugador = cls.servidor.jugador(nombre)
        cls.servidor.raiz("insert into partidas(id, datos, cuenta) values (%s, '{}', '{}')", jugador)
        cls.servidor.raiz('insert into mundo_jugador(jugador, migrado, %s, titulo) values (%%s, now(), %%s::jsonb, %%s)' % campo,
                          jugador, valor, titulo)
        return jugador

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def titulo_de(self, jugador: str) -> str:
        (titulo,), = self.servidor.raiz('select titulo from mundo_jugador where jugador = %s', jugador)
        return titulo

    def test_el_titulo_guardado_pasa_al_nombre_nuevo(self):
        self.assertEqual(self.titulo_de(self.ana), TITULO_NUEVO)

    def test_los_demas_titulos_no_se_tocan(self):
        self.assertEqual(self.titulo_de(self.beto), OTRO_TITULO)

    def test_el_titulo_se_elige_con_el_nombre_nuevo(self):
        self.servidor.como(self.ana, "select mundo_accion('titulo', '')")          # primero se lo quita
        self.servidor.como(self.ana, "select mundo_accion('titulo', %s)", TITULO_NUEVO)
        self.assertEqual(self.titulo_de(self.ana), TITULO_NUEVO)

    def test_el_nombre_de_antes_ya_no_es_un_titulo(self):
        with self.assertRaisesRegex(psycopg2.Error, 'Ese título todavía no es tuyo'):
            self.servidor.como(self.ana, "select mundo_accion('titulo', %s)", TITULO_DE_ANTES)

    def test_los_titulos_llevan_el_nombre_que_muestra_el_sitio(self):
        (titulos,), = self.servidor.raiz('select mitopia_titulos(m) from mundo_jugador m where jugador = %s', self.ana)
        self.assertEqual(sorted(titulos), sorted('Leyenda de ' + nombre for nombre in tierras_del_sitio().values()))

    def test_el_torneo_lleva_el_nombre_que_muestra_el_sitio(self):
        del_sitio = tierras_del_sitio()
        semanas = self.servidor.raiz(
            "select t->>'id', t->>'nombre' from generate_series(0, %s) n, torneo_tierra(%s::date + 7 * n) t",
            len(del_sitio) - 1, PRIMERA_SEMANA_DEL_TORNEO)
        self.assertEqual(dict(semanas), del_sitio)
        self.assertEqual(semanas[0], ('isla', 'Centro de Mitopía'))

    def test_las_funciones_conservan_su_search_path(self):
        fijas = self.servidor.raiz(
            "select proname from pg_proc where pronamespace = 'public'::regnamespace and proname = any(%s) "
            "and 'search_path=public' = any(proconfig) order by 1", list(FUNCIONES_CON_EL_NOMBRE))
        self.assertEqual([nombre for (nombre,) in fijas], sorted(FUNCIONES_CON_EL_NOMBRE))

    def test_correr_las_reglas_otra_vez_no_cambia_nada(self):
        antes = self.servidor.raiz('select jugador, titulo from mundo_jugador order by 1')
        aplica_reglas(REGLAS_DEL_NOMBRE)
        self.assertEqual(self.servidor.raiz('select jugador, titulo from mundo_jugador order by 1'), antes)


if __name__ == '__main__':
    unittest.main(verbosity=2)
