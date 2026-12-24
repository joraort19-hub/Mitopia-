"""Cruza cada archivo entregado con el id de su ficha y lo anota en datos/cruce.json.

JROV guarda cada paquete en una carpeta (p04, p05…) con una imagen por ficha, nombrada como la ficha.
El cruce queda escrito para que los demás pasos trabajen con ids y no con nombres de archivo.
"""
import os

from comun import datos, fichas

# Archivos cuyo nombre no es el de su ficha: {nombre comparable del archivo: id de la ficha}.
MANUAL = {
    'sombrero de mago paquete 01': 'mago',
    'fuente del reloj y rio': 'int-isla-fuente-del-reloj',
    'muelle de pesca': 'int-isla-rio',
    'capitulo 3 las estrellas que se': 'mis-cap-3',
}


def configura(argumentos) -> None:
    argumentos.add_argument('--listas', required=True, help='carpeta listas/ del ZIP de fichas')
    argumentos.add_argument('--paquetes', type=int, nargs='+', required=True, help='números de paquete a cruzar')


def cruza_paquete(carpeta_arte: str, carpeta_listas: str, paquete: int) -> dict:
    """Cruza los archivos de un paquete con su lista y devuelve sus entradas del cruce."""
    carpeta = 'p%02d' % paquete
    lista = fichas.lee_paquete(carpeta_listas, paquete)
    archivo_de = fichas.cruza(os.listdir(os.path.join(carpeta_arte, carpeta)), lista, MANUAL)
    sin_arte = [ficha.id for ficha in lista if ficha.id not in archivo_de]
    print('paquete %02d: %d de %d fichas con arte%s' % (
        paquete, len(archivo_de), len(lista), ' · faltan ' + ', '.join(sin_arte) if sin_arte else ''))
    return {ficha.id: {'paq': paquete, 'archivo': carpeta + '/' + archivo_de[ficha.id], 'nombre': ficha.nombre,
                       'bloque': ficha.bloque, 'detalle': ficha.detalle, 'desc': ficha.descripcion}
            for ficha in lista if ficha.id in archivo_de}


def ejecuta(opciones) -> None:
    cruce = datos.lee('cruce')
    for paquete in opciones.paquetes:
        cruce = {ficha: dato for ficha, dato in cruce.items() if dato['paq'] != paquete}
        cruce.update(cruza_paquete(opciones.arte, opciones.listas, paquete))
    datos.escribe('cruce', cruce)
    print('cruce.json: %d fichas' % len(cruce))
