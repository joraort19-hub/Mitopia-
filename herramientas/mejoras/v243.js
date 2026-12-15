/* v24.3 · Muebles de autor de JROV en un Cuarto nuevo (techo, repisa, piso y tapete), puestos de las
   9 tierras con los objetos de las regiones viejas y las reliquias del misterio del Gran Árbol.
   Se inyecta dentro del IIFE de portal.js (tierras.py, paso 19). */
var MB243=__MB243__,REL243=__REL243__,N243ART=__N243ART__;
N243ART.forEach(function(i){N24ART[i]=1});
var P243=function(t){var L=[],k,a=h.acc||{};for(k in a)a[k][6]==="t:"+t&&L.push(k);L.sort();var r=X("puesto"+t+D()),o=[];for(var i=0;i<12&&L.length;i++)o.push(L.splice(Math.floor(r()*L.length),1)[0]);return o};
(function(){
var ico=function(n){return'<i class="ic ic-'+n+'" aria-hidden="true"></i>'};
var caja=function(t,ic,cl){return'<div class="caja '+(cl||"")+'"><h2>'+(ic?ico(ic)+" ":"")+t+'</h2><div class="in">'};
var AVS=function(ic,t,tx,r){try{window.MITOPIA_V236.avisa(ic,t,tx,r)}catch(e){}};
var TN=function(t){var v=$tt[t];return t==="isla"?"Isla del Gran Árbol":typeof v=="string"?v:v&&v[0]||t};
var MBI={};MB243.forEach(function(m){MBI[m[0]]=m});
/* ---------- Cuarto ---------- */
/* lugares: [izq %, abajo %, alto %, tipo, capa]; techo cuelga desde arriba */
var LUG=[[19,0,30,"techo",3],[50,0,22,"techo",3],[81,0,30,"techo",3],
  [40.5,56,15,"repisa",3],[50,56,15,"repisa",3],[59.5,56,15,"repisa",3],
  [9,31,38,"piso",2],[25,31,38,"piso",2],[75,31,38,"piso",2],[91,31,38,"piso",2],
  [10,2,44,"piso",6],[28,2,44,"piso",6],[72,2,44,"piso",6],[90,2,44,"piso",6],
  [50,4,0,"tapete",1]];
var cu=function(){var k=c.clasico;return k.cuarto=k.cuarto||{}};
var ocupado=function(i,menos){var q=cu();for(var k in q)if(MBI[k]&&k!==menos&&q[k]===i+1)return!0;return!1};
var libre=function(tipo,desde,menos){for(var i=desde;i<LUG.length;i++)if((LUG[i][3]===tipo||tipo==="repisa"&&LUG[i][3]==="piso")&&!ocupado(i,menos))return i;return-1};
var hoyAutor=function(){var L=MB243.filter(function(m){return m[5]==="au"}),r=X("autor"+D()),maestra=r()<.25,o=[];
  L=L.filter(function(m){return maestra||m[2]<6e5});for(var i=0;i<6&&L.length;i++)o.push(L.splice(Math.floor(r()*L.length),1)[0][0]);return o};
var arte=function(id){return"img/objetos/arte/"+id+".webp"};
var pieza=function(m,v){var L=LUG[v-1];if(!L)return"";var e=m[4],asp=m[7],H,st;
  if(L[3]==="repisa")H=L[2]*Math.min(1.1,Math.max(.85,e/.62));else if(L[3]==="techo")H=L[2]*Math.min(1.1,e/.8);else H=L[2]*Math.max(.55,e);
  if(L[3]==="tapete"){st="left:50%;bottom:"+L[1]+"%;width:44%"}
  else{var w=H*asp*.5,mx=L[3]==="repisa"?8.6:L[3]==="techo"?16:L[4]>5?17:15;w>mx&&(H=H*mx/w);st="left:"+L[0]+"%;"+(L[3]==="techo"?"top:0":"bottom:"+L[1]+"%")+";height:"+H.toFixed(1)+"%"}
  return'<a class="mb24 t-'+L[3]+'" style="'+st+";z-index:"+L[4]+'" href="cuarto.html?accion=mover&id='+m[0]+'" title="'+b(m[1])+': tócalo para moverlo"><img src="'+arte(m[0])+'" alt="'+b(m[1])+'" loading="lazy" decoding="async"></a>'};
var tarjeta=function(m,cq,hoy){var v=cq[m[0]],tiene=v!==void 0,dis=m[5]==="au"&&!tiene&&hoy.indexOf(m[0])<0;
  return'<div class="tarjeta mb24c'+(m[5]==="au"?" autor":"")+'"><div class="marco-obj"><img src="'+arte(m[0])+'" alt="" loading="lazy" decoding="async"></div><b>'+b(m[1])+"</b><small>"+b(m[6])+"</small>"+
  (tiene?"<small>"+(v?"En el cuarto":"Guardado")+'</small><a class="btn chico" href="cuarto.html?accion=mover&id='+m[0]+'">'+(v?"Mover":"Sacar")+"</a>"+(v?'<a class="btn chico" href="cuarto.html?accion=guardar243&id='+m[0]+'">Guardar</a>':""):
  '<span class="precio">'+q(m[2])+' MP</span>'+(dis?'<small class="nota">Hoy no está</small>':'<a class="btn chico verde-b" href="cuarto.html?accion=mueble&id='+m[0]+'">Comprar</a>'))+"</div>"};
var mOld=S.mueble,vOld=S.mover;
S.mueble=function(a,e){var id=a.get("id"),m=MBI[id];if(!m)return et.some(function(r){return r[0]===id})?["Ese mueble ya no se vende: ahora la mueblería tiene muebles de autor.",1]:mOld(a,e);var cq=cu();
  if(cq[id]!==void 0)return["Ya tienes "+m[1].toLowerCase()+".",1];
  if(m[5]==="au"&&hoyAutor().indexOf(id)<0)return["Esa pieza de autor no está hoy en la mueblería. Las piezas cambian cada día.",1];
  if(c.coins<m[2])return["Te faltan "+q(m[2]-c.coins)+" Mitopuntos para "+m[1].toLowerCase()+".",1];
  c.coins-=m[2];var i=libre(m[3],0,id);cq[id]=i+1;fe(m[5]==="au"?6:3,e);
  m[5]==="au"&&AVS(ico("casa"),"¡Pieza de autor!",m[1]+" ya es tuya.","");
  return["Compraste "+m[1].toLowerCase()+". "+(i<0?"No había lugar libre: quedó guardado.":"Ya está en el cuarto: tócalo para cambiarlo de lugar.")]};
S.mover=function(a,e){var id=a.get("id"),m=MBI[id];if(!m)return["Ese mueble ya no existe.",1];var cq=cu();if(cq[id]===void 0)return["Primero compra ese mueble.",1];
  var i=libre(m[3],cq[id]|0,id);if(i<0&&!cq[id]){i=libre(m[3],0,id);if(i<0)return["No queda lugar para ese mueble: guarda otro primero.",1]}
  cq[id]=i+1;return[i<0?"Guardaste "+m[1].toLowerCase()+".":"Lo cambiaste de lugar."]};
S.guardar243=function(a){var id=a.get("id"),cq=cu();if(!MBI[id]||cq[id]===void 0)return["Ese mueble no es tuyo.",1];cq[id]=0;return["Guardaste "+MBI[id][1].toLowerCase()+"."]};
var retira=function(){if(!x||!c||!c.clasico)return;var cq=cu(),dev=0,n=0;et.forEach(function(r){cq[r[0]]!==void 0&&(dev+=r[2],n++,delete cq[r[0]])});
  if(n){c.coins+=dev;Le();AVS(ico("casa"),"Muebles nuevos de autor","Retiramos los "+n+" muebles del diseño anterior y te devolvimos lo que costaron.","+"+q(dev)+" MP")}};
M.cuarto=function(){var a=p("#cuarto-dyn");if(!a)return;retira();if(!x||!c.pets.length){a.innerHTML="<p>"+(x?'<a href="adoptar.html">Adopta una criatura</a>':'<a href="entrar.html">Entra</a>')+" para decorar su cuarto.</p>";return}
  var cq=cu(),t=xe(),n=c.pets[t],hoy=hoyAutor(),tuyos=MB243.filter(function(m){return cq[m[0]]!==void 0});
  var cuarto='<div class="cuarto cuarto243" role="img" aria-label="Cuarto de '+b(n.name)+'"><i class="repisa243" aria-hidden="true"></i>'+
    tuyos.map(function(m){return cq[m[0]]?pieza(m,cq[m[0]]):""}).join("")+'<span class="hab">'+ne(t,150,n.name)+"</span></div>";
  var mb=MB243.filter(function(m){return m[5]==="mb"}),au=MB243.filter(function(m){return m[5]==="au"});
  var hoyL=au.filter(function(m){return hoy.indexOf(m[0])>=0}),autTuyas=au.filter(function(m){return cq[m[0]]!==void 0&&hoy.indexOf(m[0])<0});
  a.innerHTML=cuarto+'<p class="nota centro">Toca un mueble para cambiarlo de lugar: las lámparas cuelgan del techo, lo pequeño va en la repisa y el tapete bajo tu criatura.</p>'+
    caja("Muebles de autor · hoy","estrella","autor243")+'<p>Piezas únicas dibujadas por JROV: casa de autor, autómatas, alta cocina e instrumentos. <b>Cambian cada día</b> y las tres piezas maestras casi nunca salen.</p><div class="tarjetas">'+hoyL.map(function(m){return tarjeta(m,cq,hoy)}).join("")+"</div>"+
    (autTuyas.length?'<h3 class="sub243">Tus piezas de autor</h3><div class="tarjetas">'+autTuyas.map(function(m){return tarjeta(m,cq,hoy)}).join("")+"</div>":"")+"</div></div>"+
    caja("Mueblería","casa")+'<div class="tarjetas">'+mb.map(function(m){return tarjeta(m,cq,hoy)}).join("")+"</div></div></div>";
  ke()};
Qr=function(a,e){return'<div class="cuarto cuarto243"><i class="repisa243" aria-hidden="true"></i>'+MB243.map(function(m){return a[m[0]]?pieza(m,a[m[0]]).replace("<a ","<span ").replace(/ href="[^"]*"/,"").replace(/ title="[^"]*"/,"").replace("</a>","</span>"):""}).join("")+'<span class="hab">'+e+"</span></div>"};
/* ---------- Puestos de las tierras ---------- */
Ca.puesto=1;
M.puesto=function(){var a=p("#puesto-dyn");if(!a)return;if(!M.puesto.ok){gr().then(function(){M.puesto.ok=1;M.puesto();Aa()});return}
  var t=R.get("t")||"isla";$tt[t]||t==="isla"||(t="isla");var nom=TN(t),L=P243(t),tot=0,k;for(k in h.acc)h.acc[k][6]==="t:"+t&&tot++;
  var h1=p("h1");h1&&(h1.textContent="Puesto de "+nom);document.title="Puesto de "+nom+" · Mitopía";
  a.innerHTML='<div class="resumen"><span>Hoy trae <b>'+L.length+"</b> de los "+tot+" objetos de "+b(nom)+" · surtido del "+new Date().toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"})+'</span><a class="btn chico" href="'+$tp(t)+'">Volver a '+b(nom)+"</a></div>"+
    '<div class="tarjetas">'+L.map(function(id){return St("acc",id,"t:"+t,h.acc[id][2])}).join("")+"</div>"+
    '<p class="nota centro">Cada tierra tiene su puesto con sus propios objetos. El surtido cambia cada día y de lo más raro llega uno solo.</p>'+
    '<div class="puestos243">'+["isla"].concat(Object.keys($tt).filter(function(z){return z!=="isla"})).map(function(z){return'<a class="btn'+(z===t?" verde-b":"")+'" href="puesto.html?t='+z+'">'+b(TN(z))+"</a>"}).join("")+"</div>"};
/* ---------- Reliquias del Gran Árbol ---------- */
var relCond=function(k){try{var V=window.MITOPIA_V240,m=V.m(),hz=(c.clasico.m237||{}).hz||{};
  if(k==="fin")return!!m.mis.fin;if(k==="hz")return Object.keys(hz).length>=30;if(k==="col")return V.pcCol(V.coleccionL())>=60;return!!m.mis[+k.slice(1)]}catch(e){return!1}};
var REL_TX={c0:"resolver el capítulo 1",c1:"resolver el capítulo 2",c2:"resolver el capítulo 3",c3:"resolver el capítulo 4",fin:"plantar la semilla dorada",hz:"encontrar los 30 secretos",col:"llegar al 60 % de la Gran Colección"};
var revisaRel=function(){if(!x||!c||!c.owned||!h.acc)return;var nuevos=[];for(var id in REL243)h.acc[id]&&c.owned.indexOf(id)<0&&relCond(REL243[id])&&(c.owned.push(id),nuevos.push(id));
  nuevos.length&&(Le(),nuevos.forEach(function(id){AVS(ico("arbol"),"Reliquia del Gran Árbol",h.acc[id][0]+": la ganaste por "+REL_TX[REL243[id]]+". Ya está en tu vestidor.","")}))};
window.MITOPIA_V243={reliquias:revisaRel,relTx:REL_TX,REL:REL243,puesto:P243,autor:hoyAutor};
var mis0=M.misterio;M.misterio&&(M.misterio=function(){revisaRel();mis0.apply(this,arguments);var el=p("#misterio-dyn");if(el&&!p(".rel243",el)){var tiene=0,ORD=["c0","c1","c2","c3","fin","hz","col"],ls=Object.keys(REL243).sort(function(u,v){return ORD.indexOf(REL243[u])-ORD.indexOf(REL243[v])}).map(function(id){var o=h.acc&&h.acc[id];if(!o)return"";var si=c&&c.owned&&c.owned.indexOf(id)>=0;si&&tiene++;
  return'<div class="tarjeta'+(si?"":" bloq243")+'"><div class="marco-obj">'+K("acc",id,76)+"</div><b>"+b(o[0])+"</b><small>"+(si?"¡Es tuya!":"Se gana al "+REL_TX[REL243[id]])+"</small></div>"}).join("");
  el.insertAdjacentHTML("beforeend",'<div class="caja rel243"><h2>'+ico("arbol")+" Reliquias del Gran Árbol ("+tiene+' de 10)</h2><div class="in"><p>Diez objetos únicos que no se venden en ninguna tienda: cada uno llega cuando avanzas en el misterio.</p><div class="tarjetas">'+ls+"</div></div></div>")}});
var ini=function(){try{revisaRel();retira()}catch(e){}};z.readyState==="loading"?z.addEventListener("DOMContentLoaded",function(){setTimeout(ini,400)}):setTimeout(ini,400);
})();
