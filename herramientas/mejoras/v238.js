/* v23.8 · Imagen: mapas con vida, clima y noche por tierra, zoom al entrar a cada tierra, tenderos y criatura
   con movimiento, carta de objeto nuevo con brillo por rareza, ambiente sonoro por tierra (con botón), identidad
   de cada tierra, botones que se sienten y mochila en cuadrícula para el celular. Paso 14 de tierras.py. */
(function(){
var quieto=function(){return $||matchMedia("(prefers-reduced-motion: reduce)").matches};
/* ---------- datos de cada tierra ---------- */
var TI={
  isla:{c:"#3fae5a",amb:"hojas",snd:"bosque",cl:[["sol","Soleado"],["brisa","Brisa de hojas"],["lluvia","Lluvia tibia"],["arcoiris","Arcoíris sobre el Gran Árbol"]]},
  aurora:{c:"#4aa8e0",amb:"nieve",snd:"viento",cl:[["nieve","Nevada suave"],["aurora","Aurora boreal"],["despejado","Frío y despejado"],["ventisca","Ventisca"]]},
  caldera:{c:"#e0703a",amb:"chispas",snd:"forja",cl:[["chispas","Lluvia de chispas"],["vapor","Vapor tibio"],["calma","Calma en la mina"]]},
  coralina:{c:"#22a9c0",amb:"burbujas",snd:"mar",cl:[["corriente","Corriente suave"],["marea","Marea alta"],["claro","Agua clara"]]},
  cempasuchil:{c:"#f28a1c",amb:"petalos",snd:"campanas",cl:[["petalos","Lluvia de pétalos"],["velas","Luz de velas"],["fresco","Fresco de otoño"]]},
  draco:{c:"#7b5cd6",amb:"brasas",snd:"viento",cl:[["tormenta","Tormenta lejana"],["niebla","Niebla del castillo"],["despejado","Cielo despejado"]]},
  dulce:{c:"#ff6fa5",amb:"chispitas",snd:"caja",cl:[["azucar","Nevada de azúcar"],["sol","Sol de caramelo"],["algodon","Nubes de algodón"]]},
  heroes:{c:"#3a6fd8",amb:"confeti",snd:"plaza",cl:[["sol","Soleado"],["viento","Viento de capas"],["fiesta","Día de desfile"]]},
  oasis:{c:"#d9a640",amb:"arena",snd:"viento",cl:[["calor","Calor de mediodía"],["arena","Viento de arena"],["espejismo","Espejismos"]]},
  central:{c:"#5b7fd6",amb:"nubes",snd:"bosque",cl:[["sol","Cielo despejado"],["nubes","Nubes viajeras"],["arcoiris","Arcoíris"]]}
};
var JT={vuelohada:"isla",memoplaza:"isla",rebotecoco:"isla",trineo:"aurora",patinaje:"aurora",juguetes:"aurora",lava:"caldera",vagoneta:"caldera",meteoritos:"caldera",nado:"coralina",coro:"coralina",rebotelago:"coralina",calaveritas:"cempasuchil",fantasmas:"cempasuchil",espiritus:"cempasuchil",guardianes:"draco",ascenso:"draco",luciernagas:"draco",petalos:"dulce",ritmo:"dulce",torre:"dulce",pelota:"heroes",saltos:"heroes",coco:"heroes",memorama:"oasis",asteroides:"oasis",dunas:"oasis"};
function tierra(){return _==="mapa"?"central":$ti?$ti:_==="juego"&&JT[A]?JT[A]:""}
function climaDe(k){var t=TI[k];if(!t)return null;var r=X("clima238"+D()+k)();return t.cl[Math.floor(r*t.cl.length)]}
function esNoche(){var hh=new Date().getHours();return ge||hh>=20||hh<6}
var NOMBRE=function(k){return k==="central"?"Mitopía Central":$tt[k]||""};

/* ---------- mapas con vida ---------- */
var PART={hojas:["hoja",14,"cae"],nieve:["copo",26,"cae"],chispas:["chispa",18,"sube"],burbujas:["burbuja",18,"sube"],petalos:["petalo",18,"cae"],brasas:["chispa",14,"sube"],chispitas:["brillo",16,"flota"],confeti:["confeti",20,"cae"],arena:["grano",22,"lado"],nubes:["brillo",8,"flota"]};
var POR_CLIMA={lluvia:["gota",34,"lluvia"],ventisca:["copo",44,"lado"],azucar:["copo",28,"cae"],arena:["grano",40,"lado"],petalos:["petalo",28,"cae"],chispas:["chispa",28,"sube"],fiesta:["confeti",30,"cae"]};
function vida(mp,k){
  if(mp.querySelector(".vida238"))return;var t=TI[k],cl=climaDe(k),r=X("vida238"+k),q0=quieto();
  var capa=z.createElement("div");capa.className="vida238 a-"+t.amb+" c-"+cl[0];capa.setAttribute("aria-hidden","true");var hh='<b class="marco238"></b>';
  /* sombras de nubes */
  if(k!=="coralina"&&k!=="caldera")for(var i=0;i<3;i++)hh+='<b class="nube238" style="top:'+(4+r()*30).toFixed(1)+"%;--d:"+(70+r()*60).toFixed(0)+"s;--r:-"+(r()*90).toFixed(0)+"s;--s:"+(.7+r()*.8).toFixed(2)+'"></b>';
  /* partículas del ambiente o del clima */
  var p=POR_CLIMA[cl[0]]||PART[t.amb],n=q0?Math.min(6,p[1]):p[1];
  for(var j=0;j<n;j++)hh+='<i class="p238 '+p[0]+" m-"+p[2]+'" style="left:'+(r()*100).toFixed(1)+"%;top:"+(p[2]==="flota"||p[2]==="lado"?(r()*90).toFixed(1)+"%":"")+";--d:"+(4+r()*7).toFixed(1)+"s;--r:-"+(r()*10).toFixed(1)+"s;--x:"+Math.round(r()*80-40)+"px;--e:"+(.6+r()*.8).toFixed(2)+'"></i>';
  /* efectos especiales */
  if(cl[0]==="aurora")hh+='<b class="aurora238"></b>';
  if(cl[0]==="arcoiris")hh+='<b class="arco238"></b>';
  if(cl[0]==="niebla"||cl[0]==="vapor"||cl[0]==="espejismo")hh+='<b class="niebla238"></b>';
  if(cl[0]==="tormenta")hh+='<b class="rayo238"></b>';
  if(k==="coralina"||cl[0]==="marea"||cl[0]==="corriente")hh+='<b class="rayos-luz238"></b>';
  /* noche: tinte y lucecitas en las ventanas */
  var img=mp.querySelector("img"),yaNoche=img&&/-n[.-]/.test(img.currentSrc||img.src||"");
  if(esNoche()&&!yaNoche){mp.classList.add("noche238");for(var w=0;w<16;w++)hh+='<i class="luz238" style="left:'+(6+r()*88).toFixed(1)+"%;top:"+(25+r()*65).toFixed(1)+"%;--d:"+(2+r()*4).toFixed(1)+'s"></i>'}
  capa.innerHTML=hh;mp.appendChild(capa);
  /* letrero del clima debajo del mapa */
  var ch=z.createElement("p");ch.className="clima238";ch.innerHTML='<i class="ic ic-'+(esNoche()?"luna":cl[0]==="lluvia"?"gota":cl[0]==="nieve"||cl[0]==="azucar"||cl[0]==="ventisca"?"nube":"sol")+'" aria-hidden="true"></i> Hoy en '+b(NOMBRE(k))+": <b>"+b(cl[1])+"</b>"+(esNoche()?" · de noche":"");mp.insertAdjacentElement("afterend",ch)
}

/* ---------- zoom al entrar a un lugar del mapa ---------- */
function zoom(){
  O(".mapa").forEach(function(mp){
    mp.addEventListener("click",function(ev){
      var a=ev.target.closest&&ev.target.closest("area[href]");if(!a||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button||quieto())return;
      var href=a.getAttribute("href");if(!href||href.charAt(0)==="#"||/accion=/.test(href))return;
      ev.preventDefault();var bx=mp.getBoundingClientRect(),px=(ev.clientX-bx.left)/bx.width*100,py=(ev.clientY-bx.top)/bx.height*100;
      mp.style.setProperty("--zx",px.toFixed(1)+"%");mp.style.setProperty("--zy",py.toFixed(1)+"%");mp.classList.add("zoom238");
      try{sessionStorage.setItem("mitopia_zoom",String(Date.now()))}catch(e){}
      setTimeout(function(){location.href=href},430)
    })
  });
  try{var t=+sessionStorage.getItem("mitopia_zoom");sessionStorage.removeItem("mitopia_zoom");if(t&&Date.now()-t<4e3&&!quieto()){var mp=p(".mapa");mp?mp.classList.add("llega238"):p("#contenido")&&p("#contenido").classList.add("llega238")}}catch(e){}
}

/* ---------- carta de objeto nuevo con brillo por rareza ---------- */
var RZN=["Común","Poco común","Raro","Muy raro","Legendario"];
function rareza(t,id){
  if(t==="acc"){var a=(h.acc||{})[id];if(!a)return 0;var s=String(a[3]||"");return/Legend|nico/.test(s)?4:/Muy raro|Súper|Mega|Ultra|Mágico/.test(s)?3:/Raro/.test(s)?2:/Poco/.test(s)?1:0}
  if(t==="com"){var j=Ja(id);if(j)return Math.min(4,j.tier);var pr=(h.com[id]||[])[5]|0;return pr>=4e3?2:pr>=3e3?1:0}
  if(t==="pin"){var pp=((h.pin||{})[id]||[])[1]|0;return pp>=3e5?4:pp>=15e4?3:pp>=6e4?2:pp>=2e4?1:0}
  return 0
}
function brilla(n){
  var d=O(".dlg").pop();if(!d)return;var cj=p(".dlg-caja",d);if(!cj||cj.classList.contains("rz238"))return;cj.classList.add("rz238","r"+n);
  var cu=p(".dlg-cuerpo",d),obj=p(".bolsa,.marco-obj",cu);obj&&obj.insertAdjacentHTML("afterbegin",'<span class="rayos238" aria-hidden="true"></span>');
  cu&&cu.insertAdjacentHTML("afterbegin",'<span class="etq-rz238 r'+n+'">'+RZN[n]+"</span>");
  if(n>=3&&!quieto()){var cf="";for(var i=0;i<24;i++)cf+='<i style="left:'+(Math.random()*100).toFixed(1)+"%;--d:"+(1.2+Math.random()*1.4).toFixed(2)+"s;--r:"+(Math.random()*.6).toFixed(2)+"s;--h:"+Math.floor(Math.random()*360)+'"></i>';cj.insertAdjacentHTML("beforeend",'<span class="confeti238" aria-hidden="true">'+cf+"</span>")}
  try{if(Ye.ok()&&Ye.ctx()){var sc=[523,659,784,1047,1319];for(var k=0;k<=n;k++)Ye.nota(sc[k],k*.09,.35,"triangle",.06)}}catch(e){}
}
var va0=va;va=function(t,id){va0(t,id);try{brilla(rareza(t,id))}catch(e){}};
var wn0=Wn;Wn=function(id){wn0(id);try{brilla(rareza("com",id))}catch(e){}};

/* ---------- ambiente sonoro por tierra ---------- */
var AMB={on:!1,fuentes:[],tim:[]};
function ambPref(){return ae().ambiente===!0}
function ruidoLoop(ctx,tipo,fr,q,g){var n=ctx.sampleRate*2,bf=ctx.createBuffer(1,n,ctx.sampleRate),d=bf.getChannelData(0),last=0;for(var i=0;i<n;i++){var w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=tipo==="cafe"?last*3.5:w}var s=ctx.createBufferSource();s.buffer=bf;s.loop=!0;var f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=fr;f.Q.value=q||.7;var gn=ctx.createGain();gn.gain.value=g;s.connect(f);f.connect(gn);gn.connect(Ye.m);s.start();AMB.fuentes.push(s);return gn}
function lfo(ctx,param,base,amp,hz){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;g.gain.value=amp;o.connect(g);g.connect(param);param.value=base;o.start();AMB.fuentes.push(o)}
function cada(fn,min,max){var t=function(){if(!AMB.on)return;fn();AMB.tim.push(setTimeout(t,min+Math.random()*(max-min)))};AMB.tim.push(setTimeout(t,800+Math.random()*min))}
var PENTA=[523,587,659,784,880,1047];
function ambArranca(k){
  var ctx=Ye.ctx();if(!ctx||AMB.on)return;ctx.state==="suspended"&&ctx.resume();AMB.on=!0;var s=(TI[k]||TI.isla).snd;
  if(s==="viento"){var g=ruidoLoop(ctx,"cafe",500,.8,.05);lfo(ctx,g.gain,.05,.03,.08)}
  if(s==="mar"){var g2=ruidoLoop(ctx,"blanco",650,.6,.035);lfo(ctx,g2.gain,.035,.03,.11)}
  if(s==="bosque"||s==="plaza"){ruidoLoop(ctx,"cafe",s==="plaza"?900:380,.6,s==="plaza"?.035:.02);cada(function(){var f=2200+Math.random()*1800,o=ctx.createOscillator(),gg=ctx.createGain(),t0=ctx.currentTime;o.type="sine";o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*1.35,t0+.08);o.frequency.exponentialRampToValueAtTime(f*.9,t0+.16);gg.gain.setValueAtTime(0,t0);gg.gain.linearRampToValueAtTime(.025,t0+.02);gg.gain.exponentialRampToValueAtTime(1e-4,t0+.22);o.connect(gg);gg.connect(Ye.m);o.start(t0);o.stop(t0+.25)},2500,7e3)}
  if(s==="forja"){ruidoLoop(ctx,"cafe",160,.9,.06);cada(function(){Ye.nota(1180+Math.random()*300,0,.25,"triangle",.03);Ye.nota(2360,.01,.12,"sine",.012)},3e3,7e3)}
  if(s==="campanas"){ruidoLoop(ctx,"cafe",300,.6,.015);cada(function(){var f=PENTA[Math.floor(Math.random()*PENTA.length)]/2;Ye.nota(f,0,2.2,"sine",.03);Ye.nota(f*2.01,0,1.4,"sine",.012)},3e3,6e3)}
  if(s==="caja"){cada(function(){var f=PENTA[Math.floor(Math.random()*PENTA.length)]*2;Ye.nota(f,0,.9,"triangle",.022)},1400,3200)}
}
function ambPara(){AMB.on=!1;AMB.tim.forEach(clearTimeout);AMB.tim=[];AMB.fuentes.forEach(function(s){try{s.stop()}catch(e){}try{s.disconnect()}catch(e){}});AMB.fuentes=[]}
function botonAmbiente(k){
  if(!Ye.ok()||!(window.AudioContext||window.webkitAudioContext))return;
  var bt=z.createElement("button");bt.type="button";bt.className="amb238";var pinta=function(){var on=ambPref();bt.classList.toggle("on",on);bt.setAttribute("aria-pressed",on?"true":"false");bt.innerHTML='<span aria-hidden="true">'+(on?"🔊":"🔈")+"</span> Ambiente"+(on?"":" (apagado)")};pinta();
  bt.addEventListener("click",function(){var o=ae();o.ambiente=!ambPref();T.set("mitopia_pref",o);pinta();o.ambiente?ambArranca(k):ambPara()});
  z.body.appendChild(bt);var ab=p("#abajo");ab&&ab.offsetHeight&&(bt.style.bottom=ab.offsetHeight+10+"px");
  if(ambPref())z.addEventListener("pointerdown",function(){ambArranca(k)},{once:!0,passive:!0})
}

/* ---------- mochila en cuadrícula ---------- */
var mo0=M.mochila;M.mochila=function(){mo0();try{
  var a=p("#mochila-dyn"),sel=a&&p("select[name=comida]",a);if(!a||!sel||!x)return;
  var ids=Object.keys(c.inv).filter(function(o){return h.com[o]&&c.inv[o]>0}).sort(function(o,i){return h.com[o][0].localeCompare(h.com[i][0],"es")});if(!ids.length)return;
  var e=c.pets.length?xe():-1,fav=null;try{fav=window.MITOPIA_V237&&MITOPIA_V237.gustos(e);fav=fav&&c.pets[e]&&((c.pets[e].vinN|0)>=1||c.pets[e].favVista)?fav.com:null}catch(_e){}
  var grid='<div class="caja mochila238"><h2><i class="ic ic-mochila" aria-hidden="true"></i> Tu mochila</h2><div class="in"><div class="fila m238-filtros" role="group" aria-label="Filtrar"><button type="button" class="chico azul" data-f="">Todo ('+ids.length+')</button><button type="button" class="chico gris" data-f="com">Comida</button><button type="button" class="chico gris" data-f="pz">Pedazos</button>'+(fav&&c.inv[fav]>0?'<button type="button" class="chico gris" data-f="fav">★ Su favorita</button>':"")+'<input type="search" class="m238-busca" placeholder="Buscar…" aria-label="Buscar en la mochila"></div><div class="m238-grid">'+ids.map(function(o){var k=o.indexOf("pz_")===0?"pz":"com";return'<button type="button" class="m238-it" data-id="'+b(o)+'" data-k="'+k+(o===fav?" fav":"")+'" data-n="'+b(h.com[o][0].toLowerCase())+'" aria-label="'+b(h.com[o][0])+'">'+K("com",o,56)+'<b class="m238-n">×'+c.inv[o]+"</b><small>"+b(h.com[o][0])+"</small>"+(o===fav?'<i class="m238-fav" aria-label="Su favorita">★</i>':"")+"</button>"}).join("")+'</div><p class="m238-accion" hidden></p></div></div>';
  var caja=sel.closest(".caja");caja?caja.insertAdjacentHTML("beforebegin",grid):a.insertAdjacentHTML("afterbegin",grid);
  var g=p(".mochila238",a),acc=p(".m238-accion",g),f="",qq="";
  var filtra=function(){O(".m238-it",g).forEach(function(it){var k=it.getAttribute("data-k");it.hidden=!!(f&&(f==="fav"?k.indexOf("fav")<0:k.indexOf(f)!==0))||!!(qq&&it.getAttribute("data-n").indexOf(qq)<0)})};
  O(".m238-filtros button",g).forEach(function(bt){bt.addEventListener("click",function(){f=bt.getAttribute("data-f");O(".m238-filtros button",g).forEach(function(o){o.classList.toggle("azul",o===bt);o.classList.toggle("gris",o!==bt)});filtra()})});
  p(".m238-busca",g).addEventListener("input",function(){qq=this.value.trim().toLowerCase();filtra()});
  O(".m238-it",g).forEach(function(it){it.addEventListener("click",function(){var id=it.getAttribute("data-id");O(".m238-it",g).forEach(function(o){o.classList.toggle("elegido",o===it)});sel.value=id;
    acc.hidden=!1;acc.innerHTML=e>=0?'<a class="btn verde-b" href="mochila.html?accion=comer&i='+e+"&comida="+encodeURIComponent(id)+'">Darle '+b(h.com[id][0])+" a "+b(c.pets[e].name)+"</a>":'<a class="btn" href="adoptar.html">Adopta una criatura para darle de comer</a>'})})
}catch(e){console.error(e)}};

/* ---------- arranque ---------- */
var ee0=ee;ee=function(){ee0();try{
  var k=tierra();k&&(U.dataset.tierra=k,U.style.setProperty("--t238",TI[k].c));
  if((_==="isla"||_==="ciudad"||_==="mapa")&&k){var mp=p(".mapa");mp&&vida(mp,k);zoom();botonAmbiente(k)}
  else{try{var t=+sessionStorage.getItem("mitopia_zoom");t&&Date.now()-t<4e3&&!quieto()&&p("#contenido")&&p("#contenido").classList.add("llega238");sessionStorage.removeItem("mitopia_zoom")}catch(e){}}
}catch(e){console.error(e)}};
window.MITOPIA_V238={clima:climaDe,rareza:rareza,tierra:tierra,amb:function(){return AMB.on}};
})();
