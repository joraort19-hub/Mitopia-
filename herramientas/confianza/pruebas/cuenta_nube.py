"""Revisión en navegador · «Borrar mi cuenta» y el permiso al crear una cuenta, contra un Postgres con las reglas del repositorio.

Usa el andamio de ``herramientas/centro/pruebas/escenario.py`` y necesita lo mismo: un Postgres local (ver el LEEME de
herramientas/centro), ``pip install playwright psycopg2-binary`` y Chrome.

Uso:  python3 cuenta_nube.py [carpeta para capturas]
"""
import importlib.util
import json
import pathlib

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
_molde = importlib.util.spec_from_file_location('escenario_del_centro', str(HERRAMIENTAS / 'centro' / 'pruebas' / 'escenario.py'))
escenario = importlib.util.module_from_spec(_molde)
_molde.loader.exec_module(escenario)
CLAVE, Escenario, captura, corre, revisa = escenario.CLAVE, escenario.Escenario, escenario.captura, escenario.corre, escenario.revisa

PIN = '4321'
VIGENTES = json.loads((HERRAMIENTAS / 'confianza' / 'datos' / 'textos.json').read_text())['vigentes_desde']
RASTROS = '''([nombre, uid, idNube]) => [localStorage, sessionStorage].flatMap(memoria => Object.keys(memoria).filter(clave =>
    [clave, memoria.getItem(clave)].some(x => x.includes(uid) || x.includes(idNube) || x.includes(nombre))))'''
QUIEN = '() => { const c = MITOPIA_CUENTA.abierta(); return c && {uid: c.uid, terminos: c.terminos || null}; }'
PIDE_BORRAR = '''([nombre, clave, pin]) => {
    const f = document.querySelector('.bc-form'); f.nick.value = nombre; f.clave.value = clave; if (pin) f.pin.value = pin; f.requestSubmit(); }'''


async def en_borrar(aparato) -> None:
    await aparato.pagina.goto('about:blank')          # con la misma dirección y un ancla, el navegador no volvería a cargar
    await aparato.abre('ajustes.html#borrar-cuenta', 3000)
    await aparato.pagina.evaluate(escenario.APARTA_LOS_AVISOS)
    await aparato.pagina.click('#borrar-cuenta .btn.gris')


async def pide(aparato, nombre: str, clave: str, pin: str = '', espera_ms: int = 1500) -> str:
    """Manda la forma y devuelve lo que contesta (o vacío si ya se fue de la página)."""
    await aparato.pagina.evaluate(PIDE_BORRAR, [nombre, clave, pin])
    await aparato.pagina.wait_for_timeout(espera_ms)
    return await aparato.ve('.bc-dice')


def existe(todo: Escenario, nombre: str) -> bool:
    return bool(todo.nube.sql("select count(*) from perfiles where nick = '%s'" % nombre)[0][0])


async def el_permiso(todo: Escenario):
    """Sin marcar el permiso no se crea la cuenta; con él, la cuenta guarda qué textos aceptó."""
    luna = await todo.aparato(390, 844, celular=True)
    pagina = luna.pagina
    await luna.abre('entrar.html', 1000)
    for campo, valor in (('nick', 'Luna'), ('clave', CLAVE), ('clave2', CLAVE)):
        await pagina.fill('#form-crear [name=%s]' % campo, valor)
    await pagina.check('#form-crear [name=reglas]')
    await captura(luna, 'crear-celular')
    await pagina.click('#form-crear button')
    await pagina.wait_for_timeout(400)
    revisa('sin el permiso no se crea la cuenta y se dice qué falta', 'permiso' in await luna.ve('#msg-crear') and 'entrar.html' in pagina.url, await luna.ve('#msg-crear'))
    await todo.nube.crea_la_cuenta(luna, 'Luna', 'zorro', 'Nube')
    quien = await pagina.evaluate(QUIEN)
    revisa('la cuenta nueva guarda la versión de los textos que aceptó', quien and quien['terminos'] == VIGENTES, quien)
    await luna.abre('index.html', 1500)
    revisa('quien acaba de aceptar no ve la cinta de textos nuevos', not await luna.ve('.textos-nuevos'))
    return luna


