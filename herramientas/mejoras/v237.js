/* v23.7 · Tu criatura: expediciones, encargos en cadena de los tenderos, personalidad y vínculo,
   cartas de la criatura al volver y secretos en los mapas (libro de hallazgos).
   Se inyecta dentro del IIFE de portal.js (tierras.py, paso 13), después del módulo v23.6. */
(function(){
var HR=36e5,MIN=6e4,AVS=function(ic,t,tx,r){try{window.MITOPIA_V236.avisa(ic,t,tx,r)}catch(e){}},MP=function(n){return"+"+q(n)+" MP"};
function icoN(n){return'<i class="ic ic-'+n+'" aria-hidden="true"></i>'}
function m237(){
  var k=c.clasico,m=k.m237;
  if(!m||typeof m!="object")m=k.m237={};
  ["cnt","hz","cad","expD"].forEach(function(f){if(!m[f]||typeof m[f]!="object")m[f]={}});
  if(!Array.isArray(m.cartas))m.cartas=[];
  if(!Array.isArray(m.hist))m.hist=[];
  m.expTot=m.expTot|0;
  return m
}
function nSab(){var s=(c.clasico.m236||{}).sab||{},n=0;for(var k in s)h.com[k]&&s[k]>0&&n++;return n}
function comidas(){return Object.keys(h.com).filter(function(t){return!(h.platoDe&&h.platoDe[t])})}
function tiempo(ms){ms=Math.max(0,ms);var mi=Math.ceil(ms/MIN);return mi<60?mi+" min":Math.floor(mi/60)+" h"+(mi%60?" "+mi%60+" min":"")}

/* ---------- personalidad y vínculo ---------- */
var VIN=[[0,"Recién llegados"],[30,"Conocidos"],[100,"Amigos"],[250,"Grandes amigos"],[500,"Mejores amigos"],[1e3,"Almas gemelas"]];
var ACT={acariciar:"los apapachos",banar:"los baños de burbujas",jugar:"jugar a la pelota",descansar:"las siestas largas"};
var PER={juguetona:"Siempre quiere una partida más, y otra, y otra.",valiente:"No le teme a nada… salvo a quedarse sin postre.",timida:"Habla bajito, pero te cuenta todo cuando están a solas.",curiosa:"Abre cada cajón y pregunta por qué el cielo es azul.",dormilona:"Puede dormir en cualquier lugar, hasta de pie.",glotona:"Huele la comida desde el otro lado de la isla."};
function nivelVin(v){var n=0;for(var i=0;i<VIN.length;i++)v>=VIN[i][0]&&(n=i);return n}
function gustos(t){var r=X("gusto"+t.species+(t.born||t.name)),cs=comidas(),ts=Object.keys($tt),as=Object.keys(ACT);return{com:cs[Math.floor(r()*cs.length)],tie:ts[Math.floor(r()*ts.length)],act:as[Math.floor(r()*as.length)]}}
function sumaVin(t,n,msg){
  if(!t||!(n>0))return;t.vin=(t.vin|0)+n;var nv=nivelVin(t.vin);
  if(nv>(t.vinN|0)){t.vinN=nv;var pr=3e3*nv;c.coins+=pr;W("¡Ahora somos "+VIN[nv][1].toLowerCase()+"!");
    var g=gustos(t),extra=nv===1?" Ya sabes su comida favorita: "+h.com[g.com][0]+".":nv===2?" Ya sabes su tierra favorita: "+$tt[g.tie]+".":nv===3?" Ya sabes lo que más le gusta: "+ACT[g.act]+".":"";
    AVS(icoN("corazon"),t.name+" y tú: "+VIN[nv][1],"Su vínculo creció."+extra,MP(pr));msg&&msg.push("¡Su vínculo creció: ahora son "+VIN[nv][1].toLowerCase()+"!")}
}

/* ---------- expediciones ---------- */
var DUR={paseo:["Paseo",30*MIN,[1500,3e3],[1,1],0,0,5],aventura:["Aventura",2*HR,[4e3,8e3],[1,2],.4,0,10],viaje:["Gran viaje",8*HR,[1e4,18e3],[2,3],.7,.2,20]};
var EXPMAX=3;
function deViaje(t){return t&&t.exp&&t.exp.fin>Date.now()}
function expHoy(m){return m.expD.d===D()?m.expD.n|0:0}

/* ---------- encargos en cadena ---------- */
function vtie(k){return(c.clasico.visTie||{})[k]|0}
function maxAcc(){var n=0;c.pets.forEach(function(t){n=Math.max(n,Object.keys(t.acc||{}).length)});return n}
function maxVin(){var n=0;c.pets.forEach(function(t){n=Math.max(n,t.vin|0)});return n}
var CNT={
  cocinar:function(){return c.clasico.m237.cnt.cocinar|0},comprar:function(){return c.clasico.m237.cnt.comprar|0},
  recetas:function(){return Object.keys(c.clasico.recetas||{}).length},partidas:function(){return c.stats.games|0},
  comidas:function(){return c.stats.comidas|0},cuidados:function(){return c.clasico.totalCuid|0},
  boveda:function(){return c.banco.boveda|0},hallazgos:function(){return Object.keys(c.clasico.m237.hz).length},
  sabores:nSab,acc:maxAcc,vin:maxVin,expediciones:function(){return c.clasico.m237.expTot|0},
  dulce:function(){return vtie("dulce")},oasis:function(){return vtie("oasis")}
};
/* paso: [texto, "dar", id, n] o [texto, contador, n, absoluto?] */
var CAD=[
  ["misha","Misha","cafeteria","Cocina","El recetario de la abuela","«Mi abuela tenía un recetario lleno de manchas de chocolate. Lo perdí, pero si me ayudas, ¡lo escribimos otra vez!»",
    [["Tráele 2 manzanas para la masa","dar","manzana",2],["Cocina 2 veces en la Cocina","cocinar",2],["Tráele 1 té de jazmín","dar","te",1],["Descubre 2 recetas nuevas","recetas",2]],[2e4,"pastel",2],"«¡Quedó mejor que el original! Toma, recién salido del horno»."],
  ["donoro","Don Oro","banco","Banco del Gran Árbol","La alcancía del Gran Árbol","«Ahorrar es como regar un árbol: poquito cada día y un día te da sombra. ¿Me acompañas?»",
    [["Guarda 10,000 MP en la bóveda","boveda",1e4,1],["Juega 3 partidas","partidas",3],["Tráele 1 mango dorado","dar","mango",1],["Guarda 50,000 MP en la bóveda","boveda",5e4,1]],[25e3,null,0],"«Tu alcancía ya da sombra. Aquí tienes tu recompensa, bien ganada»."],
  ["pelusi","Pelusi","magia","Boutique de Pelusi","El desfile de la Boutique","«¡Habrá desfile en la Plaza y necesito una modelo con estilo! ¿Tu criatura se anima?»",
    [["Ponle un accesorio a tu criatura","acc",1,1],["Compra 2 cosas en las tiendas","comprar",2],["Visita Villa Dulce para inspirarte","dulce",1,1],["Ponle 3 accesorios a la misma criatura","acc",3,1]],[2e4,"acc",0],"«¡Fue la estrella del desfile! Te regalo una pieza que no vendo en ninguna tienda»."],
  ["kiko","Kiko","bazar","Bazar de Kiko","El mapa de las nueve tierras","«Compré un mapa viejo con brillos dibujados por todas partes. Dicen que son secretos… ¿los buscamos?»",
    [["Encuentra 2 secretos en los mapas","hallazgos",2],["Visita Oasis Espejismo","oasis",1,1],["Tráele 1 dátiles con miel para el viaje","dar","datilesmiel",1],["Llega a 6 secretos encontrados","hallazgos",6,1]],[25e3,"acc",0],"«¡Qué gran exploración! Esto lo encontré en el fondo de un baúl: es tuyo»."],
  ["nutro","Nutro","supermercado","Supermercado de Nutro","La despensa de la Isla","«Se acerca la gran comida del Gran Árbol y mi despensa está vacía. ¡Ayúdame a llenarla!»",
    [["Tráele 3 fresas","dar","fresa",3],["Dale de comer 5 veces a tus criaturas","comidas",5],["Tráele 2 mazorcas","dar","maiz",2],["Llega a 10 sabores en tu libro","sabores",10,1]],[2e4,"sorpresa",3],"«¡La despensa está llena! Llévate algo de todo lo que trajiste»."],
  ["celeste","Celeste","mascotas","Refugio de criaturas","Amigos para siempre","«Las criaturas del Refugio preguntan cómo se hace un mejor amigo. ¿Les enseñamos?»",
    [["Cuida 5 veces a tus criaturas","cuidados",5],["Manda a una criatura de expedición","expediciones",1],["Llega a «Conocidos» con una criatura","vin",30,1],["Llega a «Amigos» con una criatura","vin",100,1]],[3e4,null,0],"«Ahora todas quieren una amistad como la suya. Gracias por enseñarnos»."]
];
var PASO_MP=3e3;
function cadEstado(m,ch){var s=m.cad[ch[0]];if(!s||typeof s!="object")s=m.cad[ch[0]]={p:0};return s}
function pasoValor(st,s){if(st[1]==="dar")return Math.min(c.inv[st[2]]|0,st[3]);var v=CNT[st[1]]();return st[3]?v:v-(s.b|0)}
function pasoMeta(st){return st[1]==="dar"?st[3]:st[2]}
function pasoListo(st,s){return pasoValor(st,s)>=pasoMeta(st)}
function iniciaPaso(ch,s){var st=ch[6][s.p];st&&st[1]!=="dar"&&!st[3]&&(s.b=CNT[st[1]]())}
function terminaPaso(m,ch,s,msg){
  var st=ch[6][s.p];if(st[1]==="dar")c.inv[st[2]]-=st[3];
  s.p++;c.coins+=PASO_MP;fe(3,msg);
  if(s.p>=ch[6].length){s.fin=Date.now();var pr=ch[7],t=pr[0],ex="";c.coins+=t;
    if(pr[1]==="acc"){var o=qt();ex=o?" y "+o:""}
    else if(pr[1]==="sorpresa"){for(var i=0;i<pr[2];i++){var f=ye();c.inv[f]=(c.inv[f]|0)+1;ex+=(i?", ":" y ")+h.com[f][0]}}
    else if(pr[1]){c.inv[pr[1]]=(c.inv[pr[1]]|0)+pr[2];ex=" y "+pr[2]+" × "+h.com[pr[1]][0]}
    W("Terminamos el encargo «"+ch[4]+"» de "+ch[1]+".");
    AVS(retrato(ch,48),ch[1]+": ¡encargo terminado!","«"+ch[4]+"». Premio: "+q(t)+" MP"+ex+".",MP(t+PASO_MP));return}
  iniciaPaso(ch,s);AVS(retrato(ch,48),ch[1]+": ¡gracias!","Paso "+s.p+" de "+ch[6].length+" del encargo «"+ch[4]+"».",MP(PASO_MP))
}
function retrato(ch,n){return'<img class="sabio-cara" src="img/tenderos22/'+ch[2]+'-retrato.webp" width="'+n+'" height="'+n+'" alt="'+b(ch[1])+'" decoding="async" loading="lazy">'}

/* ---------- secretos de los mapas ---------- */
var HZ={
  isla:[["La hoja que canta","Entre las raíces del Gran Árbol hay una hoja que tararea bajito. Dicen que el árbol canta cada vez que alguien nuevo llega a la isla."],["Iniciales en la banca","Alguien talló dos iniciales y la fecha del primer día de Mitopía. Nadie recuerda quiénes fueron."],["La puertecita del tronco","Al pie del Gran Árbol hay una puerta del tamaño de un ratón. Está cerrada, pero del otro lado se oye una risa."]],
  aurora:[["El trineo olvidado","Un trineo pequeño con cascabeles que ya no suenan. En la tabla dice: «Para quien llegue más lejos»."],["Hielo con estrellas","Bajo el hielo del lago brillan estrellas que no están en el cielo. Si las cuentas, siempre te sale un número distinto."],["Guantes de mil colores","Unos guantes tejidos con hilos de aurora. Están tibios, como si alguien se los acabara de quitar."]],
  caldera:[["El engrane que late","Un engrane suelto da vueltas solo, al ritmo de un corazón. Los mineros dicen que es el reloj de la montaña."],["Mapa de túneles","En la roca alguien dibujó túneles que bajan y bajan… y terminan en un dibujo del Gran Árbol."],["Lámpara de lava","Una lámpara que no quema y nunca se apaga. Al acercarla, las sombras forman letras que no alcanzas a leer."]],
  coralina:[["Botella con mensaje","Dentro hay un papel mojado: «Si encuentras esto, la marea ya sabe tu nombre»."],["La caracola que responde","Le preguntas algo a la caracola y contesta con el sonido de una ola. Parece que dijo «sí»."],["Perla de dos colores","Mitad rosa, mitad azul. En Coralina dicen que es la mitad de un regalo."]],
  cempasuchil:[["Pétalos que señalan","Un camino de pétalos naranjas lleva a una vela encendida. Nadie la prendió, pero huele a pan recién hecho."],["La calaverita sonriente","Una calaverita de azúcar con tu nombre escrito. Te guiña un ojo cuando no la miras."],["Papel picado con historia","Las figuras del papel picado cuentan una historia: un árbol, una semilla y nueve tierras alrededor."]],
  draco:[["Escama de dragón","Una escama tibia y brillante. Si la acercas al oído se escucha un ronroneo enorme y lejano."],["Huevo de piedra","Parece una piedra, pero tiene grietas doradas. Mejor dejarlo donde está… por ahora."],["El estandarte roto","La mitad de un estandarte con un árbol bordado. La otra mitad, dicen, está en la Ciudad de los Héroes."]],
  dulce:[["Chicle de cristal","Un chicle tan viejo que ya se volvió cristal. Todavía sabe a fresa."],["Receta secreta","Una receta escrita con chispas de chocolate. La última línea dice: «y una pizca de risa»."],["Puerta de galleta","Una puerta de galleta en una pared de caramelo. Del otro lado alguien hornea de madrugada."]],
  heroes:[["La medalla sin dueño","Una medalla con un árbol grabado y la palabra «gracias». No dice a quién."],["La otra mitad del estandarte","Aquí está la otra mitad del estandarte de Isla Draco. Juntas, dicen, forman una promesa."],["Huellas de capa","Unas huellas que se detienen de golpe, como si alguien hubiera salido volando."]],
  oasis:[["El espejismo amable","Ves un lago que no existe. Al acercarte, el espejismo te deja una gota de agua fresca en la mano."],["Reloj de arena al revés","La arena sube en vez de bajar. Los viajeros dicen que así se cuenta el tiempo en los sueños."],["Constelación en la duna","El viento dibujó en la arena las mismas estrellas que viste bajo el hielo de Aurora."]],
  central:[["La brújula de nueve puntas","Una brújula con nueve agujas, una por tierra. Todas apuntan, poco a poco, hacia el Gran Árbol."],["Nube con forma de criatura","Una nube con la forma de tu criatura pasa sobre el mapa y te saluda."],["Semilla dorada","Una semilla dorada que late suave. ¿Será del Gran Árbol? Guárdala: tal vez algún día sepas qué hacer con ella."]]
};
var HZN={central:"Mapa de Mitopía Central"};function hzNombre(k){return HZN[k]||$tt[k]||k}
function hzLugar(){return _==="mapa"?"central":$ti||""}
function hzPagina(k){return k==="central"?"mapa.html":$tp(k)}
var HZTOT=function(){var n=0;for(var k in HZ)n+=HZ[k].length;return n};
function hzPos(k,i){var r=X("hz237"+k+i);r();return[10+r()*80,14+r()*72]}

/* ---------- cartas ---------- */
var CA={
  ini:{juguetona:"¡Hola, hola! Te escribo rapidito porque me esperan para jugar.",valiente:"Querida persona favorita: hoy fui muy valiente.",timida:"Hola… te escribo bajito para contarte un secreto.",curiosa:"¿Sabías que las hojas tienen venitas? Bueno, te cuento.",dormilona:"Bostezo… perdón. Desperté y quise escribirte.",glotona:"Te escribo con las patitas un poco pegajosas, perdón."},
  mid:["Mientras no estabas fui a {T} y vi algo que brillaba entre las piedras.","Fui de paseo a {T}. Ahí alguien me contó que el Gran Árbol guarda un secreto.","Me escapé un ratito a {T} y aprendí una canción nueva. Te la canto cuando vuelvas.","Estuve mirando las nubes de {T}. Una tenía tu forma, ¡te lo juro!","En {T} hice una nueva amistad. Le hablé mucho de ti."],
  fin:["Te guardé algo en la mochila. ¡Que te guste!","Te espero con muchas ganas de jugar.","Ya quiero que me cuentes qué hiciste tú.","Gracias por cuidarme tanto."]
};
function nuevaCarta(m,gap){
  var vivos=c.pets.filter(function(t){return!deViaje(t)});if(!vivos.length)return;
  var r=X("carta237"+D()+(x||"")),t=vivos[Math.floor(r()*vivos.length)],g=gustos(t),tie=r()<.6?g.tie:Object.keys($tt)[Math.floor(r()*9)];
  var txt=(CA.ini[t.persona]||CA.ini.juguetona)+" "+CA.mid[Math.floor(r()*CA.mid.length)].replace("{T}",$tt[tie]||"la isla")+" "+CA.fin[Math.floor(r()*CA.fin.length)];
  var reg="";if(r()<.5){c.inv[g.com]=(c.inv[g.com]|0)+1;reg="com:"+g.com}else{c.coins+=2e3;reg="mp:2000"}
  var ca={d:D(),de:t.name,sp:t.species,txt:txt,reg:reg,nueva:1,dias:Math.floor(gap/864e5)};
  m.cartas.unshift(ca);m.cartas.length>15&&(m.cartas.length=15);m.cartaD=D()
}
function regaloTxt(ca){return ca.reg.indexOf("com:")===0?(h.com[ca.reg.slice(4)]||["una comida"])[0]+" (ya está en tu mochila)":"2,000 Mitopuntos"}

/* ---------- revisión en cada carga ---------- */
function revisa(){
  var m=m237(),msg=[],now=Date.now();
  /* vuelven las expediciones */
  c.pets.forEach(function(t){var e=t.exp;if(!e||e.fin>now)return;delete t.exp;var d=DUR[e.dur]||DUR.paseo,out=[];
    c.coins+=e.mp;out.push(q(e.mp)+" MP");(e.com||[]).forEach(function(f){h.com[f]&&(c.inv[f]=(c.inv[f]|0)+1,out.push(h.com[f][0]))});
    if(e.est){var es=c.clasico.estampas=c.clasico.estampas||{},l=es[e.tie]=es[e.tie]||[],fal=[1,2,3,4].filter(function(n){return l.indexOf(n)<0});fal.length&&(l.push(fal[0]),out.push("la estampa "+fal[0]+" de "+$tt[e.tie]))}
    if(e.acc){var o=qt();o&&out.push(o)}
    t.needs&&(t.needs.f=de((t.needs.f|0)+20,0,100));sumaVin(t,d[6],msg);fe(4,msg);
    m.hist.unshift({de:t.name,tie:e.tie,dur:e.dur,t:now,out:out});m.hist.length>12&&(m.hist.length=12);
    W("Volví de mi "+d[0].toLowerCase()+" por "+($tt[e.tie]||"Mitopía")+".");
    AVS(icoN("mapa"),"¡"+t.name+" volvió de "+$tt[e.tie]+"!","Trajo: "+out.join(", ")+".","")});
  /* vínculo por partidas jugadas (máx. 10 al día) */
  var g=c.stats.games|0;if(typeof m.g!="number")m.g=g;if(g>m.g){var a=Y();if(a&&!deViaje(a)){m.vgD!==D()&&(m.vgD=D(),m.vgN=0);var n=Math.min(g-m.g,10-(m.vgN|0));n>0&&(m.vgN=(m.vgN|0)+n,sumaVin(a,n,msg))}m.g=g}
  /* encargos en cadena: los pasos que no son de entregar se cumplen solos */
  CAD.forEach(function(ch){var s=cadEstado(m,ch);if(s.fin)return;if(s.p===0&&!s.ini){s.ini=1;iniciaPaso(ch,s)}var st=ch[6][s.p];st&&st[1]!=="dar"&&pasoListo(st,s)&&terminaPaso(m,ch,s,msg)});
  msg.forEach(function(t){/^¡Subiste/.test(t)&&AVS(icoN("estrella"),"¡Subiste de nivel!",t,"")})
}

/* ---------- acciones ---------- */
S.expedicion=function(a,e){
  var m=m237(),i=+a.get("i"),t=c.pets[i],d=DUR[a.get("dur")],tie=a.get("tierra");
  if(!t)return["Elige una criatura.",1];if(!d)return["Elige cuánto dura la expedición.",1];if(!$tt[tie])return["Elige una tierra.",1];
  if(t.exp)return[t.name+" ya está de expedición.",1];if(expHoy(m)>=EXPMAX)return["Hoy ya salieron "+EXPMAX+" expediciones. Mañana puedes mandar más.",1];
  var r=X("exp237"+(t.born||t.name)+Date.now()),mp=Math.round((d[2][0]+r()*(d[2][1]-d[2][0]))/100)*100,nc=d[3][0]+Math.floor(r()*(d[3][1]-d[3][0]+1)),cs=comidas(),com=[];
  for(var k=0;k<nc;k++)com.push(cs[Math.floor(r()*cs.length)]);
  t.exp={tie:tie,dur:a.get("dur"),ini:Date.now(),fin:Date.now()+d[1],mp:mp,com:com,est:r()<d[4],acc:r()<d[5]};
  m.expD={d:D(),n:expHoy(m)+1};m.expTot++;W("Salí de "+d[0].toLowerCase()+" a "+$tt[tie]+".");
  return[t.name+" salió de "+d[0].toLowerCase()+" a "+$tt[tie]+". Vuelve en "+tiempo(d[1])+"."]
};
S.cadena=function(a,e){
  var m=m237(),ch=CAD.filter(function(o){return o[0]===a.get("t")})[0];if(!ch)return["Ese encargo no existe.",1];
  var s=cadEstado(m,ch);if(s.fin)return["Ya terminaste ese encargo. ¡Gracias!",1];var st=ch[6][s.p];
  if(!pasoListo(st,s))return[st[1]==="dar"?"Te falta: "+(h.com[st[2]]||["?"])[0]+" ("+(c.inv[st[2]]|0)+" de "+st[3]+")":"Todavía no: "+st[0]+".",1];
  terminaPaso(m,ch,s,e);return["¡"+ch[1]+" está feliz!",0]
};
S.hallazgo=function(a,e){
  var m=m237(),k=String(a.get("k")||""),lug=k.split("-")[0],i=+k.split("-")[1];
  if(!HZ[lug]||!HZ[lug][i]||lug!==hzLugar())return["Aquí no hay nada escondido.",1];
  if(m.hz[k])return["Ya encontraste este secreto.",1];
  m.hz[k]=D();c.coins+=2e3;fe(3,e);var f=HZ[lug][i],todos=HZ[lug].every(function(_x,j){return m.hz[lug+"-"+j]}),ex="";
  todos&&(c.coins+=5e3,ex=" ¡Encontraste los 3 secretos de "+hzNombre(lug)+"! Premio extra: 5,000 MP.");
  var tot=Object.keys(m.hz).length;tot===HZTOT()&&!m.hzFin&&(m.hzFin=1,c.coins+=5e4,ex+=" ¡Y completaste el libro de hallazgos! 50,000 MP.");
  W("Encontramos un secreto: "+f[0]+".");
  return["¡Secreto encontrado! «"+f[0]+"». "+f[1]+" Ganaste 2,000 MP."+ex]
};

/* ---------- enganches ---------- */
function bloqueo(r){var t=c.pets[+r.get("i")];return deViaje(t)?[t.name+" está de expedición en "+$tt[t.exp.tie]+". Vuelve en "+tiempo(t.exp.fin-Date.now())+".",1]:null}
var co0=S.comer;S.comer=function(r,o){var bl=bloqueo(r);if(bl)return bl;var i=co0(r,o);try{if(!i[1]){var t=c.pets[+r.get("i")],g=gustos(t),fav=r.get("comida")===g.com;sumaVin(t,fav?6:2,o);fav&&(t.needs.f=de((t.needs.f|0)+10,0,100),i[0]+=" ¡Es su comida favorita!"+(t.vinN>=1?"":" (ahora ya lo sabes)"),t.vinN<1&&(t.favVista=1))}}catch(e){}return i};
var cu0=S.cuidar;S.cuidar=function(r,o){var bl=bloqueo(r);if(bl)return bl;var i=cu0(r,o);try{if(!i[1]){var t=c.pets[+r.get("i")],g=gustos(t),fav=r.get("tipo")===g.act;sumaVin(t,fav?6:3,o);fav&&(i[0]+=" ¡Le encanta!")}}catch(e){}return i};
var ck0=S.cocinar;S.cocinar=function(r,o){var i=ck0(r,o);try{i[1]||(m237().cnt.cocinar=(m237().cnt.cocinar|0)+1)}catch(e){}return i};
var cp0=S.comprar;S.comprar=function(r,o){var i=cp0(r,o);try{i[1]||(m237().cnt.comprar=(m237().cnt.comprar|0)+1)}catch(e){}return i};
var kt0=kt;kt=function(){var r=kt0.apply(this,arguments);try{if(x&&c){var m=m237(),gap=Date.now()-(c.last||Date.now());gap>=18*HR&&m.cartaD!==D()&&c.pets.length&&nuevaCarta(m,gap)}}catch(e){console.error(e)}return r};
var Kn0=Kn;Kn=function(){try{x&&c&&revisa()}catch(e){console.error(e)}return Kn0()};
Ea.push(["secretos","Buscasecretos (30 secretos de los mapas)","kipo",function(a){return Object.keys((a.clasico.m237||{}).hz||{}).length>=30}],["alma","Alma gemela (vínculo máximo)","pelusa",function(a){return a.pets.some(function(t){return(t.vin|0)>=1e3})}],["viajera","Viajera (10 expediciones)","pipin",function(a){return((a.clasico.m237||{}).expTot|0)>=10}]);

/* ---------- lo que se ve ---------- */
function barra(v,n){var pc=Math.max(0,Math.min(100,Math.round(v/n*100)));return'<span class="barra236" role="meter" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+Math.min(v,n)+'"><i style="width:'+pc+'%"></i></span>'}
function entra(el,t){el.innerHTML='<p class="centro"><a href="entrar.html">Entra</a> para ver '+t+".</p>"}
function cajaVinculo(i){
  var t=c.pets[i],v=t.vin|0,n=nivelVin(v),sig=VIN[n+1],g=gustos(t),per=PER[t.persona]||"";
  var fila=function(ok,et,val){return"<li><b>"+et+":</b> "+(ok?b(val):'<span class="nota">??? <small>(se descubre con más vínculo)</small></span>')+"</li>"};
  return'<div class="caja vinculo237"><h2>'+icoN("corazon")+" Vínculo y gustos</h2><div class=\"in\"><p><b>"+b(t.name)+" y tú:</b> "+VIN[n][1]+(sig?" · faltan "+(sig[0]-v)+" puntos para «"+sig[1]+"»":" · ¡el vínculo más fuerte que existe!")+"</p>"+barra(sig?v-VIN[n][0]:1,sig?sig[0]-VIN[n][0]:1)+
    '<ol class="vin237">'+VIN.map(function(o,j){return'<li class="'+(j<=n?"ok":"")+'">'+o[1]+"</li>"}).join("")+"</ol><ul>"+(per?"<li><b>Personalidad:</b> "+b(per)+"</li>":"")+fila(n>=1||t.favVista,"Comida favorita",h.com[g.com][0])+fila(n>=2,"Tierra favorita",$tt[g.tie])+fila(n>=3,"Lo que más le gusta",ACT[g.act])+
    '</ul><small class="nota">El vínculo crece al darle de comer, cuidarla, jugar partidas y mandarla de expedición. Con su comida favorita y lo que más le gusta crece más rápido.</small><p class="fila"><a class="btn chico" href="expediciones.html">'+icoN("mapa")+' Expediciones</a><a class="btn chico" href="encargos.html">'+icoN("tienda")+' Encargos de los tenderos</a></p></div></div>'
}
function cajaCartas(){
  var m=m237();if(!m.cartas.length)return'<div class="caja cartas237"><h2>'+icoN("pluma")+' Cartas de tus criaturas</h2><div class="in"><p class="nota">Cuando vuelvas después de un día o más, una de tus criaturas te dejará una carta.</p></div></div>';
  return'<div class="caja cartas237"><h2>'+icoN("pluma")+" Cartas de tus criaturas</h2><div class=\"in\">"+m.cartas.map(function(ca,j){return"<details"+(j?"":" open")+'><summary><b>'+b(ca.de)+"</b> · "+b(ca.d)+"</summary><p class=\"carta237\">"+b(ca.txt)+"<br><small>Regalo: "+b(regaloTxt(ca))+"</small></p></details>"}).join("")+"</div></div>"
}
var mcr0=M.criatura;M.criatura=function(){mcr0();try{var a=p("#criatura-dyn");if(!a||!x||!c.pets.length)return;var i=xe(),t=c.pets[i],hh="";
  t.exp&&(hh+='<p class="viaje237">'+icoN("mapa")+" <b>"+b(t.name)+"</b> está de "+DUR[t.exp.dur][0].toLowerCase()+" en "+b($tt[t.exp.tie])+'. Vuelve en <span data-fin="'+t.exp.fin+'">'+tiempo(t.exp.fin-Date.now())+'</span>. <a href="expediciones.html">Ver expediciones</a></p>');
  var d=a.querySelector(".dos");d?d.insertAdjacentHTML("afterend",hh+cajaVinculo(i)):a.insertAdjacentHTML("beforeend",hh+cajaVinculo(i));a.insertAdjacentHTML("beforeend",cajaCartas())}catch(e){console.error(e)}};
M.expediciones=function(){
  var a=p("#expediciones-dyn");if(!a)return;if(!x)return entra(a,"tus expediciones");var m=m237();
  if(!c.pets.length){a.innerHTML=ta();return}
  var quedan=EXPMAX-expHoy(m),opT=Object.keys($tt).map(function(k){return'<option value="'+k+'">'+b($tt[k])+"</option>"}).join(""),opD=Object.keys(DUR).map(function(k){var d=DUR[k];return'<option value="'+k+'">'+d[0]+" · "+tiempo(d[1])+" · "+q(d[2][0])+"–"+q(d[2][1])+" MP</option>"}).join("");
  var tarj=c.pets.map(function(t,i){var e=t.exp,ret=ne(i,96,t.name);
    if(e){var d=DUR[e.dur]||DUR.paseo,pas=Math.max(0,Math.min(1,(Date.now()-e.ini)/(e.fin-e.ini)));return'<div class="exp237 fuera"><span class="exp-ret">'+ret+'</span><div><b>'+b(t.name)+"</b><p>De "+d[0].toLowerCase()+" en <b>"+b($tt[e.tie])+"</b></p>"+barra(Math.round(pas*100),100)+'<small>Vuelve en <span data-fin="'+e.fin+'">'+tiempo(e.fin-Date.now())+"</span></small></div></div>"}
    return'<div class="exp237"><span class="exp-ret">'+ret+'</span><div><b>'+b(t.name)+"</b>"+(quedan>0?'<form class="fila exp-form" action="expediciones.html" method="get"><input type="hidden" name="accion" value="expedicion"><input type="hidden" name="i" value="'+i+'"><label>Tierra<br><select name="tierra">'+opT+'</select></label><label>Duración<br><select name="dur">'+opD+'</select></label><button class="verde-b chico">¡Que se vaya de viaje!</button></form>':'<p class="nota">Está en casa. Mañana podrá salir de expedición.</p>')+"</div></div>"}).join("");
  var hist=m.hist.length?'<div class="caja"><h2>'+icoN("libro")+' Diario de viajes</h2><div class="in"><ul class="hist237">'+m.hist.map(function(o){return"<li><b>"+b(o.de)+"</b> volvió de "+b((DUR[o.dur]||DUR.paseo)[0].toLowerCase())+" en "+b($tt[o.tie]||"")+": "+b(o.out.join(", "))+".</li>"}).join("")+"</ul></div></div>":"";
  a.innerHTML='<p class="centro">Manda a tus criaturas a explorar las tierras de Mitopía. Vuelven solas, con Mitopuntos, comida y a veces estampas u objetos de colección. Hoy pueden salir <b>'+Math.max(0,quedan)+"</b> de "+EXPMAX+" expediciones más.</p>"+'<p class="centro nota">Mientras viajan no se les puede dar de comer ni cuidar; al volver llegan felices.</p><div class="exps237">'+tarj+"</div>"+hist;
  reloj()
};
function reloj(){var els=O("[data-fin]");if(!els.length)return;var f=function(){var fin=0;els.forEach(function(e){var ms=+e.getAttribute("data-fin")-Date.now();ms<=0?(e.textContent="¡ya llegó!",fin++):e.textContent=tiempo(ms)});fin&&fin===els.length&&(clearInterval(iv),setTimeout(function(){location.replace(location.pathname)},1500))},iv=setInterval(f,3e4);f()}
M.encargos=function(){
  var a=p("#encargos-dyn");if(!a)return;if(!x)return entra(a,"los encargos");var m=m237(),hechos=0;
  var l=CAD.map(function(ch){var s=cadEstado(m,ch);s.fin&&hechos++;var tot=ch[6].length;
    var pasos='<ol class="pasos237">'+ch[6].map(function(st,j){var cl=j<s.p||s.fin?"ok":j===s.p?"aqui":"";var det="";if(j===s.p&&!s.fin){var v=Math.max(0,pasoValor(st,s)),me=pasoMeta(st);det=barra(v,me)+'<small class="nota">'+q(Math.min(v,me))+" de "+q(me)+"</small>"+(st[1]==="dar"?(v>=me?' <a class="btn chico verde-b" href="encargos.html?accion=cadena&t='+ch[0]+'">Entregar</a>':' <small class="nota">Cómpralo en el <a href="mercado.html">Mercado</a> o búscalo en tu <a href="mochila.html">mochila</a>.</small>'):"")}return'<li class="'+cl+'">'+b(st[0])+det+"</li>"}).join("")+"</ol>";
    var pr=ch[7],prT=q(pr[0])+" MP"+(pr[1]==="acc"?" + un objeto de colección":pr[1]==="sorpresa"?" + "+pr[2]+" comidas sorpresa":pr[1]?" + "+pr[2]+" × "+h.com[pr[1]][0]:"");
    return'<div class="cadena237'+(s.fin?" hecha":"")+'">'+retrato(ch,88)+'<div><p class="nota">'+b(ch[1])+" · "+b(ch[3])+"</p><h3>"+b(ch[4])+"</h3><p><i>"+b(s.fin?ch[8]:ch[5])+"</i></p>"+pasos+'<small class="nota">'+(s.fin?"✔ Terminado":"Paso "+(s.p+1)+" de "+tot+" · "+q(PASO_MP)+" MP por paso · premio final: "+prT)+"</small></div></div>"}).join("");
  a.innerHTML='<p class="centro">Los tenderos de la Isla te piden ayuda con historias de varios pasos. Los pasos que no son de entregar algo se cumplen solos cuando los logras. Llevas <b>'+hechos+"</b> de "+CAD.length+" encargos terminados.</p>"+l
};
M.hallazgos=function(){
  var a=p("#hallazgos-dyn");if(!a)return;if(!x)return entra(a,"tu libro de hallazgos");var m=m237(),n=Object.keys(m.hz).length,T=HZTOT();
  var l=Object.keys(HZ).map(function(k){var f=HZ[k].filter(function(_x,j){return m.hz[k+"-"+j]}).length;return'<div class="caja hz237"><h2><a href="'+hzPagina(k)+'">'+b(hzNombre(k))+"</a> <small>"+f+"/"+HZ[k].length+'</small></h2><div class="in"><ul>'+HZ[k].map(function(e,j){var d=m.hz[k+"-"+j];return d?'<li class="ok"><b>✦ '+b(e[0])+"</b><br>"+b(e[1])+' <small class="nota">('+b(d)+")</small></li>":'<li class="no"><b>???</b> <small class="nota">Busca un brillo escondido en el mapa de '+b(hzNombre(k))+".</small></li>"}).join("")+"</ul></div></div>"}).join("");
  a.innerHTML='<p class="centro">En cada mapa hay tres brillos escondidos. Tócalos para descubrir los secretos de Mitopía. Llevas <b>'+n+"</b> de "+T+".</p>"+barra(n,T)+'<div class="hzs237">'+l+"</div>"
};
function brillos(){
  var lug=hzLugar();if(!lug||!HZ[lug])return;var mp=p(".mapa");if(!mp)return;var m=m237(),pg=location.pathname.split("/").pop()||"index.html";
  HZ[lug].forEach(function(e,j){var k=lug+"-"+j;if(m.hz[k])return;var ps=hzPos(lug,j),el=z.createElement("a");el.className="brillo237";el.href=pg+"?accion=hallazgo&k="+k;el.style.left=ps[0].toFixed(1)+"%";el.style.top=ps[1].toFixed(1)+"%";el.setAttribute("aria-label","Algo brilla aquí");el.title="¿Qué brilla ahí?";el.style.setProperty("--d",(j*.7).toFixed(1)+"s");mp.appendChild(el)})
}
function muestraCarta(){
  var m=c.clasico.m237;if(!m||!m.cartas.length||!m.cartas[0].nueva||R.get("aviso"))return;if(p(".dlg")){setTimeout(muestraCarta,700);return}var ca=m.cartas[0];ca.nueva=0;Le();
  Te({titulo:"¡Tienes una carta!",icono:'<img src="img/especies/'+b(ca.sp)+'.webp" width="76" height="76" alt="">',nombre:"De "+ca.de,texto:ca.txt+" Regalo: "+regaloTxt(ca)+".",botones:[{txt:"Ver mis cartas",cls:"azul",href:"criatura.html"},{txt:"¡Qué bonito!",cls:"verde-b"}]})
}
var ee0=ee;ee=function(){ee0();try{if(x&&c){brillos();muestraCarta()}}catch(e){console.error(e)}};
window.MITOPIA_V237={m:function(){return c&&c.clasico&&c.clasico.m237},envejece:function(hr){c.last=Date.now()-hr*HR;return MITOPIA_CLASICA.escribe(x,c)},pets:function(){return c&&c.pets},gustos:function(i){return c&&c.pets[i]&&gustos(c.pets[i])}};
})();
