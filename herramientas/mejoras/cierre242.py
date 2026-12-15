"""Cierre de v24.2: noticia n24-2 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-2"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pelusi.webp);--k:4;width:56px" role="img" aria-label="Pelusi"></span><div><h3>Tu criatura estrena ropa pintada a mano y la espalda se llena de tesoros</h3><small>Publicado por <b>Pelusi</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-2" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Con los pinceles <b>Prehistoria</b>, <b>Faraónico</b>, <b>Navidad</b> y <b>Viejito</b>, casi todas las especies se ven ahora con una ilustración propia, hecha a mano, en lugar del cambio de color de antes. También Origami, Cristal, Espectro, Bosque, Pantano, Vapor y Engranes, Aniversario, Hada, Noche de Brujas, Peluche, Dulce, Reliquia, Agua, Realeza, Sigilo, Villano, Dimensional y San Valentín tienen su ilustración en algunas especies.</div>'
     '<p>Los objetos de espalda (alas, capas, mochilas, halos, globos, estandartes y más) tienen dibujos nuevos con mucho más detalle, en la tienda y puestos en tu criatura. Y llegan <b>105 objetos de espalda nuevos</b>: mochilas de conejito, de nube y con alitas, peluches que te abrazan por la espalda y un equipo de aventura completo. Los sencillos están en la <a href="boutique-espalda-1.html">Boutique de Pelusi</a>; los más raros solo aparecen algunos días en el <a href="bazar.html">Bazar de Kiko</a>.</p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-2"' in s: continue
    a='<article class="noticia tema-isla" id="n24-1">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html':
        i=s.index('id="n23-9"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.2"' not in s:
    s=s.replace('"version":"24.1"','"version":"24.2"').replace('.replace("(v24.0)","(v24.1)")','.replace("(v24.0)","(v24.1)").replace("(v24.1)","(v24.2)")')
    assert '"24.2"' in s and '(v24.2)' in s; b.write_text(s); print('build 24.2')
