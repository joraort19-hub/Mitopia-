import pathlib
ROOT=pathlib.Path('/root/w/web/mitopia-web')
OLD='if(s.id==="tigre")return VISTA20==="perfil"?VW21g(a,"translate(6 0)"):VW21pair(a,[4,0],[-3,0]);return VW21pair(a,[9,38],[-6,-56])};'
NEW='if(s.id==="tigre")return VISTA20==="perfil"?VW21g(a,"translate(6 0)"):VW21pair(a,[4,0],[-3,0]);if(!VW21split(c)[1])return VW21g(c,`translate(${VW21k(3,4)} 0) translate(100 0) scale(${VW21k(.94,.55)} 1) translate(-100 0)`);return VW21e(a,s)};'
for f in ['motor/arte-w.js','motor/arte.html','motor/motor.html','motor/juegos.html']:
    p=ROOT/f; s=p.read_text(); assert s.count(OLD)==1; p.write_text(s.replace(OLD,NEW)); print(f)
