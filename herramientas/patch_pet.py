"""Mitopía v20.8 · motor de criaturas: giro de cuerpo completo (141), ajuste por especie (139)
y orejas/cuernos por fuera del sombrero (140). Aplica los mismos cambios a las cuatro copias del motor."""
import sys, re, pathlib

ROOT = pathlib.Path(sys.argv[1])
FILES = ['motor/arte-w.js', 'motor/arte.html', 'motor/motor.html', 'motor/juegos.html']

HELPERS = r'''/* v20.8 · vistas con giro de cuerpo completo, ajuste por especie y orejas por fuera del sombrero */
let VW21s=0,VW21E="",VW21H="";
const VW21k=(a,b,d=0)=>VISTA20==="tres"?a:VISTA20==="perfil"?b:d,
VW21g=(s,tf,dim)=>!s?"":tf||dim?`<g${tf?` transform="${tf}"`:""}${dim?' style="filter:brightness(.84) saturate(.92)"':""}>${s}</g>`:s,
VW21pair=(s,f,n,nearOrig)=>VISTA20?VW21g(s,`translate(${VW21k(f[0],f[1])} 0)`,1)+VW21g(nearOrig&&VISTA20==="perfil"?s:mir(s),`translate(${VW21k(n[0],n[1])} 0)`):both(s),
VW21SIDE={dog:1,elephant:1,sheep:1,side:1,gills:1,giraffe:1},
VW21e=(s,t)=>!VISTA20?both(s):VW21SIDE[t&&t.ears]?(VISTA20==="perfil"?VW21g(s,"translate(12 0)"):VW21pair(s,[6,0],[-4,0])):VW21pair(s,[9,38],[-6,-56]),
VW21w=s=>VW21pair(s,[10,6],[-14,22],1),
VW21p=s=>VW21pair(s,[5,12],[-3,-10]),
VW21n=s=>VISTA20==="perfil"?mir(s):both(s),
VW21t=s=>VISTA20&&s?`<g transform="matrix(-1 0 0 1 ${VW21k(204,212)} 0)">${s}</g>`:s,
VW21B=()=>VISTA20?`translate(${VW21k(2,4)} 0) translate(100 0) scale(${VW21k(.95,.86)} 1) translate(-100 0) `:"",
VW21a=q=>{if(!VISTA20)return"";switch(q){case"cara":return`translate(${VW21k(9,21)} 0) translate(100 0) scale(${VW21k(.93,.8)} 1) translate(-100 0) `;case"cabeza":return`translate(${VW21k(2,5)} 0) `;case"cuello":return`translate(${VW21k(2,4)} 0) translate(100 0) scale(${VW21k(.96,.88)} 1) translate(-100 0) `;case"espalda":return`translate(${VW21k(-4,-14)} 0) translate(100 0) scale(${VW21k(.9,.76)} 1) translate(-100 0) `;case"mano":return`translate(${VW21k(8,22)} 0) `;case"pies":return`translate(${VW21k(2,5)} 0) translate(100 0) scale(${VW21k(.9,.62)} 1) translate(-100 0) `}return""};
/* ajuste por especie: cada ranura se coloca sobre la anatomía real de la especie (ojos, coronilla, cuello, manos, patas) */
function FIT21(t,e,q){if(!t)return"";const bd=+(e&&e.build)||1;let dx=0,dy=0,sx=1,sy=1,cx=100,cy=100;switch(q){
case"cabeza":cx=100,cy=40;t.maneL?(dy=-6,sx=sy=1.1):t.wool?(dy=-5,sx=sy=1.08):t.fluffy?(dy=-4,sx=sy=1.06):t.mane&&(dy=-2,sx=sy=1.03);t.face==="frog"?(dy=-15,sx=sy=.9):t.face==="croc"&&(dy=-5);t.face==="sloth"&&(dy+=2);t.ears==="koala"&&(sx*=1.04);break;
case"cara":{const ee=t.face==="croc"?60:t.face==="frog"?50:94,te=t.face==="croc"?24:t.face==="frog"?26:t.face==="sheep"?18:22;cx=100,cy=94,dy=ee-94,sx=+(te/22).toFixed(3);t.face==="frog"&&(sy=1.05);break}
case"cuello":cx=100,cy=130;sx=1+(bd-1)*.6;t.maneL?(sx*=1.12,sy=1.1):t.wool?(sx*=1.1,sy=1.06):t.fluffy&&(sx*=1.06);t.shell&&(dy=2);t.face==="penguin"&&(dy=1);break;
case"espalda":cx=100,cy=150;t.shell?(dy=6,sx=sy=1.12):(((ICONO[t.id]||{}).wings||1)>1.2&&(sx=sy=1.05));sx*=1+(bd-1)*.6;break;
case"mano":cx=64,cy=165;t.limbsLong?(dx=-24,dy=-10):t.face==="penguin"?(dx=-10,dy=7):t.wings==="nub"&&(dx=-8,dy=1);dx+=(64-100)*(bd-1)*1.18;break;
case"pies":cx=100,cy=184;sx=bd;t.legs==="bird"?(dy=5,sx*=.85,sy=.9):t.legs==="tentacles"&&(dy=7,sx*=.9);break;
case"aura":cx=100,cy=112;(t.maneL||((ICONO[t.id]||{}).wings||1)>1.2)&&(sx=sy=1.06);break;
default:return""}
return dx||dy||sx!==1||sy!==1?`translate(${+dx.toFixed(2)} ${+dy.toFixed(2)}) translate(${cx} ${cy}) scale(${+sx.toFixed(3)} ${+sy.toFixed(3)}) translate(${-cx} ${-cy}) `:""}
/* orejas y cuernos por fuera del sombrero: se vuelven a dibujar encima del sombrero, recortados fuera de la cabeza */
const VW21TOP={round:1,cat:1,fox:1,bunny:1,pig:1,horse:1,small:1,raccoon:1,tuft:1,bat:1,koala:1};
function VW21o(t,g,o,y){if(!g||!g.cabeza||!ACC_BY[g.cabeza])return"";const a=ACC_BY[g.cabeza],nm=(g.cabeza+" "+(a.name||"")).toLowerCase();if(/astronaut|escafandra|burbuja|capucha|hood|halo|conejo/.test(nm))return"";let r="";if(VW21TOP[t.ears]&&VW21E){const c=`<clipPath id="${o}eo"><path clip-rule="evenodd" d="M-200 -200 H400 V400 H-200Z ${ep(100,82,57,51)}"/></clipPath><clipPath id="${o}et"><rect x="-200" y="-200" width="600" height="${t.ears==="round"||t.ears==="koala"?268:262}"/></clipPath>`;r+=VW21E.replace(`<g transform="${PROP_H}">`,`<g transform="${PROP_H}">${c}<g clip-path="url(#${o}et)"><g clip-path="url(#${o}eo)">`).replace(/<\/g><\/g>$/,"</g></g></g></g>")}if(VW21H&&(t.horns||t.crest==="flame"||t.crest==="quetzal"))r+=`<g transform="${y}"><g transform="${PROP_H}">${VW21H}</g></g>`;return r?`<g class="sobre-sombrero">${r}</g>`:""}
'''

