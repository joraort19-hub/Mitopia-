"""Revisión en navegador · el tema para todos del Centro de mando, con el tema principal cambiado.

Luna (computadora) tiene guardado el tema que se retiró, Sol eligió Retazos y alguien más mira desde un celular sin haber
elegido. JROV pone un tema para todos, luego otro solo para quien no ha elegido, y al final lo quita.

Uso:  MITOPIA_BASE=<base> python3 temas_nube.py [carpeta para las capturas]        (ver ../../centro/pruebas/escenario.py)
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'centro' / 'pruebas'))

from escenario import ID_DE_JROV, Dispositivo, Escenario, captura, corre, dice, en_la_pestana, revisa  # noqa: E402  (va después de poner la ruta)

RETIRADO, PRINCIPAL = 'aurora', 'bosque'
CAJA = '.mn-tema-caja'
ELIGE = 'piel => localStorage.setItem("mitopia_pref", JSON.stringify({...JSON.parse(localStorage.getItem("mitopia_pref") || "{}"), piel}))'
ELEGIDO = 'JSON.parse(localStorage.getItem("mitopia_pref")).piel'
YA_VENCIO = """localStorage.setItem('mitopia_tema_global', JSON.stringify(
    {t: Date.now(), g: {piel: 'nevada', modo: 'forzar', hasta: new Date(Date.now() - 1000).toISOString()}}))"""
MARCADO = '[...document.querySelectorAll(".piel-modal [data-p][aria-pressed=true]")].map(b => b.dataset.p).join()'
DIBUJOS_ROTOS = 's => Promise.all([...document.querySelectorAll(s + " img")].map(async i => { i.loading = "eager"; await i.decode().catch(() => {}); return i.naturalWidth ? "" : i.src; })).then(r => r.filter(Boolean))'
CON_SUS_PIEZAS = 'getComputedStyle(document.querySelector("#contenido")).borderImageSource.includes("img/temas/cine/")'


async def pintado(aparato: Dispositivo) -> str:
    return await aparato.pagina.evaluate('document.documentElement.getAttribute("data-piel")')


async def ven(e: Escenario, cuando: str, **esperado: tuple[Dispositivo, str]) -> None:
    """Cada quien abre la portada y ve el tema que le toca."""
    for quien, (aparato, tema) in esperado.items():
        await e.abre(aparato, 'index.html', 2500)
        revisa('%s: %s ve %s' % (cuando, quien, tema), await pintado(aparato) == tema, await pintado(aparato))


async def pone(jrov: Dispositivo, tema: str, modo: str, horas: str) -> None:
    await jrov.pagina.click('%s [data-tema=%s]' % (CAJA, tema))
    await jrov.pagina.check('%s input[value=%s]' % (CAJA, modo))
    await jrov.pagina.select_option(CAJA + ' select', horas)
    await jrov.pagina.click(CAJA + ' .btn.verde-b')
    await jrov.pagina.wait_for_timeout(1500)


async def el_selector(e: Escenario, luna: Dispositivo) -> None:
    pagina = luna.pagina
    await e.abre(luna, 'index.html', 2500)
    revisa('el menú lateral dice el nombre del principal', await dice(luna, '.elige-piel', 'Bosque dorado'), await luna.ve('.elige-piel'))
    await pagina.click('.elige-piel')
    revisa('el selector marca el principal a quien tenía el retirado', await pagina.evaluate(MARCADO) == PRINCIPAL, await pagina.evaluate(MARCADO))
    revisa('el selector dice cuál es el principal', await dice(luna, '.piel-modal [data-p=bosque]', 'El tema principal'))
    revisa('el retirado ya no se ofrece', await pagina.locator('.piel-modal [data-p=%s]' % RETIRADO).count() == 0)
    revisa('cada tema enseña su vista', await pagina.evaluate(DIBUJOS_ROTOS, '.piel-modal') == [], await pagina.evaluate(DIBUJOS_ROTOS, '.piel-modal'))
    await captura(luna, 'selector', entera=False)
    await pagina.click('.piel-modal [data-p=globos]')
    await pagina.wait_for_selector('html[data-piel=globos]', timeout=15000)     # un tema de piezas se estrena antes de quedar puesto
    revisa('al tocar otro se ve y queda marcado', await pintado(luna) == 'globos' and await pagina.evaluate(MARCADO) == 'globos')
    await pagina.check('.piel-modal [data-o=auto]')
    revisa('por temporada no deja ninguno marcado', await pagina.evaluate(MARCADO) == '')
    await pagina.uncheck('.piel-modal [data-o=auto]')
    revisa('al quitar «por temporada» regresa el principal', await pintado(luna) == PRINCIPAL and await pagina.evaluate(MARCADO) == PRINCIPAL)
    await pagina.click('.piel-modal .cerrar')
    await pagina.evaluate(ELIGE, RETIRADO)


async def recorrido(e: Escenario) -> None:
    luna, sol, visita = await e.aparato(1366, 900), await e.aparato(1366, 900), await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    await luna.pagina.evaluate(ELIGE, RETIRADO)
    await sol.abre('index.html', 1500)
    await sol.pagina.evaluate(ELIGE, 'retazos')
    await ven(e, 'sin tema para todos', Luna=(luna, PRINCIPAL), Sol=(sol, 'retazos'), visita=(visita, PRINCIPAL))
    await el_selector(e, luna)

    jrov = await e.entra_jrov()
    await en_la_pestana(jrov, 'avisos')
    ofrece = await jrov.pagina.evaluate('[...document.querySelectorAll(".mn-tema-caja [data-tema]")].map(b => b.dataset.tema)')
    revisa('el Centro de mando ofrece los temas que hay', ofrece == ['bosque', 'retazos', 'cine', 'maquinitas', 'globos', 'nevada', 'auto'], ofrece)
    revisa('cada uno con su vista', await jrov.pagina.evaluate(DIBUJOS_ROTOS, CAJA) == [])
    revisa('dice cuál se ve cuando no hay tema para todos', await dice(jrov, CAJA + ' .mn-tema-actual', 'no hay tema para todos', '(Bosque dorado)'), await jrov.ve(CAJA + ' .mn-tema-actual'))
    await captura(jrov, 'centro-de-mando')

    await pone(jrov, 'nevada', 'forzar', '24')
    revisa('dice el que puso', await dice(jrov, CAJA + ' .mn-tema-actual', 'Navidad nevada', 'para todos (evento)'), await jrov.ve(CAJA + ' .mn-tema-actual'))
    await ven(e, 'en el evento', Luna=(luna, 'nevada'), Sol=(sol, 'nevada'), visita=(visita, 'nevada'))
    await luna.pagina.click('.elige-piel')
    revisa('el selector avisa del evento', await dice(luna, '.piel-modal .piel-evento', 'JROV puso el tema', 'Navidad nevada'))
    await luna.pagina.click('.piel-modal [data-p=maquinitas]')
    revisa('lo que se elige en el evento se guarda sin cambiar lo que se ve', await pintado(luna) == 'nevada' and await luna.pagina.evaluate(ELEGIDO) == 'maquinitas')
    await luna.pagina.evaluate(ELIGE, RETIRADO)
    await e.abre(luna, 'ajustes.html', 2500)
    revisa('Ajustes también avisa del evento', await dice(luna, '#pieles-dyn', 'JROV puso el tema', 'Navidad nevada'), await luna.ve('#pieles-dyn'))
    await visita.pagina.evaluate(YA_VENCIO)
    revisa('un evento guardado que ya venció no se aplica', await visita.pagina.evaluate('MITOPIA_TEMAS.puesto()') == PRINCIPAL)

    await pone(jrov, 'cine', 'forzar', '24')
    await ven(e, 'un tema de piezas para todos', Luna=(luna, 'cine'), visita=(visita, 'cine'))
    revisa('y llega con sus piezas', await visita.pagina.evaluate(CON_SUS_PIEZAS), await visita.pagina.evaluate(CON_SUS_PIEZAS))

    await pone(jrov, 'globos', 'omision', '0')
    await ven(e, 'solo quien no ha elegido', Luna=(luna, 'globos'), Sol=(sol, 'retazos'), visita=(visita, 'globos'))

    await jrov.pagina.click(CAJA + ' .btn.gris')
    await jrov.pagina.wait_for_timeout(1500)
    await ven(e, 'al quitarlo', Luna=(luna, PRINCIPAL), Sol=(sol, 'retazos'), visita=(visita, PRINCIPAL))

    respuesta = e.nube.servidor.rpc({'name': 'adm_tema', 'args': {'p_piel': RETIRADO, 'p_modo': 'forzar', 'p_horas': 1}, 'uid': ID_DE_JROV})
    revisa('el servidor ya no acepta uno retirado', 'Tema desconocido' in str(respuesta.get('error')), respuesta)      # un Centro de mando abierto desde antes

    await en_la_pestana(jrov, 'mundo')
    await jrov.pagina.click('button:has-text("Programar un evento")')
    await jrov.pagina.select_option('[aria-label="Qué pasa en el evento"]', 'tema')
    opciones = await jrov.pagina.evaluate('[...document.querySelector(".mn-evento [aria-label=Tema]").options].map(o => o.value)')
    revisa('el calendario ofrece los mismos temas', opciones == ofrece, opciones)


if __name__ == '__main__':
    corre(recorrido)
