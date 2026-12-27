"""Revisión en navegador · alertas agrupadas y a la medida, congelar una partida y sus copias (opciones 16, 17 y 18).

Luna da dos motivos de alerta. JROV la ve en un solo renglón, la congela desde ahí, cambia qué le avisa, la descongela en
su ficha y regresa su partida a la copia de ayer; Luna recibe esa partida la próxima vez que se conecta.

Uso:  MITOPIA_BASE=<base> python3 cuidado_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
import siembra
from escenario import Dispositivo, Escenario, SOBRA_A_LO_ANCHO, captura, corre, dice, en_la_pestana, revisa

RENGLON = '#pm-moderacion .mn-quienes li:has(b:text-is("Luna"))'
MODAL = '.mn-modal'


async def pulsa(jrov: Dispositivo, donde: str, boton: str, espera_ms: int = 900) -> None:
    await jrov.pagina.click('%s button:has-text("%s")' % (donde, boton))
    await jrov.pagina.wait_for_timeout(espera_ms)


async def las_alertas(e: Escenario, jrov: Dispositivo) -> None:
    await en_la_pestana(jrov, 'moderacion')
    revisa('las dos alertas de Luna van en un solo renglón', await jrov.pagina.locator(RENGLON).count() == 1 and await dice(jrov, '#pm-moderacion .mn-quienes', 'Luna', '2 alertas', '8,999,000'), await jrov.ve('#pm-moderacion .mn-quienes'))
    await captura(jrov, 'moderacion-alertas')
    await pulsa(jrov, RENGLON, 'Congelar partida')
    await jrov.pagina.fill(MODAL + ' input', 'Subió muy rápido')
    await captura(jrov, 'congelar', entera=False)
    await jrov.pagina.click(MODAL + ' button.naranja')
    await jrov.pagina.wait_for_timeout(900)
    revisa('la partida queda congelada y la alerta lo dice', await dice(jrov, RENGLON.split(' li')[0], 'Congelada'), await jrov.ve('#pm-moderacion .mn-quienes'))


async def congelada(e: Escenario, luna: Dispositivo) -> None:
    comida = e.nube.sql("select jsonb_object_keys(datos->'inv') from partidas where id = '%s' limit 1" % e.id_de('Luna'))[0][0]
    _, error = e.como('Luna', "select enviar_regalo('%s', '%s', 1, '')" % (e.id_de('Nube'), comida))
    revisa('congelada no puede regalar y se lo explican', error is not None and 'revis' in str(error).lower(), error)
    await e.abre(luna, 'index.html', 5000)
    revisa('pero sí entra y juega', not await luna.pagina.locator('.manta:visible').count() and (await luna.partida())['monedas'] is not None)


async def a_su_medida(e: Escenario, jrov: Dispositivo) -> None:
    await pulsa(jrov, RENGLON, 'Todo en orden')
    revisa('ya revisadas, dejan de salir', await jrov.pagina.locator(RENGLON).count() == 0 and await dice(jrov, '#pm-moderacion', 'Nada raro por revisar'))
    await jrov.pagina.click('.mn-medidas summary')
    await jrov.pagina.wait_for_timeout(700)
    await jrov.pagina.fill('.mn-medidas [aria-label="Mitopuntos de golpe: de entrada"]', '1000')
    await jrov.pagina.fill('.mn-medidas [aria-label="Mitopuntos de golpe: por cada minuto jugado"]', '0')
    await captura(jrov, 'alertas-a-su-medida')
    await pulsa(jrov, '.mn-medidas', 'Guardar medidas')
    revisa('el Centro confirma las medidas', await dice(jrov, '#aviso', 'Medidas guardadas'), await jrov.ve('#aviso'))


async def salta_la_alerta(e: Escenario, luna: Dispositivo) -> None:
    await luna.gana((await luna.partida())['monedas'] + 50_000)
    await luna.abre('index.html', 6000)
    n = e.nube.sql("select count(*) from alertas where jugador = '%s' and not revisada" % e.id_de('Luna'))[0][0]
    revisa('con la medida nueva, 50,000 de golpe ya avisan', n == 1, n)


async def las_copias(e: Escenario, jrov: Dispositivo, luna: Dispositivo) -> None:
    luna_id = e.id_de('Luna')
    e.nube.sql("""update partidas_copias set tomada = now() - interval '1 day', dia = mitopia_hoy() - 1, datos = jsonb_set(datos, '{coins}', '777000') where jugador = '%s'; select 1""" % luna_id)
    await en_la_pestana(jrov, 'moderacion')
    await pulsa(jrov, RENGLON, 'Ver jugador', 1500)
    ficha = '#pm-jugadores .mn-ficha'
    revisa('la ficha dice que está congelada y por qué', await dice(jrov, ficha, 'Congelada', 'Subió muy rápido'), (await jrov.ve(ficha))[:300])
    revisa('y enseña la copia de ayer', await dice(jrov, ficha, 'Como estaba el', '777,000 MP'), (await jrov.ve(ficha))[-400:])
    await captura(jrov, 'ficha-copias')
    await pulsa(jrov, ficha, 'Descongelar')
    revisa('se descongela desde la ficha', e.nube.sql("select count(*) from congelados")[0][0] == 0 and await dice(jrov, ficha, 'Puede regalar'))
    await pulsa(jrov, ficha, 'Regresar a esta')
    await captura(jrov, 'regresar-copia', entera=False)
    await jrov.pagina.click(MODAL + ' button.naranja')
    await jrov.pagina.wait_for_timeout(900)
    revisa('la copia regresa y lo que tenía queda como otra copia', await dice(jrov, ficha, 'Antes de regresarla'), (await jrov.ve(ficha))[-500:])
    await luna.abre('index.html', 6000)
    await luna.abre('index.html', 3000)
    revisa('Luna recibe la partida de la copia', (await luna.partida())['monedas'] == 777_000, await luna.partida())


async def en_celular(jrov: Dispositivo) -> None:
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    await captura(jrov, 'ficha-copias-celular')
    revisa('la ficha cabe en un celular', await jrov.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
    await en_la_pestana(jrov, 'moderacion')
    revisa('las alertas caben en un celular', await jrov.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
    await captura(jrov, 'moderacion-alertas-celular')


async def recorrido(e: Escenario) -> None:
    luna = await e.aparato(1280, 850)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    siembra.vecinos(e)
    siembra.alertas(e, e.id_de('Luna'))
    jrov = await e.entra_jrov()
    await las_alertas(e, jrov)
    await congelada(e, luna)
    await a_su_medida(e, jrov)
    await salta_la_alerta(e, luna)
    await las_copias(e, jrov, luna)
    await en_celular(jrov)


if __name__ == '__main__':
    corre(recorrido)
