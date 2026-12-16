"""v24.7 · gráficos de interfaz de JROV: copia imágenes (img/ic, img/ui, iconos de la app, compartir.jpg), CSS y manifiesto."""
import pathlib,shutil,json
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent; S=pathlib.Path('/root/w/ui247/site')
for d in ['img/ic','img/ui']:
    (R/d).mkdir(parents=True,exist_ok=True)
    for f in (S/d).glob('*.webp'): shutil.copy2(f,R/d/f.name)
for f in ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','icon-noche.png','favicon-48.png','compartir.jpg']:
    shutil.copy2(S/f,R/f)
m=json.loads((R/'manifest.json').read_text())
m['icons']=[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]
(R/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=1))
css=next(R.glob('portal.*.css')); t=css.read_text()
if '/* v24.7 ·' in t: t=t[:t.index('/* v24.7 ·')].rstrip('\n')+'\n'
t=t.rstrip('\n')+'\n'+(AQUI/'v247.css').read_text().strip()+'\n/* fin v24.7 */\n'; css.write_text(t)
print('v24.7 imágenes y css')

# ventana de temas: al abrir y al cerrar, el foco vuelve sin mover la página (en celular te mandaba hasta arriba)
pj=R/'portal.js'; s=pj.read_text()
CAMBIOS=[('function selector(){var v=pref(),','function selector(){var quien247=z.activeElement,v=pref(),'),
 ('var cierra=function(){d.remove();var e=p(".elige-piel",L);e&&e.focus()};','var cierra=function(){d.remove();var e=quien247&&quien247.isConnected&&quien247!==z.body?quien247:p(".elige-piel",L);e&&e.focus({preventScroll:!0})};'),
 ('var f=p("[aria-pressed=true]",d)||p("button",d);f&&f.focus()}','var f=p("[aria-pressed=true]",d)||p("button",d);f&&f.focus({preventScroll:!0})}')]
for a,b in CAMBIOS:
  if b in s: continue
  assert s.count(a)==1,a; s=s.replace(a,b)
pj.write_text(s); print('v247: ventana de temas sin saltos')

# Ambrosía, Néctar y las comidas especiales no salen de la cocina ni de premios al azar (pesca, frutos, piñata, cofres, cosechas, encargos):
# JROV decidió que Ambrosía y Néctar solo se compran en el Bazar de Kiko. Antes, Manzana + Manzana daba Ambrosía.
s=pj.read_text(); E='{ambrosia:1,nectar:1,pz_omelette_oro:1,pz_gelatina_oro:1,pz_sopa_luna:1,pz_pan_oro:1}'
CAMBIOS=[('return o!==a&&o!==e&&!(h.platoDe&&h.platoDe[o])&&h.com[o][5]>n','return o!==a&&o!==e&&!(h.platoDe&&h.platoDe[o])&&!'+E+'[o]&&h.com[o][5]>n'),
 ('return o!==a&&o!==e&&!(h.platoDe&&h.platoDe[o])})','return o!==a&&o!==e&&!(h.platoDe&&h.platoDe[o])&&!'+E+'[o]})'),
 ('function ye(a){var e=Object.keys(h.com).filter(function(t){return!(h.platoDe&&h.platoDe[t])});','function ye(a){var e=Object.keys(h.com).filter(function(t){return!(h.platoDe&&h.platoDe[t])&&!'+E+'[t]});')]
for a,b in CAMBIOS:
  if b in s: continue
  assert s.count(a)==1,a; s=s.replace(a,b)
pj.write_text(s); print('v247: especiales fuera de cocina y premios al azar')
