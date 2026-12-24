"""Cierre de v25.4 (paquetes 1, 2 y 3 de ilustraciones de JROV).
 1) noticia n25-4 en noticias.html y en la portada (la portada conserva las 3 más nuevas);
 2) portal.js: el pie dice v25.4 y la clave de los retratos guardados pasa a «a254» (hay dibujos nuevos de atuendos);
 3) sw.js: huellas de los archivos que cambiaron, lugares.js entra al manifiesto y el nombre de la copia sin conexión cambia;
    version.json y LEEME.txt. Los interiores nuevos NO entran al manifiesto (pesan ~80 MB): se guardan al visitarlos.
Se puede correr varias veces.  Uso: python3 cierre254.py <raíz del sitio> <fecha AAAA-MM-DD> <hora HH:MM>"""
import hashlib, json, pathlib, re, sys
R = pathlib.Path(sys.argv[1]); FECHA, HORA = sys.argv[2], sys.argv[3]; V = '25.4'

# 1) noticia
art = ('<article class="noticia tema-isla" id="n25-4"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-aeris.webp);--k:0;width:56px" role="img" aria-label="Aeris"></span><div><h3>Las tierras se abren por dentro</h3><small>Publicado por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="n25-4" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo">'
       '<div class="verde"><b>57 lugares de Mitopía estrenan su propia ilustración.</b></div>'
       '<p>Toca un letrero en el mapa de la Isla, Aldea Aurora, Villa Dulce, Ciudad Coralina, Pueblo Cempasúchil, Caldera de Engranes o Isla Draco: ahora entras a ese lugar, con su escena y con quien te recibe ahí. La Chocolatería alpina, el Museo de gelatina, la Estación de vapor, el Mariachi del más allá…</p>'
       '<p>En la Isla, pescar en el río y buscar conchas en la orilla ahora te regalan su postal.</p>'
       '<p>Además: el misterio del Gran Árbol tiene una ilustración en cada capítulo; el pasaporte estrena las medallas Comerciante, Ahorro, Constancia y Nivel 10; Aeris ya puede pintarse de Navidad y Burbu de abuelito; y hay dibujos nuevos para el Sombrero de mago, siete colgantes, la Bufanda de nube, dos pares de botas y las diez reliquias del Gran Árbol.</p>'
       '<p><a class="btn verde-b" href="mapa.html">🗺️ Ir al mapa del mundo</a></p></div></article>') % (FECHA, FECHA, HORA)
for f in ('noticias.html', 'index.html'):
    p = R / f; s = p.read_text(encoding='utf-8')
    if 'id="n25-4"' in s:
        i = s.index('<article class="noticia tema-isla" id="n25-4">'); j = s.index('</article>', i) + len('</article>'); s = s[:i] + art + s[j:]
    else:
        a = '<article class="noticia tema-isla" id="n25-3">'; assert s.count(a) == 1, (f, s.count(a)); s = s.replace(a, art + a)
        if f == 'index.html' and 'id="n25-1"' in s:
            i = s.index('id="n25-1"'); i = s.rindex('<article', 0, i); j = s.index('</article>', i) + len('</article>'); s = s[:i] + s[j:]
    p.write_text(s, encoding='utf-8'); print('noticia', f)

# 2) portal.js
p = R / 'portal.js'; s = p.read_text(encoding='utf-8'); n = 0
a = r'|5\.[012])/,"v25.3")'; b = r'|5\.[0123])/,"v25.4")'
if b not in s: assert s.count(a) == 1, s.count(a); s = s.replace(a, b); n += 1
if '"a254",a.species' not in s: assert s.count('"a253",a.species') >= 1; s = s.replace('"a253",a.species', '"a254",a.species'); n += 1
p.write_text(s, encoding='utf-8'); print('portal.js', n, 'cambios')

# 3) trabajador sin conexión
sw = R / 'sw.js'; s = sw.read_text(encoding='utf-8'); i = s.index('const MAN=') + 10; MAN, j = json.JSONDecoder().raw_decode(s[i:])
ch = []
if 'lugares.js' not in MAN: MAN['lugares.js'] = ''
for k in MAN:
    h = hashlib.sha256((R / k).read_bytes()).hexdigest()[:8]
    if h != MAN[k]: MAN[k] = h; ch.append(k)
man = json.dumps(MAN, separators=(',', ':'), ensure_ascii=False); huella = hashlib.sha256(man.encode()).hexdigest()[:10]
s = s[:i] + man + s[i + j:]; s, k = re.subn(r"CACHE='mitopia-clasica-[0-9a-f]+'", "CACHE='mitopia-clasica-%s'" % huella, s); assert k == 1
sw.write_text(s, encoding='utf-8')
(R / 'version.json').write_text(json.dumps({"version": V, "huella": huella}))
l = R / 'LEEME.txt'; t = l.read_text(encoding='utf-8'); t = t.replace('(v25.3)', '(v%s)' % V); assert '(v%s)' % V in t; l.write_text(t, encoding='utf-8')
print('archivos del manifiesto que cambiaron:', len(ch)); print(' ', ', '.join(ch)); print('huella', huella, '· archivos en el manifiesto', len(MAN))
