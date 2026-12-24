"""Accesorios premium (fichas «Objetos premium» cuyo objeto se viste, o24_…): su dibujo nuevo.

Cada accesorio conserva su id, nombre, precio y tienda; cambia su dibujo, en la tienda y puesto en la criatura,
donde se viste igual que antes: el dibujo entero en la caja que le toca por su ranura. datos/premium.json trae
solo los que estrenan dibujo y dice, por ficha, su ``objeto`` (id en el juego).

Escribe img/objetos/arte/<id>.webp, el ícono en la hoja de su ranura y, en los cuatro motores, la caja del
dibujo sobre la criatura (tabla N24A).
"""
import json
import os
import re

from PIL import Image, ImageChops, ImageStat

from comun import datos, imagenes, parches
from comun.atuendos import caja_sobre_la_criatura
from comun.sitio import Sitio

LADO_DEL_DIBUJO = 480
CALIDAD = 88
CELDA_DEL_ICONO = 256
DIBUJO_EN_EL_ICONO = 232
MISMO_ICONO = 10.0              # diferencia media (0 a 255) por debajo de la cual una celda ya tiene ese ícono

MOTORES = ('motor/arte-w.js', 'motor/arte.html', 'motor/juegos.html', 'motor/motor.html')
# La herramienta de v24.3 guarda copia de N24A en su «art»: se deja al día para que sus pruebas sigan diciendo
# la verdad y para que volver a correrla no deshaga el cambio.
COPIA_DE_LAS_CAJAS = 'herramientas/objetos24/obj243.json'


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


def exporta(sitio: Sitio, carpeta_arte: str, accesorios: dict, cruce: dict) -> dict:
    """Guarda el dibujo y el ícono de cada accesorio. Devuelve ``{objeto: caja del dibujo sobre la criatura}``."""
    donde_esta = catalogo(sitio)
    cajas = {}
    hojas: dict[str, Image.Image] = {}
    hojas_con_cambios = set()
    for ficha, dato in sorted(accesorios.items()):
        objeto = dato['objeto']
        ranura, nombre = donde_esta[objeto]['ranura'], donde_esta[objeto]['nombre']
        original = imagenes.abre(os.path.join(carpeta_arte, cruce[ficha]['archivo']), 'RGBA')
        dibujo = imagenes.sin_orilla_transparente(original)
        imagenes.guarda_webp(imagenes.que_quepa(dibujo, LADO_DEL_DIBUJO), sitio.ruta('img/objetos/arte/%s.webp' % objeto), CALIDAD)
        cajas[objeto] = caja_sobre_la_criatura(ranura, nombre, dibujo.width / dibujo.height)

        hoja = 'img/objetos/accesorios-%s-%d.webp' % (ranura, donde_esta[objeto]['hoja'])
        if hoja not in hojas:
            hojas[hoja] = Image.open(sitio.ruta(hoja)).convert('RGBA')
        if pon_el_icono(hojas[hoja], donde_esta[objeto]['columna'], donde_esta[objeto]['fila'], icono(dibujo)):
            hojas_con_cambios.add(hoja)
    for hoja in sorted(hojas_con_cambios):
        hojas[hoja].save(sitio.ruta(hoja), 'WEBP', quality=CALIDAD, method=5)
    return cajas


def pon_las_cajas(tabla: dict, cajas: dict) -> None:
    """Caja nueva de cada accesorio en una tabla N24A; algunas filas llevan la ranura al final y se conserva."""
    for objeto, caja in cajas.items():
        tabla[objeto] = caja + tabla.get(objeto, [])[4:]


def copia_de_las_cajas_al_dia(texto: str, cajas: dict) -> str:
    copia = json.loads(texto)
    pon_las_cajas(copia['art'], cajas)
    return json.dumps(copia, ensure_ascii=False)


def ejecuta(opciones) -> None:
    if not opciones.arte:
        raise SystemExit('accesorios: hace falta --arte (la carpeta con los dibujos de los paquetes)')
    sitio = Sitio(opciones.sitio)
    accesorios = {ficha: dato for ficha, dato in datos.lee('premium').items() if dato['objeto'].startswith('o24_')}
    cajas = exporta(sitio, opciones.arte, accesorios, datos.lee('cruce'))
    for motor in MOTORES:
        sitio.cambia(motor, lambda fuente: parches.cambia_tabla(fuente, 'var N24A=', lambda tabla: pon_las_cajas(tabla, cajas)))
    sitio.cambia(COPIA_DE_LAS_CAJAS, lambda copia: copia_de_las_cajas_al_dia(copia, cajas))
    print('accesorios: %d' % len(accesorios))
