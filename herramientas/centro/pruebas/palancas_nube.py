"""Revisión en navegador · lo que las palancas y el premio doble cambian para quien juega (opciones 14, 15 y 19).

Con las palancas de JROV ya movidas, Luna cobra intereses, usa la calculadora, juega y gira la rueda: lo que lee y lo que
recibe deben ser esos números. A media partida empieza un día de premio doble. Al final, lo que ganó debe estar en el
tablero de la economía, cada cosa en su origen.

El juego se simula con el mismo mensaje «fin» que manda al terminar; la partida de verdad la prueba
``../../v268/pruebas/medidor.cjs``.

Uso:  MITOPIA_BASE=<base> python3 palancas_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
from escenario import Dispositivo, Escenario, PASA_UN_MINUTO, captura, con_comas, corre, dice, revisa

PALANCAS = {'tope': 80_000, 'interes': 2, 'interes_max': 30_000, 'rueda': [1_000, 2_000, 3_000, 4_000, 500_000]}
LO_QUE_PAGA_LA_RUEDA = [1_000, 2_000, 0, 3_000, 0, 0, 4_000, 500_000]
ROTULOS = '.r22-disco>span>b'
# El juego queda detenido (no termina solo a media prueba) y anota lo que el portal le dice del medidor.
OYE_AL_PORTAL = '''() => {
    window.requestAnimationFrame = () => 0;
    window.oido = [];
    addEventListener('message', m => m.data && m.data.tipo === 'medidor' && window.oido.push(m.data));
}'''
TERMINA_LA_PARTIDA = "premio => parent.postMessage({ tipo: 'fin', juego: 'trineo', puntos: 900, mitopuntos: premio }, '*')"


async def el_banco(e: Escenario, luna: Dispositivo) -> None:
    await e.abre(luna, 'calculadora.html')
    revisa('la calculadora dice el interés de JROV', await dice(luna, '#interes-hoy', '2 % diario, hasta 30,000 Mitopuntos'), await luna.ve('#interes-hoy'))
    await luna.pagina.evaluate("""() => {
        const uid = sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion'), partida = MITOPIA_CLASICA.lee(uid);
        partida.banco.boveda = 5000000; partida.last = Date.now(); partida.libro = undefined;
        MITOPIA_CLASICA.anota(partida, 'otros'); MITOPIA_CLASICA.escribe(uid, partida);
    }""")
    await e.abre(luna, 'banco.html')
    revisa('el banco ofrece el interés con su máximo nuevo', await dice(luna, '#banco-dyn .tabla', '30,000 MP'), (await luna.ve('#banco-dyn .tabla'))[:200])
    await luna.pagina.click('#banco-dyn :is(a, button):has-text("ntereses")')
    await luna.pagina.wait_for_timeout(1500)
    boveda = await luna.pagina.evaluate("MITOPIA_CLASICA.lee(sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion')).banco.boveda")
    revisa('y eso mismo paga', boveda == 5_030_000, boveda)


async def la_rueda(e: Escenario, luna: Dispositivo, por: int, vueltas: int) -> int:
    """Gira la rueda. Devuelve los Mitopuntos que dio."""
    await e.abre(luna, 'rueda.html')
    rotulos = await luna.pagina.eval_on_selector_all(ROTULOS, 'todos => todos.map(b => b.textContent)')
    esperados = [con_comas(mp * por) for mp in PALANCAS['rueda']]
    revisa('la rueda lleva escritos los premios de JROV (×%d)' % por, all(x in rotulos for x in esperados) and 'Comida' in rotulos and '' not in rotulos, rotulos)
    lista = await luna.pagina.eval_on_selector_all('.premios240 li b', 'todos => todos.map(b => b.textContent)')
    revisa('y la lista de premios también (×%d)' % por, lista == [esperados[0] + ' MP', esperados[1] + ' MP', 'Algo de comer', esperados[2] + ' MP', '¡Nada!', 'Un pincel', esperados[3] + ' MP', 'Premio mayor: %s MP' % esperados[4]], lista)
    ganado = 0
    for _ in range(vueltas):
        antes = (await luna.partida())['monedas']
        await luna.pagina.click('#rueda-dyn a:has-text("Girar")')
        await luna.pagina.wait_for_selector('.dlg:visible, dialog[open], [role=dialog]:visible', timeout=15_000)
        salio = e.nube.sql("select (ultimo->>'o')::int, (ultimo->>'mp')::int from ruedas_giros where jugador = '%s' and rueda = 'arbol'" % e.id_de('Luna'))[0]
        gana = LO_QUE_PAGA_LA_RUEDA[salio[0]] * por
        despues = (await luna.partida())['monedas']
        cuadro = await luna.ve('.dlg, dialog[open], [role=dialog]')
        revisa('la vuelta paga lo que dice su rebanada (×%d)' % por, salio[1] == gana and despues - antes == gana and (not gana or con_comas(gana) in cuadro), (salio, gana, antes, despues, cuadro))
        await captura(luna, 'rueda-premio-x%d' % por, entera=False)
        ganado += gana
        await e.abre(luna, 'rueda.html')
    return ganado


async def un_juego(e: Escenario, luna: Dispositivo) -> int:
    """Una partida normal y otra que termina con un día doble que JROV enciende a media partida. Devuelve lo pagado."""
    await e.abre(luna, 'juego-trineo.html')
    revisa('el medidor de los juegos usa el tope de JROV', await dice(luna, '#medidor-dia', '0 de 80,000 MP'), await luna.ve('#medidor-dia'))
    antes = (await luna.partida())['monedas']
    await luna.pagina.click('#jugar')
    marco = await (await luna.pagina.wait_for_selector('#applet iframe')).content_frame()
    await marco.wait_for_load_state('load')
    await marco.evaluate(OYE_AL_PORTAL)
    await marco.evaluate(TERMINA_LA_PARTIDA, 12_000)
    await luna.pagina.wait_for_timeout(500)
    revisa('la partida paga su premio', (await luna.partida())['monedas'] == antes + 12_000 and await dice(luna, '#medidor-dia', '12,000 de 80,000 MP'), await luna.ve('#medidor-dia'))

    ahora = e.nube.sql("select to_char(now() at time zone 'America/Mexico_City' - interval '1 hour', 'YYYY-MM-DD HH24:MI'), to_char(now() at time zone 'America/Mexico_City' + interval '1 day', 'YYYY-MM-DD HH24:MI')")[0]
    e.manda('adm_evento_guardar', p_tipo='doble', p_titulo='Fiesta doble', p_datos={'en': 'ambos'}, p_desde=ahora[0], p_hasta=ahora[1])
    await luna.pagina.evaluate(PASA_UN_MINUTO)
    await marco.wait_for_function('() => window.oido.some(m => m.por === 2)', polling=100)          # sin cuadros de animación no hay otro reloj
    revisa('el juego abierto se entera del premio doble sin recargar', (await marco.evaluate('window.oido.at(-1)')) == {'tipo': 'medidor', 'queda': 148_000, 'por': 2}, await marco.evaluate('window.oido'))
    revisa('y la tira bajo el juego también', await dice(luna, '#medidor-dia', '12,000 de 160,000 MP'), await luna.ve('#medidor-dia'))
    await marco.evaluate(TERMINA_LA_PARTIDA, 10_000)
    await luna.pagina.wait_for_timeout(500)
    revisa('la partida paga el doble y lo dice', (await luna.partida())['monedas'] == antes + 32_000 and await dice(luna, '#aviso', 'ganaste 20,000 Mitopuntos con el premio doble de hoy'), await luna.ve('#aviso'))
    await captura(luna, 'juego-premio-doble')
    return 32_000


async def llega_al_tablero(e: Escenario, luna: Dispositivo, juegos: int, ruedas: int) -> None:
    await e.abre(luna, 'index.html', 6000)
    fila = dict((origen, nace) for origen, nace in e.nube.sql("select origen, nace::int from economia_dia where dia = mitopia_hoy() and jugador = '%s'" % e.id_de('Luna')))
    revisa('lo que ganó Luna llega al tablero por su origen', (fila.get('juegos'), fila.get('ruedas', 0), fila.get('banco')) == (juegos, ruedas, 30_000), (fila, juegos, ruedas))


async def recorrido(e: Escenario) -> None:
    luna = await e.aparato(1280, 850)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    e.nombra_a_jrov()
    e.manda('adm_ajustar', p_clave='palancas', p_valor=PALANCAS)
    await el_banco(e, luna)
    ruedas = await la_rueda(e, luna, por=1, vueltas=1)
    juegos = await un_juego(e, luna)
    ruedas += await la_rueda(e, luna, por=2, vueltas=2)
    await llega_al_tablero(e, luna, juegos, ruedas)


if __name__ == '__main__':
    corre(recorrido)
