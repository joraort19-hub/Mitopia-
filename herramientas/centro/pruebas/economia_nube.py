"""Revisión en navegador · pestaña Economía: el tablero y las palancas, del lado de JROV (opciones 14 y 15).

El tablero se mira con dos semanas de historia sembrada. Después JROV mueve todas las palancas y las regresa a lo de
fábrica. Lo que cambia para quien juega lo revisa ``palancas_nube.py``.

Uso:  MITOPIA_BASE=<base> python3 economia_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
import siembra
from escenario import Dispositivo, Escenario, SOBRA_A_LO_ANCHO, captura, con_comas, corre, dice, en_la_pestana, revisa

PALANCAS = {'tope': 80_000, 'interes': 2, 'interes_max': 30_000, 'rueda': [1_000, 2_000, 3_000, 4_000, 500_000]}


async def el_tablero(e: Escenario, jrov: Dispositivo) -> None:
    await en_la_pestana(jrov, 'economia')
    hoy = e.nube.sql('select sum(nace)::bigint, sum(gasta)::bigint from economia_dia where dia = mitopia_hoy()')[0]
    revisa('el tablero dice lo que nació y se gastó hoy', await dice(jrov, '#pm-economia .mn-tiles', con_comas(hoy[0]), con_comas(hoy[1])), await jrov.ve('#pm-economia .mn-tiles'))
    revisa('una pareja de barras por día', await jrov.pagina.locator('#pm-economia .mn-par').count() == 14)
    altas = await jrov.pagina.eval_on_selector_all('#pm-economia .mn-par i', 'todas => todas.map(i => i.getBoundingClientRect().height)')
    revisa('las barras se ven y ninguna pasa de su recuadro', max(altas) > 60 and min(altas) > 0, altas)
    await jrov.pagina.select_option('#pm-economia [aria-label="Días que se muestran"]', '7')
    await jrov.pagina.wait_for_timeout(900)
    revisa('se puede ver solo una semana', await jrov.pagina.locator('#pm-economia .mn-par').count() == 7)
    revisa('dice de dónde salen y a dónde van', await dice(jrov, '#pm-economia', 'Los juegos', 'Las ruedas', 'Las tiendas', 'La casa y el jardín'))
    await jrov.pagina.click('#pm-economia .mn-tabla-datos summary')
    revisa('los mismos datos, como tabla', await jrov.pagina.locator('#pm-economia .mn-tabla-datos tr').count() == 8)
    revisa('la fila de quienes tienen más empieza por el que más tiene', (await jrov.ve('#pm-economia .mn-quienes li:first-child b')).startswith('Coral'), await jrov.ve('#pm-economia .mn-quienes'))
    await jrov.pagina.click('#pm-economia .mn-quienes li:first-child button')
    await jrov.pagina.wait_for_timeout(1200)
    revisa('de ahí se pasa a la ficha del jugador', await dice(jrov, '#pm-jugadores .mn-ficha', 'Coral'), (await jrov.ve('#pm-jugadores .mn-ficha'))[:200])


async def mueve_las_palancas(e: Escenario, jrov: Dispositivo) -> None:
    await en_la_pestana(jrov, 'economia')
    formulario = '#pm-economia form:has-text("Tope del día")'
    campos = (('Tope del día en los juegos', PALANCAS['tope']), ('Interés del banco', PALANCAS['interes']), ('Interés, a lo más', PALANCAS['interes_max']),
              *zip(('Premio chico', 'Premio mediano', 'Premio bueno', 'Premio grande', 'Premio mayor'), PALANCAS['rueda']))
    for etiqueta, valor in campos:
        await jrov.pagina.fill('%s label:has-text("%s") input' % (formulario, etiqueta), str(valor))
    await captura(jrov, 'economia-palancas')
    await jrov.pagina.click(formulario + ' button.verde-b')
    await jrov.pagina.wait_for_timeout(900)
    revisa('el Centro confirma las palancas', await dice(jrov, '#aviso', 'ya valen para todos'), await jrov.ve('#aviso'))
    llego = e.nube.servidor.rpc({'name': 'mundo_vigente', 'args': {}, 'uid': None})['data']['palancas']
    revisa('el servidor reparte las palancas nuevas', llego == PALANCAS, llego)


async def de_vuelta_a_fabrica(e: Escenario, jrov: Dispositivo, luna: Dispositivo) -> None:
    await en_la_pestana(jrov, 'economia')
    await jrov.pagina.click('#pm-economia button:has-text("Volver a lo de fábrica")')
    await jrov.pagina.wait_for_timeout(900)
    revisa('las palancas vuelven a lo de fábrica', await jrov.pagina.input_value('#pm-economia label:has-text("Tope del día") input') == '150000', await jrov.ve('#aviso'))
    await e.abre(luna, 'banco.html')
    revisa('y a los jugadores también les llega', await dice(luna, '#interes-hoy', '1 % diario, hasta 50,000 Mitopuntos'), await luna.ve('#interes-hoy'))


async def en_celular(jrov: Dispositivo) -> None:
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    await en_la_pestana(jrov, 'economia')
    revisa('la pestaña cabe en un celular', await jrov.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
    await captura(jrov, 'economia-celular')


async def recorrido(e: Escenario) -> None:
    luna = await e.aparato(1280, 850)
    siembra.dos_semanas(e, siembra.vecinos(e))
    jrov = await e.entra_jrov()
    await el_tablero(e, jrov)
    await mueve_las_palancas(e, jrov)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    await e.abre(luna, 'banco.html')
    revisa('el banco ya dice el interés de JROV', await dice(luna, '#interes-hoy', '2 % diario, hasta 30,000 Mitopuntos'), await luna.ve('#interes-hoy'))
    await de_vuelta_a_fabrica(e, jrov, luna)
    await en_celular(jrov)


if __name__ == '__main__':
    corre(recorrido)
