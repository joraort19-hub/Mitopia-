import pathlib,re
ROOT=pathlib.Path('/root/w/web/mitopia-web')
p=ROOT/'portal.js'; s=p.read_text()
def rep(old,new):
    global s
    assert s.count(old)==1,(old[:50],s.count(old)); s=s.replace(old,new)
rep('v="img/fondos/"+(ge?"n-":"")+A','v="img/pano/"+(ge?"n-":"")+A')
rep('y.width=1600,y.height=900','y.width=2400,y.height=675')
rep('y.onerror=function(){y.onerror=null,y.src=v+"-1100.webp"},y.src=ge?v+"-1100.avif":v+"-1600.avif"',
    'y.onerror=function(){y.onerror=null,y.src=v+"-1280.webp"},y.src=window.innerWidth*(window.devicePixelRatio||1)<900?v+"-1280.avif":v+"-2400.avif"')
rep('<p class="nota centro">Desliza hacia los lados: las nubes y el primer plano se mueven a distinto paso.</p></details>',
    '<p class="nota centro">Desliza hacia los lados para recorrer la región completa: es un dibujo del doble de ancho que la escena.</p><style>.pano .pano-in{aspect-ratio:32/9;min-width:960px;max-height:none}.pano .pano-in img{object-position:50% 50%}.pano .pano-lejos{opacity:.22}.pano .pano-cerca{opacity:.4}</style></details>')
# etiqueta de versión del pie (el archivo del marco es inmutable): se corrige al cargar
if '__v208' not in s:
    s+='\n;(function(){var f=function(){try{window.__v208=1;var c=document.querySelector(".copy");if(c&&c.firstChild&&c.firstChild.nodeValue)c.firstChild.nodeValue=c.firstChild.nodeValue.replace("v20.7","v20.8")}catch(e){}};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",function(){setTimeout(f,0)}):setTimeout(f,0)})();\n'
p.write_text(s)
n=ROOT/'noticias.html'; t=n.read_text()
old='<details><summary><b>Versión 20.7</b></summary>'
assert t.count(old)==1
if 'Versión 20.8' not in t:
    t=t.replace(old,'<details open><summary><b>Versión 20.8</b></summary><ul><li>Modo foto: las vistas de tres cuartos y de perfil ahora giran a la criatura completa, con cola, alas, patas, orejas y accesorios.</li><li>Los accesorios se acomodan a cada especie: lentes sobre los ojos, sombreros sobre la coronilla y objetos en la mano.</li><li>Las orejas, cuernos y astas salen por fuera del sombrero.</li><li>La panorámica de cada región es un dibujo nuevo del doble de ancho, de día y de noche.</li><li>Los juegos tienen tablero propio de su región, y cinco juegos que no respondían al toque quedaron reparados.</li></ul></details>'+old)
n.write_text(t)
print('ok')
