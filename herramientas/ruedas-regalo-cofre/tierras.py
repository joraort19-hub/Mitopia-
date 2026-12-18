# v23.2: los restos de las 28 regiones (quitadas en v22.0) pasan a las 9 tierras.
import sys
P='/root/w/web/mitopia-web/portal.js'
s=open(P).read()
def rep(a,b,n=1):
    global s
    k=s.count(a)
    if k!=n: sys.exit('NO (%d) %s'%(k,a[:90]))
    s=s.replace(a,b)
# 1 ayudantes de tierra
rep('h=window.MDAT||{},','h=window.MDAT||{},$tt=h.tierras||{},$ti=_==="isla"?"isla":_==="ciudad"&&(h.tierras||{})[A]?A:"",$te=0,$tp=function(t){return t==="isla"?"isla.html":"ciudad-"+t+".html"},$tim=function(t){return t==="isla"?"img/isla-480.webp":"img/ciudad-"+t+"-480.webp"},$tc=function(a){return Object.keys($tt).filter(function(k){return a&&a[k]}).length},')
# 2 visitas por tierra (+ estampa del día)
rep('function wr(){var a=G();return!a||_!=="region"||!h.reg[A]?0:(a.visReg=a.visReg||{},a.visRegD=a.visRegD||{},a.visRegD[A]!==D()&&(a.visRegD[A]=D(),a.visReg[A]=(a.visReg[A]|0)+1,a.visRegF=a.visRegF||{},a.visRegF[A]||(a.visRegF[A]=D()),kn()),a.visReg[A])}',
 'function wr(){var a=G();if(!a||!$ti)return 0;a.visTie=a.visTie||{},a.visTieD=a.visTieD||{};if(a.visTieD[$ti]!==D()){a.visTieD[$ti]=D(),a.visTie[$ti]=(a.visTie[$ti]|0)+1,a.visTieF=a.visTieF||{},a.visTieF[$ti]||(a.visTieF[$ti]=D());var e=a.estampas=a.estampas||{},t=e[$ti]=e[$ti]||[],n=[1,2,3,4].filter(function(r){return t.indexOf(r)<0});n.length&&($te=n[Math.floor(Math.random()*n.length)],t.push($te))}return a.visTie[$ti]}')
rep('x&&(c.clasico.visitas++,','x&&(wr(),c.clasico.visitas++,')
rep('R.get("aviso")&&se(R.get("aviso"),R.get("mal")==="1");','R.get("aviso")?se(R.get("aviso"),R.get("mal")==="1"):$te&&se("¡Estampa nueva! Encontraste la "+$te+" de 4 de "+$tt[$ti]+" para tu álbum.");')
# 3 sorpresa escondida: una por tierra
rep('if(_!=="region")return["Aquí no hay nada escondido.",1];var t=c.clasico;if(t.huevos[A])return["Ya encontraste la sorpresa de esta región.",1];t.huevos[A]=Date.now(),c.coins+=3e3,fe(3,e);var n=Object.keys(t.huevos).length;return["¡Encontraste la sorpresa escondida de "+h.reg[A][0]+"! Ganaste 3,000 Mitopuntos. Llevas "+n+" de "+Object.keys(h.reg).length+"."]',
 'if(!$ti)return["Aquí no hay nada escondido.",1];var t=c.clasico;t.huevos=t.huevos||{};if(t.huevos[$ti])return["Ya encontraste la sorpresa de esta tierra.",1];t.huevos[$ti]=Date.now(),c.coins+=3e3,fe(3,e);var n=$tc(t.huevos);return["¡Encontraste la sorpresa escondida de "+$tt[$ti]+"! Ganaste 3,000 Mitopuntos. Llevas "+n+" de "+Object.keys($tt).length+"."]')
rep('!i[1]&&Object.keys(s.huevos).length>=Object.keys(h.reg).length&&!s.vitrina','!i[1]&&$tc(s.huevos)>=Object.keys($tt).length&&!s.vitrina')
rep('¡Completaste la vitrina de las 28 sorpresas!','¡Completaste la vitrina de las 9 sorpresas!')
rep('if(_==="region"&&x&&!c.clasico.huevos[A]){var j=X("huevo"+A+x);r.insertAdjacentHTML("beforeend",\'<a class="huevo" href="region-\'+A+\'.html?accion=huevo"',
 'if($ti&&x&&!(c.clasico.huevos||{})[$ti]){var j=X("huevo"+$ti+x);r.insertAdjacentHTML("beforeend",\'<a class="huevo" href="\'+$tp($ti)+\'?accion=huevo"')
rep('"¡Encontramos una sorpresa escondida en "+(h.reg[A]||[""])[0]+"!"','"¡Encontramos una sorpresa escondida en "+($tt[$ti]||"Mitopía")+"!"')
# 4 pasaporte
rep('var e=G(),t=e.visReg||{},n=e.visRegF||{},r=Object.keys(h.reg),o=r.filter(function(u){return t[u]}).length,i=Object.keys(e.huevos||{}).length,s=$a();',
 'var e=G(),t=e.visTie||{},n=e.visTieF||{},r=Object.keys($tt),o=$tc(t),i=$tc(e.huevos),s=$a();')
