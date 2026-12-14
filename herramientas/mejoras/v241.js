/* v24.1 · El mundo vivo en el servidor (fama, viajeros, noches especiales, fiestas, misterio y Gran Colección),
   estatuas de la Plaza para todos y chat de texto libre en los clubes (con filtro en el servidor).
   Con cuenta del Mundo en línea, el servidor decide cada premio; sin cuenta, todo sigue en el dispositivo.
   Se inyecta dentro del IIFE de portal.js (tierras.py, paso 17), después de v240.js. */
(function(){
var V=window.MITOPIA_V240;if(!V)return;
var conSesion=function(){try{return!!(localStorage.getItem("mitopia_nube")||sessionStorage.getItem("mitopia_nube"))}catch(e){return!1}};
var NB=function(){return window.MitopiaNube};
var espera=function(ms){return new Promise(function(r){var t0=Date.now(),mira=function(){var n=NB();if(n||Date.now()-t0>ms||!window.MITOPIA_SOCIAL&&Date.now()-t0>1500)return r(n||null);setTimeout(mira,100)};mira()})};
var nube=function(ms){ms=ms||9000;var t0=Date.now();return espera(ms).then(function(n){if(!n||!n.activo||!n.listo)return null;var t=new Promise(function(r){setTimeout(function(){r(null)},Math.max(500,ms-(Date.now()-t0)))});
  return Promise.race([n.listo().then(function(){var y=n.yo&&n.yo(),cl=n.cliente&&n.cliente();return y&&cl?{n:n,cl:cl,yo:y}:null},function(){return null}),t])})};
var rpc=function(ctx,nom,args){return ctx.cl.rpc(nom,args||{}).then(function(r){if(r.error)throw new Error(r.error.message||"No se pudo conectar.");return r.data})};
var sube=function(ctx){return ctx.n.sincronizaAhora().then(function(ok){if(!ok)throw new Error("Primero hay que poner al día tu partida en la nube. Revisa el aviso de arriba e intenta otra vez.");return ctx})};
var aplica=function(ctx,d){if(!d)return;if(typeof d.coins==="number")c.coins=d.coins;if(d.inv&&typeof d.inv==="object")c.inv=d.inv;if(d.brushes&&typeof d.brushes==="object")c.brushes=d.brushes;Le();typeof d.version==="number"&&ctx.n.anotaVersion(d.version)};
var err=function(e){return e&&e.message||"No se pudo conectar."};
var TZ=function(){return new Date().getTimezoneOffset()};
var pagina=function(){return location.pathname.split("/").pop()||"index.html"};
var m=function(){return V.m()};
var activo=function(){var w=m();return conSesion()&&!!(w.srv&&w.srv.u)};

/* ---------- el estado del servidor se copia en la partida (c.clasico.m240) para que todo se pinte igual ---------- */
function ponEstado(est){
  if(!est||!est.migrado)return!1;var w=m(),foto=function(){return JSON.stringify([w.fama,w.famaN,w.vis,w.fi,w.noche,w.mis,w.col,w.tit,w.estatua,Object.keys((c.clasico.m237||{}).hz||{}).length,Object.keys(c.clasico.visTie||{}).length])},antes=foto();
  ["fama","famaN","visD","propD","jueD","vis","fi","mis","col"].forEach(function(k){w[k]=est[k]&&typeof est[k]=="object"&&!Array.isArray(est[k])?est[k]:{}});
  w.noche=est.noche||"";w.tit=est.tit||"";w.estatua=est.estatua!==!1;
  var k7=c.clasico.m237||(c.clasico.m237={});k7.hz=k7.hz||{};for(var h7 in est.hz||{})k7.hz[h7]||(k7.hz[h7]=est.hz[h7]);
  var vt=c.clasico.visTie||(c.clasico.visTie={});for(var t in est.tierras||{})(vt[t]|0)>0||(vt[t]=1);
  Le();return antes!==foto()
}
function carga(){var w=m();return{fama:w.fama,famaN:w.famaN,visD:w.visD,propD:w.propD,jueD:w.jueD,vis:w.vis,fi:w.fi,noche:w.noche||"",mis:w.mis,col:w.col,tit:w.tit||"",hz:(c.clasico.m237||{}).hz||{},tierras:c.clasico.visTie||{}}}
/* avisos de premios que manda el servidor */
function avisos(d){
  (d.avisos||[]).forEach(function(a){
    if(a.t==="nivel")V.AVS(V.ico("estrella"),"¡Ya eres "+String(a.nombre).toLowerCase()+" en "+($tt[a.k]||a.k)+"!",a.nivel===4?"Ganaste el título «Leyenda de "+$tt[a.k]+"».":"Te conocen cada vez más por aquí.",V.MP(a.mp));
    else if(a.t==="propina")V.AVS(V.ico("sol"),"Hora dorada en "+($tt[a.k]||a.k),"Es la mejor hora del día aquí: tu fama vale el doble y te dieron una propina.",V.MP(a.mp));
    else if(a.t==="guardian")V.AVS(V.ico("arbol"),"¡El Gran Árbol florece!","Plantaste la semilla dorada. Ganaste el título «Guardián del Gran Árbol».",V.MP(a.mp))
  })
}
var hace0=0;
/* al cargar: migración única, estado del servidor y la fama del día */
function arranca(){
  if(!conSesion()||!x)return;var w=m(),pend=R.get("m241");
  nube(9000).then(function(ctx){
    if(!ctx){pend&&Fe(null,"No se pudo conectar con el Mundo en línea. Inténtalo de nuevo en un momento.",1);return}
    var paso=w.srv&&w.srv.u===ctx.yo.id?(Date.now()-(+sessionStorage.getItem("m241t")||0)<3e4&&!pend&&!{mundo:1,misterio:1,coleccion:1}[U.dataset.pagina]?Promise.resolve(null):rpc(ctx,"mundo_estado"))
      :migra(ctx);
    return paso.then(function(est){
      if(est&&!est.migrado)return migra(ctx);return est}).then(function(est){
      if(est){try{sessionStorage.setItem("m241t",String(Date.now()))}catch(e){}if(est.migrado){w.srv={u:ctx.yo.id,d:D()};var cambio=ponEstado(est);cambio&&!pend&&V.repinta()}}
      if(!activo())return;
      if(pend)return hazPendiente(ctx,pend);
      return famaDeHoy(ctx)
    })
  }).catch(function(e){console.warn("Mitopía mundo:",err(e));pend&&Fe(null,err(e),1)})
}
var migra=function(ctx){var va=function(){return rpc(ctx,"mundo_migrar",{p_datos:carga(),p_tz:TZ()})};return va().catch(function(e){if(/guarda tu partida/.test(err(e)))return sube(ctx).then(va);throw e})};
/* solo se sube la partida antes cuando el servidor va a poner un premio en ella (así no choca con otras cosas de la página) */
var cruza=function(k,n){var w=m(),f=V.fiestaHoy();if(!$tt[k])return!1;n*=f&&f[5]===k?2:1;return V.nivelF((w.fama[k]|0)+n)>(w.famaN[k]|0)};
var conPremio=function(o){var w=m(),hoy=D();if(o[0]==="visita")return V.enHora(o[1])&&w.propD[o[1]]!==hoy||w.visD[o[1]]!==hoy&&cruza(o[1],V.enHora(o[1])?20:10);if(o[0]==="juego")return cruza(V.JT[o[1]],6);if(o[0]==="hallazgo")return cruza(o[1].split("-")[0],15);return!0};
function famaDeHoy(ctx){
  var w=m(),hoy=D(),q=[];
  if($ti&&(w.visD[$ti]!==hoy||V.enHora($ti)&&w.propD[$ti]!==hoy))q.push(["visita",$ti]);
  if(_==="juego"&&V.JT[A]&&w.jueD[A]!==hoy)q.push(["juego",A]);
  if(!q.length)return Promise.resolve();
  var hazlo=function(){var o=q.shift();if(!o)return Promise.resolve();return(conPremio(o)?sube(ctx):Promise.resolve()).then(function(){return rpc(ctx,"mundo_accion",{p_accion:o[0],p_arg:o[1],p_tz:TZ()})}).then(function(d){aplica(ctx,d);ponEstado(d.estado);avisos(d);hazlo0=1;return hazlo()})};
  var hazlo0=0;
  return hazlo().then(function(){hazlo0&&(V.repinta(),window.MITOPIA_V236&&window.MITOPIA_V236.muestra&&window.MITOPIA_V236.muestra())}).catch(function(e){console.warn("Mitopía mundo:",err(e))})
}

/* ---------- las acciones del mundo vivo pasan por el servidor ---------- */
var ACC={visita240:["viajero","k"],estrella240:["estrella"],fiesta240:["fiesta"],misterio240:["misterio","cap"],plantar240:["plantar"],coleccion240:["coleccion","n"],titulo240:["titulo","t"],estatua241:["estatua","v"]};
Object.keys(ACC).forEach(function(k){var f0=S[k];S[k]=function(a,e){
  if(!activo())return f0?f0(a,e):["Esto necesita tu cuenta del Mundo en línea.",1];
  var arg=ACC[k][1]?String(a.get(ACC[k][1])||""):"";if(k==="misterio240")arg=a.get("cap")+":"+a.get("r");
  if(k==="plantar240"&&_!=="isla")return["La semilla se planta junto al Gran Árbol, en la Isla.",1];
  return["Un momento… lo estamos guardando en el Mundo en línea.",0,null,{m241:k,m241a:arg}]}});
function hazPendiente(ctx,k){
  var o=ACC[k];if(!o)return;var arg=R.get("m241a")||"",msgs=[];
  return(o[0]==="titulo"||o[0]==="estatua"?Promise.resolve():sube(ctx)).then(function(){return rpc(ctx,"mundo_accion",{p_accion:o[0],p_arg:arg,p_tz:TZ()})}).then(function(d){
    aplica(ctx,d);ponEstado(d.estado);avisos(d);d.xp&&fe(d.xp,msgs);
    var t=mensaje(k,arg,d);Fe(null,[t].concat(msgs).join(" "),0)
  }).catch(function(e){Fe(null,err(e),1)})
}
function mensaje(k,arg,d){
  var com=d.objeto?V.nomCom(d.objeto):"";
  if(k==="visita240"){var vj=V.VIS[d.viajero|0]||V.VIS[0];return vj[1]+", "+vj[2]+": «"+vj[3]+"» Te regaló "+com+" y 1,500 MP."+(d.fama?" (+"+d.fama+" de fama)":"")}
  if(k==="estrella240")return"Pediste un deseo: «"+V.DESEOS[Math.floor(Math.random()*V.DESEOS.length)]+"». La estrella te dejó 3,000 MP.";
  if(k==="fiesta240"){var f=V.FI.filter(function(x){return x[0]===d.fiesta})[0];return"¡Feliz "+(f?f[1]:"fiesta")+"! Recibiste 2 × "+com+" y 5,000 MP."}
  if(k==="misterio240"){var ca=V.CAP[d.cap|0];return"¡Capítulo resuelto: «"+ca[0]+"»! Ganaste 10,000 MP."+((d.cap|0)===3?" Ya puedes llevar la semilla al Gran Árbol.":"")}
  if(k==="plantar240")return"Plantaste la semilla dorada junto a las raíces. El Gran Árbol se llena de flores doradas y las nueve tierras lo ven brillar desde lejos. Ganaste 50,000 MP, 3 × "+com+" y el título «Guardián del Gran Árbol».";
  if(k==="coleccion240")return"¡Gran Colección nivel "+d.nivel+"! Ganaste "+q(d.mp)+" MP"+(d.nivel==="bronce"?" y tu estatua ya está en la Plaza, a la vista de todos.":".");
  if(k==="titulo240")return arg?"Ahora tu título es «"+arg+"».":"Quitaste tu título.";
  if(k==="estatua241")return arg==="1"?"Tu estatua vuelve a estar en la Plaza.":"Guardaste tu estatua: ya no sale en la Plaza.";
  return"Listo."
}
/* un secreto nuevo de los mapas también se guarda en el servidor (y da fama allá) */
function hallazgo(k){
  nube(8000).then(function(ctx){if(!ctx)return;return(conPremio(["hallazgo",k])?sube(ctx):Promise.resolve()).then(function(){return rpc(ctx,"mundo_accion",{p_accion:"hallazgo",p_arg:k,p_tz:TZ()})}).then(function(d){aplica(ctx,d);ponEstado(d.estado);avisos(d);window.MITOPIA_V236&&window.MITOPIA_V236.muestra&&window.MITOPIA_V236.muestra()})}).catch(function(e){console.warn("Mitopía mundo:",err(e))})
}

/* ---------- estatuas de la Plaza para todos ---------- */
var CTN=["bronce","plata","oro","diamante"];
function figura(s,yo){
  var pet=s.criatura||{},sp=/^[a-z0-9_-]{1,40}$/.test(pet.species||"")?pet.species:"pelusi",nom=NB()?NB().texto(pet.name,16):String(pet.name||"").slice(0,16),ni=Math.max(0,Math.min(3,s.nivel_col|0));
  return'<a class="est241'+(yo?" yo":"")+'" href="jugadores.html?j='+encodeURIComponent(s.id)+'" aria-label="Estatua de '+b(nom||"Criatura")+", de "+b(s.nick)+'. Abrir su perfil."><figure class="estatua240 t-'+CTN[ni]+'"><div class="est-fig"><img src="img/especies/'+sp+'.webp" alt="" width="120" height="120" loading="lazy" data-i="'+b(s.id)+'"></div><div class="est-base"></div><figcaption><b>'+b(s.nick)+"</b><br><small>"+b(s.titulo||"Coleccionista de "+CTN[ni])+"</small><br><small class=\"nota\">"+b(nom||"")+"</small></figcaption></figure></a>"
}
function plaza(){
  if(_!=="plaza"||!x||!conSesion())return;
  nube(9000).then(function(ctx){if(!ctx)return;return rpc(ctx,"estatuas_plaza").then(function(L){
    var ant=p(".plaza240");ant&&ant.remove();var el=p("main .interior")||p("main .titulo-pag");if(!el||p(".estatuas241"))return;
    el.insertAdjacentHTML("afterend",V.caja("Estatuas de la Plaza","trofeo","estatuas241")+(L.length?'<p class="mini">Cada estatua es de alguien que llegó al bronce de su <a href="coleccion.html">Gran Colección</a>. Toca una para ver su perfil.</p><div class="ests241">'+L.map(function(s){return figura(s,s.id===ctx.yo.id)}).join("")+"</div>":'<p class="nota">Todavía no hay estatuas. Llega al bronce de tu <a href="coleccion.html">Gran Colección</a> y la tuya será la primera.</p>')+"</div></div>");
    var R0=NB().retrato;R0&&L.forEach(function(s){var im=p('.ests241 img[data-i="'+s.id+'"]');if(im&&s.criatura)try{NB().retrato(s.criatura,im)}catch(e){}})
  })}).catch(function(){})
}
/* perfil de otro jugador: su título y si tiene estatua */
function perfil(){
  if(_!=="jugadores"||!R.get("j")||!conSesion())return;var id=R.get("j");
  nube(9000).then(function(ctx){if(!ctx)return;return rpc(ctx,"mundo_perfil",{p_id:id}).then(function(d){
    if(!d||d.titulo==null)return;var n=0,mira=function(){var f=p(".jug-perfil");if(!f){n++<40&&setTimeout(mira,200);return}if(p(".perfil241"))return;
      var t=[];d.titulo&&t.push(V.ico("trofeo")+" <b>«"+b(d.titulo)+"»</b>");d.estatua&&t.push('<a href="plaza.html">Tiene estatua en la Plaza</a> ('+CTN[d.nivel_col|0]+")");d.leyendas&&t.push("Leyenda en "+d.leyendas+" tierra"+(d.leyendas>1?"s":""));d.guardian&&t.push("Guardián del Gran Árbol");t.push((d.hallazgos|0)+" de 30 secretos");
      f.insertAdjacentHTML("afterend",'<p class="perfil241">'+t.join(" · ")+"</p>")};mira()})}).catch(function(){})
}
/* colección: con cuenta, la estatua la ven todos (y se puede esconder) */
var MC=M.coleccion;M.coleccion=function(){MC&&MC();if(!activo())return;var w=m(),el=p("#coleccion-dyn");if(!el||!w.col[0])return;var n=0,mira=function(){var f=p(".estatua240",el);if(!f){n++<40&&setTimeout(mira,250);return}
  var tx=f.parentNode.querySelector("p.mini");tx&&(tx.innerHTML='Tu criatura activa posa en la <a href="plaza.html">Plaza</a> y <b>todos los jugadores la pueden ver</b>, con tu nombre y tu título. '+(w.estatua===!1?'Ahora está guardada. <a class="btn verde-b" href="coleccion.html?accion=estatua241&v=1">Volver a mostrarla</a>':'<a class="btn" href="coleccion.html?accion=estatua241&v=0">Guardarla (que no salga)</a>'))};mira()};

/* ---------- chat del club ---------- */
var MOT=[["groserias","Groserías"],["datos_personales","Pide o comparte datos personales"],["acoso","Me molesta o molesta a alguien"],["spam","Spam"],["otro","Otra cosa"]];
var hora=function(s){var d=new Date(s);return d.toLocaleTimeString("es-MX",{hour:"numeric",minute:"2-digit"})};
function chat(box,ctx){
  var ultimo=0,vivo=!0,t=null,ids={};
  box.innerHTML='<h3>'+V.ico("nube")+' Chat del club</h3><div class="chat-reglas"><b>Antes de escribir:</b> sé amable. No compartas tu nombre completo, teléfono, dirección, escuela, redes ni contraseñas, y no quedes de verte en persona. Si algo te incomoda, repórtalo y cuéntale a un adulto.</div><ol class="chat-lista" aria-live="polite" aria-label="Mensajes del club"><li class="chat-vacio">Cargando mensajes…</li></ol><form class="chat-form"><label class="vh" for="chat241-t">Tu mensaje</label><input id="chat241-t" name="t" maxlength="200" autocomplete="off" placeholder="Escribe algo amable…"><span class="chat-cuenta" aria-hidden="true">0/200</span><button class="btn verde-b">Enviar</button></form><p class="chat-msg" role="status"></p>';
  var L=p(".chat-lista",box),F=p(".chat-form",box),I=F.elements.t,cu=p(".chat-cuenta",box),msg=function(s,mal){var o=p(".chat-msg",box);o.textContent=s||"";o.className="chat-msg"+(mal?" mal":"")};
  var pinta=function(ms){
    var v=p(".chat-vacio",L);ms.forEach(function(k){if(ids[k.id])return;ids[k.id]=1;ultimo=Math.max(ultimo,k.id);v&&(v.remove(),v=null);
      var li=z.createElement("li");li.className="chat-m"+(k.mio?" mio":"")+(k.oculto?" oculto":"");li.dataset.id=k.id;
      li.innerHTML='<b>'+b(k.nick)+'</b> <time>'+b(hora(k.creado))+"</time>"+(k.oculto?' <small class="nota">(en revisión: lo reportaron y solo tú lo ves)</small>':"")+"<p>"+b(NB().amable(k.texto,200))+'</p><span class="chat-acc">'+(k.mio?'<button type="button" class="chat-borra" aria-label="Borrar mi mensaje">Borrar</button>':'<button type="button" class="chat-rep" aria-label="Reportar el mensaje de '+b(k.nick)+'">Reportar</button>')+"</span>";
      L.appendChild(li)});
    if(!L.children.length)L.innerHTML='<li class="chat-vacio">Todavía no hay mensajes. ¡Saluda a tu barrio!</li>';
    L.scrollTop=L.scrollHeight
  };
  var trae=function(){if(!vivo)return;if(!box.isConnected){vivo=!1;return}
    if(z.visibilityState==="hidden"){t=setTimeout(trae,8e3);return}
    rpc(ctx,"club_chat",{p_desde:ultimo}).then(function(d){
      if(!d.ok){vivo=!1;box.innerHTML='<h3>'+V.ico("nube")+' Chat del club</h3><p class="nota">'+(d.motivo==="familiar"?"El chat de los clubes está apagado por la cuenta familiar. Un adulto lo puede prender en <a href=\"familia.html\">Cuenta familiar</a>.":"Únete a un club para platicar con tu barrio.")+"</p>";return}
      d.pausa&&msg("Tu cuenta está en pausa hasta el "+d.pausa+": puedes leer, pero no escribir.",1);pinta(d.mensajes||[]);t=setTimeout(trae,6e3)
    }).catch(function(){t=setTimeout(trae,15e3)})};
  I.addEventListener("input",function(){cu.textContent=I.value.length+"/200"});
  F.addEventListener("submit",function(ev){ev.preventDefault();var s=I.value.trim();if(!s){msg("Escribe algo antes de enviar.",1);return}
    var bt=p("button",F);bt.disabled=!0;msg("Enviando…");
    rpc(ctx,"club_chat_enviar",{p_texto:s}).then(function(){I.value="";cu.textContent="0/200";msg("");clearTimeout(t);trae()}).catch(function(e){msg(err(e),1)}).then(function(){bt.disabled=!1;I.focus()})});
  L.addEventListener("click",function(ev){var bo=ev.target.closest("button");if(!bo)return;var li=bo.closest("li"),id=+li.dataset.id;
    if(bo.classList.contains("chat-borra"))Te({titulo:"¿Borrar tu mensaje?",texto:"Se borra para todo el club.",botones:[{txt:"Sí, borrar",cls:"rosa",fn:function(){rpc(ctx,"club_chat_borrar",{p_id:id}).then(function(){li.remove();msg("Borraste tu mensaje.")}).catch(function(e){msg(err(e),1)})}},{txt:"No",cls:"gris"}]});
    else Te({titulo:"¿Por qué lo reportas?",texto:"El reporte llega a quien cuida Mitopía. Si dos personas reportan el mismo mensaje, se oculta solo mientras lo revisan.",botones:MOT.map(function(o){return{txt:o[1],cls:"chico",fn:function(){rpc(ctx,"club_chat_reportar",{p_id:id,p_motivo:o[0]}).then(function(d){if(d.oculto)li.remove();msg(d.repetido?"Ya habías reportado ese mensaje.":"Gracias por avisar. Lo vamos a revisar.")}).catch(function(e){msg(err(e),1)})}}}).concat([{txt:"Cancelar",cls:"gris"}])})});
  trae()
}

/* ---------- enganches ---------- */
var ee0=ee;ee=function(){ee0();try{if(x&&c){arranca();plaza();perfil()}}catch(e){console.error(e)}};
window.MITOPIA_V241={activo:activo,famaDeHoy:function(){},hallazgo:hallazgo,chat:chat,ponEstado:ponEstado};
})();
