"""El revisor de la Carta: qué rompe cada promesa, qué no, y que el sitio de hoy las cumple."""
import json
import os
import unittest
from datetime import date

from comun.sitio import Sitio
from pasos import cierre

from cambios import CARPETA, inventario, revisa
from reglas import promesas

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))


class TuPartidaNoSeBorra(unittest.TestCase):
    def fallas(self, sql: str) -> int:
        return len(promesas.borran_partidas({'prueba.sql': sql}))

    def test_borrar_muchas_cuentas_la_rompe(self):
        for sql in ("delete from auth.users where last_sign_in_at < now() - interval '1 year';",
                    "DELETE FROM public.partidas WHERE actualizado < now() - interval '400 days';",
                    'delete from partidas;', 'truncate perfiles;', 'truncate table public.partidas cascade;', 'drop table if exists partidas;',
                    'delete from auth.users where id = p_id or creado < hoy;', 'delete from only perfiles where jugador = quien;'):
            with self.subTest(sql=sql):
                self.assertEqual(self.fallas(sql), 1)

    def test_la_de_quien_lo_pide_no(self):
        self.assertEqual(self.fallas('begin\n  delete from auth.users where id = p_id;\nend'), 0)

    def test_lo_que_no_es_la_partida_tampoco(self):
        self.assertEqual(self.fallas("delete from partidas_copias where id = 1; delete from plaza where creado < now() - interval '10 minutes';"), 0)

    def test_un_comentario_no_borra_nada(self):
        self.assertEqual(self.fallas('-- delete from partidas;\n/* truncate perfiles; */ select 1;'), 0)


class UnCambioSeAvisaAntes(unittest.TestCase):
    CAMBIO = {'desde': '2027-01-07', 'antes': 'Dice esto.', 'ahora': 'Dirá esto otro.'}

    def fallas(self, carta: str, hoy: date, cambio=CAMBIO) -> int:
        return len(promesas.mal_anunciado(cambio, carta, hoy))

    def test_se_anuncia_con_las_palabras_de_la_carta(self):
        self.assertEqual(self.fallas('<li>Dice esto.</li>', date(2027, 1, 6)), 0)
        self.assertEqual(self.fallas('<li>Dice otra cosa.</li>', date(2027, 1, 6)), 1)

    def test_llegado_el_dia_hay_que_hacerlo(self):
        self.assertEqual(self.fallas('<li>Dice esto.</li>', date(2027, 1, 7)), 1)

    def test_sin_cambio_no_hay_nada_que_revisar(self):
        self.assertEqual(self.fallas('<li>Dice esto.</li>', date(2027, 1, 7), None), 0)


class NiNftNiVenta(unittest.TestCase):
    def test_una_forma_de_cobrar_la_rompe(self):
        for texto in ('<script src="https://js.stripe.com/v3/">', 'window.ethereum.request()', 'new PaymentRequest(formas)', 'Paga con Mercado Pago'):
            with self.subTest(texto=texto):
                self.assertEqual(len(promesas.cobran({'pagina.html': texto})), 1)

    def test_hablar_de_mitopuntos_o_decir_que_no_hay_nft_no(self):
        self.assertEqual(promesas.cobran({'carta.html': 'Ni NFT ni venta de Mitopuntos. Paga 500 MP en la tienda, con franja de rayas (stripes).'}), [])


class NingunObjetoSePierde(unittest.TestCase):
    VENDIDOS = {('acc', 'capa'), ('acc', 'corona'), ('pin', 'nieve')}

    def test_lo_que_se_fue_con_devolucion_no_falta(self):
        self.assertEqual(promesas.desaparecidos(self.VENDIDOS, self.VENDIDOS - {('acc', 'corona')}, {'corona'}), [])

    def test_lo_que_se_fue_sin_devolucion_si(self):
        self.assertEqual([falla.donde for falla in promesas.desaparecidos(self.VENDIDOS, {('acc', 'capa')}, {'nieve'})], ['corona', 'nieve'])

    def test_lo_nuevo_se_anota(self):
        falla, = promesas.sin_anotar(self.VENDIDOS, self.VENDIDOS | {('com', 'taco'), ('acc', 'gorra')})
        self.assertEqual(falla.donde, 'gorra, taco')
        self.assertEqual(promesas.sin_anotar(self.VENDIDOS, {('acc', 'capa')}), [])


class ElSitioDeHoy(unittest.TestCase):
    def test_cumple_la_carta(self):
        self.assertEqual(revisa.fallas_de(SITIO), [])

    def test_la_lista_de_lo_vendido_esta_como_la_escribe_el_paso(self):
        en_disco = SITIO.lee('herramientas/cimientos/datos/vendidos.json')
        self.assertEqual(en_disco, inventario.en_renglones(revisa.vendidos()))
        self.assertGreater(sum(map(len, json.loads(en_disco).values())), 2600)

    def test_ninguna_version_se_cierra_sin_el(self):
        self.assertIn(('cimientos', 'aplica.py', 'revisa'), [(*revisor[0].split(os.sep)[-2:], *revisor[1:]) for revisor in cierre.REVISORES])


if __name__ == '__main__':
    unittest.main()
