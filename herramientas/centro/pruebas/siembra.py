"""Un mundo con historia para las revisiones del Centro de mando: jugadores, dos semanas de economía, conteos y errores."""
import json
import random

from escenario import Escenario

VECINOS = (('Nube', 'celeste'), ('Trueno', 'draco'), ('Menta', 'krok'), ('Coral', 'keta'))
ERROR = "Cannot read properties of null (reading 'nivel')"


def vecinos(e: Escenario) -> list[str]:
    """Cuatro jugadores más, cada uno con su partida guardada en la nube."""
    ids = []
    for i, (nombre, especie) in enumerate(VECINOS):
        jugador = '00000000-0000-4000-8000-00000000000%d' % (i + 2)
        partida = {'coins': 40_000 * (i + 1), 'pets': [], 'inv': {}, 'banco': {'boveda': 90_000 * i}}
        criatura = {'species': especie, 'name': nombre, 'c1': '#8fd3ff', 'c2': '#ffffff', 'c3': '#3b7dd8', 'pattern': 'liso', 'eyes': 'brillantes', 'mouth': 'sonrisa'}
        e.nube.sql("insert into auth.users(id) values ('%s'); insert into perfiles(id, nick, nivel, criatura) values ('%s', '%s', %d, '%s'); select 1"
                   % (jugador, jugador, nombre, i + 2, json.dumps(criatura)))
        _, error = e.nube.servidor.tx(jugador, 'select guardar_partida(%s, %s, %s, %s)', (json.dumps(partida), json.dumps({'nick': nombre}), 0, 'prueba'))
        assert not error, error
        ids.append(jugador)
    return ids


def dos_semanas(e: Escenario, jugadores: list[str]) -> None:
    """Lo que ganó y gastó cada quien por día, y los conteos anónimos de esos días. Siempre los mismos números."""
    azar = random.Random(30)
    renglones, conteos = [], []
    for dia in range(14):
        for jugador in jugadores:
            for origen, nace, gasta in (('juegos', 60_000, 0), ('ruedas', 20_000, 0), ('regalos', 9_000, 0), ('banco', 4_000, 0), ('tiendas', 5_000, 38_000), ('cuarto', 0, 12_000)):
                renglones.append("(mitopia_hoy() - %d, '%s', '%s', %d, %d)" % (dia, jugador, origen, nace * azar.uniform(.3, 1.3), gasta * azar.uniform(.2, 1.4)))
        for clave, n in (('embudo:llega', 20), ('embudo:adopta', 12), ('embudo:juega', 8), ('embudo:cuenta', 5), ('embudo:regresa', 3), ('embudo:semana', 1),
                         ('embudo:mudanza1', 12), ('embudo:mudanza2', 12), ('embudo:mudanza3', 3), ('embudo:mudanza4', 3), ('embudo:mudanza5', 2), ('embudo:mudanza6', 1),
                         ('juego:trineo', 14), ('juego:lava', 9), ('juego:torre', 4), ('termina:trineo', 11), ('termina:lava', 2), ('repite:trineo', 7), ('repite:torre', 1),
                         ('pagina:index', 30), ('pagina:juego-trineo', 14), ('pagina:mercado', 8), ('pagina:carta', 2), ('lugar:isla', 12), ('lugar:aurora', 3), ('tienda:mercado', 8), ('tienda:bazar', 2)):
            conteos.append("(mitopia_hoy() - %d, '%s', %d)" % (dia, clave, n))
    e.nube.sql('insert into economia_dia(dia, jugador, origen, nace, gasta) values %s; insert into conteos(dia, clave, n) values %s on conflict (dia, clave) do update set n = conteos.n + excluded.n; select 1' % (', '.join(renglones), ', '.join(conteos)))
    for _ in range(7):
        e.nube.sql("select anota_error($$%s$$, 'plaza.html', '26.7')" % ERROR)


def alertas(e: Escenario, jugador: str) -> None:
    e.nube.sql("""insert into alertas(jugador, tipo, detalle) values ('%(j)s', 'salto', '{"monedas": 8999000, "objetos": 0, "minutos": 2}'),
        ('%(j)s', 'record', '{"juego": "trineo", "puntos": 999999, "segundos": 3}'); select 1""" % {'j': jugador})
