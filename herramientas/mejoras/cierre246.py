"""Cierre de v24.6: noticia n24-6 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-6"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-nebulo.webp);--k:2;width:56px" role="img" aria-label="Nébulo"></span><div><h3>70 piezas de autor nuevas en los puestos de seis tierras</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-6" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>¡Novedad!</b> JROV dibujó <b>70 piezas nuevas</b> para el cuarto de tu criatura, cada una con su brillo animado. Las encuentras en el puesto de su tierra:</div>'
     '<p><a href="puesto.html?t=isla">Isla del Gran Árbol</a>: tesoros del bosque del Gran Árbol. <a href="puesto.html?t=dulce">Villa Dulce</a>: cocina de hadas. <a href="puesto.html?t=coralina">Ciudad Coralina</a>: instrumentos que suenan. <a href="puesto.html?t=aurora">Aldea Aurora</a>: tecnología de neón. <a href="puesto.html?t=oasis">Oasis Espejismo</a>: jardines y terrazas. <a href="puesto.html?t=draco">Isla Draco</a>: las obras maestras, con cinco piezas <b>Únicas</b>.</p>'
     '<p>Además hay una pieza para cada fiesta del año repartida en su tierra, y los muebles de autor de la Mueblería (sofá nube, cama concha, autómatas y juguetes) estrenan dibujo por capas con brillo.</p>'
     '<p><b>Sin brincos:</b> revisamos las 131 páginas en computadora y celular, con conexión lenta. Ahora, al recargar o al regresar con «atrás», vuelves exactamente al lugar donde estabas, y nada se mueve mientras la página termina de llegar.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-6"' in s: continue
    a='<article class="noticia tema-isla" id="n24-5">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-3"' in s:
        i=s.index('id="n24-3"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.6"' not in s:
    s=s.replace('"version":"24.5"','"version":"24.6"').replace('.replace("(v24.4)","(v24.5)")','.replace("(v24.4)","(v24.5)").replace("(v24.5)","(v24.6)")')
    assert '"24.6"' in s and '(v24.6)' in s; b.write_text(s); print('build 24.6')
