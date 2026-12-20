"""Cierre de v25.3: noticia n25-3 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n25-3"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-croac.webp);--k:0;width:56px" role="img" aria-label="Croac"></span><div><h3>Croac y Zen se asoman bajo el sombrero</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n25-3" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>Los sombreros y las gafas nuevas ahora quedan todavía mejor.</b></div>'
     '<p>Croac y Zen tienen los ojos arriba de la cabeza, así que sus sombreros y coronas flotaban. Ahora el sombrero se sienta en su cabeza y sus ojos saltones se asoman por encima del ala.</p>'
     '<p>Las gafas y la máscara festiva ya nunca son más anchas que la cabeza de tu Mitpet: en Mono y otras especies ya no se salen por un lado.</p>'
     '<p><a class="btn verde-b" href="vestidor.html">👒 Ir al Vestidor</a></p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n25-3"' in s: continue
    a='<article class="noticia tema-isla" id="n25-2">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n25-0"' in s:
        i=s.index('id="n25-0"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"25.3"' not in s:
    s=s.replace('"version":"25.2"','"version":"25.3"').replace('.replace("(v25.1)","(v25.2)")','.replace("(v25.1)","(v25.2)").replace("(v25.2)","(v25.3)")')
    assert '"25.3"' in s and '(v25.3)' in s; b.write_text(s); print('build 25.3')
