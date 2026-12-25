"""Lugares sin estados del tiempo ni modo nocturno: las ilustraciones se ven igual de día y de noche.

Qué pasaba: de noche (o con el tema oscuro) los mapas de las tierras se oscurecían con un filtro, la Isla cambiaba
a su dibujo nocturno y los interiores se atenuaban; encima caían lluvia, niebla, tormenta o ventisca según el
«clima del día». En el celular los dibujos de JROV casi no se distinguían.

Qué se cambia:
 1. portal.js: se quita el clima del día (función, pastilla junto al reloj, renglón del Heraldo, lluvia y niebla
    de la Isla, letrero «Hoy en…» bajo cada mapa) y todo lo que cambiaba un dibujo de noche (Isla nocturna, tinte y
    lucecitas de los mapas, copa nocturna del árbol, Mirador y foto de noche). Quedan las partículas propias de cada
    tierra, las estaciones del año y el tema oscuro de la interfaz, que ya no toca las ilustraciones.
 2. El botón «Ambiente» (sonido de la tierra) deja de flotar sobre la página: va en un renglón bajo el mapa.
 3. Hojas de estilo: fuera las reglas que solo servían al clima y a la noche (datos/estilos_que_sobran.json).
 4. Se borran los dibujos nocturnos de la copa del árbol, que ya nadie pide.

Lo que no cambia: el secreto de la hoja dorada de la Isla sigue saliendo uno de cada diez días (antes, los días de
niebla); las noches especiales y la estrella fugaz dependen del reloj, no del aspecto, y siguen igual.
"""
import os

from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, dato, quita_lo_que_sobra, recurso

# ---------------------------------------------------------------- portal.js: lo anterior a la v23.8

CLIMA_DEL_DIA: tuple[Cambio, ...] = (
    ('función que sorteaba el clima del día',
     'Qe=pe.getMonth();function ra(){var a=X("tiempo"+D())(),e=a<.45?["sol","Soleado","sol"]:a<.65?'
     '["nublado","Nublado","nube"]:a<.8?["lluvia","Lluvia","gota"]:a<.9?["viento","Viento","hoja"]:'
     '["niebla","Niebla","nube"];return e}function ia(){',
     'Qe=pe.getMonth();function ia(){'),
    ('el Heraldo dice la estación, ya no el clima',
     'var e=G(),t=ra(),n=Y(),r=[],o=("0"+(Qe+1)).slice(-2)+"-"+("0"+pe.getDate()).slice(-2);'
     'r.push("Hoy en Mitopía: <b>"+t[1].toLowerCase()+"</b>. Es "+{invierno:"invierno",primavera:"primavera",'
     'verano:"verano",otono:"otoño"}[ia()]+"."),',
     'var e=G(),n=Y(),r=[],o=("0"+(Qe+1)).slice(-2)+"-"+("0"+pe.getDate()).slice(-2);'
     'r.push("En Mitopía es <b>"+{invierno:"invierno",primavera:"primavera",'
     'verano:"verano",otono:"otoño"}[ia()]+"</b>."),'),
    ('la página ya no lleva la marca del clima',
     'var a=Ue.classList,e=ra();a.add("est-"+ia()),U.dataset.tiempo=e[0];var t=p("#jugador .quien small");',
     'Ue.classList.add("est-"+ia());var t=p("#jugador .quien small");'),
    ('pastilla del clima junto al reloj',
     'var n=p("#reloj");if(n&&x&&n.insertAdjacentHTML("beforebegin",\'<span class="pildora tiempo-hoy" '
     'data-ayuda="El tiempo de hoy en Mitopía: \'+e[1].toLowerCase()+\'">\'+N(e[2])+"<span>"+e[1]+"</span></span>"),'
     'ge){var r=z.querySelector("link[rel=icon]")',
     'if(ge){var r=z.querySelector("link[rel=icon]")'),
    ('secreto de la hoja dorada: uno de cada diez días, sin depender de la niebla',
     '["isla-niebla","isla","Entre la niebla, el Gran Árbol deja caer una hoja dorada justo en tu mano.",'
     'function(){return ra()[0]==="niebla"}],["bosque-lluvia","region","Con la lluvia, los hongos del bosque se '
     'encienden como farolitos.",function(){return A==="bosque"&&ra()[0]==="lluvia"}],',
     '["isla-niebla","isla","El Gran Árbol deja caer una hoja dorada justo en tu mano.",'
     'function(){return X("hoja-dorada"+D())()<.1}],'),
    ('charcos de lluvia de las regiones antiguas',
     'var s=ra()[0],u=ia(),d=s==="lluvia"?"charcos":u==="invierno"&&i!=="coral"?"nieve-s":',
     'var u=ia(),d=u==="invierno"&&i!=="coral"?"nieve-s":'),
    ('renglón de la Isla: la estación, sin «hoy: soleado»',
     'var t=ia(),n=ra(),r={invierno:"Invierno: la copa amaneció nevada"',
     'var t=ia(),r={invierno:"Invierno: la copa amaneció nevada"'),
    ('renglón de la Isla: texto',
     '<p class="isla-nota">\'+b(r[t])+" · hoy: "+b(n[1].toLowerCase())+(x?',
     '<p class="isla-nota">\'+b(r[t])+(x?'),
)

