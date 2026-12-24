"""Accesorios premium (fichas «Objetos premium» cuyo objeto se viste, o24_…): su dibujo nuevo.

Cada accesorio conserva su id, nombre, precio y tienda; cambia su dibujo, en la tienda y puesto en la criatura.
datos/premium.json dice, por ficha, el ``objeto`` (id en el juego) y, si hace falta, cómo se viste (``vestir``):

  (sin «vestir»)            se viste igual que antes: el dibujo entero en su caja de siempre, o las capas hechas
                            a la medida que ya tenía (img/objetos/puestos) si el dibujo nuevo es el mismo diseño
  {"como": "suelto"}        deja las capas a la medida, que eran de otro diseño, y se viste con el dibujo nuevo
  {"como": "dije", "quita": [zonas]}
                            colgante: el motor dibuja el cordón y cuelga el dije, que es el dibujo sin esas zonas
  {"como": "bota", "enfrente": [puntos], "atras": [puntos], "tambien": [zonas]}
                            par de botas: el motor pone en cada pata la bota de enfrente, separada de la otra
  "colocacion": […]         en cualquiera de ellos, ajuste del motor para esa pieza (tabla N25I)

Zonas ``[x0, y0, x1, y1]`` y puntos ``[x, y]`` van en fracciones del dibujo ya sin su orilla transparente.

Escribe img/objetos/arte/<id>.webp (y <id>-1.webp, la pieza para vestir de colgantes y botas), el ícono en la hoja
de su ranura y, en los cuatro motores, las tablas N24A (caja), N25I (colocación), N25C (dijes) y N26 (capas a la medida).
"""
import json
import os
import re

from PIL import Image, ImageChops, ImageStat

from comun import datos, imagenes, parches, recortes
from comun.atuendos import caja_sobre_la_criatura
from comun.sitio import Sitio

LADO_DEL_DIBUJO = 480
LADO_DE_LA_PIEZA = 340
CALIDAD = 88
CELDA_DEL_ICONO = 256
DIBUJO_EN_EL_ICONO = 232
MISMO_ICONO = 10.0              # diferencia media (0 a 255) por debajo de la cual una celda ya tiene ese ícono

MOTORES = ('motor/arte-w.js', 'motor/arte.html', 'motor/juegos.html', 'motor/motor.html')
CAPAS_A_LA_MEDIDA = ('img/objetos/puestos/%s-d.webp', 'img/objetos/puestos/%s-t.webp')
# Herramientas anteriores que guardan copia de estas tablas: se dejan al día para que sus pruebas sigan
# diciendo la verdad y para que volver a correrlas no deshaga el cambio.
COPIA_DE_LAS_CAJAS = 'herramientas/objetos24/obj243.json'       # su «art» es N24A (v24.3)
COPIA_DE_LAS_CAPAS = 'herramientas/atuendos2/N26.json'          # es N26 (v25.2)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def catalogo(sitio: Sitio) -> dict:
    """``{id: {ranura, nombre, hoja, columna, fila}}`` de datos-obj.*.js: dónde está el ícono de cada accesorio."""
    texto = sitio.lee(sitio.unico('datos-obj.*.js'))
    accesorios = {}
    for ranura in re.finditer(r'MDAT\.mete\("(\w+)",', texto):
        filas, _ = json.JSONDecoder().raw_decode(texto[ranura.end():])
        for fila in filas:
            accesorios[fila[0]] = {'ranura': ranura.group(1), 'nombre': fila[1], 'hoja': fila[7], 'columna': fila[8], 'fila': fila[9]}
    return accesorios


