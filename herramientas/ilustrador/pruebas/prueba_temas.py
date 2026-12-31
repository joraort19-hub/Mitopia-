"""Los temas que dibujó JROV: que cada uno esté completo, que nada quede sin usar y que las piezas se estiren sin costura."""
import os
import re
import unittest

import numpy as np

from comun import portal
from comun.sitio import Sitio

import costuras
import temas
from cambios import recurso
from cambios import temas as paso

RAIZ = os.path.dirname(os.path.dirname(temas.AQUI))
SITIO = Sitio(RAIZ)
TEMAS = temas.temas()
MONTAJE = recurso('temas/montaje.css')
ACABADOS = recurso('temas/acabados.css')
ESTRENO = portal.lee_el_modulo('marco/estreno.js')
SUCESOS = SITIO.lee('sucesos/mazo.js')           # la escena de cada tema sale también en un suceso sorpresa
PIELES = SITIO.lee('pieles.css')
PREF = SITIO.lee('pref.js')
LISTA = re.findall(r'^ +\["([a-z]+)", "', PREF.split('/* temas */')[1].split('/* fin temas */')[0], re.M)


def del_estreno(tema: str) -> set[str]:
    """Las dos piezas con las que se estrena: el telón y el emblema en los que tienen; en los demás, la escena y el listón."""
    con_telon = re.search(r'CON_TELON = \[([^\]]*)\]', ESTRENO).group(1)
    return {'telon', 'emblema'} if "'%s'" % tema in con_telon else {'escena', 'liston'}


def dibujos(datos: dict) -> set[str]:
    return {*datos['bandas'], *datos['marcos'], *datos['sueltos']} | {archivo for fondo in datos['fondos'].values() for archivo in fondo['altos']}


class EnElSitio(unittest.TestCase):
    def test_cada_tema_esta_en_la_lista_y_se_monta_por_piezas(self):
        por_piezas = re.search(r'var PIEZAS = \[([^\]]*)\]', PREF).group(1)
        self.assertEqual(set(re.findall(r'"([a-z]+)"', por_piezas)), set(TEMAS))
        self.assertLessEqual(set(TEMAS), set(LISTA))

    def test_su_hoja_es_la_que_arma_el_paso(self):
        for tema, datos in TEMAS.items():
            with self.subTest(tema):
                self.assertEqual(SITIO.lee('piel-%s.css' % tema), paso.hoja(tema, datos))

    def test_estan_todas_sus_piezas_y_ninguna_de_mas(self):
        for tema, datos in TEMAS.items():
            with self.subTest(tema):
                en_la_carpeta = {os.path.splitext(archivo)[0] for archivo in os.listdir(SITIO.ruta('img/temas/' + tema))}
                self.assertEqual(en_la_carpeta, dibujos(datos))

    def test_todas_sus_piezas_se_usan(self):
        for tema, datos in TEMAS.items():
            propio = recurso('temas/%s.css' % tema)
            acabados = ACABADOS if 'escenario' in datos['fondos'] else ''
            usadas = set(re.findall(r'var\(--[bz]-([a-z0-9-]+)', MONTAJE + acabados + propio))
            directas = del_estreno(tema) | {
                pieza for pieza in dibujos(datos) if temas.direccion(tema, pieza) in PIELES or 'temas/%s/%s"' % (tema, pieza) in SUCESOS}
            with self.subTest(tema):
                self.assertFalse(dibujos(datos) - usadas - directas)

    def test_cada_tema_dice_todo_lo_que_el_montaje_le_pregunta(self):
        """Lo que no trae valor de repuesto, lo tienen que decir sus colores o sus piezas."""
        preguntas = set(re.findall(r'var\((--[btzg]-[a-z0-9-]+)\)', MONTAJE))
        for tema, datos in TEMAS.items():
            responde = set(re.findall(r'(--[btzg]-[a-z0-9-]+):', recurso('temas/%s.css' % tema) + '\n'.join(paso.piezas(tema, datos)) + MONTAJE))
            faltan = preguntas - responde
            if tema == 'retazos':       # su letrero, su estandarte y sus precios se ponen de otra manera
                faltan -= {'--z-letrero', '--z-palomita', '--z-tache', '--z-signo', '--z-precio', *(p for p in faltan if p.startswith(('--z-estandarte', '--t-logo')))}
            with self.subTest(tema):
                self.assertFalse(faltan)

    def test_los_mismos_temas_en_el_servidor(self):
        funcion = SITIO.lee('supabase/v32.0-temas.sql').split('language sql')[1].split('$$;')[0]
        self.assertEqual(set(re.findall(r"'([a-z]+)'", funcion)) - {'principal', 'auto'}, set(LISTA))

    def test_sus_letras_estan_en_el_sitio_con_su_licencia(self):
        for tema in TEMAS:
            for archivo in re.findall(r'url\((fuentes/[^)]+)\)', recurso('temas/%s.css' % tema)):
                with self.subTest(archivo):
                    self.assertTrue(SITIO.existe(archivo))
                    familia = re.sub(r'-\d+\.woff2$', '', os.path.basename(archivo)).replace('-', '')
                    self.assertIn(familia, [os.path.basename(licencia)[4:-4].lower() for licencia in SITIO.archivos('fuentes/OFL-*.txt')])


