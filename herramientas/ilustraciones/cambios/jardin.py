"""El jardín: los estilos de su escena, en la hoja de las páginas que la usan. Los dibujos los hace completa/jardin.py
y las piezas, con su lugar, están en herramientas/portal/src/datos/jardin.json."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

# La maceta y la planta que se dibujaban con bordes: las sustituyó la escena.
EN_EXTRAS = ('.jardin{display:grid', '.jardin.est-j-invierno', '.maceta{', '.planta{', '.planta:after', '.planta i{', '.e1 .planta', '.e2 .planta', '.e3 .planta')
EN_EL_PORTAL = ('html.noche .jardin{', '@keyframes mece{', '@media (max-width:520px){.jardin{')

configura = sin_opciones


def sin_reglas(estilos: str, comienzos: tuple[str, ...]) -> str:
    """La hoja sin las líneas que empiezan así (en estas hojas cada regla o grupo va en su línea)."""
    return ''.join(linea for linea in estilos.splitlines(keepends=True) if not linea.startswith(comienzos))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('portal.*.css'), lambda estilos: sin_reglas(estilos, EN_EL_PORTAL))
    sitio.cambia(sitio.unico('extras.*.css'), lambda estilos: parches.pon_bloque(sin_reglas(estilos, EN_EXTRAS), 'jardin', recurso('jardin.css')))
    print('jardin: estilos al día')
