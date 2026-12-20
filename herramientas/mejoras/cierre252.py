"""Cierre de v25.2: noticia n25-2 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n25-2"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-mono.webp);--k:0;width:56px" role="img" aria-label="Mono"></span><div><h3>Sombreros y coronas que sí se ponen</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n25-2" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>JROV dibujó de nuevo 14 piezas para que tu Mitpet las lleve puestas de verdad.</b></div>'
     '<p>Ahora el sombrero abraza la cabeza: la parte de atrás queda detrás de tu Mitpet y la de adelante, encima. Cada pieza se acomoda a la forma de las 37 especies y deja los ojos a la vista.</p>'
     '<p><b>Las piezas nuevas:</b> Sombrero de copa jardín secreto, Sombrero de paja, Corona real, Corona de coral abisal, Corona de aurora boreal, Corona de dragón ancestral, Corona de espinas doradas, Corona de flores, Diadema de estrellas, Peineta floral, Gafas del visionario astral, Gafas de aviador, Máscara festiva y Monóculo de cuarzo rosa.</p>'
     '<p>Si ya tenías alguna, no tienes que hacer nada: tu Mitpet ya la lleva con el dibujo nuevo. Vienen más piezas en camino.</p>'
     '<p><a class="btn verde-b" href="vestidor.html">👒 Ir al Vestidor</a></p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n25-2"' in s: continue
    a='<article class="noticia tema-isla" id="n25-1">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-9"' in s:
        i=s.index('id="n24-9"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"25.2"' not in s:
    s=s.replace('"version":"25.1"','"version":"25.2"').replace('.replace("(v25.0)","(v25.1)")','.replace("(v25.0)","(v25.1)").replace("(v25.1)","(v25.2)")')
    assert '"25.2"' in s and '(v25.2)' in s; b.write_text(s); print('build 25.2')