rep('<h2>Sellos de regiones <small>(','<h2>Sellos de tierras <small>(')
rep('\'<a class="sello" href="region-\'+u+\'.html" style=','\'<a class="sello" href="\'+$tp(u)+\'" style=')
rep('"><b>\'+b(h.reg[u][0])+"</b><small>"+b(n[u]||"")','"><b>\'+b($tt[u])+"</b><small>"+b(n[u]||"")')
rep('\'" title="\'+b(h.reg[u][0])+(e.huevos&&e.huevos[u]?": encontrada"','\'" title="\'+b($tt[u])+(e.huevos&&e.huevos[u]?": encontrada"')
rep('Al completar las 28 hay un premio de 50,000 Mitopuntos.','Hay una sorpresa escondida en cada tierra. Al completar las 9 hay un premio de 50,000 Mitopuntos.')
# 5 medallas y metas
rep('function $a(){var a=G(),e=Object.keys(a.visReg||{}).length,t=Object.keys(a.huevos||{}).length,','function $a(){var a=G(),e=$tc(a.visTie),t=$tc(a.huevos),')
rep('["Primeros pasos","Visita 5 regiones",e>=5,"mapa"],["Vuelta al mundo","Visita las 28 regiones",e>=28,"isla"],["Buen ojo","Encuentra 5 sorpresas escondidas",t>=5,"lupa"],["Vitrina completa","Encuentra las 28 sorpresas",t>=28,"estrella"]',
 '["Primeros pasos","Visita 5 tierras",e>=5,"mapa"],["Vuelta al mundo","Visita las 9 tierras",e>=9,"isla"],["Buen ojo","Encuentra 3 sorpresas escondidas",t>=3,"lupa"],["Vitrina completa","Encuentra las 9 sorpresas",t>=9,"estrella"]')
rep('["viajes","Visitar 10 regiones",function(){return Object.keys(G().visReg||{}).length>=10}]','["viajes","Visitar las 9 tierras",function(){return $tc(G().visTie)>=9}]')
rep('var s=Object.keys(e.huevos||{}).length;r.push("Sorpresas encontradas: <b>"+s+"</b> de "+Object.keys(h.reg).length+','var s=$tc(e.huevos);r.push("Sorpresas encontradas: <b>"+s+"</b> de "+Object.keys($tt).length+')
rep('" · Regiones: "+Object.keys(v.visReg||{}).length+" de "+Object.keys(h.reg).length','" · Tierras: "+$tc(v.visTie)+" de "+Object.keys($tt).length')
# 6 mirador
rep('var t=(G()||{}).visReg||{},n=Object.keys(h.reg),r=0,','var t=(G()||{}).visTie||{},n=Object.keys($tt),r=0,')
rep('\'<a class="mir-isla f\'+s%3+\'" href="region-\'+i+\'.html"><img src="img/mini/\'+i+\'.webp" width="96" height="54" loading="lazy" alt=""><b>\'+b(h.reg[i][0])+"</b></a>"',
 '\'<a class="mir-isla f\'+s%3+\'" href="\'+$tp(i)+\'"><img src="\'+$tim(i)+\'" width="96" height="54" loading="lazy" alt=""><b>\'+b($tt[i])+"</b></a>"')
rep('title="Una isla que aún no visitas"','title="Una tierra que aún no visitas"')
rep(' de "+n.length+\' regiones. Las que aún no visitas se pierden en la bruma: viaja a ellas desde el <a href="mapa.html">mapa</a> o el muelle.</p>',' de "+n.length+\' tierras. Las que aún no visitas se pierden en la bruma: viaja a ellas desde el <a href="mapa.html">mapa de Mitopía Central</a>.</p>')
# 7 álbum
rep('var e=c.clasico.estampas||{},t=Object.keys(h.reg),n=0;','var e=c.clasico.estampas||{},t=Object.keys($tt),n=0;')
rep(' estampas. Aparecen al explorar los lugares de cada región.</p>',' estampas. Cada día que visitas una tierra encuentras una estampa nueva de ella.</p>')
rep('\'<div class="hoja-album"><h3><a href="region-\'+r+\'.html">\'+b(h.reg[r][0])+"</a>','\'<div class="hoja-album"><h3><a href="\'+$tp(r)+\'">\'+b($tt[r])+"</a>')
rep('\'<span class="estampa" style="background-image:url(img/regiones/\'+r+"-480.webp);','\'<span class="estampa" style="background-image:url(\'+$tim(r)+");')
rep('aria-label="Estampa \'+i+" de "+b(h.reg[r][0])+','aria-label="Estampa \'+i+" de "+b($tt[r])+')
# 8 recuerdos, cofres y llaves de Curiosidades
rep('n:"Recuerdo de "+(h.reg[m]||[m])[0],','n:"Recuerdo de "+($tt[m]||m),')
rep('m.indexOf("rec-")===0&&h.reg[m.slice(4)]?this.rec(m.slice(4))','m.indexOf("rec-")===0&&$tt[m.slice(4)]?this.rec(m.slice(4))')
rep('g=v.visReg||{},m=Y()','g=v.visTie||{},m=Y()')
rep('Object.keys(h.reg).forEach(function(w){g[w]&&E.push(re.rec(w))})','Object.keys($tt).forEach(function(w){g[w]&&E.push(re.rec(w))})')
rep('w.f==="lla"&&!g[w.x.r]?"<small>Visita primero esa región</small>"','(w.f==="lla"||w.f==="rec")&&!g[w.x.t||w.x.r]?"<small>Visita primero "+b($tt[w.x.t||w.x.r]||"esa tierra")+"</small>"')
rep('(w.p?"Comprar · "+q(w.p)+" M":"Tomar")','(w.p?"Comprar · "+q(w.p)+" MP":"Tomar")')
rep('(e.f==="lla"||e.f==="rec")&&!(t.visReg||{})[e.x.r]?["Primero visita esa región.",1]','(e.f==="lla"||e.f==="rec")&&!(t.visTie||{})[e.x.t||e.x.r]?["Primero visita "+($tt[e.x.t||e.x.r]||"esa tierra")+".",1]')
rep('[["bosque","#3ecf8e"],["nieve","#4dabf7"],["desierto","#ff9f1c"],["arrecife","#22b8cf"]].forEach(function(m){f("cof-"+m[0],"Cofre de "+m[0].charAt(0).toUpperCase()+m[0].slice(1),"cof",180,"cofre",m[1],"",{r:m[0]}),f("lla-"+m[0],"Llave de "+m[0].charAt(0).toUpperCase()+m[0].slice(1),"lla",90,"llave",m[1],"",{r:m[0]})})',
 '[["bosque","#3ecf8e","isla","de la Isla"],["nieve","#4dabf7","aurora","de Aurora"],["desierto","#ff9f1c","oasis","del Oasis"],["arrecife","#22b8cf","coralina","de Coralina"]].forEach(function(m){f("cof-"+m[0],"Cofre "+m[3],"cof",180,"cofre",m[1],"",{r:m[0],t:m[2]}),v[v.length-1].svg=\'<svg viewBox="0 0 48 48" aria-hidden="true"><image href="img/premios/cofre-cerrado.webp" x="1" y="3" width="46" height="42.5"/><circle cx="40" cy="39" r="5.5" fill="\'+m[1]+\'" stroke="#fff" stroke-width="2"/></svg>\',f("lla-"+m[0],"Llave "+m[3],"lla",90,"llave",m[1],"",{r:m[0],t:m[2]})})')
