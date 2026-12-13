/* v23.0 · temas del portal (ilustraciones de JROV): barra superior, estandarte, menú lateral y criatura activa */
;(function(){try{
var PIELES=[["principal","Principal","El portal de siempre, de día y soleado"],["bosque","Bosque dorado","Pergamino, hojas y filigrana"],["aurora","Aurora","Perla, nácar y cielo de aurora"],["real","Real","Azul marino y oro"],["nevada","Navidad nevada","Nieve, luces y listones rojos"],["nochebuena","Nochebuena","Noche azul, faroles y muérdago"],["jengibre","Casita de jengibre","Galleta, glaseado y bastones"],["clasico","Clásico","El diseño anterior de Mitopía"]];
var HT=document.documentElement;
function pref(){try{return JSON.parse(localStorage.getItem("mitopia_pref")||"{}")||{}}catch(e){return{}}}
function pielDe(v){if(v==="auto"){var d=new Date(),m=d.getMonth(),n=d.getDate();return m===11||(m===0&&n<=6)?"nevada":"principal"}return PIELES.some(function(q){return q[0]===v})?v:"principal"}
function aplica(){var q=pref();HT.setAttribute("data-piel",pielDe(q.piel||"principal"));HT.classList.toggle("piel-fondo",q.pielFondo==="tema")}
function guarda(k,v){var q=pref();q[k]=v;try{localStorage.setItem("mitopia_pref",JSON.stringify(q))}catch(e){}aplica();pinta()}
window.MITOPIA_PIEL={lista:PIELES,elige:function(v){guarda("piel",v)},fondo:function(v){guarda("pielFondo",v)}};
var S=p("#sitio");if(!S||!p(".estandarte",S))return;
// barra superior
var B=z.createElement("div");B.className="barra-piel";B.setAttribute("role","navigation");B.setAttribute("aria-label","Tu cuenta");
var bu=p(".estandarte .busca");
function barra(){var h="";if(x&&c){var cm=p("#jugador .campana b"),n=cm?+cm.textContent||0:0;h='<span class="hola">¡Hola, <b>'+b(ie)+'</b>!</span><i></i><a href="banco.html">Mitopuntos: <b>'+q(c.coins)+' MP</b></a><i></i><a href="ajustes.html">Mi cuenta</a><i></i><a href="diarias.html">Diarias'+(n?" ("+n+")":"")+'</a><i></i><a href="ajustes.html?accion=salir">Salir</a>'}else h='<span class="hola">¡Hola, visitante!</span><i></i><a href="entrar.html">Entrar</a><i></i><a href="entrar.html#form-crear">Crear cuenta</a>';B.innerHTML='<div class="enlaces">'+h+"</div>";bu&&B.insertBefore(bu,B.firstChild)}
barra();S.insertBefore(B,S.firstChild);
// menú lateral
var L=z.createElement("aside");L.id="lateral";L.setAttribute("aria-label","Accesos y tu criatura");
var BOT=[["adoptar.html","huella","Adoptar"],["mapa.html","mapa","Explorar"],["juegos.html","control","Juegos"],["tiendas.html","tienda","Tiendas"],["banco.html","banco","Banco MP"],["jugadores.html","personas","Comunidad"]];
function tarjeta(){var t=Y&&Y();if(!x||!t)return'<div class="activa vacia"><h3>Tu criatura</h3><p>'+(x?'Todavía no adoptas a nadie.</p><a class="lb" href="adoptar.html">Adoptar</a>':'Entra para ver a tu criatura aquí.</p><a class="lb" href="entrar.html">Entrar</a>')+"</div>";
var nd=t.needs||{},bar=function(k,nm,cl){var v=Math.max(0,Math.min(100,Math.round(+nd[k]||0)));return'<div class="nec"><span>'+nm+": "+v+'%</span><i style="--v:'+v+"%;--c:"+cl+'"></i></div>'};
return'<div class="activa"><h3>Criatura activa: '+b(t.name)+'</h3><a class="retr" href="criatura.html?i='+c.active+'">'+ne("activa",150,t.name)+"</a>"+bar("f","Felicidad","#ff5fa2")+bar("h","Llenita","#ffb020")+bar("e","Energía","#3ecf8e")+'<div class="acc"><a class="lb" href="mochila.html">Alimentar</a><a class="lb" href="juegos.html">Jugar</a><a class="lb" href="criatura.html?accion=cuidar&tipo=acariciar&i='+c.active+'">Mimar</a></div></div>'}
function nombre(){var v=pref().piel||"principal",r=PIELES.filter(function(q){return q[0]===pielDe(v)})[0];return v==="auto"?"Automático ("+r[1]+")":r[1]}
function pinta(){L.innerHTML='<nav class="botones">'+BOT.map(function(q){var a=location.pathname.split("/").pop()===q[0];return'<a href="'+q[0]+'"'+(a?' aria-current="page"':"")+'><i class="ic ic-'+q[1]+'" aria-hidden="true"></i>'+q[2]+"</a>"}).join("")+"</nav>"+tarjeta()+'<button type="button" class="elige-piel"><i class="ic ic-pincel" aria-hidden="true"></i>Tema: <b>'+b(nombre())+"</b></button>";ke&&ke();var e=p(".elige-piel",L);e&&e.addEventListener("click",selector)}
var J=p("#jugador",S);(J||p("main",S)).insertAdjacentElement(J?"afterend":"beforebegin",L);pinta();
// selector de temas
function selector(){var v=pref(),act=v.piel||"principal",d=z.createElement("div");d.className="piel-modal";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Elige el tema del portal");
d.innerHTML='<div class="caja"><h2>Tema del portal</h2><div class="in"><p>Elige cómo se ve Mitopía en este dispositivo. Se guarda en tus ajustes.</p><div class="pieles">'+PIELES.map(function(q){return'<button type="button" data-p="'+q[0]+'"'+(act===q[0]?' aria-pressed="true"':' aria-pressed="false"')+'>'+(q[0]==="clasico"?'<span class="vista clasica"></span>':'<img src="img/pieles/vista-'+q[0]+'.webp" srcset="img/pieles/vista-'+q[0]+'.webp 480w, img/pieles/vista-'+q[0]+'-2x.webp 960w" sizes="240px" width="480" height="270" alt="" loading="lazy">')+"<b>"+q[1]+"</b><small>"+q[2]+"</small></button>"}).join("")+
'</div><label class="op"><input type="checkbox" data-o="auto"'+(act==="auto"?" checked":"")+'> Cambiar solo con la temporada (Navidad nevada del 1 de diciembre al 6 de enero)</label><label class="op"><input type="checkbox" data-o="fondo"'+(v.pielFondo==="tema"?" checked":"")+'> Usar el color del tema de fondo en lugar del mapa de Mitopía Central</label><p class="centro"><button type="button" class="btn azul cerrar">Listo</button></p></div></div>';
z.body.appendChild(d);var cierra=function(){d.remove();var e=p(".elige-piel",L);e&&e.focus()};
d.addEventListener("click",function(e){var t=e.target.closest("[data-p]");if(t){guarda("piel",t.dataset.p);O("[data-p]",d).forEach(function(o){o.setAttribute("aria-pressed",o===t?"true":"false")});p('[data-o=auto]',d).checked=!1}if(e.target===d||e.target.closest(".cerrar"))cierra()});
d.addEventListener("change",function(e){var o=e.target.dataset.o;if(o==="auto")guarda("piel",e.target.checked?"auto":"principal");if(o==="fondo")guarda("pielFondo",e.target.checked?"tema":"")});
d.addEventListener("keydown",function(e){e.key==="Escape"&&cierra()});var f=p("[aria-pressed=true]",d)||p("button",d);f&&f.focus()}
var A=p("#pieles-dyn");A&&(A.innerHTML='<p>Tema actual: <b>'+b(nombre())+'</b>.</p><p><button type="button" class="btn azul">Cambiar tema del portal</button></p>',p("button",A).addEventListener("click",selector));
aplica();
}catch(e){}})();
