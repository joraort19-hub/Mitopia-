"""La base de pruebas vista por alguien que quiere romperla: cuentas con cualquier partida y llamadas a cualquier función.

Lo usan ``datos_raros.py``, ``partidas_hostiles.py`` y ``a_la_vez.py``. Todo pasa en un Postgres local, nunca en el de verdad.
"""
import json
import pathlib
import sys
import threading

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(HERRAMIENTAS / 'v256' / 'pruebas'))

import psycopg2  # noqa: E402  (va después de poner la ruta)
from psycopg2.extras import Json  # noqa: E402

from nube_de_pruebas import supabase_falso  # noqa: E402
from servidor_de_pruebas import Servidor  # noqa: E402

DE_VISITA = None
# Lo que una función contesta a propósito: un dato que no acepta, una regla del juego o un permiso que falta.
CONTESTA_A_PROPOSITO = {'22023', 'P0001', '42501'}
PARTIDA = {'eco': 100, 'coins': 5000, 'inv': {'manzana': 3, 'pan': 20}, 'brushes': {'azul': 1}, 'owned': ['lampara', 'silla'],
           'galeria': ['silla'], 'pets': []}


class Respuesta:
    """Lo que contestó el servidor: ``valor`` si aceptó; ``codigo`` y ``dice`` si no."""

    def __init__(self, valor=None, codigo: str | None = None, dice: str = ''):
        self.valor, self.codigo, self.dice = valor, codigo, dice

    @property
    def acepto(self) -> bool:
        return self.codigo is None

    @property
    def se_rompio(self) -> bool:
        """Falló por algo que la función no previó: un error de la base en vez de una respuesta."""
        return not self.acepto and self.codigo not in CONTESTA_A_PROPOSITO

    def __repr__(self) -> str:
        return json.dumps(self.valor, ensure_ascii=False, default=str)[:90] if self.acepto else f'{self.codigo} {self.dice}'


def pide(conexion, jugador: str | None, funcion: str, *argumentos, guarda: bool = True, tipos: list[str] | None = None) -> Respuesta:
    """Llama a una función como la llama el sitio, con la sesión de ``jugador``. ``tipos`` distingue dos funciones del mismo nombre."""
    huecos = ['%s::' + tipo for tipo in tipos] if tipos else ['%s'] * len(argumentos)
    with conexion.cursor() as cursor:
        try:
            cursor.execute('set local role ' + ('authenticated' if jugador else 'anon'))
            cursor.execute("select set_config('request.jwt.claim.sub', %s, true)", (jugador or '',))
            cursor.execute("set local statement_timeout = '5s'")
            cursor.execute('select public.%s(%s)' % (funcion, ', '.join(huecos)),
                           [Json(uno) if isinstance(uno, (dict, list)) and not tipos else uno for uno in argumentos])
            valor = cursor.fetchone()[0]
        except psycopg2.Error as error:
            conexion.rollback()
            return Respuesta(codigo=error.pgcode, dice=str(error).split('\n')[0][:120])
    conexion.commit() if guarda else conexion.rollback()
    return Respuesta(valor)


class Mundo(Servidor):
    """La base de pruebas, con lo que hace falta para portarse mal en ella."""

    def cuenta(self, nombre: str, partida: dict | None = PARTIDA, administra: bool = False) -> str:
        """Una cuenta puesta a mano, sin pasar por ``guardar_partida``: así puede traer lo que una de antes ya tuviera."""
        (quien,), = self.raiz('insert into auth.users(id, last_sign_in_at) values (gen_random_uuid(), now()) returning id::text')
        self.raiz('insert into perfiles(id, nick) values (%s, %s)', quien, nombre)
        if partida is not None:
            self.raiz("insert into partidas(id, datos, cuenta, version) values (%s, %s, '{}', 1)", quien, Json(partida))
        if administra:
            self.raiz('insert into admins(id) values (%s)', quien)
        return quien

    def partida(self, jugador: str) -> dict:
        (datos,), = self.raiz('select datos from partidas where id = %s', jugador)
        return datos

    def tiene(self, jugador: str, objeto: str) -> int:
        return self.partida(jugador)['inv'].get(objeto, 0)

    def cuantos(self, sql: str, *argumentos) -> int:
        (total,), = self.raiz('select count(*) from ' + sql, *argumentos)
        return total

    def pide(self, jugador: str | None, funcion: str, *argumentos, **como) -> Respuesta:
        return pide(self.db, jugador, funcion, *argumentos, **como)

    def piden_a_la_vez(self, *llamadas: tuple) -> list[Respuesta]:
        """Cada llamada, ``(jugador, función, argumentos…)``, por su propia conexión y todas en el mismo instante."""
        respuestas = [None] * len(llamadas)
        salida = threading.Barrier(len(llamadas))

        def corre(turno: int, llamada: tuple) -> None:
            conexion = psycopg2.connect(supabase_falso.DSN)
            salida.wait()
            respuestas[turno] = pide(conexion, *llamada)
            conexion.close()

        hilos = [threading.Thread(target=corre, args=una) for una in enumerate(llamadas)]
        for hilo in hilos:
            hilo.start()
        for hilo in hilos:
            hilo.join()
        return respuestas
