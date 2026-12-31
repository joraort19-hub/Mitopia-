"""Revisión de las botellas al mar de punta a punta: dos jugadores, cada uno en su dispositivo, y el servidor en medio.

Luna lanza desde su computadora un objeto legendario con su historia; Beto lanza el suyo desde su celular y, cuando
vuelve la marea, pesca el de Luna. Se revisa lo que cada quien ve, lo que queda en su partida de este dispositivo y
en la de la nube, y lo que queda en la tabla de las botellas. El Supabase es de mentira, sobre Postgres real, con
las reglas SQL del repositorio.

Necesita un Postgres local (ver LEEME.md de v256); la base de pruebas se crea de nuevo en cada corrida.
Uso:  python3 botellas_nube.py        CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
"""
import asyncio
import os
import pathlib
import sys
import time

from playwright.async_api import async_playwright

sys.path[:0] = [str(pathlib.Path(__file__).resolve().parents[2] / de / 'pruebas') for de in ('v256', 'centro')]

from escenario import Escenario  # noqa: E402  (va después de poner la ruta)
from nube_de_pruebas import Dispositivo, Nube, base_nueva  # noqa: E402  (va después de poner la ruta)

ESPECIE = 'zig'
LEGENDARIA_DE_LUNA, LEGENDARIA_DE_BETO, COMUN_DE_LUNA = 'mago', 'capa_estelar', 'o24_campanilla'
NIVEL_LEGENDARIO = 9
NOTA, FRASE_DE_LA_NOTA = 2, 'Cuídala mucho: fue mi favorita.'
BITACORA_DE_LUNA = {'desde': '2026-12-01', 'u': 1, 'v': 2, 'g': 1, 's': 1,
                    'n': [['2026-12-20', 'viaje', 'aurora'], ['2026-12-21', 'duelo', 'Pétalo'], ['2026-12-22', 'sueno', 'Ziggy']]}
ANEJA_DE_LUNA = {'a': 2026, 'd': 30}
ESPERA_A_LA_NUBE_MS = 6000
ESPERA_A_QUE_SUBA_S, CADA_CUANTO_MIRA_S = 10.0, 0.2
APARTA_LOS_AVISOS = 'document.querySelectorAll(".dlg, .avisos236").forEach(aviso => aviso.remove())'
# La partida de este dispositivo: se lee y se cambia como lo hace el portal.
CUENTA = "sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion')"
LEE_LA_PARTIDA = '() => MITOPIA_CLASICA.lee(%s)' % CUENTA
PONE_EN_LA_MOCHILA = """([objetos, tesoros]) => {
    const cuenta = %s, partida = MITOPIA_CLASICA.lee(cuenta);
    partida.owned = objetos; partida.clasico.tesoros = tesoros; partida.last = Date.now();
    MITOPIA_CLASICA.escribe(cuenta, partida);
}""" % CUENTA
LLEGA_LA_MAREA = """() => {
    const cuenta = %s, partida = MITOPIA_CLASICA.lee(cuenta);
    for (const botella of partida.clasico.tesoros.mar.enCamino) botella.llega = Date.now() - 1000;
    partida.last = Date.now();
    MITOPIA_CLASICA.escribe(cuenta, partida);
}""" % CUENTA

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:500] if detalle and not cumple else ''))


async def al_muelle(aparato: Dispositivo) -> None:
    await aparato.abre('tesoros.html?hoja=botellas', ESPERA_A_LA_NUBE_MS)
    await aparato.pagina.evaluate(APARTA_LOS_AVISOS)


async def lanza(aparato: Dispositivo, objeto: str, nota: int = 0) -> None:
    pagina = aparato.pagina
    await pagina.click('#botellas-dyn .ts-lanza')
    await pagina.click('dialog.ts-ventana[open] .ts-pieza[data-id="%s"]' % objeto)
    await pagina.check('dialog.ts-ventana[open] input[name="ts-nota"][value="%d"]' % nota)
    await pagina.click('dialog.ts-ventana[open] .ts-al-mar')
    await pagina.wait_for_timeout(ESPERA_A_LA_NUBE_MS)


async def pesca(aparato: Dispositivo) -> str:
    """Pesca la botella que trajo la marea y devuelve lo que dice la tarjeta."""
    pagina = aparato.pagina
    await pagina.click('#botellas-dyn .ts-pesca')
    await pagina.wait_for_selector('.dlg', timeout=15000)
    tarjeta = await pagina.inner_text('.dlg')
    await pagina.wait_for_timeout(ESPERA_A_LA_NUBE_MS)
    return tarjeta


