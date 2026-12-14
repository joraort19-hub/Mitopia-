"""Cierre de v23.6: noticia n23-6 (noticias + portada), versión en build.py."""
import pathlib,re,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n23-6"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pompon.webp);--k:2;width:56px" role="img" aria-label="Pompón"></span><div><h3>Misiones del día, medallas y tu libro de sabores</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n23-6" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Cada día hay tres <a href="misiones.html">misiones nuevas</a>. Cúmplelas y abre el cofre del día.</div>'
     '<p>Cada día que entras suma un <b>sello de visita</b>, y los sellos nunca se pierden aunque no vengas seguido. En <a href="logros.html">Logros</a> ganas medallas de bronce, plata y oro y ves tu camino de niveles, con un cofre cada 5 niveles. Tu criatura anota todo lo que prueba en el <a href="sabores.html">Libro de sabores</a>, donde Misha te deja una pista de receta cada día. Y si eres nuevo, yo te acompaño en tu primera hora en Mitopía.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n23-6"' in s: continue
    a='<article class="noticia tema-mercado" id="n23-5">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('<article class="noticia tema-juegos" id="n23-3">'); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"23.6"' not in s:
    s=s.replace('"version":"23.5"','"version":"23.6"').replace('.replace("(v23.4)","(v23.5)")','.replace("(v23.4)","(v23.5)").replace("(v23.5)","(v23.6)")')
    assert '"23.6"' in s and '(v23.6)' in s; b.write_text(s); print('build 23.6')
