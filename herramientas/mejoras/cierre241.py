"""Cierre de v24.1: noticia n24-1 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-1"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-burbu.webp);--k:4;width:56px" role="img" aria-label="Burbu"></span><div><h3>Ya puedes platicar con tu club y tu estatua la ve todo el mundo</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-0" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Cada día pasan viajeros por los mapas con un regalo, cada tierra tiene su hora dorada y ahora ganas fama en ellas. Hay fiestas en el año y noches especiales con estrellas fugaces. Todo está en <a href="mundo.html">Mundo vivo</a>.</div>'
     '<p>Desde hoy, cada club tiene su <b>chat</b>. Escribe lo que quieras, siempre con cariño: Mitopía no deja pasar groserías ni datos personales (teléfonos, correos, direcciones, escuelas, enlaces o redes), y si algo te incomoda puedes reportarlo con un toque. En las cuentas familiares el chat viene apagado hasta que un adulto lo prende.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-1"' in s: continue
    a='<article class="noticia tema-isla" id="n24-0">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('id="n23-8"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.1"' not in s:
    s=s.replace('"version":"24.0"','"version":"24.1"').replace('.replace("(v23.9)","(v24.0)")','.replace("(v23.9)","(v24.0)").replace("(v24.0)","(v24.1)")')
    assert '"24.1"' in s and '(v24.1)' in s; b.write_text(s); print('build 24.1')