def en_la_nube(nube: Nube, nombre: str) -> dict:
    """La partida guardada en la nube de ese jugador: { version, mochila, tesoros }."""
    (version, mochila, tesoros), = nube.sql(
        "select version, datos->'owned', datos->'clasico'->'tesoros' from partidas where id = (select id from perfiles where nick = '%s')" % nombre)
    return {'version': version, 'mochila': mochila, 'tesoros': tesoros or {}}


async def cuando(lee, cumple):
    """Lo que da `await lee()` en cuanto cumple. La página sube sola su partida después de cada botella y eso tarda
    un momento: se vuelve a leer hasta que cumpla; si no llega a cumplir, devuelve lo último que leyó."""
    limite = time.monotonic() + ESPERA_A_QUE_SUBA_S
    while True:
        leido = await lee()
        if cumple(leido) or time.monotonic() > limite:
            return leido
        await asyncio.sleep(CADA_CUANTO_MIRA_S)


async def ya_en_la_nube(nube: Nube, nombre: str, cumple) -> dict:
    """La partida de ese jugador en la nube, cuando ya trae lo que la página iba a subir."""
    async def lee() -> dict:
        return en_la_nube(nube, nombre)
    return await cuando(lee, cumple)


async def al_parejo(nube: Nube, aparato: Dispositivo, nombre: str) -> tuple:
    """(la versión que este dispositivo cree que tiene la nube, la que la nube tiene de verdad), ya que terminó de subir."""
    async def lee() -> tuple:
        return (await aparato.partida())['version'], en_la_nube(nube, nombre)['version']
    return await cuando(lee, lambda versiones: versiones[0] == versiones[1])


