"""La noticia y la versión de la v26.1."""
import json
import os
import unittest

from pasos import cierre

import cambios

NIVELES = os.path.join(cambios.HERRAMIENTAS, 'juegos3d', 'src', 'datos', 'aventuras.json')


class LaNoticia(unittest.TestCase):
    """La noticia se escribe a mano: si los niveles de su tierra cambian, tiene que cambiar con ellos."""

    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')
        with open(NIVELES, encoding='utf-8') as archivo:
            tabla = json.load(archivo)
        self.premios, self.isla = tabla['premios'], tabla['tierras']['isla']

    def test_dice_cuantos_niveles_hay_y_quien_es_el_guardian(self):
        self.assertIn('%d niveles y un duelo con %s' % (len(self.isla['niveles']), self.isla['guardian']['nombre']), self.noticia)
        self.assertIn('un sendero de %d paradas' % len(self.isla['niveles']), self.noticia)

    def test_las_metas_que_pone_de_ejemplo_son_las_de_los_primeros_niveles(self):
        for nivel in self.isla['niveles'][:3]:
            self.assertIn('«%s»' % nivel['di'], self.noticia)

    def test_dice_los_premios_de_la_tabla(self):
        self.assertIn('Cada estrella nueva vale {:,} Mitopuntos'.format(self.premios['porEstrella']), self.noticia)
        self.assertIn('por primera vez, {:,} más'.format(self.premios['porGuardian']), self.noticia)

    def test_lleva_a_la_pagina_de_la_aventura(self):
        self.assertIn('href="aventura-isla.html"', self.noticia)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-26', '20:00')
        self.assertIn('id="n26-1"', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


if __name__ == '__main__':
    unittest.main()
