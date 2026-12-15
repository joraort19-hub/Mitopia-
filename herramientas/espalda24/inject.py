import json,sys
P=open('/root/w/pint/n24p.json').read().strip()
import os
A=json.load(open('/root/w/v242/espalda.json'))
B=json.load(open('/root/w/v243/obj243.json')) if os.path.exists('/root/w/v243/obj243.json') else {'art':{},'nombres':{}}
A['art'].update(B['art']); NOMB={x[0]:x[1] for x in A['nuevos']}; NOMB.update(B['nombres'])
code=open('/root/w/v242/n242.js').read().replace('__N24P__',P).replace('__N24A__',json.dumps(A['art'],separators=(',',':'))).replace('__N24AN__',json.dumps(NOMB,ensure_ascii=False,separators=(',',':')))
M='return N22svg(e,a)}})();\n'
for f in ['arte-w.js','arte.html','juegos.html','motor.html']:
  p='/root/w/web/mitopia-web/motor/'+f; s=open(p).read()
  pre=('/* Mitopía v24.2','/* v24.3 · Gordis','N22.gordis=','var N24','function N24','(function(){var t0=N22todo;','(function(){Object.keys(N24A)','var t0=N22todo;N22todo=function(p){var a=t0(p);try{var g','var s0=N22svg;N22svg=function(e,a){var k=N24k')
  s=''.join(l for l in s.splitlines(True) if not l.startswith(pre))
  i=s.find(M,s.find('function N22svg')); assert i>0,f
  i+=len(M); s=s[:i]+code+s[i:]
  open(p,'w').write(s); print(f,'ok')
