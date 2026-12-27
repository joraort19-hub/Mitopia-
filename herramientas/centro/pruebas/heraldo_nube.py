"""Revisión en navegador · El Heraldo: noticias que escribe JROV, la encuesta y el buzón (opciones 23 y 24).

JROV publica una noticia con botón, la corrige y la borra; abre una encuesta y lee el buzón. Luna (computadora) la lee en la
portada y en El Heraldo, vota y deja un recado; alguien sin cuenta la ve desde un celular.

Uso:  MITOPIA_BASE=<base> python3 heraldo_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
from escenario import Dispositivo, Escenario, SOBRA_A_LO_ANCHO, captura, corre, dice, en_la_pestana, revisa

TITULAR = 'Las ruedas <b>estrenan</b> premios'          # con etiquetas, para ver que se escriben y no se interpretan
MIA = 'article.noticia.del-centro'


async def pulsa(jrov: Dispositivo, boton: str) -> None:
    await jrov.pagina.click('#pm-heraldo ' + boton)
    await jrov.pagina.wait_for_timeout(800)


async def jrov_publica(e: Escenario, jrov: Dispositivo) -> None:
    await en_la_pestana(jrov, 'heraldo')
    pagina = jrov.pagina
    firmas = await pagina.locator('label:has-text("La publica") option').count()
    revisa('puede firmar cualquiera de los nueve cronistas', firmas == 9, firmas)
    await pagina.fill('label:has-text("Titular") input', TITULAR)
    await pagina.fill('label:has-text("Entrada") input', 'Desde hoy, premios más grandes')
    await pagina.fill('label:has-text("Noticia") textarea', 'Primer párrafo.\nSegundo párrafo.')
    await pagina.select_option('label:has-text("La publica") select', 'celeste')
    await pagina.select_option('label:has-text("Botón que lleva a") select', 'rueda.html')
    await captura(jrov, 'heraldo-escribir')
    await pulsa(jrov, 'button:has-text("Publicar en El Heraldo")')
    revisa('queda en la lista de JROV', await dice(jrov, '#pm-heraldo', TITULAR, 'La publica Celeste'), await jrov.ve('#aviso'))


async def se_lee(e: Escenario, luna: Dispositivo, visita: Dispositivo) -> None:
    for aparato, pagina in ((luna, 'index.html'), (luna, 'noticias.html'), (visita, 'noticias.html')):
        await e.abre(aparato, pagina)
        revisa('sale en %s' % pagina, await dice(aparato, MIA, TITULAR, 'Celeste', 'Segundo párrafo.'), await aparato.ve(MIA))
        primera = await aparato.pagina.eval_on_selector('article.noticia:is(.del-centro, :has(time[data-fecha]))', 'n => n.classList.contains("del-centro")')
        revisa('y es la primera, porque es la más nueva', primera)
        revisa('su botón lleva a la rueda', await aparato.pagina.locator(MIA + ' a[href="rueda.html"]').count() == 1)
        revisa('nada se sale de la pantalla', await aparato.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
        if pagina == 'index.html':
            fijas = await aparato.pagina.locator('article.noticia:has(time[data-fecha]):visible').count()
            revisa('la portada sigue con tres noticias: salió la más vieja', fijas == 2, fijas)
        await aparato.pagina.locator(MIA).scroll_into_view_if_needed()
        await captura(aparato, 'heraldo-%s-%d' % (pagina[:-5], aparato.pagina.viewport_size['width']), entera=pagina == 'index.html')
    # La segunda visita la pinta con lo guardado, sin esperar al servidor.
    luna.con_red = False
    await luna.abre('index.html', 1200)
    revisa('sin conexión se lee la última que llegó', await dice(luna, MIA, TITULAR))
    luna.con_red = True


async def encuesta(e: Escenario, jrov: Dispositivo, luna: Dispositivo, visita: Dispositivo) -> None:
    pagina = jrov.pagina
    await pagina.fill('label:has-text("Pregunta") input', '¿Qué tierra crece primero?')
    await pagina.click('button:has-text("Otra respuesta")')
    for i, respuesta in enumerate(('La nieve', 'El volcán', 'El mar')):
        await pagina.fill('[aria-label="Respuesta %d"]' % (i + 1), respuesta)
    await pulsa(jrov, 'button:has-text("Abrir la encuesta")')
    revisa('la encuesta queda abierta', await dice(jrov, '.mn-encuesta', '¿Qué tierra crece primero?', '0 votos'), await jrov.ve('#aviso'))

    await e.abre(visita, 'noticias.html')
    revisa('sin cuenta se ve la encuesta, pero no se vota', await dice(visita, '#encuesta', 'El volcán', 'para votar') and not await visita.pagina.locator('#encuesta input').count())
    await visita.pagina.locator('#encuesta').scroll_into_view_if_needed()
    await captura(visita, 'heraldo-encuesta-celular', entera=False)
    revisa('ni se deja recado', await dice(visita, '#buzon', 'para dejar un recado') and not await visita.pagina.locator('#buzon select').count())
    await e.abre(luna, 'noticias.html')
    revisa('antes de votar no se dice cómo va', '%' not in await luna.ve('#encuesta'))
    await luna.pagina.locator('#encuesta').scroll_into_view_if_needed()
    await captura(luna, 'heraldo-encuesta-pc', entera=False)
    await luna.pagina.click('#encuesta label:has-text("El volcán")')
    await luna.pagina.click('#encuesta button')
    await luna.pagina.wait_for_timeout(700)
    revisa('al votar ve cómo va y cuál es su voto', await dice(luna, '#encuesta', 'El volcán (tu voto)', '100 %'), await luna.ve('#encuesta'))
    await e.abre(luna, 'noticias.html')
    revisa('al volver sigue viendo su voto', await dice(luna, '#encuesta', '(tu voto)') and not await luna.pagina.locator('#encuesta input').count())

    await luna.pagina.select_option('#buzon [name=tipo]', 'mejora')
    await luna.pagina.select_option('#buzon [name=tema]', 'mapa')
    await luna.pagina.click('#buzon button')
    await luna.pagina.wait_for_timeout(700)
    revisa('el buzón da las gracias', await dice(luna, '#buzon', '¡Gracias!'), await luna.ve('#buzon'))
    await captura(luna, 'heraldo-voto-pc', entera=False)


async def jrov_lee_y_recoge(e: Escenario, jrov: Dispositivo, luna: Dispositivo) -> None:
    await en_la_pestana(jrov, 'heraldo')
    revisa('JROV ve el voto', await dice(jrov, '.mn-encuesta', '1 voto', '1 · 100 %'), await jrov.ve('.mn-encuesta'))
    revisa('y el recado', await dice(jrov, '#pm-heraldo table', 'El mapa'))
    await captura(jrov, 'heraldo-centro')
    await pulsa(jrov, 'button:has-text("Cerrar la encuesta")')
    revisa('la encuesta cerrada pasa al archivo', await dice(jrov, '#pm-heraldo summary', 'Encuestas cerradas (1)'))
    await pulsa(jrov, 'li:has-text("estrenan") button:has-text("Cambiar")')
    await jrov.pagina.fill('label:has-text("Titular") input', 'Titular corregido')
    await pulsa(jrov, 'button:has-text("Guardar cambios")')
    await e.abre(luna, 'noticias.html')
    revisa('la corrección llega y la encuesta ya no está', await dice(luna, MIA, 'Titular corregido') and not await luna.pagina.locator('#encuesta').count())
    await pulsa(jrov, 'li:has-text("Titular corregido") button:has-text("Borrar")')
    await jrov.pagina.click('.mn-modal button:has-text("Borrar")')
    await jrov.pagina.wait_for_timeout(700)
    await e.abre(luna, 'noticias.html')
    revisa('al borrarla ya no sale', not await luna.pagina.locator(MIA).count())


async def recorrido(e: Escenario) -> None:
    luna, visita = await e.aparato(1280, 850), await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    jrov = await e.entra_jrov()
    await jrov_publica(e, jrov)
    await se_lee(e, luna, visita)
    await encuesta(e, jrov, luna, visita)
    await jrov_lee_y_recoge(e, jrov, luna)


if __name__ == '__main__':
    corre(recorrido)
