"""Cierre de v24.9: noticia n24-9 (noticias + portada), versión en build.py."""
import pathlib,sys
R=pathlib.Path('/root/w/web/mitopia-web'); FECHA,HORA=sys.argv[1],sys.argv[2]
art=('<article class="noticia tema-isla" id="n24-9"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pelusi.webp);--k:2;width:56px" role="img" aria-label="Pelusi"></span><div><h3>¡Los atuendos ahora sí se ven puestos!</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n24-9" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
     '<div class="verde"><b>El Vestidor aprendió la forma de cada Mitpet.</b> Los sombreros se posan en su cabeza, las gafas y los antifaces siguen su mirada, los collares cuelgan de su cuello y cada pata lleva su bota.</div>'
     '<p>Las mochilas y los caparazones ahora van a la espalda, las capas cuelgan desde los hombros (y en quienes caminan en cuatro patas se tienden sobre el lomo, como un manto), y lo que tu Mitpet lleva en la mano lo sujeta de verdad. Además, el retrato se abre para que ningún sombrero alto se corte.</p>'
     '<p>Si tu Mitpet lleva un pincel de disfraz como <b>Viejito</b>, <b>Navidad</b>, <b>Faraón</b> o <b>Prehistórico</b>, ese disfraz ya trae su propio gorro y su bufanda: las piezas que chocarían se quedan guardadas en su ranura y el Vestidor te avisa cuáles son.</p>'
     '<p><a class="btn verde-b" href="vestidor.html">👒 Ir al Vestidor</a></p></div></article>')%(FECHA,FECHA,HORA)
for f in ['noticias.html','index.html']:
    p=R/f; s=p.read_text()
    if 'id="n24-9"' in s: continue
    a='<article class="noticia tema-isla" id="n24-8">'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,art+a)
    if f=='index.html' and 'id="n24-6"' in s:
        i=s.index('id="n24-6"'); i=s.rindex('<article',0,i); j=s.index('</article>',i)+len('</article>'); s=s[:i]+s[j:]
    p.write_text(s); print('noticia',f)
b=pathlib.Path('/root/w/tools/build.py'); s=b.read_text()
if '"24.9"' not in s:
    s=s.replace('"version":"24.8"','"version":"24.9"').replace('.replace("(v24.7)","(v24.8)")','.replace("(v24.7)","(v24.8)").replace("(v24.8)","(v24.9)")')
    assert '"24.9"' in s and '(v24.9)' in s; b.write_text(s); print('build 24.9')