def rep(seg, old, new, count=1):
    n = seg.count(old)
    if n != count:
        raise SystemExit(f'patrón {old[:60]!r}: {n} apariciones, se esperaban {count}')
    return seg.replace(old, new)

def patch_seg(p):
    # accesorios: vista + ajuste por especie antes de la colocación de la ranura
    p = rep(p, '`<g transform="${ACC_T[q]}${typeof accAdjT=="function"?accAdjT(e,q):""}">',
               '`<g${VISTA20==="perfil"&&q==="cara"?` clip-path="url(#${o}vc)"`:""}><g transform="${VW21a(q)}${FIT21(t,e,q)}${ACC_T[q]}${typeof accAdjT=="function"?accAdjT(e,q):""}">')
    p = rep(p, '${ACC_BY[g[q]].d(e,o)}</g></g>` : ""'.replace(' ', ''), '${ACC_BY[g[q]].d(e,o)}</g></g></g>`:""')
    # alas, cola y crin hacia la espalda
    for w in ('feather:B(', 'bat:B(', 'fire:B('):
        p = rep(p, w, w[:-2] + 'VW21w(')
    p = rep(p, 't.tail&&F[t.tail]&&(z+=icoG(t,"tail",128,166,`<g transform="rotate(${d?9:a.frame===0?-4:0} 130 168)">${F[t.tail]}</g>`))',
               't.tail&&F[t.tail]&&(z+=VW21t(icoG(t,"tail",128,166,`<g transform="rotate(${d?9:a.frame===0?-4:0} 130 168)">${F[t.tail]}</g>`)))')
    p = rep(p, 't.id==="patito"&&(z+=k("M126 172 Q152 168 154 142 Q142 154 124 152Z",s)+k("M134 160 Q146 156 148 146",n,\'fill="none"\'))',
               't.id==="patito"&&(z+=VW21t(k("M126 172 Q152 168 154 142 Q142 154 124 152Z",s)+k("M134 160 Q146 156 148 146",n,\'fill="none"\')))')
    p = rep(p, '${k("M132 44 Q170 62 160 120 Q150 104 140 110Z",n)}', '${VW21t(k("M132 44 Q170 62 160 120 Q150 104 140 110Z",n))}')
    # orejas: se separan cerca y lejos, y se guardan para dibujarlas sobre el sombrero
    p = rep(p, 'z+=`<g transform="${y}"><g transform="${PROP_H}">${icoG(t,"ears",100,84,B(((q=s)=>',
               'VW21s=z.length,z+=`<g transform="${y}"><g transform="${PROP_H}">${icoG(t,"ears",100,84,VW21e(((q=s)=>')
    p = rep(p, '[t.ears||"none"]||"")()))}', '[t.ears||"none"]||"")(),t))}')
    p = rep(p, ':""}</g></g>`;const K=e.pattern', ':""}</g></g>`,VW21E=z.slice(VW21s);const K=e.pattern')
    # patas, piernas de ave, panza, motivo y brazos
    p = rep(p, 'J+=B(k(ep(84,182,14,9),N)+', 'J+=VW21p(k(ep(84,182,14,9),N)+')
    p = rep(p, '[84,116].map(', '(VISTA20==="perfil"?[95,106]:VISTA20?[89,114]:[84,116]).map(')
    p = rep(p, 'x(ep(100,158,21,18),i,', 'x(ep(100+VW21k(5,11),158,21*VW21k(.9,.68,1),18),i,')
    p = rep(p, 'x(ep(100,156,24,24),i)', 'x(ep(100+VW21k(4,10),156,24*VW21k(.92,.72,1),24),i)')
    p = rep(p, 'J+=motivo20(t,n)', 'J+=VW21g(motivo20(t,n),VISTA20?`translate(${VW21k(5,11)} 0)`:"")')
    p = rep(p, 'J+=me+mir(be),z+=', '(VISTA20?J=VW21g(me,`translate(${VW21k(9,26)} 0)`,1)+J+VW21g(mir(be),`translate(${VW21k(-3,-24)} 0)`):J+=me+mir(be)),z+=')
    p = rep(p, '<g transform="translate(100 182) scale(${e.build||1} 1) translate(-100 -182)">${J}</g>',
               '<g transform="${VW21B()}translate(100 182) scale(${e.build||1} 1) translate(-100 -182)">${J}</g>')
    # cara: lo del lado lejano desaparece de perfil
    pe = p.index('const pe=z.length'); vz = p.index(',VISTA20){')
    face = re.sub(r'(?<![\w$.])B\(', 'VW21n(', p[pe:vz])
    p = p[:pe] + face + p[vz:]
    # recorte de lentes de perfil
    p = rep(p, 'z=z.slice(0,pe)+`<clipPath id="${o}vf">', 'S+=`<clipPath id="${o}vc"><rect x="112" y="-200" width="400" height="600"/></clipPath>`,z=z.slice(0,pe)+`<clipPath id="${o}vf">')
    # cuernos: lejos y cerca, se recorren con la cabeza y se guardan para ir sobre el sombrero
    p = rep(p, 't.horns==="dragon"&&(z+=B(', 't.horns==="dragon"&&(z+=VW21pair2(')
    p = rep(p, 't.horns==="yeti"&&(z+=B(', 't.horns==="yeti"&&(z+=VW21pair2(')
    p = rep(p, 'z=z.slice(0,he)+icoG(t,"horns",100,40,z.slice(he))',
               'z=z.slice(0,he)+(VW21H=VW21g(icoG(t,"horns",100,40,z.slice(he)),VISTA20?`translate(${VW21k(4,9)} 0)`:""))')
    # reinicio por dibujo y capa sobre el sombrero
    p = rep(p, 'VIVO20=!!a.vivo,', 'VIVO20=!!a.vivo,VW21E="",VW21H="",')
    p = rep(p, '+`</g></g><g transform="${PROP_B}">`+v("mano")+"</g>"', '+`</g></g>`+VW21o(t,g,o,y)+`<g transform="${PROP_B}">`+v("mano")+"</g>"')
    return p

