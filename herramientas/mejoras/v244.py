"""v24.4 · fuera los diseños viejos.
1) objetos244.py: catálogo solo con arte de JROV, reparto por tierra y tienda, Boutique rehecha, hojas limpias
2) Aria, Lanitas y Tilo fuera (datos, motor, juegos 3D, páginas, imágenes); sus criaturas pasan a Nébulo, Pompón y Boti
3) restos pixelados de la primera versión (insignias del pie, iconos y sprites sin uso) y archivos que ya nadie carga
Se puede correr varias veces (rebuild.sh)."""
import re,json,glob,os,pathlib,subprocess,sys
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent
subprocess.run([sys.executable,'/root/w/v244/objetos244.py'],check=True)
subprocess.run([sys.executable,'/root/w/nob/integra.py'],check=True)   # 40 piezas de autor nuevas (arte + efecto)
FUERA={'aria':'nebulo','lanitas':'pompon','tilo':'boti'}
def borra(p):
  p=pathlib.Path(p)
  for q in (p,pathlib.Path(str(p)+'.br')):
    if q.exists(): q.unlink()
# --- datos.*.js
d=next(R.glob('datos.*.js')); s=d.read_text()
for sp,nv in FUERA.items():
  s=re.sub(r'"%s":\["[^\]]*\],?'%sp,'',s)                      # MDAT.esp
  s=re.sub(r'"%s":"\d+-\d+",?'%sp,'',s)                         # cumpleaños
  s=re.sub(r'(:)"%s"'%sp,r'\1"%s"'%nv,s)                        # n22m viejos que apuntaban aquí
  def cr(m):
    L=json.loads(m.group(1)); L=[nv if x==sp else x for x in L]; out=[]
    [out.append(x) for x in L if x not in out]; return '"cr":'+json.dumps(out,separators=(',',':'))
  s=re.sub(r'"cr":(\[[^\]]*\])',cr,s)
s=s.replace(',}','}')
m=re.search(r'MDAT\.n22m=m;.*?\}\)\((\{.*?\})\)',s)
mp=json.loads(m.group(1))
for sp,nv in FUERA.items(): mp[sp]=nv
s=s[:m.start(1)]+json.dumps(mp,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]
s=re.sub(r'"ver":"[0-9.]+"','"ver":"24.4"',s,count=1)
for sp in FUERA: assert '"%s":['%sp not in s,sp
d.write_text(s); print('datos ok')
# --- motor (4 copias): N22, N22MAP, N24P
for f in ['motor/arte-w.js','motor/arte.html','motor/juegos.html','motor/motor.html']:
  p=R/f; t=p.read_text()
  for sp,nv in FUERA.items():
    t=re.sub(r'"%s":\{"i":\[[^\]]*\](?:,"[a-z]":\[[^\]]*\])*\},?'%sp,'',t)
    t=re.sub(r'"%s\|[a-z]+":\[[^\]]*\],?'%sp,'',t)
    t=re.sub(r'(N22MAP=\{[^}]*?:)"%s"'%sp,lambda m:m.group(1)+'"%s"'%nv,t)
    while re.search(r'(N22MAP=\{[^}]*?:)"%s"'%sp,t): t=re.sub(r'(N22MAP=\{[^}]*?:)"%s"'%sp,lambda m:m.group(1)+'"%s"'%nv,t)
    if not re.search(r'N22MAP=\{[^}]*"%s":'%sp,t): t=t.replace('N22MAP={','N22MAP={"%s":"%s",'%(sp,nv),1)
  t=t.replace(',}','}').replace(',},','},')
  p.write_text(t)
print('motor ok')
# --- juegos 3D: nombres de especies
for f in R.glob('juegos3d/*.js'):
  t=f.read_text(); t2=t
  for sp in FUERA: t2=re.sub(r'(?<=[{,])%s:"[^"]*",?'%sp,'',t2)
  if t2!=t: f.write_text(t2.replace(',}','}')); print('juegos3d',f.name)