def icono(dibujo: Image.Image) -> Image.Image:
    """El dibujo centrado en una celda de la hoja de íconos."""
    escala = DIBUJO_EN_EL_ICONO / max(dibujo.size)
    chico = dibujo.resize((max(1, round(dibujo.width * escala)), max(1, round(dibujo.height * escala))), Image.LANCZOS)
    celda = Image.new('RGBA', (CELDA_DEL_ICONO, CELDA_DEL_ICONO), (0, 0, 0, 0))
    celda.paste(chico, ((CELDA_DEL_ICONO - chico.width) // 2, (CELDA_DEL_ICONO - chico.height) // 2), chico)
    return celda


def pon_el_icono(hoja: Image.Image, columna: int, fila: int, nuevo: Image.Image) -> bool:
    """Sustituye una celda de la hoja de íconos. Devuelve si cambió algo.

    La hoja se guarda con pérdida: si la celda ya trae ese ícono no se toca, y así volver a correr el paso no
    vuelve a comprimir (ni desgasta) los demás íconos de la hoja.
    """
    esquina = (columna * CELDA_DEL_ICONO, fila * CELDA_DEL_ICONO)
    actual = hoja.crop(esquina + (esquina[0] + CELDA_DEL_ICONO, esquina[1] + CELDA_DEL_ICONO))
    diferencia = ImageStat.Stat(ImageChops.difference(actual.convert('RGBa'), nuevo.convert('RGBa'))).mean
    if max(diferencia) < MISMO_ICONO:
        return False
    hoja.paste(nuevo, esquina)                              # sin máscara: la celda entera se sustituye
    return True


def pieza_para_vestir(dibujo: Image.Image, vestir: dict) -> Image.Image:
    """El dije de un colgante o la bota de enfrente de un par, según diga ``vestir``."""
    if vestir['como'] == 'dije':
        return recortes.pieza_mayor(recortes.sin_zonas(dibujo, vestir['quita']))
    return recortes.pieza_de_enfrente(dibujo, vestir['enfrente'], vestir['atras'], vestir.get('tambien', ()))


class Ajustes:
    """Lo que hay que cambiar en las tablas de los motores, reunido mientras se exportan los dibujos."""

    def __init__(self):
        self.cajas = {}                 # N24A: caja del dibujo sobre la criatura
        self.colocaciones = {}          # N25I: ajuste de la pieza
        self.alto_de_la_bota = {}       # N25I[0] de unas botas: alto ÷ ancho de la bota suelta
        self.dijes = {}                 # N25C: alto ÷ ancho del dije
        self.sueltos = []               # salen de N26

    def aplica(self, motor: str) -> str:
        def cajas(tabla: dict) -> None:              # algunas filas llevan la ranura al final: se conserva
            for objeto, caja in self.cajas.items():
                tabla[objeto] = caja + tabla.get(objeto, [])[4:]

        def colocaciones(tabla: dict) -> None:
            tabla.update(self.colocaciones)
            for objeto, alto in self.alto_de_la_bota.items():
                tabla[objeto][0] = alto

        def sin_los_sueltos(tabla: dict) -> None:
            for objeto in self.sueltos:
                tabla.pop(objeto, None)

        motor = parches.cambia_tabla(motor, 'var N24A=', cajas)
        motor = parches.cambia_tabla(motor, 'N25I=', colocaciones)
        motor = parches.cambia_tabla(motor, 'var N25C=', lambda tabla: tabla.update(self.dijes))
        return parches.cambia_tabla(motor, 'var N26=', sin_los_sueltos)


def exporta(sitio: Sitio, carpeta_arte: str, accesorios: dict, cruce: dict) -> Ajustes:
    """Guarda dibujo, ícono y pieza para vestir de cada accesorio. Devuelve los ajustes para los motores."""
    donde_esta = catalogo(sitio)
    ajustes = Ajustes()
    hojas: dict[str, Image.Image] = {}
    hojas_con_cambios = set()
    for ficha, dato in sorted(accesorios.items()):
        objeto, vestir = dato['objeto'], dato.get('vestir', {})
        ranura, nombre = donde_esta[objeto]['ranura'], donde_esta[objeto]['nombre']
        original = imagenes.abre(os.path.join(carpeta_arte, cruce[ficha]['archivo']), 'RGBA')
        dibujo = imagenes.sin_orilla_transparente(original)
        imagenes.guarda_webp(imagenes.que_quepa(dibujo, LADO_DEL_DIBUJO), sitio.ruta('img/objetos/arte/%s.webp' % objeto), CALIDAD)
        ajustes.cajas[objeto] = caja_sobre_la_criatura(ranura, nombre, dibujo.width / dibujo.height)

        hoja = 'img/objetos/accesorios-%s-%d.webp' % (ranura, donde_esta[objeto]['hoja'])
        if hoja not in hojas:
            hojas[hoja] = Image.open(sitio.ruta(hoja)).convert('RGBA')
        if pon_el_icono(hojas[hoja], donde_esta[objeto]['columna'], donde_esta[objeto]['fila'], icono(dibujo)):
            hojas_con_cambios.add(hoja)

        if 'colocacion' in vestir:
            ajustes.colocaciones[objeto] = vestir['colocacion']
        if vestir.get('como') == 'suelto':
            ajustes.sueltos.append(objeto)
        elif vestir.get('como') in ('dije', 'bota'):
            pieza = imagenes.que_quepa(pieza_para_vestir(dibujo, vestir), LADO_DE_LA_PIEZA)
            imagenes.guarda_webp(pieza, sitio.ruta('img/objetos/arte/%s-1.webp' % objeto), CALIDAD)
            medida = ajustes.dijes if vestir['como'] == 'dije' else ajustes.alto_de_la_bota
            medida[objeto] = round(pieza.height / pieza.width, 3)
    for hoja in sorted(hojas_con_cambios):
        hojas[hoja].save(sitio.ruta(hoja), 'WEBP', quality=CALIDAD, method=5)
    return ajustes


def copia_de_las_cajas_al_dia(texto: str, ajustes: Ajustes) -> str:
    copia = json.loads(texto)
    for objeto, caja in ajustes.cajas.items():
        copia['art'][objeto] = caja + copia['art'].get(objeto, [])[4:]
    return json.dumps(copia, ensure_ascii=False)


def copia_de_las_capas_al_dia(texto: str, ajustes: Ajustes) -> str:
    copia = json.loads(texto)
    for objeto in ajustes.sueltos:
        copia.pop(objeto, None)
    return json.dumps(copia, ensure_ascii=False, indent=0)


def ejecuta(opciones) -> None:
    if not opciones.arte:
        raise SystemExit('accesorios: hace falta --arte (la carpeta con los dibujos de los paquetes)')
    sitio = Sitio(opciones.sitio)
    accesorios = {ficha: dato for ficha, dato in datos.lee('premium').items() if dato['objeto'].startswith('o24_')}
    ajustes = exporta(sitio, opciones.arte, accesorios, datos.lee('cruce'))
    for motor in MOTORES:
        sitio.cambia(motor, ajustes.aplica)
    for objeto in ajustes.sueltos:
        for capa in CAPAS_A_LA_MEDIDA:
            sitio.quita(capa % objeto)

    sitio.cambia(COPIA_DE_LAS_CAJAS, lambda copia: copia_de_las_cajas_al_dia(copia, ajustes))
    sitio.cambia(COPIA_DE_LAS_CAPAS, lambda copia: copia_de_las_capas_al_dia(copia, ajustes))
    print('accesorios: %d (%d con pieza para vestir, %d dejan sus capas a la medida)'
          % (len(accesorios), len(ajustes.dijes) + len(ajustes.alto_de_la_bota), len(ajustes.sueltos)))
