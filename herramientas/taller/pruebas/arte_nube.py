"""Revisión en navegador · la pestaña «Arte»: JROV sube dibujos, los ve en su lugar, los aprueba y Luna los ve.

Uso:  MITOPIA_BASE=<base> python3 arte_nube.py [carpeta para las capturas]        (ver ../../centro/pruebas/escenario.py)
"""
import json
import pathlib
import sys
import tempfile

from PIL import Image, ImageDraw

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / 'centro' / 'pruebas'))

from escenario import PASA_UN_MINUTO, Dispositivo, Escenario, captura, corre, dice, en_la_pestana, revisa  # noqa: E402  (va después de poner la ruta)

# Una lista propia: la de verdad cambia cada vez que un dibujo entra al sitio.
LISTA = (AQUI / 'lista_de_ejemplo.json').read_text('utf8')
PENDIENTES = json.loads(LISTA)
CUANTAS = sum(len(grupo['piezas']) for grupo in PENDIENTES)
VENTANA = '.ta-ventana'
MORADO, NARANJA = (106, 70, 185, 255), (240, 140, 40, 255)


def dibujos(carpeta: pathlib.Path) -> dict[str, str]:
    """Dibujos inventados, cada uno con algo que la mesa tiene que notar (o nada)."""
    def con_fondo_vacio(nombre: str, lado: int, caja: tuple[int, ...], color=MORADO) -> str:
        hoja = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
        ImageDraw.Draw(hoja).ellipse(caja, fill=color)
        hoja.save(carpeta / nombre)
        return str(carpeta / nombre)

    arbol = Image.new('RGB', (2048, 2732), (150, 205, 160))
    ImageDraw.Draw(arbol).rectangle((700, 500, 1348, 2732), fill=(120, 80, 50))
    arbol.save(carpeta / 'El Gran Árbol por dentro.jpg', quality=90)
    Image.new('RGB', (2048, 2048), (150, 205, 160)).save(carpeta / 'cuadrado.png')
    Image.new('RGB', (2048, 2048), (255, 255, 255)).save(carpeta / 'Dragón Nube Gigante (1).png')
    (carpeta / 'roto.png').write_bytes(b'esto no es una imagen')
    return {
        'arbol': str(carpeta / 'El Gran Árbol por dentro.jpg'),
        'arbol cuadrado': str(carpeta / 'cuadrado.png'),
        'objeto sin quitar el fondo': str(carpeta / 'Dragón Nube Gigante (1).png'),
        'objeto': con_fondo_vacio('dragon-nube-gigante.png', 2048, (300, 200, 1700, 1900)),
        'cortada': con_fondo_vacio('Capa de Nochebuena.png', 2048, (300, 600, 1700, 2600)),
        'sin nombre': con_fondo_vacio('Gemini_Generated_Image_1.png', 2048, (400, 400, 1600, 1600), NARANJA),
        'capa entera': con_fondo_vacio('Capa de Nochebuena (2).png', 1024, (100, 200, 900, 800), NARANJA),
        'chica': con_fondo_vacio('sor-aurora.png', 90, (10, 10, 80, 80)),
        'roto': str(carpeta / 'roto.png'),
    }


async def suelta(jrov: Dispositivo, *rutas: str, donde: str = '.ta-zona button') -> None:
    async with jrov.pagina.expect_file_chooser() as eleccion:
        await jrov.pagina.locator(donde).first.click()
    await (await eleccion.value).set_files(list(rutas))
    await jrov.pagina.wait_for_function("() => ![...document.querySelectorAll('.ta-llegadas li')].some(li => /esperando|midiendo|subiendo/.test(li.textContent))", timeout=20_000)
    await jrov.pagina.wait_for_timeout(400)


async def mira(jrov: Dispositivo, nombre: str) -> None:
    await jrov.pagina.click('.ta-tarjeta:has-text("%s")' % nombre)
    await jrov.pagina.wait_for_selector(VENTANA + ' :is(.ta-fondos, .ta-marco iframe)', timeout=15_000)


async def aprueba(jrov: Dispositivo) -> None:
    await jrov.pagina.click(VENTANA + ' .ta-aprobar')
    await jrov.pagina.wait_for_selector(VENTANA, state='detached', timeout=15_000)


