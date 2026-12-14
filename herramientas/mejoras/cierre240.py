"""Cierre de v24.0: noticia n24-0 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-0"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-tilo.webp);--k:4;width:56px" role="img" aria-label="Tilo"></span><div><h3>Mitopía cobra vida: fiestas, viajeros y el misterio del Gran Árbol</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-0" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Cada día pasan viajeros por los mapas con un regalo, cada tierra tiene su hora dorada y ahora ganas fama en ellas. Hay fiestas en el año y noches especiales con estrellas fugaces. Todo está en <a href="mundo.html">Mundo vivo</a>.</div>'
     '<p>¿Encontraste la semilla dorada? Resuelve <a href="misterio.html">el misterio del Gran Árbol</a> con las pistas de los mapas. Junta todo lo que puedas en la <a href="coleccion.html">Gran Colección</a> para tener una estatua de tu criatura en la Plaza, únete a un <a href="clubes.html">club del barrio</a> para cumplir misiones en equipo e <a href="instalar.html">instala Mitopía</a> en tu celular con su código QR.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-0"' in s: continue
    a='<article class="noticia tema-isla" id="n23-9">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('id="n23-7"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.0"' not in s:
    s=s.replace('"version":"23.9"','"version":"24.0"').replace('.replace("(v23.8)","(v23.9)")','.replace("(v23.8)","(v23.9)").replace("(v23.9)","(v24.0)")')
    assert '"24.0"' in s and '(v24.0)' in s; b.write_text(s); print('build 24.0')
