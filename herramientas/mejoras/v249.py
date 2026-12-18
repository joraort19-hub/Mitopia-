"""v24.9 · atuendos bien puestos: mete el motor de colocación (N25) en los 4 motores y copia las botas sueltas.
Se puede volver a correr: reemplaza el bloque entre las marcas N25."""
import json,re,shutil,os,sys
R='/root/w/web/mitopia-web/'
D=json.load(open('/root/w/mejoras/v249_datos.json'))
js=open('/root/w/mejoras/v249_motor.js').read()
cj=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
for k in ('N25','N25I','N25NO','N25P'): js=js.replace('__%s__'%k,cj(D[k]))
PAR=[("function N22svg(e,a){var d=N22[e.species],", None),   # el bloque va antes de N22svg
 ('var acc=function(q,T,prop){if(!g[q]||!ACC_BY[g[q]])return"";',
  'var c5={bb:[]};var acc=function(q,T,prop){if(!g[q]||!ACC_BY[g[q]])return"";var n5=N25pon(e,d,q,g[q],o,c5,kh,kb);if(n5!=null)return n5;'),
 ("return'<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-30 -40 260 250\"><defs>'+defs+'</defs><ellipse",
  "c5.cu=cuerpo;return N25fin('<defs>'+defs+'</defs><ellipse"),
 ('+zz+"</g></svg>"}', '+zz+"</g></svg>",c5)}'),
 ('+cuerpo+acc("ropa",TB,PROP_B)', '+cuerpo+(c5.fr||"")+acc("ropa",TB,PROP_B)'),
 ('d.i=r.slice(0,4);N22IMG[sp]=N24IMG[k];try{var sv=s0(', 'd.i=r.slice(0,4);N22IMG[sp]=N24IMG[k];N25K=k;N25VB=r[4]||"";try{var sv=s0('),
 ('}finally{d.i=I0;N22IMG[sp]=M0}', '}finally{d.i=I0;N22IMG[sp]=M0;N25K="";N25VB=""}')]
for f in ['arte-w.js','arte.html','juegos.html','motor.html']:
    s=open(R+'motor/'+f).read()
    if '/*N25<*/' in s: s=re.sub(r'/\*N25<\*/.*?/\*N25>\*/\n',lambda m:js,s,flags=re.S)
    else:
        a=PAR[0][0]; assert s.count(a)==1,(f,'N22svg'); s=s.replace(a,js+a)
    for a,b in PAR[1:]:
        if b in s: continue
        assert s.count(a)==1,(f,a[:40],s.count(a)); s=s.replace(a,b)
    open(R+'motor/'+f,'w').write(s); print('ok',f,len(js))
src='/root/w/mejoras/v249_arte/'
for n in os.listdir(src): shutil.copy(src+n,R+'img/objetos/arte/'+n)
