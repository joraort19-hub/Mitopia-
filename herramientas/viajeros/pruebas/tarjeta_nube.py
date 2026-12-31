"""Revisión en navegador · la tarjeta de viajero entre dos jugadores en línea.

Luna comparte su avatar, su marco, sus medallas y su tierra favorita; Nube los ve al tocar su nombre en cada lugar donde
sale, en computadora y en celular.

Uso:  MITOPIA_BASE=<base> python3 tarjeta_nube.py [carpeta para las capturas]        (ver ../../centro/pruebas/escenario.py)
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'centro' / 'pruebas'))

from escenario import Dispositivo, Escenario, captura, corre, dice, revisa  # noqa: E402  (va después de poner la ruta)

LO_DE_LUNA = '''() => {
    const uid = localStorage.getItem('mitopia_sesion'), partida = MITOPIA_CLASICA.lee(uid), c = partida.clasico;
    Object.assign(c, { avatar: 'r-azulin', marco: 'ramita', visTie: { oasis: 5, dulce: 1 } });
    c.m236.log = { ...c.m236.log, comidas0: 1, comidas1: 1, comidas2: 1, partidas0: 1 };
    partida.level = 9; partida.last = Date.now(); MITOPIA_CLASICA.escribe(uid, partida);
}'''
TARJETA = '.viajero .tv'


async def se_abre(aparato: Dispositivo, donde: str, toca: str) -> None:
    await aparato.pagina.locator(toca).first.click()
    await aparato.pagina.wait_for_selector(TARJETA)
    await aparato.pagina.wait_for_timeout(900)
    revisa('%s: el nombre abre su tarjeta' % donde, await dice(aparato, TARJETA, 'Luna', 'nivel 9', 'Copo', 'Oasis'), await aparato.ve(TARJETA))
    revisa('%s: con su avatar, su marco y sus medallas' % donde, await aparato.pagina.evaluate('''() => {
        const hay = s => document.querySelectorAll('.viajero .tv ' + s).length;
        return hay('[src*="r-azulin"]') === 1 && hay('[src*="marcos/ramita"]') === 1 && hay('.med247') >= 2 && hay('.med247.t2') === 1;
    }'''))
    revisa('%s: cabe en la pantalla' % donde, await aparato.pagina.evaluate('''() => {
        const caja = document.querySelector('.viajero .dlg-caja').getBoundingClientRect();
        return caja.left >= 0 && caja.right <= innerWidth && caja.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth;
    }'''))


async def recorrido(e: Escenario) -> None:
    luna, nube = await e.aparato(1280, 850), await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pompon', 'Copo')
    await e.nube.crea_la_cuenta(nube, 'Nube', 'chispita', 'Trueno')
    await luna.pagina.evaluate(LO_DE_LUNA)
    e.nube.sql("update perfiles set visto = now() - interval '1 hour'; select 1")
    await e.abre(luna, 'index.html', 6000)
    tarjeta = e.nube.sql("select tarjeta from perfiles where nick = 'Luna'")[0][0]
    revisa('la tarjeta sube con el perfil', tarjeta and tarjeta['avatar'] == 'r-azulin' and tarjeta['tierra'] == 'oasis' and tarjeta['medallas'].startswith('301'), tarjeta)

    for mala in ('{"avatar": "<b>hola</b>"}', '{"apodo": "x"}', '{"medallas": "9"}', '"texto"'):
        _, error = e.como('Luna', "update perfiles set tarjeta = '%s'::jsonb where id = auth.uid()" % mala)
        revisa('el servidor no guarda %s' % mala, error is not None and 'tarjeta_valida' in str(error), error)

    await e.abre(nube, 'plaza.html?hoja=jugadores', 5000)
    await se_abre(nube, 'celular, En línea ahora', '.jug-tar:has-text("Luna")')
    revisa('dice que está en línea y lleva a donde está', await dice(nube, '.viajero', 'En línea', 'Ir a donde está', 'Ver su perfil'))
    await captura(nube, 'tarjeta-celular', entera=False)
    await nube.pagina.click('.viajero a:has-text("Ver su perfil")')
    await nube.pagina.wait_for_selector('.jug-perfil')
    await nube.pagina.wait_for_timeout(1500)
    revisa('el perfil enseña su avatar con marco', await nube.pagina.locator('.jug-perfil h3 .con-marco [src*="r-azulin"]').count() == 1)
    await captura(nube, 'perfil-celular', entera=False)

    e.nube.sql("update perfiles set tarjeta = null where nick = 'Nube'; select 1")
    await e.abre(luna, 'plaza.html?hoja=jugadores', 5000)
    await luna.pagina.locator('.jug-tar:has-text("Nube")').first.click()
    await luna.pagina.wait_for_selector(TARJETA)
    await luna.pagina.wait_for_timeout(900)
    revisa('quien todavía no la comparte enseña lo demás', await dice(luna, TARJETA, 'Nube', 'Trueno', 'Todavía no gana medallas'), await luna.ve(TARJETA))
    await captura(luna, 'tarjeta-sin-compartir', entera=False)


if __name__ == '__main__':
    corre(recorrido)