rep('cof:["Cofres","Solo abren con la llave de su región."],lla:["Llaves","Se venden cuando ya visitaste esa región."]','cof:["Cofres del tesoro","Cada cofre abre solo con la llave de su tierra."],lla:["Llaves","Se venden cuando ya visitaste esa tierra."]')
rep('"Este cofre solo abre con la llave de su región."','"Este cofre solo abre con la llave de su tierra."')
# 9 tiendas
rep('es un premio especial: no se vende. Búscalo explorando las regiones.','es un premio especial: no se vende. Sale en la Rueda de la suerte, en los cofres y en el Gran Tablero.')
rep('if(!i&&r[4])return[r[0]+" solo se vende en su región.",1];','')
open(P,'w').write(s)
print('ok')
# --- segunda pasada: textos y repisa
s=open(P).read()
rep('"El mapa tiene 28 regiones. En cada una hay un habitante, lugares para explorar y una tienda propia."','"El mapa de Mitopía Central te lleva a las 9 tierras y a las aldeas de los platillos gigantes. Cada tierra tiene sus edificios, sus tenderos y sus juegos."')
rep('"Sonido ambiente en las regiones"','"Sonido ambiente en la isla y en las tierras"')
rep('"Quien conoce muchas regiones entiende mejor la suya."','"Quien conoce muchas tierras entiende mejor la suya."')
rep('rec:["Recuerdos","Uno por cada región que ya visitaste."]','rec:["Recuerdos","Una postal por cada tierra que ya visitaste."]')
import re as _re
i=s.find('var L=Object.keys(v.cuentos||{}).length;y+=\'<div class="caja"><h2>Cuentos de las regiones</h2>')
j=s.find("</p></div></div>',l.innerHTML=y",i)
assert i>0 and j>i
s=s[:i]+s[j+len("</p></div></div>',"):]
s=s.replace("</div></div>';l.innerHTML=y","</div></div>',l.innerHTML=y",1) if False else s
rep('var v=ga(),f=Object.keys(h.reg).filter(function(m){return v["rec-"+m]})','var v=ga(),f=Object.keys($tt).filter(function(m){return v["rec-"+m]})')
rep('Aquí van los recuerdos de las regiones que visitas.','Aquí van las postales de las tierras que visitas.')
rep('f.length+" de "+Object.keys(h.reg).length+" recuerdos.','f.length+" de "+Object.keys($tt).length+" recuerdos.')
rep('svg:\'<svg viewBox="0 0 48 48" aria-hidden="true">\'+l.globo_n(["#ff6fa5","#3ecf8e","#4dabf7","#ff9f1c","#c264d9","#22b8cf"][m.length%6])+"</svg>",x:{r:m}}',
 'svg:\'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="9" width="42" height="31" rx="3" fill="#fffaf0" stroke="#3b2416" stroke-width="2.4" transform="rotate(-4 24 24)"/><image href="\'+$tim(m)+\'" x="6.5" y="12" width="35" height="22" preserveAspectRatio="xMidYMid slice" transform="rotate(-4 24 24)"/></svg>\',x:{r:m}}')
