"""Cierre de v23.7: noticia n23-7 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-criaturas" id="n23-7"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pompon.webp);--k:4;width:56px" role="img" aria-label="Pompón"></span><div><h3>Expediciones, encargos y secretos en los mapas</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n23-7" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Manda a tus criaturas de <a href="expediciones.html">expedición</a> por las tierras: vuelven solas y con regalos.</div>'
     '<p>Los tenderos de la Isla tienen <a href="encargos.html">encargos de varios pasos</a> con premio final. Cada criatura tiene ahora un <b>vínculo</b> contigo y gustos que vas descubriendo: su comida favorita, su tierra favorita y lo que más le gusta. Si vuelves después de un día o más, te dejará una carta. Y en cada mapa hay tres brillos escondidos: encuéntralos y llena tu <a href="hallazgos.html">libro de hallazgos</a>.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n23-7"' in s: continue
    a='<article class="noticia tema-isla" id="n23-6">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('id="n23-4"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"23.7"' not in s:
    s=s.replace('"version":"23.6"','"version":"23.7"').replace('.replace("(v23.5)","(v23.6)")','.replace("(v23.5)","(v23.6)").replace("(v23.6)","(v23.7)")')
    assert '"23.7"' in s and '(v23.7)' in s; b.write_text(s); print('build 23.7')