async def lo_que_falta(jrov: Dispositivo) -> None:
    revisa('dice cuántos faltan', await dice(jrov, '.ta-cuenta', '0 de %d' % CUANTAS), await jrov.ve('.ta-cuenta'))
    revisa('lo que sigue es el primer grupo, con su porqué y su guía', await dice(jrov, '.ta-sigue', PENDIENTES[0]['nombre'], PENDIENTES[0]['porque'], PENDIENTES[0]['guia'], '2,048 × 2,732 · de orilla a orilla'))
    revisa('los grupos salen en su orden', await jrov.pagina.eval_on_selector_all('.ta-grupos .ta-grupo summary b', 'todos => todos.map(b => b.textContent)') == [grupo['nombre'] for grupo in PENDIENTES])
    revisa('sin dibujos en el taller no hay cajas vacías', await jrov.pagina.locator('.ta-espera:visible, .ta-listos:visible').count() == 0)
    await captura(jrov, 'arte-1-lista')
    await jrov.pagina.fill('.ta-falta .mn-filtros input', 'dragon nub')
    revisa('buscar sin acentos encuentra la pieza', await jrov.pagina.eval_on_selector_all('.ta-grupos li b', 'todos => todos.map(b => b.textContent)') == ['Dragón Nube Gigante'])
    await jrov.pagina.fill('.ta-falta .mn-filtros input', '')


async def subir(jrov: Dispositivo, archivo: dict[str, str]) -> None:
    await suelta(jrov, archivo['objeto sin quitar el fondo'], archivo['roto'], archivo['chica'])
    llegadas = await jrov.ve('.ta-llegadas li')
    revisa('sin quitarle el fondo no se sube, y dice por qué', 'Dragón Nube Gigante no se subió.Le falta el fondo transparente' in llegadas, llegadas)
    revisa('uno muy chico tampoco', 'Sorpresa de Aldea Aurora no se subió.Es muy chico: mide 90 × 90' in llegadas, llegadas)
    revisa('de uno sin nombre conocido pregunta qué pieza es', 'roto.png: ¿qué pieza es?' in llegadas, llegadas)
    await jrov.pagina.locator('.ta-llegadas li.duda input').fill('vista celular')
    await jrov.pagina.click('.ta-llegadas li.duda .ta-halladas button')
    await jrov.pagina.wait_for_selector('.ta-llegadas li.mal:has-text("roto.png: El archivo no se pudo abrir")')
    revisa('nada de eso llegó al taller', jrov_guardo(jrov) == [])

    await suelta(jrov, archivo['arbol'], archivo['cortada'], archivo['sin nombre'])
    revisa('por su nombre encuentra su lugar', await dice(jrov, '.ta-llegadas', 'El Gran Árbol por dentro ya está «Por aprobar».', 'Capa de Nochebuena ya está «Por aprobar».'), await jrov.ve('.ta-llegadas li'))
    await jrov.pagina.locator('.ta-llegadas li.duda input').fill('dragon nube gigante')
    await jrov.pagina.click('.ta-llegadas li.duda .ta-halladas button')
    await jrov.pagina.wait_for_selector('.ta-llegadas li.bien:has-text("Dragón Nube Gigante")', timeout=15_000)
    await jrov.pagina.wait_for_timeout(500)
    revisa('los tres esperan tu visto bueno', await dice(jrov, '.ta-espera h2', 'Por aprobar (3)'), await jrov.ve('.ta-espera'))
    revisa('todavía no cuentan como listos', await dice(jrov, '.ta-cuenta', '0 de %d' % CUANTAS))
    revisa('sus fotos se ven', await jrov.pagina.evaluate("() => [...document.querySelectorAll('.ta-espera img')].every(imagen => imagen.naturalWidth > 100)"))
    await captura(jrov, 'arte-2-por-aprobar')


def jrov_guardo(jrov: Dispositivo) -> list:
    return sorted(jrov.escenario.nube.servidor.guardados)


