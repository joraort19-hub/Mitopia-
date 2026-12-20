"""v25.3 · arreglos de atuendos «ya puestos» sobre el bloque N26 (v25.2):
 1) Croac y Zen (ojos arriba de la cabeza): el sombrero baja y se sienta en la cabeza; sus ojos (capa <sp>-asoma.webp,
    globo del ojo + párpado de arriba de la ilustración original) se dibujan encima del ala: la rana se asoma por debajo.
 2) Gafas y máscara: la parte que se usa (F.w, en unidades del maniquí) nunca es más ancha que la cabeza de la especie,
    se recorre lo justo para no salirse por un lado, y en especies de frente se voltea hacia donde están los ojos.
Se puede volver a correr (parte del bloque N26 que deja v252.py)."""
import sys,re,json,shutil,os
R=sys.argv[1] if len(sys.argv)>1 else '/root/w/web/mitopia-web/'
W={"o24_gafas_del_visionario_astral":[151,872],"o24_gafas_de_aviador":[264,759],"o24_mascara_festiva":[260,810]}
CAMBIOS=[
 # datos: ancho útil de cada pieza de cara
 ('var N26S={ruge:1.35};',
  'var N26S={ruge:1.35};\n/*v253*/var N26W=%s,N26AS={croac:1,zen:1},N26ASI={},N26ASP={};\nfunction N26cargaA(sp){if(!N26AS[sp]||N26ASI[sp]!==undefined)return Promise.resolve();return N26ASP[sp]||(N26ASP[sp]=fetch("../img/especies/"+sp+"-asoma.webp").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){N26ASI[sp]="data:image/webp;base64,"+N22b64(b)}).catch(function(){N26ASI[sp]=""}))}'%json.dumps(W,separators=(',',':'))),
 # precarga de la capa de ojos junto con el sombrero
 ('["cabeza","cara"].forEach(function(q){if(g[q]&&N26[g[q]])l.push(N26carga(g[q]))});',
  '["cabeza","cara"].forEach(function(q){if(g[q]&&N26[g[q]])l.push(N26carga(g[q]))});if(g.cabeza&&N26[g.cabeza]&&N26[g.cabeza].k==="c"&&p.species)l.push(N26cargaA(N22MAP[p.species]||p.species));'),
 # Croac/Zen: el sombrero puede bajar hasta un poco abajo del centro del ojo, porque los ojos van encima
 ('Oc.forEach(function(z){var li=z[1]-z[3]*.8;',
  'var AS=r0<.5&&N26AS[e.species]&&N26ASI[e.species];if(r0<.5&&N26AS[e.species]&&N26ASI[e.species]===undefined)N26cargaA(e.species);\n  Oc.forEach(function(z){var li=AS?z[1]+z[3]*.3:z[1]-z[3]*.8;'),
 ('A=[A[0],A[1]-L]}}',
  'A=[A[0],A[1]-L]}\n  if(AS)c.as={h:N26ASI[e.species],i:d.i.slice(),o:o,oj:typeof N22OJ!="undefined"&&N22OJ[e.species]||""}}'),
 # gafas y máscara: tope de ancho = ancho de la cabeza; especies de frente miran hacia donde están sus ojos
 ('s=Math.max(sh*.78,Math.min(sh*1.12,Math.hypot(dx,dy)/180));r=+(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)}',
  's=Math.max(sh*.78,Math.min(sh*1.12,Math.hypot(dx,dy)/180));r=+(Math.atan2(dy,dx)*180/Math.PI).toFixed(1);\n   var Wp=N26W[id];if(Wp){if(D.f===0)fl=A[0]>D.c[0]+1;var hw=D.c[2]*1.04,ww=(Wp[1]-Wp[0])*s*(F.e||1);if(ww>hw)s*=hw/ww;\n    var se=s*(F.e||1),xl=fl?A[0]-(Wp[1]-462)*se:A[0]+(Wp[0]-462)*se,xr=fl?A[0]-(Wp[0]-462)*se:A[0]+(Wp[1]-462)*se,hl=D.c[0]-hw/2,hr=D.c[0]+hw/2,mv=(xl<hl?hl-xl:0)+(xr>hr?hr-xr:0),lim=Math.hypot(dx,dy)*.25;\n    A=[A[0]+Math.max(-lim,Math.min(lim,mv)),A[1]]}}'),
 ('else{var En=O.length>1?(fl?O[0]:O[O.length-1]):O[0];A=[En[0],En[1]];M=[552,420];s=sh}',
  'else{var En=O.length>1?(fl?O[0]:O[O.length-1]):O[0];A=[En[0],En[1]];M=[552,420];s=sh;if(N26W[id]){var hw1=D.c[2]*1.04,ww1=(N26W[id][1]-N26W[id][0])*s*(F.e||1);if(ww1>hw1)s*=hw1/ww1}}'),
 # los ojos de Croac/Zen se dibujan al final, encima del sombrero (con el mismo recoloreo del pincel y sus ojos originales encima)
 ('var N26fin0=N25fin;N25fin=function(s,c){if(c&&c.bk&&c.cu){var i=s.indexOf(c.cu);if(i>=0)s=s.slice(0,i)+c.bk+s.slice(i)}',
  'var N26fin0=N25fin;N25fin=function(s,c){if(c&&c.bk&&c.cu){var i=s.indexOf(c.cu);if(i>=0)s=s.slice(0,i)+c.bk+s.slice(i)}\n if(c&&c.as&&c.as.h){var I=c.as.i,f=s.indexOf(\'id="\'+c.as.o+\'r"\')>=0?\' filter="url(#\'+c.as.o+\'r)"\':"",ox=\'" x="\'+I[0]+\'" y="\'+I[1]+\'" width="\'+I[2]+\'" height="\'+I[3]+\'" preserveAspectRatio="none"\',z=\'<g class="n26-asoma"><image href="\'+c.as.h+ox+f+"/>"+(f&&c.as.oj?\'<image href="\'+c.as.oj+ox+"/>":"")+"</g>",k=s.lastIndexOf("</g></svg>");if(k>=0)s=s.slice(0,k)+z+s.slice(k)}'),
]
for fn in ['arte-w.js','arte.html','juegos.html','motor.html']:
    p=R+'motor/'+fn; s=open(p).read()
    if '/*v253*/' in s: print('ya',fn); continue
    a=s.index('/*N26<*/'); b=s.index('/*N26>*/'); blk=s[a:b]
    for x,y in CAMBIOS:
        assert blk.count(x)==1,(fn,x[:50],blk.count(x)); blk=blk.replace(x,y)
    s=s[:a]+blk+s[b:]; open(p,'w').write(s); print('ok',fn)
for sp in ['croac','zen']: shutil.copy('/root/w/v253/%s-asoma.webp'%sp,R+'img/especies/%s-asoma.webp'%sp)
print('capas asoma 2')
