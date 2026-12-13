#!/usr/bin/env python3
"""Conecta el portal con los juegos 3D (juegos3d/) y el Gran Tablero. Parte siempre de la copia bak/portal.js."""
import pathlib
W = pathlib.Path('/root/w/web/mitopia-web'); B = pathlib.Path('/root/w/mj/bak/portal.js')
s = B.read_text()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
# 1) el iframe del juego apunta al motor 3D
r('s.src=Ka("juego",e),s.title="Minijuego",s.setAttribute("allow","autoplay"),',
  's.src=Jg(e),s.title="Minijuego",s.setAttribute("allow","autoplay; fullscreen"),s.setAttribute("allowfullscreen",""),')
r('if(l.tipo==="falta"){mn(pn("juego",e)),s.src=Ka("juego",e);return}', 'if(e==="tablero"&&Tb(l,s))return;')
# 2) mandar también la imagen de la criatura (con su pincel y accesorios)
r('s.contentWindow.postMessage({tipo:"jugar",juego:e,pet:JSON.parse(JSON.stringify(i)),sonido:c.sound!==!1,musica:c.music!==!1},"*"),s.focus()',
  'Jm(s.contentWindow,i,{tipo:"jugar",juego:e,pet:JSON.parse(JSON.stringify(i)),sonido:c.sound!==!1,musica:c.music!==!1}),s.focus()')