async def el_arbol(jrov: Dispositivo, luna: Dispositivo, e: Escenario) -> None:
    await mira(jrov, 'El Gran Árbol por dentro')
    marco = jrov.pagina.frame_locator('.ta-marco iframe')
    await jrov.pagina.wait_for_selector(VENTANA + ' [role=status]:has-text("Así se ve en Mitopía")', timeout=15_000)
    revisa('se ve dentro de su página de verdad', (await marco.locator('.arbol-m img').first.evaluate('imagen => imagen.currentSrc')).startswith('blob:'))
    revisa('en la vista previa no se puede tocar nada', await marco.locator('.arbol-m').evaluate("mapa => getComputedStyle(mapa).pointerEvents") == 'none')
    await captura(jrov, 'arte-3-arbol-compu', entera=False)
    await jrov.pagina.click('.ta-pantallas [data-cual=celular]')
    await jrov.pagina.wait_for_timeout(500)
    revisa('y en tamaño de celular, con el dibujo a la vista', await marco.locator('.arbol-m img').first.evaluate('''imagen => {
        const caja = imagen.getBoundingClientRect();
        return innerWidth === 390 && caja.top < innerHeight / 2 && caja.bottom > innerHeight / 2;
    }'''))
    await captura(jrov, 'arte-4-arbol-celular', entera=False)
    await e.abre(luna, 'arbol.html', 2500)
    revisa('antes de aprobarlo, Luna ve el de siempre', await foto_del_arbol(luna) == 'https://mitopia.test/img/arbol-dentro.webp', await foto_del_arbol(luna))
    await aprueba(jrov)
    revisa('la vista previa no deja nada puesto', await jrov.pagina.evaluate("() => sessionStorage.getItem('mitopia_muestra')") is None)
    revisa('al aprobarlo cuenta como listo', await dice(jrov, '.ta-cuenta', '1 de %d' % CUANTAS) and await dice(jrov, '.ta-listos', 'El Gran Árbol por dentro', 'Ya se ve'), await jrov.ve('.ta-listos'))
    await luna.pagina.evaluate(PASA_UN_MINUTO)
    await luna.pagina.wait_for_timeout(1500)
    await luna.abre('arbol.html', 2500)
    revisa('al siguiente minuto, Luna ve el nuevo', '/public/dibujos/gran-arbol-dentro/' in await foto_del_arbol(luna), await foto_del_arbol(luna))
    revisa('entero y con sus lugares donde van', await luna.pagina.evaluate('''() => {
        const imagen = document.querySelector('.arbol-m img');
        return imagen.naturalWidth > 0 && Math.abs(imagen.clientWidth / imagen.clientHeight - 2048 / 2732) < .02 && document.querySelectorAll('#m-arbol area, [name=m-arbol] area').length > 3;
    }'''))
    await captura(luna, 'arte-5-arbol-luna', entera=False)


async def foto_del_arbol(aparato: Dispositivo) -> str:
    return await aparato.pagina.evaluate("() => document.querySelector('.arbol-m img').currentSrc")


async def un_objeto(jrov: Dispositivo, luna: Dispositivo, archivo: dict[str, str]) -> None:
    await mira(jrov, 'Capa de Nochebuena')
    revisa('avisa que toca una orilla, sin impedir aprobarlo', await dice(jrov, VENTANA + ' .ta-notas', 'Toca la orilla de abajo. Revisa que no esté cortado') and await jrov.pagina.locator('.ta-aprobar:enabled').count() == 1, await jrov.ve(VENTANA + ' .ta-notas'))
    revisa('enseña también el que se ve ahora', await jrov.pagina.locator('.ta-antes img').evaluate('imagen => imagen.naturalWidth') > 0)
    await captura(jrov, 'arte-6-objeto', entera=False)
    await jrov.pagina.click(VENTANA + ' button:has-text("Cerrar")')
    await suelta(jrov, archivo['capa entera'])
    revisa('otro con el mismo nombre toma el lugar del que esperaba', await dice(jrov, '.ta-espera h2', 'Por aprobar (2)') and len([ruta for _, ruta in jrov_guardo(jrov) if ruta.startswith('obj-adv25/')]) == 1, jrov_guardo(jrov))
    await mira(jrov, 'Capa de Nochebuena')
    revisa('este no tiene avisos', await jrov.pagina.locator(VENTANA + ' .ta-notas li').count() == 0, await jrov.ve(VENTANA + ' .ta-notas'))
    await aprueba(jrov)
    await luna.pagina.evaluate(PASA_UN_MINUTO)
    await luna.pagina.wait_for_timeout(1500)
    await luna.abre('buscar.html?q=capa%20de%20nochebuena', 2500)
    iconos = await luna.pagina.evaluate("() => [...document.querySelectorAll('[data-de=\"acc:adv25\"]')].map(ico => ico.style.backgroundImage)")
    revisa('Luna ve el objeto con su dibujo nuevo', iconos and all('/public/dibujos/obj-adv25/' in fondo for fondo in iconos), iconos)
    await captura(luna, 'arte-7-objeto-luna', entera=False)


