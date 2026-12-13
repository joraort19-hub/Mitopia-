import re
W='/root/w/web/mitopia-web/'
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:80],s.count(a)); return s.replace(a,b)
# ---- portal.js (módulo de temas)
s=open(W+'portal.js').read()
a='function pref(){try{return JSON.parse(localStorage.getItem("mitopia_pref")||"{}")||{}}catch(e){return{}}}'
s=rep(s,a,a+'function glo(){try{var o=JSON.parse(localStorage.getItem("mitopia_tema_global")||"null"),g=o&&o.g;if(g&&g.piel&&(!g.hasta||Date.parse(g.hasta)>Date.now()))return g}catch(e){}return null}function forz(){var g=glo();return g&&g.modo==="forzar"?g:null}function efe(){var g=glo(),u=pref().piel;return g&&g.modo==="forzar"?g.piel:u||(g?g.piel:"principal")}function nomDe(v){var r=PIELES.filter(function(q){return q[0]===pielDe(v)})[0];return v==="auto"?"Automático ("+r[1]+")":r[1]}function nota(){var g=glo(),u=pref().piel,f=function(t){return new Date(t).toLocaleString("es-MX",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})};if(!g)return"";if(g.modo==="forzar")return\'<p class="piel-evento">🎉 JROV puso el tema <b>\'+b(nomDe(g.piel))+"</b> para todo Mitopía"+(g.hasta?" hasta el "+f(g.hasta):"")+". Lo que elijas aquí se guarda y vuelve a verse cuando termine el evento.</p>";return u?"":\'<p class="piel-evento">✨ Estás viendo el tema que JROV eligió para Mitopía: <b>\'+b(nomDe(g.piel))+"</b>. Si eliges otro, verás el tuyo.</p>"}')
s=rep(s,'function aplica(){var q=pref(),v=pielDe(q.piel||"principal");HT.setAttribute("data-piel",v);',
        'function aplica(){var q=pref(),v=pielDe(efe());HT.setAttribute("data-piel",v);HT.classList.toggle("piel-evento",!!forz());')
s=rep(s,'function nombre(){var v=pref().piel||"principal",r=PIELES.filter(function(q){return q[0]===pielDe(v)})[0];return v==="auto"?"Automático ("+r[1]+")":r[1]}',
        'function nombre(){return nomDe(efe())+(forz()?" · evento":"")}')
s=rep(s,'window.MITOPIA_PIEL={lista:PIELES,',
        'function cfg(A){A.innerHTML=nota()+\'<p>Tema actual: <b>\'+b(nombre())+\'</b>.</p><p><button type="button" class="btn azul">Cambiar tema del portal</button></p>\';p("button",A).addEventListener("click",selector)}window.MITOPIA_PIEL={refresca:function(){aplica();try{pinta()}catch(e){}var A3=p("#pieles-dyn");A3&&cfg(A3)},lista:PIELES,')
s=rep(s,'ajustes.</p><div class="pieles">','ajustes.</p>\'+nota()+\'<div class="pieles">')
s=rep(s,'var A=p("#pieles-dyn");A&&(A.innerHTML=\'<p>Tema actual: <b>\'+b(nombre())+\'</b>.</p><p><button type="button" class="btn azul">Cambiar tema del portal</button></p>\',p("button",A).addEventListener("click",selector));','var A=p("#pieles-dyn");A&&cfg(A);')
s=rep(s,'var A2=p("#pieles-dyn b");','var A2=p("#pieles-dyn p:not(.piel-evento) b");')
open(W+'portal.js','w').write(s)
# ---- pref.js (antes de pintar)
s=open(W+'pref.js').read()
s=rep(s,"var p=JSON.parse(localStorage.getItem('mitopia_pref')||'{}')||{},v=p.piel||'principal',",
  "var p=JSON.parse(localStorage.getItem('mitopia_pref')||'{}')||{},G=null;try{var o=JSON.parse(localStorage.getItem('mitopia_tema_global')||'null');G=o&&o.g;if(G&&(!G.piel||G.hasta&&Date.parse(G.hasta)<=Date.now()))G=null}catch(e){}var v=G&&G.modo==='forzar'?G.piel:p.piel||(G?G.piel:'principal'),")
open(W+'pref.js','w').write(s)
print('ok')
