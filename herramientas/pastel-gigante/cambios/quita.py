"""Sale el Pastel gigante, el platillo que daba una rebanada gratis al día (pedido de JROV, 27-dic-2026).

Era una sola diaria con dos puertas: la Panadería del Centro y la pastelería de Villa Dulce. Los otros cuatro platillos
gigantes (omelette, gelatina, sopa y pan) siguen igual. Lo que daba no se pierde: eran comidas de las tiendas, siguen en
la mochila de quien las tenga y cada una se vende donde dice el reparto (herramientas/surtido).

1. El portal: la acción y el recuadro de la rebanada, su renglón en las diarias y su lugar en la cuenta de pendientes.
2. pastel.html: queda como lo que siempre fue, la Panadería de Pompón Dulce. Conserva su dirección, porque ahí llevan
   el mapa, los secretos, los enlaces guardados y la pastelería de Villa Dulce («?en=dulce-villa-dulce»).
3. comedor.html: su tarjeta entre los platillos gigantes.
4. El menú (la Panadería pasa de «Diarias» a «Tiendas»), el Mapa del sitio y un enlace viejo de El Heraldo.
5. datos.*.js: clave nueva para la copia del catálogo, porque el buscador llama distinto a la Panadería.

El nombre de la pastelería de Villa Dulce, los letreros, el Códice, el buscador y las historias salen de las tablas de
otras herramientas: después de este paso se corren los que dice LEEME.md. Se puede volver a correr: no cambia nada más.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio

from cambios import dato

PANADERIA = 'Panadería de Pompón Dulce'
QUE_HAY = 'Todo recién salido del horno'            # vale también para la pastelería de Villa Dulce, que comparte la página

# ------------------------------------------------------------------------------------------------ las páginas
RECUADRO_DE_LA_REBANADA = '<div id="pastel-dyn" class="centro"></div>'
FRASE_DE_LA_REBANADA = 'Una rebanada de pastel al día, para todos.'
FRASE_NUEVA = 'Pasteles, galletas y pan: todo calientito.'


def cambia_la_panaderia(pagina: str) -> str:
    """Primero la tira «Ir a», que usa nombres cortos; lo demás lleva el nombre completo, como las otras tiendas."""
    pagina = pagina.replace('aria-current="page">Pastel gigante</a></nav>', 'aria-current="page">Panadería</a></nav>')
    for viejo, nuevo in (('Pastel gigante', PANADERIA), ('Una rebanada gratis al día', QUE_HAY), (FRASE_DE_LA_REBANADA, FRASE_NUEVA)):
        pagina = pagina.replace(viejo, nuevo)
    return parches.quita(pagina, RECUADRO_DE_LA_REBANADA)


TARJETA_DEL_COMEDOR = ('<a class="tarjeta" href="pastel.html">', '<b>Pastel gigante</b><small>una rebanada al día</small></a>')


def cambia_el_comedor(pagina: str) -> str:
    return parches.quita_entre(pagina, *TARJETA_DEL_COMEDOR)


# ------------------------------------------------------------------------------------------------ menú, mapa del sitio y Heraldo
def _en_el_menu(pagina: str, icono: str, texto: str) -> str:
    return '<a href=\\"%s\\"><i class=\\"ic ic-%s\\" aria-hidden=\\"true\\"></i>%s</a>' % (pagina, icono, texto)


EN_DIARIAS = _en_el_menu('pastel.html', 'pastel', 'Pastel gigante')
SUPERMERCADO = _en_el_menu('mercado.html', 'comida', 'Supermercado')
EN_TIENDAS = _en_el_menu('pastel.html', 'pastel', 'Panadería')


def cambia_el_menu(marco: str) -> str:
    marco = parches.quita(marco, EN_DIARIAS)
    return parches.reemplaza(marco, SUPERMERCADO, SUPERMERCADO + EN_TIENDAS)


# La noticia de noviembre se queda como se publicó; solo deja de llevar a donde ya no hay rebanada.
EN_EL_HERALDO: tuple[parches.Cambio, ...] = (
    ('la noticia que estrenó el Pastel gigante', 'rebanada del <a href="pastel.html">Pastel gigante</a>', 'rebanada del Pastel gigante'),
)


def configura(argumentos) -> None:
    """No tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pastel.html', cambia_la_panaderia)
    sitio.cambia('comedor.html', cambia_el_comedor)
    sitio.cambia(sitio.unico('marco.*.js'), cambia_el_menu)
    mapa_del_sitio.al_dia(sitio)
    sitio.cambia('heraldo-2026-11.html', lambda pagina: parches.aplica_cambios(pagina, EN_EL_HERALDO))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos: catalogo.con_la_clave_de_la_copia(datos, dato('version')['version']))
    print('quita: el Pastel gigante salió de las diarias y del Comedor; pastel.html es la ' + PANADERIA)