open(P,'w').write(s)
print('ok2')
# --- tercera pasada: diseños de tienda y fondos de pantalla con arte de JROV
s=open(P).read()
rep('$tc=function(a){','$dz=(function(){var d={clasica:["Clásica Mitopía","img/isla-480.webp"],marea:["Ciudad Coralina","img/ciudad-coralina-480.webp"],corsaria:["Valle de la Sopa","img/aldeas/sopa-480.webp"],sombras:["Colina del Omurice","img/aldeas/omelette-480.webp"],peluche:["Villa Dulce","img/ciudad-dulce-480.webp"],faroles:["Pueblo Cempasúchil","img/ciudad-cempasuchil-480.webp"],sierpe:["Aldea Aurora","img/ciudad-aurora-480.webp"],embrujado:["Isla Draco","img/ciudad-draco-480.webp"],hadas:["Reino de Gelatina","img/aldeas/gelatina-480.webp"],ciudadela:["Caldera de Engranes","img/ciudad-caldera-480.webp"],escudos:["Ciudad de los Héroes","img/ciudad-heroes-480.webp"],desierto:["Oasis Espejismo","img/ciudad-oasis-480.webp"],nevada:["Villa del Pan","img/aldeas/pan-480.webp"]};for(var k in d)h.temas&&h.temas["d-"+k]&&(h.temas["d-"+k].n=d[k][0]);return function(k){return(d[k]||d.clasica)[1]}})(),$tc=function(a){')
rep('<img src="img/fondos/\'+b(i.f)+\'-1100.webp" alt="" loading="lazy" style="max-width:100%;max-height:none">','<img src="\'+$dz(o)+\'" alt="" loading="lazy" style="width:100%;height:100%;max-width:100%;max-height:none;object-fit:cover">')
rep('var l=Y(),v=Object.keys(h.reg);d.innerHTML=\'<form class="fila centro"><label>Escenario','var l=Y(),v=Object.keys($tt).filter(function(k){return k!=="isla"});d.innerHTML=\'<form class="fila centro"><label>Escenario')
rep('return\'<option value="\'+L+\'">\'+b(h.reg[L][0])+"</option>"','return\'<option value="\'+L+\'">\'+b($tt[L])+"</option>"')
rep('"img/"+C+"-2x.webp":"img/fondos/"+C+"-1100.webp"','"img/"+C+"-2x.webp":"img/ciudad-"+C+"-2x.webp"')
open(P,'w').write(s)
print('ok3')
# --- cuarta pasada: la moneda se escribe MP en todo el portal
s=open(P).read()
for a,b in [(')+" M"',')+" MP"'),(")+' M</",")+' MP</"),(')+" M</',')+" MP</'),(')+" M por recoger"',')+" MP por recoger"'),('Jabón arcoíris · 15,000 M</a>','Jabón arcoíris · 15,000 MP</a>'),('necesitas 10,000 M en la bóveda','necesitas 10,000 MP en la bóveda')]:
    s=s.replace(a,b)
open(P,'w').write(s)
print('ok4')
# --- quinta pasada: al abrir un cofre de Curiosidades se ve el cofre abierto de JROV
s=open(P).read()
rep('Dentro había "+q(v)+" Mitopuntos, "+h.com[f][0]+" y "+h.com[g][0]+"."]}','Dentro había "+q(v)+" Mitopuntos, "+h.com[f][0]+" y "+h.com[g][0]+".",0,null,{cofre:1}]}')
rep('<a href="entrar.html">Entra</a> para ver las curiosidades.</p>\';return}','<a href="entrar.html">Entra</a> para ver las curiosidades.</p>\';return}R.has("cofre")&&setTimeout(function(){l.insertAdjacentHTML("afterbegin",\'<figure class="premio22 cofre-cur"><img class="abre22" src="img/premios/cofre-abierto.webp" srcset="img/premios/cofre-abierto-2x.webp 2x" width="220" height="227" alt="El cofre del tesoro, abierto y lleno de monedas"></figure>\')},0);')
open(P,'w').write(s)
print('ok5')
# --- sexta pasada: cada lugar con su rueda de JROV (Villa Dulce = Dulce, Aldea Aurora = Neón, resto = Fantasía)
s=open(P).read()
rep('M.rueda=function(){var a=p("#rueda"),e=p("#rueda-dyn");if(a){var SL=',
 'M.rueda=function(){var a=p("#rueda"),e=p("#rueda-dyn");if(a){var EN=R.get("en"),RK="mitopia_rueda_en",RT={dulce:["dulce","Rueda de la Torre Dona","Villa Dulce · una vuelta gratis al día"],aurora:["neon","Rueda del Carrito de la suerte","Aldea Aurora · una vuelta gratis al día"]};try{EN&&RT[EN]?sessionStorage.setItem(RK,EN):R.has("gira")||R.has("accion")?EN=sessionStorage.getItem(RK):sessionStorage.removeItem(RK)}catch(_e){}var RQ=RT[EN]||["fantasia"];if(RQ[1]){var h1=p(".titulo-pag h1"),sb=p(".titulo-pag h1+p");h1&&(h1.textContent=RQ[1]),sb&&(sb.textContent=RQ[2])}var SL=')
