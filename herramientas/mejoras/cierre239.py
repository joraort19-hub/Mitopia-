"""Cierre de v23.9: noticia n23-9 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n23-9"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-celeste.webp);--k:4;width:56px" role="img" aria-label="Celeste"></span><div><h3>Torneo semanal, trueques, retos y cuenta familiar</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n23-9" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Cada semana hay un <a href="torneo.html">torneo</a> con los 3 juegos de una tierra. Esta semana empieza la Isla del Gran Árbol. Todos los que juegan ganan premio y los 10 mejores, más.</div>'
     '<p>Ahora puedes proponer <a href="trueques.html">trueques</a> de comida a otros jugadores (lo que ofreces queda guardado hasta que te respondan) y retarles a superar tu marca en un juego. Entre todos hay una meta de la comunidad cada semana. Las ruedas del Gran Árbol, la Torre Dona y el Carrito ahora se sortean en el servidor cuando juegas con cuenta en línea. Y para las familias llegó la <a href="familia.html">cuenta familiar</a>: un adulto pone un PIN y decide qué se puede hacer en línea y cuánto tiempo al día.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n23-9"' in s: continue
    a='<article class="noticia tema-isla" id="n23-8">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('id="n23-6"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"23.9"' not in s:
    s=s.replace('"version":"23.8"','"version":"23.9"').replace('.replace("(v23.7)","(v23.8)")','.replace("(v23.7)","(v23.8)").replace("(v23.8)","(v23.9)")')
    assert '"23.9"' in s and '(v23.9)' in s; b.write_text(s); print('build 23.9')
