"""v24.5 · páginas y datos.
1) comidas especiales: Ambrosía y Néctar estelar al 100/100/100/100 y 400,000 MP, fuera del Supermercado (mercado-3)
2) máximo 5 criaturas (textos), «Enciclopedia de Mitpets» con tarjetas y vista completa
3) sin saltos al cargar: la barra de cuenta y el menú lateral ya vienen en el HTML (portal.js los reutiliza)
4) Centro de mando: Bloquear y Eliminar junto a «Ver ficha»
5) CSS de todo lo anterior + imágenes que se deformaban
Se corre una vez sobre el sitio recién reconstruido (rebuild.sh)."""
import re,json,pathlib,html
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent; CACHE=pathlib.Path('/root/w/v245/especies.json')
# --- 1) datos
d=next(R.glob('datos.*.js')); s=d.read_text()
for k in ('ambrosia','nectar'):
  m=re.search(r'"%s":\["([^"]*)",[-0-9.]+,[-0-9.]+,[-0-9.]+,[-0-9.]+,[0-9.e]+,'%k,s); assert m,k
  s=s[:m.start()]+'"%s":["%s",100,100,100,100,400000,'%(k,m.group(1))+s[m.end():]
s=re.sub(r'"ver":"[0-9.]+"','"ver":"24.5"',s,count=1); d.write_text(s); print('datos ok')
p=R/'mercado-3.html'; t=p.read_text()
for k in ('ambrosia','nectar'):
  t,n=re.subn(r'<div class="tarjeta comprable" data-t="com" data-id="%s".*?<span class="precio">[^<]*</span></div>'%k,'',t,flags=re.S); assert n==1,(k,n)
p.write_text(t)
pf=R/'pref.js'; t=pf.read_text()
if 'cargando245' not in t:
  t='/* v24.5 · el contenido espera invisible hasta que el portal lo dibuja (sin saltos); a los 2.5 s se muestra pase lo que pase */\n(function(){try{var h=document.documentElement;h.classList.add("cargando245");setTimeout(function(){h.classList.remove("cargando245")},2500)}catch(e){}})();\n'+t
  pf.write_text(t)
# --- 2) textos
for f in R.glob('*.html'):
  t=f.read_text(); t0=t
  t=t.replace('Puedes cuidar hasta 6 criaturas','Puedes cuidar hasta 5 criaturas').replace('Enciclopedia de criaturas','Enciclopedia de Mitpets')
  # 3) barra de cuenta y menú lateral desde el HTML (evita el salto de 55 px al cargar)
  if '<header class="estandarte"' in t and '<div id="sitio">' in t and 'class="barra-piel"' not in t:
    t=t.replace('<div id="sitio">','<div id="sitio"><div class="barra-piel" role="navigation" aria-label="Tu cuenta"></div>',1)
    if '<div class="jugador" id="jugador"></div>' in t and 'id="lateral"' not in t:
      t=t.replace('<div class="jugador" id="jugador"></div>','<div class="jugador" id="jugador"></div>\n<aside id="lateral" aria-label="Accesos y tu criatura"></aside>',1)
  if t!=t0: f.write_text(t)
# --- 2b) Enciclopedia de Mitpets
MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
GRUPO={'Animalito':'animal','Criatura de Mitopía':'mitopia'}
p=R/'especies.html'; t=p.read_text()
if '<tr id="' in t:
  E=[]
  for i,r in re.findall(r'<tr id="([a-z_0-9]+)">(.*?)</tr>',t,re.S):
    nom=re.search(r'<b style="[^"]*">(.*?)</b>',r).group(1); dia=re.search(r'data-dia="(\d+)-(\d+)"',r)
    tipo,base=re.search(r'<small><b>(.*?)</b>(?: · (.*?))?</small>',r).groups()
    desc=re.search(r'</small><p>(.*?)</p>',r,re.S).group(1)
    nota=re.search(r'<p class="nota-cultural"><b>Nota cultural:</b> (.*?)</p>',r,re.S)
    wh=re.search(r'src="img/especies/%s\.webp" width="(\d+)" height="(\d+)"'%i,r)
    E.append(dict(id=i,nom=html.unescape(nom),m=int(dia.group(1)),d=int(dia.group(2)),tipo=html.unescape(tipo),base=html.unescape(base or ''),desc=html.unescape(desc),nota=html.unescape(nota.group(1)) if nota else '',w=int(wh.group(1)) if wh else 512,h=int(wh.group(2)) if wh else 512))
  CACHE.write_text(json.dumps(E,ensure_ascii=False))
E=json.loads(CACHE.read_text())
PIN={}
for f in sorted((R/'img/especies/pintados').glob('*.webp')):
  sp,pin=f.stem.split('-',1); PIN.setdefault(sp,[]).append(pin)
