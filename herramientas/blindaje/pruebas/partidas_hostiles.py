"""Partidas mal hechas a propósito, guardadas por el camino de verdad, y lo que les pasa después a todos los demás.

La partida la escribe el navegador, así que cualquiera puede cambiarla. Lo peor que debe lograr es estropear su propia
partida: ninguna función se rompe, nadie más lo nota y el Centro de mando sigue abriendo.

Uso:  python3 partidas_hostiles.py
"""
import unittest

from escenario import DE_VISITA, PARTIDA, Mundo

from nube_de_pruebas import base_nueva

SIN = object()                                                     # el dato no viene
HOSTILES = {
    'sin Mitopuntos': {'coins': SIN}, 'sin Mitpets': {'pets': SIN}, 'Mitopuntos sin fin': {'coins': 1e300},
    'Mitopuntos negativos': {'coins': -1e9}, 'Mitopuntos con decimales': {'coins': 10.75}, 'Mitopuntos de texto': {'coins': 'x'},
    'mochila en lista': {'inv': [1, 2]}, 'mochila en cero': {'inv': 0}, 'media manzana': {'inv': {'manzana': 2.5}},
    'manzanas de texto': {'inv': {'manzana': 'x'}}, 'manzanas negativas': {'inv': {'manzana': -5}},
    'un trillón de manzanas': {'inv': {'manzana': 1e18}}, 'manzanas sin fin': {'inv': {'manzana': 1e300}},
    'pinceles en lista': {'brushes': [1]}, 'objetos sin lista': {'owned': {'a': 1}}, 'objetos en número': {'owned': 3},
    'libro con días inventados': {'libro': {'dias': {'2027-01-01': {'juegos': ['a', {}]}, '2027-02-30': {'juegos': [1, 2]}, 'x': 3}}},
    'libro en lista': {'libro': [1]}, 'libro sin fin': {'libro': {'dias': {'2027-01-01': {'juegos': [1e300, -4]}}}},
    'banco y tienda cambiados': {'banco': 'x', 'tienda': [1]}, 'Mitpets que no lo son': {'pets': [1, None, {'nombre': '<img src=x>'}]},
    'pociones cambiadas': {'pociones': {'rep': '999999', 'hechas': [1], 'tonico': {'p': 1, 'hasta': 'x'}}},
    'eco sin número': {'eco': {'a': 1}}, 'nivel de texto': {'nivel': 'x', 'xp': [1]}}


class PartidasHostiles(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Mundo()
        cls.addClassCleanup(cls.mundo.cierra)
        cls.mundo.vacia()
        cls.otra = cls.mundo.cuenta('Otra')
        cls.jefe = cls.mundo.cuenta('Jefe', administra=True)

    def prepara(self, jugador: str) -> int:
        """Le deja de todo por recibir y devuelve el número de su trueque."""
        raiz = self.mundo.raiz
        raiz("insert into regalos(de, para, objeto, cantidad) values (%s, %s, 'manzana', 2)", self.otra, jugador)
        raiz("""insert into premios(para, mitopuntos, tipo, objeto, cantidad)
                values (%s, 100, 'com', 'pan', 1), (%s, 50, 'pin', 'azul', 1)""", jugador, jugador)
        (trueque,), = raiz("""insert into trueques(de, para, da, pide)
                              values (%s, %s, '[{"o":"manzana","n":1}]', '[{"o":"pan","n":1}]') returning id""", self.otra, jugador)
        return trueque

    def lo_que_sigue(self, jugador: str, datos: dict, trueque: int) -> list[tuple]:
        """Todo lo que esa persona puede hacer con su partida, y lo que los demás ven de ella."""
        suyo = [('enviar_regalo', self.otra, 'manzana', 1, 'x'), ('rueda_girar', 'arbol'), ('reclamar_regalos',), ('reclamar_premios',),
                ('trueque_responder', trueque, True), ('trueque_proponer', self.otra, [{'o': 'manzana', 'n': 1}], [{'o': 'pan', 'n': 1}], ''),
                ('botella_lanzar', 'lampara', 3, 0, {}), ('botella_pescar', 3), ('mundo_migrar', datos, 360), ('mundo_estado',),
                ('mundo_accion', 'comida', 'manzana', 360), ('tablero_premio', 1), ('tablero_cobrar',), ('retos_cobrar',),
                ('meta_reclamar',), ('torneo_reclamar',), ('estado_partida',), ('familiar_estado',), ('mis_premios',)]
        del_centro = [('adm_resumen',), ('adm_jugadores', '', 'mitopuntos', 50), ('adm_jugador', jugador), ('adm_economia', 30),
                      ('adm_embudo', 30), ('adm_uso', 30), ('adm_salud',), ('adm_copias', jugador)]
        return [*((jugador, *una) for una in suyo), (self.otra, 'mundo_perfil', jugador), (self.otra, 'estatuas_plaza'),
                *((self.jefe, *una) for una in del_centro)]

    def test_nadie_mas_lo_nota(self):
        for turno, (cual, cambios) in enumerate(HOSTILES.items()):
            with self.subTest(partida=cual):
                datos = {dato: valor for dato, valor in {**PARTIDA, **cambios}.items() if valor is not SIN}
                nick = 'H%02d' % turno
                jugador = self.mundo.cuenta(nick, partida=None)
                guardada = self.mundo.pide(jugador, 'guardar_partida', datos, {'nick': nick}, 0, 'pc')
                self.assertFalse(guardada.se_rompio, guardada)
                if guardada.acepto:
                    self.sigue_jugando(jugador, nick, datos)
                self.mundo.raiz('delete from auth.users where id = %s', jugador)

    def sigue_jugando(self, jugador: str, nick: str, datos: dict) -> None:
        otra_vez = self.mundo.pide(jugador, 'guardar_partida', datos, {'nick': nick}, 1, 'pc')
        self.assertFalse(otra_vez.se_rompio, otra_vez)
        rotas = []
        for llamada in self.lo_que_sigue(jugador, datos, self.prepara(jugador)):
            respuesta = self.mundo.pide(*llamada)
            if respuesta.se_rompio:
                rotas.append((llamada[1], respuesta))
        self.assertEqual(rotas, [])

    def test_el_primer_guardado_tambien_avisa_al_centro(self):
        """Una partida nueva que ya llega con una fortuna deja su alerta, igual que un salto en una de antes."""
        rica = self.mundo.cuenta('Rica', partida=None)
        self.mundo.pide(rica, 'guardar_partida', {**PARTIDA, 'coins': 900_000_000, 'eco': 5}, {'nick': 'Rica'}, 0, 'pc')
        self.assertGreater(self.mundo.cuantos('alertas where jugador = %s', rica), 0)

    def test_un_nombre_feo_no_entra_ni_en_la_mitpet(self):
        cuenta, = (fila[0] for fila in self.mundo.raiz('insert into auth.users(id) values (gen_random_uuid()) returning id::text'))
        for feo in ('Pendejo', 'P3ndej0', 'llama 5512345678'):
            with self.subTest(nombre=feo):
                self.assertFalse(self.mundo.pide(DE_VISITA, 'nombre_libre', feo).valor)
                with self.assertRaises(Exception):
                    self.mundo.como(cuenta, 'insert into perfiles(id, nick) values (auth.uid(), %s)', feo)


if __name__ == '__main__':
    unittest.main()