async def sin_lugar_todavia(jrov: Dispositivo) -> None:
    await mira(jrov, 'Dragón Nube Gigante')
    revisa('de una pieza sin lugar dice que todavía no existe en Mitopía', await dice(jrov, '.ta-mira', 'Su lugar todavía no existe en Mitopía'))
    await aprueba(jrov)
    revisa('queda para la próxima versión y cuenta como lista', await dice(jrov, '.ta-listos', 'Dragón Nube Gigante', 'Para la próxima versión') and await dice(jrov, '.ta-cuenta', '3 de %d' % CUANTAS), await jrov.ve('.ta-listos'))
    revisa('ya no hay nada por aprobar', await jrov.pagina.locator('.ta-espera:visible').count() == 0)
    await captura(jrov, 'arte-8-aprobados')


async def quitar(jrov: Dispositivo, luna: Dispositivo) -> None:
    await mira(jrov, 'El Gran Árbol por dentro')
    async with jrov.pagina.expect_download() as bajada:
        await jrov.pagina.click(VENTANA + ' button:has-text("Bajar el original")')
    revisa('el original se baja con su nombre', (await bajada.value).suggested_filename == 'El Gran Árbol por dentro.webp', (await bajada.value).suggested_filename)
    await jrov.pagina.click(VENTANA + ' button:has-text("Quitar…")')
    await jrov.pagina.click('.mn-modal:has(h3:has-text("Quitar «")) button.rosa')
    await jrov.pagina.wait_for_timeout(1500)
    revisa('al quitarlo no queda nada suyo guardado', not any(ruta.startswith('gran-arbol-dentro/') for _, ruta in jrov_guardo(jrov)), jrov_guardo(jrov))
    await luna.pagina.evaluate(PASA_UN_MINUTO)
    await luna.pagina.wait_for_timeout(1500)
    await luna.abre('arbol.html', 2500)
    revisa('y Luna vuelve a ver el de antes', await foto_del_arbol(luna) == 'https://mitopia.test/img/arbol-dentro.webp', await foto_del_arbol(luna))


async def recorrido(e: Escenario) -> None:
    luna = await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pompon', 'Copo')
    jrov = await e.entra_jrov()
    jrov.escenario = e
    await jrov.contexto.route('**/mando-arte.json*', lambda peticion: peticion.fulfill(body=LISTA, content_type='application/json'))
    await en_la_pestana(jrov, 'arte')
    with tempfile.TemporaryDirectory() as carpeta:
        archivo = dibujos(pathlib.Path(carpeta))
        await lo_que_falta(jrov)
        await subir(jrov, archivo)
        await el_arbol(jrov, luna, e)
        await un_objeto(jrov, luna, archivo)
        await sin_lugar_todavia(jrov)
        await jrov.pagina.click('.ta-sigue li:has-text("computadora") button', trial=True)
        async with jrov.pagina.expect_file_chooser() as eleccion:
            await jrov.pagina.locator('.ta-sigue li:has-text("La vista, para computadora") button').click()
        await (await eleccion.value).set_files(archivo['arbol cuadrado'])
        await jrov.pagina.wait_for_selector('.ta-llegadas li.mal:has-text("Tiene otra forma: mide 2,048 × 2,048")')
        revisa('con otra forma no se sube, porque las cosas quedarían movidas', True)
        await quitar(jrov, luna)
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    await en_la_pestana(jrov, 'arte')
    revisa('en celular nada se sale a lo ancho', await jrov.pagina.evaluate('document.documentElement.scrollWidth - innerWidth') <= 0)
    await captura(jrov, 'arte-9-celular')
    await jrov.pagina.evaluate("document.documentElement.classList.toggle('noche')")
    await captura(jrov, 'arte-10-la-otra-luz')


if __name__ == '__main__':
    corre(recorrido)