rep('Rueda22.crea(a,"fantasia",SL.map(','Rueda22.crea(a,RQ[0],SL.map(')
open(P,'w').write(s)
print('ok6')
# --- séptima pasada: moneda vectorial en las ruedas
s=open(P).read()
rep('mo=\'<img src="img/web/moneda.webp" alt="">\'','mo=\'<i class="moneda" aria-hidden="true"></i>\'')
open(P,'w').write(s)
print('ok7')
# --- octava pasada: pie de página v23.2
s=open(P).read()
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.0)/,"v23.1")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[01])/,"v23.2")')
open(P,'w').write(s)
print('ok8')
# --- novena pasada (v23.3): cada rueda se gira 3 veces al día, con su propio contador
s=open(P).read()
rep('$tc=function(a){','$rmax=3,$rk=function(k){return k==="dulce"||k==="aurora"?k:"arbol"},$rg=function(k){var g=c&&c.clasico&&c.clasico.ruedas;return g&&g.d===D()?g.n[k]|0:k==="arbol"&&c&&c.clasico&&c.clasico.rueda===D()?1:0},$rn={arbol:["Rueda del Gran Árbol","rueda.html"],dulce:["Rueda de la Torre Dona","rueda.html?en=dulce"],aurora:["Rueda del Carrito de la suerte","rueda.html?en=aurora"]},$tc=function(a){')
rep('rueda:function(a,e){var t=c.clasico;if(t.rueda===D())return["Ya giraste la rueda hoy. ¡Vuelve mañana!",1];t.rueda=D();',
 'rueda:function(a,e){var t=c.clasico,rk=$rk(a.get("en"));if($rg(rk)>=$rmax)return["Ya diste tus "+$rmax+" vueltas de hoy en la "+$rn[rk][0]+". ¡Vuelve mañana!",1];t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{arbol:t.rueda===D()?1:0}}),t.ruedas.n[rk]=(t.ruedas.n[rk]|0)+1,rk==="arbol"&&t.ruedas.n.arbol>=$rmax&&(t.rueda=D());')
rep('t.ruedaRes=o,fe(2,e),[s,0,null,{gira:o}]','t.ruedaRes=o,fe(2,e),[s+($rmax-$rg(rk)>0?" Te quedan "+($rmax-$rg(rk))+" de "+$rmax+" vueltas hoy en esta rueda.":" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),0,null,rk==="arbol"?{gira:o}:{gira:o,en:rk}]')
rep('e.innerHTML=c.clasico.rueda===D()?"<p>Ya giraste hoy. ¡Vuelve mañana por otra vuelta!</p>":\'<p><a class="btn grande verde-b" href="rueda.html?accion=rueda">¡Girar la rueda!</a></p>\'',
 'var RK=$rk(EN),QL=$rmax-$rg(RK),OT=Object.keys($rn).filter(function(k){return k!==RK&&$rg(k)<$rmax});e.innerHTML=(QL>0?\'<p><a class="btn grande verde-b" href="rueda.html?accion=rueda\'+(RK==="arbol"?"":"&en="+RK)+\'">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>\'+QL+" de "+$rmax+"</b> vueltas hoy en esta rueda.</p>":"<p>Ya diste tus "+$rmax+" vueltas de hoy en esta rueda. ¡Vuelve mañana!</p>")+(OT.length?\'<p class="mini">Cada rueda tiene sus propias vueltas. También puedes girar: \'+OT.map(function(k){return\'<a href="\'+$rn[k][1]+\'">\'+$rn[k][0]+"</a> ("+($rmax-$rg(k))+")"}).join(" · ")+"</p>":"")')
rep('RT={dulce:["dulce","Rueda de la Torre Dona","Villa Dulce · una vuelta gratis al día"],aurora:["neon","Rueda del Carrito de la suerte","Aldea Aurora · una vuelta gratis al día"]}','RT={dulce:["dulce","Rueda de la Torre Dona","Villa Dulce · tres vueltas gratis al día"],aurora:["neon","Rueda del Carrito de la suerte","Aldea Aurora · tres vueltas gratis al día"]}')
rep('a.rueda!==t&&e++,','e+=Object.keys($rn).filter(function(k){return $rg(k)<$rmax}).length,')
rep('["rueda.html","Rueda del Gran Árbol","estrella",e.rueda===t],','["rueda.html","Rueda del Gran Árbol (3 vueltas)","estrella",$rg("arbol")>=$rmax],["rueda.html?en=dulce","Rueda de la Torre Dona (3 vueltas)","estrella",$rg("dulce")>=$rmax],["rueda.html?en=aurora","Rueda del Carrito de la suerte (3 vueltas)","estrella",$rg("aurora")>=$rmax],')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[01])/,"v23.2")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[012])/,"v23.3")')
open(P,'w').write(s)
print('ok9')
# --- paso 10 (v23.4): comida de JROV (solo cambia la hoja img/objetos/comidas-0.webp); versión del pie
s=open(P).read()
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[012])/,"v23.3")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-3])/,"v23.4")')
open(P,'w').write(s)
print('ok10')

# --- paso 11 (v23.5): las 56 comidas restantes de JROV (hoja de comidas) y «Estrella de jengibre" (datos y mercado-2.html, fuera de portal.js); versión del pie
s=open(P).read()
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-3])/,"v23.4")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-4])/,"v23.5")')
open(P,'w').write(s)
print('ok11')

# --- paso 12 (v23.6): misiones del día, sellos de visita, libro de sabores, logros, camino de niveles y Don Sabio
#     (módulo legible en herramientas/mejoras/v236.js; páginas y CSS con v236.py); versión del pie
s=open(P).read()
import pathlib as _pl
_m=(_pl.Path('/root/w/mejoras/v236.js')).read_text()
rep('catch(a){}z.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','catch(a){}\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-4])/,"v23.5")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-5])/,"v23.6")')
open(P,'w').write(s)
print('ok12')

# --- paso 13 (v23.7): expediciones, encargos en cadena, vínculo y gustos, cartas, secretos de los mapas (herramientas/mejoras/v237.js); versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v237.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-5])/,"v23.6")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-6])/,"v23.7")')
open(P,'w').write(s)
print('ok13')

