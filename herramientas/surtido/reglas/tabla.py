"""El reparto como viaja al sitio (``MDAT.surtido``, en datos.*.js): lo lee el bloque «surtido» de portal.js."""
from reglas.catalogo import ACCESORIO, COMIDA, PIEZA, PINCEL
from reglas.reparto import Reparto

_TIPO_DE_LA_CLASE = {'comida': COMIDA, 'accesorio': ACCESORIO, 'pincel': PINCEL, 'pieza': PIEZA}
_DEL_LETRERO = ('nombre', 'tierra', 'tendero', 'lema', 'escena', 'pagina', 'forma')
_MARCAS = ('puesto', 'caravana')                       # solo viajan si la tienda las tiene
_SOLO_ALGUNAS = ('juego',)


def tabla_del_sitio(reparto: Reparto) -> dict:
    """``{"giros": {giro: [tipo, nombre]}, "tiendas": {clave: {letrero…, "vende": {giro: "id id id"}}}}``.

    Cada tienda empieza por los giros de su oficio (``propios``, en su orden) y sigue con los demás en el orden de
    ``datos/giros.json``; los productos van del más barato al más caro.
    """
    orden = {giro: [_TIPO_DE_LA_CLASE[clase], dato['nombre']]
             for clase, giros in reparto.tablas.giros.items() if clase in _TIPO_DE_LA_CLASE for giro, dato in giros.items()}
    tiendas, con_venta = {}, set()
    for tienda in reparto.tablas.tiendas:
        por_giro: dict[str, list[str]] = {}
        for producto in reparto.surtido(tienda['clave']):
            por_giro.setdefault(reparto.giro_de(producto.clave), []).append(producto.id)
        con_venta |= set(por_giro)
        tiendas[tienda['clave']] = {
            **{campo: tienda[campo] for campo in _DEL_LETRERO},
            **{campo: 1 for campo in _MARCAS if tienda.get(campo)},
            **{campo: tienda[campo] for campo in _SOLO_ALGUNAS if tienda.get(campo)},
            'vende': {giro: ' '.join(por_giro[giro]) for giro in dict.fromkeys([*tienda['propios'], *orden]) if giro in por_giro},
        }
    return {'giros': {giro: dato for giro, dato in orden.items() if giro in con_venta}, 'tiendas': tiendas}
