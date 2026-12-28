"""Revisión del servidor · los dibujos que JROV sube: quién puede, qué se valida y qué recibe el sitio.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local, como ``../../centro/pruebas/centro_servidor.py``.

Uso:  python3 taller_servidor.py
"""
import json
import pathlib
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / 'v256' / 'pruebas'))

from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

REGLAS = 'v28.4.2-taller.sql'
ARBOL = 'gran-arbol-dentro'


class Taller(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.servidor.raiz('truncate public.dibujos, storage.objects')
        self.luna = self.servidor.jugador('Luna')
        self.jrov = self.servidor.jugador('Quien cuida')
        self.servidor.raiz('insert into admins(id) values (%s)', self.jrov)

    def manda(self, funcion: str, *argumentos, quien=None):
        return self.servidor.como(quien or self.jrov, 'select %s(%s)' % (funcion, ', '.join(['%s'] * len(argumentos))), *argumentos)

    def sube(self, original: str = ARBOL + '/m1.webp', pieza: str = ARBOL, quien=None):
        return self.manda('adm_dibujo_guarda', pieza, 'El Gran Árbol por dentro', 'gran arbol.png', original, 1536, 2048, quien=quien)

    def aprueba(self, muestras: dict, pieza: str = ARBOL, quien=None):
        return self.manda('adm_dibujo_aprueba', pieza, json.dumps(muestras), quien=quien)

    def del_mundo(self) -> dict:
        return self.servidor.como(None, 'select mundo_vigente()')['dibujos']

    def test_un_dibujo_solo_sale_cuando_se_aprueba(self):
        self.assertEqual(self.sube(), {'sobra': None})
        self.assertEqual(self.del_mundo(), {})
        muestras = {'img/arbol-dentro.webp': ARBOL + '/a1.webp', 'img/arbol-dentro-2x.webp': ARBOL + '/a2.webp'}
        self.assertEqual(self.aprueba(muestras), {'original': None, 'muestras': []})
        self.assertEqual(self.del_mundo(), muestras)

    def test_el_nuevo_espera_y_el_de_antes_sigue_a_la_vista(self):
        self.sube()
        self.assertEqual(self.sube(ARBOL + '/m2.webp'), {'sobra': ARBOL + '/m1.webp'}, 'uno que nadie aprobó no se guarda')
        self.aprueba({'img/arbol-dentro.webp': ARBOL + '/a2.webp'})
        self.assertEqual(self.sube(ARBOL + '/m3.webp'), {'sobra': None}, 'el original del que ya se ve se queda')
        self.assertEqual(self.del_mundo(), {'img/arbol-dentro.webp': ARBOL + '/a2.webp'})
        (dibujo,) = self.manda('adm_dibujos')
        self.assertTrue(dibujo['por_aprobar'] and dibujo['aprobado'])
        self.assertEqual(self.aprueba({'img/arbol-dentro.webp': ARBOL + '/a3.webp'}), {'original': ARBOL + '/m2.webp', 'muestras': [ARBOL + '/a2.webp']})

    def test_descartar(self):
        self.sube()
        self.assertEqual(self.manda('adm_dibujo_descarta', ARBOL), {'original': ARBOL + '/m1.webp'})
        self.assertEqual(self.manda('adm_dibujos'), [], 'la pieza vuelve a faltar')
        self.sube()
        self.aprueba({'img/arbol-dentro.webp': ARBOL + '/a1.webp'})
        self.assertEqual(self.manda('adm_dibujo_descarta', ARBOL), {'original': None}, 'no hay ninguno esperando')
        self.sube(ARBOL + '/m2.webp')
        self.assertEqual(self.manda('adm_dibujo_descarta', ARBOL), {'original': ARBOL + '/m2.webp'})
        (dibujo,) = self.manda('adm_dibujos')
        self.assertEqual((dibujo['original'], dibujo['por_aprobar'], dibujo['ancho']), (ARBOL + '/m1.webp', False, 1536), 'el aprobado sigue igual')
        self.assertEqual(self.del_mundo(), {'img/arbol-dentro.webp': ARBOL + '/a1.webp'})

    def test_sin_lugar_en_el_sitio_queda_guardado(self):
        self.sube('raiz-fuerte/m.png', 'raiz-fuerte')
        self.aprueba({}, 'raiz-fuerte')
        self.assertEqual(self.del_mundo(), {})
        self.assertFalse(self.manda('adm_dibujos')[0]['por_aprobar'])

    def test_retirar_devuelve_el_de_antes(self):
        self.sube()
        self.aprueba({'img/arbol-dentro.webp': ARBOL + '/a1.webp'})
        self.sube(ARBOL + '/m2.webp')
        self.assertEqual(self.manda('adm_dibujo_retira', ARBOL), {'originales': [ARBOL + '/m1.webp', ARBOL + '/m2.webp'], 'muestras': [ARBOL + '/a1.webp']})
        self.assertEqual((self.del_mundo(), self.manda('adm_dibujos')), ({}, []))
        self.assertEqual(self.manda('adm_dibujo_retira', ARBOL), {'originales': [], 'muestras': []})

    def test_solo_la_administracion(self):
        self.sube()
        for orden in (lambda: self.manda('adm_dibujos', quien=self.luna), lambda: self.sube(quien=self.luna),
                      lambda: self.aprueba({}, quien=self.luna), lambda: self.manda('adm_dibujo_retira', ARBOL, quien=self.luna),
                      lambda: self.manda('adm_dibujo_descarta', ARBOL, quien=self.luna)):
            with self.assertRaisesRegex(psycopg2.Error, 'Solo la administración'):
                orden()
        for consulta in ('select * from dibujos', 'select mitopia_dibujos_vigentes()'):
            with self.assertRaisesRegex(psycopg2.Error, 'permission denied'):
                self.servidor.como(self.luna, consulta)

    def test_los_almacenes_son_de_jrov(self):
        guarda = "insert into storage.objects(bucket_id, name) values ('%s', 'x/a.webp') returning name"
        for almacen in ('taller', 'dibujos'):
            self.assertEqual(self.servidor.como(self.jrov, guarda % almacen), 'x/a.webp')
            for quien in (self.luna, None):
                with self.assertRaisesRegex(psycopg2.Error, 'row-level security'):
                    self.servidor.como(quien, guarda % almacen)
        self.assertEqual(self.servidor.como(self.luna, 'select count(*) from storage.objects'), 0)
        self.assertEqual(self.servidor.raiz('select id, public from storage.buckets order by id'), [('dibujos', True), ('taller', False)])

    def test_no_acepta_rutas_raras(self):
        self.sube()
        for muestras in ({'https://otro.sitio/a.webp': ARBOL + '/a.webp'}, {'img/../portal.js': ARBOL + '/a.webp'}, {'img/a.webp': 'otra-pieza/a.webp'},
                         {'img/a.webp': 'https://otro.sitio/a.webp'}, {'img/a.webp': 3}, {'img/%d.webp' % n: ARBOL + '/a.webp' for n in range(13)}):
            with self.assertRaisesRegex(psycopg2.Error, 'no es válido', msg=str(muestras)):
                self.aprueba(muestras)
        with self.assertRaisesRegex(psycopg2.Error, 'carpeta de su pieza'):
            self.sube('otra/m1.webp')
        with self.assertRaisesRegex(psycopg2.Error, 'ya no está'):
            self.aprueba({}, 'no-existe')

    def test_se_puede_correr_dos_veces(self):
        self.sube()
        aplica_reglas(REGLAS)
        self.assertEqual(len(self.manda('adm_dibujos')), 1)


if __name__ == '__main__':
    base_nueva()
    unittest.main(verbosity=2)