class LasCosturas(unittest.TestCase):
    @staticmethod
    def con_focos(ancho=400, cada=40, alto=60) -> np.ndarray:
        """Un botón con puntas rojas y un foco cada cuarenta pixeles."""
        dibujo = np.zeros((alto, ancho, 4), np.uint8)
        dibujo[..., 3] = 255
        dibujo[..., 1] = np.uint8(100 + 80 * np.sin(np.arange(ancho) * 2 * np.pi / cada))
        dibujo[:, :40, 2] = dibujo[:, -40:, 2] = 255
        return dibujo

    def test_el_tramo_que_se_repite_mide_una_vuelta_completa(self):
        compacta = costuras.banda(self.con_focos(), 40, 40, 25)
        self.assertEqual((compacta.shape[1] - 80) % 40, 0)
        self.assertLess(compacta.shape[1], 400)

    def test_las_puntas_quedan_igual(self):
        original = self.con_focos()
        for liso in (False, True):
            compacta = costuras.banda(original, 40, 40, 25, liso)
            np.testing.assert_array_equal(compacta[:, :40], original[:, :40])
            np.testing.assert_array_equal(compacta[:, -40:], original[:, -40:])

    def test_un_marco_guarda_sus_esquinas_y_queda_hueco(self):
        original = np.maximum(self.con_focos(400, 40, 400), self.con_focos(400, 40, 400).swapaxes(0, 1))
        compacto = costuras.marco(original, (50, 50, 50, 50), 25)
        np.testing.assert_array_equal(compacto[:50, :50], original[:50, :50])
        np.testing.assert_array_equal(compacto[-50:, -50:], original[-50:, -50:])
        self.assertEqual(compacto[60:-60, 60:-60, 3].max(), 0)

    def test_una_textura_empata_consigo_misma(self):
        ruido = np.random.default_rng(3).integers(0, 255, (120, 120, 4), np.uint8)
        ruido[..., 3] = 255
        suave = costuras.sin_costura(ruido, 20)
        self.assertEqual(suave.shape, (100, 100, 4))
        np.testing.assert_array_equal(suave[20:, -1], ruido[20:100, 99], 'su última columna es la de siempre')
        np.testing.assert_array_equal(suave[20:, 0], ruido[20:100, 100], 'y la primera, la que le seguía en el dibujo')


class LasMedidas(unittest.TestCase):
    PIEZA = {'caja': [0, 0, 1000, 200], 'puntas': [100, 50], 'alto': '50px'}

    def test_las_puntas_guardan_su_proporcion(self):
        self.assertEqual(temas.borde_de_banda('cine', 'menu', self.PIEZA),
                         'url(img/temas/cine/menu.webp) 100% 25 0 50/100% min(12.5px,50%) 0 min(25px,50%)/0 round')

    def test_lo_que_crece_con_su_letra_va_en_em(self):
        self.assertIn('min(1em,50%)', temas.borde_de_banda('cine', 'boton', {**self.PIEZA, 'alto': '2em'}))

    def test_nunca_se_agranda_un_dibujo(self):
        self.assertEqual(temas.escala({**self.PIEZA, 'alto': '500px'}), 1)


if __name__ == '__main__':
    unittest.main()
