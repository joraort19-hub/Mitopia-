"""Lo que comparten las revisiones en navegador de esta carpeta: jugadores y JROV frente a un Supabase de mentira.

Es el andamio de ``../../v256/pruebas/nube_de_pruebas.py`` (Postgres real con las reglas SQL del repositorio) con lo que
hace falta aquí: las consultas que no piden cuenta, la entrada de JROV al Centro de mando y el recuento de lo revisado.
La contraseña de JROV en esa base es inventada: la suya no va en ninguna prueba.

Varias revisiones pueden correr a la vez si cada una lleva su base: ``MITOPIA_BASE=m2 python3 …``.
"""
import asyncio
import hashlib
import json
import os
import pathlib
import sys
from typing import Awaitable, Callable

from playwright.async_api import async_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'v256' / 'pruebas'))

from nube_de_pruebas import CLAVE, ORIGEN, Dispositivo, Nube, base_nueva, sitio  # noqa: E402,F401  (va después de poner la ruta)

CAPTURAS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
RAIZ_DEL_SITIO = pathlib.Path(__file__).resolve().parents[3]
CLAVE_INVENTADA = 'clave-de-prueba'
ID_DE_JROV = '00000000-0000-4000-8000-0000000000a1'
CONSULTAS_SIN_CUENTA = 'https://prueba.supabase.co/rest/v1/rpc/*'
# cierra ventanas y avisos; la respuesta a un reporte se queda, porque es lo que miran las pruebas
APARTA_LOS_AVISOS = '''() => {
    document.querySelectorAll('.dlg, .carta237').forEach(ventana => ventana.remove());
    document.querySelectorAll('.ra-lista > :not(.nube-respuesta)').forEach(aviso => MITOPIA_AVISOS.quita(aviso));
}'''
# lo que el sitio guarda por unos minutos para no volver a preguntar
OLVIDA_LO_PREGUNTADO = '''() => {
    localStorage.removeItem('mitopia_mundo');
    ['mitopia_bloq245', ...Object.keys(sessionStorage).filter(k => k.startsWith('mitopia_respuestas'))].forEach(k => sessionStorage.removeItem(k));
}'''
# como si hubiera pasado un minuto desde la última vez que preguntó, sin esperarlo
PASA_UN_MINUTO = '''() => {
    const nota = JSON.parse(localStorage.getItem('mitopia_mundo'));
    nota.t -= 60001; localStorage.setItem('mitopia_mundo', JSON.stringify(nota));
    document.dispatchEvent(new Event('visibilitychange'));
}'''
ESTAN_QUIETOS = 's => { const c = [...document.querySelectorAll(s)]; return c.length > 0 && c.every(x => x.closest("[inert]")); }'
SOBRA_A_LO_ANCHO = 'document.documentElement.scrollWidth - innerWidth'

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''), flush=True)


async def dice(aparato: Dispositivo, selector: str, *partes: str) -> bool:
    texto = await aparato.ve(selector)
    return all(parte in texto for parte in partes)


async def captura(aparato: Dispositivo, nombre: str, entera: bool = True) -> None:
    if CAPTURAS:
        CAPTURAS.mkdir(exist_ok=True, parents=True)
        await aparato.pagina.screenshot(path=str(CAPTURAS / (nombre + '.png')), full_page=entera)


def con_comas(numero: int) -> str:
    """«80000» → «80,000», como escribe los números el sitio."""
    return format(numero, ',')


def _huella(texto: str) -> str:
    return hashlib.sha256(texto.encode()).hexdigest()


