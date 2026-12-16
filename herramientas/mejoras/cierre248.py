"""Cierre de v24.8: noticia n24-8 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-8"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pompon.webp);--k:2;width:56px" role="img" aria-label="Pompón"></span><div><h3>¡El Gran Tablero ahora es en 3D!</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-8" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>JROV dibujó un tablero nuevo</b> con las 9 tierras en relieve: sales frente al castillo de la Ciudad de los Héroes y llegas a la <b>META</b> bajo el Gran Árbol.</div>'
     '<p>Cruza el desierto del Oasis, el arrecife de Coralina, la nieve de Aurora, la guarida del dragón, la Caldera, el Pueblo Cempasúchil y Villa Dulce. Hay atajos en el <b>puente de piedra del desierto</b> (¡te deja junto a la META, pero solo si llegas con un 6 exacto!), el <b>puente de cristal de hielo</b>, la <b>vagoneta de engranes</b> y el <b>puente de caramelo</b>; cuidado con el oasis y con el estornudo del dragón, que te regresan.</p>'
     '<p><a class="btn verde-b" href="juego-tablero.html">🎲 Jugar al Gran Tablero</a></p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-8"' in s: continue
    a='<article class="noticia tema-isla" id="n24-7">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-5"' in s:
        i=s.index('id="n24-5"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.8"' not in s:
    s=s.replace('"version":"24.7"','"version":"24.8"').replace('.replace("(v24.6)","(v24.7)")','.replace("(v24.6)","(v24.7)").replace("(v24.7)","(v24.8)")')
    assert '"24.8"' in s and '(v24.8)' in s; b.write_text(s); print('build 24.8')