HELPERS = HELPERS.replace('VW21p=s=>', 'VW21pair2=s=>VW21pair(s,[8,22],[-3,-14]),\nVW21p=s=>')

for f in FILES:
    fp = ROOT / f
    s = fp.read_text()
    if 'VW21pair' in s:
        print(f, 'ya parcheado'); continue
    i = s.index('function petSVG('); j = s.index('function eyesK(', i)
    s = s[:i] + HELPERS + patch_seg(s[i:j]) + s[j:]
    fp.write_text(s)
    print(f, 'ok')

# capa de siluetas por especie (cola del gato, patas de la rana, mechones del búho y del koala, melena del tigre)
SILH = r'''const VW21MIR='<g transform="translate(200 0) scale(-1 1)">',VW21split=c=>{const i=c.indexOf(VW21MIR);return i<0?[c,""]:[c.slice(0,i),c.slice(i+VW21MIR.length,-4)]},
VW21sc=(s,c)=>{if(!VISTA20)return icoG(s,"tail",128,166,c);if(s.id==="rana")return icoG(s,"tail",128,166,VW21p(VW21split(c)[0]));return VW21t(icoG(s,"tail",128,166,c))},
VW21sh=(s,c)=>{if(!VISTA20)return c;const a=VW21split(c)[0],F=`translate(${VW21k(9,21)} 0) translate(100 0) scale(${VW21k(.93,.8)} 1) translate(-100 0)`;if(s.id==="rana")return VW21g(VISTA20==="perfil"?mir(a):both(a),F);if(s.id==="tigre")return VISTA20==="perfil"?VW21g(a,"translate(6 0)"):VW21pair(a,[4,0],[-3,0]);return VW21pair(a,[9,38],[-6,-56])};'''
for f in FILES:
    fp = ROOT / f
    s = fp.read_text()
    if 'VW21sc=' in s:
        print(f, 'siluetas ya'); continue
    old = '{const e=petSVG;petSVG=function(a,t={}){const o=e(a,t),s=SP[a&&a.species],i=s&&SIL[s.id];'
    assert s.count(old) == 1
    s = s.replace(old, SILH + old)
    s = rep(s, '${icoG(s,"tail",128,166,n.cue)}', '${VW21sc(s,n.cue)}')
    s = rep(s, '<g transform="${PROP_H}">${n.cab}</g>', '<g transform="${PROP_H}">${VW21sh(s,n.cab)}</g>')
    fp.write_text(s)
    print(f, 'siluetas ok')