async def la_cinta(todo: Escenario, luna) -> None:
    """Quien ya tenía cuenta se entera una vez en la portada."""
    pagina = luna.pagina
    await pagina.evaluate("() => { const c = JSON.parse(localStorage.mitopia_cuentas); for (const k in c) delete c[k].terminos; localStorage.mitopia_cuentas = JSON.stringify(c); }")
    await luna.abre('juegos.html', 800)
    revisa('la cinta solo sale en la portada', not await luna.ve('.textos-nuevos'))
    await luna.abre('index.html', 1500)
    revisa('una cuenta de antes ve la cinta de textos nuevos', 'Términos' in await luna.ve('.textos-nuevos'))
    revisa('la cinta no se sale de la pantalla del celular', await pagina.evaluate(escenario.SOBRA_A_LO_ANCHO) <= 0)
    await captura(luna, 'cinta-celular', entera=False)
    await pagina.click('.textos-nuevos button')
    await luna.abre('index.html', 1500)
    revisa('después de «Entendido» no vuelve a salir', not await luna.ve('.textos-nuevos'))


async def lo_que_no_borra(todo: Escenario, luna) -> None:
    await en_borrar(luna)
    revisa('la caja se ve completa en el celular', await luna.pagina.evaluate(escenario.SOBRA_A_LO_ANCHO) <= 0)
    await captura(luna, 'borrar-celular')
    revisa('con otro nombre no borra', 'no coincide' in await pide(luna, 'Otra', CLAVE))
    revisa('con otra contraseña no borra', 'Esa contraseña no es' in await pide(luna, 'Luna', 'equivocada'))
    luna.con_red = False
    await luna.contexto.set_offline(True)
    await luna.pagina.evaluate("() => { MitopiaNube.cliente().auth.signInWithPassword = () => Promise.resolve({ data: {}, error: { message: 'Failed to fetch' } }); }")
    revisa('sin conexión avisa y no borra', 'No hay conexión' in await pide(luna, 'Luna', CLAVE), await luna.ve('.bc-dice'))
    luna.con_red = True
    await luna.contexto.set_offline(False)
    revisa('después de los tres intentos la cuenta sigue entera', existe(todo, 'Luna') and bool(await luna.pagina.evaluate(QUIEN)))


async def el_pin(todo: Escenario, luna) -> None:
    """Una cuenta familiar no se borra sin el PIN del adulto."""
    _, error = todo.como('Luna', "select familiar_guardar('%s', '{}'::jsonb)" % PIN)
    revisa('la cuenta de Luna es familiar', todo.nube.sql('select count(*) from familiar')[0][0] == 1, error)
    await en_borrar(luna)
    revisa('una cuenta familiar pide el PIN', 'PIN' in await pide(luna, 'Luna', CLAVE) and await luna.pagina.is_visible('.bc-form [name=pin]'), await luna.ve('.bc-dice'))
    revisa('con otro PIN no borra', 'Ese PIN no es' in await pide(luna, 'Luna', CLAVE, '0000'), await luna.ve('.bc-dice'))
    revisa('y la cuenta sigue', existe(todo, 'Luna'))


