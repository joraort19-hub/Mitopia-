"""Andamio de las pruebas con navegador: Chrome con el sitio servido desde el disco, sin salir a la red.

Cada «aparato» es un navegador con su tamaño de pantalla (celular con toque o computadora con ratón), su hora del
día y su partida guardada. Anota los errores de JavaScript y los archivos que el sitio pide y no existen.
"""
import importlib.util
import json
import pathlib
import re

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
ESTADO_DE_PRUEBA = HERRAMIENTAS / 'mejoras' / 'v249_estado.json'      # una cuenta («Prueba224») con tres criaturas
ALTO_DE_CELULAR, ALTO_DE_COMPUTADORA = 780, 850
ANCHO_CON_RATON = 1000                                                # de aquí hacia arriba, computadora

# Lo que tapa la página al llegar (cartas de bienvenida, tarjetitas de premio): se aparta para tocar lo de abajo.
# El rincón de avisos (v27.4) se esconde entero: si solo se vaciara, sacaría los que están en la fila.
APARTA_LOS_AVISOS = '''() => { const ventanas = document.querySelectorAll('.dlg'); ventanas.forEach(ventana => ventana.remove());
  const rincon = document.querySelector('#rincon-avisos'); if (rincon) rincon.style.display = 'none';
  return ventanas.length; }'''
# Al cerrarse una ventana puede salir la que esperaba su turno (los avatares nuevos y, después, una carta).
VENTANAS_SEGUIDAS, LA_SIGUIENTE_MS = 4, 350
# Mientras una página se funde en la siguiente (`@view-transition`), el navegador no le pasa los toques a ninguna de las dos.
YA_SE_FUNDIO = "() => !document.getAnimations().some(({ effect }) => (effect.pseudoElement || '').startsWith('::view-transition'))"
# La hora del día que ve la página, fija, para probar el día y la noche sin esperar a que anochezca.
HORA_FIJA = 'Date.prototype.getHours = function () { return %d; };'


def _modulo(nombre: str, ruta: pathlib.Path):
    molde = importlib.util.spec_from_file_location(nombre, str(ruta))
    modulo = importlib.util.module_from_spec(molde)
    molde.loader.exec_module(modulo)
    return modulo


servidor = _modulo('sitio_servido', HERRAMIENTAS / 'site.py')
ORIGEN = servidor.ORI
DE_AFUERA = re.compile(r'^(?!%s/)(?!data:|blob:|about:)' % re.escape(ORIGEN))


def sirve_el_sitio(raiz: pathlib.Path) -> None:
    servidor.ROOT = raiz


class Aparato:
    """Una pantalla abierta en el sitio. ``errores`` y ``faltan`` se llenan solos mientras se navega."""

    def __init__(self, contexto, pagina, ancho: int):
        self.contexto, self.pagina, self.ancho = contexto, pagina, ancho
        self.es_celular = ancho < ANCHO_CON_RATON
        self.errores: list[str] = []
        self.faltan: list[str] = []
        self.vigila(pagina)

    def vigila(self, pagina) -> None:
        pagina.on('pageerror', lambda error: self.errores.append('%s: %s' % (self.donde(pagina), str(error)[:160])))
        pagina.on('response', lambda respuesta: respuesta.status == 404 and self.faltan.append(
            '%s pide %s' % (self.donde(pagina), respuesta.url[len(ORIGEN) + 1:])))

    @staticmethod
    def donde(pagina) -> str:
        return pagina.url[len(ORIGEN) + 1:].split('?')[0] or 'index.html'

    async def abre(self, direccion: str, espera_ms: int = 900) -> None:
        """Abre una página, espera a que el portal la arme y aparta los avisos que tapan."""
        await self.pagina.goto(ORIGEN + '/' + direccion)
        await self.se_asienta(espera_ms)

    async def se_asienta(self, espera_ms: int = 900) -> None:
        await self.pagina.wait_for_timeout(espera_ms)
        await self.pagina.wait_for_function(YA_SE_FUNDIO)
        for _ in range(VENTANAS_SEGUIDAS):
            if not await self.pagina.evaluate(APARTA_LOS_AVISOS):
                break
            await self.pagina.wait_for_timeout(LA_SIGUIENTE_MS)

    async def toca(self, selector: str, con_texto: str | None = None) -> None:
        """Toca (celular) o hace clic (computadora) en el primer elemento que cumpla."""
        elemento = self.pagina.locator(selector, has_text=con_texto).first
        await (elemento.tap() if self.es_celular else elemento.click())

    async def cambia_la_partida(self, cambio_js: str) -> None:
        """Aplica ``cambio_js`` (una función de JavaScript que recibe la partida) y la guarda como la guarda el portal."""
        await self.pagina.evaluate('''cambio => { const cuenta = localStorage.getItem('mitopia_sesion');
            const partida = MITOPIA_CLASICA.lee(cuenta); (0, eval)('(' + cambio + ')')(partida); MITOPIA_CLASICA.escribe(cuenta, partida); }''', cambio_js)

    async def partida_guardada(self) -> dict:
        """Lo que quedó escrito en el navegador, leído del almacenamiento (no la copia que la página tiene en memoria)."""
        return await self.pagina.evaluate('''() => { const cuenta = localStorage.getItem('mitopia_sesion'), partida = (cuenta && MITOPIA_CLASICA.lee(cuenta)) || {};
            return { sesion: cuenta, monedas: partida.coins, puesto: (partida.pets || []).map(criatura => criatura.acc), accesorios: partida.owned || [], comida: partida.inv || {} }; }''')

    async def cierra(self) -> None:
        await self.contexto.close()


async def _cuelga(conexion) -> None:
    await conexion.close()


class Chrome:
    """Fábrica de aparatos sobre un Chrome ya lanzado."""

    def __init__(self, navegador):
        self.navegador = navegador
        self.estado = json.loads(ESTADO_DE_PRUEBA.read_text(encoding='utf-8'))

    async def aparato(self, ancho: int, hora: int = 12, alto: int | None = None, antes_de_cargar: str = '') -> Aparato:
        celular = ancho < ANCHO_CON_RATON
        contexto = await self.navegador.new_context(
            viewport={'width': ancho, 'height': alto or (ALTO_DE_CELULAR if celular else ALTO_DE_COMPUTADORA)},
            service_workers='block', storage_state=json.loads(json.dumps(self.estado)), has_touch=celular, is_mobile=celular)
        await contexto.route(DE_AFUERA, lambda ruta: ruta.abort())
        await contexto.route_web_socket(DE_AFUERA, _cuelga)                 # el mundo en línea tampoco sale por aquí
        await contexto.route(ORIGEN + '/**', servidor.serve)
        await contexto.add_init_script(HORA_FIJA % hora + antes_de_cargar)
        return Aparato(contexto, await contexto.new_page(), ancho)
