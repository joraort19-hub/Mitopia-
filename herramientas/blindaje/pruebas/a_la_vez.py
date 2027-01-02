"""Lo mismo pedido muchas veces en el mismo instante: doble clic, dos aparatos abiertos o alguien con un programa.

Nada se duplica, nada se pierde, los topes se respetan y nadie ve un error de la base.

Uso:  python3 a_la_vez.py
"""
import unittest

from escenario import DE_VISITA, PARTIDA, Mundo

from nube_de_pruebas import base_nueva

MANZANA, PAN = [{'o': 'manzana', 'n': 1}], [{'o': 'pan', 'n': 1}]
RONDAS = 20


class ALaVez(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Mundo()
        cls.addClassCleanup(cls.mundo.cierra)

    def setUp(self):
        self.mundo.vacia()
        self.ana, self.beto = self.mundo.cuenta('Ana'), self.mundo.cuenta('Beto')

    def piden(self, veces: int, *llamada) -> list:
        respuestas = self.mundo.piden_a_la_vez(*[llamada] * veces)
        self.sin_errores(respuestas)
        return [una for una in respuestas if una.acepto]

    def sin_errores(self, respuestas: list) -> None:
        self.assertEqual([una for una in respuestas if una.se_rompio], [])

    def propone(self, de: str, para: str, da: list, pide: list) -> int:
        self.assertTrue(self.mundo.pide(de, 'trueque_proponer', para, da, pide, '').acepto)
        (trueque,), = self.mundo.raiz('select id from trueques where de = %s', de)
        return trueque

    # ---- la partida ----
    def test_la_primera_partida_desde_dos_aparatos(self):
        nueva = self.mundo.cuenta('Nueva', partida=None)
        self.assertEqual(len(self.piden(8, nueva, 'guardar_partida', PARTIDA, {'nick': 'Nueva'}, 0, 'pc')), 8)
        self.assertEqual(self.mundo.cuantos('partidas where id = %s', nueva), 1)

    # ---- regalos y premios ----
    def test_solo_se_regala_lo_que_se_tiene(self):
        self.assertEqual(len(self.piden(10, self.ana, 'enviar_regalo', self.beto, 'manzana', 1, '')), 3)
        self.assertEqual(self.mundo.tiene(self.ana, 'manzana'), 0)
        self.piden(10, self.beto, 'reclamar_regalos')
        self.assertEqual(self.mundo.tiene(self.beto, 'manzana'), 6)

    def test_quince_regalos_al_dia(self):
        caro = self.mundo.cuenta('Caro', {**PARTIDA, 'inv': {'pan': 100}})
        self.assertEqual(len(self.piden(25, caro, 'enviar_regalo', self.beto, 'pan', 1, '')), 15)

    def test_un_premio_se_recibe_una_vez(self):
        self.mundo.raiz("insert into premios(para, mitopuntos, tipo, objeto, cantidad) values (%s, 100, 'com', 'pan', 2)", self.beto)
        self.piden(10, self.beto, 'reclamar_premios')
        self.assertEqual((self.mundo.tiene(self.beto, 'pan'), self.mundo.partida(self.beto)['coins']), (22, 5100))

    def test_tres_giros_al_dia(self):
        self.assertEqual(len(self.piden(10, self.beto, 'rueda_girar', 'arbol')), 3)

    # ---- trueques ----
    def test_un_trueque_se_acepta_y_se_cobra_una_vez(self):
        trueque = self.propone(self.ana, self.beto, MANZANA, [{'o': 'pan', 'n': 5}])
        self.piden(10, self.beto, 'trueque_responder', trueque, True)
        self.piden(10, self.ana, 'trueque_cobrar')
        self.assertEqual([self.mundo.tiene(quien, que) for quien in (self.ana, self.beto) for que in ('manzana', 'pan')], [2, 25, 4, 15])

    def test_cancelar_y_aceptar_en_el_mismo_instante(self):
        for ronda in range(RONDAS):
            uno, otro = self.mundo.cuenta('X%d' % ronda), self.mundo.cuenta('Y%d' % ronda)
            trueque = self.propone(uno, otro, MANZANA, [{'o': 'pan', 'n': 5}])
            self.sin_errores(self.mundo.piden_a_la_vez((uno, 'trueque_cancelar', trueque), (otro, 'trueque_responder', trueque, True)))
            self.mundo.pide(uno, 'trueque_cobrar')
            self.se_conserva_todo(uno, otro)

    def test_dos_trueques_cruzados(self):
        for ronda in range(RONDAS):
            uno, otro = self.mundo.cuenta('V%d' % ronda), self.mundo.cuenta('W%d' % ronda)
            de_uno, de_otro = self.propone(uno, otro, MANZANA, PAN), self.propone(otro, uno, MANZANA, PAN)
            self.sin_errores(self.mundo.piden_a_la_vez((uno, 'trueque_responder', de_otro, True), (otro, 'trueque_responder', de_uno, True),
                                                       (uno, 'trueque_cobrar'), (otro, 'trueque_cobrar')))
            self.mundo.pide(uno, 'trueque_cobrar')
            self.mundo.pide(otro, 'trueque_cobrar')
            self.se_conserva_todo(uno, otro)

    def se_conserva_todo(self, uno: str, otro: str) -> None:
        for objeto, habia in PARTIDA['inv'].items():
            self.assertEqual(self.mundo.tiene(uno, objeto) + self.mundo.tiene(otro, objeto), 2 * habia, objeto)

    def test_cinco_trueques_abiertos(self):
        ema = self.mundo.cuenta('Ema', {**PARTIDA, 'inv': {'pan': 200}})
        self.assertEqual(len(self.piden(20, ema, 'trueque_proponer', self.beto, PAN, PAN, '')), 5)

    # ---- botellas ----
    def test_una_botella_la_pesca_una_sola_persona(self):
        for ronda in range(RONDAS):
            unico = 'unico%d' % ronda
            lanza, uno, otro = (self.mundo.cuenta(letra + str(ronda), {**PARTIDA, 'owned': ['lampara', unico] if letra == 'L' else ['lampara']})
                                for letra in 'LMN')
            for pescador in (uno, otro):                      # para pescar hay que haber lanzado antes
                self.mundo.pide(pescador, 'botella_lanzar', 'lampara', 9, 0, {})
            self.mundo.raiz('update botellas set pescada = now(), para = null where pescada is null')
            self.mundo.pide(lanza, 'botella_lanzar', unico, 3, 0, {})
            self.sin_errores(self.mundo.piden_a_la_vez(*[(uno, 'botella_pescar', 3), (otro, 'botella_pescar', 3)] * 3))
            self.assertEqual(sum(self.mundo.partida(quien)['owned'].count(unico) for quien in (lanza, uno, otro)), 1)

    def test_el_mismo_objeto_se_lanza_una_vez(self):
        self.assertEqual(len(self.piden(8, self.ana, 'botella_lanzar', 'lampara', 3, 0, {})), 1)

    # ---- juegos, retos y tablero ----
    def test_seis_juegos_por_minuto(self):
        self.assertEqual(len(self.piden(20, self.ana, 'iniciar_juego', 'dados')), 6)

    def test_una_partida_jugada_cuenta_una_vez(self):
        sesion = self.mundo.pide(self.ana, 'iniciar_juego', 'dados').valor
        self.mundo.raiz("update juegos_sesiones set inicio = now() - interval '60 seconds' where id = %s", sesion)
        contadas = self.piden(8, self.ana, 'registrar_record', sesion, 100, '')
        self.assertEqual(sum(bool(una.valor['ok']) for una in contadas), 1)

    def test_un_reto_se_paga_una_vez(self):
        self.mundo.raiz("""insert into retos(de, para, juego, meta, vence, estado, logrado, cerrado)
                           values (%s, %s, 'dados', 10, now() + interval '1 day', 'ganado', 20, now())""", self.ana, self.beto)
        pagados = self.piden(10, self.beto, 'retos_cobrar')
        gano = self.mundo.partida(self.beto)['coins'] - PARTIDA['coins']
        self.assertGreater(gano, 0)
        self.assertEqual(sum(1 for una in pagados if str(gano) in repr(una)), 1, pagados)

    def test_una_casilla_del_tablero_da_un_premio(self):
        self.piden(8, self.ana, 'tablero_premio', 1)
        self.assertEqual(self.mundo.cuantos('tablero_premios where jugador = %s', self.ana), 1)
        self.piden(8, self.ana, 'tablero_cobrar')

    # ---- clubes y opiniones ----
    def test_cada_quien_funda_un_club(self):
        self.sin_errores(self.mundo.piden_a_la_vez(*[(self.ana, 'club_crear', cual + 1, 1, 1, 1, 1) for cual in range(6)]))
        self.assertEqual(self.mundo.cuantos('clubes where creador = %s', self.ana), 1)

    def test_cien_opiniones_por_hora(self):
        self.mundo.raiz("""insert into opiniones(entendio, facil, volveria, aparato, ancho)
                           select 'si', 'si', 'si', 'otro', 0 from generate_series(1, 95)""")
        self.piden(30, DE_VISITA, 'deja_opinion', 'si', 'si', 'si')
        self.assertEqual(self.mundo.cuantos('opiniones'), 100)
        self.mundo.raiz('truncate opiniones')


if __name__ == '__main__':
    unittest.main()
