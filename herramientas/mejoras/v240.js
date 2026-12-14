/* v24.0 · Mundo vivo: fama en cada tierra con su hora dorada, visitantes que pasan por los mapas,
   noches especiales (luna llena, lluvias de estrellas, solsticios), calendario de fiestas, el misterio
   del Gran Árbol, clubes del barrio (en línea), la Gran Colección con tu estatua en la Plaza y la app
   instalable con QR. Se inyecta dentro del IIFE de portal.js (tierras.py, paso 16). */
(function(){
var HR=36e5,DIA=864e5;
var AVS=function(ic,t,tx,r){try{window.MITOPIA_V236.avisa(ic,t,tx,r)}catch(e){}};
var MUESTRA=function(){try{window.MITOPIA_V236.muestra()}catch(e){}};
var MP=function(n){return"+"+q(n)+" MP"};
var ico=function(n){return'<i class="ic ic-'+n+'" aria-hidden="true"></i>'};
var caja=function(t,ic,cl){return'<div class="caja '+(cl||"")+'"><h2>'+(ic?ico(ic)+" ":"")+t+'</h2><div class="in">'};
var barra=function(v,n){var pc=Math.max(0,Math.min(100,Math.round(v/n*100)));return'<span class="barra236" role="meter" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+Math.min(v,n)+'"><i style="width:'+pc+'%"></i></span>'};
var entra=function(el,t){el.innerHTML='<p class="centro"><a href="entrar.html">Entra</a> para ver '+t+".</p>"};
var pagina=function(){return location.pathname.split("/").pop()||"index.html"};
var TIE=function(){return Object.keys($tt)};
var nomCom=function(k){return(h.com[k]||[k])[0]};
var comidas=function(){return Object.keys(h.com).filter(function(t){return!(h.platoDe&&h.platoDe[t])&&!/^pz_/.test(t)})};
var comidaO=function(k,r){return h.com[k]?k:comidas()[Math.floor((r||Math.random)()*comidas().length)]};
var pad=function(n){return("0"+n).slice(-2)};
var MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

function m240(){
  var k=c.clasico,m=k.m240;
  if(!m||typeof m!="object")m=k.m240={};
  ["fama","famaN","visD","propD","jueD","vis","fi","mis","col"].forEach(function(f){if(!m[f]||typeof m[f]!="object")m[f]={}});
  return m
}

/* ---------- fama en cada tierra y hora dorada ---------- */
var FN=[[0,"Visitante"],[60,"Conocido"],[180,"Vecino"],[420,"Querido"],[900,"Leyenda"]],FPR=[0,3e3,8e3,15e3,3e4];
var nivelF=function(v){var n=0;for(var i=0;i<FN.length;i++)v>=FN[i][0]&&(n=i);return n};
function sumaFama(k,n,msgs){
  if(!$tt[k]||!(n>0))return;var m=m240();n*=fiestaDe(k)?2:1;m.fama[k]=(m.fama[k]|0)+n;var nv=nivelF(m.fama[k]);
  if(nv>(m.famaN[k]|0)){m.famaN[k]=nv;c.coins+=FPR[nv];var t="¡Ya eres "+FN[nv][1].toLowerCase()+" en "+$tt[k]+"!";
    AVS(ico("estrella"),t,nv===4?"Ganaste el título «Leyenda de "+$tt[k]+"».":"Te conocen cada vez más por aquí.",MP(FPR[nv]));msgs&&msgs.push(t)}
}
/* (v24.1) el mismo hash FNV-1a que usa el servidor: la hora dorada y los viajeros coinciden en los dos lados */
var fnv=function(t){var hh=2166136261;for(var i=0;i<t.length;i++)hh=Math.imul(hh^t.charCodeAt(i),16777619)>>>0;return hh};
var horaDorada=function(k){return 9+fnv("hd"+D()+k)%12};
var enHora=function(k){return new Date().getHours()===horaDorada(k)};
var JT={vuelohada:"isla",memoplaza:"isla",rebotecoco:"isla",trineo:"aurora",patinaje:"aurora",juguetes:"aurora",lava:"caldera",vagoneta:"caldera",meteoritos:"caldera",nado:"coralina",coro:"coralina",rebotelago:"coralina",calaveritas:"cempasuchil",fantasmas:"cempasuchil",espiritus:"cempasuchil",guardianes:"draco",ascenso:"draco",luciernagas:"draco",petalos:"dulce",ritmo:"dulce",torre:"dulce",pelota:"heroes",saltos:"heroes",coco:"heroes",memorama:"oasis",asteroides:"oasis",dunas:"oasis"};
/* al entrar a una tierra (una vez al día) y al abrir uno de sus juegos (una vez al día por juego) */
var V241=function(){var w=window.MITOPIA_V241;return w&&w.activo()?w:null};
function famaDeHoy(){
  if(V241())return V241().famaDeHoy();
  var m=m240(),hoy=D(),cambio=!1;
  if($ti&&m.visD[$ti]!==hoy){m.visD[$ti]=hoy;var dor=enHora($ti);sumaFama($ti,dor?20:10);cambio=!0}
  if($ti&&enHora($ti)&&m.propD[$ti]!==hoy){m.propD[$ti]=hoy;c.coins+=2e3;cambio=!0;AVS(ico("sol"),"Hora dorada en "+$tt[$ti],"Es la mejor hora del día aquí: tu fama vale el doble y te dieron una propina.",MP(2e3))}
  if(_==="juego"&&JT[A]&&m.jueD[A]!==hoy){m.jueD[A]=hoy;sumaFama(JT[A],6);cambio=!0}
  if(cambio){Le();MUESTRA()}
}

/* ---------- visitantes: cada día pasan 3 viajeros por los mapas ---------- */
var VIS=[["tilo","Tilo","el cartógrafo","Estoy dibujando el mapa de todas las tierras. ¡Gracias por enseñarme este rincón!"],
  ["burbu","Burbu","el cartero de burbujas","Traigo cartas de muy lejos… y esta trae un regalo para ti."],
  ["nebulo","Nébulo","el astrónomo","Esta noche las estrellas tienen algo que contar. Mira el cielo un rato."],
  ["pompon","Pompón","el repostero ambulante","Horneé de más, como siempre. ¿Me ayudas a probar?"],
  ["zumbis","Zumbis","la jardinera viajera","Planto flores por donde paso. Esta vez te traje algo rico."],
  ["boti","Boti","el inventor de caminos","¡Mi máquina de regalos funcionó! Bueno… casi siempre funciona."],
  ["ruko","Ruko","el músico de los caminos","Toco una canción distinta en cada tierra. Esta es la de aquí."],
  ["pogu","Pogu","el cuentacuentos","¿Sabías que el Gran Árbol guarda una promesa? Don Sabio sabe más."]];
var lugarNom=function(k){return k==="central"?"Mitopía Central":$tt[k]||k};
var lugarPag=function(k){return k==="central"?"mapa.html":$tp(k)};
function visitantesHoy(){
  var f=D(),lug=TIE().concat("central"),vs=VIS.slice(),out=[];
  for(var i=0;i<3&&lug.length;i++){var a=lug.splice(fnv("vis"+f+"l"+i)%lug.length,1)[0],v=vs.splice(fnv("vis"+f+"v"+i)%vs.length,1)[0];out.push({k:a,v:v,x:12+fnv("vis"+f+"x"+i)%7200/100,y:30+fnv("vis"+f+"y"+i)%4500/100})}
  return out
}
var aquiLugar=function(){return _==="mapa"?"central":$ti||""};
function pintaVisitante(){
  var lug=aquiLugar(),mp=p(".mapa");if(!lug||!mp||!x)return;var m=m240();
  visitantesHoy().forEach(function(o){if(o.k!==lug||m.vis[lug]===D())return;var a=z.createElement("a");a.className="vis240";a.href=pagina()+"?accion=visita240&k="+lug;
    a.style.left=o.x.toFixed(1)+"%";a.style.top=o.y.toFixed(1)+"%";a.setAttribute("aria-label",o.v[1]+", "+o.v[2]+", está de visita. Tócalo para saludar.");
    a.innerHTML='<img src="img/especies/'+o.v[0]+'.webp" alt="" width="72" height="72" loading="lazy"><span>¡Hola!</span>';mp.appendChild(a)})
}
S.visita240=function(a,e){
  var lug=String(a.get("k")||""),o=visitantesHoy().filter(function(v){return v.k===lug})[0],m=m240();
  if(!o||lug!==aquiLugar())return["Hoy no hay visitas por aquí. Mira en «Mundo vivo» dónde andan los viajeros.",1];
  if(m.vis[lug]===D())return["Ya saludaste a "+o.v[1]+" hoy. ¡Mañana pasa alguien más!",1];
  m.vis[lug]=D();var com=comidaO(null,X("vc240"+D()+lug));je(c,"com:"+com);c.coins+=1500;fe(2,e);lug!=="central"&&sumaFama(lug,10,e);
  return[o.v[1]+", "+o.v[2]+": «"+o.v[3]+"» Te regaló "+nomCom(com)+" y 1,500 MP."]
};

/* ---------- noches especiales ---------- */
var LLUVIAS={"01-03":"lluvia de estrellas Cuadrántidas","04-22":"lluvia de estrellas Líridas","05-06":"lluvia de estrellas Eta Acuáridas","08-12":"lluvia de estrellas Perseidas","08-13":"lluvia de estrellas Perseidas","10-21":"lluvia de estrellas Oriónidas","11-17":"lluvia de estrellas Leónidas","12-13":"lluvia de estrellas Gemínidas","12-14":"lluvia de estrellas Gemínidas","12-22":"lluvia de estrellas Úrsidas"};
var fechaNoche=function(){var d=new Date();d.getHours()<6&&d.setDate(d.getDate()-1);return d};
var esNoche=function(){var hh=new Date().getHours();return hh>=19||hh<6};
var lunaEdad=function(d){var t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),23).getTime();return((t-Date.UTC(2000,0,6,18,14))/DIA%29.530588853+29.530588853)%29.530588853};
function nocheDe(d){
  var md=pad(d.getMonth()+1)+"-"+pad(d.getDate());
  if(LLUVIAS[md])return{id:"estrellas",nombre:"Noche de "+LLUVIAS[md],txt:"Caen estrellas fugaces sobre Mitopía. Busca una en el mapa y pide un deseo."};
  if(md==="12-21")return{id:"solsticio",nombre:"La noche más larga del año",txt:"Es el solsticio de invierno: hay más tiempo para mirar las estrellas."};
  if(md==="06-21")return{id:"solsticio",nombre:"La noche más corta del año",txt:"Es el solsticio de verano: las luciérnagas salen temprano."};
  if(Math.abs(lunaEdad(d)-14.765)<1)return{id:"luna",nombre:"Noche de luna llena",txt:"La luna llena ilumina las nueve tierras. Dicen que las estrellas fugaces cumplen deseos."};
  return null
}
var nocheHoy=function(){return esNoche()?nocheDe(fechaNoche()):null};
function proximaNoche(){var d=new Date();d.setHours(12);for(var i=0;i<40;i++){var n=nocheDe(d);if(n)return{n:n,d:new Date(d)};d.setDate(d.getDate()+1)}return null}
function pintaEstrella(){
  var n=nocheHoy(),mp=p(".mapa");if(!n||!mp||!x||(_!=="mapa"&&_!=="isla"))return;var m=m240(),k=D(fechaNoche());if(m.noche===k)return;
  var a=z.createElement("a");a.className="estrella240";a.href=pagina()+"?accion=estrella240";a.setAttribute("aria-label","Una estrella fugaz. Tócala para pedir un deseo.");a.innerHTML="<span></span>";mp.appendChild(a)
}
var DESEOS=["que nunca se acabe el pan dulce","que todas las criaturas duerman calientitas","volver a encontrar la semilla dorada","que mañana haya arcoíris","que mis amigos ganen el torneo","una fiesta en cada tierra"];
S.estrella240=function(a,e){
  var n=nocheHoy(),m=m240(),k=D(fechaNoche());
  if(!n||(_!=="mapa"&&_!=="isla"))return["La estrella ya se fue. Vuelve en una noche especial.",1];
  if(m.noche===k)return["Ya pediste tu deseo de esta noche.",1];
  m.noche=k;c.coins+=3e3;fe(2,e);return["Pediste un deseo: «"+DESEOS[Math.floor(Math.random()*DESEOS.length)]+"». La estrella te dejó 3,000 MP."]
};

/* ---------- fiestas del año ---------- */
var FI=[["anio","Año Nuevo","12-31","01-02","ambrosiauvas","isla","Doce uvas, doce deseos. Las nueve tierras celebran juntas el año que empieza."],
  ["reyes","Día de Reyes","01-05","01-06","rosca","dulce","¿A quién le tocará el muñequito de la rosca? Villa Dulce hornea la más grande."],
  ["amistad","Día de la Amistad","02-13","02-14","chocolate","dulce","Un día para regalar algo rico a quien te hace sonreír."],
  ["primavera","Llegada de la primavera","03-20","03-21","nectarflor","isla","El Gran Árbol se llena de flores nuevas."],
  ["ninez","Día de la Niñez","04-29","04-30","heladoarcoiris","heroes","La Ciudad de los Héroes organiza un desfile para las niñas y los niños de Mitopía."],
  ["verano","Fiesta del verano","06-20","06-21","aguacoco","coralina","Ciudad Coralina abre sus playas y todo sabe a coco."],
  ["patria","Noche mexicana","09-15","09-16","elote","heroes","Antojitos, papel picado y fuegos de colores en la plaza."],
  ["otono","Llegada del otoño","09-22","09-23","calabaza","caldera","Las hojas cambian de color y la Caldera prende sus hornos."],
  ["muertos","Día de Muertos","10-31","11-02","pandemuerto","cempasuchil","Pueblo Cempasúchil pone su ofrenda y recuerda con cariño."],
  ["posadas","Posadas","12-16","12-23","ponche","aurora","Velitas, piñatas y ponche calientito en Aldea Aurora."],
  ["navidad","Navidad","12-24","12-25","baston","aurora","Las nueve tierras se iluminan. ¡Feliz Navidad!"]];
var mdHoy=function(d){d=d||new Date;return pad(d.getMonth()+1)+"-"+pad(d.getDate())};
var dentro=function(md,f){return f[2]<=f[3]?md>=f[2]&&md<=f[3]:md>=f[2]||md<=f[3]};
var fiestaHoy=function(){var md=mdHoy();return FI.filter(function(f){return dentro(md,f)})[0]||null};
var fiestaDe=function(k){var f=fiestaHoy();return f&&f[5]===k};
var claveFi=function(f){var d=new Date();return f[0]+(f[2]>f[3]&&mdHoy()<=f[3]?d.getFullYear()-1:d.getFullYear())};
function proximaFiesta(){var d=new Date();d.setHours(12);for(var i=1;i<370;i++){d.setDate(d.getDate()+1);var md=mdHoy(d),f=FI.filter(function(o){return o[2]===md})[0];if(f)return{f:f,dias:i,d:new Date(d)}}return null}
var fechaLarga=function(s){var a=String(s).split("-");return a.length===3?(+a[2])+" de "+MESES[+a[1]-1]+" de "+a[0]:s};
var fechaTxt=function(md){var a=md.split("-");return(+a[1])+" de "+MESES[+a[0]-1]};
S.fiesta240=function(a,e){
  var f=fiestaHoy(),m=m240();if(!f)return["Hoy no hay fiesta. Mira el calendario en «Mundo vivo».",1];var k=claveFi(f);
  if(m.fi[k])return["Ya recibiste el regalo de "+f[1]+". ¡Que la disfrutes!",1];
  m.fi[k]=D();var com=comidaO(f[4]);je(c,"com:"+com);je(c,"com:"+com);c.coins+=5e3;fe(3,e);
  return["¡Feliz "+f[1]+"! Recibiste 2 × "+nomCom(com)+" y 5,000 MP."]
};

/* ---------- el misterio del Gran Árbol ---------- */
var HZN={"central-2":"Semilla dorada","draco-2":"El estandarte roto","heroes-1":"La otra mitad del estandarte","aurora-1":"Hielo con estrellas","oasis-2":"Constelación en la duna","cempasuchil-2":"Papel picado con historia","central-0":"La brújula de nueve puntas"};
var CAP=[
  ["La semilla que late",["central-2"],"Le enseñas la semilla dorada a Don Sabio. Se acomoda los lentes y la escucha latir. «Hace muchos años», te cuenta, «el Gran Árbol dio una sola semilla dorada. Cada tierra la cuidaba por turnos, y así todas se visitaban. Un día la semilla se perdió… y las tierras dejaron de verse tan seguido».","¿De qué color es la semilla que encontraste?",["Dorada","Plateada","Verde"],0],
  ["Una promesa partida",["draco-2","heroes-1"],"Juntas las dos mitades del estandarte: la de Isla Draco y la de la Ciudad de los Héroes. Unidas se lee una frase bordada: «Cuidaremos al árbol que nos cuida». Don Sabio suspira: «Draco y los Héroes discutieron por quién la cuidaba mejor. Partieron el estandarte… y mientras discutían, la semilla rodó muy lejos».","¿Qué estaba bordado en el estandarte?",["Un dragón","Un árbol","Una espada"],1],
  ["Las estrellas que se repiten",["aurora-1","oasis-2"],"Las estrellas bajo el hielo de Aurora y las que dibujó el viento en el Oasis forman la misma figura: una flecha que apunta al centro del mapa. «La semilla no se perdió», susurra Don Sabio. «Las estrellas la escondieron y dejaron pistas en las tierras más lejanas, para quien tuviera paciencia».","¿Dónde viste esas estrellas por primera vez?",["En el cielo de Villa Dulce","Bajo el hielo de Aurora","En el fondo de Coralina"],1],
  ["Nueve tierras alrededor",["cempasuchil-2","central-0"],"El papel picado de Cempasúchil cuenta la historia completa: un árbol, una semilla y nueve tierras alrededor. La brújula de nueve puntas apunta, aguja por aguja, hacia el Gran Árbol. «La semilla vuelve a casa cuando alguien visita las nueve tierras con cariño», dice Don Sabio. «Y creo que ese alguien eres tú».","¿Cuántas tierras rodean al Gran Árbol?",["Siete","Nueve","Doce"],1]];
var hz=function(){return(c.clasico.m237||{}).hz||{}};
var todasVisitadas=function(){var v=c.clasico.visTie||{};return TIE().every(function(k){return(v[k]|0)>0})};
var capListo=function(i){var H=hz();return CAP[i][1].every(function(k){return H[k]})&&(i<3||todasVisitadas())};
var capsResueltos=function(){var m=m240();return CAP.filter(function(_c,i){return m.mis[i]}).length};
S.misterio240=function(a,e){
  var i=+a.get("cap"),r=+a.get("r"),m=m240(),ca=CAP[i];if(!ca)return["Ese capítulo no existe.",1];
  if(m.mis[i])return["Ya resolviste este capítulo.",1];if(i>0&&!m.mis[i-1])return["Primero resuelve el capítulo anterior.",1];
  if(!capListo(i))return["Todavía te faltan pistas para este capítulo.",1];
  if(r!==ca[5])return["Mmm, no es eso. Vuelve a leer la historia con calma y elige otra vez.",1];
  m.mis[i]=D();c.coins+=1e4;fe(4,e);
  return["¡Capítulo resuelto: «"+ca[0]+"»! Ganaste 10,000 MP."+(i===3?" Ya puedes llevar la semilla al Gran Árbol.":"")]
};
S.plantar240=function(a,e){
  var m=m240();if(_!=="isla")return["La semilla se planta junto al Gran Árbol, en la Isla.",1];
  if(m.mis.fin)return["La semilla ya está plantada. ¡El Gran Árbol florece gracias a ti!",1];
  if(capsResueltos()<4)return["Primero resuelve los cuatro capítulos del misterio.",1];
  m.mis.fin=D();c.coins+=5e4;var am=comidaO("ambrosia");je(c,"com:"+am);je(c,"com:"+am);je(c,"com:"+am);fe(10,e);
  AVS(ico("arbol"),"¡El Gran Árbol florece!","Plantaste la semilla dorada. Ganaste el título «Guardián del Gran Árbol».",MP(5e4));
  return["Plantaste la semilla dorada junto a las raíces. El Gran Árbol se llena de flores doradas y las nueve tierras lo ven brillar desde lejos. Ganaste 50,000 MP, 3 × "+nomCom(am)+" y el título «Guardián del Gran Árbol»."]
};
M.misterio=function(){
  var el=p("#misterio-dyn");if(!el)return;if(!x)return entra(el,"el misterio del Gran Árbol");var m=m240(),H=hz(),n=capsResueltos();
  var req=function(k){var lg=k.split("-")[0];return H[k]?'<li class="ok">✦ '+b(HZN[k])+"</li>":'<li class="no">??? <small class="nota">(un secreto escondido en el mapa de <a href="'+lugarPag(lg)+'">'+b(lugarNom(lg))+"</a>)</small></li>"};
  var l=CAP.map(function(ca,i){
    var hecho=m.mis[i],abierto=i===0||m.mis[i-1],listo=capListo(i),cab='<h2><span class="num240">'+(i+1)+"</span> "+(abierto&&listo||hecho?b(ca[0]):"Capítulo cerrado")+(hecho?' <small class="ok240">Resuelto</small>':"")+"</h2>";
    if(hecho)return'<div class="caja cap240 hecho">'+cab+'<div class="in"><p>'+b(ca[2])+"</p></div></div>";
    if(!abierto)return'<div class="caja cap240 cerrado">'+cab+'<div class="in"><p class="nota">Resuelve el capítulo anterior para abrir este.</p></div></div>';
    if(!listo)return'<div class="caja cap240 cerrado">'+cab+'<div class="in"><p>Para abrir este capítulo necesitas estas pistas del <a href="hallazgos.html">libro de hallazgos</a>:</p><ul class="req240">'+ca[1].map(req).join("")+(i===3?'<li class="'+(todasVisitadas()?"ok":"no")+'">'+(todasVisitadas()?"✦ ":"")+"Visitar las nueve tierras"+(todasVisitadas()?"":' <small class="nota">(te faltan: '+TIE().filter(function(k){return!((c.clasico.visTie||{})[k]|0)}).map(function(k){return'<a href="'+$tp(k)+'">'+b($tt[k])+"</a>"}).join(", ")+")</small>")+"</li>":"")+"</ul></div></div>";
    return'<div class="caja cap240 abierto">'+cab+'<div class="in"><p>'+b(ca[2])+'</p><p class="preg240"><b>'+b(ca[3])+'</b></p><div class="ops240">'+ca[4].map(function(o,j){return'<a class="btn" href="misterio.html?accion=misterio240&cap='+i+"&r="+j+'">'+b(o)+"</a>"}).join("")+"</div></div></div>"
  }).join("");
  var fin=m.mis.fin?caja("El Gran Árbol florece","arbol","cap240 final")+"<p>Plantaste la semilla dorada el "+b(fechaLarga(m.mis.fin))+". Desde entonces, las nueve tierras vuelven a visitarse y el Gran Árbol tiene flores doradas todo el año. Gracias, <b>Guardián del Gran Árbol</b>.</p></div></div>"
    :n>=4?caja("El regreso de la semilla","arbol","cap240 final abierto")+'<p>Ya sabes toda la historia. Lleva la semilla dorada a la Isla y plántala junto a las raíces del Gran Árbol.</p><p class="centro"><a class="btn verde-b" href="isla.html?accion=plantar240">Ir a plantar la semilla</a></p></div></div>'
    :caja("Capítulo final","arbol","cap240 cerrado")+'<p class="nota">Resuelve los cuatro capítulos para saber qué hacer con la semilla.</p></div></div>';
  el.innerHTML='<p class="centro">Hace mucho, algo le pasó a la semilla del Gran Árbol. Junta las pistas escondidas en los mapas y resuelve el misterio con Don Sabio. Llevas <b>'+n+"</b> de 4 capítulos.</p>"+barra(n,4)+'<div class="caps240">'+l+fin+"</div>"
};
function islaFlorece(){
  if(_!=="isla"||!x)return;var m=m240(),t=p("main .titulo-pag");if(!t)return;
  if(m.mis.fin){var mp=p(".mapa");mp&&mp.classList.add("florece240");t.insertAdjacentHTML("afterend",'<p class="caja florece240-txt">'+ico("arbol")+" El Gran Árbol florece con flores doradas gracias a ti, Guardián del Gran Árbol.</p>")}
  else if(capsResueltos()>=4)t.insertAdjacentHTML("afterend",'<p class="caja florece240-txt">'+ico("arbol")+' Traes la semilla dorada. <a class="btn verde-b" href="isla.html?accion=plantar240">Plantarla junto al Gran Árbol</a></p>')
}

/* ---------- Gran Colección ---------- */
function coleccion(){
  var m237=c.clasico.m237||{},sab=(c.clasico.m236||{}).sab||{},cs=comidas(),pins=Object.keys(h.pin||{}),acc=h.acc?Object.keys(h.acc):null,esp=Object.keys(h.esp||{});
  var sp={};(c.pets||[]).forEach(function(t){t&&t.species&&(sp[t.species]=1)});var m=m240();
  var famaPts=TIE().reduce(function(s,k){return s+(m.famaN[k]|0)},0);
  return[["Libro de sabores","comida",cs.filter(function(k){return sab[k]>0}).length,cs.length,"sabores.html"],
    ["Pinceles","pincel",pins.filter(function(k){return(c.brushes||{})[k]>0}).length,pins.length,"pinceles.html"],
    ["Accesorios","percha",acc?(c.owned||[]).filter(function(k){return h.acc[k]}).length:null,acc?acc.length:0,"vestidor.html"],
    ["Especies adoptadas","huella",esp.filter(function(k){return sp[k]}).length,esp.length,"adoptar.html"],
    ["Secretos de los mapas","lupa",Object.keys(m237.hz||{}).length,30,"hallazgos.html"],
    ["Fama en las tierras","estrella",famaPts,TIE().length*4,"mundo.html"],
    ["Misterio del Gran Árbol","arbol",capsResueltos()+(m.mis.fin?1:0),5,"misterio.html"]]
}
var CT=[[15,"bronce",5e3],[35,"plata",15e3],[60,"oro",4e4],[90,"diamante",1e5]];
var pcCol=function(L){var s=0;L.forEach(function(r){s+=r[3]?Math.min(1,(r[2]||0)/r[3]):0});return Math.round(s/L.length*100)};
var tierCol=function(pc){var n=-1;CT.forEach(function(t,i){pc>=t[0]&&(n=i)});return n};
S.coleccion240=function(a,e){
  var i=+a.get("n"),t=CT[i],m=m240();if(!t)return["Ese premio no existe.",1];if(!h.acc)return["Espera a que cargue tu colección e intenta otra vez.",1];
  if(m.col[i])return["Ya cobraste ese premio.",1];var pc=pcCol(coleccion());if(pc<t[0])return["Te falta llegar al "+t[0]+" % de la Gran Colección.",1];
  m.col[i]=D();c.coins+=t[2];fe(3,e);return["¡Gran Colección nivel "+t[1]+"! Ganaste "+q(t[2])+" MP"+(i===0?" y tu estatua ya está en la Plaza.":".")]
};
function estatua(pc){
  var n=tierCol(pc),t=c.pets&&c.pets[c.active|0];if(n<0||!t)return"";var m=m240();
  return'<figure class="estatua240 t-'+CT[n][1]+'"><div class="est-fig"><img src="img/especies/'+b(t.species)+'.webp" alt="Estatua de '+b(t.name)+'" width="160" height="160" loading="lazy"></div><div class="est-base"></div><figcaption><b>'+b(t.name)+"</b><br>"+b(m.tit||"Coleccionista de "+CT[n][1])+"</figcaption></figure>"
}
M.coleccion=function(){
  var el=p("#coleccion-dyn");if(!el)return;if(!x)return entra(el,"tu Gran Colección");var m=m240(),intentos=0;
  var pinta=function(){var L=coleccion();if(!h.acc&&intentos++<40){setTimeout(pinta,250)}
    var pc=pcCol(L),n=tierCol(pc);
    el.innerHTML='<p class="centro">Todo lo que juntas en Mitopía cuenta para tu Gran Colección. Llevas el <b>'+pc+" %</b>.</p>"+barra(pc,100)
      +'<div class="col240">'+L.map(function(r){var pr=r[2]==null?null:Math.min(100,Math.round(r[2]/r[3]*100));return'<a class="col240-f" href="'+r[4]+'">'+ico(r[1])+"<b>"+b(r[0])+"</b><span>"+(r[2]==null?"cargando…":q(r[2])+" de "+q(r[3]))+"</span>"+(pr==null?"":barra(r[2],r[3]))+"</a>"}).join("")+"</div>"
      +caja("Premios de la colección","trofeo")+'<ul class="cp240">'+CT.map(function(t,i){var ya=m.col[i],puede=pc>=t[0];return'<li class="'+(ya?"ok":puede?"listo":"")+'"><b>Nivel '+t[1]+"</b> · "+t[0]+" % · "+q(t[2])+" MP"+(i===0?" y tu estatua en la Plaza":"")+" "+(ya?'<span class="ok240">Cobrado</span>':puede?'<a class="btn verde-b" href="coleccion.html?accion=coleccion240&n='+i+'">Cobrar</a>':"")+"</li>"}).join("")+"</ul></div></div>"
      +caja("Tu estatua en la Plaza","feliz")+(n>=0&&m.col[0]?estatua(pc)+'<p class="centro mini">Tu criatura activa posa en la <a href="plaza.html">Plaza</a>. Cambia de criatura activa y la estatua cambia con ella.</p>':'<p>Llega al nivel bronce ('+CT[0][0]+' %) y cobra su premio para tener una estatua de tu criatura en la Plaza.</p>')+"</div></div>"};
  pinta()
};
function plazaEstatua(){
  if(_!=="plaza"||!x)return;var m=m240();if(!m.col[0])return;var el=p("main .interior")||p("main .titulo-pag");if(!el)return;
  var hh=estatua(pcCol(coleccion()));hh&&el.insertAdjacentHTML("afterend",caja("Tu estatua","trofeo","plaza240")+hh+'<p class="centro mini">Por tu Gran Colección. <a href="coleccion.html">Ver mi colección</a></p></div></div>')
}

/* ---------- títulos ---------- */
function titulos(){
  var m=m240(),L=[];TIE().forEach(function(k){(m.famaN[k]|0)>=4&&L.push("Leyenda de "+$tt[k])});
  m.mis.fin&&L.push("Guardián del Gran Árbol");CT.forEach(function(t,i){m.col[i]&&L.push("Coleccionista de "+t[1])});return L
}
S.titulo240=function(a,e){var t=String(a.get("t")||""),m=m240();if(t&&titulos().indexOf(t)<0)return["Ese título todavía no es tuyo.",1];m.tit=t||"";return[t?"Ahora tu título es «"+t+"».":"Quitaste tu título."]};

/* ---------- Mundo vivo (página) ---------- */
M.mundo=function(){
  var el=p("#mundo-dyn");if(!el)return;if(!x)return entra(el,"el mundo vivo");var m=m240(),f=fiestaHoy(),pf=proximaFiesta(),n=nocheHoy(),pn=proximaNoche(),vs=visitantesHoy(),tit=titulos();
  var hoy=caja("Hoy en Mitopía","sol","hoy240")+"<ul>"
    +(f?'<li class="fiesta240">'+ico("regalo")+" <b>¡Hoy es "+b(f[1])+"!</b> "+b(f[6])+" La fama en "+b($tt[f[5]])+" vale el doble. "+(m.fi[claveFi(f)]?'<span class="ok240">Regalo recibido</span>':'<a class="btn verde-b" href="mundo.html?accion=fiesta240">Recibir el regalo de la fiesta</a>')+"</li>"
        :pf?"<li>"+ico("calendario")+" Próxima fiesta: <b>"+b(pf.f[1])+"</b>, el "+b(fechaTxt(pf.f[2]))+" ("+(pf.dias===1?"mañana":"en "+pf.dias+" días")+").</li>":"")
    +(n?"<li>"+ico("luna")+" <b>"+b(n.nombre)+".</b> "+b(n.txt)+(m.noche===D(fechaNoche())?' <span class="ok240">Deseo pedido</span>':' <a href="mapa.html">Buscar la estrella en el mapa</a>')+"</li>"
        :pn?"<li>"+ico("luna")+" Próxima noche especial: <b>"+b(pn.n.nombre)+"</b>, el "+pn.d.getDate()+" de "+MESES[pn.d.getMonth()]+" (desde las 7 de la noche).</li>":"")
    +"<li>"+ico("personas")+" Viajeros de visita hoy: "+vs.map(function(o){return"<b>"+b(o.v[1])+"</b> en "+(m.vis[o.k]===D()?b(lugarNom(o.k))+' <span class="ok240">ya saludaste</span>':'<a href="'+lugarPag(o.k)+'">'+b(lugarNom(o.k))+"</a>")}).join(" · ")+".</li></ul></div></div>";
  var fam=caja("Tu fama en las tierras","estrella")+'<p class="mini">Ganas fama al visitar cada tierra (una vez al día), al jugar sus juegos, al saludar a los viajeros y al encontrar sus secretos. En la <b>hora dorada</b> de cada tierra la visita vale el doble y te dan una propina de 2,000 MP.</p><table class="tabla239 fama240"><thead><tr><th>Tierra</th><th>Hora dorada de hoy</th><th>Tu fama</th></tr></thead><tbody>'
    +TIE().map(function(k){var v=m.fama[k]|0,nv=nivelF(v),sig=FN[nv+1],hd=horaDorada(k),ya=enHora(k);return'<tr><td><a href="'+$tp(k)+'">'+b($tt[k])+"</a></td><td"+(ya?' class="dorada240"':"")+">"+pad(hd)+":00 a "+pad(hd+1)+":00"+(ya?" · <b>¡ahora!</b>":"")+"</td><td><b>"+FN[nv][1]+"</b> "+(sig?barra(v-FN[nv][0],sig[0]-FN[nv][0])+'<small class="nota">'+v+" de "+sig[0]+"</small>":'<small class="ok240">Máximo</small>')+"</td></tr>"}).join("")+"</tbody></table></div></div>";
  var md=mdHoy(),cal=caja("Calendario de fiestas","calendario")+'<ul class="cal240">'+FI.map(function(o){var ahora=dentro(md,o);return'<li class="'+(ahora?"ahora":"")+'"><b>'+b(o[1])+"</b> · "+b(fechaTxt(o[2]))+(o[2]===o[3]?"":" al "+b(fechaTxt(o[3])))+(ahora?' <span class="ok240">¡Hoy!</span>':"")+'<br><small class="nota">'+b(o[6])+" Regalo: 2 × "+b(nomCom(comidaO(o[4])))+" y 5,000 MP.</small></li>"}).join("")+"</ul></div></div>";
  var ti=caja("Tus títulos","trofeo")+(tit.length?'<p>Tu título se muestra en tu estatua de la Plaza.</p><div class="tit240">'+tit.map(function(t){return'<a class="btn'+(m.tit===t?" verde-b":"")+'" href="mundo.html?accion=titulo240&t='+encodeURIComponent(t)+'">'+b(t)+"</a>"}).join("")+(m.tit?'<a class="btn" href="mundo.html?accion=titulo240&t=">Sin título</a>':"")+"</div>":'<p class="nota">Gana títulos siendo «Leyenda» en una tierra, resolviendo el misterio del Gran Árbol o completando niveles de la Gran Colección.</p>')+"</div></div>";
  var mas='<div class="mas240"><a href="misterio.html">'+ico("arbol")+"<b>El misterio del Gran Árbol</b><span>"+capsResueltos()+' de 4 capítulos</span></a><a href="coleccion.html">'+ico("trofeo")+"<b>Gran Colección</b><span>"+pcCol(coleccion())+' %</span></a><a href="clubes.html">'+ico("personas")+'<b>Clubes del barrio</b><span>en línea</span></a><a href="instalar.html">'+ico("isla")+"<b>Instalar Mitopía</b><span>en tu celular</span></a></div>";
  el.innerHTML=hoy+mas+fam+cal+ti
};
/* tarjeta pequeña en la portada */
function portada(){
  if(_!=="portada"||!x)return;var ba=p("main .baldosas");if(!ba||p(".hoy240-p"))return;var f=fiestaHoy(),n=nocheHoy(),m=m240(),vs=visitantesHoy().filter(function(o){return m.vis[o.k]!==D()});
  var t=f?"¡Hoy es "+b(f[1])+"! "+(m.fi[claveFi(f)]?"":'<a href="mundo.html?accion=fiesta240">Recibe tu regalo</a>')
    :n?b(n.nombre)+". "+(m.noche===D(fechaNoche())?"":'<a href="mapa.html">Busca la estrella fugaz</a>')
    :vs.length?b(vs[0].v[1])+" está de visita en "+'<a href="'+lugarPag(vs[0].k)+'">'+b(lugarNom(vs[0].k))+"</a>"+(vs.length>1?" y hay "+(vs.length-1)+" viajero"+(vs.length>2?"s":"")+" más":"")+"."
    :"Hoy ya saludaste a todos los viajeros. ¡Mañana llegan otros!";
  ba.insertAdjacentHTML("afterend",'<p class="caja hoy240-p">'+ico(f?"regalo":n?"luna":"sol")+" "+t+' <a class="mas" href="mundo.html">Mundo vivo »</a></p>')
}
/* tarjeta de la tierra debajo del mapa: fama, hora dorada y visitante */
function cajaTierra(){
  if(!$ti||!x)return;var mp=p(".mapa");if(!mp||p(".tierra240"))return;var m=m240(),k=$ti,v=m.fama[k]|0,nv=nivelF(v),sig=FN[nv+1],hd=horaDorada(k),ya=enHora(k),f=fiestaHoy(),o=visitantesHoy().filter(function(o){return o.k===k})[0];
  var hh='<div class="caja tierra240"><div class="in"><p><b>Tu fama en '+b($tt[k])+": "+FN[nv][1]+"</b> "+(sig?barra(v-FN[nv][0],sig[0]-FN[nv][0])+' <small class="nota">'+v+" de "+sig[0]+"</small>":'<small class="ok240">¡Eres leyenda aquí!</small>')+"</p>"
    +"<p>"+ico("sol")+" Hora dorada de hoy: <b>"+pad(hd)+":00 a "+pad(hd+1)+":00</b>"+(ya?" · <b>¡es ahora!</b>":"")+(f&&f[5]===k?" · "+ico("regalo")+" <b>"+b(f[1])+"</b>: tu fama vale el doble":"")+"</p>"
    +(o&&m.vis[k]!==D()?"<p>"+ico("personas")+" <b>"+b(o.v[1])+"</b>, "+b(o.v[2])+", anda por el mapa. ¡Búscalo y salúdalo!</p>":"")+'<p class="mini"><a href="mundo.html">Ver el mundo vivo</a></p></div></div>';
  var cl=p(".clima238");(cl||mp).insertAdjacentHTML("afterend",hh)
}

/* ---------- clubes del barrio (en línea) ---------- */
var NB=function(){return window.MitopiaNube};
var espera=function(ms){return new Promise(function(r){var t0=Date.now(),mira=function(){var n=NB();if(n||Date.now()-t0>ms||!window.MITOPIA_SOCIAL&&Date.now()-t0>1500)return r(n||null);setTimeout(mira,100)};mira()})};
var nube=function(ms){ms=ms||9000;var t0=Date.now();return espera(ms).then(function(n){if(!n||!n.activo||!n.listo)return null;var t=new Promise(function(r){setTimeout(function(){r(null)},Math.max(500,ms-(Date.now()-t0)))});
  return Promise.race([n.listo().then(function(){var y=n.yo&&n.yo(),cl=n.cliente&&n.cliente();return y&&cl?{n:n,cl:cl,yo:y}:null},function(){return null}),t])})};
var rpc=function(ctx,nom,args){return ctx.cl.rpc(nom,args||{}).then(function(r){if(r.error)throw new Error(r.error.message||"No se pudo conectar.");return r.data})};
var sube=function(ctx){return ctx.n.sincronizaAhora().then(function(ok){if(!ok)throw new Error("Primero hay que poner al día tu partida en la nube. Revisa el aviso de arriba e intenta otra vez.");return ctx})};
var aplica=function(ctx,d){if(!d)return;if(typeof d.coins==="number")c.coins=d.coins;if(d.inv&&typeof d.inv==="object")c.inv=d.inv;if(d.brushes&&typeof d.brushes==="object")c.brushes=d.brushes;Le();typeof d.version==="number"&&ctx.n.anotaVersion(d.version)};
var err=function(e){return e&&e.message||"No se pudo conectar."};
var hace=function(s){if(!s)return"";var mi=(Date.now()-new Date(s))/6e4;return mi<10?"en línea":mi<60?"hace "+Math.round(mi)+" min":mi<1440?"hace "+Math.round(mi/60)+" h":"hace "+Math.round(mi/1440)+" días"};
var PAL=null;
function insignia(w,cl,grande){return'<span class="ins240'+(grande?" g":"")+'" style="--club:'+b(w.colores[cl.color-1]||"#7b5cd6")+'">'+ico(w.insignias[cl.insignia-1]||"estrella")+"</span>"}
M.clubes=function(){
  var el=p("#clubes-dyn");if(!el)return;if(!x)return entra(el,"los clubes");el.innerHTML='<p class="centro">Cargando los clubes…</p>';
  var msg=function(t,mal){var s=p(".club-msg",el);s&&(s.textContent=t,s.className="club-msg "+(mal?"mal":"bien"))};
  nube().then(function(ctx){
    if(!ctx){el.innerHTML=caja("Necesitas el Mundo en línea","personas")+'<p>Los clubes se juegan con otras personas, así que hace falta tu cuenta del Mundo en línea. <a href="entrar.html">Entra</a> con tu nombre y contraseña y vuelve aquí.</p></div></div>';return}
    Promise.all([PAL?Promise.resolve(PAL):rpc(ctx,"club_palabras"),rpc(ctx,"mi_club"),rpc(ctx,"clubes_lista")]).then(function(r){
      var w=PAL=r[0],mi=r[1],lista=r[2]||[],hh="";
      if(mi.club){var cl=mi.club,lleno=cl.avance>=cl.meta;
        hh+='<div class="caja club240" style="--club:'+b(w.colores[cl.color-1])+'"><div class="club-cab">'+insignia(w,cl,1)+"<div><h2>"+b(cl.nombre)+'</h2><p class="lema">«'+b(w.lemas[cl.lema-1])+"»</p></div></div>"
          +'<div class="in"><h3>Misión de la semana</h3><p>Entre todo el club, jueguen <b>'+cl.meta+"</b> partidas con su cuenta (cualquier juego). Llevan <b>"+cl.avance+"</b>.</p>"+barra(cl.avance,cl.meta)
          +"<p>"+(mi.cobrado?'<span class="ok240">Ya cobraste el premio de esta semana</span>':lleno?'<button class="btn verde-b club-cobra">Cobrar 10,000 MP</button>':"Si la logran, cada quien que haya jugado al menos una partida gana <b>10,000 MP</b>.")+"</p>"
          +'<h3>Tu barrio ('+cl.miembros+' de 20)</h3><table class="tabla239"><thead><tr><th>Jugador</th><th>Nivel</th><th>Partidas esta semana</th><th>Visto</th></tr></thead><tbody>'
          +mi.miembros.map(function(f){return"<tr"+(f.yo?' class="yo"':"")+"><td>"+b(f.nick)+"</td><td>"+(f.nivel|0)+"</td><td>"+(f.partidas|0)+"</td><td>"+b(hace(f.visto))+"</td></tr>"}).join("")+"</tbody></table>"
          +'<div class="chat241"></div><p class="club-msg" role="status"></p><p class="mini"><button class="btn club-sale">Salir del club</button></p></div></div>'}
      else{
        var op=function(arr,pref){return arr.map(function(t,i){return'<option value="'+(i+1)+'">'+b(pref?pref(t):t)+"</option>"}).join("")};
        hh+=caja("Crea tu club","personas","club-crea")+'<p>Un club es un grupo de hasta 20 jugadores con una misión semanal en equipo. El nombre, el lema y la insignia se eligen de estas listas (así todo es amable para todas las edades).</p><form class="club-form">'
          +'<label>Nombre: <span class="fila240">Las <select name="n">'+op(w.nombres)+'</select> <select name="a">'+op(w.apellidos)+"</select></span></label>"
          +'<label>Lema: <select name="l">'+op(w.lemas)+"</select></label>"
          +'<label>Insignia: <select name="i">'+op(w.insignias,function(t){return{estrella:"Estrella",corazon:"Corazón",hoja:"Hoja",luna:"Luna",sol:"Sol",trofeo:"Trofeo",arbol:"Árbol",nube:"Nube",rayo:"Rayo",huella:"Huella",campana:"Campana",pastel:"Pastel"}[t]||t})+"</select></label>"
          +'<label>Color: <select name="c">'+op(["Rosa","Naranja","Dorado","Verde","Turquesa","Azul","Morado","Lila"])+"</select></label>"
          +'<div class="club-vista"></div><button class="btn verde-b">Crear el club</button></form><p class="club-msg" role="status"></p></div></div>'
          +caja("O únete a un club","casa")+(lista.length?'<ul class="clubes240">'+lista.map(function(cl){return'<li style="--club:'+b(w.colores[cl.color-1])+'">'+insignia(w,cl)+"<div><b>"+b(cl.nombre)+"</b><br><small>«"+b(w.lemas[cl.lema-1])+"» · "+cl.miembros+" de 20 · misión "+cl.avance+"/"+cl.meta+"</small></div>"+(cl.miembros<20?'<button class="btn club-une" data-id="'+cl.id+'">Unirme</button>':'<small class="nota">Lleno</small>')+"</li>"}).join("")+"</ul>":'<p class="nota">Todavía no hay clubes. ¡Crea el primero!</p>')+"</div></div>"}
      el.innerHTML=hh;
      var hazlo=function(nom,args,ok){msg("Un momento…");rpc(ctx,nom,args).then(function(d){ok&&ok(d)}).catch(function(e){msg(err(e),1)})};
      var fm=p(".club-form",el);if(fm){var vista=function(){var f=fm.elements;p(".club-vista",fm).innerHTML='<span class="club-prev" style="--club:'+b(w.colores[f.c.value-1])+'">'+insignia(w,{color:+f.c.value,insignia:+f.i.value})+" <b>Las "+b(w.nombres[f.n.value-1])+" "+b(w.apellidos[f.a.value-1])+"</b> <small>«"+b(w.lemas[f.l.value-1])+"»</small></span>"};
        fm.addEventListener("change",vista);vista();fm.addEventListener("submit",function(ev){ev.preventDefault();var f=fm.elements;hazlo("club_crear",{p_nombre:+f.n.value,p_apellido:+f.a.value,p_lema:+f.l.value,p_insignia:+f.i.value,p_color:+f.c.value},function(){se("¡Creaste tu club!");M.clubes()})})}
      [].forEach.call(el.querySelectorAll(".club-une"),function(bt){bt.addEventListener("click",function(){hazlo("club_unirse",{p_club:+bt.dataset.id},function(){se("¡Te uniste al club!");M.clubes()})})});
      var sa=p(".club-sale",el);sa&&sa.addEventListener("click",function(){Te({titulo:"¿Salir del club?",texto:"Puedes volver a unirte después si hay lugar.",botones:[{txt:"Sí, salir",cls:"rosa",fn:function(){hazlo("club_salir",{},function(){se("Saliste del club.");M.clubes()})}},{txt:"Me quedo",cls:"verde-b"}]})});
      var ch=p(".chat241",el);ch&&window.MITOPIA_V241&&window.MITOPIA_V241.chat(ch,ctx);
      var co=p(".club-cobra",el);co&&co.addEventListener("click",function(){co.disabled=!0;msg("Cobrando…");sube(ctx).then(function(){return rpc(ctx,"club_reclamar")}).then(function(d){if(d.mp>0){aplica(ctx,d);se("¡Ganaste "+q(d.mp)+" MP con tu club!")}else msg("Todavía no hay premio para cobrar.");M.clubes()}).catch(function(e){co.disabled=!1;msg(err(e),1)})})
    }).catch(function(e){el.innerHTML=caja("No se pudo cargar","personas")+"<p>"+b(err(e))+'</p><p><a class="btn" href="clubes.html">Intentar otra vez</a></p></div></div>'})
  })
};

/* ---------- instalar Mitopía (app con QR) ---------- */
var instEv=null;window.addEventListener("beforeinstallprompt",function(ev){ev.preventDefault();instEv=ev;var bt=p(".inst-boton");bt&&(bt.hidden=!1)});
window.addEventListener("appinstalled",function(){instEv=null;var s=p(".inst-estado");s&&(s.textContent="¡Listo! Mitopía ya está en tu pantalla de inicio.")});
M.instalar=function(){
  var el=p("#instalar-dyn");if(!el)return;var ya=matchMedia("(display-mode: standalone)").matches||navigator.standalone,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
  var url="https://joraort19-hub.github.io/Mitopia-/";
  el.innerHTML='<div class="inst240">'+caja("Mitopía en tu pantalla de inicio","isla")+(ya?'<p class="ok240">Ya estás usando Mitopía como app. ¡Bienvenida, bienvenido!</p>':'<p>Instala Mitopía como una app: se abre a pantalla completa, sin barra del navegador, y las páginas que ya visitaste funcionan aunque no tengas internet.</p><p class="centro"><button class="btn verde-b inst-boton" hidden>Instalar Mitopía</button></p><p class="inst-estado centro" role="status"></p>')
    +'<div class="inst-pasos"><div><h3>En iPhone o iPad (Safari)</h3><ol><li>Toca el botón <b>Compartir</b> (el cuadrito con la flecha hacia arriba).</li><li>Elige <b>Agregar a inicio</b>.</li><li>Toca <b>Agregar</b>.</li></ol></div><div><h3>En Android (Chrome)</h3><ol><li>Toca el botón <b>Instalar Mitopía</b> de arriba, o el menú <b>⋮</b>.</li><li>Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</li></ol></div><div><h3>En computadora</h3><ol><li>En Chrome o Edge, toca el icono de instalar en la barra de direcciones.</li></ol></div></div></div></div>'
    +caja("Ábrela en otro dispositivo","ojo")+'<div class="qr240"><img src="img/qr-mitopia.svg" width="220" height="220" alt="Código QR para abrir Mitopía"><div><p>Apunta la cámara de tu celular a este código para abrir Mitopía.</p><p class="mini">'+b(url)+'</p><p><button class="btn inst-comparte">Compartir Mitopía</button></p><p class="mini">Tu partida vive en cada dispositivo. Para tenerla en los dos, entra con tu cuenta del <a href="jugadores.html">Mundo en línea</a>.</p></div></div></div></div></div>';
  var bt=p(".inst-boton",el);if(bt){instEv&&!ios&&(bt.hidden=!1);bt.addEventListener("click",function(){if(!instEv)return;instEv.prompt();instEv.userChoice.then(function(r){var s=p(".inst-estado",el);s&&(s.textContent=r.outcome==="accepted"?"¡Listo! Mitopía se está instalando.":"Cuando quieras, aquí estará el botón.");instEv=null;bt.hidden=!0})})}
  var cp=p(".inst-comparte",el);cp.addEventListener("click",function(){if(navigator.share)navigator.share({title:"Mitopía",text:"Ven a cuidar criaturas conmigo en Mitopía",url:url}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){se("Copié el enlace de Mitopía.")});else se(url)})
};