# --- paso 14 (v23.8): imagen — mapas con vida, clima y noche por tierra, zoom, carta por rareza, ambiente sonoro, mochila en cuadrícula (herramientas/mejoras/v238.js); versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v238.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-6])/,"v23.7")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-7])/,"v23.8")')
open(P,'w').write(s)
print('ok14')

# --- paso 15 (v23.9): en línea — ruedas sorteadas en el servidor, torneo de la semana, trueques, retos, meta de la comunidad, cuenta familiar (herramientas/mejoras/v239.js); versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v239.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-7])/,"v23.8")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-8])/,"v23.9")')
open(P,'w').write(s)
print('ok15')

# --- paso 16 (v24.0): mundo vivo — fama y hora dorada por tierra, visitantes, noches especiales, fiestas, misterio del Gran Árbol, Gran Colección, clubes, instalar (herramientas/mejoras/v240.js); versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v240.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-8])/,"v23.9")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9])/,"v24.0")')
open(P,'w').write(s)
print('ok16')
# --- paso 17 (v24.1): el mundo vivo en el servidor, estatuas para todos y chat de los clubes (herramientas/mejoras/v241.js); versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v241.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9])/,"v24.0")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.0)/,"v24.1")')
open(P,'w').write(s)
print('ok17')
# --- paso 18 (v24.2): criaturas pintadas y arte de espalda de JROV (herramientas/mejoras/v242.js); caché de criaturas a242; versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v242.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('if(a(e,t),e!=="pin"){','if(a(e,t),e!=="pin"&&e!=="com"&&!(e==="acc"&&N24ART[t])){')
rep('De(["a202"','De(["a242"')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.0)/,"v24.1")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[01])/,"v24.2")')
open(P,'w').write(s)
print('ok18')
# --- paso 19 (v24.3): muebles de autor y Cuarto nuevo, puestos de las 9 tierras, reliquias del Gran Árbol (herramientas/mejoras/v243.js); versión del pie
import json as _js
s=open(P).read()
_o=_js.load(open('/root/w/v243/obj243.json'))
_m=(_pl.Path('/root/w/mejoras/v243.js')).read_text().replace('__MB243__',_js.dumps(_o['muebles'],ensure_ascii=False,separators=(',',':'))).replace('__REL243__',_js.dumps(_o['reliquias'],separators=(',',':'))).replace('__N243ART__',_js.dumps(_o['arte'],separators=(',',':')))
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('else if(n.indexOf("r:")===0){var s=n.slice(2);i=r[4]&&r[4].indexOf(s)>=0&&_==="region"&&A===s}','else if(n.indexOf("t:")===0){if(i=P243(n.slice(2)).indexOf(t)>=0,!i)return["Ese puesto ya no trae ese objeto hoy. El surtido cambia cada día.",1]}')
_dn='function(Z){return Z=String(Z),Z.indexOf("b:")===0?\'<a href="boutique-\'+Z.slice(2)+\'.html">Boutique</a>\':Z==="z"?\'<a href="bazar.html">Bazar (algunos días)</a>\':Z.indexOf("r:")===0?"Tierras nuevas (muy pronto)":"Premio especial (explora, adviento o rueda)"}'
_dn2='function(Z){return Z=String(Z),Z.indexOf("b:")===0?\'<a href="boutique-\'+Z.slice(2)+\'.html">Boutique</a>\':Z==="z"?\'<a href="bazar.html">Bazar (algunos días)</a>\':Z.indexOf("t:")===0?\'<a href="puesto.html?t=\'+Z.slice(2)+\'">Puesto de la tierra</a>\':Z==="g:arbol"?\'<a href="misterio.html">Reliquia del misterio del Gran Árbol</a>\':"Premio especial (explora, adviento o rueda)"}'
for _v in 'fg':
    rep(_dn.replace('Z',_v),_dn2.replace('Z',_v))
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[01])/,"v24.2")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-2])/,"v24.3")')
open(P,'w').write(s)
print('ok19')
# --- paso 20 (v24.4): fuera los diseños viejos: accesorios sin arte de JROV, Curiosidades de dibujo simple, Aria/Lanitas/Tilo (herramientas/mejoras/v244.js)
s=open(P).read()
_q=_js.load(open('/root/w/v244/quitados.json'))
_m=(_pl.Path('/root/w/mejoras/v244.js')).read_text().replace('__QUITA244__',_js.dumps({k:v[0] for k,v in _q.items()},separators=(',',':')))
_n=_js.load(open('/root/w/nob/nuevos.json'))
_m=_m.replace('__FX244__',_js.dumps(_n['fx'],separators=(',',':'))).replace('__RZ244__',_js.dumps(_n['rz'],ensure_ascii=False,separators=(',',':')))
rep('var MB243=[','var MB243=['+_js.dumps(_n['muebles'],ensure_ascii=False,separators=(',',':'))[1:-1]+',')
rep('"><img src="\'+arte(m[0])+\'" alt="\'+b(m[1])+\'" loading="lazy" decoding="async"></a>\'}','">\'+(FX244[m[0]]?\'<img class="fx244" src="img/objetos/fx/\'+m[0]+\'.webp" alt="" aria-hidden="true" style="left:\'+FX244[m[0]][0]+"%;top:"+FX244[m[0]][1]+"%;width:"+FX244[m[0]][2]+"%;height:"+FX244[m[0]][3]+\'%">\':"")+\'<img src="\'+arte(m[0])+\'" alt="\'+b(m[1])+\'" loading="lazy" decoding="async"></a>\'}')
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('Oa[R.get("ver")]?R.get("ver"):"jug"','Oa[R.get("ver")]?R.get("ver"):"rec"')
rep('if(!(n["lla-"+e.x.r]>0))return["Este cofre solo abre con la llave de su tierra.",1];n[e.id]--,n["lla-"+e.x.r]--;','if(!(c.clasico.visTie||{})[e.x.t||e.x.r])return["Este cofre se abre cuando ya visitaste "+($tt[e.x.t]||"su tierra")+".",1];n[e.id]--;')
rep('["primera","Primera criatura","lanitas",','["primera","Primera criatura","pompon",')
rep('["vendedor","Vendedor (10 ventas)","tilo",','["vendedor","Vendedor (10 ventas)","boti",')
rep('img/especies/lanitas.svg','img/especies/pompon.svg',s.count('img/especies/lanitas.svg') or 1)
rep('r?r[2]:"lanitas"','r?r[2]:"pompon"',s.count('r?r[2]:"lanitas"') or 1)
rep('Re("lanitas",','Re("pompon",',s.count('Re("lanitas",') or 1)
rep('Re("tilo",','Re("boti",',s.count('Re("tilo",') or 1)
rep('["tilo","Tilo","el cartógrafo",','["ardita","Ardita","la cartógrafa",')
rep('<img src="img/web/i-\'+d[2]+\'.webp" width="16" height="16" alt="" style="image-rendering:pixelated;width:24px;height:24px">','<i class="ic ic-\'+d[2]+\'" aria-hidden="true"></i>')
rep('" La caña fina trajo 2,000 Mitopuntos más."','" Además pescaste 2,000 Mitopuntos más."')
rep('" Con la red atrapaste una concha más."','" Encontraste una concha más."')
rep('" La regadera de cobre dio de más: "','" La cosecha dio de más: "')
rep('"Sin pala no se puede excavar. Hay una en Curiosidades."','"Hoy no se puede excavar."')
rep('g[4].indexOf("escarcha")>=0)','g[4].indexOf("escarcha")>=0||g[4].indexOf("aurora")>=0)')
rep(",m+='<div class=\"caja frutales\"><h2>Frutales</h2>",",g.length&&(m+='<div class=\"caja frutales\"><h2>Frutales</h2>")
rep("'<p class=\"mini\">Un frutal tarda cuatro días y da tres frutos. Las macetas están en <a href=\"curiosidades.html?ver=sem\">Curiosidades</a>.</p>')+\"</div></div>\",l.insertAdjacentHTML(\"beforeend\",m)","'')+\"</div></div>\"),l.insertAdjacentHTML(\"beforeend\",m)")
rep("'. Los libros se compran en <a href=\"curiosidades.html?ver=lib\">Curiosidades</a>.</p></div></div>',","'.</p></div></div>',g.length||(y=\"\"),")
rep("l.insertAdjacentHTML(\"afterend\",'<p class=\"mini centro\">Los marcos y decorados para tus fotos están en <a href=\"curiosidades.html?ver=mar\">Curiosidades</a>.</p>');return}","return}")
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-2])/,"v24.3")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-3])/,"v24.4")')
open(P,'w').write(s)
print('ok20')
# --- paso 21 (v24.5): comidas especiales, máximo 5 criaturas, perfil con cuidados bajo la criatura, ruedas sin recargar, sin saltos de página, Enciclopedia de Mitpets (herramientas/mejoras/v245.js)
s=open(P).read()
rep('var da=6','var da=5')
rep('["familia","Gran familia","Criaturas en tu familia","huella",function(){return c.pets.length},[1,3,6]]','["familia","Gran familia","Criaturas en tu familia","huella",function(){return c.pets.length},[1,3,5]]')
rep('if(e==="com")o=r[5],i=n==="mercado"&&o>0;','if(e==="com")o=r[5],i=(n==="bazar"?!!{ambrosia:1,nectar:1}[t]:n==="mercado")&&o>0;')
rep('je(c,"com:"+am);je(c,"com:"+am);je(c,"com:"+am);','je(c,"com:"+am);')
rep('!/^pz_/.test(t)})}','!/^pz_/.test(t)&&t!=="ambrosia"&&t!=="nectar"})}')
rep('/* al abrir una rueda, el contador','window.MITOPIA_NUBE245={nube:nube,rpc:rpc,sube:sube,aplica:aplica,err:err};\n/* al abrir una rueda, el contador')
rep('p("#contenido table, #contenido .tabla")','p("#contenido .mitpets245, #contenido table, #contenido .tabla")')
rep('var B=z.createElement("div");B.className="barra-piel"','var B=p("#sitio>.barra-piel")||z.createElement("div");B.className="barra-piel"')
rep('var L=z.createElement("aside");L.id="lateral"','var L=p("#lateral")||z.createElement("aside");L.id="lateral"')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-3])/,"v24.4")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-4])/,"v24.5")')
_m=(_pl.Path('/root/w/mejoras/v245.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
open(P,'w').write(s)
print('ok21')
# --- paso 22 (v24.6): 70 piezas de autor por capas en 6 tierras (Isla, Dulce, Coralina, Aurora, Oasis, Draco y fiestas), familias 1 y 3 redibujadas (herramientas/mejoras/v246.js, nob/integra246.py)
s=open(P).read()
_n=_js.load(open('/root/w/nob/nuevos.json'))
_asp=_n.get('asp',{})
_m=(_pl.Path('/root/w/mejoras/v246.js')).read_text().replace('__ASP246__',_js.dumps(_asp,separators=(',',':')))
rep('"Ultra legendario":"ul"};','"Ultra legendario":"ul","Único":"un"};')
rep('.sort(function(u,v){return u[2]-v[2]})','.sort(function(u,v){return u[6]<v[6]?-1:u[6]>v[6]?1:u[2]-v[2]})')
rep('b(L[0][6])+": diez piezas dibujadas por JROV para decorar el cuarto de tu criatura. Siempre están a la venta y su brillo se mueve.</p>"',
    'L.length+" piezas dibujadas por JROV para decorar el cuarto de tu criatura. Siempre están a la venta y su brillo se mueve.</p>"')
rep('\'<div class="tarjetas">\'+L.map(carta).join("")+"</div></div></div>"',
    'L.map(function(m){return m[6]}).filter(function(v,i,a){return a.indexOf(v)===i}).map(function(f){return\'<h3 class="fam246">\'+b(f)+\'</h3><div class="tarjetas">\'+L.filter(function(m){return m[6]===f}).map(carta).join("")+"</div>"}).join("")+"</div></div>"')
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
# sin saltos: el dibujo para colorear ocupa siempre un cuadro del mismo tamaño (antes la hoja crecía al llegar el dibujo)
rep('m.textContent="Dibujando…",fetch(','m.innerHTML=\'<div class="col-caja"><span>Dibujando…</span></div><p class="colorear-nom">\'+b(h.esp[g][0])+"</p>",fetch(')
rep('m.innerHTML=y+\'<p class="colorear-nom">\'','m.innerHTML=\'<div class="col-caja">\'+y+\'</div><p class="colorear-nom">\'')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-4])/,"v24.5")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-5])/,"v24.6")')
open(P,'w').write(s)
print('ok22')
# --- paso 23 (v24.7): gráficos de interfaz de JROV: escudos de antigüedad, medallas de logros, rangos, pasaporte (herramientas/mejoras/v247.js; imágenes con ui247/assets.py)
s=open(P).read()
_c=_js.load(open('/root/w/ui247/site/caja247.json'));_c={k:v for k,v in _c.items() if not k.startswith(('ic-','app-'))}
_m=(_pl.Path('/root/w/mejoras/v247.js')).read_text().replace('__CAJA247__',_js.dumps(_c,separators=(',',':')))
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-5])/,"v24.6")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-6])/,"v24.7")')
open(P,'w').write(s)
print('ok23')
# --- paso 24 (v24.8): Gran Tablero 3D de JROV (mejoras/v248.py); aquí solo el pie de versión
s=open(P).read()
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-6])/,"v24.7")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-7])/,"v24.8")')
open(P,'w').write(s)
print('ok24')
# --- paso 25 (v24.9): atuendos bien puestos — aviso del Vestidor cuando una pieza no se dibuja (mejoras/v249.js; el motor va en mejoras/v249.py); caché de criaturas a249; versión del pie
s=open(P).read()
_d=_js.load(open('/root/w/mejoras/v249_datos.json'))
_mp=_re.search(r'N22MAP=(\{.*?\})',open('/root/w/web/mitopia-web/motor/arte.html').read()).group(1)
_m=(_pl.Path('/root/w/mejoras/v249.js')).read_text().replace('__NO249__',_js.dumps(_d['portal'],separators=(',',':'),ensure_ascii=False)).replace('__MAPA249__',_mp)
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('return De(["a242",a.species','return De(["a249",a.species')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-7])/,"v24.8")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-8])/,"v24.9")')
open(P,'w').write(s)
print('ok25')
# --- paso 26 (v25.0): seis especies se retiran (Boti, Ardita, Melenas, Pogu, Velo, Zafir): aviso a quien tenía una (mejoras/v250.js; el resto va en mejoras/v250.py); caché de criaturas a250; versión del pie
s=open(P).read()
_m=(_pl.Path('/root/w/mejoras/v250.js')).read_text()
rep('\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()','\n'+_m+'\nz.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee()')
rep('return De(["a249",a.species','return De(["a250",a.species')
rep('?pet.species:"pelusi",nom=','?vivo250(pet.species):"pelusi",nom=')
rep('var n=R.get("especie");if(n&&h.esp[n]){var r=p("#adoptar-form")','var n=vivo250(R.get("especie"));if(n&&Object.prototype.hasOwnProperty.call(h.esp,n)){var r=p("#adoptar-form")')
rep('src="img/especies/\'+i.species+\'.svg">\':"")+(i?\'<p class="centro"><b>\'+b(i.name)+"</b> te recibe en la puerta.','src="img/especies/\'+b(vivo250(i.species))+\'.svg">\':"")+(i?\'<p class="centro"><b>\'+b(i.name)+"</b> te recibe en la puerta.')
rep('icono:\'<img src="img/especies/\'+b(ca.sp)+\'.webp"','icono:\'<img src="img/especies/\'+b(vivo250(ca.sp))+\'.webp"')
rep('replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-8])/,"v24.9")','replace(/v2(?:0\\.[789]|1\\.[01]|2\\.[0-9]|3\\.[0-9]|4\\.[0-9])/,"v25.0")')
open(P,'w').write(s)
print('ok26')
