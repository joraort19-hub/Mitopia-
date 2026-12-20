"""v25.2 · atuendos «ya puestos», fase 2 tanda 1 (cabeza y cara): mete el bloque N26 en los 4 motores, justo después de N25,
y copia las capas «delante»/«detrás» a img/objetos/puestos/. Se puede volver a correr."""
import json,re,shutil,os
import sys
R=sys.argv[1] if len(sys.argv)>1 else '/root/w/web/mitopia-web/'
N26=json.load(open('/root/w/atu2/N26.json'))
js=open('/root/w/mejoras/v252_motor.js').read().replace('__N26__',json.dumps(N26,ensure_ascii=False,separators=(',',':')))
for f in ['arte-w.js','arte.html','juegos.html','motor.html']:
    s=open(R+'motor/'+f).read()
    if '/*N26<*/' in s: s=re.sub(r'/\*N26<\*/.*?/\*N26>\*/\n',lambda m:js,s,flags=re.S)
    else:
        a='/*N25>*/\n'; assert s.count(a)==1,(f,s.count(a)); s=s.replace(a,a+js)
    open(R+'motor/'+f,'w').write(s); print('ok',f)
os.makedirs(R+'img/objetos/puestos',exist_ok=True)
src='/root/w/atu2/puestos/'
for n in os.listdir(src): shutil.copy(src+n,R+'img/objetos/puestos/'+n)
print('capas',len(os.listdir(src)))
