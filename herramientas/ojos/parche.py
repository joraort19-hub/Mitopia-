import sys
R='/root/w/web/mitopia-web/motor/'
A1='function N22todo(p){try{var l=[];if(p&&p.species)l.push(N22carga(p.species));return Promise.all(l)}catch(e){return Promise.resolve()}}'
B1=('var N22OJ={},N22PO={};function N22oj(sp){if(sp&&N22MAP[sp])sp=N22MAP[sp];if(!sp||!N22[sp]||N22OJ[sp]!==undefined)return Promise.resolve();return N22PO[sp]||(N22PO[sp]=fetch("../img/especies/"+sp+"-ojos.webp").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){N22OJ[sp]="data:image/webp;base64,"+N22b64(b)}).catch(function(){N22OJ[sp]=""}))}\n'
    'function N22todo(p){try{var l=[];if(p&&p.species){l.push(N22carga(p.species));if(p.paint)l.push(N22oj(p.species))}return Promise.all(l)}catch(e){return Promise.resolve()}}')
A2='  try{if(t.back)pre+='
B2='  /* v22.3 · los ojos conservan su dibujo original encima del recoloreo */p1=post;post="";gOj=t.fin==="invis"?\' opacity=".85"\':t.fin==="glass"?\' opacity=".9"\':t.fin==="ghost"?\' opacity=".8"\':t.fin==="gris"?\' filter="url(#\'+o+\'g)"\':"";\n  try{if(t.back)pre+='
A3='var defs="",pre="",post="",gF="",gO="",'
B3='var defs="",pre="",post="",p1="",gOj="",gF="",gO="",'
A4=' var cuerpo=\'<g\'+gO+\'><g\'+gF+\'>\'+imEl+"</g>"+post+"</g>";'
B4=' var oj=t&&N22OJ[e.species]?\'<image href="\'+N22OJ[e.species]+\'" x="\'+I[0]+\'" y="\'+I[1]+\'" width="\'+I[2]+\'" height="\'+I[3]+\'" preserveAspectRatio="none"\'+gOj+"/>":"";\n var cuerpo=\'<g\'+gO+\'><g\'+gF+\'>\'+imEl+"</g>"+p1+"</g>"+oj+(post?\'<g\'+gO+\'>\'+post+"</g>":"");'
A5='if(!N22IMG[e.species])N22carga(e.species);return N22svg(e,a)'
B5='if(!N22IMG[e.species])N22carga(e.species);if(e.paint&&N22OJ[e.species]===undefined)N22oj(e.species);return N22svg(e,a)'
for f in ['arte-w.js','arte.html','juegos.html','motor.html']:
    s=open(R+f).read()
    if 'N22oj' in s: print('ya',f); continue
    for a,b in [(A1,B1),(A2,B2),(A3,B3),(A4,B4),(A5,B5)]:
        assert s.count(a)==1,(f,a[:40],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s); print('ok',f)
