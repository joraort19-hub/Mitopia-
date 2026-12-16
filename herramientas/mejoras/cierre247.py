"""Cierre de v24.7: noticia n24-7 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-7"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pompon.webp);--k:2;width:56px" role="img" aria-label="Pompón"></span><div><h3>Iconos, escudos y medallas nuevos, dibujados por JROV</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-7" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>¡Mitopía estrena imagen!</b> JROV dibujó a color los <b>84 iconos</b> del portal: menús, botones, avisos y los de cada juego.</div>'
     '<p>En <a href="misiones.html">Misiones del día</a>, cada sello de visita es ahora un <b>escudo de antigüedad</b>: de madera, bronce, plata, oro y cristal, hasta el escudo del Gran Árbol a los 365 días. En <a href="logros.html">Mis logros</a> cada medalla tiene su dibujo y su marco de bronce, plata u oro, y verás tu <b>insignia de rango</b>. El <a href="pasaporte.html">pasaporte</a> también estrena medallas.</p>'
     '<p>La moneda Mitopunto tiene dibujo nuevo, y Mitopía tiene icono propio para tu pantalla de inicio.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-7"' in s: continue
    a='<article class="noticia tema-isla" id="n24-6">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-4"' in s:
        i=s.index('id="n24-4"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.7"' not in s:
    s=s.replace('"version":"24.6"','"version":"24.7"').replace('.replace("(v24.5)","(v24.6)")','.replace("(v24.5)","(v24.6)").replace("(v24.6)","(v24.7)")')
    assert '"24.7"' in s and '(v24.7)' in s; b.write_text(s); print('build 24.7')