async def se_borra(todo: Escenario, luna) -> None:
    otra_pestana = await luna.contexto.new_page()
    await otra_pestana.goto(escenario.ORIGEN + '/mochila.html')
    await otra_pestana.wait_for_timeout(1500)
    quien, id_nube = await luna.pagina.evaluate(QUIEN), todo.id_de('Luna')
    await luna.pagina.evaluate("() => { const v = JSON.parse(localStorage.mitopia_visitas || '[]'); v.unshift({u: MITOPIA_CUENTA.abierta().uid, n: 'Luna', t: 1, x: 'hola'}, {u: 'otro', n: 'Pepe', t: 2, x: 'hey'}); localStorage.mitopia_visitas = JSON.stringify(v); }")
    await pide(luna, 'luna', CLAVE, PIN, 4500)
    revisa('al borrar regresa a la portada y lo dice', 'index.html' in luna.pagina.url and 'Tu cuenta se borró' in await luna.ve('#aviso'), luna.pagina.url)
    await captura(luna, 'borrada-celular', entera=False)
    revisa('ya no está en el servidor', not existe(todo, 'Luna') and not todo.nube.sql("select count(*) from partidas")[0][0])
    rastros = await luna.pagina.evaluate(RASTROS, ['Luna', quien['uid'], id_nube])
    revisa('en el dispositivo no queda nada suyo', not rastros, rastros)
    revisa('lo de otras personas en el dispositivo se queda', 'Pepe' in await luna.pagina.evaluate('localStorage.mitopia_visitas'))
    revisa('la otra pestaña también se fue a la portada', 'index.html' in otra_pestana.url, otra_pestana.url)
    await otra_pestana.close()
    await luna.abre('entrar.html', 1500)
    await luna.pagina.fill('#form-entrar [name=nick]', 'Luna')
    await luna.pagina.fill('#form-entrar [name=clave]', CLAVE)
    await luna.pagina.click('#form-entrar button')
    await luna.pagina.wait_for_timeout(2500)
    revisa('con la cuenta borrada ya no se entra', 'incorrectos' in await luna.ve('#msg-entrar'), await luna.ve('#msg-entrar'))


async def dos_dispositivos(todo: Escenario) -> None:
    """La cuenta se borra en el celular; la copia de la computadora no la revive y también se puede quitar."""
    celular, computadora = await todo.aparato(390, 844, celular=True), await todo.aparato(1280, 850)
    await todo.nube.crea_la_cuenta(celular, 'Sol', 'gato', 'Chispa')
    await todo.nube.entra_con_la_cuenta(computadora, 'Sol')
    await en_borrar(celular)
    await pide(celular, 'Sol', CLAVE, espera_ms=4500)
    revisa('Sol borró su cuenta en el celular', not existe(todo, 'Sol'), await celular.ve('.bc-dice'))
    await computadora.pagina.evaluate("localStorage.removeItem('mitopia_nube_perfil')")
    await computadora.abre('index.html', 4000)
    estado = await computadora.pagina.evaluate('MitopiaNube.estado()')
    revisa('la computadora se entera de que ya no está en línea', 'se borró del mundo en línea' in estado['detalle'], estado)
    revisa('y no la vuelve a subir', not existe(todo, 'Sol'))
    await en_borrar(computadora)
    await captura(computadora, 'borrar-computadora')
    await pide(computadora, 'Sol', CLAVE, espera_ms=4500)
    revisa('desde ahí también se puede quitar', 'Tu cuenta se borró' in await computadora.ve('#aviso') and not json.loads(await computadora.pagina.evaluate('localStorage.mitopia_cuentas')))


async def jrov_no(todo: Escenario) -> None:
    jrov = await todo.entra_jrov()
    await jrov.abre('ajustes.html', 2500)
    revisa('JROV no ve «Borrar mi cuenta»', not await jrov.pagina.query_selector('#borrar-cuenta'))
    await jrov.abre('index.html', 1500)
    revisa('ni la cinta de textos nuevos', not await jrov.ve('.textos-nuevos'))


async def recorrido(todo: Escenario) -> None:
    luna = await el_permiso(todo)
    await la_cinta(todo, luna)
    await lo_que_no_borra(todo, luna)
    await el_pin(todo, luna)
    await en_borrar(luna)
    await se_borra(todo, luna)
    await dos_dispositivos(todo)
    await jrov_no(todo)


if __name__ == '__main__':
    corre(recorrido)
