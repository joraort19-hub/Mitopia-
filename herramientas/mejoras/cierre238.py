"""Cierre de v23.8: noticia n23-8 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n23-8"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-aria.webp);--k:4;width:56px" role="img" aria-label="Aria"></span><div><h3>Mapas con vida, noche y sonidos de cada tierra</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n23-8" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Los mapas ahora tienen vida: nubes que pasan, copos, burbujas, pétalos o chispas según la tierra, y de noche se encienden las lucecitas de las casas.</div>'
     '<p>Cada tierra tiene su color, su clima del día y su propio sonido de fondo (actívalo con el botón «Ambiente» junto al mapa). Al tocar un lugar, el mapa se acerca antes de entrar. Cuando consigues algo nuevo, la carta te dice su rareza y los objetos legendarios llegan con confeti. Y tu <a href="mochila.html">mochila</a> ahora es una cuadrícula con filtros y buscador: toca una comida y dásela a tu criatura en un toque.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n23-8"' in s: continue
    a='<article class="noticia tema-criaturas" id="n23-7">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('id="n23-5"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"23.8"' not in s:
    s=s.replace('"version":"23.7"','"version":"23.8"').replace('.replace("(v23.6)","(v23.7)")','.replace("(v23.6)","(v23.7)").replace("(v23.7)","(v23.8)")')
    assert '"23.8"' in s and '(v23.8)' in s; b.write_text(s); print('build 23.8')
