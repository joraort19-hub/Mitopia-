"""Cierre de v24.3: noticia n24-3 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-3"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-gordis.webp);--k:4;width:56px" role="img" aria-label="Gordis"></span><div><h3>Llega Gordis, 210 objetos dibujados a mano y un cuarto de autor</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-3" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> <b>Gordis</b>, un dragón verde y rechoncho de cuernos enroscados, ya se puede adoptar en el <a href="adoptar.html">Refugio</a>. Son 46 especies.</div>'
     '<p>Llegan <b>210 objetos nuevos</b> con ilustración propia. Los 100 de estilo caricatura están en la <a href="boutique.html">Boutique de Pelusi</a>; los 50 ultra raros y la alta costura solo aparecen algunos días en el <a href="bazar.html">Bazar de Kiko</a>, y tres de ellos son únicos: solo se encuentran explorando. Las 10 <a href="misterio.html">reliquias del Gran Árbol</a> no se venden: llegan al avanzar en el misterio.</p>'
     '<p>El <a href="cuarto.html">Cuarto de tu criatura</a> es nuevo: lámparas que cuelgan del techo, una repisa para lo pequeño, un tapete bajo tu criatura y <b>muebles de autor</b> (casa de autor, autómatas, alta cocina e instrumentos) que cambian cada día. Los muebles del diseño anterior se retiraron y te devolvimos lo que costaron.</p>'
     '<p>Cada tierra tiene ahora su <b>puesto</b> con los objetos que antes decían «muy pronto»: búscalo en el mapa de cada tierra. Y lo más raro del Bazar subió de precio: ahora sí es un tesoro.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-3"' in s: continue
    a='<article class="noticia tema-isla" id="n24-2">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-0"' in s:
        i=s.index('id="n24-0"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.3"' not in s:
    s=s.replace('"version":"24.2"','"version":"24.3"').replace('.replace("(v24.1)","(v24.2)")','.replace("(v24.1)","(v24.2)").replace("(v24.2)","(v24.3)")')
    assert '"24.3"' in s and '(v24.3)' in s; b.write_text(s); print('build 24.3')
