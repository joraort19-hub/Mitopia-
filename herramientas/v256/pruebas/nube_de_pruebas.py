"""Andamio de las pruebas de la nube: el sitio servido desde el disco y un Supabase de mentira sobre Postgres real.

Reúne lo que ya existe en herramientas/ (site.py sirve el sitio; prueba-nube/servidor.py y sb-falso.js hacen de
Supabase con las mismas reglas SQL) para que cada prueba solo describa su escenario.

Necesita un Postgres local escuchando donde dice prueba-nube/servidor.py (ver LEEME.md); la base se crea sola.
"""
import importlib.util
import pathlib
import re
import subprocess

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
PRUEBA_NUBE = HERRAMIENTAS / 'prueba-nube'
ORIGEN = 'https://mitopia.test'            # https: el navegador solo deriva las llaves de la cuenta en origen seguro
CLAVE = 'clave1'
CONFIGURACION = b'window.MITOPIA_SOCIAL={url:"https://prueba.supabase.co",clave:"sb_publishable_prueba",dominio:"jugadores.mitopia.app"};'
ALMACENES = re.compile(r'^https://prueba\.supabase\.co/storage/v1/object/(public|sign)/')
LA_NUBE_DE_VERDAD = re.compile(r'https://[a-z0-9]+\.supabase\.co')
DE_AFUERA = re.compile(r'^(?!%s/)(?!data:|blob:|about:)' % re.escape(ORIGEN))


def _modulo(nombre: str, ruta: pathlib.Path):
    molde = importlib.util.spec_from_file_location(nombre, str(ruta))
    modulo = importlib.util.module_from_spec(molde)
    molde.loader.exec_module(modulo)
    return modulo


sitio = _modulo('sitio_de_pruebas', HERRAMIENTAS / 'site.py')
sitio.ROOT, sitio.ORI = HERRAMIENTAS.parent, ORIGEN
supabase_falso = _modulo('supabase_falso', PRUEBA_NUBE / 'servidor.py')
BIBLIOTECA_FALSA = (PRUEBA_NUBE / 'sb-falso.js').read_bytes()
REGLAS_SQL = HERRAMIENTAS.parent / 'supabase'
BASE_DE_PRUEBAS = re.search(r"dbname=(\w+)", supabase_falso.DSN).group(1)          # la elige MITOPIA_BASE; sin ella, «m»


def _psql(base: str, *argumentos: str, estricto: bool = True) -> None:
    conexion = supabase_falso.DSN.replace('dbname=' + BASE_DE_PRUEBAS, 'dbname=' + base)
    subprocess.run(['psql', conexion, '-q', *(['-v', 'ON_ERROR_STOP=1'] if estricto else []), *argumentos],
                   check=estricto, capture_output=True)


def _version(reglas: pathlib.Path) -> tuple[int, ...]:
    return tuple(int(numero) for numero in re.findall(r'\d+', reglas.name)[:3])


def base_nueva(antes_de: str | None = None) -> None:
    """Deja la base de pruebas recién creada y vacía, con las reglas SQL del repositorio en su orden.

    Cada corrida empieza así: la prueba crea su cuenta, y una cuenta que quedara de la corrida anterior se lo impide.
    ``antes_de`` nombra un archivo de reglas: ni ese ni los que le siguen se corren. Así una prueba deja la base como
    estaba antes de una versión, le pone datos y después corre esa versión con ``aplica_reglas``.
    """
    _psql('postgres', '-c', 'drop database if exists ' + BASE_DE_PRUEBAS, '-c', 'create database ' + BASE_DE_PRUEBAS)
    for de_fabrica in (PRUEBA_NUBE / 'stub.sql', REGLAS_SQL / 'mitopia.sql'):       # traen sentencias propias de Supabase,
        _psql(BASE_DE_PRUEBAS, '-f', str(de_fabrica), estricto=False)               # que un Postgres a secas rechaza
    for reglas in sorted(REGLAS_SQL.glob('v*.sql'), key=_version):
        if reglas.name == antes_de:
            break
        _psql(BASE_DE_PRUEBAS, '-f', str(reglas))


def aplica_reglas(nombre: str) -> None:
    """Corre un archivo de reglas de ``supabase/`` sobre la base de pruebas; si una sentencia falla, se detiene."""
    _psql(BASE_DE_PRUEBAS, '-f', str(REGLAS_SQL / nombre))


class Dispositivo:
    """Un navegador con su propio almacenamiento: un celular o una computadora del mismo jugador."""

    def __init__(self, contexto, pagina):
        self.contexto, self.pagina = contexto, pagina
        self.con_red = True
        self.cargas = 0
        pagina.on('load', self._cuenta_la_carga)

    def _cuenta_la_carga(self, _pagina) -> None:
        self.cargas += 1

    async def abre(self, pagina: str, espera_ms: int = 5000) -> None:
        """Abre una página y espera a que la nube termine lo suyo (conectar, comparar, subir o bajar)."""
        await self.pagina.goto(ORIGEN + '/' + pagina)
        await self.pagina.wait_for_timeout(espera_ms)

    async def partida(self) -> dict:
        return await self.pagina.evaluate("""() => {
            const uid = sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion');
            const nube = Object.keys(localStorage).filter(k => k.startsWith('mitopia_nube_sync:'))[0];
            const partida = MITOPIA_CLASICA.lee(uid) || {};
            return {monedas: partida.coins, version: (JSON.parse(localStorage.getItem(nube) || 'null') || {}).v,
                    respaldo: Object.keys(localStorage).some(k => k.startsWith('mitopia_nube_respaldo:'))};
        }""")

    async def gana(self, monedas: int) -> None:
        """Avance de verdad en este dispositivo: la partida queda con esas monedas, guardada como la guarda el portal."""
        await self.pagina.evaluate("""monedas => {
            const uid = sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion');
            const partida = MITOPIA_CLASICA.lee(uid);
            partida.coins = monedas; partida.last = Date.now();
            MITOPIA_CLASICA.escribe(uid, partida);
        }""", monedas)

    async def ve(self, selector: str) -> str:
        return await self.pagina.evaluate("s => [...document.querySelectorAll(s)].map(x => x.textContent.trim()).join(' | ')", selector)


