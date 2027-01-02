"""Cada función que un jugador puede llamar, con cada mezcla de datos raros y con cada clase de partida: unas 60,000 llamadas.

Una función contesta o dice que no; nunca se rompe. Lo que un CHECK de la tabla rechaza también vale: el dato no entró.
Ninguna llamada se guarda. Tarda medio minuto.

Uso:  python3 datos_raros.py
"""
import collections
import itertools
import random
import unittest

from escenario import DE_VISITA, PARTIDA, Mundo

from nube_de_pruebas import base_nueva

POR_FUNCION = 160                                            # mezclas; si hay más, un sorteo que siempre sale igual
LA_TABLA_NO_LO_ACEPTA = '23514'
ADMIN = 'administra'
ENTERO_MENOR, ENTERO_MAYOR = -2_147_483_647, 2_147_483_647
VALORES = {
    'text': [None, '', 'manzana', 'dados', 'x' * 5000, "'; drop table perfiles;--", '<img src=x onerror=alert(1)>', '\u200b', 'arbol',
             'raiz', 'bosque', '1234', 'ñandú 🎉'],
    'integer': [None, 0, 1, -1, 5, ENTERO_MAYOR, ENTERO_MENOR],
    'bigint': [None, 0, 1, -1, 9_223_372_036_854_775_807],
    'uuid': [None, '00000000-0000-0000-0000-000000000000', 'OTRA', 'YO', 'SU SESION'],
    'jsonb': [None, 'null', '{}', '[]', '5', '"x"', '{"coins":5,"inv":{"a":1}}', '[{"o":"manzana","n":1}]', '[{"o":null,"n":null}]',
              '[{"o":"manzana","n":1.5}]', '[{"o":"manzana","n":99999999999}]', '{"inv":[],"coins":{}}', '{"coins":1e400}', '[1,2]',
              '{"a":{"b":{"c":[]}}}'],
    'boolean': [None, True, False],
    'date': [None, '2027-01-01', '1900-01-01', '2100-12-31'],
    'text[]': [None, [], ['a'], [None], ['x' * 3000], ['pagina:index'] * 300],
    'timestamp without time zone': [None, '2027-01-01', '1900-01-01'],
    'timestamp with time zone': [None, '2027-01-01', '1900-01-01']}
PARTIDAS = {
    'buena': PARTIDA, 'vacía': {}, 'media manzana': {**PARTIDA, 'inv': {'manzana': 1.5, 'pan': 2}},
    'manzanas de texto': {**PARTIDA, 'inv': {'manzana': 'muchas'}}, 'sin mochila': {**PARTIDA, 'inv': None},
    'mochila en lista': {**PARTIDA, 'inv': [1, 2]}, 'mochila enorme': {**PARTIDA, 'inv': {'manzana': 99_999_999_999_999}},
    'Mitopuntos de texto': {**PARTIDA, 'coins': 'x'}, 'Mitopuntos en lista': {**PARTIDA, 'coins': [1]},
    'Mitopuntos negativos': {**PARTIDA, 'coins': -5}, 'Mitopuntos sin fin': {**PARTIDA, 'coins': 1e300},
    'objetos sin lista': {**PARTIDA, 'owned': {'a': 1}}}
LAS_QUE_SE_PUEDEN_LLAMAR = """
    select p.proname, coalesce((select array_agg(format_type(tipo, null) order by turno)
                                from unnest(p.proargtypes) with ordinality as x(tipo, turno)), '{}')
      from pg_proc p
     where pronamespace = 'public'::regnamespace and prorettype <> 'trigger'::regtype
       and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))
     order by 1, 2"""


class DatosRaros(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        base_nueva()
        cls.mundo = Mundo()
        cls.addClassCleanup(cls.mundo.cierra)
        cls.mundo.vacia()
        cls.otra = cls.mundo.cuenta('Otra')
        cls.jugadores = {'de visita': DE_VISITA, 'sin partida': cls.mundo.cuenta('Sinpartida', partida=None),
                         ADMIN: cls.mundo.cuenta('Jefe', administra=True),
                         **{cual: cls.mundo.cuenta('J%02d' % turno, partida) for turno, (cual, partida) in enumerate(PARTIDAS.items())}}
        cls.sesiones = {cual: cls.con_algo_por_hacer(quien) for cual, quien in cls.jugadores.items() if quien}

    @classmethod
    def con_algo_por_hacer(cls, quien: str) -> str:
        """Un regalo, un premio, un trueque y un reto por contestar, y un juego a medias; devuelve el id de ese juego."""
        raiz = cls.mundo.raiz
        raiz("insert into regalos(de, para, objeto, cantidad) values (%s, %s, 'manzana', 2)", cls.otra, quien)
        raiz("insert into premios(para, mitopuntos, tipo, objeto, cantidad) values (%s, 100, 'com', 'pan', 1)", quien)
        raiz("""insert into trueques(de, para, da, pide)
                values (%s, %s, '[{"o":"manzana","n":1}]', '[{"o":"pan","n":1}]')""", cls.otra, quien)
        raiz("insert into retos(de, para, juego, meta, vence) values (%s, %s, 'dados', 10, now() + interval '1 day')", cls.otra, quien)
        (sesion,), = raiz("""insert into juegos_sesiones(jugador, juego, inicio)
                             values (%s, 'dados', now() - interval '60 seconds') returning id::text""", quien)
        return sesion

    def mezclas(self, tipos: list[str]) -> list[tuple]:
        posibles = [VALORES[tipo] for tipo in tipos]
        total = 1
        for valores in posibles:
            total *= len(valores)
        if total <= POR_FUNCION:
            return list(itertools.product(*posibles))
        sorteo = random.Random(7)
        return [tuple(map(sorteo.choice, posibles)) for _ in range(POR_FUNCION)]

    def quienes(self, funcion: str) -> list[str]:
        """Las del Centro contestan lo mismo a cualquiera que no administre: con uno basta."""
        return ['de visita', 'buena', ADMIN] if funcion.startswith('adm_') else list(self.jugadores)

    def test_ninguna_se_rompe(self):
        rotas, total = collections.Counter(), 0
        for funcion, tipos in self.mundo.raiz(LAS_QUE_SE_PUEDEN_LLAMAR):
            if any(tipo.startswith('mundo_') for tipo in tipos):       # recibe una fila de una tabla: el sitio no la puede llamar
                continue
            for mezcla in self.mezclas(tipos):
                for cual in self.quienes(funcion):
                    total += 1
                    respuesta = self.llama(funcion, tipos, mezcla, cual)
                    if respuesta.se_rompio and respuesta.codigo != LA_TABLA_NO_LO_ACEPTA and cual != ADMIN:
                        rotas[f'{funcion} {respuesta} · {cual}'] += 1
        self.assertEqual(dict(rotas), {})
        self.assertGreater(total, 40_000)

    def llama(self, funcion: str, tipos: list[str], mezcla: tuple, cual: str):
        quien = self.jugadores[cual]
        suyos = {'OTRA': self.otra, 'YO': quien, 'SU SESION': self.sesiones.get(cual)}
        valores = [suyos.get(valor, valor) if tipo == 'uuid' else valor for tipo, valor in zip(tipos, mezcla)]
        return self.mundo.pide(quien, funcion, *valores, guarda=False, tipos=tipos)


if __name__ == '__main__':
    unittest.main()