ISLA_IGUAL_DE_NOCHE: tuple[Cambio, ...] = (
    ('la Isla ya no cambia a su dibujo nocturno',
     'Colores para daltonismo</label>")};var t=M.isla;M.isla=function(){if(t&&t(),!!ge){var n=p(".mapa img[usemap]");'
     'n&&(n.srcset&&(n.srcset=n.getAttribute("srcset").replace(/isla(-480|-2x)?\\.webp/g,"isla-n$1.webp")),'
     'n.src=n.getAttribute("src").replace(/isla\\.webp$/,"isla-n.webp"),n.dataset.momento="n")}}})();function Hn(',
     'Colores para daltonismo</label>")}})();function Hn('),
    ('adornos de la Isla: sin clima',
     'l=ia(),v=ra()[0],f=Date.now()%(6*36e5)<36e5', 'l=ia(),f=Date.now()%(6*36e5)<36e5'),
    ('copa del árbol: siempre la de día',
     'L="img/"+(ge?"n-":"")+"copa-"+l;', 'L="img/copa-"+l;'),
    ('sin lucecitas ni haz de faro de noche',
     'if(!$&&(a.chimeneas.forEach(function(I,Z){r+=\'<i class="humo" style="\'+le(I[0],I[1])+";animation-delay:-"+'
     '(Z*.9).toFixed(1)+\'s"></i>\'}),ge)){for(g=0;g<16;g++)r+=\'<i class="lucecita" style="\'+le(150+d()*660,30+d()*400)+'
     '";animation-delay:-"+(d()*4).toFixed(1)+\'s"></i>\';i.faro&&(r+=\'<i class="haz" style="\'+le(i.faro[0],i.faro[1])+'
     '\'"></i>\')}if(x){var E=',
     '$||a.chimeneas.forEach(function(I,Z){r+=\'<i class="humo" style="\'+le(I[0],I[1])+";animation-delay:-"+'
     '(Z*.9).toFixed(1)+\'s"></i>\'});if(x){var E='),
    ('los mismos animalitos a cualquier hora',
     'i.animales.forEach(function(I){var Z=I[0]==="buho";Z===ge&&(r+=\'<i class="animalito a-\'+I[0]+\'" style="\'+'
     'le(I[1],I[2])+\'">\'+vi[I[0]]+"</i>")}),',
     'i.animales.forEach(function(I){r+=\'<i class="animalito a-\'+I[0]+\'" style="\'+'
     'le(I[1],I[2])+\'">\'+vi[I[0]]+"</i>"}),'),
    ('vecinos paseando: según la hora, no según el tema oscuro',
     'V=ge?2:o>=9&&o<19?6:4;', 'V=o>=9&&o<19?6:4;'),
    ('sin lluvia, arcoíris ni niebla sobre la Isla',
     'isla-fiesta" title="Hoy: \'+b(la[0][1])+\'"></i>\'}if(!$&&v==="lluvia"&&o<17)for(g=0;g<16;g++)r+=\'<i class="gotas" '
     'style="\'+le(190+d()*580,232+d()*30)+";animation-delay:-"+(d()*1.6).toFixed(2)+\'s"></i>\';v==="lluvia"&&o>=17&&'
     '(r+=\'<i class="arco-i" style="\'+le(i.fuente[0],i.fuente[1])+\'" title="Escampó: salió el arcoíris"></i>\'),'
     'v==="niebla"&&(r+=\'<i class="niebla-r"></i>\');var ji=',
     'isla-fiesta" title="Hoy: \'+b(la[0][1])+\'"></i>\'}var ji='),
    ('el Mirador siempre de día',
     '\'<div class="mirador\'+(ge?" de-noche":"")+\'"><i class="mir-sol">', '\'<div class="mirador"><i class="mir-sol">'),
    ('la foto con la Isla de fondo usa el dibujo de día',
     'v.src=l==="isla"?"img/isla"+(ge?"-n":"")+".webp":', 'v.src=l==="isla"?"img/isla.webp":'),
)

# ---------------------------------------------------------------- portal.js: módulo «imagen» (v23.8) y fama (v24.0)

# Tramos del módulo que se reescriben enteros: (qué es, marca de inicio, marca de fin, recurso con lo nuevo).
TRAMOS_DEL_MODULO_DE_IMAGEN = (
    ('tabla de las tierras, sin lista de climas',
     '/* ---------- datos de cada tierra ---------- */\n', 'var JT={', 'lugares.tierras.js'),
    ('funciones del clima y de la noche de cada tierra',
     '_==="juego"&&JT[A]?JT[A]:""}\n', '\n/* ---------- mapas con vida ---------- */', None),
    ('vida de los mapas: solo las partículas de la tierra',
     '/* ---------- mapas con vida ---------- */\n', '/* ---------- zoom al entrar a un lugar del mapa ---------- */',
     'lugares.vida.js'),
)

