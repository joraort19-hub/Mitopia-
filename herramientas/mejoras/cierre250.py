"""Cierre de v25.0: noticia n25-0 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n25-0"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-nebulo.webp);--k:0;width:56px" role="img" aria-label="Nebulo"></span><div><h3>Seis Mitpets se despiden de Mitopía</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n25-0" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>Boti, Ardita, Melenas, Pogu, Velo y Zafir emprendieron un largo viaje.</b> Desde hoy ya no están en la Enciclopedia ni se pueden adoptar: en Mitopía viven 37 especies.</div>'
     '<p>Si tu Mitpet era de una de ellas, ahora es de la especie que más se le parece: <b>Nebulo</b> (antes Boti), <b>Kipo</b> (antes Ardita), <b>Chispita</b> (antes Melenas), <b>Pompón</b> (antes Pogu), <b>Aullo</b> (antes Velo) o <b>Zarpón</b> (antes Zafir). Conserva su nombre, su nivel, sus accesorios, su pincel y toda su historia.</p>'
     '<p>Los viajeros de los mapas también cambiaron: ahora te saludan Kipo el cartógrafo, Mono el inventor de caminos y Brotín el cuentacuentos.</p>'
     '<p><a class="btn verde-b" href="especies.html">📖 Ver la Enciclopedia</a></p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    s2=s.replace('ahora es Nébulo, Pompón o Boti: conserva','ahora es Nébulo o Pompón: conserva')   # noticia vieja de v24.4
    if s2!=s: s=s2; p.write_text(s)
    if 'id="n25-0"' in s: continue
    a='<article class="noticia tema-isla" id="n24-9">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-7"' in s:
        i=s.index('id="n24-7"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"25.0"' not in s:
    s=s.replace('"version":"24.9"','"version":"25.0"').replace('.replace("(v24.8)","(v24.9)")','.replace("(v24.8)","(v24.9)").replace("(v24.9)","(v25.0)")')
    assert '"25.0"' in s and '(v25.0)' in s; b.write_text(s); print('build 25.0')