A=lambda x:html.escape(x,quote=True)
def tarjeta(e):
  g=GRUPO.get(e['tipo'],'leyenda'); dt='%d de %s'%(e['d'],MESES[e['m']-1])
  return ('<a class="mp245" id="%s" href="#%s" data-tipo="%s" data-busca="%s" data-desc="%s" data-nota="%s" data-dia-txt="%s" data-w="%d" data-h="%d" data-pint="%s">'
          '<span class="mp245-arte"><img src="img/especies/%s.webp" alt="" width="%d" height="%d" loading="lazy" decoding="async"></span>'
          '<span class="mp245-txt"><b>%s</b><small>%s</small><span class="mp245-dia">Su día: %s</span></span><span class="mp245-ver" aria-hidden="true">Ver ficha</span></a>')%(
    e['id'],e['id'],g,A(e['nom']+' '+e['tipo']+' '+e['base']+' '+e['desc']),A(e['desc']),A(e['nota']),A(dt),e['w'],e['h'],','.join(PIN.get(e['id'],[])),
    e['id'],e['w'],e['h'],A(e['nom']),A(e['base'] or e['tipo']),A(dt))
n={k:sum(1 for e in E if GRUPO.get(e['tipo'],'leyenda')==k) for k in ('animal','mitopia','leyenda')}
cuerpo=('<p id="dias">Las <b>%d Mitpets</b> de Mitopía, dibujadas por JROV: animalitos, criaturas inventadas y seres de mitos y leyendas. Cada Mitpet tiene <b>su día</b>: ese día su página del Refugio se llena de fiesta. Toca una para ver su ficha completa. <button type="button" class="chico gris" id="imprime">Imprimir como álbum</button></p>'
  '<section class="mitpets245" aria-label="Las Mitpets"><div class="mp245-barra"><div class="mp245-filtros" role="group" aria-label="Filtrar por tipo">'
  '<button type="button" class="chico" data-f="" aria-pressed="true">Todas</button><button type="button" class="chico" data-f="animal" aria-pressed="false">Animalitos (%d)</button>'
  '<button type="button" class="chico" data-f="mitopia" aria-pressed="false">Criaturas de Mitopía (%d)</button><button type="button" class="chico" data-f="leyenda" aria-pressed="false">Mitos y leyendas (%d)</button></div>'
  '<input type="search" class="mp245-busca" placeholder="Buscar una Mitpet…" aria-label="Buscar una Mitpet"><p class="mp245-conoces"></p><p class="mp245-cuenta" role="status">%d Mitpets</p></div>'
  '<div class="mp245-grid">%s</div></section>')%(len(E),n['animal'],n['mitopia'],n['leyenda'],len(E),''.join(tarjeta(e) for e in E))
t=re.sub(r'<p id="dias">.*?</table>',lambda m:cuerpo,t,count=1,flags=re.S) if '<table class="tabla">' in t else re.sub(r'<p id="dias">.*?</section>',lambda m:cuerpo,t,count=1,flags=re.S)
t=t.replace('<h1>Enciclopedia de Mitpets</h1><p>Mitos y leyendas de todo el mundo</p>','<h1>Enciclopedia de Mitpets</h1><p>Las Mitpets de Mitopía, una por una</p>')
t=re.sub(r'<title>[^<]*</title>','<title>Enciclopedia de Mitpets · Mitopía</title>',t,count=1)
assert t.count('class="mp245"')==len(E); p.write_text(t); print('especies',len(E))
# --- 4) Centro de mando
p=R/'mando-nube.js'; t=p.read_text()
a='h("td", { class: "c" }, [boton("Ver ficha", "", function () { abreFicha(j.id, ficha); })])]));'
if a in t:
  t=t.replace(a,'h("td", { class: "c mn-acciones" }, [boton("Ver ficha", "", function () { abreFicha(j.id, ficha); })].concat(j.admin || cache.yo === j.id ? [] : [boton(j.bloqueado ? "Desbloquear" : "Bloquear", j.bloqueado ? "verde-b" : "naranja", function () { bloquea(j, pide); }), boton("Eliminar", "rojo", function () { elimina(j, pide); })]))]));')
  t=t.replace('if (j.suspendido) est.appendChild(h("span", { class: "etiq rosa", text: "En pausa" }));','if (j.suspendido) est.appendChild(h("span", { class: "etiq rosa", text: j.bloqueado ? "Bloqueado" : "En pausa" }));')
  t=t.replace('  function abreFicha(id, ficha) {',(AQUI/'v245_mando.js').read_text()+'\n  function abreFicha(id, ficha) {',1)
  assert 'function bloquea(' in t and 'mn-acciones' in t; p.write_text(t); print('mando ok')
# --- 5) CSS
css=next(R.glob('portal.*.css')); t=css.read_text()
i=t.find('/* v24.5 ·')
if i>=0: j=t.find('/* fin v24.5 */',i); t=t[:i]+t[j+len('/* fin v24.5 */\n'):]
t=t.rstrip('\n')+'\n'+(AQUI/'v245.css').read_text().strip()+'\n/* fin v24.5 */\n'; css.write_text(t)
print('v245 ok')