# 3) texto de premios del tablero
r('wt("#premios-hoy",n()<t?', 'wt("#premios-hoy",e==="tablero"?Tt():n()<t?')
# 4) funciones nuevas (dentro del mismo ámbito que Ka)
F = r'''function Jg(e){var x=R.get("j3d");return"juegos3d/juego.html?j="+encodeURIComponent(e)+(x&&/^[a-z0-9=&]+$/.test(x)?"&"+x:"")}
function Jm(w,pet,msg){var listo=!1,manda=function(u){if(listo)return;listo=!0;u&&(msg.img=u);try{w.postMessage(msg,"*")}catch(x){}};setTimeout(function(){manda(null)},2500);try{be(pet,{expr:"happy",pose:"stand"}).then(function(u){manda(typeof u=="string"?u:null)},function(){manda(null)})}catch(x){manda(null)}}
function Tt(){var k=c.clasico.tablero||{};return k.dia===D()?"Ya abriste el Cofre del Gran Árbol hoy. ¡Vuelve mañana por otro premio!":"El Cofre del Gran Árbol te espera: <b>1</b> premio hoy (de 10,000 a 100,000 Mitopuntos)."}
var TbP=[1e4,2e4,5e4,8e4,1e5],TbW={1:[30,30,22,12,6],2:[42,30,16,8,4],3:[48,30,13,6,3],4:[52,30,11,5,2]},TbR=["Normal","Poco común","Raro","Muy raro","Legendario"];
function Tb(l,s){var t=D(),k=c.clasico.tablero=c.clasico.tablero||{};
if(l.tipo==="premioTablero"){var L=de(l.lugar|0,1,4),resp=function(){var hoy=k.dia!==t&&!!(k.pend&&k.pend.dia===t);try{s.contentWindow.postMessage({tipo:"premioTablero",premio:hoy?k.pend.premio:0,hoy:hoy,fuente:k.pend&&k.pend.nube?"nube":"portal"},"*")}catch(x){}},local=function(){if(k.dia!==t&&!(k.pend&&k.pend.dia===t)){var w=TbW[L],tot=0,n,i;for(i=0;i<5;i++)tot+=w[i];n=Math.random()*tot;for(i=0;i<4&&(n-=w[i])>=0;i++);k.pend={dia:t,premio:TbP[i],lugar:L},Le()}resp()};
var N1=window.MitopiaNube,cl=N1&&N1.cliente&&N1.cliente();if(k.dia===t||!cl||!N1.yo||!N1.yo()){local();return!0}
cl.rpc("tablero_premio",{p_lugar:L}).then(function(r){if(r.error||!r.data){local();return}if(r.data.cobrado)k.dia=t,k.pend=null;else k.pend={dia:t,premio:+r.data.premio,lugar:L,nube:1};Le(),resp()},local);return!0}
if(l.tipo!=="fin"||l.juego!=="tablero")return!1;kt();k=c.clasico.tablero=c.clasico.tablero||{};var X=l.tablero||{},y=[],g=Math.max(0,Math.floor(+l.puntos||0));c.stats.games=(c.stats.games|0)+1;var j=c.clasico.records,R2=!j.tablero||g>j.tablero.p;R2&&(j.tablero={p:g,t:Date.now()});
if(k.pend&&k.pend.dia===t&&k.dia!==t){var pr=k.pend.premio,bo=de(Math.floor(+X.bolsa||0),0,3e4),nc=de(X.comidas|0,0,8),no=Array.isArray(X.objetos)?X.objetos.slice(0,6):[];k.pend.nube&&window.MitopiaNube&&window.MitopiaNube.cliente()&&window.MitopiaNube.cliente().rpc("tablero_cobrar").then(function(){},function(){}),k.dia=t,k.pend=null,k.veces=(k.veces|0)+1,c.coins+=pr+bo,fe(10,y),y.unshift("¡Abriste el Cofre del Gran Árbol! Ganaste "+q(pr)+" Mitopuntos del cofre y "+q(bo)+" de tu bolsa.");
var cs=Object.keys(h.com).filter(function(a){return a.indexOf("pz_")!==0});for(var ii=0;ii<nc;ii++)je(c,"com:"+Ee(cs));nc&&y.push(nc===1?"Una comida nueva está en tu mochila.":nc+" comidas nuevas están en tu mochila.");Le();
no.length&&gr().then(function(){var nom=[],extra=0;no.forEach(function(rz){rz=TbR.indexOf(rz)>=0?rz:"Normal";var ls=Object.keys(h.acc||{}).filter(function(a){return h.acc[a][3]===rz&&c.owned.indexOf(a)<0});if(ls.length){var a=Ee(ls);je(c,"acc:"+a),nom.push(h.acc[a][0])}else extra+=2e3});c.coins+=extra,Le(),qe(),se(y.concat(nom.length?["Objetos para tu criatura: "+nom.join(", ")+"."]:[],extra?["Ya tenías los objetos de esa rareza: te damos "+q(extra)+" Mitopuntos."]:[]).join(" "))}).catch(function(){})}
else y.push("Partida de práctica: el cofre con premio ya se abrió hoy. ¡Vuelve mañana!");R2&&g>0&&y.push("¡Nuevo récord personal!");Le(),se(y.join(" ")),wt("#premios-hoy",Tt()),qe(),Wa(),ke();return!0}
'''
r('function Ka(a,e){', F + 'function Ka(a,e){')
# 5) textos: 27 juegos y 81 partidas con premio
r('o>=75,o+"/75 partidas con premio"', 'o>=81,o+"/81 partidas con premio"')
r('["Salón de la fama","Juega los 25 juegos",n>=25,"trofeo"]', '["Salón de la fama","Juega los 27 juegos",n>=27,"trofeo"]')
r('de 25 juegos.")', 'de 27 juegos.")')
r('b((h.reg[e]||[""])[0])', 'b((h.reg[e]||[(h.tierras||{})[e]||""])[0])')
# una partida sin puntos no gasta las partidas con premio del día
r('f<t?(oe("premios")[e]=f+1,c.coins+=m,fe(6,y),y.unshift("¡Bien jugado! Hiciste "+q(g)+" puntos y ganaste "+q(m)+" Mitopuntos.")):y.unshift("Hiciste "+q(g)+" puntos. Hoy ya no hay premio en este juego.")',
  'f<t&&m>0?(oe("premios")[e]=f+1,c.coins+=m,fe(6,y),y.unshift("¡Bien jugado! Hiciste "+q(g)+" puntos y ganaste "+q(m)+" Mitopuntos.")):y.unshift(m>0?"Hiciste "+q(g)+" puntos. Hoy ya no hay premio en este juego.":"Hiciste "+q(g)+" puntos. Esta vez no hubo premio, pero tus partidas con premio de hoy siguen completas.")')
(W / 'portal.js').write_text(s)
print('portal.js listo', len(s))
