"""Cierre de v24.4: noticia n24-4 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-aurora" id="n24-4"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pompon.webp);--k:4;width:56px" role="img" aria-label="Pompón"></span><div><h3>Mitopía se queda solo con el arte de JROV y llegan 40 piezas de autor que brillan</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-4" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>¡Novedad!</b> <b>40 piezas de autor</b> nuevas para el <a href="cuarto.html">Cuarto</a>, cada una con su propio brillo que respira: Neón Aurora en el <a href="puesto.html?t=aurora">puesto de Aldea Aurora</a>, jardín y huerto en el <a href="puesto.html?t=isla">puesto de la Isla</a>, alta orfebrería en el <a href="puesto.html?t=heroes">puesto de los Héroes</a> y artefactos cósmicos en el <a href="puesto.html?t=caldera">puesto de la Caldera</a>. Siempre están a la venta.</div>'
     '<p>Todo lo que se ve en Mitopía ahora está dibujado por JROV. Retiramos los accesorios del diseño anterior y los objetos de dibujo simple del Baúl de las Curiosidades: a quien los tenía le devolvimos lo que costaron, con un aviso. Pescar, excavar y cosechar dan su premio sin herramientas.</p>'
     '<p>Las especies Aria, Lanitas y Tilo se despiden. Si tu criatura era de una de ellas, ahora es Nébulo, Pompón o Boti: conserva su nombre, sus accesorios y su historia.</p>'
     '<p>Las tiendas se ordenaron: lo común está en la <a href="boutique.html">Boutique de Pelusi</a>, lo raro en el puesto de su tierra y lo más raro en el <a href="bazar.html">Bazar de Kiko</a>.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-4"' in s: continue
    a='<article class="noticia tema-isla" id="n24-3">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-1"' in s:
        i=s.index('id="n24-1"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.4"' not in s:
    s=s.replace('"version":"24.3"','"version":"24.4"').replace('.replace("(v24.2)","(v24.3)")','.replace("(v24.2)","(v24.3)").replace("(v24.3)","(v24.4)")')
    assert '"24.4"' in s and '(v24.4)' in s; b.write_text(s); print('build 24.4')