/* ---------- cada rueda con su tabla de premios (Torre Dona: más comida · Carrito: más pinceles) ---------- */
var TAB={arbol:[22,18,18,10,14,10,6,2],dulce:[18,12,34,8,12,8,6,2],aurora:[20,14,12,10,12,24,6,2]};
var NRU={arbol:"Rueda del Gran Árbol",dulce:"Rueda de la Torre Dona",aurora:"Rueda del Carrito"};
var tablaDe=function(rk){return Ta.map(function(l,i){return[l[0],TAB[rk][i]]})};
var R0=S.rueda;if(R0)S.rueda=function(a,e){var old=Ta;Ta=tablaDe($rk(a.get("en")));try{return R0(a,e)}finally{Ta=old}};
function premiosRueda(){
  if(_!=="rueda")return;var el=p("#rueda-dyn");if(!el||p(".premios240"))return;var rk=$rk(R.get("en")),t=tablaDe(rk);
  el.insertAdjacentHTML("afterend",'<details class="caja premios240"><summary>'+ico("rueda")+" Premios de la "+b(NRU[rk])+'</summary><div class="in"><ul>'+t.map(function(l){return"<li><b>"+b(l[0])+"</b> <span>"+l[1]+" %</span></li>"}).join("")+'</ul><p class="mini nota">'+(rk==="dulce"?"La Torre Dona da comida más seguido.":rk==="aurora"?"El Carrito da pinceles más seguido.":"La rueda clásica: más Mitopuntos.")+" Cada rueda se gira 3 veces al día.</p></div></details>")
}
/* ---------- enganches ---------- */
var hz0=S.hallazgo;if(hz0)S.hallazgo=function(a,e){var i=hz0(a,e);try{if(!i[1]){var kk=String(a.get("k")||"");V241()?V241().hallazgo(kk):sumaFama(kk.split("-")[0],15,e)}}catch(x2){}return i};
var ee0=ee;ee=function(){ee0();try{if(x&&c){famaDeHoy();premiosRueda();pintaVisitante();pintaEstrella();cajaTierra();islaFlorece();plazaEstatua();portada()}}catch(e){console.error(e)}};
window.MITOPIA_V240={m:m240,fnv:fnv,VIS:VIS,CAP:CAP,CT:CT,FN:FN,FPR:FPR,FI:FI,JT:JT,DESEOS:DESEOS,enHora:enHora,lugarNom:lugarNom,nomCom:nomCom,comidaO:comidaO,fiestaHoy:fiestaHoy,claveFi:claveFi,coleccionL:coleccion,pcCol:pcCol,ico:ico,caja:caja,MP:MP,AVS:AVS,
  repinta:function(){O(".vis240,.estrella240,.tierra240,.hoy240-p,.florece240-txt,.plaza240").forEach(function(n){n.remove()});var mp=p(".mapa");mp&&mp.classList.remove("florece240");pintaVisitante();pintaEstrella();cajaTierra();islaFlorece();plazaEstatua();portada();var dp=U.dataset.pagina;dp&&({mundo:1,misterio:1,coleccion:1}[dp])&&M[dp]&&M[dp]()},visitantes:visitantesHoy,noche:nocheDe,fiesta:fiestaHoy,horaDorada:horaDorada,coleccion:function(){return pcCol(coleccion())},titulos:titulos,nivelF:nivelF,tabla:function(rk){return tablaDe(rk)}};
})();