# --- páginas
for f in R.glob('*.html'):
  t=f.read_text(); t0=t
  for sp,nv in FUERA.items():
    t=re.sub(r'<a class="tarjeta cuna" href="adoptar\.html\?especie=%s#adoptar-form" data-esp="%s">.*?</a>'%(sp,sp),'',t)
    t=re.sub(r'<tr id="%s">.*?</tr>'%sp,'',t,flags=re.S)
    for pre in ('img/criaturas/m-','img/criaturas/b-','img/especies/','img/colorear/'):
      t=re.sub(re.escape(pre+sp)+r'(\.webp|\.svg|-ojos\.webp)',lambda m:pre+nv+m.group(1),t)
    t=re.sub(r'<option value="%s">[^<]*</option>'%sp,'',t)
    t=t.replace('aria-label="%s"'%sp.capitalize(),'aria-label="%s"'%{'nebulo':'Nébulo','pompon':'Pompón','boti':'Boti'}[nv])
  t=t.replace('Las 46 especies','Las 43 especies')
  t=t.replace('<p class="centro"><span class="andar"></span></p>','').replace('<span class="andar"></span>','')
  if f.name=='curiosidades.html':
    t=t.replace('juguetes, libros, instrumentos, remedios, pociones, tintes y más','cofres del tesoro y postales de recuerdo de cada tierra que visitas')
  if t!=t0: f.write_text(t)
for f in [next(R.glob('marco.*.js'))]:
  t=f.read_text(); t=re.sub(r'<div class=\\"botones88\\">.*?</div>','',t); f.write_text(t)
css=next(R.glob('portal.*.css')); t=css.read_text()
t=t.replace('.andar{display:inline-block;width:96px;height:96px;background:url(img/web/andar.webp) 0 0/600% 100%;animation:andar .7s steps(6) infinite}','.andar{display:none}')
t=t.replace('background:url(img/web/andar.webp) 0 0/600% 100%;animation:andar .7s steps(6) infinite;object-position:-999px','background:radial-gradient(closest-side,#ffffffb0,#fff0);object-position:-999px')
assert 'andar.webp' not in t
css.write_text(t)
# --- archivos que se van
fuera=[]
for sp in FUERA:
  fuera+=glob.glob(str(R/'img/especies'/(sp+'.*')))+glob.glob(str(R/'img/especies'/(sp+'-*')))+glob.glob(str(R/'img/especies/pintados'/(sp+'-*')))
  fuera+=glob.glob(str(R/'img/criaturas'/('?-'+sp+'.*')))+glob.glob(str(R/'img/colorear'/(sp+'.*')))
for n in ['andar','cargando','estrella','fondo','logo','moneda','nuevo','b-local','b-navegador','b-mitopia','b-kawaii','b-mexico','b-sin-anuncios']+[os.path.basename(x)[:-5] for x in glob.glob(str(R/'img/web/i-*.webp'))]:
  fuera.append(str(R/'img/web'/(n+'.webp')))
textos=''.join(p.read_text(errors='ignore') for p in list(R.glob('*.html'))+list(R.glob('*.js'))+list(R.glob('*.css')) if p.name!='sw.js')
for p in R.glob('obj-*.js'):
  if p.name not in textos: fuera.append(str(p))
for p in R.glob('img/objetos/r-*.webp'):
  if p.name not in textos and 'img/objetos/r-' not in textos: fuera.append(str(p))
fuera=[x for x in fuera if not x.endswith('.br')]
for x in fuera: borra(x)
print('borrados',len(fuera))
# --- trabajador sin conexión: quita lo que ya no existe y agrega las páginas nuevas
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
MAN={k:v for k,v in MAN.items() if (R/k).exists()}
for p in R.glob('boutique-*.html'): MAN.setdefault(p.name,'0')
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok',len(MAN))
# --- CSS de las piezas de autor
css=next(R.glob('portal.*.css')); t=css.read_text()
i=t.find('/* v24.4 · piezas de autor')
if i>=0: j=t.find('/* fin v24.4 */',i); t=t[:i]+t[j+len('/* fin v24.4 */\n'):]
t=t.rstrip('\n')+'\n'+(AQUI/'v244.css').read_text().strip()+'\n/* fin v24.4 */\n'; css.write_text(t)
# --- botones de los puestos
for p in [R/'isla.html']+list(R.glob('ciudad-*.html')):
  t=p.read_text(); t2=t.replace('<small>objetos de esta tierra · cambian cada día</small>','<small>objetos y piezas de autor de esta tierra</small>')
  if t2!=t: p.write_text(t2)
print('v244 ok')
