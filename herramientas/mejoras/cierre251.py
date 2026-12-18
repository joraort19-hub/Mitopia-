"""Cierre de v25.1: noticia n25-1 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n25-1"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-brotin.webp);--k:0;width:56px" role="img" aria-label="Brotín"></span><div><h3>Mitopía, más segura</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n25-1" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>Revisamos Mitopía de arriba abajo para cuidar mejor tu cuenta.</b> No tienes que hacer nada: todo sigue funcionando igual.</div>'
     '<p><b>Los enlaces de fuera ya no pueden hacer nada en tu cuenta.</b> Si alguien te manda un enlace raro, Mitopía abre la página y nada más: comprar, regalar o cambiar algo solo pasa cuando tú tocas un botón dentro del portal.</p>'
     '<p><b>Nadie puede hacerse pasar por el equipo.</b> Los nombres como JROV, admin, moderador o soporte están reservados, y el nombre de cada cuenta ya no se puede cambiar por otro. Recuerda: el equipo de Mitopía <b>nunca</b> te pedirá tu contraseña.</p>'
     '<p><b>Mensajes más cuidados.</b> La Plaza, los muros y el lema de tu página pasan por el mismo filtro del chat de clubes: sin groserías, sin datos personales, sin enlaces.</p>'
     '<p><a class="btn verde-b" href="ayuda.html">📖 Ver la ayuda</a></p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n25-1"' in s: continue
    a='<article class="noticia tema-isla" id="n25-0">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-8"' in s:
        i=s.index('id="n24-8"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"25.1"' not in s:
    s=s.replace('"version":"25.0"','"version":"25.1"').replace('.replace("(v24.9)","(v25.0)")','.replace("(v24.9)","(v25.0)").replace("(v25.0)","(v25.1)")')
    assert '"25.1"' in s and '(v25.1)' in s; b.write_text(s); print('build 25.1')