MODULO_DE_IMAGEN: tuple[Cambio, ...] = (
    ('comentario del módulo',
     '/* v23.8 · Imagen: mapas con vida, clima y noche por tierra, zoom al entrar',
     '/* v23.8 · Imagen: mapas con vida (sin clima ni noche desde la v25.6), zoom al entrar'),
    ('el botón «Ambiente» recibe el mapa bajo el que va',
     'function botonAmbiente(k){', 'function botonAmbiente(mp,k){'),
    ('el botón «Ambiente» va en un renglón bajo el mapa en vez de flotar',
     'z.body.appendChild(bt);var ab=p("#abajo");ab&&ab.offsetHeight&&(bt.style.bottom=ab.offsetHeight+10+"px");',
     'var pie=z.createElement("p");pie.className="bajo-mapa256";pie.appendChild(bt);mp.insertAdjacentElement("afterend",pie);'),
    ('arranque del mapa',
     'var mp=p(".mapa");mp&&vida(mp,k);zoom();botonAmbiente(k)}',
     'var mp=p(".mapa");mp&&(vida(mp,k),botonAmbiente(mp,k));zoom()}'),
    ('el módulo ya no ofrece el clima a los demás',
     'window.MITOPIA_V238={clima:climaDe,rareza:rareza,', 'window.MITOPIA_V238={rareza:rareza,'),
    ('la tarjeta de fama va bajo el renglón del mapa',
     'var cl=p(".clima238");(cl||mp).insertAdjacentHTML("afterend",hh)',
     '(p(".bajo-mapa256")||mp).insertAdjacentHTML("afterend",hh)'),
)

# ---------------------------------------------------------------- hojas de estilo

CAMBIOS_EN_LA_HOJA: tuple[Cambio, ...] = (
    ('sin animaciones: ya no hay aurora ni rayo que detener',
     '.quieto .vida238 .p238,.quieto .nube238,.quieto .aurora238,.quieto .rayo238{animation:none}',
     '.quieto .vida238 .p238,.quieto .nube238{animation:none}'),
    ('celular: ya no hay pastilla del clima que acortar',
     '.jugador .btn.gris,.jugador .tiempo-hoy span{display:none}', '.jugador .btn.gris{display:none}'),
    ('el botón «Ambiente» deja de ser flotante',
     '.amb238{position:fixed;left:14px;bottom:14px;z-index:850;font-size:13px;', '.amb238{font-size:13px;'),
)

# El escudo del letrero «Hoy en…» venía de los paquetes 4–6: se corrige aquí y en su fuente, para que coincidan.
ESCUDO_DEL_LETRERO: tuple[Cambio, ...] = (
    ('escudo de cada tierra: ya no hay letrero del clima',
     '/* letrero «Hoy en…» y fama por tierra */\n.clima238 .escudo,.fama240 .escudo,.tierra240 .escudo{',
     '/* fama por tierra */\n.fama240 .escudo,.tierra240 .escudo{'),
)
FUENTE_DE_LOS_ESCUDOS = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
                                     'paquetes', 'recursos', 'escudos.css')

DIBUJOS_QUE_SOBRAN = 'img/n-copa-*.webp'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = aplica(portal, CLIMA_DEL_DIA + ISLA_IGUAL_DE_NOCHE)
    for _, inicio, fin, nombre in TRAMOS_DEL_MODULO_DE_IMAGEN:
        portal = parches.sustituye_entre(portal, inicio, fin, recurso(nombre) if nombre else '')
    return aplica(portal, MODULO_DE_IMAGEN)


def cambia_la_hoja(hoja: str, reglas_que_sobran: list[str]) -> str:
    hoja = aplica(quita_lo_que_sobra(hoja, reglas_que_sobran), CAMBIOS_EN_LA_HOJA + ESCUDO_DEL_LETRERO)
    return parches.pon_bloque(hoja, 'lugares256', recurso('lugares.css'))


def corrige_la_fuente_de_los_escudos() -> None:
    with open(FUENTE_DE_LOS_ESCUDOS, encoding='utf-8') as archivo:
        fuente = archivo.read()
    corregida = aplica(fuente, ESCUDO_DEL_LETRERO)
    if corregida != fuente:
        with open(FUENTE_DE_LOS_ESCUDOS, 'w', encoding='utf-8') as archivo:
            archivo.write(corregida)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sobran = dato('estilos_que_sobran')
    sitio.cambia('portal.js', cambia_el_portal)
    for patron in ('portal.*.css', 'nuevo.*.css'):
        hoja = sitio.unico(patron)
        if patron == 'portal.*.css':
            sitio.cambia(hoja, lambda texto: cambia_la_hoja(texto, sobran[patron]))
        else:
            sitio.cambia(hoja, lambda texto: quita_lo_que_sobra(texto, sobran[patron]))
    corrige_la_fuente_de_los_escudos()
    for dibujo in sitio.archivos(DIBUJOS_QUE_SOBRAN):
        os.remove(sitio.ruta(dibujo))
    print('lugares: listo')
