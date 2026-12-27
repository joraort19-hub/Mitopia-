"""Revisión en navegador · avisos en el celular de JROV (opción 29).

Primero la caja «Avisos en tu celular»: JROV la activa en su celular, manda una prueba, ve cómo le va a cada dispositivo y lo
quita; también lo que se lee en un iPhone sin instalar y con los avisos bloqueados. El navegador de las pruebas no puede pedirle
una dirección a Google, así que esa parte se simula. Después, sw.js de verdad: Chrome le entrega avisos como los que manda la
función «avisa-celular» y se tocan.

Uso:  MITOPIA_BASE=<base> python3 celular_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
import asyncio
import json

from escenario import ID_DE_JROV, ORIGEN, SOBRA_A_LO_ANCHO, Dispositivo, Escenario, captura, corre, dice, en_la_pestana, revisa, sitio

CAJA = '#pm-salud .caja:has(> h2:text("Avisos en tu celular"))'
ACTIVAR = 'button:has-text("Avisarme en este dispositivo")'
DIRECCION = 'https://fcm.googleapis.com/fcm/send/'
# un navegador que da direcciones de avisos: recuerda la suya y con qué llave la pidió
CON_AVISOS = '''(() => {
    let mia = JSON.parse(localStorage.getItem('prueba_aviso') || 'null');
    const arma = () => mia && { endpoint: mia.endpoint, toJSON: () => mia, unsubscribe: async () => { mia = null; localStorage.removeItem('prueba_aviso'); return true; } };
    const pushManager = {
        getSubscription: async () => arma(),
        subscribe: async ({ userVisibleOnly, applicationServerKey }) => {
            if (!userVisibleOnly || !/^B[\\w-]{86}$/.test(applicationServerKey)) throw new Error('petición mal armada');
            mia = mia || { endpoint: '%s' + Math.random().toString(36).slice(2), keys: { p256dh: 'B' + 'A'.repeat(86), auth: 'A'.repeat(22) }, llave: applicationServerKey };
            localStorage.setItem('prueba_aviso', JSON.stringify(mia));
            return arma();
        } };
    const registro = { pushManager };
    Object.defineProperty(navigator, 'serviceWorker', { value: { controller: null, addEventListener() {}, register: async () => registro, getRegistration: async () => registro, ready: Promise.resolve(registro) } });
})()''' % DIRECCION
# qué aparato es: lo dice «prueba_es» en el almacenamiento, para poder cambiarlo sin volver a entrar
QUE_APARATO = '''(() => {
    const es = localStorage.getItem('prueba_es') || 'android';
    const agente = es === 'iphone' ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
        : 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36';
    Object.defineProperty(navigator, 'userAgent', { value: agente });
    if (es === 'iphone') delete window.PushManager;                       // así es Safari cuando Mitopía no está en la pantalla de inicio
    if (es === 'bloqueados') Object.defineProperty(Notification, 'permission', { value: 'denied' });
})()'''


def lo_entrega_la_funcion(e: Escenario, estado: int) -> None:
    """Lo que hace «avisa-celular» con el último aviso: canjea el pase y dice qué contestó el servicio."""
    ((pase,),) = e.nube.sql('select pase::text from celular_envios order by creado desc limit 1')
    recogido, error = e.nube.servidor.tx(None, 'select celular_recoge(%s) as r', (pase,))
    assert not error, error
    resultados = json.dumps([{'id': aparato['id'], 'estado': estado} for aparato in recogido[0]['r']['aparatos']])
    _, error = e.nube.servidor.tx(None, 'select celular_entrega(%s, %s)', (pase, resultados))
    assert not error, error


async def manda_una_prueba(e: Escenario, jrov: Dispositivo, estado: int) -> None:
    await jrov.pagina.click(CAJA + ' button:has-text("aviso de prueba")')
    await jrov.pagina.wait_for_timeout(600)
    lo_entrega_la_funcion(e, estado)
    await jrov.pagina.wait_for_timeout(2500)


async def la_caja(e: Escenario) -> None:
    jrov = await e.entra_jrov()
    await jrov.contexto.add_init_script(CON_AVISOS)
    await jrov.contexto.add_init_script(QUE_APARATO)
    await jrov.contexto.grant_permissions(['notifications'], origin=ORIGEN)
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    await en_la_pestana(jrov, 'salud')
    revisa('la caja dice qué avisa y ofrece activarse', await dice(jrov, '#pm-salud', 'Cada mañana a las 8', 'acoso o datos personales') and await jrov.pagina.locator(CAJA + ' ' + ACTIVAR).count() == 1)
    revisa('sin dispositivos no ofrece mandar una prueba', await jrov.pagina.locator(CAJA + ' button').count() == 1)
    await jrov.pagina.locator(CAJA).scroll_into_view_if_needed()
    await captura(jrov, 'celular-sin-activar', entera=False)

    await jrov.pagina.click(CAJA + ' ' + ACTIVAR)
    await jrov.pagina.wait_for_timeout(1200)
    guardado = e.nube.sql('select nombre, centro, endpoint from celulares')
    revisa('al tocar el botón queda guardado', len(guardado) == 1 and guardado[0][0] == 'Chrome en Android' and guardado[0][1] == ORIGEN + '/mando.html', guardado)
    llave = e.nube.sql("select secret::json from vault.secrets where name = 'mitopia_avisos'")[0][0]
    pedida = await jrov.pagina.evaluate("JSON.parse(localStorage.getItem('prueba_aviso')).llave")
    revisa('la llave se crea en su navegador y la privada solo queda en el servidor', pedida == llave['publica'] and set(llave['privada']) >= {'crv', 'd', 'x', 'y'}, llave['publica'])
    texto = await jrov.pagina.inner_text(CAJA)
    revisa('la caja dice que este dispositivo ya recibe', 'Este dispositivo recibe los avisos' in texto and 'Chrome en Android (este)' in texto and 'Todavía no le toca' in texto, texto)

    await manda_una_prueba(e, jrov, 201)
    revisa('la prueba dice que ya salió', 'ya salió' in await jrov.ve('#aviso'), await jrov.ve('#aviso'))
    revisa('y el dispositivo dice cuándo fue el último', 'Último aviso:' in await jrov.pagina.inner_text(CAJA))
    await captura(jrov, 'celular-activado', entera=False)
    revisa('todo cabe en un celular', await jrov.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)

    await manda_una_prueba(e, jrov, 403)
    revisa('si el servicio lo rechaza se dice con su código', 'no le llegó (código 403)' in await jrov.pagina.inner_text(CAJA), await jrov.pagina.inner_text(CAJA))
    await manda_una_prueba(e, jrov, 410)
    revisa('si el dispositivo ya no existe se quita solo y se puede activar otra vez', await jrov.pagina.locator(CAJA + ' ' + ACTIVAR).count() == 1 and await jrov.pagina.locator(CAJA + ' li').count() == 0)

    await jrov.pagina.click(CAJA + ' ' + ACTIVAR)
    await jrov.pagina.wait_for_timeout(1000)
    revisa('volver a activar usa la misma llave', e.nube.sql("select secret::json->>'publica' from vault.secrets")[0][0] == llave['publica'])
    await jrov.pagina.click(CAJA + ' li button:has-text("Quitar")')
    await jrov.pagina.wait_for_timeout(1000)
    revisa('quitarlo lo borra del servidor y del navegador', e.nube.sql('select count(*)::int from celulares')[0][0] == 0 and await jrov.pagina.evaluate("localStorage.getItem('prueba_aviso')") is None)

    await jrov.pagina.evaluate("location.hash = '#moderacion'")
    await jrov.pagina.wait_for_timeout(800)
    revisa('un aviso que se toca con el Centro abierto lleva a su pestaña', await jrov.pagina.locator('#pm-moderacion:visible').count() == 1)

    for es, dicho in (('bloqueados', 'están bloqueados'), ('iphone', 'Agregar a inicio')):
        await jrov.pagina.evaluate("es => localStorage.setItem('prueba_es', es)", es)
        await en_la_pestana(jrov, 'salud')
        caja = await jrov.pagina.inner_text(CAJA)
        revisa('%s: explica qué hacer en vez de ofrecer un botón que no sirve' % es, dicho in caja and 'Avisarme' not in caja, caja)
        await jrov.pagina.locator(CAJA).scroll_into_view_if_needed()
        await captura(jrov, 'celular-' + es, entera=False)


# tocar un aviso desde la prueba: Chrome solo deja enfocar o abrir ventanas a un toque de verdad, así que eso se anota
SE_TOCA = '''async etiqueta => {
    const abiertas = [], esperas = [], [aviso] = await registration.getNotifications({ tag: etiqueta });
    clients.openWindow = async direccion => { abiertas.push(direccion); };
    WindowClient.prototype.focus = async function () { abiertas.push('enfocada'); return this; };
    const toque = new NotificationEvent('notificationclick', { notification: aviso });
    toque.waitUntil = promesa => esperas.push(promesa);
    self.dispatchEvent(toque);
    await Promise.all(esperas);
    return { abiertas, quedan: (await registration.getNotifications({ tag: etiqueta })).length };
}'''
CON_SU_SESION = '''id => {
    sessionStorage.setItem('mitopia_nube', JSON.stringify({ access_token: 'x', user: { id } }));
    sessionStorage.setItem('mitopia_adm', JSON.stringify({ u: id, t: Date.now() }));
    sessionStorage.setItem('mitopia_adm_llave', String(Date.now()));
}'''
LO_QUE_SE_VE = "() => navigator.serviceWorker.ready.then(r => r.getNotifications()).then(l => l.map(n => [n.title, n.body, n.tag, n.data && n.data.abre]))"


async def el_trabajador(e: Escenario) -> None:
    """sw.js de verdad, en un navegador que sí lo instala."""
    contexto = await e.nube.chrome.new_context(viewport={'width': 390, 'height': 844})
    await contexto.route(ORIGEN + '/**', sitio.serve)
    await contexto.grant_permissions(['notifications'], origin=ORIGEN)
    pagina = await contexto.new_page()
    chrome = await contexto.new_cdp_session(pagina)
    registros = []
    chrome.on('ServiceWorker.workerRegistrationUpdated', lambda x: registros.extend(r['registrationId'] for r in x['registrations'] if r['scopeURL'] == ORIGEN + '/'))
    await chrome.send('ServiceWorker.enable')
    await pagina.goto(ORIGEN + '/index.html')
    await pagina.evaluate("navigator.serviceWorker.getRegistration().then(r => r || navigator.serviceWorker.register('sw.js')).then(() => navigator.serviceWorker.ready).then(() => 0)")
    await pagina.wait_for_function('navigator.serviceWorker.controller', timeout=20_000)

    async def llega(tipo: str, titulo: str, cuerpo: str, pestana: str) -> None:
        aviso = {'web_push': 8030, 'notification': {'title': titulo, 'body': cuerpo, 'lang': 'es-MX', 'dir': 'ltr', 'tag': tipo, 'renotify': True, 'navigate': '%s/mando.html#%s' % (ORIGEN, pestana)}}
        await chrome.send('ServiceWorker.deliverPushMessage', {'origin': ORIGEN, 'registrationId': registros[-1], 'data': json.dumps(aviso)})
        await pagina.wait_for_timeout(500)

    await llega('mando-grave', 'Reporte grave en Mitopía', 'Alguien avisó de acoso o burlas.', 'moderacion')
    await llega('mando-resumen', 'Mitopía esta mañana', 'Por revisar: nada.', 'resumen')
    vistos = await pagina.evaluate(LO_QUE_SE_VE)
    revisa('sw.js enseña los avisos con su texto', sorted(v[:3] for v in vistos) == [['Mitopía esta mañana', 'Por revisar: nada.', 'mando-resumen'], ['Reporte grave en Mitopía', 'Alguien avisó de acoso o burlas.', 'mando-grave']], vistos)
    await llega('mando-grave', 'Reporte grave en Mitopía', 'Otro más.', 'moderacion')
    revisa('uno nuevo del mismo tipo sustituye al anterior', len(await pagina.evaluate(LO_QUE_SE_VE)) == 2)
    await llega('hoy-ruleta', 'De otra parte', 'x', 'resumen')
    revisa('los avisos de otras partes de Mitopía no son asunto suyo', all(v[2] != 'hoy-ruleta' for v in await pagina.evaluate(LO_QUE_SE_VE)))

    (trabajador,) = [t for t in contexto.service_workers if t.url.endswith('/sw.js')]
    tocado = await trabajador.evaluate(SE_TOCA, 'mando-resumen')
    revisa('tocarlo abre el Centro de mando en su pestaña', tocado == {'abiertas': [ORIGEN + '/mando.html#resumen'], 'quedan': 0}, tocado)
    await pagina.goto(ORIGEN + '/mando.html#moderacion')
    await pagina.wait_for_url('**/entrar.html', timeout=8000)
    revisa('sin sesión, el aviso lleva a entrar y recuerda su pestaña', await pagina.evaluate("sessionStorage.getItem('mitopia_mando_pest')") == 'moderacion')
    await pagina.goto(ORIGEN + '/index.html')
    await pagina.evaluate(CON_SU_SESION, ID_DE_JROV)
    await pagina.goto(ORIGEN + '/mando.html')
    await pagina.wait_for_selector('.mn-pestanas', timeout=8000)
    tocado = await trabajador.evaluate(SE_TOCA, 'mando-grave')
    await pagina.wait_for_timeout(500)
    revisa('si el Centro ya estaba abierto, usa esa ventana', tocado['abiertas'] == ['enfocada'] and pagina.url == ORIGEN + '/mando.html#moderacion', (tocado, pagina.url))
    await contexto.close()


async def recorrido(e: Escenario) -> None:
    await asyncio.gather(la_caja(e), el_trabajador(e))


if __name__ == '__main__':
    corre(recorrido)
