"""Las tres ruedas en el servidor: cada una con sus tres vueltas, sus premios y su blindaje (supabase/v35.1-ruedas.sql).

Uso:  python3 ruedas_servidor.py        (pide el Postgres local de ../../v256/LEEME.md)
"""
import collections
import json
import pathlib
import subprocess
import sys
import unittest

AQUI = pathlib.Path(__file__).resolve()
HERRAMIENTAS = AQUI.parents[2]
sys.path[:0] = [str(HERRAMIENTAS / 'blindaje' / 'pruebas'), str(HERRAMIENTAS / 'v256' / 'pruebas')]

from escenario import DE_VISITA, Mundo  # noqa: E402  (va después de poner la ruta)
from nube_de_pruebas import aplica_reglas, base_nueva  # noqa: E402

REGLAS = 'v35.1-ruedas.sql'
RUEDAS = ('arbol', 'dulce', 'aurora')
COMIDA, PINCEL = 2, 5
TIRADAS = 600


def pesos_de_la_pagina() -> dict[str, list[int]]:
    """Los pesos que enseña «Premios de la rueda», leídos del módulo que los usa."""
    lee = "import { ponLaPagina } from './prueba/navegador.mjs'; ponLaPagina();" \
          "const { RUEDAS } = await import('./src/economia/rueda.js');" \
          "console.log(JSON.stringify(Object.fromEntries(Object.entries(RUEDAS).map(([cual, { pesos }]) => [cual, pesos]))));process.exit();"
    dicho = subprocess.run(['node', '--input-type=module', '-e', lee], cwd=HERRAMIENTAS / 'portal', check=True, capture_output=True, text=True)
    return json.loads(dicho.stdout.splitlines()[-1])


class TresRuedas(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva(antes_de=REGLAS)
        cls.mundo = Mundo()
        cls.addClassCleanup(cls.mundo.cierra)
        cls.de_antes = cls.mundo.cuenta('De antes')
        cls.cerrada = cls.mundo.pide(cls.de_antes, 'rueda_girar', 'dulce')
        cls.mundo.pide(cls.de_antes, 'rueda_girar', 'arbol')
        aplica_reglas(REGLAS)
        aplica_reglas(REGLAS)          # correrlas dos veces deja lo mismo

    def setUp(self):
        self.ana = self.mundo.cuenta('Ana' + self.id().rsplit('.', 1)[1][-12:])

    def gira(self, rueda, quien=None):
        return self.mundo.pide(quien or self.ana, 'rueda_girar', rueda)

    def test_abre_las_dos_que_estaban_cerradas_sin_tocar_lo_girado(self):
        self.assertFalse(self.cerrada.acepto)
        self.assertEqual(self.mundo.pide(self.de_antes, 'ruedas_hoy').valor, {'arbol': 1})
        self.assertEqual(self.gira('dulce', self.de_antes).valor['n'], 1)

    def test_tres_vueltas_en_cada_una(self):
        for rueda in RUEDAS:
            vueltas = [self.gira(rueda) for _ in range(4)]
            self.assertEqual([(una.valor['n'], una.valor['quedan']) for una in vueltas[:3]], [(1, 2), (2, 1), (3, 0)])
            self.assertFalse(vueltas[3].acepto or vueltas[3].se_rompio, vueltas[3])
            self.assertIn('3 vueltas', vueltas[3].dice)
        self.assertEqual(self.mundo.pide(self.ana, 'ruedas_hoy').valor, dict.fromkeys(RUEDAS, 3))

    def test_pedidas_todas_a_la_vez_siguen_siendo_tres_por_rueda(self):
        respuestas = self.mundo.piden_a_la_vez(*[(self.ana, 'rueda_girar', rueda) for rueda in RUEDAS * 8])
        self.assertEqual([una for una in respuestas if una.se_rompio], [])
        self.assertEqual(sum(una.acepto for una in respuestas), 9)
        self.assertEqual(self.mundo.pide(self.ana, 'ruedas_hoy').valor, dict.fromkeys(RUEDAS, 3))

    def test_solo_existen_esas_tres(self):
        for rara in (None, '', 'dorada', 'DULCE', 'dulce ', "dulce' or true --", 'a' * 10_000):
            respuesta = self.gira(rara)
            self.assertEqual((respuesta.codigo, 'Esa rueda no existe' in respuesta.dice), ('22023', True), rara and rara[:20])
        self.assertEqual(self.mundo.cuantos('ruedas_giros where jugador = %s', self.ana), 0)

    def test_sin_cuenta_no_gira(self):
        for rueda in RUEDAS:
            respuesta = self.mundo.pide(DE_VISITA, 'rueda_girar', rueda)
            self.assertFalse(respuesta.acepto or respuesta.se_rompio, respuesta)

    def test_lo_ganado_queda_en_la_partida(self):
        for rueda in RUEDAS:
            antes = self.mundo.partida(self.ana)
            premio = self.gira(rueda).valor
            ahora = self.mundo.partida(self.ana)
            self.assertEqual(ahora['coins'] - antes['coins'], premio['mp'])
            for lugar, bolsa in ((COMIDA, 'inv'), (PINCEL, 'brushes')):
                de_mas = sum(ahora[bolsa].values()) - sum(antes[bolsa].values())
                self.assertEqual(de_mas, int(premio['o'] == lugar), (rueda, premio))

    def test_cada_rueda_da_mas_seguido_lo_suyo_y_lo_mismo_que_dice_la_pagina(self):
        pesos = pesos_de_la_pagina()
        for rueda in RUEDAS:
            salio = collections.Counter()
            for _ in range(TIRADAS):
                self.mundo.raiz('delete from ruedas_giros where jugador = %s', self.ana)
                salio[self.gira(rueda).valor['o']] += 1
            for lugar, peso in enumerate(pesos[rueda]):
                por_ciento = 100 * salio[lugar] / TIRADAS
                error = (peso * (100 - peso) / TIRADAS) ** 0.5          # cinco desviaciones: falla por azar una vez en un millón
                self.assertLess(abs(por_ciento - peso), 5 * error, (rueda, lugar, por_ciento, peso))


if __name__ == '__main__':
    unittest.main(verbosity=1)