class Escenario:
    def __init__(self, nube: Nube):
        self.nube = nube

    async def aparato(self, ancho: int, alto: int, celular: bool = False) -> Dispositivo:
        """Un dispositivo que también puede hacer las consultas que no piden cuenta."""
        aparato = await self.nube.dispositivo(ancho, alto, celular)

        async def consulta(ruta):
            permisos = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, content-type'}
            if ruta.request.method == 'OPTIONS':
                await ruta.fulfill(status=204, headers=permisos)
                return
            if not aparato.con_red:
                await ruta.abort()
                return
            pedido = {'name': ruta.request.url.rsplit('/', 1)[1], 'args': json.loads(ruta.request.post_data or '{}'), 'uid': None}
            respuesta = self.nube.servidor.rpc(pedido)
            error = respuesta.get('error')
            await ruta.fulfill(status=400 if error else 200, body=json.dumps(error or respuesta['data']), headers={**permisos, 'content-type': 'application/json'})

        await aparato.contexto.route(CONSULTAS_SIN_CUENTA, consulta)
        aparato.contexto.set_default_timeout(8000)          # todo se sirve desde el disco: si tarda más, algo falta
        return aparato

    async def abre(self, aparato: Dispositivo, pagina: str, espera_ms: int = 3500) -> None:
        """Abre una página como si nunca hubiera preguntado nada."""
        if aparato.pagina.url.startswith('https:'):
            await aparato.pagina.evaluate(OLVIDA_LO_PREGUNTADO)
        await aparato.abre(pagina, espera_ms)
        await aparato.pagina.evaluate(APARTA_LOS_AVISOS)

    def id_de(self, nombre: str) -> str:
        return self.nube.sql("select id::text from perfiles where nick = '%s'" % nombre)[0][0]

    def como(self, nombre: str, consulta: str):
        """Una consulta con la sesión de ese jugador. Devuelve (filas, error)."""
        return self.nube.servidor.tx(self.id_de(nombre), consulta)

    def manda(self, funcion: str, **datos):
        """Una orden de JROV directa al servidor, para preparar el escenario."""
        respuesta = self.nube.servidor.rpc({'name': funcion, 'args': datos, 'uid': ID_DE_JROV})
        assert not respuesta.get('error'), respuesta
        return respuesta['data']

    def nombra_a_jrov(self) -> None:
        self.nube.sql("insert into auth.users(id) values ('%s') on conflict do nothing; insert into admins(id) values ('%s') on conflict do nothing; select 1" % (ID_DE_JROV, ID_DE_JROV))

    async def entra_jrov(self) -> Dispositivo:
        """JROV entra con su cuenta y abre el Centro de mando con los cinco toques al reloj."""
        correo = 'j' + _huella('mitopia-correo|jrov')[:30] + '@jugadores.mitopia.app'
        self.nube.servidor.users[correo] = {'id': ID_DE_JROV, 'pw': 'Mn1-' + _huella('mitopia-nube|jrov|' + CLAVE_INVENTADA), 'nick': 'JROV'}
        self.nombra_a_jrov()
        jrov = await self.aparato(1280, 850)
        await jrov.abre('entrar.html', 1500)
        await jrov.pagina.fill('#form-entrar [name=nick]', 'JROV')
        await jrov.pagina.fill('#form-entrar [name=clave]', CLAVE_INVENTADA)
        await jrov.pagina.click('#form-entrar button')
        await jrov.pagina.wait_for_timeout(3500)
        await jrov.pagina.evaluate(APARTA_LOS_AVISOS)
        for _ in range(5):
            await jrov.pagina.click('#reloj')
            await jrov.pagina.wait_for_timeout(120)
        await jrov.pagina.wait_for_selector('.mn-punto.si', timeout=10_000)
        return jrov


async def en_la_pestana(jrov: Dispositivo, cual: str, espera_ms: int = 1500) -> None:
    """El Centro de mando recién abierto, en esa pestaña."""
    await jrov.pagina.reload()
    await jrov.pagina.wait_for_selector('.mn-punto.si', timeout=10_000)
    await jrov.pagina.click('#pt-' + cual)
    await jrov.pagina.wait_for_timeout(espera_ms)


def corre(recorrido: Callable[[Escenario], Awaitable[None]]) -> None:
    """Base nueva, navegador, el recorrido y el recuento. Sale con 1 si algo salió mal."""
    async def todo() -> None:
        base_nueva()
        async with async_playwright() as playwright:
            chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
            nube = Nube(chrome)
            await recorrido(Escenario(nube))
            revisa('ninguna página dio errores de JavaScript', not nube.errores, nube.errores)
            await chrome.close()
    asyncio.run(todo())
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)
