/* v23.6 · Progreso: misiones del día, visitas que suman, libro de sabores, logros bronce/plata/oro,
   camino de niveles y primera hora guiada con Don Sabio. Se inyecta dentro del IIFE de portal.js
   (tierras.py, paso 12), justo antes del arranque, así que ve c, h, S, M, fe, W, q, D, K, X, b, p, O, Le… */
(function(){
var AV=[],MP=function(n){return"+"+q(n)+" MP"};
function m236(){
  var k=c.clasico,m=k.m236;
  if(!m||typeof m!="object")m=k.m236={};
  m.dias=m.dias|0;m.misTot=m.misTot|0;m.ruedasTot=m.ruedasTot|0;
  if(!m.sab||typeof m.sab!="object")m.sab={};
  if(!m.log||typeof m.log!="object")m.log={};
  if(!m.guia||typeof m.guia!="object")m.guia={};
  if(!m.ev||typeof m.ev!="object"||m.evd!==D())m.ev={},m.evd=D();
  if(!m.mis||m.mis.d!==D())nuevasMisiones(m);
  return m
}
function nSab(){var s=c.clasico.m236&&c.clasico.m236.sab||{},n=0;for(var k in s)h.com[k]&&s[k]>0&&n++;return n}
var TOT=function(){return Object.keys(h.com).length};
function ruedasHoy(){var n=0;for(var k in $rn)n+=$rg(k);return n}
function tierrasHoy(){var v=c.clasico.visTieD||{},n=0,d=D();for(var k in $tt)v[k]===d&&n++;return n}
function estampas(){var e=c.clasico.estampas||{},n=0;for(var k in $tt)n+=(e[k]||[]).length;return n}
function recetas(){return Object.keys(c.clasico.recetas||{}).length}
function base(){return{comidas:c.stats.comidas|0,games:c.stats.games|0,cuid:c.clasico.totalCuid|0,sab:nSab(),est:estampas()}}
/* [id, texto ({n} = meta), icono, a dónde ir, metas posibles, medidor(b, m), ¿se puede hoy?] */
var POOL=[
  ["comer","Dale de comer {n} veces a tus criaturas","comida","mochila.html",[2,3],function(b){return(c.stats.comidas|0)-b.comidas}],
  ["jugar","Juega {n} partidas en el Salón de juegos","control","juegos.html",[2,3],function(b){return(c.stats.games|0)-b.games}],
  ["cuidar","Apapacha, baña o juega con tus criaturas {n} veces","corazon","criatura.html",[3,5],function(b){return(c.clasico.totalCuid|0)-b.cuid},function(){return c.pets.length>0}],
  ["tierras","Visita {n} tierras distintas del mapa","mapa","mapa.html",[2,3],function(){return tierrasHoy()}],
  ["rueda","Gira {n} veces las ruedas de la suerte","rueda","rueda.html",[2,3],function(){return ruedasHoy()}],
  ["cocinar","Cocina una receta en la Cocina de la Isla","plato","cocina.html",[1],function(b,m){return m.ev.cocinar|0}],
  ["probar","Prueba un sabor que nunca habías probado","libro","sabores.html",[1],function(b){return nSab()-b.sab},function(){return c.pets.length>0&&nSab()<TOT()}],
  ["comprar","Compra algo en las tiendas de la Isla","bolsa","isla.html",[1,2],function(b,m){return m.ev.comprar|0}],
  ["platillo","Come un pedazo de un platillo gigante","pastel","mapa.html",[1],function(){return jt()}],
  ["estampa","Consigue una estampa nueva para tu álbum","cuadro","mapa.html",[1],function(b){return estampas()-b.est},function(){return estampas()<Object.keys($tt).length*4}]
];
function poolDe(id){for(var i=0;i<POOL.length;i++)if(POOL[i][0]===id)return POOL[i];return null}
function nuevasMisiones(m){
  var r=X("mis236"+D()+(x||"")),ok=POOL.filter(function(o){return!o[6]||o[6]()}),l=[];
  for(var i=0;i<3&&ok.length;i++){var j=Math.floor(r()*ok.length),o=ok.splice(j,1)[0],n=o[4][Math.floor(r()*o[4].length)];l.push([o[0],n,3e3+1e3*i+(n>2?1e3:0),0])}
  m.mis={d:D(),b:base(),l:l,cofre:0,com:ye(r)}
}
function textoMision(o,n){return o[1].replace("{n}",n)}
function avisa(ic,t,tx,r,pri){AV[pri?"unshift":"push"]({ic:ic,t:t,x:tx,r:r||""})}
function icoN(n,cls){return'<i class="ic ic-'+n+(cls?" "+cls:"")+'" aria-hidden="true"></i>'}
/* Sellos de visita: cada día que entras suma, y nunca se pierden. */
var VS=[[1,2e3],[3,5e3],[7,15e3],[14,25e3],[21,3e4],[30,5e4],[45,6e4],[60,8e4],[90,1e5],[100,15e4],[150,15e4],[200,2e5],[300,25e4],[365,365e3]];
/* Logros: [id, nombre, qué cuenta, icono, valor, [bronce, plata, oro]] */
var LG=[
  ["comidas","Buen diente","Comidas que diste a tus criaturas","comida",function(){return c.stats.comidas|0},[10,100,500]],
  ["sabores","Paladar curioso","Sabores distintos en tu libro","libro",nSab,[10,50,116]],
  ["partidas","Gran jugador","Partidas jugadas","control",function(){return c.stats.games|0},[10,100,500]],
  ["carino","Mucho cariño","Cuidados a tus criaturas","corazon",function(){return c.clasico.totalCuid|0},[10,100,500]],
  ["recetas","Chef de Mitopía","Recetas descubiertas en la Cocina","plato",recetas,[3,15,40]],
  ["misiones","Manos a la obra","Misiones del día cumplidas","estrella",function(){return c.clasico.m236.misTot|0},[5,50,200]],
  ["fiel","Corazón fiel","Días que visitaste Mitopía","calendario",function(){return c.clasico.m236.dias|0},[7,30,100]],
  ["viajero","Trotamundos","Tierras que ya visitaste","mapa",function(){return $tc(c.clasico.visTie||{})},[3,6,9]],
  ["album","Álbum de estampas","Estampas pegadas en tu álbum","cuadro",estampas,[9,18,36]],
  ["sorpresas","Buscasorpresas","Sorpresas escondidas encontradas","lupa",function(){return $tc(c.clasico.huevos||{})},[3,6,9]],
  ["familia","Gran familia","Criaturas en tu familia","huella",function(){return c.pets.length},[1,3,6]],
  ["moda","A la moda","Accesorios en tu colección","percha",function(){return c.owned.length},[25,150,500]],
  ["ahorro","Alcancía de oro","Mitopuntos en la bóveda del banco","banco",function(){return c.banco.boveda|0},[1e5,1e6,1e7]],
  ["suerte","Suertudo","Vueltas a las ruedas de la suerte","rueda",function(){return c.clasico.m236.ruedasTot|0},[10,100,500]]
];
var TIER=["Bronce","Plata","Oro"],TP=[5e3,15e3,4e4],TX=[5,10,20];
LG[1][5][2]=TOT();
/* Primera hora guiada con Don Sabio */
var GS=[
  ["Adopta a tu primera criatura","En el Refugio hay criaturas esperando un hogar. Elige la que más te guste: será tu compañera en Mitopía.","adoptar.html","Ir al Refugio",function(){return c.pets.length>0}],
  ["Dale de comer","Abre tu mochila y elige una comida para tu criatura. Si se te acaba, el Mercado de la Isla vende de todo.","mochila.html","Abrir la mochila",function(){return(c.stats.comidas|0)>0}],
  ["Visita una tierra","Desde el mapa de Mitopía Central viajas a las 9 tierras. Cada día que visitas una, encuentras una estampa para tu álbum.","mapa.html","Ver el mapa",function(){return $tc(c.clasico.visTie||{})>0}],
  ["Juega una partida","En el Salón de juegos hay 27 juegos, tres por tierra. Tus puntos se vuelven Mitopuntos.","juegos.html","Ir a los juegos",function(){return(c.stats.games|0)>0}],
  ["Gira la rueda del Gran Árbol","Cada rueda de la suerte te da tres vueltas gratis al día. ¡A ver qué te toca!","rueda.html","Girar la rueda",function(){return(c.clasico.m236.ruedasTot|0)>0||ruedasHoy()>0}],
  ["Cumple una misión del día","Cada día hay tres misiones nuevas. Si cumples las tres, abres el cofre del día.","misiones.html","Ver mis misiones",function(){return(c.clasico.m236.misTot|0)>0}]
];
var SABIO='<img class="sabio-cara" src="img/tenderos22/centro-retrato.webp" width="96" height="96" alt="Don Sabio" decoding="async">';
function medalla(t,ic,tam){return'<span class="medalla236 t'+t+'"'+(tam?' style="--m:'+tam+'px"':"")+">"+icoN(ic)+"</span>"}

function revisa(){
  var m=m236(),d=D(),msg=[];
  /* vueltas de rueda (para logros y la guía) */
  if(m.rsd!==d)m.rsd=d,m.rs=0;
  var rh=ruedasHoy();rh>m.rs&&(m.ruedasTot+=rh-m.rs,m.rs=rh);
  /* sellos de visita */
  if(m.dia!==d){m.dia=d;m.dias++;
    VS.forEach(function(v){if(v[0]===m.dias){c.coins+=v[1];avisa(icoN("calendario"),m.dias===1?"¡Tu primer sello de visita!":"¡"+m.dias+" sellos de visita!",m.dias===1?"Cada día que entras suma un sello, y nunca se pierden.":"Gracias por volver a Mitopía. Tus sellos nunca se pierden.",MP(v[1]))}})}
  /* misiones */
  var mi=m.mis;mi.l.forEach(function(l){if(l[3])return;var o=poolDe(l[0]);if(o&&o[5](mi.b,m)>=l[1]){l[3]=1;m.misTot++;c.coins+=l[2];fe(5,msg);avisa(icoN(o[2]),"¡Misión cumplida!",textoMision(o,l[1]),MP(l[2]))}});
  if(!mi.cofre&&mi.l.length&&mi.l.every(function(l){return l[3]})){mi.cofre=1;c.coins+=1e4;var cm=mi.com&&h.com[mi.com]?mi.com:ye();c.inv[cm]=(c.inv[cm]|0)+1;mi.com=cm;fe(10,msg);avisa('<span class="cofre236 abierto" aria-hidden="true"></span>',"¡Abriste el cofre del día!","Cumpliste las tres misiones. Dentro había "+h.com[cm][0]+" (ya está en tu mochila).",MP(1e4))}
  /* logros por niveles: bronce, plata y oro */
  LG.forEach(function(g){var v=g[4]();for(var t=0;t<3;t++){var k=g[0]+t;if(!m.log[k]&&v>=g[5][t]){m.log[k]=Date.now();c.coins+=TP[t];fe(TX[t],msg);avisa(medalla(t,g[3],44),"Medalla de "+TIER[t].toLowerCase()+": "+g[1],g[2]+": "+q(g[5][t])+".",MP(TP[t]))}}});
  /* cofres del camino de niveles (cada 5 niveles) */
  if(typeof m.nc!="number")m.nc=Math.floor(c.level/5)*5;
  while(c.level>=m.nc+5){m.nc+=5;var pr=2e3*m.nc;c.coins+=pr;avisa('<span class="cofre236 abierto" aria-hidden="true"></span>',"¡Cofre del nivel "+m.nc+"!","Llegaste al nivel "+m.nc+" del camino.",MP(pr))}
  /* primera hora guiada */
  var g=m.guia;
  if(!g.ini){g.ini=1;g.p=0;(c.level>=4||(c.clasico.visitas|0)>40)&&(g.fin=1,g.vet=1)}
  if(!g.fin){while(g.p<GS.length&&GS[g.p][4]()){var st=GS[g.p];g.p++;c.coins+=2e3;fe(3,msg);avisa(SABIO,"Don Sabio: ¡muy bien!","Paso "+g.p+" de "+GS.length+": "+st[0]+".",MP(2e3),1)}
    if(g.p>=GS.length){g.fin=1;c.coins+=1e4;avisa(SABIO,"¡Terminaste la primera hora!","Don Sabio dice: «Ya conoces lo principal de Mitopía. Ahora el mundo es tuyo».",MP(1e4))}}
  msg.forEach(function(t){avisa(icoN("estrella"),"¡Subiste de nivel!",t,"")})
}

/* Tarjetitas de premio, abajo a la derecha (o abajo en el celular). No bloquean nada. */
function muestraAvisos(){
  if(!AV.length)return;var lst=AV.splice(0),max=innerWidth<640?3:4,box=p(".avisos236"),nueva=!box;
  /* si ya hay tarjetitas en pantalla, las nuevas se suman a la misma columna (no se enciman) */
  if(nueva){box=z.createElement("div");box.className="avisos236";box.setAttribute("role","status");box.setAttribute("aria-live","polite")}
  var ya=O(".aviso236",box).length,cab=Math.max(1,max-ya),i0=ya;
  var html=lst.slice(0,cab).map(function(a,i){return'<div class="aviso236" style="--i:'+(i0+i)+'"><span class="a236-ic">'+a.ic+"</span><div><b>"+b(a.t)+"</b><small>"+b(a.x)+"</small></div>"+(a.r?'<span class="a236-r">'+b(a.r)+"</span>":"")+'<button type="button" aria-label="Cerrar">×</button></div>'}).join("");
  lst.length>cab&&(html+='<a class="aviso236 mas" href="logros.html" style="--i:'+(i0+cab)+'">Y '+(lst.length-cab)+" premio"+(lst.length-cab===1?"":"s")+" más · ver mis logros</a>");
  var tmp=z.createElement("div");tmp.innerHTML=html;var nuevos=[].slice.call(tmp.children);nuevos.forEach(function(n){box.appendChild(n)});
  if(nueva){z.body.appendChild(box);var ab=p("#abajo");ab&&ab.offsetHeight&&(box.style.bottom=ab.offsetHeight+10+"px")}
  var quita=function(a){a.classList.add("fuera");setTimeout(function(){a.remove();box.children.length||box.remove()},260)};
  nuevos.forEach(function(a){var bt=p("button",a);bt&&bt.addEventListener("click",function(){quita(a)})});
  setTimeout(function(){nuevos.forEach(function(a,i){setTimeout(function(){quita(a)},i*500)})},7e3+lst.length*600)
}

/* Tarjeta de Don Sabio arriba de la página mientras dura la primera hora */
function tarjetaSabio(){
  var m=c.clasico.m236,g=m&&m.guia;if(!g||g.fin||g.oculta||_==="entrar"||_==="mando"||(_==="portada"&&!c.clasico.tour))return;
  var st=GS[g.p];if(!st)return;var cont=p("#contenido");if(!cont)return;
  var el=z.createElement("aside");el.className="sabio236";el.setAttribute("aria-label","Don Sabio te guía");
  el.innerHTML=SABIO+'<div><p class="s236-cab"><b>Don Sabio</b> · Tu primera hora en Mitopía · paso '+(g.p+1)+" de "+GS.length+"</p><h3>"+b(st[0])+"</h3><p>"+b(st[1])+'</p><p class="fila"><a class="btn chico verde-b" href="'+st[2]+'">'+b(st[3])+'</a><button type="button" class="chico gris">Ocultar la guía</button></p><p class="s236-pasos" aria-hidden="true">'+GS.map(function(s,i){return'<i class="'+(i<g.p?"hecho":i===g.p?"aqui":"")+'"></i>'}).join("")+"</p></div>";
  var tp=p(".titulo-pag",cont);tp?tp.parentNode.insertBefore(el,tp.nextSibling):cont.insertBefore(el,cont.firstChild);
  p("button",el).addEventListener("click",function(){g.oculta=1;Le();el.remove();se("Listo. Puedes volver a ver la guía en Misiones del día.")})
}

/* ---- páginas nuevas ---- */
function barra(v,n){var pc=Math.max(0,Math.min(100,Math.round(v/n*100)));return'<span class="barra236" role="meter" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+Math.min(v,n)+'"><i style="width:'+pc+'%"></i></span>'}
function entra(el,t){el.innerHTML='<p class="centro"><a href="entrar.html">Entra</a> para ver '+t+".</p>"}
M.misiones=function(){
  var a=p("#misiones-dyn");if(!a)return;if(!x)return entra(a,"tus misiones");
  var m=m236(),mi=m.mis,hechas=mi.l.filter(function(l){return l[3]}).length,man=new Date;man.setHours(24,0,0,0);
  var h1='<div class="mis236">'+mi.l.map(function(l){var o=poolDe(l[0]);if(!o)return"";var v=Math.max(0,Math.min(l[1],o[5](mi.b,m)));
    return'<div class="mision236'+(l[3]?" hecha":"")+'"><span class="m236-ic">'+icoN(o[2])+'</span><div class="m236-tx"><b>'+b(textoMision(o,l[1]))+"</b>"+barra(l[3]?l[1]:v,l[1])+'<small>'+(l[3]?l[1]:v)+" de "+l[1]+" · premio "+q(l[2])+' MP</small></div><span class="m236-acc">'+(l[3]?'<span class="etiq">✔ Cumplida</span>':'<a class="btn chico" href="'+o[3]+'">Ir</a>')+"</span></div>"}).join("")+"</div>";
  var cof='<div class="caja cofre-caja236"><div class="in"><span class="cofre236'+(mi.cofre?" abierto":"")+'" aria-hidden="true"></span><div><h3>'+(mi.cofre?"¡Cofre del día abierto!":"Cofre del día")+"</h3><p>"+(mi.cofre?"Te dio 10,000 MP y "+b((h.com[mi.com]||["una comida"])[0])+".":"Cumple las tres misiones y ábrelo: 10,000 MP y una comida sorpresa. Llevas "+hechas+" de 3.")+'</p><small class="nota">Mañana habrá misiones nuevas a la medianoche (Hora Mitopía). Si hoy no te da tiempo, no pasa nada: no se pierde nada.</small></div></div></div>';
  var sig=VS.filter(function(v){return v[0]>m.dias})[0];
  var sel='<div class="caja"><h2>'+icoN("calendario")+" Sellos de visita</h2><div class=\"in\"><p>Llevas <b>"+q(m.dias)+"</b> día"+(m.dias===1?"":"s")+" en Mitopía. Cada día que entras suma un sello, aunque no vengas seguido: <b>los sellos nunca se pierden</b>."+(sig?" Próximo regalo en el sello "+sig[0]+": "+q(sig[1])+" MP.":"")+'</p><ol class="sellos236">'+VS.map(function(v){var ok=m.dias>=v[0];return'<li class="'+(ok?"ok":"")+(sig&&sig[0]===v[0]?" sig":"")+'"><span>'+v[0]+"</span><small>"+(v[1]>=1e3?q(v[1]/1e3)+" mil":q(v[1]))+"</small></li>"}).join("")+"</ol></div></div>";
  var g=m.guia,gu='<div class="caja"><h2>'+icoN("libro")+" Primera hora con Don Sabio</h2><div class=\"in fila-sabio\">"+SABIO+"<div>"+(g.fin?"<p>"+(g.vet?"Ya conoces Mitopía de sobra, así que Don Sabio te deja explorar a tu aire.":"¡Terminaste la primera hora guiada!")+"</p>":"<p>Vas en el paso <b>"+(g.p+1)+" de "+GS.length+"</b>: "+b(GS[g.p][0])+".</p>"+(g.oculta?'<p><button type="button" class="chico verde-b" id="guia236">Mostrar la guía otra vez</button></p>':""))+'<ol class="pasos236">'+GS.map(function(s,i){return'<li class="'+(g.fin||i<g.p?"ok":"")+'">'+b(s[0])+"</li>"}).join("")+"</ol></div></div></div>";
  a.innerHTML='<p class="centro">'+(hechas===3?"¡Cumpliste todas las misiones de hoy! ":"Tres misiones nuevas cada día. ")+'Cada una da Mitopuntos y experiencia.</p>'+h1+cof+'<p class="centro fila"><a class="btn" href="logros.html">'+icoN("trofeo")+' Mis logros</a> <a class="btn" href="sabores.html">'+icoN("libro")+" Libro de sabores</a></p>"+sel+gu;
  var bg=p("#guia236");bg&&bg.addEventListener("click",function(){g.oculta=0;Le();location.reload()})
};
M.logros=function(){
  var a=p("#logros-dyn");if(!a)return;if(!x)return entra(a,"tus logros");
  var m=m236(),cu=[0,0,0];LG.forEach(function(g){for(var t=0;t<3;t++)m.log[g[0]+t]&&cu[t]++});
  var top='<div class="resumen236">'+[2,1,0].map(function(t){return'<div>'+medalla(t,"trofeo",52)+"<b>"+cu[t]+"</b><small>"+TIER[t]+"</small></div>"}).join("")+"</div>";
  var lst='<div class="logros236">'+LG.map(function(g){var v=g[4](),t=0;while(t<3&&m.log[g[0]+t])t++;var sig=t<3?g[5][t]:g[5][2];
    return'<div class="logro236'+(t?"":" nada")+'">'+medalla(t?t-1:-1,g[3],56)+'<div><b>'+b(g[1])+"</b><small>"+b(g[2])+"</small>"+(t<3?barra(v,sig)+'<small class="nota">'+q(Math.min(v,sig))+" / "+q(sig)+" para "+TIER[t].toLowerCase()+" ("+q(TP[t])+" MP)</small>":'<small class="nota oro236">¡Las tres medallas!</small>')+'<span class="t236">'+[0,1,2].map(function(i){return'<i class="t'+i+(m.log[g[0]+i]?" ok":"")+'" title="'+TIER[i]+": "+q(g[5][i])+'"></i>'}).join("")+"</span></div></div>"}).join("")+"</div>";
  var L=c.level,xp=c.xp|0,need=dt(),des=Math.max(1,L-1),nodos=[];for(var n=des;n<des+8;n++)nodos.push(n);
  var tit=function(n){var r="";Lr.forEach(function(e){e[0]===n&&(r=e[1])});return r};
  var cam='<div class="caja"><h2>'+icoN("estrella")+" Camino de niveles</h2><div class=\"in\"><p>Nivel <b>"+L+"</b> · "+b(Za())+". Te faltan <b>"+q(need-xp)+"</b> puntos de experiencia para el nivel "+(L+1)+".</p>"+barra(xp,need)+'<ol class="camino236">'+nodos.map(function(n){var c5=n%5===0,t=tit(n);return'<li class="'+(n<L?"ok":n===L?"aqui":"")+(c5?" cofre":"")+'"><span>'+n+"</span><small>"+(c5?"Cofre: "+q(2e3*n)+" MP":"+"+q(n*2e3)+" MP")+(t?"<br><b>"+b(t)+"</b>":"")+"</small></li>"}).join("")+'</ol><small class="nota">Ganas experiencia cuidando, comiendo, jugando y cumpliendo misiones. Cada nivel da Mitopuntos y cada 5 niveles hay un cofre.</small></div></div>';
  a.innerHTML=top+cam+'<h2 class="centro">Medallas</h2>'+lst+'<p class="centro"><a class="btn" href="avatares.html">'+icoN("feliz")+' Ver mis avatares</a> <a class="btn" href="misiones.html">'+icoN("calendario")+" Misiones del día</a></p>"
};
function pista(m){
  var rec=c.clasico.recetas||{},r=X("pista236"+D()+(x||"")),tengo=Object.keys(c.inv).filter(function(k){return c.inv[k]>0&&h.com[k]&&!(h.platoDe&&h.platoDe[k])}),todos=Object.keys(h.com).filter(function(k){return!(h.platoDe&&h.platoDe[k])&&h.com[k][5]>0});
  for(var tr=0;tr<60;tr++){var A1=tengo.length>1&&tr<40?tengo:todos,a1=A1[Math.floor(r()*A1.length)],a2=A1[Math.floor(r()*A1.length)];if(!a1||!a2||a1===a2)continue;var k=[a1,a2].sort().join("+");if(!rec[k])return[a1,a2,c.inv[a1]>0&&c.inv[a2]>0]}
  return null
}
M.sabores=function(){
  var a=p("#sabores-dyn");if(!a)return;if(!x)return entra(a,"tu libro de sabores");
  var m=m236(),ids=Object.keys(h.com).sort(function(i,j){return h.com[i][0]<h.com[j][0]?-1:1}),n=nSab(),T=ids.length,pi=pista(m);
  var g='<div class="sabores236" id="sab-lista">'+ids.map(function(id){var k=m.sab[id]|0;return'<div class="sabor236'+(k?"":" no")+'" data-p="'+(k?1:0)+'">'+K("com",id,64)+"<b>"+b(h.com[id][0])+"</b><small>"+(k?"Probado ×"+k:"Por probar")+"</small></div>"}).join("")+"</div>";
  var ps=pi?'<div class="caja pista236"><div class="in">'+'<img src="img/tenderos22/cafeteria-retrato.webp" width="80" height="80" alt="" class="sabio-cara"><div><h3>Pista del día de Misha</h3><p>«Prueba a mezclar <b>'+b(h.com[pi[0]][0])+"</b> con <b>"+b(h.com[pi[1]][0])+'</b> en la olla. Nadie te ha contado qué sale…»</p><p><a class="btn chico verde-b" href="cocina.html?pa='+pi[0]+"&pb="+pi[1]+'">'+(pi[2]?"¡Vamos a la Cocina!":"Ver la Cocina")+"</a>"+(pi[2]?"":' <small class="nota">Te falta alguno de los dos: búscalos en el Mercado.</small>')+"</p></div></div></div>":"";
  a.innerHTML='<p class="centro">Cada comida que le das a tu criatura queda anotada aquí. Llevas <b>'+n+"</b> de "+T+" sabores y <b>"+recetas()+"</b> recetas descubiertas en la Cocina.</p>"+barra(n,T)+ps+'<p class="centro filtros236" role="group" aria-label="Filtrar"><button type="button" class="chico azul" data-f="">Todos</button><button type="button" class="chico gris" data-f="1">Probados ('+n+')</button><button type="button" class="chico gris" data-f="0">Por probar ('+(T-n)+")</button></p>"+g+'<p class="centro"><a class="btn" href="cocina.html">'+icoN("plato")+' Ir a la Cocina</a> <a class="btn" href="mercado.html">'+icoN("bolsa")+" Ir al Mercado</a></p>";
  O(".filtros236 button",a).forEach(function(bt){bt.addEventListener("click",function(){O(".filtros236 button",a).forEach(function(o){o.classList.toggle("azul",o===bt);o.classList.toggle("gris",o!==bt)});var f=bt.getAttribute("data-f");O(".sabor236",a).forEach(function(s){s.hidden=!!f&&s.getAttribute("data-p")!==f})})})
};

/* ---- enganches con lo que ya existe ---- */
var c0=S.comer;S.comer=function(r,o){var i=c0(r,o);try{if(!i[1]){var m=m236(),id=r.get("comida");if(h.com[id]){var nuevo=!(m.sab[id]>0);m.sab[id]=(m.sab[id]|0)+1;nuevo&&(i[0]+=" ¡Sabor nuevo para tu libro! ("+nSab()+" de "+TOT()+")")}}}catch(e){}return i};
var k0=S.cocinar;S.cocinar=function(r,o){var i=k0(r,o);try{i[1]||(m236().ev.cocinar=(m236().ev.cocinar|0)+1)}catch(e){}return i};
var p0=S.comprar;S.comprar=function(r,o){var i=p0(r,o);try{i[1]||(m236().ev.comprar=(m236().ev.comprar|0)+1)}catch(e){}return i};
var kt0=kt;kt=function(){var r=kt0.apply(this,arguments);try{x&&c&&m236()}catch(e){}return r};
var Kn0=Kn;Kn=function(){try{x&&c&&revisa()}catch(e){console.error(e)}return Kn0()};
var xt0=xt;xt=function(){var n=xt0();try{x&&c&&c.clasico.m236&&c.clasico.m236.mis&&(n+=c.clasico.m236.mis.l.filter(function(l){return!l[3]}).length)}catch(e){}return n};
Ea.push(["fiel30","Corazón fiel (30 días en Mitopía)","celeste",function(a){return((a.clasico.m236||{}).dias|0)>=30}],["gourmet","Gourmet (50 sabores)","pompon",function(a){var s=(a.clasico.m236||{}).sab||{};return Object.keys(s).length>=50}],["misionero","Misionero (50 misiones)","pip",function(a){return((a.clasico.m236||{}).misTot|0)>=50}],["medallista","Medallista (5 medallas de oro)","zarpon",function(a){var l=(a.clasico.m236||{}).log||{},n=0;for(var k in l)/2$/.test(k)&&n++;return n>=5}]);
var md0=M.diarias;M.diarias=function(){md0();try{var t=p("#diarias-dyn table tr");if(x&&c&&t){var m=m236(),hh=m.mis.l.filter(function(l){return l[3]}).length,ok=hh>=m.mis.l.length;t.insertAdjacentHTML("afterend",'<tr class="fila236"><td class="c">'+icoN("estrella")+'</td><td><a href="misiones.html">Misiones del día</a><br><small class="nota">'+hh+" de "+m.mis.l.length+" cumplidas"+(m.mis.cofre?" · cofre abierto":" · cumple las 3 y abre el cofre")+'</small></td><td class="c">'+(ok?'<span class="etiq">✔ Hecho</span>':'<span class="etiq rosa">Pendiente</span>')+"</td></tr>")}}catch(e){console.error(e)}};
var mc0=M.cocina;M.cocina=function(){mc0();try{var pa=R.get("pa"),pb=R.get("pb"),f=p("#cocina-dyn form.fogon");if(f&&pa&&pb){var s1=p("select[name=a]",f),s2=p("select[name=b]",f);s1&&p('option[value="'+pa.replace(/[^\w-]/g,"")+'"]',s1)&&(s1.value=pa);s2&&p('option[value="'+pb.replace(/[^\w-]/g,"")+'"]',s2)&&(s2.value=pb)}var cj=p("#cocina-dyn");cj&&x&&cj.insertAdjacentHTML("beforeend",'<p class="centro"><a class="btn" href="sabores.html">'+icoN("libro")+" Libro de sabores y pista del día</a></p>")}catch(e){console.error(e)}};
var ee0=ee;ee=function(){ee0();try{if(x&&c){tarjetaSabio();muestraAvisos()}}catch(e){console.error(e)}};
window.MITOPIA_V236={m:function(){return c&&c.clasico&&c.clasico.m236},guarda:function(){return Le()},mp:function(){return c?c.coins:0},avisa:avisa,muestra:function(){muestraAvisos()}};
})();
