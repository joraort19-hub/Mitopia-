"""Cierre de v24.5: noticia n24-5 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-5"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-nebulo.webp);--k:2;width:56px" role="img" aria-label="Nébulo"></span><div><h3>Llegan los manjares de leyenda y la nueva Enciclopedia de Mitpets</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-5" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>¡Novedad!</b> Seis comidas especiales dejan <b>Hambre, Energía, Felicidad y Limpieza al 100 %% durante 5 días hábiles</b>: las cuatro piezas doradas de las aldeas de platillos gigantes, la <b>Ambrosía</b> y el <b>Néctar estelar</b>. Estas dos últimas ahora las trae Kiko en el <a href="bazar.html">Bazar</a>.</div>'
     '<p>Nuestras criaturas ya tienen nombre oficial: son las <b>Mitpets</b>. Conócelas una por una en la nueva <a href="especies.html">Enciclopedia de Mitpets</a>, con su dibujo completo, sus colores, su constelación y cómo se ven con los pinceles.</p>'
     '<p>Las ruedas de la suerte ahora giran sin que la página se mueva y el premio aparece al centro. En el perfil de tu criatura, los cuidados están justo debajo de ella. Y en Mitopía se pueden cuidar hasta <b>5 criaturas</b>: si ya tenías más, se quedan contigo.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-5"' in s: continue
    a='<article class="noticia tema-aurora" id="n24-4">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-2"' in s:
        i=s.index('id="n24-2"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.5"' not in s:
    s=s.replace('"version":"24.4"','"version":"24.5"').replace('.replace("(v24.3)","(v24.4)")','.replace("(v24.3)","(v24.4)").replace("(v24.4)","(v24.5)")')
    assert '"24.5"' in s and '(v24.5)' in s; b.write_text(s); print('build 24.5')
