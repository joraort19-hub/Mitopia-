/* Mitopía v24.5 (tierras.py, paso 21).
   - 6 comidas especiales: dejan Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles.
     Ambrosía y Néctar estelar se venden solo en el Bazar de Kiko (Ultra legendario).
   - Perfil: el panel de cuidados va justo debajo de la criatura.
   - Ruedas: se gira sin recargar la página y el premio sale en una ventana al centro.
   - Acciones que vuelven a la misma página: la página se queda donde estaba y el aviso flota.
   - Enciclopedia de Mitpets: tarjetas con el dibujo completo y una vista completa.
   - Cuenta bloqueada por la administración: pantalla de bloqueo. */
(function(){
var ESP245={pz_omelette_oro:1,pz_gelatina_oro:1,pz_sopa_luna:1,pz_pan_oro:1,ambrosia:1,nectar:1},BAZ245={ambrosia:1,nectar:1};
window.MITOPIA_V245={esp:ESP245};
var MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],DIA=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
var habiles=function(t0,n){var d=new Date(t0),k=0;while(k<n){d.setDate(d.getDate()+1);var w=d.getDay();w!==0&&w!==6&&k++}return d.getTime()};
var fechaLarga=function(t){var d=new Date(t);return DIA[d.getDay()]+" "+d.getDate()+" de "+MES[d.getMonth()]};
var activo=function(t){return!!(t&&t.lleno245&&t.lleno245>Date.now())};
var llena=function(){if(!x||!c||!c.pets)return;c.pets.forEach(function(t){if(!t)return;if(activo(t)){t.needs=t.needs||{};["h","e","f","l"].forEach(function(k){t.needs[k]=100})}else if(t.lleno245)delete t.lleno245})};
var kt5=kt;kt=function(){var r=kt5.apply(this,arguments);try{llena()}catch(e){}return r};
var Le5=Le;Le=function(){try{llena()}catch(e){}return Le5.apply(this,arguments)};

/* comer una comida especial */
var co5=S.comer;S.comer=function(a,e){var id=a.get("comida"),r=co5(a,e);try{if(!r[1]&&ESP245[id]){var t=c.pets[+a.get("i")];if(t){var base=activo(t)?t.lleno245:Date.now();t.lleno245=habiles(base,5);t.needs=t.needs||{};["h","e","f","l"].forEach(function(k){t.needs[k]=100});r[0]+=" ✦ ¡Comida especial! "+t.name+" queda al 100 % en todo hasta el "+fechaLarga(t.lleno245)+"."}}}catch(er){}return r};

/* Ambrosía y Néctar estelar: solo en el Bazar de Kiko */
var cp5=S.comprar;S.comprar=function(a,e){var t=a.get("t"),id=a.get("id");if(t==="com"&&BAZ245[id]&&h.com[id]){if(a.get("tienda")!=="bazar")return[h.com[id][0]+" ya no se vende aquí: ahora la trae Kiko en su Bazar.",1];if(!Ia())return["La caravana de Kiko no está hoy. Vuelve un día de Bazar.",1]}return cp5(a,e)};
var MB5=M.bazar;M.bazar=function(){MB5&&MB5();try{var a=p("#bazar-dyn");if(!a||!Ia()||p(".manjar245"))return;var ks=Object.keys(BAZ245).filter(function(k){return h.com[k]});if(!ks.length)return;
  a.insertAdjacentHTML("afterbegin",'<div class="caja manjar245"><h2><i class="ic ic-estrella" aria-hidden="true"></i> Manjares de leyenda</h2><div class="in"><p>Kiko los trae del otro lado del mar en su caravana. Quien los prueba queda con <b>Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles</b>.</p><div class="tarjetas">'+ks.map(function(k){return St("com",k,"bazar",h.com[k][5]).replace('<small></small>','<small><span class="rz245">Ultra legendario</span></small>')}).join("")+"</div></div></div>")}catch(er){console.error(er)}};

/* marcas en la mochila */
var marca=function(){O(".m238-it[data-id]").forEach(function(b0){ESP245[b0.dataset.id]&&!b0.querySelector(".esp245")&&(b0.classList.add("es245"),b0.insertAdjacentHTML("beforeend",'<span class="esp245" title="Deja todo al 100 % por 5 días hábiles">Especial</span>'))});O("#sel-comida option").forEach(function(o){ESP245[o.value]&&o.textContent.indexOf("✦")<0&&(o.textContent+=" · ✦ todo al 100 % por 5 días hábiles")})};

/* ---------- perfil: panel de cuidados debajo de la criatura ---------- */
var IC={h:"comida",e:"rayo",f:"corazon",l:"gota"};
var perfil=function(){var a=p("#criatura-dyn");if(!a||!c||!c.pets.length)return;var cen=p(".dos>.centro",a);if(!cen||p(".cuida245",a))return;var i=xe(),t=c.pets[i];if(!t)return;
  var cuid=[].filter.call(O(".caja",a),function(k){var h2=p("h2",k);return h2&&h2.textContent.trim()==="Cuidados"})[0],bot=cuid?p(".in",cuid):null;
  var pan=z.createElement("section");pan.className="caja cuida245";pan.setAttribute("aria-label","Cuidados de "+t.name);
  var ll=activo(t);
  pan.innerHTML='<h2><i class="ic ic-corazon" aria-hidden="true"></i> Cuidados</h2><div class="in">'+(ll?'<p class="lleno245"><span aria-hidden="true">✦</span> Comió algo especial: todo al 100 % hasta el <b>'+fechaLarga(t.lleno245)+"</b>.</p>":"")+'<div class="nec245">'+Mt.map(function(s){var v=Math.round(de(t.needs[s[0]],0,100));return'<div class="n245'+(v<35?" bajo":"")+'" style="--c:'+s[2]+'"><i class="ic ic-'+IC[s[0]]+'" aria-hidden="true"></i><span>'+s[1]+'</span><div class="barra" role="meter" aria-label="'+s[1]+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+v+'"><i style="width:'+v+"%;--c:"+s[2]+'"></i></div><b>'+v+"</b></div>"}).join("")+"</div></div>";
  if(bot){var acc=z.createElement("div");acc.className="acc245";[].slice.call(bot.children).forEach(function(k){acc.appendChild(k)});p(".in",pan).appendChild(acc);cuid.remove()}
  cen.appendChild(pan);var dat=cen.nextElementSibling;dat&&O(".nec",dat).forEach(function(n){n.remove()});
  var h2=p("h2",cen),ret=p(".retrato-vivo",cen);h2&&ret&&cen.insertBefore(h2,ret);cen.classList.add("centro245")};

/* ---------- ruedas: girar sin salir de la página ---------- */
var W5=null,girando=0,SL=[0,1,2,3,4,5,0,1,2,6,4,7];
var MR5=M.rueda;M.rueda=function(){var R22=window.Rueda22,c0=R22&&R22.crea;if(c0)R22.crea=function(){var w=c0.apply(this,arguments);W5=w;return w};try{MR5&&MR5()}finally{if(c0)R22.crea=c0}};
var ses=function(){try{return!!(localStorage.getItem("mitopia_nube")||sessionStorage.getItem("mitopia_nube"))}catch(e){return!1}};
var monedas=function(){O('a.pildora[href="banco.html"]').forEach(function(a){a.innerHTML='<span class="moneda"></span>'+q(c.coins)});O('.barra-piel a[href="banco.html"] b').forEach(function(b0){b0.textContent=q(c.coins)+" MP"})};
var pintaDyn=function(rk){var e=p("#rueda-dyn");if(!e)return;var QL=$rmax-$rg(rk),OT=Object.keys($rn).filter(function(k){return k!==rk&&$rg(k)<$rmax});
  e.innerHTML=(QL>0?'<p><a class="btn grande verde-b" href="rueda.html?accion=rueda'+(rk==="arbol"?"":"&en="+rk)+'">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>'+QL+" de "+$rmax+"</b> vueltas hoy en esta rueda.</p>":"<p>Ya diste tus "+$rmax+" vueltas de hoy en esta rueda. ¡Vuelve mañana!</p>")+(OT.length?'<p class="mini">Cada rueda tiene sus propias vueltas. También puedes girar: '+OT.map(function(k){return'<a href="'+$rn[k][1]+'">'+$rn[k][0]+"</a> ("+($rmax-$rg(k))+")"}).join(" · ")+"</p>":"")};
var foto=function(){var r={};for(var k in c.inv||{})r["com:"+k]=c.inv[k]|0;for(var k2 in c.brushes||{})r["pin:"+k2]=c.brushes[k2]|0;return r};
var nuevo=function(a0){var b1=foto();for(var k in b1)if((b1[k]|0)>(a0[k]|0))return k;return null};
var premio=function(o,obj,msg,rk){var TT=["¡Ganaste Mitopuntos!","¡Ganaste Mitopuntos!","¡Te tocó algo de comer!","¡Ganaste Mitopuntos!","¡Uy, nada esta vez!","¡Te tocó un pincel!","¡¡Muchos Mitopuntos!!","¡¡PREMIO MAYOR!!"],MP=[5e3,1e4,0,25e3,0,0,5e4,1e5],t=obj?obj.split(":"):null,ic,nom,bts=[{txt:"Seguir",cls:""}],quedan=$rmax-$rg(rk);
  if(t&&h[t[0]]&&h[t[0]][t[1]]){ic=K(t[0],t[1],96);nom=h[t[0]][t[1]][0];bts.push(t[0]==="com"?{txt:"Ir a la mochila",cls:"verde-b",href:"mochila.html"}:{txt:"Ir a la Piscina Arcoíris",cls:"verde-b",href:"fuente.html"})}
  else if(o===4){ic='<span class="nada245" aria-hidden="true">'+N("nube")+"</span>";nom="Mañana tendrás más suerte"}
  else{ic='<span class="mpm245'+(MP[o]>=5e4?" bolsa":MP[o]>=25e3?" pila":"")+'" aria-hidden="true"><span class="moneda"></span></span>';nom=q(MP[o])+" Mitopuntos"}
  quedan>0&&bts.push({txt:"Girar otra vez",cls:"azul",fn:function(){setTimeout(function(){var a=p('#rueda-dyn a[href*="accion=rueda"]');a&&a.click()},60)}});
  Te({titulo:TT[o]||"¡Premio!",icono:ic,nombre:nom,texto:msg,tipo:"rueda",html:'<span class="rz245 rueda245">'+b(($rn[rk]||["Rueda"])[0])+"</span>",botones:bts})};
var gira=function(o,rk){var op=SL.map(function(v,i){return v===o?i:-1}).filter(function(i){return i>=0});return W5&&op.length?W5.gira(op[Math.floor(Math.random()*op.length)],4200):Promise.resolve()};
var errorRueda=function(m,rk){pintaDyn(rk);Te({titulo:"La rueda no pudo girar",icono:'<span class="nada245" aria-hidden="true">'+N("nube")+"</span>",texto:m,botones:[{txt:"Entendido",cls:""}]})};
var giraAqui=function(rk,bt){if(girando)return;girando=1;bt&&(bt.classList.add("girando245"),bt.setAttribute("aria-disabled","true"),bt.textContent="Girando…");
  var fin=function(){girando=0};
  if(!ses()){var a0=foto(),ms=[],pr=new URLSearchParams("accion=rueda"+(rk==="arbol"?"":"&en="+rk)),r=S.rueda(pr,ms);if(r[1]){errorRueda(r[0],rk);fin();return}Le();var o=c.clasico.ruedaRes|0,ob=nuevo(a0);monedas();
    gira(o,rk).then(function(){pintaDyn(rk);premio(o,ob,[r[0]].concat(ms).join(" "),rk);fin()});return}
  var V=window.MITOPIA_NUBE245;if(!V){location.href="rueda.html?accion=rueda"+(rk==="arbol"?"":"&en="+rk);return}
  V.nube().then(function(ctx){if(!ctx)throw new Error("No se pudo conectar con el Mundo en línea. Las ruedas necesitan conexión para que el premio sea justo; intenta de nuevo en un momento.");
    return V.sube(ctx).then(function(){return V.rpc(ctx,"rueda_girar",{p_rueda:rk})}).then(function(d){var t=c.clasico,o=d.o|0,ms=[];t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});t.ruedas.n[rk]=d.n;rk==="arbol"&&d.n>=$rmax&&(t.rueda=D());t.ruedaRes=o;o===7&&(t.ruedaGrande=1);
      var s=["Ganaste 5,000 Mitopuntos.","Ganaste 10,000 Mitopuntos.","Ganaste "+((h.com[d.objeto]||[d.objeto])[0])+".","¡Ganaste 25,000 Mitopuntos!","La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.","¡Ganaste el "+((h.pin[d.objeto]||[d.objeto])[0])+"!","¡¡Ganaste 50,000 Mitopuntos!!","¡¡PREMIO MAYOR!! Ganaste 100,000 Mitopuntos."][o];
      fe(2,ms);V.aplica(ctx,d);monedas();var ob=o===2?"com:"+d.objeto:o===5?"pin:"+d.objeto:null;
      return gira(o,rk).then(function(){pintaDyn(rk);premio(o,ob,[s].concat(ms).join(" ")+(d.quedan>0?" Te quedan "+d.quedan+" de "+$rmax+" vueltas hoy en esta rueda.":" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),rk);fin()})})})
  .catch(function(e){var m=V.err?V.err(e):String(e&&e.message||e);if(/3 vueltas/.test(m)){var t=c.clasico;t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});t.ruedas.n[rk]=$rmax;rk==="arbol"&&(t.rueda=D());Le()}errorRueda(m,rk);fin()})};
var ruedaClick=function(){var e=p("#rueda-dyn");if(!e||e.dataset.v245)return;e.dataset.v245="1";e.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href*="accion=rueda"]');if(!a||!x)return;ev.preventDefault();var u=new URL(a.href,location.href);giraAqui($rk(u.searchParams.get("en")),a)})};

/* ---------- acciones en la misma página: no saltar arriba ---------- */
var SK="mitopia_scroll245";
var guarda=function(){try{sessionStorage.setItem(SK,JSON.stringify({p:location.pathname,y:Math.round(scrollY),t:Date.now()}))}catch(e){}};
z.addEventListener("click",function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target||a.hasAttribute("download"))return;var u;try{u=new URL(a.href,location.href)}catch(er){return}if(u.origin===location.origin&&u.pathname===location.pathname&&u.searchParams.get("accion"))guarda()});
z.addEventListener("submit",function(e){var f=e.target;if(!f||!f.getAttribute||(f.method||"get").toLowerCase()!=="get")return;var u;try{u=new URL(f.getAttribute("action")||location.href,location.href)}catch(er){return}if(u.pathname===location.pathname&&(f.querySelector('[name="accion"]')||f.classList.contains("auto-envio")||f.querySelector(".auto-envio")))guarda()});
z.addEventListener("change",function(e){var s=e.target;s&&s.classList&&s.classList.contains("auto-envio")&&guarda()},!0);
var vuelve=function(){var v;try{v=JSON.parse(sessionStorage.getItem(SK)||"null");sessionStorage.removeItem(SK)}catch(e){}if(!v||v.p!==location.pathname||Date.now()-v.t>20000||!(v.y>40))return;
  /* v24.7: si hay ancla (el botón que tocaste), la posición la pone restaura() al revelar, por elemento y no por píxeles */
  try{var u7=JSON.parse(sessionStorage.getItem(POS246)||"{}").__ult;if(u7&&u7.p===location.pathname&&Date.now()-u7.ts<2e4&&u7.v&&u7.v.r){vuelve247=1;return}}catch(e){}
  vuelto246=1;var y=v.y,ir=function(){Math.abs(scrollY-y)>4&&scrollTo(0,Math.min(y,z.documentElement.scrollHeight-innerHeight))};ir();requestAnimationFrame(ir);setTimeout(ir,120);addEventListener("load",ir,{once:!0});
  var av=p("#aviso");if(av&&!av.hidden&&v.y>160){av.classList.add("flota245");av.setAttribute("tabindex","-1");var q0=function(){av.classList.add("sale245");setTimeout(function(){av.hidden=!0;av.classList.remove("flota245","sale245")},400)};av.addEventListener("click",q0);setTimeout(q0,av.classList.contains("mal")?9000:6500)}};

/* ---------- Enciclopedia de Mitpets ---------- */
var mitpets=function(){var raiz=p(".mitpets245");if(!raiz)return;var cards=[].slice.call(O(".mp245",raiz)),bus=p(".mp245-busca",raiz),cnt=p(".mp245-cuenta",raiz),fil="",tx="";
  raiz.classList.toggle("con-cuenta",!!x);var conoce=x?Tn():{};cards.forEach(function(k){conoce[k.id]&&k.classList.add("conocida")});
  var tot=cards.length,con=cards.filter(function(k){return conoce[k.id]}).length,nc=p(".mp245-conoces",raiz);nc&&(nc.innerHTML=x?"Conoces <b>"+con+"</b> de "+tot+" Mitpets":"Entra para llevar la cuenta de las Mitpets que conoces");
  var norm=function(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")};
  var aplica=function(){var n=0;cards.forEach(function(k){var ok=(!fil||k.dataset.tipo===fil)&&(!tx||norm(k.dataset.busca).indexOf(tx)>=0);k.hidden=!ok;ok&&n++});cnt&&(cnt.textContent=n===tot?tot+" Mitpets":n+" de "+tot)};
  O(".mp245-filtros button",raiz).forEach(function(bt){bt.addEventListener("click",function(){fil=bt.dataset.f||"";O(".mp245-filtros button",raiz).forEach(function(o){o.setAttribute("aria-pressed",o===bt?"true":"false")});aplica()})});
  bus&&bus.addEventListener("input",function(){tx=norm(bus.value.trim());aplica()});
  var vis=function(){return cards.filter(function(k){return!k.hidden})},dlg=null,actual=null;
  var abre=function(id,sinHash){var k=z.getElementById(id);if(!k||!h.esp[id])return;actual=id;var d=k.dataset,e=h.esp[id],pin=(d.pint||"").split(",").filter(function(q1){return q1&&h.pin[q1]}),ya=!!conoce[id];
    if(x&&!conoce[id]){conoce[id]=1;Tn()[id]=1;kn();k.classList.add("conocida")}
    var html='<div class="mpv-arte"><span class="mpv-luz" aria-hidden="true"></span><img src="img/especies/'+id+'.webp" alt="Ilustración de '+b(e[0])+'" width="'+(d.w||512)+'" height="'+(d.h||512)+'" decoding="async"></div><div class="mpv-datos"><p class="mpv-tipo"><span class="etiq azul">'+b(e[1])+'</span> <span class="etiq">Su día: '+b(d.diaTxt||"")+'</span></p><p class="mpv-base">'+b(e[2]||"")+'</p><p class="mpv-desc">'+b(d.desc||"")+"</p>"+(d.nota?'<p class="mpv-nota">'+b(d.nota)+"</p>":"")+'<div class="mpv-col" aria-label="Colores"><span>Sus colores</span>'+e.slice(3,7).map(function(co){return'<i style="background:'+b(co)+'" title="'+b(co)+'"></i>'}).join("")+"</div>"+
      (typeof Rr==="function"?'<div class="mpv-const"><span>Su constelación'+(ya||x?"":" (entra para encenderla)")+"</span>"+Rr(id,!!conoce[id])+"</div>":"")+
      (pin.length?'<div class="mpv-pint"><span>Con pinceles de JROV</span><div>'+pin.map(function(q1){return'<figure><img src="img/especies/pintados/'+id+"-"+q1+'.webp" alt="'+b(e[0])+" con "+b(h.pin[q1][0])+'" loading="lazy" width="96" height="96"><figcaption>'+b(h.pin[q1][0])+"</figcaption></figure>"}).join("")+"</div></div>":"")+
      '<p class="mpv-bots"><a class="btn verde-b" href="adoptar.html?especie='+id+'#adoptar-form"><i class="ic ic-huella" aria-hidden="true"></i> Adoptar '+b(e[0])+"</a></p></div>";
    if(!dlg){dlg=z.createElement("div");dlg.className="mpv245";dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");
      dlg.innerHTML='<div class="mpv-caja"><div class="mpv-cab"><button type="button" class="mpv-ant" aria-label="Anterior">‹</button><h2></h2><button type="button" class="mpv-sig" aria-label="Siguiente">›</button><button type="button" class="mpv-x" aria-label="Cerrar">'+N("cerrar")+'</button></div><div class="mpv-cuerpo"></div></div>';U.appendChild(dlg);
      dlg.addEventListener("click",function(ev){ev.target===dlg&&cierra()});p(".mpv-x",dlg).addEventListener("click",cierra);p(".mpv-ant",dlg).addEventListener("click",function(){paso(-1)});p(".mpv-sig",dlg).addEventListener("click",function(){paso(1)});
      z.addEventListener("keydown",function(ev){if(!dlg||dlg.hidden)return;ev.key==="Escape"?cierra():ev.key==="ArrowRight"?paso(1):ev.key==="ArrowLeft"&&paso(-1)})}
    dlg.hidden=!1;U.classList.add("mpv-abierto");dlg.setAttribute("aria-label",e[0]);p("h2",dlg).textContent=e[0];var cu=p(".mpv-cuerpo",dlg);cu.innerHTML=html;cu.scrollTop=0;
    if(!sinHash)try{history.replaceState(null,"","#"+id)}catch(er){}p(".mpv-x",dlg).focus({preventScroll:!0})};
  var cierra=function(){if(!dlg)return;dlg.hidden=!0;U.classList.remove("mpv-abierto");try{history.replaceState(null,"",location.pathname+location.search)}catch(er){}var k=actual&&z.getElementById(actual);k&&k.focus({preventScroll:!0})};
  var paso=function(n){var v=vis();if(!v.length)return;var i=v.map(function(k){return k.id}).indexOf(actual);var k=v[(i+n+v.length)%v.length];k&&abre(k.id)};
  cards.forEach(function(k){k.addEventListener("click",function(ev){ev.preventDefault();abre(k.id)})});
  O(".lomos a").forEach(function(a){a.addEventListener("click",function(ev){var id=(a.getAttribute("href")||"").slice(1);if(h.esp[id]){ev.preventDefault();abre(id)}})});
  var hs=location.hash.slice(1);hs&&h.esp[hs]&&abre(hs,!0);addEventListener("hashchange",function(){var i=location.hash.slice(1);h.esp[i]&&abre(i,!0)});aplica()};

/* ---------- cuenta bloqueada por la administración ---------- */
var bloqueo=function(){if(!x||!ses()||_==="entrar")return;var K5="mitopia_bloq245",v=null;try{v=JSON.parse(sessionStorage.getItem(K5)||"null")}catch(e){}
  var pinta=function(d){if(!d||!d.bloqueado||p(".bloq245"))return;var el=z.createElement("div");el.className="bloq245";el.setAttribute("role","alertdialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Cuenta en pausa");
    el.innerHTML='<div class="caja"><h2>Tu cuenta está en pausa</h2><div class="in"><p>La administración de Mitopía puso tu cuenta en pausa hasta el <b>'+b(new Date(d.hasta).toLocaleString("es-MX",{weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}))+"</b>.</p>"+(d.motivo?"<p>Motivo: «"+b(d.motivo)+"»</p>":"")+'<p class="mini">Si crees que es un error, pide a un adulto que escriba a la administración.</p><p><a class="btn" href="ajustes.html?accion=salir">Salir</a></p></div></div>';U.appendChild(el);U.classList.add("bloq245-on")};
  if(v&&Date.now()-v.t<3e5){pinta(v.d);return}var V=window.MITOPIA_NUBE245;if(!V)return;
  V.nube(8000).then(function(ctx){if(!ctx)return;return V.rpc(ctx,"mi_bloqueo").then(function(d){try{sessionStorage.setItem(K5,JSON.stringify({t:Date.now(),d:d}))}catch(e){}pinta(d)})}).catch(function(){})};

/* v24.6: la posición al recargar o volver la pone el portal, no el navegador: el navegador la ponía antes de que la página estuviera completa y quedaba unos píxeles (o media página) movida */
var vuelve247=0,POS246="mitopia_pos246",posK=function(){return location.pathname+location.search},vuelto246=0,meta246=null,toco246=0;
try{history.scrollRestoration="manual"}catch(e){}
/* además de los píxeles se guarda el elemento que estaba a media pantalla: si arriba cambió algo (el dicho del tendero, un vendedor ambulante) se vuelve a ese elemento */
var ruta246=function(e){var r=[];while(e&&e!==z.body&&e.nodeType===1){if(e.id){r.unshift("#"+e.id);break}var k=e.tagName+"."+(e.classList[0]||""),i=0,s=e;while(s=s.previousElementSibling)s.tagName+"."+(s.classList[0]||"")===k&&i++;r.unshift([k,i]);e=e.parentElement}return r};
var busca246=function(r){var e=z.body;for(var j=0;j<r.length&&e;j++){var q=r[j];if(typeof q==="string"){e=z.getElementById(q.slice(1));continue}var n=-1,f=null;[].some.call(e.children,function(c){if(c.tagName+"."+(c.classList[0]||"")===q[0]&&++n===q[1]){f=c;return!0}});e=f}return e};
/* el ancla nunca es algo que flota o se anima (nubes, brillos, partículas) ni un enlace dentro de un renglón: se sube hasta un bloque del flujo normal, y se mide con offsetTop, que no cambia con las animaciones */
var fijo246=function(e){while(e&&e!==z.body&&e.parentElement){if(!(e instanceof HTMLElement)){e=e.parentElement;continue}var cs=getComputedStyle(e),q=cs.position,d=cs.display;if(q!=="absolute"&&q!=="fixed"&&q!=="sticky"&&d.indexOf("inline")<0&&d!=="contents"&&d.indexOf("table-")<0)break;e=e.parentElement}return e};
var arriba246=function(e){var y=0;while(e){y+=e.offsetTop;e=e.offsetParent}return y};
var firma246=function(e){return(e.textContent||"").replace(/\s+/g," ").trim().slice(0,40)};
addEventListener("pagehide",function(){try{var o=JSON.parse(sessionStorage.getItem(POS246)||"{}"),v={y:Math.round(scrollY)},e=z.elementFromPoint(innerWidth/2,innerHeight/2);e=e&&fijo246(e);if(e&&e!==z.body&&e!==z.documentElement){v.r=ruta246(e);v.t=Math.round(arriba246(e)-scrollY);v.f=firma246(e)}delete o[posK()];o[posK()]=v;var vb=v,u7=window.__toque247;if(u7&&Date.now()-u7.t<5e3&&u7.e.isConnected){var rb=u7.e.getBoundingClientRect();rb.height&&rb.bottom>0&&rb.top<innerHeight&&(vb={y:v.y,r:ruta246(u7.e),t:Math.round(arriba246(u7.e)-scrollY),f:firma246(u7.e)})}
  z.documentElement.classList.contains("cargando245")||(delete o.__ult,o.__ult={p:location.pathname,v:vb,ts:Date.now()});var k=Object.keys(o);k.length>41&&delete o[k[0]==="__ult"?k[1]:k[0]];sessionStorage.setItem(POS246,JSON.stringify(o))}catch(e){}});
/* v24.7: el botón que tocaste es el ancla si la acción vuelve a esta misma página */
addEventListener("click",function(ev){var e=ev.target&&ev.target.closest&&ev.target.closest("button,input[type=submit],[role=button],a");e&&(window.__toque247={e:e,t:Date.now()})},!0);
["wheel","touchstart","keydown","mousedown"].forEach(function(n){addEventListener(n,function(){toco246=1},{passive:!0,once:!0})});
var restaura=function(){if(vuelto246)return;var t="";try{t=(performance.getEntriesByType("navigation")[0]||{}).type||""}catch(e){}var v,y,o={};try{o=JSON.parse(sessionStorage.getItem(POS246)||"{}")}catch(e){}
  /* v24.7: una acción que vuelve a la misma página con su aviso (guardar, me gusta, cocinar, colgar un listón…) te deja donde estabas; el aviso flota abajo */
  if(t==="navigate"){var q=new URLSearchParams(location.search),u=o.__ult;if(!((q.has("aviso")||vuelve247)&&u&&u.p===location.pathname&&Date.now()-u.ts<2e4&&u.v))return;v=u.v;var av=p("#aviso");av&&!av.hidden&&av.classList.add("flota247")}
  else if(t!=="reload"&&t!=="back_forward")return;else v=o[posK()];if(!v)return;y=typeof v==="number"?v:v.y;if(!(y>0))return;if(v.r){var e=busca246(v.r);
  /* v24.7: si arriba apareció algo nuevo (tu listón, una receta) el camino cambia: se busca el mismo elemento por su texto dentro del mismo bloque, el más cercano a donde estaba */
  if(!(e&&firma246(e)===v.f)&&v.f){e=null;var r0=typeof v.r[0]==="string"?z.getElementById(v.r[0].slice(1)):z.body,ul=v.r[v.r.length-1],tg=ul&&typeof ul!=="string"?ul[0].split(".")[0]:"";if(r0&&tg){var mj=1e9;[].forEach.call(r0.getElementsByTagName(tg),function(c){if(firma246(c)===v.f){var d=Math.abs(arriba246(c)-v.t-y);d<mj&&(mj=d,e=c)}})}}
  if(e&&firma246(e)===v.f&&isFinite(v.t)){var y2=Math.round(arriba246(e)-v.t);isFinite(y2)&&(y=Math.max(0,y2))}}meta246=y;scrollTo(0,y);
  addEventListener("load",function(){toco246||Math.abs(scrollY-meta246)<=2||scrollTo(0,meta246)},{once:!0})};
/* se muestra cuando ya está todo: las letras (Fredoka, Comic Neue) y el catálogo de objetos (puestos, tiendas), que llega después */
var listo=function(){var hecho=0,fin=function(){if(hecho)return;hecho=1;try{restaura()}catch(e){}z.documentElement.classList.remove("cargando245")},esp=[],f=z.fonts;
  f&&f.ready&&f.status!=="loaded"&&esp.push(f.ready);
  h.__cat&&typeof h.__cat.then==="function"&&esp.push(h.__cat.then(function(){return new Promise(function(r){setTimeout(r,0)})}));
  /* y luego, que el acomodo ya no cambie (menú lateral, criatura activa, avisos que llegan un instante después) */
  var quieto=function(){var t0=Date.now(),ult="",igual=0,L=p("#lateral"),C=p("#contenido");(function paso(){if(hecho)return;var k=z.documentElement.scrollHeight+"/"+(C?C.offsetHeight:0)+"/"+(L?L.offsetHeight:0)+"/"+(z.fonts?z.fonts.status:"");k===ult?igual++:(igual=0,ult=k);igual>=2||Date.now()-t0>900?fin():setTimeout(paso,45)})()};
  setTimeout(fin,2400);esp.length?Promise.all(esp).then(quieto,quieto):quieto()};
var ee5=ee;ee=function(){try{ee5()}catch(e){console.error(e)}try{_==="criatura"&&perfil();_==="mochila"&&marca();_==="rueda"&&ruedaClick();_==="especies"&&mitpets();vuelve()}catch(e){console.error(e)}listo();try{bloqueo()}catch(e){}};
})();