class Nube:
    """El Supabase de mentira y los dispositivos que se conectan a él."""

    def __init__(self, chrome):
        self.chrome = chrome
        self.servidor = supabase_falso.Falso()
        self.errores: list[str] = []

    def sql(self, consulta: str) -> list:
        cursor = self.servidor.db.cursor()
        cursor.execute(consulta)
        filas = cursor.fetchall()
        self.servidor.db.commit()
        return filas

    def partida(self) -> dict:
        """La partida guardada en la nube (se asume una sola cuenta en la prueba)."""
        version, monedas = self.sql("select version, (datos->>'coins')::int from partidas")[0]
        return {'version': version, 'monedas': monedas}

    async def dispositivo(self, ancho: int, alto: int, celular: bool = False) -> Dispositivo:
        contexto = await self.chrome.new_context(viewport={'width': ancho, 'height': alto}, service_workers='block',
                                                 timezone_id='America/Mexico_City', has_touch=celular, is_mobile=celular)
        pagina = await contexto.new_page()
        aparato = Dispositivo(contexto, pagina)

        async def configuracion(ruta):
            """Sin red no llega la configuración del mundo en línea, así que la nube no se entera de nada."""
            if aparato.con_red:
                await ruta.fulfill(status=200, body=CONFIGURACION, headers={'content-type': 'text/javascript'})
            else:
                await ruta.abort()

        async def biblioteca(ruta):
            await ruta.fulfill(status=200, body=BIBLIOTECA_FALSA, headers={'content-type': 'text/javascript'})

        async def pagina_del_sitio(ruta):
            """Las páginas dejan mostrar imágenes de la nube de verdad; aquí, de la de prueba."""
            archivo = sitio.ROOT / ruta.request.url[len(ORIGEN) + 1:].split('?')[0].split('#')[0]
            if archivo.is_file():
                await ruta.fulfill(status=200, body=LA_NUBE_DE_VERDAD.sub('https://prueba.supabase.co', archivo.read_text('utf8')), headers={'content-type': 'text/html'})
            else:
                await ruta.fulfill(status=404, body='no')

        async def archivo_guardado(ruta):
            """Las imágenes de los almacenes: las públicas y las firmadas, como las sirve Supabase."""
            tipo_y_foto = self.servidor.guardados.get(tuple(ruta.request.url.split('/object/')[1].split('?')[0].split('/', 2)[1:])) if aparato.con_red else None
            if tipo_y_foto:
                await ruta.fulfill(status=200, body=tipo_y_foto[1], headers={'content-type': tipo_y_foto[0]})
            else:
                await ruta.abort()

        await contexto.route(DE_AFUERA, lambda ruta: ruta.abort())
        await contexto.route(ORIGEN + '/**', sitio.serve)
        await contexto.route(re.compile(re.escape(ORIGEN) + r'/[\w-]*\.html(\?|#|$)'), pagina_del_sitio)
        await contexto.route(ORIGEN + '/social-config.js', configuracion)
        await contexto.route(ORIGEN + '/lib/supabase-2.120.0.js', biblioteca)
        await contexto.route(ALMACENES, archivo_guardado)
        await contexto.expose_binding('__sb', self.servidor.binding)
        pagina.on('pageerror', lambda error: self.errores.append(str(error)[:160]))
        pagina.on('framenavigated', lambda marco: marco == pagina.main_frame and self.servidor.limpia_pagina(pagina))
        pagina.on('close', lambda _pagina: self.servidor.limpia_pagina(pagina))
        return aparato

    def enciende_lo_social(self) -> None:
        """Clubes, trueques, retos y metas salen en pausa de fábrica (v32.0): los abre como si JROV ya los hubiera encendido."""
        self.sql("insert into centro_ajustes(clave, valor) values ('apagados', '[]') on conflict (clave) do update set valor = excluded.valor returning clave")

    async def crea_la_cuenta(self, aparato: Dispositivo, nombre: str, especie: str, criatura: str) -> None:
        pagina = aparato.pagina
        await aparato.abre('entrar.html', 800)
        await pagina.fill('#form-crear [name=nick]', nombre)
        await pagina.fill('#form-crear [name=clave]', CLAVE)
        await pagina.fill('#form-crear [name=clave2]', CLAVE)
        await pagina.check('#form-crear [name=reglas]')
        await pagina.check('#form-crear [name=permiso]')
        await pagina.click('#form-crear button')
        await pagina.wait_for_timeout(2000)
        await pagina.evaluate("([especie, nombre]) => { const f = document.querySelector('#adoptar-form'); f.especie.value = especie; f.nombre.value = nombre; f.requestSubmit(); }", [especie, criatura])
        await pagina.wait_for_timeout(2500)

    async def entra_con_la_cuenta(self, aparato: Dispositivo, nombre: str) -> None:
        """Entrar en un dispositivo que no conoce la cuenta: la partida llega de la nube."""
        pagina = aparato.pagina
        await aparato.abre('entrar.html', 2000)
        await pagina.fill('#form-entrar [name=nick]', nombre)
        await pagina.fill('#form-entrar [name=clave]', CLAVE)
        await pagina.click('#form-entrar button')
        await pagina.wait_for_timeout(5000)