async def main() -> None:
    base_nueva()
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        nube = Nube(chrome)
        nube.enciende_lo_social()      # el mar lleva las botellas a otros jugadores solo con los trueques abiertos
        escenario = Escenario(nube)
        de_luna, de_beto = await escenario.aparato(1280, 850), await escenario.aparato(390, 780, celular=True)
        await nube.crea_la_cuenta(de_luna, 'Luna', ESPECIE, 'Ziggy')
        await nube.crea_la_cuenta(de_beto, 'Beto', ESPECIE, 'Rayo')
        await de_luna.abre('mapa.html')
        await de_luna.pagina.evaluate(PONE_EN_LA_MOCHILA, [[LEGENDARIA_DE_LUNA, COMUN_DE_LUNA],
                                                             {'bitacora': {LEGENDARIA_DE_LUNA: BITACORA_DE_LUNA}, 'anejo': {LEGENDARIA_DE_LUNA: ANEJA_DE_LUNA}}])
        await de_beto.abre('mapa.html')
        await de_beto.pagina.evaluate(PONE_EN_LA_MOCHILA, [[LEGENDARIA_DE_BETO], {}])

        # Luna lanza su legendaria.
        await al_muelle(de_luna)
        estado = await de_luna.ve('#ts-estado-mar')
        revisa('con la cuenta conectada, el muelle dice que el mar llega a otros jugadores', 'conectado con el Mundo en línea' in estado, estado)
        await lanza(de_luna, LEGENDARIA_DE_LUNA, NOTA)
        botellas = nube.sql("select p.nick, b.objeto, b.nivel, b.nota, b.historia, b.para from botellas b join perfiles p on p.id = b.de")
        historia_sin_nombres = {'a': [ANEJA_DE_LUNA['a'], ANEJA_DE_LUNA['d']],
                                'h': {'u': 1, 'v': 2, 'g': 1, 's': 1, 'n': BITACORA_DE_LUNA['n'][:2] + [['2026-12-22', 'sueno', '']]}}
        revisa('la botella de Luna queda en el mar con su nivel, su nota y su historia sin nombres propios',
               botellas == [('Luna', LEGENDARIA_DE_LUNA, NIVEL_LEGENDARIO, NOTA, historia_sin_nombres, None)], botellas)
        suya = await de_luna.pagina.evaluate(LEE_LA_PARTIDA)
        guardada = await ya_en_la_nube(nube, 'Luna', lambda partida: len(partida['tesoros'].get('mar', {}).get('enCamino', [])) == 1)
        revisa('el objeto sale de la mochila de Luna, aquí y en la nube',
               LEGENDARIA_DE_LUNA not in suya['owned'] and guardada['mochila'] == [COMUN_DE_LUNA], (suya['owned'], guardada['mochila']))
        revisa('la nube también guarda que la marea le debe una botella',
               len(guardada['tesoros'].get('mar', {}).get('enCamino', [])) == 1, guardada['tesoros'].get('mar'))
        versiones = await al_parejo(nube, de_luna, 'Luna')
        revisa('el dispositivo de Luna y la nube quedan en la misma versión', versiones[0] == versiones[1], versiones)
        cargas = de_luna.cargas
        await al_muelle(de_luna)
        revisa('al volver al muelle la página no se recarga para bajar la partida', de_luna.cargas == cargas + 1, (cargas, de_luna.cargas))
        tesoros = (await de_luna.pagina.evaluate(LEE_LA_PARTIDA))['clasico']['tesoros']
        revisa('las marcas de la pieza (bitácora y añeja) se fueron con ella',
               LEGENDARIA_DE_LUNA not in tesoros['bitacora'] and LEGENDARIA_DE_LUNA not in tesoros['anejo'], tesoros)

        # Beto lanza la suya desde el celular y, cuando vuelve la marea, pesca la de Luna.
        await al_muelle(de_beto)
        await lanza(de_beto, LEGENDARIA_DE_BETO)
        await de_beto.pagina.evaluate(LLEGA_LA_MAREA)
        await al_muelle(de_beto)
        tarjeta = await pesca(de_beto)
        revisa('Beto pesca la botella de Luna, con su nota', 'Te la manda Luna.' in tarjeta and FRASE_DE_LA_NOTA in tarjeta and 'Sombrero de mago' in tarjeta, tarjeta)
        revisa('la tarjeta cuenta lo que trae su bitácora', 'Trae su bitácora: 2 viajes, 1 duelo ganado y 1 dueño antes que tú.' in tarjeta, tarjeta)
        suya = await de_beto.pagina.evaluate(LEE_LA_PARTIDA)
        hoja = suya['clasico']['tesoros']['bitacora'].get(LEGENDARIA_DE_LUNA) or {}
        revisa('la pieza llega a la mochila de Beto con un dueño más y el cruce del mar anotado',
               LEGENDARIA_DE_LUNA in suya['owned'] and (hoja.get('u'), hoja.get('v'), hoja.get('g')) == (2, 3, 1) and hoja.get('n', [[]])[-1][1:] == ['mar', 'Luna'], hoja)
        revisa('y sigue siendo añeja', suya['clasico']['tesoros']['anejo'].get(LEGENDARIA_DE_LUNA) == ANEJA_DE_LUNA, suya['clasico']['tesoros']['anejo'])
        guardada = await ya_en_la_nube(nube, 'Beto', lambda partida: LEGENDARIA_DE_LUNA in partida['tesoros'].get('bitacora', {}))
        revisa('la nube guarda la pieza de Beto con su bitácora',
               guardada['mochila'] == [LEGENDARIA_DE_LUNA] and guardada['tesoros'].get('bitacora', {}).get(LEGENDARIA_DE_LUNA, {}).get('u') == 2, guardada)
        versiones = await al_parejo(nube, de_beto, 'Beto')
        revisa('el dispositivo de Beto y la nube quedan en la misma versión', versiones[0] == versiones[1], versiones)
        pescadas = nube.sql("select b.objeto, p.nick, b.pescada is not null, b.vista from botellas b left join perfiles p on p.id = b.para order by b.id")
        revisa('en la tabla, la de Luna quedó pescada por Beto y la de Beto sigue en el mar',
               pescadas == [(LEGENDARIA_DE_LUNA, 'Beto', True, False), (LEGENDARIA_DE_BETO, None, False, False)], pescadas)

        # Luna se entera, y cuando vuelve su marea pesca la de Beto.
        await de_luna.pagina.evaluate(LLEGA_LA_MAREA)
        await al_muelle(de_luna)
        diario = await de_luna.ve('#botellas-dyn .ts-bitacora')
        revisa('Luna ve en su diario quién pescó su botella', 'Beto pescó tu botella con sombrero de mago.' in diario, diario)
        revisa('y el servidor ya no se lo vuelve a contar', nube.sql("select vista from botellas where objeto = '%s'" % LEGENDARIA_DE_LUNA) == [(True,)])
        tarjeta = await pesca(de_luna)
        revisa('Luna pesca la botella de Beto', 'Te la manda Beto.' in tarjeta and 'Capa estelar' in tarjeta, tarjeta)
        revisa('el mar queda vacío', nube.sql('select count(*) from botellas where pescada is null') == [(0,)])

        # Con la cuenta en pausa, el servidor no deja lanzar y la página enseña su mensaje.
        nube.sql("insert into suspensiones(jugador, hasta) select id, now() + interval '1 day' from perfiles where nick = 'Luna' returning 1")
        await al_muelle(de_luna)
        await lanza(de_luna, COMUN_DE_LUNA)
        aviso = await de_luna.ve('#aviso')
        suya = await de_luna.pagina.evaluate(LEE_LA_PARTIDA)
        revisa('con la cuenta en pausa la botella no sale y se explica por qué', 'Tu cuenta está en pausa' in aviso and COMUN_DE_LUNA in suya['owned'], (aviso, suya['owned']))

        revisa('sin errores de JavaScript en ninguna página', not nube.errores, nube.errores[:3])
        await chrome.close()
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    asyncio.run(main())
