import pathlib
ROOT=pathlib.Path('/root/w/web/mitopia-web')
OLD='return o.replace(/(<g transform="translate\\(100 194\\) scale\\([^)]*\\) translate\\(-100 -194\\)">)/,"$1"+d)}}'
NEW='let R=o.replace(/(<g transform="translate\\(100 194\\) scale\\([^)]*\\) translate\\(-100 -194\\)">)/,"$1"+d);if(n.cab&&s.id==="reno"&&a.acc&&a.acc.cabeza&&/<\\/g><\\/svg>\\s*$/.test(R)){const u="rn21"+ ++UID;R=R.replace(/<\\/g><\\/svg>\\s*$/,`<g class="sobre-sombrero" transform="${l}"><g transform="${PROP_H}"><clipPath id="${u}"><path clip-rule="evenodd" d="M-200 -200 H400 V400 H-200Z ${ep(100,82,57,51)}"/></clipPath><g clip-path="url(#${u})">${VW21sh(s,n.cab)}</g></g></g></g></svg>`)}return R}}'
for f in ['motor/arte-w.js','motor/arte.html','motor/motor.html','motor/juegos.html']:
    p=ROOT/f; s=p.read_text(); assert s.count(OLD)==1,(f,s.count(OLD)); p.write_text(s.replace(OLD,NEW)); print(f)
