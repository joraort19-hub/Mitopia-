/* v22.9 · flecha «Volver»: regresa paso a paso por las páginas visitadas hasta la portada */
(function(){try{var S=sessionStorage,K="mitopia_ruta",W={i:1,r:1,p:1,u:1,ver:1,volver:1,q:1,en:1};
function clave(h){var u=new URL(h,location.href),f=u.pathname.split("/").pop()||"index.html",s=new URLSearchParams;new URLSearchParams(u.search).forEach(function(v,k){W[k]&&s.set(k,v)});var q=s.toString();return f+(q?"?"+q:"")}
function lee(){try{var r=JSON.parse(S.getItem(K)||"[]");return Array.isArray(r)?r.filter(function(x){return typeof x=="string"&&/^[\w.-]+\.html(\?|$)/.test(x)}):[]}catch(e){return[]}}
function guarda(r){try{S.setItem(K,JSON.stringify(r.slice(-60)))}catch(e){}}
function registra(){var r=lee(),c=clave(location.href),i;if(/^index\.html(\?|$)/.test(c))r=[c];else if(r[r.length-1]!==c){i=r.lastIndexOf(c);i>=0?r=r.slice(0,i+1):r.push(c)}guarda(r);return r}
function arma(){var r=registra();[].forEach.call(document.querySelectorAll("a.volver"),function(a){a.hasAttribute("data-padre")||a.setAttribute("data-padre",a.getAttribute("href")||"index.html");a.setAttribute("href",r.length>1?r[r.length-2]:a.getAttribute("data-padre"))})}
arma();addEventListener("pageshow",function(e){e.persisted&&arma()});
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a.volver");if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var r=lee();r.length>1?r.pop():r=[clave(a.getAttribute("href"))];guarda(r)},!0)}catch(e){}})();
/* Mitopía clásica · motor del portal (código fuente legible en clasico/portal.js, portal2.js y portal3.js) */
(function(){"use strict";var z=document,U=z.body,_=U.dataset.pagina||"",A=U.dataset.id||"",R=new URLSearchParams(location.search),h=window.MDAT||{},$tt=h.tierras||{},$ti=_==="isla"?"isla":_==="ciudad"&&(h.tierras||{})[A]?A:"",$te=0,$tp=function(t){return t==="isla"?"isla.html":"ciudad-"+t+".html"},$tim=function(t){return t==="isla"?"img/isla-480.webp":"img/ciudad-"+t+"-480.webp"},$dz=(function(){var d={clasica:["Clásica Mitopía","img/isla-480.webp"],marea:["Ciudad Coralina","img/ciudad-coralina-480.webp"],corsaria:["Valle de la Sopa","img/aldeas/sopa-480.webp"],sombras:["Colina del Omurice","img/aldeas/omelette-480.webp"],peluche:["Villa Dulce","img/ciudad-dulce-480.webp"],faroles:["Pueblo Cempasúchil","img/ciudad-cempasuchil-480.webp"],sierpe:["Aldea Aurora","img/ciudad-aurora-480.webp"],embrujado:["Isla Draco","img/ciudad-draco-480.webp"],hadas:["Reino de Gelatina","img/aldeas/gelatina-480.webp"],ciudadela:["Caldera de Engranes","img/ciudad-caldera-480.webp"],escudos:["Ciudad de los Héroes","img/ciudad-heroes-480.webp"],desierto:["Oasis Espejismo","img/ciudad-oasis-480.webp"],nevada:["Villa del Pan","img/aldeas/pan-480.webp"]};for(var k in d)h.temas&&h.temas["d-"+k]&&(h.temas["d-"+k].n=d[k][0]);return function(k){return(d[k]||d.clasica)[1]}})(),$rmax=3,$rk=function(k){return k==="dulce"||k==="aurora"?k:"arbol"},$rg=function(k){var g=c&&c.clasico&&c.clasico.ruedas;return g&&g.d===D()?g.n[k]|0:k==="arbol"&&c&&c.clasico&&c.clasico.rueda===D()?1:0},$rn={arbol:["Rueda del Gran Árbol","rueda.html"],dulce:["Rueda de la Torre Dona","rueda.html?en=dulce"],aurora:["Rueda del Carrito de la suerte","rueda.html?en=aurora"]},$tc=function(a){return Object.keys($tt).filter(function(k){return a&&a[k]}).length},p=function(a,e){return(e||z).querySelector(a)},O=function(a,e){return Array.prototype.slice.call((e||z).querySelectorAll(a))},b=function(a){return String(a==null?"":a).replace(/[&<>"']/g,function(e){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]})},de=function(a,e,t){return Math.max(e,Math.min(t,a))},T={get:function(a,e){try{var t=localStorage.getItem(a);return t==null?e:JSON.parse(t)}catch(n){return e}},set:function(a,e){try{return localStorage.setItem(a,JSON.stringify(e)),!0}catch(t){return!1}},raw:function(a){try{return localStorage.getItem(a)}catch(e){return null}},del:function(a){try{localStorage.removeItem(a)}catch(e){}}},we={get:function(a){try{return sessionStorage.getItem(a)}catch(e){return null}},set:function(a,e){try{sessionStorage.setItem(a,e)}catch(t){}},del:function(a){try{sessionStorage.removeItem(a)}catch(e){}}};function D(a){return a=a||new Date,a.getFullYear()+"-"+("0"+(a.getMonth()+1)).slice(-2)+"-"+("0"+a.getDate()).slice(-2)}function q(a){return Number(a||0).toLocaleString("es-MX")}function Jt(a,e){return a+Math.floor(Math.random()*(e-a+1))}function X(a){for(var e=2166136261,t=0;t<a.length;t++)e^=a.charCodeAt(t),e=Math.imul(e,16777619);return function(){return e=Math.imul(e^e>>>15,2246822507),e=Math.imul(e^e>>>13,3266489909),e^=e>>>16,(e>>>0)/4294967296}}function De(a){for(var e=2166136261,t=-1623754710,n=0;n<a.length;n++){var r=a.charCodeAt(n);e=Math.imul(e^r,16777619),t=Math.imul(t^r,2246822519)}return("0000000"+(e>>>0).toString(16)).slice(-8)+("0000000"+(t>>>0).toString(16)).slice(-8)}function Ee(a){return a[Math.floor(Math.random()*a.length)]}const ya=(()=>{const a=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),e=new Uint32Array(64);return t=>{const n=t.length,r=n+9+63>>6<<6,o=new Uint8Array(r);o.set(t),o[n]=128;const i=n*8;o[r-4]=i>>>24,o[r-3]=i>>>16,o[r-2]=i>>>8,o[r-1]=i,o[r-5]=Math.floor(i/4294967296);let s=1779033703,u=3144134277,d=1013904242,l=2773480762,v=1359893119,f=2600822924,g=528734635,m=1541459225;for(let j=0;j<r;j+=64){for(let F=0;F<16;F++)e[F]=o[j+F*4]<<24|o[j+F*4+1]<<16|o[j+F*4+2]<<8|o[j+F*4+3];for(let F=16;F<64;F++){const V=e[F-15],P=e[F-2];e[F]=((V>>>7|V<<25)^(V>>>18|V<<14)^V>>>3)+e[F-7]+((P>>>17|P<<15)^(P>>>19|P<<13)^P>>>10)+e[F-16]|0}let L=s,E=u,w=d,k=l,C=v,H=f,B=g,J=m;for(let F=0;F<64;F++){const V=J+((C>>>6|C<<26)^(C>>>11|C<<21)^(C>>>25|C<<7))+(C&H^~C&B)+a[F]+e[F]|0,P=((L>>>2|L<<30)^(L>>>13|L<<19)^(L>>>22|L<<10))+(L&E^L&w^E&w)|0;J=B,B=H,H=C,C=k+V|0,k=w,w=E,E=L,L=V+P|0}s=s+L|0,u=u+E|0,d=d+w|0,l=l+k|0,v=v+C|0,f=f+H|0,g=g+B|0,m=m+J|0}const y=new Uint8Array(32);return[s,u,d,l,v,f,g,m].forEach((j,L)=>{y[L*4]=j>>>24,y[L*4+1]=j>>>16,y[L*4+2]=j>>>8,y[L*4+3]=j}),y}})(),ja=a=>new TextEncoder().encode(a),Ra=a=>[...a].map(e=>e.toString(16).padStart(2,"0")).join("");function Fn(a,e,t,n){let r=ya(ja(t+"|"+a+"|"+e));const o=ja(t),i=new Uint8Array(32+o.length);i.set(o,32);for(let s=0;s<n;s++)i.set(r,0),r=ya(i);return Ra(r)}const ct="JROV",Yt=(a,e,t)=>Fn(a,e,t,2e4);var Qt="mitopia_cuentas";function te(){return T.get(Qt,{})||{}}function Kt(a){a=String(a||"").trim().toLowerCase();var e=te();for(var t in e)if(e[t]&&String(e[t].nick).toLowerCase()===a)return e[t];return null}function lt(a){return String(a||"").trim().toUpperCase()===ct}function Un(a){return/^[\p{L}\p{N} _.-]{3,20}$/u.test(String(a).trim())&&!lt(a)}function Pa(){return T.get("mitopia_bloqueados",[])||[]}function Vn(a){for(var e=new Uint8Array(a.length/2),t=0;t<e.length;t++)e[t]=parseInt(a.substr(t*2,2),16);return e}function Gn(){try{var a=JSON.parse(we.get("mitopia_adm")||"null"),e=JSON.parse(we.get("mitopia_nube")||"null"),t=e&&(e.user||e.currentSession&&e.currentSession.user);return!!(a&&t&&typeof a.u=="string"&&/^[0-9a-f-]{36}$/.test(a.u)&&t.id===a.u)}catch(n){return!1}}function llave22(){if(!He)return!1;var a=+we.get("mitopia_adm_llave")||0;return Date.now()-a<108e5}function esperaNube22(){return new Promise(function(a){var e=0,t=function(){if(window.MitopiaNube)return a(window.MitopiaNube);if(window.MITOPIA_SOCIAL&&!window.MITOPIA_SOCIAL.url||++e>80)return a(null);setTimeout(t,100)};t()})}var x=null,ie="",He=!1,c=null;(function(){if(Gn()){x="admin-jrov",ie=ct,He=!0;return}we.del("mitopia_adm"),we.del("mitopia_adm_llave"),we.del("mitopia_nube");var e=we.get("mitopia_sesion_tmp")||T.raw("mitopia_sesion"),t=te();e&&t[e]&&Pa().indexOf(e)<0&&(x=e,ie=t[e].nick)})();var me=function(a){return"mitopia_v1:"+(a||x)};function Ma(a,e){var t=a.firma;delete a.firma;var n=De("mitopia-firma|"+e+"|"+JSON.stringify(a));return t!==void 0&&(a.firma=t),n}function ut(){return{v:1,coins:2e4,eco:100,xp:0,level:1,pets:[],active:0,owned:[],inv:{manzana:3,taco:1},worlds:{},ach:{},stats:{games:0,caricias:0,comidas:0,banos:0,compras:0},sound:!0,music:!0,outfits:[],last:Date.now()}}function Pm(a){var M=h.pinM;if(!M)return;function K2(k){var m=/^pin:(.+)$/.exec(k);return m&&M[m[1]]?"pin:"+M[m[1]]:k}var B=a.brushes;if(B)for(var k in B)if(M[k]){B[M[k]]=(B[M[k]]|0)+(B[k]|0);delete B[k]}(a.pets||[]).forEach(function(p){p&&p.paint&&M[p.paint]&&(p.paint=M[p.paint])});var c=a.clasico;c&&c.ultPincel&&M[c.ultPincel]&&(c.ultPincel=M[c.ultPincel]);var f=a.cajaFuerte;if(f)for(var q in f){var nq=K2(q);nq!==q&&(f[nq]=(f[nq]|0)+(f[q]|0),delete f[q])}var t=a.tienda;if(t&&t.stock)for(var s in t.stock){var ns=K2(s);if(ns!==s){var o=t.stock[s];t.stock[ns]?t.stock[ns].n=(t.stock[ns].n|0)+(o&&o.n|0):t.stock[ns]=o;delete t.stock[s]}}}function Ze(a){a.coins=Math.max(0,Math.floor(+a.coins||0)),Mp(a),Pm(a),a.xp=+a.xp||0,a.level=Math.max(1,a.level|0),Array.isArray(a.pets)||(a.pets=[]),Array.isArray(a.owned)||(a.owned=[]),a.inv=a.inv||{},a.brushes=a.brushes||{},a.stats=a.stats||{},a.cajaFuerte=a.cajaFuerte||{},Array.isArray(a.galeria)||(a.galeria=[]),a.active=de(a.active|0,0,Math.max(0,a.pets.length-1)),a.pets.forEach(function(n){h.n22m&&h.n22m[n.species]&&(n.antes=n.species,n.species=h.n22m[n.species]),n.acc={},n.needs=n.needs||{h:85,e:85,f:85,l:85}});var e=a.banco=a.banco||{};e.boveda=e.boveda|0,e.libro=Array.isArray(e.libro)?e.libro:[];var t=a.clasico=a.clasico||{};return t.visitas=t.visitas|0,["premios","explora","records","cuidados","compras","megusta","adviento","logros","donTomadas","platosDia","platos"].forEach(function(n){t[n]=t[n]||{}}),a}function Mp(a){if(a.eco===100)return;a.coins*=100;var b=a.banco;if(b){b.boveda=(b.boveda|0)*100;(b.libro||[]).forEach(function(l){l.n=(+l.n||0)*100;l.saldo=(+l.saldo||0)*100})}var t=a.tienda;if(t){t.caja=(t.caja|0)*100;for(var k in t.stock||{})t.stock[k]&&(t.stock[k].p=(+t.stock[k].p||0)*100);(t.ventas||[]).forEach(function(v){v.p=(+v.p||0)*100})}a.eco=100}function Y(){return c&&c.pets[c.active]||null}var dt=function(){return 40+c.level*30};function fe(a,e){for(c.xp+=a;c.xp>=dt();){c.xp-=dt(),c.level++;var t=c.level*2e3;$regala(t),e.push("¡Subiste al nivel "+c.level+"! Ganaste "+q(t)+" Mitopuntos.")}}function oe(a){var e=D(),t=c.clasico[a];return t[e]=t[e]||{},t[e]}function Qn(a,e){a=h.n22m&&h.n22m[a]||a;var t=h.esp[a];return{name:e||t[0],species:a,c1:t[3],c2:t[4],c3:t[5],eye:t[6],pattern:"liso",eyes:"brillantes",mouth:"sonrisa",cheeks:!0,size:1,build:1,persona:"juguetona",acc:{},needs:{h:85,e:85,f:85,l:85},born:Date.now()}}var da=5;function Se(){var a=T.get("mitopia_cfg_clasico",{})||{};return{bazarDias:Array.isArray(a.bazarDias)?a.bazarDias:[2,4,6],regalo:a.regalo!==!1,aviso:String(a.aviso||""),copia:String(h.copia||"")}}function ae(){return T.get("mitopia_pref",{})||{}}function ue(a){var e=a.slice(0,3),t=a.slice(4);e==="pin"&&h.pinM&&h.pinM[t]&&(t=h.pinM[t]);return{t:e,id:t,r:(e==="acc"?h.acc||{}:e==="com"?h.com:h.pin)[t]}}function ce(a){var e=ue(a);return e.r?e.r[0]:"objeto"}function ft(a){var e=ue(a);return e.r?Math.max(1e3,e.t==="acc"?e.r[2]:e.t==="com"?e.r[5]:e.r[1]):1e3}function K(a,e,t){var n=h.hojas&&h.hojas[a],r=(a==="acc"?h.acc||{}:h[a]||{})[e];if(!n||!r)return'<span class="ico" style="width:'+(t||48)+"px;height:"+(t||48)+'px"></span>';t=t||48;var o=r.length,i=r[o-3],s=r[o-2],u=r[o-1];return'<span class="ico" role="img" aria-label="'+b(r[0])+'" style="width:'+t+"px;height:"+t+"px;background-image:url(img/objetos/"+n.pre+"-"+i+".webp);background-size:"+n.cols*t+"px auto;background-position:-"+s*t+"px -"+u*t+'px"></span>'}function Ae(a,e){var t=ue(a);return K(t.t,t.id,e)}function xa(a,e){var t=ue(e);return t.t==="acc"?a.owned.indexOf(t.id)>=0:t.t==="com"?(a.inv[t.id]|0)>0:(a.brushes[t.id]|0)>0}function fa(a,e){var t=ue(e);if(t.t==="acc"){var n=a.owned.indexOf(t.id);return n<0?!1:(a.owned.splice(n,1),a.galeria=a.galeria.filter(function(o){return o!==t.id}),!0)}var r=t.t==="com"?a.inv:a.brushes;return r[t.id]>0?(r[t.id]--,r[t.id]<=0&&delete r[t.id],!0):!1}function je(a,e){var t=ue(e);if(t.t==="acc")return a.owned.indexOf(t.id)>=0?!1:(a.owned.push(t.id),!0);var n=t.t==="com"?a.inv:a.brushes;return n[t.id]=(n[t.id]|0)+1,!0}function pt(a){var e=[];a.owned.forEach(function(r){h.acc&&h.acc[r]&&e.push(["acc:"+r,1])});for(var t in a.inv)a.inv[t]>0&&h.com[t]&&e.push(["com:"+t,a.inv[t]]);for(var n in a.brushes)a.brushes[n]>0&&h.pin[n]&&e.push(["pin:"+n,a.brushes[n]]);return e}function La(a){return a=a||new Date,D(a)+"-"+Math.floor(a.getHours()/6)}function mt(){var a=new Date,e=new Date(a);return e.setHours((Math.floor(a.getHours()/6)+1)*6,0,0,0),e-a}function Na(a,e,t){return $surtido.reglas.piezas(a,t,e)}function Ia(){return Se().bazarDias.indexOf(new Date().getDay())>=0}var vt=function(){var a=[];for(var e in h.reg)a.push(h.reg[e][1]);return a.length?a:["Una visita"]};function Zt(a){var e=a.tienda,t=Date.now();if(!e.ultima){e.ultima=t;return}var n=Math.floor(Math.min(48*36e5,t-e.ultima)/36e5);if(!(n<1)){var r=vt();for(var o in e.stock){var i=e.stock[o];if(!(!i||i.n<=0||!(i.p>0))){for(var s=i.p/ft(o),u=s<=.8?.35:s<=1?.22:s<=1.3?.1:s<=2?.03:.004,d=0;d<n&&i.n>0;d++)Math.random()<u&&(i.n--,e.caja=(e.caja|0)+i.p,e.ventas.unshift({t:e.ultima+(d+1)*36e5,k:o,p:i.p,c:Ee(r)}));i.n<=0&&delete e.stock[o]}}e.ventas.length>120&&(e.ventas.length=120),e.ultima+=n*36e5}}function Fa(a){return 10+(a.ampliaciones|0)*5}var $t="mitopia_arte_idx2",Ie={},ve=null,Me={},en=0,Ba=null;(function(){try{for(var e=localStorage.length-1;e>=0;e--){var t=localStorage.key(e);t&&(t.indexOf("mitopia_arte:")===0||t==="mitopia_arte_idx")&&localStorage.removeItem(t)}}catch(n){}})();function ht(){return Ba||(Ba=new Promise(function(a){try{var e=(function(){try{indexedDB.deleteDatabase("mitopia_arte")}catch(x){}})()||indexedDB.open("mitopia_arte2",1);e.onupgradeneeded=function(){e.result.createObjectStore("r")},e.onsuccess=function(){a(e.result)},e.onerror=function(){a(null)}}catch(t){a(null)}}),Ba)}function gt(a){return ht().then(function(e){return e?new Promise(function(t){try{var n=e.transaction("r").objectStore("r").get(a);n.onsuccess=function(){t(n.result||null)},n.onerror=function(){t(null)}}catch(r){t(null)}}):null})}function Ua(a,e){return ht().then(function(t){if(t)try{t.transaction("r","readwrite").objectStore("r").put(e,a)}catch(n){}})}function wa(a){ht().then(function(e){if(e)try{e.transaction("r","readwrite").objectStore("r").delete(a)}catch(t){}})}function bt(a,e){return new Promise(function(t){var n=new Image;n.onload=function(){try{var r=z.createElement("canvas");r.width=r.height=e,r.getContext("2d").drawImage(n,0,0,e,e),r.toBlob(function(o){t(o)},"image/webp",.9)}catch(o){t(null)}},n.onerror=function(){t(null)},n.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(a)})}function Va(a){return typeof a=="string"?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(a):URL.createObjectURL(a)}function se(a,e){var t=p("#aviso");t&&(t.className="aviso"+(e?" mal":""),t.textContent=a,t.hidden=!1)}function Fe(a,e,t,n){var r=new URL(a||location.href,location.href),o={i:1,r:1,p:1,u:1,ver:1,volver:1,q:1,en:1},i=new URLSearchParams(r.search),s=new URLSearchParams;if(i.forEach(function(d,l){o[l]&&s.set(l,d)}),e&&(s.set("aviso",e),t&&s.set("mal","1")),n)for(var u in n)s.set(u,n[u]);r.search=s.toString(),location.replace(r.href)}var Ea=[["primera","Primera criatura","pompon",function(a){return a.pets.length>=1}],["familia","Familia mítica (3 criaturas)","pompon",function(a){return a.pets.length>=3}],["coleccion","Coleccionista (25 accesorios)","pelusi",function(a){return a.owned.length>=25}],["explorador","Explorador (20 lugares)","pip",function(a){return(a.clasico.totalExplora|0)>=20}],["jugador","Jugador (10 partidas)","mono",function(a){return(a.stats.games|0)>=10}],["banquero","Banquero (100,000 en la bóveda)","zarpon",function(a){return a.banco.boveda>=1e5}],["tendero","Tendero (abrir tu tienda)","jabato",function(a){return!!a.tienda}],["vendedor","Vendedor (10 ventas)","kipo",function(a){return a.tienda&&a.tienda.ventas.length>=10}],["generoso","Corazón generoso (donar)","pelusa",function(a){return(a.clasico.donados|0)>=1}],["pintor","Pintor (pintar una criatura)","brinco",function(a){return a.pets.some(function(e){return e.paint})}],["gloton","Glotón (50 comidas)","rino",function(a){return(a.stats.comidas|0)>=50}],["afortunado","Afortunado (premio especial de la rueda)","chispita",function(a){return!!a.clasico.ruedaGrande}],["navidad","Espíritu navideño (5 puertas de adviento)","brinco",function(a){return Object.keys(a.clasico.adviento).length>=5}],["fan","Fan de El Heraldo (3 me gusta)","brotin",function(a){return Object.keys(a.clasico.megusta).length>=3}],["leyenda","Leyenda (récord de 500 puntos)","ignis",function(a){for(var e in a.clasico.records)if(a.clasico.records[e].p>=500)return!0;return!1}],["nivel5","Nivel 5","flamas",function(a){return a.level>=5}]];function Kn(){var a=[];return Ea.forEach(function(e){!c.clasico.logros[e[0]]&&e[3](c)&&(c.clasico.logros[e[0]]=Date.now(),a.push(e))}),a}function yt(a,e){var t=c.banco.libro;t.unshift({t:Date.now(),tipo:a,n:e,saldo:c.banco.boveda,clasico:1}),t.length>80&&(t.length=80)}var $e=["Común","Poco común","Raro","Muy raro","Legendario"];function Ja(a){var e=h.platoDe&&h.platoDe[a];if(!e)return null;for(var t=h.platos[e][1],n=0;n<t.length;n++)if(t[n][0]===a)return{plato:e,tier:t[n][1]};return null}function Wn(a){var e=h.com[a],t=Ja(a);!e||!t||Te({titulo:t.tier>=3?"¡¡Pedazo "+$e[t.tier].toLowerCase()+"!!":"¡Te tocó un pedazo!",icono:K("com",a,76),nombre:e[0],texto:"Rareza: "+$e[t.tier]+". Ya está en tu mochila.",botones:[{txt:"Seguir",cls:""},{txt:"Ir a la mochila",cls:"verde-b",href:"mochila.html"}]})}function jt(){var a=c.clasico.platosDia[D()]||{},e=0;for(var t in h.platos)a[t]&&e++;return e}var Ta=[["5,000 MP",22],["10,000 MP",18],["Algo de comer",18],["25,000 MP",10],["¡Nada!",14],["Un pincel",10],["50,000 MP",6],["Premio mayor",2]],S={salir:function(){return we.del("mitopia_sesion_tmp"),we.del("mitopia_adm"),we.del("mitopia_adm_llave"),we.del("mitopia_nube"),T.del("mitopia_sesion"),x=null,["Cerraste tu sesión. ¡Vuelve pronto!",0,"index.html"]},adoptar:function(a,e){if(c.pets.length>=da)return["Ya cuidas "+da+" criaturas: es el máximo.",1];var t=a.get("especie");if(!h.esp[t])return["Elige una especie de la lista.",1];var n=String(a.get("nombre")||"").trim().slice(0,20);if(!n)return["Escribe un nombre para tu criatura.",1];var r=Qn(t,n),o=function(i,s){return i.some(function(u){return u[0]===s})};return o(h.pat,a.get("patron"))&&(r.pattern=a.get("patron")),o(h.per,a.get("persona"))&&(r.persona=a.get("persona")),o(h.ojos,a.get("ojos"))&&(r.eyes=a.get("ojos")),o(h.bocas,a.get("boca"))&&(r.mouth=a.get("boca")),r.cheeks=a.get("mejillas")!=="no",c.pets.push(r),c.active=c.pets.length-1,fe(10,e),h.dias[t]===new Date().getMonth()+1+"-"+new Date().getDate()&&(c.coins+=1e4,e.push("¡Es el Día de su especie! Recibiste 10,000 Mitopuntos de regalo.")),["¡Bienvenida a casa, "+n+"! Ahora te acompaña por Mitopía.",0,"criatura.html?i="+c.active]},activa:function(a){var e=+a.get("i");return c.pets[e]?(c.active=e,[c.pets[e].name+" ahora te acompaña por Mitopía."]):["Esa criatura no existe.",1]},renombrar:function(a){var e=+a.get("i"),t=c.pets[e];if(!t)return["Esa criatura no existe.",1];var n=String(a.get("nombre")||"").trim().slice(0,20);if(!n)return["Escribe un nombre.",1];var r=t.name;return t.name=n,[r+" ahora se llama "+n+"."]},cuidar:function(a,e){var t=+a.get("i"),n=c.pets[t];if(!n)return["Esa criatura no existe.",1];var r=a.get("tipo"),o=n.needs,i=oe("cuidados"),s={acariciar:["f",14,"¡A "+n.name+" le encantaron los mimos!","caricias"],banar:["l",45,n.name+" quedó limpiecita y perfumada.","banos"],descansar:["e",40,n.name+" tomó una siesta reparadora.",null],jugar:["f",22,n.name+" jugó a la pelota contigo.",null]}[r];return s?r==="jugar"&&o.e<20?[n.name+" está muy cansada para jugar. Déjala descansar.",1]:(o[s[0]]=de(o[s[0]]+s[1],0,100),r==="jugar"&&(o.e=de(o.e-8,0,100)),s[3]&&(c.stats[s[3]]=(c.stats[s[3]]|0)+1),i.n=(i.n|0)+1,i.n<=15&&fe(2,e),[s[2]]):["Ese cuidado no existe.",1]},comer:function(a,e){var t=+a.get("i"),n=c.pets[t],r=a.get("comida"),o=h.com[r];if(!n||!o)return["Elige una criatura y una comida.",1];if(!(c.inv[r]>0))return["No tienes "+o[0]+" en tu mochila.",1];fa(c,"com:"+r);var i=n.needs;return i.h=de(i.h+o[1],0,100),i.e=de(i.e+o[2],0,100),i.f=de(i.f+o[3],0,100),i.l=de(i.l+o[4],0,100),c.stats.comidas=(c.stats.comidas|0)+1,fe(3,e),["¡Ñam! "+n.name+" comió "+o[0]+"."]},comprar:function(a){var e=a.get("t"),t=a.get("id"),n=a.get("tienda")||"",r=(e==="acc"?h.acc||{}:e==="com"?h.com:e==="pin"?h.pin:{})[t];var i=$surtido.reglas.impide(n,e,t);if(i)return[i,1];var o=$surtido.reglas.precio(e,t);if(e==="acc"&&c.owned.indexOf(t)>=0)return["Ya tienes "+r[0]+".",1];if(Na(n,t,e)<=0)return["¡Agotado! Vuelve después del próximo reabastecimiento.",1];if(c.coins<o)return["Te faltan "+q(o-c.coins)+" Mitopuntos para "+r[0]+".",1];$compraEnTienda(o),je(c,e+":"+t);var u=La(),d=c.clasico.compras;return d[u]=d[u]||{},d[u][n+"|"+t]=(d[u][n+"|"+t]|0)+1,c.stats.compras=(c.stats.compras|0)+1,["Compraste "+r[0]+" por "+q(o)+" Mitopuntos.",0,null,{dlg:"ok",t:e,id:t}]},pintar:function(a,e){var t=+a.get("i"),n=c.pets[t],r=a.get("pincel"),o=h.pin[r];return!n||!o?["Elige una criatura y un pincel.",1]:c.brushes[r]>0?(fa(c,"pin:"+r),n.paint=r,fe(8,e),["¡Splash! "+n.name+" salió de la fuente con el "+o[0]+"."]):["No tienes ese pincel.",1]},lavar:function(a){var e=+a.get("i"),t=c.pets[e];return!t||!t.paint?["Esa criatura ya tiene sus colores originales.",1]:c.coins<15e3?["El jabón arcoíris cuesta 15,000 Mitopuntos.",1]:(c.coins-=15e3,t.paint=null,[t.name+" recuperó sus colores originales."])},depositar:function(a){var e=Math.floor(+a.get("n")||0);return e<1?["Escribe cuántos Mitopuntos quieres guardar.",1]:e>c.coins?["Solo traes "+q(c.coins)+" Mitopuntos.",1]:(c.coins-=e,c.banco.boveda+=e,yt("deposito",e),["Guardaste "+q(e)+" Mitopuntos en la bóveda."])},retirar:function(a){var e=Math.floor(+a.get("n")||0);return e<1?["Escribe cuántos Mitopuntos quieres sacar.",1]:e>c.banco.boveda?["La bóveda no tiene esos Mitopuntos.",1]:(c.banco.boveda-=e,c.coins+=e,yt("retiro",e),["Sacaste "+q(e)+" Mitopuntos de la bóveda."])},intereses:function(){var a=c.banco;if(a.interesClasico===D())return["Hoy ya cobraste tus intereses. Vuelve mañana.",1];if(a.boveda<1e4)return["Necesitas al menos 10,000 Mitopuntos en la bóveda.",1];var e=$interesDe(a.boveda);if(!e)return["Por ahora el banco no paga intereses. Tus ahorros siguen seguros.",1];return a.boveda+=e,a.interesClasico=D(),yt("interes",e),["Don Oro te pagó "+q(e)+" Mitopuntos de intereses."]},regalo:function(a,e){if(!Se().regalo)return["El regalo diario está en pausa.",1];var t=c.clasico;if(t.regalo===D())return["Ya abriste tu regalo de hoy. ¡Vuelve mañana!",1];t.regalo=D();var n=Jt(4e3,14e3);c.coins+=n,fe(5,e);var r=Ee(Object.keys(h.com).filter(function(o){return h.com[o][5]<=3e3}));return je(c,"com:"+r),["¡Sorpresa! Tu regalo traía "+q(n)+" Mitopuntos y "+h.com[r][0]+".",0,null,{abierto:1}]},explorar:function(a,e){if(_!=="region")return["Solo puedes explorar dentro de una región.",1];var t=a.get("z")|0,n=String(a.get("n")||"ese lugar").slice(0,40),r=oe("explora"),o=A+":"+t;if(r[o])return["Ya revisaste "+n+" hoy. Mañana habrá algo nuevo.",1];r[o]=1,c.clasico.totalExplora=(c.clasico.totalExplora|0)+1;var i=Math.random(),s=(h.mision||[]).filter(function(v){return c.owned.indexOf(v)<0&&h.acc[v]});if(i<.04&&s.length){var u=Ee(s);return c.owned.push(u),fe(10,e),["¡Increíble! Escondido en "+n+" encontraste "+h.acc[u][0]+", un objeto especial."]}if(i<.58){var d=Jt(500,2500);return c.coins+=d,fe(1,e),["Revisaste "+n+" y encontraste "+q(d)+" Mitopuntos brillantes."]}if(i<.86){var l=Ee(Object.keys(h.com).filter(function(v){return h.com[v][5]<=4e3}));return je(c,"com:"+l),fe(1,e),["¡Mira! Junto a "+n+" había "+h.com[l][0]+"."]}return["Revisaste "+n+" con cuidado… esta vez no había nada. ¡Suerte para la próxima!"]},sonido:function(a){return c.sound=a.get("v")==="1",c.music=c.sound,[c.sound?"Sonido de los juegos encendido.":"Sonido de los juegos apagado."]},firmar:function(a){var e=String(a.get("texto")||"").trim().replace(/\s+/g," ").slice(0,200);if(e.length<2)return["Escribe un mensaje para el libro.",1];var t=T.get("mitopia_visitas",[])||[];return t.length&&t[0].u===x&&Date.now()-t[0].t<6e4?["Espera un minuto antes de firmar otra vez.",1]:(t.unshift({u:x,n:ie,t:Date.now(),x:e,a:c.clasico.avatar||""}),T.set("mitopia_visitas",t.slice(0,60)),["¡Gracias por firmar el libro de visitas!"])},megusta:function(a){var e=String(a.get("post")||"").slice(0,20);if(!e)return["Ese mensaje no existe.",1];var t=c.clasico.megusta;return t[e]?delete t[e]:t[e]=1,[t[e]?"¡Te gustó esta noticia!":"Quitaste tu «me gusta».",0,null,{h:e}]},rueda:function(a,e){var t=c.clasico,rk=$rk(a.get("en"));if($rg(rk)>=$rmax)return["Ya diste tus "+$rmax+" vueltas de hoy en la "+$rn[rk][0]+". ¡Vuelve mañana!",1];t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{arbol:t.rueda===D()?1:0}}),t.ruedas.n[rk]=(t.ruedas.n[rk]|0)+1,rk==="arbol"&&t.ruedas.n.arbol>=$rmax&&(t.rueda=D());var n=0,r,o=0;Ta.forEach(function(l){n+=l[1]}),r=Math.random()*n;for(var i=0;i<Ta.length;i++)if(r-=Ta[i][1],r<0){o=i;break}var $mp=$premiosDeLaRueda()[o],s=$dichoDeLaRueda(o,$mp);c.coins+=$mp;if(o===2){var u=Ee(Object.keys(h.com).filter(function(l){return h.com[l][5]<=4500}));je(c,"com:"+u),s=$dichoDeLaRueda(o,0,u)}if(o===5){var d=Ee(Object.keys(h.pin).filter(function(l){return h.pin[l][1]<=4e4}));je(c,"pin:"+d),s=$dichoDeLaRueda(o,0,d)}return o===7&&(t.ruedaGrande=1),t.ruedaRes=o,fe(2,e),[s+($rmax-$rg(rk)>0?" Te quedan "+($rmax-$rg(rk))+" de "+$rmax+" vueltas hoy en esta rueda.":" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),0,null,rk==="arbol"?{gira:o}:{gira:o,en:rk}]},pastel:function(a,e){var t=c.clasico;if(t.pastel===D())return["¡No seas glotón! Ya tomaste tu rebanada de hoy.",1];t.pastel=D();var n=Ee(Object.keys(h.com).filter(function(r){return h.com[r][5]<=4e3}));return je(c,"com:"+n),fe(1,e),["Pelusa Hada te sirvió una rebanada: "+h.com[n][0]+". ¡Provecho!"]},platillo:function(a,e){var t=a.get("p"),n=h.platos&&h.platos[t];if(!n)return["Ese platillo no existe.",1];var r=oe("platosDia");if(r[t])return["Ya tomaste tu pedazo de "+n[0]+" hoy. ¡Vuelve mañana!",1];r[t]=1;var o=0,i,s=n[1][0];n[1].forEach(function(d){o+=d[2]}),i=Math.random()*o;for(var u=0;u<n[1].length;u++)if(i-=n[1][u][2],i<0){s=n[1][u];break}return je(c,"com:"+s[0]),c.clasico.platos[s[0]]=(c.clasico.platos[s[0]]|0)+1,fe(1+s[1]*2,e),["Tomaste un pedazo al azar: "+h.com[s[0]][0]+" ("+$e[s[1]]+").",0,null,{pz:s[0]}]},donar:function(a){var e=String(a.get("k")||"");if(!ue(e).r)return["Ese objeto no existe.",1];if(!fa(c,e))return["Ya no tienes ese objeto.",1];var t=T.get("mitopia_arbol",[])||[];return t.unshift({k:e,de:ie,t:Date.now()}),T.set("mitopia_arbol",t.slice(0,200)),c.clasico.donados=(c.clasico.donados|0)+1,["Colgaste "+ce(e)+" en el Árbol de donaciones. ¡Qué generosidad!"]},tomar:function(a){var e=+a.get("t"),t=oe("donTomadas");if((t.n|0)>=5)return["Ya tomaste 5 objetos hoy. Deja algo para los demás.",1];var n=T.get("mitopia_arbol",[])||[],r=-1;if(n.forEach(function(i,s){i.t===e&&r<0&&(r=s)}),r<0)return["¡Alguien se te adelantó! Ese objeto ya no está.",1];var o=n[r];return o.k.indexOf("acc:")===0&&xa(c,o.k)?["Ya tienes ese accesorio.",1]:(n.splice(r,1),T.set("mitopia_arbol",n),je(c,o.k),t.n=(t.n|0)+1,["Tomaste "+ce(o.k)+" del Árbol. ¡Gracias, "+o.de+"!"])},adviento:function(a,e){var t=new Date;if(t.getMonth()!==11||t.getDate()>24)return["El Calendario de adviento abre del 1 al 24 de diciembre.",1];var n=t.getDate(),r=c.clasico.adviento;if(r[n])return["Ya abriste la puertita de hoy.",1];r[n]=Date.now();var o=X("adviento"+t.getFullYear()+"-"+n),i=1e4+n*1e3;c.coins+=i;var s="",u=(h.mision||[]).concat(Object.keys(h.acc||{}).filter(function(f){var g=h.acc[f];return g[4]&&(g[4].indexOf("polonorte")>=0||g[4].indexOf("nieve")>=0||g[4].indexOf("escarcha")>=0||g[4].indexOf("aurora")>=0)})).filter(function(f){return c.owned.indexOf(f)<0});if(n%6===0&&u.length){var d=u[Math.floor(o()*u.length)];c.owned.push(d),s=" ¡y "+h.acc[d][0]+"!"}else{var l=Object.keys(h.com),v=l[Math.floor(o()*l.length)];je(c,"com:"+v),s=" y "+h.com[v][0]+"."}return fe(4,e),["Puertita "+n+": "+q(i)+" Mitopuntos"+s]},avatar:function(a){var e=a.get("id");return e&&!c.clasico.logros[e]?["Todavía no ganas ese avatar.",1]:(c.clasico.avatar=e||"",[e?"Avatar cambiado.":"Ahora se muestra el retrato de tu criatura."])},tienda_guardar:function(a){var e=c.tienda||{stock:{},caja:0,ventas:[],ultima:Date.now(),creada:Date.now()},t=!c.tienda;e.nombre=String(a.get("nombre")||"").trim().slice(0,40)||"Tienda de "+ie,e.saludo=String(a.get("saludo")||"").trim().slice(0,160)||"¡Bienvenida a mi tienda! Pásale a ver.",e.desc=String(a.get("desc")||"").trim().slice(0,400),e.lista=String(a.get("lista")||"").trim().slice(0,200);var n=a.get("diseno");e.diseno=h.temas["d-"+n]?n:"clasica";var r=+a.get("tendero");return e.tendero=c.pets[r]?r:0,c.tienda=e,[t?"¡Abriste tu tienda! Ahora llénala con el Almacén rápido.":"Tu tienda quedó como nueva.",0,t?"tienda-almacen.html":"tienda.html"]},tienda_ampliar:function(){var a=c.tienda;if(!a)return["Primero abre tu tienda.",1];var e=2e4*(1+(a.ampliaciones|0));return c.coins<e?["Ampliar cuesta "+q(e)+" Mitopuntos.",1]:(c.coins-=e,a.ampliaciones=(a.ampliaciones|0)+1,["¡Tu tienda creció! Ahora caben "+Fa(a)+" objetos distintos."])},tienda_precios:function(a){var e=c.tienda;if(!e)return["Primero abre tu tienda.",1];var t=0;return a.forEach(function(n,r){r.indexOf("p_")===0&&e.stock[r.slice(2)]&&(e.stock[r.slice(2)].p=de(Math.floor(+n||0),0,99999999),t++)}),["Precios actualizados ("+t+")."]},tienda_sacar:function(a){var e=c.tienda,t=String(a.get("k")||"");return!e||!e.stock[t]?["Ese objeto no está en tu tienda.",1]:t.indexOf("acc:")===0&&xa(c,t)?["Ya tienes otro igual en tu mochila.",1]:(e.stock[t].n--,je(c,t),e.stock[t].n<=0&&delete e.stock[t],["Regresaste "+ce(t)+" a tu mochila."])},tienda_retirar:function(){var a=c.tienda;if(!a||!(a.caja>0))return["Tu caja está vacía.",1];var e=a.caja;return a.caja=0,c.coins+=e,["Sacaste "+q(e)+" Mitopuntos de la caja de tu tienda."]},almacen:function(a){var e=c.tienda,t=0,n=[];return a.forEach(function(r,o){if(!(o.indexOf("m_")!==0||r==="quedar")){var i=o.slice(2);if(!(!ue(i).r||!xa(c,i))){if(r==="tienda"){if(!e){n.push("Abre tu tienda para poner objetos a la venta.");return}if(!e.stock[i]&&Object.keys(e.stock).length>=Fa(e)){n.push("Tu tienda está llena.");return}fa(c,i),e.stock[i]=e.stock[i]||{n:0,p:ft(i)},e.stock[i].n++,t++}else if(r==="caja")fa(c,i),c.cajaFuerte[i]=(c.cajaFuerte[i]|0)+1,t++;else if(r==="donar"){fa(c,i);var s=T.get("mitopia_arbol",[])||[];s.unshift({k:i,de:ie,t:Date.now()+t}),T.set("mitopia_arbol",s.slice(0,200)),c.clasico.donados=(c.clasico.donados|0)+1,t++}}}}),[(t?"Moviste "+t+" objeto"+(t>1?"s":"")+".":"No moviste nada.")+(n.length?" "+n[0]:""),!t]},cf_sacar:function(a){var e=String(a.get("k")||"");return c.cajaFuerte[e]>0?e.indexOf("acc:")===0&&xa(c,e)?["Ya tienes otro igual en tu mochila.",1]:(c.cajaFuerte[e]--,c.cajaFuerte[e]<=0&&delete c.cajaFuerte[e],je(c,e),["Sacaste "+ce(e)+" de la caja fuerte."]):["Ese objeto no está en tu caja fuerte.",1]},galeria:function(a){var e=a.get("id"),t=c.galeria.indexOf(e);return t>=0?(c.galeria.splice(t,1),["Quitaste el objeto de tu galería."]):c.owned.indexOf(e)<0?["Ese accesorio no es tuyo.",1]:c.galeria.length>=30?["Tu galería ya tiene 30 objetos.",1]:(c.galeria.push(e),["¡Agregado a tu galería!"])},comprar_jugador:function(a){var e=a.get("u"),t=String(a.get("k")||"");if(e===x)return["No puedes comprar en tu propia tienda.",1];if(!te()[e]&&e!=="admin-jrov")return["Esa tienda ya no existe.",1];var n=T.get(me(e),null);if(!n||!n.tienda||!n.tienda.stock[t]||n.tienda.stock[t].n<=0)return["¡Alguien se te adelantó! Ya no hay existencias.",1];Ze(n);var r=n.tienda.stock[t];if(!(r.p>0))return["Ese objeto no tiene precio todavía.",1];if(t.indexOf("acc:")===0&&xa(c,t))return["Ya tienes ese accesorio.",1];if(c.coins<r.p)return["Te faltan "+q(r.p-c.coins)+" Mitopuntos.",1];c.coins-=r.p,je(c,t),r.n--,n.tienda.caja=(n.tienda.caja|0)+r.p,n.tienda.ventas.unshift({t:Date.now(),k:t,p:r.p,c:ie}),r.n<=0&&delete n.tienda.stock[t],Qa(e,n);var o=ue(t);return["Compraste "+ce(t)+" por "+q(r.p)+" Mitopuntos.",0,null,{dlg:"ok",t:o.t,id:o.id}]}},he={pref:function(a){var e=ae();return e.letra=["normal","grande","enorme"].indexOf(a.get("letra"))>=0?a.get("letra"):e.letra||"normal",a.has("quieto")&&(e.quieto=a.get("quieto")==="1"),T.set("mitopia_pref",e),["Preferencias guardadas en este dispositivo."]}},Xn={adm_monedas:function(a){var e=a.get("uid"),t=Math.floor(+a.get("n")||0);if(!te()[e]&&e!=="admin-jrov")return["Esa cuenta no existe en este dispositivo.",1];if(!t||Math.abs(t)>1e7)return["Escribe una cantidad entre -10,000,000 y 10,000,000.",1];var n=e===x?c:T.get(me(e),null);return n?(n.coins=Math.max(0,(n.coins|0)+t),e!==x&&Qa(e,n),["Listo: "+(t>0?"se dieron ":"se quitaron ")+q(Math.abs(t))+" Mitopuntos a "+(te()[e]||{nick:"JROV"}).nick+"."]):["Esa cuenta todavía no tiene partida.",1]},adm_bloquear:function(a){var e=a.get("uid");if(!te()[e])return["Esa cuenta no existe.",1];var t=Pa(),n=t.indexOf(e);return n<0?t.push(e):t.splice(n,1),T.set("mitopia_bloqueados",t),[(n<0?"Cuenta bloqueada: ":"Cuenta desbloqueada: ")+te()[e].nick]},adm_desbloqueo:function(a){return T.del("mitopia_lock:"+String(a.get("nick")||"").toLowerCase()),["Se borraron los intentos fallidos."]},adm_perdona:function(a){var e=a.get("uid"),t=T.get(me(e),null);return t?(t.clasico&&(delete t.clasico.alterada,delete t.clasico.alteradaT),Qa(e,t),["Se quitó la marca de partida editada."]):["Esa cuenta no tiene partida.",1]},adm_bazar:function(a){var e=a.getAll("d").map(Number).filter(function(n){return n>=0&&n<7}),t=T.get("mitopia_cfg_clasico",{})||{};return t.bazarDias=e.length?e:[2,4,6],T.set("mitopia_cfg_clasico",t),["Días del Bazar guardados."]},adm_regalo:function(a){var e=T.get("mitopia_cfg_clasico",{})||{};return e.regalo=a.get("v")==="1",T.set("mitopia_cfg_clasico",e),[e.regalo?"Regalo diario activado.":"Regalo diario en pausa."]},adm_aviso:function(a){var e=T.get("mitopia_cfg_clasico",{})||{};return e.aviso=String(a.get("texto")||"").slice(0,160),T.set("mitopia_cfg_clasico",e),[e.aviso?"Aviso general publicado.":"Aviso general retirado."]},adm_copia:function(a){var e=T.get("mitopia_cfg_clasico",{})||{},t=String(a.get("url")||"").trim();return t&&!/^https?:\/\/[^\s]+$/.test(t)?["Escribe una dirección que empiece con https://",1]:(e.copia=t.replace(/\/+$/,""),T.set("mitopia_cfg_clasico",e),[t?"Servidor de copias guardado.":"Servidor de copias quitado."])},adm_borra_visita:function(a){var e=+a.get("t");return T.set("mitopia_visitas",(T.get("mitopia_visitas",[])||[]).filter(function(t){return t.t!==e})),["Mensaje borrado del libro de visitas."]}},Ca={portada:1,entrar:1,ayuda:1,reglamento:1,privacidad:1,terminos:1,familias:1,sitio:1,especies:1,noticias:1,heraldo:1,novedades:1,acerca:1,mando:1,guia:1,reabastecimiento:1,calculadora:1,buscar:1,regiones:1,mapa:1,tiendas:1,puesto:1,biblia:1,records:1,juegos:1,juego:1,aventura:1};function ee(){if(_==="mando"&&!llave22()){var delAviso=location.hash.slice(1);delAviso&&we.set("mitopia_mando_pest",delAviso);location.replace(delAviso&&!He?"entrar.html":"index.html");return}var a=R.get("accion");if(a&&he[a]){x&&kt();var e=he[a](R);Fe(null,e[0]);return}if(!x&&!Ca[_]){location.replace("entrar.html?volver="+encodeURIComponent(location.pathname.split("/").pop()||"index.html"));return}if(x&&kt(),a&&x){var t=S[a]||llave22()&&Xn[a];if(!t){Fe(null,"Esa acción no existe.",1);return}var n=[],r=t(R,n)||["Listo."];if(x&&Le(),!r[2]&&x&&window.history&&history.replaceState&&!/^(salir|sonido|adm_|activa|adoptar|renombrar)/.test(a)&&S[a])try{var o=new URLSearchParams,i={i:1,r:1,p:1,u:1,ver:1,volver:1,q:1,en:1};if(R.forEach(function(m,y){i[y]&&o.set(y,m)}),o.set("aviso",[r[0]].concat(n).join(" ")),r[1]&&o.set("mal","1"),r[3])for(var s in r[3])o.set(s,r[3][s]);history.replaceState(null,"",location.pathname+"?"+o.toString()+location.hash),R=o,a=null,U.dataset.enSitio="1"}catch(m){Fe(null,[r[0]].concat(n).join(" "),r[1],r[3]);return}else{Fe(r[2]||null,[r[0]].concat(n).join(" "),r[1],r[3]);return}}if(a&&!x){Fe("entrar.html","Primero entra con tu cuenta.",1);return}var u=[];x&&(wr(),c.clasico.visitas++,u=Kn(),Le()),R.get("aviso")?se(R.get("aviso"),R.get("mal")==="1"):$te&&se("¡Estampa nueva! Encontraste la "+$te+" de 4 de "+$tt[$ti]+" para tu álbum.");var d=Se().aviso,l=p("#aviso-general");d&&l&&(l.textContent="📢 "+d,l.hidden=!1),qe(),Zn(),hn();var v=M[_];if(v)try{v()}catch(m){$laPaginaFallo(m)}$surtido.pinta(),Aa(),gn(),er(),ke(),Wa(),$n(),O("select.auto-envio").forEach(function(m){m.addEventListener("change",function(){m.form.submit()})});var f=p("#contador");if(f&&(f.textContent=("000000"+(x?c.clasico.visitas:0)).slice(-6)),R.get("dlg")==="ok"&&va(R.get("t"),R.get("id")),R.get("pz")&&Wn(R.get("pz")),u.length&&!R.get("dlg")&&Te({titulo:"¡Nuevo avatar!",icono:'<img src="img/especies/'+u[0][2]+'.svg" width="76" height="76" alt="">',nombre:u[0][1],texto:"Lograste una meta y ganaste un avatar. Puedes usarlo en tu perfil.",botones:[{txt:"Ver avatares",cls:"azul",href:"avatares.html"},{txt:"¡Genial!",cls:"verde-b"}]}),R.get("h")){var g=z.getElementById(R.get("h"));g&&g.scrollIntoView()}or()}var Mt=[["h","Hambre","#ff8a00","tiene hambre","mochila.html"],["e","Energía","#2e6bff","está cansada","criatura.html?accion=cuidar&tipo=descansar&i="],["f","Felicidad","#ff2e93","está triste","criatura.html?accion=cuidar&tipo=acariciar&i="],["l","Limpieza","#1fbf5f","necesita un baño","criatura.html?accion=cuidar&tipo=banar&i="]];function an(a,e){return'<div class="barra" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(a)+'"><i style="width:'+Math.round(de(a,0,100))+"%;--c:"+e+'"></i></div>'}function xt(){if(!x)return 0;var a=c.clasico,e=0,t=D();a.regalo!==t&&Se().regalo&&e++,e+=Object.keys($rn).filter(function(k){return $rg(k)<$rmax}).length,a.pastel!==t&&e++,e+=Object.keys(h.platos||{}).length-jt(),c.banco.interesClasico!==t&&c.banco.boveda>=1e4&&e++;var n=new Date;return n.getMonth()===11&&n.getDate()<=24&&!a.adviento[n.getDate()]&&e++,e}function qe(){var a=p("#jugador");if(a){a.classList.toggle("visita",!x);if(!x){a.innerHTML='<span class="avatar"><img src="img/especies/plumas.svg" alt=""></span><span class="quien"><b>¡Hola, visitante!</b><br><small>Entra para guardar tu partida</small></span><span class="esp"></span><a class="btn azul chico" href="entrar.html">Entrar</a><a class="btn verde-b chico" href="entrar.html#form-crear">Crear cuenta</a><span class="reloj" id="reloj" title="Hora Mitopía">--:--</span>';return}var e=Y(),t=c.clasico.avatar&&Ea.filter(function(s){return s[0]===c.clasico.avatar})[0],n='<a class="avatar" href="'+(e?"criatura.html?i="+c.active:"adoptar.html")+'" title="'+(e?b(e.name):"Adoptar")+'">'+(t?'<img src="img/especies/'+t[2]+'.svg" alt="">':e?ne("activa",46,e.name):'<img src="img/especies/pompon.svg" alt="">')+"</a>";if(n+='<span class="quien"><b>'+b(ie)+"</b>"+(He?' <span class="etiq rosa">JROV</span>':"")+"<br><small>Nivel "+c.level+' <span class="nivel"><i style="width:'+Math.round(c.xp/dt()*100)+'%"></i></span></small></span>',e){var r=Mt.slice().sort(function(s,u){return e.needs[s[0]]-e.needs[u[0]]})[0];e.needs[r[0]]<35&&(n+='<a class="necesidad" href="'+r[4]+(r[4].slice(-2)==="i="?c.active:"")+'">'+N("ayuda")+" "+b(e.name)+" "+r[3]+"</a>")}var o=xt();n+='<span class="esp"></span><a class="campana" href="diarias.html" title="Diarias pendientes" aria-label="Diarias pendientes: '+o+'">'+N("campana")+(o?"<b>"+o+"</b>":"")+"</a>",n+='<span class="reloj" id="reloj" title="Hora Mitopía">--:--</span><a class="pildora" href="banco.html" title="Tus Mitopuntos"><span class="moneda"></span>'+q(c.coins)+'</a><a class="pildora" href="mochila.html" title="Mochila" aria-label="Mochila">'+N("mochila")+'</a><a class="btn gris chico" href="ajustes.html?accion=salir">Salir</a>',a.innerHTML=n;var i=p("#sup-cuenta");i&&(i.textContent=ie)}}function Zn(){$menus(p("#tira"))}function $n(){O(".meg[data-post]").forEach(function(a){var e=a.dataset.post,t=2+Math.floor(X("mg"+e)()*8),n=x&&c.clasico.megusta[e];p("span",a).textContent=t+(n?1:0),n&&a.classList.add("si"),a.addEventListener("click",function(){if(!x){se("Entra con tu cuenta para dar «me gusta».",!0);return}marca251(location.pathname,"megusta"),location.href=location.pathname.split("/").pop()+"?accion=megusta&post="+encodeURIComponent(e)})})}function Aa(){O(".tarjeta.comprable").forEach(function(t){var n=t.dataset.t,r=t.dataset.id,o=t.dataset.tienda,i=p(".exist",t),s;if(o.indexOf("u:")===0?s=+t.dataset.n_||0:s=Na(o,r,n),i&&(i.textContent=s>0?s+" en existencia":"Agotado"),s<=0&&t.classList.add("agotado"),x&&n==="acc"&&c.owned.indexOf(r)>=0){t.insertAdjacentHTML("afterbegin",'<span class="sello">Tuyo</span>'),t.classList.remove("comprable"),t.removeAttribute("role");return}var u=function(){if(!x){Te({titulo:"Necesitas una cuenta",texto:"Entra o crea tu cuenta para comprar.",botones:[{txt:"Cancelar",cls:""},{txt:"Entrar",cls:"verde-b",href:"entrar.html?volver="+encodeURIComponent(location.pathname.split("/").pop()+$surtido.regreso().replace("&","?"))}]});return}if(t.classList.contains("agotado")){Te({titulo:"¡Lo sentimos!",icono:p(".marco-obj",t).innerHTML,nombre:t.dataset.n,texto:"Este objeto está agotado. La tienda se reabastece en "+Lt(mt())+"."});return}var d=+t.dataset.p,l=o.indexOf("u:")===0?"tienda.html?u="+encodeURIComponent(o.slice(2))+"&accion=comprar_jugador&k="+encodeURIComponent(n+":"+r):location.pathname.split("/").pop()+"?accion=comprar&t="+n+"&id="+encodeURIComponent(r)+"&tienda="+encodeURIComponent(o)+$surtido.regreso();Te({titulo:"Confirmar compra",icono:p(".marco-obj",t).innerHTML,nombre:t.dataset.n,precio:d,texto:c.coins<d?"Te faltan "+q(d-c.coins)+" Mitopuntos.":"¿Seguro que quieres comprar este objeto?",botones:[{txt:"Cancelar",cls:""},c.coins<d?{txt:"Ir al banco",cls:"azul",href:"banco.html"}:{txt:"Comprar",cls:"verde-b",href:l}]})};t.__go=u}),Aa.__del||(Aa.__del=1,z.addEventListener("click",function(t){var n=t.target.closest&&t.target.closest(".tarjeta.comprable");n&&n.__go&&n.__go()}),z.addEventListener("keydown",function(t){var n=t.target;(t.key==="Enter"||t.key===" ")&&n.classList&&n.classList.contains("comprable")&&n.__go&&(t.preventDefault(),n.__go())}));var a=O(".restock");if(a.length){var e=function(){a.forEach(function(t){t.textContent="próximo reabastecimiento en "+Lt(mt())})};e(),setInterval(e,3e4)}}function Lt(a){var e=Math.ceil(a/6e4),t=Math.floor(e/60);return(t?t+" h ":"")+e%60+" min"}function ea(a){var e=(h.ran||[]).filter(function(t){return t[0]===a})[0];return e?e[1]:a}function er(){O("a[data-confirma]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault(),Te({titulo:"¿Estás segura?",texto:a.dataset.confirma,botones:[{txt:"Cancelar",cls:""},{txt:"Sí",cls:"verde-b",href:a.href}]})})})}var M={};function wt(a,e){var t=p(a);return t&&(t.innerHTML=e),t}function tn(a){return c.pets.map(function(e,t){return'<option value="'+t+'"'+(t===a?" selected":"")+">"+b(e.name)+"</option>"}).join("")}function xe(){var a=R.has("i")?+R.get("i"):c.active;return c.pets[a]?a:c.active}function ka(a,e){return c.pets.length<2?"":'<form class="fila" action="'+a+'" method="get" style="justify-content:center;margin-bottom:10px"><label for="selc">Criatura:</label><select id="selc" name="i" class="auto-envio">'+tn(e)+"</select></form>"}function nn(){var a=new Date,e=a.getMonth()+1+"-"+a.getDate();for(var t in h.dias)if(h.dias[t]===e)return t;return null}function rn(a,e,t,n,r){return'<article class="noticia"><div class="noticia-cab"><img src="img/especies/'+e+'.svg" alt=""><div><h3>'+b(n)+"</h3><small>Publicado por <b>"+b(t)+'</b> hoy</small></div><button class="meg" data-post="'+a+'" aria-label="Me gusta"><i>♥</i><span>3</span></button></div><div class="noticia-cuerpo">'+r+"</div></article>"}M.portada=function(){var a=p("#noticias-hoy");if(a){var e="",t=nn(),n=new Date;if(t&&(e+=rn("dia-"+t,t,"Celeste","¡Feliz Día del "+h.esp[t][0]+"!",'<div class="verde"><b>¡Hoy es el Día del '+b(h.esp[t][0])+'!</b> Si adoptas uno hoy, recibes 10,000 Mitopuntos de regalo.</div><p><a class="btn verde-b" href="adoptar.html?especie='+t+'#adoptar-form">Adoptar un '+b(h.esp[t][0])+"</a></p>")),x){var r=xt();e+=rn("hola-"+D(),Y()?Y().species:"plumas","El Gran Árbol","¡Hola de nuevo, "+ie+"!","<p>Tienes <b>"+q(c.coins)+"</b> Mitopuntos, "+c.pets.length+" criatura"+(c.pets.length===1?"":"s")+" y "+c.owned.length+" accesorios. "+(r?"Te quedan <b>"+r+'</b> diarias pendientes: <a href="diarias.html">revísalas</a>.':"¡Ya hiciste todas tus diarias de hoy!")+"</p>"+(c.pets.length?"":ta())+(c.tienda&&c.tienda.caja>0?"<p>💰 Tu tienda tiene <b>"+q(c.tienda.caja)+'</b> Mitopuntos en la caja. <a href="tienda-caja.html">Recógelas</a>.</p>':""))}else e+='<div class="verde"><b>¡Bienvenida a Mitopía!</b> Un mundo virtual de criaturas míticas kawaii. <a class="btn verde-b chico" href="entrar.html">Crea tu cuenta gratis</a> <a class="btn azul chico" href="juegos.html">Prueba un juego</a></div>';n.getMonth()===11&&n.getDate()<=24&&(e+='<div class="azulito"><img src="img/especies/brinco.svg" width="56" height="56" alt=""><span>🎄 Hoy se abre la puertita <b>'+n.getDate()+'</b> del <a href="adviento.html">Calendario de adviento</a>.</span></div>'),a.innerHTML=e}},M.criaturas=function(){var a=p("#criaturas-dyn");if(a){if(!c.pets.length){a.innerHTML=ta();return}a.innerHTML='<div class="tarjetas">'+c.pets.map(function(e,t){var n=h.esp[e.species]||["?"];return'<div class="tarjeta"><a href="criatura.html?i='+t+'">'+ne(t,120,"Retrato de "+e.name)+"</a><b>"+b(e.name)+"</b><small>"+b(n[0])+"</small>"+(t===c.active?'<span class="etiq">Te acompaña</span>':'<a class="btn chico azul" href="criaturas.html?accion=activa&i='+t+'">Que me acompañe</a>')+"</div>"}).join("")+"</div>"+(c.pets.length<da?'<p class="centro"><a class="btn verde-b" href="adoptar.html">Adoptar otra criatura</a> <span class="nota">(máximo '+da+")</span></p>":"")}},M.criatura=function(){var a=p("#criatura-dyn");if(a){if(!c.pets.length){a.innerHTML=ta();return}var e=xe(),t=c.pets[e],n=h.esp[t.species]||["?","",""],r=(h.per.filter(function(s){return s[0]===t.persona})[0]||["",""])[1],o=Math.max(0,Math.floor((Date.now()-(t.born||Date.now()))/864e5)),i=ka("criatura.html",e)+'<div class="dos"><div class="centro">'+ne(e,240,"Retrato de "+t.name)+'<h2 style="font:700 1.5rem var(--red);margin:4px 0">'+b(t.name)+'</h2></div><div class="caja"><h2>Datos</h2><div class="in"><p><b>Especie:</b> <a href="especies.html#'+b(t.species)+'">'+b(n[0])+"</a> ("+b(n[1])+")<br><b>Personalidad:</b> "+b(r)+"<br><b>Días contigo:</b> "+o+"<br><b>Pintura:</b> "+(t.paint&&h.pin[t.paint]?b(h.pin[t.paint][0]):"colores originales")+"</p>";Mt.forEach(function(s){i+="<b>"+s[1]+"</b> <small>("+Math.round(t.needs[s[0]])+"/100)</small>"+an(t.needs[s[0]],s[2])}),i+='</div></div></div><div class="caja"><h2>Cuidados</h2><div class="in fila" style="justify-content:center"><a class="btn rosa" href="criatura.html?accion=cuidar&tipo=acariciar&i='+e+'">Acariciar</a><a class="btn azul" href="criatura.html?accion=cuidar&tipo=banar&i='+e+'">Bañar</a><a class="btn" href="criatura.html?accion=cuidar&tipo=descansar&i='+e+'">Siesta</a><a class="btn verde-b" href="criatura.html?accion=cuidar&tipo=jugar&i='+e+'">Jugar a la pelota</a><a class="btn" href="mochila.html?i='+e+'">Darle de comer</a></div></div>',i+='<div class="caja"><h2>Más opciones</h2><div class="in"><form action="criatura.html" method="get" class="fila"><input type="hidden" name="accion" value="renombrar"><input type="hidden" name="i" value="'+e+'"><label for="nn">Nuevo nombre:</label><input id="nn" type="text" name="nombre" maxlength="20" value="'+b(t.name)+'" required><button class="chico azul">Cambiar nombre</button></form><p class="fila">'+(e!==c.active?'<a class="btn chico" href="criatura.html?accion=activa&i='+e+'">Que me acompañe</a>':'<span class="etiq">Te acompaña</span>')+'<a class="btn chico azul" href="fuente.html?i='+e+'">Piscina Arcoíris</a></p></div></div>',a.innerHTML=i}},M.adoptar=function(){var a=p("#adoptar-dyn");if(a){var e=nn();if(e){var t=p('[data-esp="'+e+'"]');t&&t.insertAdjacentHTML("afterbegin",'<span class="sello">¡Su día!</span>')}if(x&&c.pets.length>=da){a.innerHTML='<div class="aviso">Ya cuidas '+da+" criaturas: es el máximo que cabe en tu casa.</div>";return}var n=vivo250(R.get("especie"));if(n&&Object.prototype.hasOwnProperty.call(h.esp,n)){var r=p("#adoptar-form");if(r){r.hidden=!1,p("#ad-especie").value=n;var o=h.esp[n];p("#ad-nombre").value=o[0],p("#ad-titulo").textContent="Adoptar: "+o[0],p("#ad-img").src="img/especies/"+n+".svg",p("#ad-img").alt=o[0],setTimeout(function(){r.scrollIntoView()},50)}}}};function ar(a,e,t){var n=h.com[e];if(!n)return"";var r=[["h","Hambre"],["e","Energía"],["f","Felicidad"],["l","Limpieza"]].map(function(o,i){return n[i+1]?"+"+n[i+1]+" "+o[1]:""}).filter(Boolean).join(", ");return'<tr><td class="c">'+K("com",e,44)+"</td><td><b>"+b(n[0])+"</b><br><small>"+r+'</small></td><td class="n">× '+t+'</td><td class="c">'+(a!=null?'<a class="btn chico verde-b" href="mochila.html?accion=comer&i='+a+"&comida="+encodeURIComponent(e)+'">Dar</a>':"")+"</td></tr>"}M.mochila=function(){var a=p("#mochila-dyn");if(a){var e=c.pets.length?xe():null,t="";var n=Object.keys(c.inv).filter(function(o){return h.com[o]&&c.inv[o]>0}).sort(function(o,i){return h.com[o][0].localeCompare(h.com[i][0],"es")}),cm=function(o){var i=h.com[o];return[["h","hambre"],["e","energía"],["f","felicidad"],["l","limpieza"]].map(function(s,u){return i[u+1]?"+"+i[u+1]+" "+s[1]:""}).filter(Boolean).join(", ")},fl=e!=null?Math.max(0,100-Math.round(c.pets[e].needs.h)):0,sg=n.length?n.slice().sort(function(o,i){return Math.abs(h.com[o][1]-fl)-Math.abs(h.com[i][1]-fl)})[0]:null,pz=n.filter(function(o){return o.indexOf("pz_")===0}),ot=n.filter(function(o){return o.indexOf("pz_")!==0}),op=function(o){return'<option value="'+b(o)+'"'+(o===sg?" selected":"")+">"+b(h.com[o][0])+" (×"+c.inv[o]+")"+(o===sg&&e!=null?" ★":"")+" · "+b(cm(o))+"</option>"};t+='<div class="caja"><h2>Tu comida</h2><div class="in">'+(e!=null?ka("mochila.html",e)+'<p class="centro">'+b(c.pets[e].name)+" tiene "+Math.round(c.pets[e].needs.h)+" de hambre (100 = llenita).</p>":"");if(n.length){var ct=n.reduce(function(o,i){return o+(c.inv[i]|0)},0);t+='<form class="comedor" action="mochila.html" method="get"><input type="hidden" name="accion" value="comer"><input type="hidden" name="i" value="'+(e!=null?e:"")+'"><div class="comedor-vista" aria-hidden="true"><span class="comedor-ico">'+K("com",sg,72)+'</span><div><b class="comedor-nom">'+b(h.com[sg][0])+'</b><small class="comedor-ef">'+b(cm(sg))+'</small><span class="etiq comedor-n">Tienes '+c.inv[sg]+'</span></div></div><label for="sel-comida" class="comedor-et">Elige qué comida le das <small>('+n.length+(n.length===1?" tipo, ":" tipos, ")+ct+' en total)</small></label><select id="sel-comida" name="comida" required>'+(ot.length&&pz.length?'<optgroup label="Comida">'+ot.map(op).join("")+'</optgroup><optgroup label="Pedazos de platillos gigantes">'+pz.map(op).join("")+"</optgroup>":n.map(op).join(""))+"</select>"+(e!=null?'<p class="nota comedor-sug">★ = la que mejor llena la pancita de '+b(c.pets[e].name)+" sin desperdiciar.</p>":"")+'<button class="verde-b"'+(e!=null?"":" disabled")+">"+N("comida")+(e!=null?" Darle de comer a "+b(c.pets[e].name):" Adopta una criatura para darle de comer")+'</button></form><details class="comedor-todo"><summary>Ver toda mi comida en tabla</summary><table class="tabla"><tr><th></th><th>Comida</th><th>Tienes</th><th></th></tr>'+n.map(function(o){return ar(e,o,c.inv[o])}).join("")+"</table></details>"}else t+='<p class="centro">No tienes comida. Visita el <a href="mercado.html">Mercado</a> o el <a href="pastel.html">Pastel gigante</a>.</p>';t+="</div></div>";var r=Object.keys(c.brushes).filter(function(o){return h.pin[o]&&c.brushes[o]>0});t+='<div class="caja"><h2>Pinceles mágicos</h2><div class="in">'+(r.length?'<div class="tarjetas">'+r.map(function(o){return'<a class="tarjeta" href="fuente.html"><div class="marco-obj">'+K("pin",o,64)+"</div><b>"+b(h.pin[o][0])+"</b><small>× "+c.brushes[o]+"</small></a>"}).join("")+"</div>":'<p>No tienes pinceles. Mira la <a href="pinceles.html">tienda de Pincelito</a>.</p>')+"</div></div>",t+='<div class="caja"><h2>Accesorios ('+c.owned.length+')</h2><div class="in"><p class="nota">Son piezas de colección: van en la maleta de las expediciones, pelean en el Duelo de tesoros y despiertan en su rincón de Mitopía. También puedes venderlas en tu tienda o cambiarlas en un trueque. <a href="tesoros.html">Ver tus tesoros</a></p><div class="tarjetas">'+c.owned.map(function(o){var i=(h.acc||{})[o];return i?'<div class="tarjeta"><div class="marco-obj">'+K("acc",o,64)+"</div><b>"+b(i[0])+"</b><small>"+b(ea(i[1]))+"</small></div>":""}).join("")+'</div><p class="fila"><a class="btn" href="tienda-almacen.html">Almacén rápido</a><a class="btn azul" href="caja-fuerte.html">Caja fuerte</a><a class="btn rosa" href="donaciones.html">Donar</a></p></div></div>',a.innerHTML=t;var sc=p("#sel-comida");sc&&sc.addEventListener("change",function(){var o=sc.value,i=h.com[o];if(!i)return;p(".comedor-ico").innerHTML=K("com",o,72);p(".comedor-nom").textContent=i[0];p(".comedor-ef").textContent=cm(o);p(".comedor-n").textContent="Tienes "+c.inv[o]})}},M.fuente=function(){var a=p("#fuente-dyn");if(a){if(!c.pets.length){a.innerHTML=ta();return}var e=xe(),t=c.pets[e],n=Object.keys(c.brushes).filter(function(o){return h.pin[o]&&c.brushes[o]>0}),r=ka("fuente.html",e)+'<div class="centro">'+ne(e,220,"Retrato de "+t.name)+"<p><b>"+b(t.name)+"</b> · "+(t.paint&&h.pin[t.paint]?"pintada con "+b(h.pin[t.paint][0]):"colores originales")+"</p></div>";r+=n.length?'<p class="centro">Elige un pincel: al sumergirte en la fuente se usa uno y cambian los colores.</p><div class="tarjetas">'+n.map(function(o){return'<div class="tarjeta"><div class="marco-obj">'+K("pin",o,64)+"</div><b>"+b(h.pin[o][0])+"</b><small>× "+c.brushes[o]+'</small><a class="btn chico azul" data-confirma="¿Pintar a '+b(t.name)+" con el "+b(h.pin[o][0])+'? Se usará un pincel." href="fuente.html?accion=pintar&i='+e+"&pincel="+encodeURIComponent(o)+'">Pintar</a></div>'}).join("")+"</div>":'<div class="azulito"><img src="img/especies/brinco.svg" width="56" height="56" alt=""><span>No tienes pinceles. Cómpralos con el <a href="pinceles.html">Pincelito</a>.</span></div>',t.paint&&(r+='<p class="centro"><a class="btn gris" data-confirma="¿Usar el jabón arcoíris por 15,000 Mitopuntos?" href="fuente.html?accion=lavar&i='+e+'">Jabón arcoíris · 15,000 MP</a></p>'),a.innerHTML=r}},M.banco=function(){var a=p("#banco-dyn");if(a){var e=c.banco,t=e.libro.filter(function(r){return r.clasico}).slice(0,12),n={deposito:"Depósito",retiro:"Retiro",interes:"Intereses"};a.innerHTML='<table class="tabla"><tr><th>En tu bolsillo</th><th>En la bóveda</th><th>Intereses de hoy</th></tr><tr><td class="n">'+q(c.coins)+' MP</td><td class="n">'+q(e.boveda)+' MP</td><td class="n" id="interes-del-banco">'+$interesDeHoy()+'</td></tr></table><div class="dos"><fieldset><legend>Guardar</legend><form action="banco.html" method="get" class="fila"><input type="hidden" name="accion" value="depositar"><input type="number" name="n" min="1" max="'+c.coins+'" required style="width:130px" aria-label="Mitopuntos para guardar"><button class="verde-b">Depositar</button></form></fieldset><fieldset><legend>Sacar</legend><form action="banco.html" method="get" class="fila"><input type="hidden" name="accion" value="retirar"><input type="number" name="n" min="1" max="'+e.boveda+'" required style="width:130px" aria-label="Mitopuntos para sacar"><button class="azul">Retirar</button></form></fieldset></div><p class="centro"><a class="btn grande" href="banco.html?accion=intereses">Cobrar intereses de hoy</a></p>'+(t.length?'<table class="tabla"><tr><th>Fecha</th><th>Movimiento</th><th>Mitopuntos</th><th>Saldo</th></tr>'+t.map(function(r){return"<tr><td>"+new Date(r.t).toLocaleString("es-MX",{dateStyle:"short",timeStyle:"short"})+"</td><td>"+(n[r.tipo]||r.tipo)+'</td><td class="n">'+(r.tipo==="retiro"?"−":"+")+q(r.n)+'</td><td class="n">'+q(r.saldo)+"</td></tr>"}).join("")+"</table>":"")}},M.regalo=function(){var a=p("#regalo-dyn");if(a){if(!Se().regalo){a.innerHTML='<p class="centro">El regalo diario está en pausa.</p>';return}var g=function(n,al,h,cl){return'<div class="premio22"><img class="'+cl+'" src="img/premios/'+n+'.webp" srcset="img/premios/'+n+'.webp 400w, img/premios/'+n+'-2x.webp 800w" sizes="(max-width:520px) 70vw, 280px" width="400" height="'+h+'" alt="'+al+'" decoding="async"></div>'};a.innerHTML=x&&c.clasico.regalo===D()?g("regalo-abierto","Regalo abierto, lleno de confeti y monedas",341,R.has("abierto")?"abre22":"")+'<p class="centro">Ya abriste tu regalo de hoy. ¡Vuelve mañana por otra sorpresa!</p>':g("regalo-cerrado","Regalo cerrado con moño dorado",413,"flota22")+'<p class="centro">'+(x?'<a class="btn grande verde-b" href="regalo.html?accion=regalo">¡Abrir mi regalo!</a>':'<a href="entrar.html">Entra</a> para abrir tu regalo.')+"</p>"}},M.region=function(){var a=p("#region-dyn");if(a){var e=O("#frases li").map(function(o){return o.textContent}),t=R.has("hablar")?+R.get("hablar")%Math.max(1,e.length):-1;if(t>=0&&e[t]){a.innerHTML='<div class="azulito"><b>'+b(a.dataset.habitante)+":</b> «"+b(e[t])+'»</div><p><a class="btn chico azul" href="region-'+A+".html?hablar="+(t+1)+'#habitante">Seguir platicando</a></p>';var n=z.getElementById("habitante");n&&n.scrollIntoView()}var r=c.clasico.explora[D()]||{};O("[data-zona]").forEach(function(o){r[A+":"+o.dataset.zona]&&(o.classList.add("gris"),o.title="Ya lo revisaste hoy")})}},M.juegos=function(){x||$visita().salon();$talentos().salon();$medidor().salon()},M.aventura=function(){$aventura().pagina(A)},M.juego=function(){var a=p("#applet"),e=A;if(a){$escalada().pagina(e);if(!x){$visita().juego(a,e);return}$talentos().juego(e);var t=$medidor(),r=function(){e==="tablero"?wt("#premios-hoy",Tt()):t.juego();wt("#record",$talentos().recordDe(e))};r();var o=p("#jugar");o&&o.addEventListener("click",function abre(){var i=Y();if(!i){se("Necesitas una criatura para jugar. Adopta una en el Refugio.",!0);return}var s=$marcoDelJuego.abre(a,Jg(e),"Minijuego",abre),u=performance.now();addEventListener("message",function(d){if(d.source===s.contentWindow){var l=d.data||{};if(e==="tablero"&&Tb(l,s))return;if(l.tipo==="listo"){$marcoDelJuego.ensena(s),s.dataset.carga=Math.round(performance.now()-u),Jm(s.contentWindow,i,Object.assign({tipo:"jugar",juego:e,pet:JSON.parse(JSON.stringify(i)),sonido:c.sound!==!1,musica:c.music!==!1},$talentos().alJugar(i),t.alJugar())),s.focus()}if(l.tipo==="fin"&&l.juego===e){kt();var g=Math.max(0,Math.floor(+l.puntos||0)),m=l.mitopuntos!=null?de(Math.floor(+l.mitopuntos||0),0,6e4):de(Math.floor(+l.monedas||0)*100,0,6e4),y=[];c.stats.games=(c.stats.games|0)+1;var j=$talentos().marcasDeLaPartida(l.talento),L=!j[e]||g>j[e].p;L&&(j[e]={p:g,t:Date.now()}),t.cobra(e,g,m,y),L&&g>0&&y.push(l.talento?"¡Nuevo récord personal con talento!":"¡Nuevo récord personal!"),Le(),se(y.join(" ")),r(),t.avisa(s.contentWindow),qe(),Wa(),ke()}}})})}},M.diarias=function(){var a=p("#diarias-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"ver tus diarias");return}var e=c.clasico,t=D(),n=new Date,i=Object.keys(e.explora[t]||{}).length,u=[["regalo.html","Regalo diario","regalo",e.regalo===t],["rueda.html","Rueda del Gran Árbol (3 vueltas)","estrella",$rg("arbol")>=$rmax],["rueda.html?en=dulce","Rueda de la Torre Dona (3 vueltas)","estrella",$rg("dulce")>=$rmax],["rueda.html?en=aurora","Rueda del Carrito de la suerte (3 vueltas)","estrella",$rg("aurora")>=$rmax],["pastel.html","Pastel gigante","corazon",e.pastel===t],["comedor.html","Comedor de los Gigantes","corazon",jt()>=4,jt()+"/4 platillos gigantes"],["banco.html","Intereses del banco","banco",c.banco.interesClasico===t,c.banco.boveda<1e4?"necesitas 10,000 MP en la bóveda":""],["adviento.html","Calendario de adviento","regalo",!!e.adviento[n.getDate()],n.getMonth()!==11||n.getDate()>24?"solo del 1 al 24 de diciembre":""],["donaciones.html","Árbol de donaciones","corazon",((e.donTomadas[t]||{}).n|0)>=5,((e.donTomadas[t]||{}).n|0)+"/5 tomados"],$medidor().diaria(),["mapa.html","Visitar las tierras","mapa",!1,i+" lugares revisados hoy"],["bazar.html","Bazar de Kiko","carpa",!Ia(),Ia()?"¡abierto hoy!":"cerrado hoy"],["criatura.html","Cuidar a tus criaturas","huella",((e.cuidados[t]||{}).n|0)>=15,((e.cuidados[t]||{}).n|0)+"/15 cuidados con experiencia"]];c.tienda&&u.push(["tienda-caja.html","Caja de tu tienda","bolsa",!(c.tienda.caja>0),c.tienda.caja>0?q(c.tienda.caja)+" MP por recoger":"vacía"]),a.innerHTML='<table class="tabla"><tr><th></th><th>Diaria</th><th>Estado</th></tr>'+u.map(function(d){return'<tr><td class="c"><i class="ic ic-'+d[2]+'" aria-hidden="true"></i></td><td><a href="'+d[0]+'">'+b(d[1])+"</a>"+(d[4]?'<br><small class="nota">'+b(d[4])+"</small>":"")+'</td><td class="c">'+(d[3]?'<span class="etiq">✔ Hecho</span>':'<span class="etiq rosa">Pendiente</span>')+"</td></tr>"}).join("")+"</table>"}},M.rueda=function(){var a=p("#rueda"),e=p("#rueda-dyn");if(a){var EN=R.get("en"),RK="mitopia_rueda_en",RT={dulce:["dulce","Rueda de la Torre Dona","Villa Dulce · tres vueltas gratis al día"],aurora:["neon","Rueda del Carrito de la suerte","Aldea Aurora · tres vueltas gratis al día"]};try{EN&&RT[EN]?sessionStorage.setItem(RK,EN):R.has("gira")||R.has("accion")?EN=sessionStorage.getItem(RK):sessionStorage.removeItem(RK)}catch(_e){}var RQ=RT[EN]||["fantasia"];if(RQ[1]){var h1=p(".titulo-pag h1"),sb=p(".titulo-pag h1+p");h1&&(h1.textContent=RQ[1]),sb&&(sb.textContent=RQ[2])}var SL=[0,1,2,3,4,5,0,1,2,6,4,7],mo='<i class="moneda" aria-hidden="true"></i>',IC=[mo,mo,'<i class="ic ic-comida"></i>',mo,'<i class="ic ic-nube"></i>','<i class="ic ic-pincel"></i>',mo,'<i class="ic ic-trofeo"></i>'],W=window.Rueda22&&Rueda22.crea(a,RQ[0],SL.map(function(o){return"<b></b>"+IC[o]})),$rotula=function(){$rotulaLaRueda(a,SL)};$rotula();addEventListener("mitopia-mundo",$rotula);if(!x){MITOPIA_ESTADO.faltaCuenta(e,"girar la rueda");return}var n=R.get("gira");if(W&&n!=null&&c.clasico.ruedaRes===+n){var r=p("#aviso"),op=SL.map(function(o,i){return o===+n?i:-1}).filter(function(i){return i>=0});r&&(r.hidden=!0),setTimeout(function(){W.gira(op[Math.floor(Math.random()*op.length)],4200).then(function(){r&&(r.hidden=!1)})},150)}var RK=$rk(EN),QL=$rmax-$rg(RK),OT=Object.keys($rn).filter(function(k){return k!==RK&&$rg(k)<$rmax});e.innerHTML=(QL>0?'<p><a class="btn grande verde-b" href="rueda.html?accion=rueda'+(RK==="arbol"?"":"&en="+RK)+'">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>'+QL+" de "+$rmax+"</b> vueltas hoy en esta rueda.</p>":"<p>Ya diste tus "+$rmax+" vueltas de hoy en esta rueda. ¡Vuelve mañana!</p>")+(OT.length?'<p class="mini">Cada rueda tiene sus propias vueltas. También puedes girar: '+OT.map(function(k){return'<a href="'+$rn[k][1]+'">'+$rn[k][0]+"</a> ("+($rmax-$rg(k))+")"}).join(" · ")+"</p>":"")}},M.pastel=function(){var a=p("#pastel-dyn");if(a){var e=Object.keys(h.com).filter(function(t){return/pastel|tarta/i.test(h.com[t][0])})[0]||"pastel";a.innerHTML="<p>"+K("com",e,160)+"</p>"+(x?c.clasico.pastel===D()?"<p><b>¡No seas glotón!</b> Ya tomaste tu rebanada de hoy.</p>":'<p><a class="btn grande verde-b" href="pastel.html?accion=pastel">Tomar una rebanada</a></p>':'<p><a href="entrar.html">Entra</a> para tomar tu rebanada.</p>')}},M.comedor=function(){if(x){var a=c.clasico.platosDia[D()]||{};O("[data-plato]").forEach(function(e){e.insertAdjacentHTML("beforeend",a[e.dataset.plato]?'<span class="etiq">✔ Hecho hoy</span>':'<span class="etiq rosa">¡Toma tu pedazo!</span>')})}},M.platillo=function(){var a=p("#platillo-dyn"),e=h.platos[A];if(!(!a||!e)){var t=x?c.clasico:{platos:{},platosDia:{}},n=(t.platosDia[D()]||{})[A],r=0,o=e[1].map(function(i){var s=t.platos[i[0]]|0;return s&&r++,'<div class="tarjeta"><div class="marco-obj'+(s?"":" silueta")+'">'+K("com",i[0],76)+"</div><b>"+(s?b(h.com[i[0]][0]):"???")+'</b><span class="rz rz'+i[1]+'">'+$e[i[1]]+"</span><small>"+(s?"Encontrado × "+s:"Sin encontrar")+"</small></div>"}).join("");a.innerHTML='<p class="centro">'+(x?n?"<b>Ya tomaste tu pedazo de hoy.</b> Vuelve mañana por otro.":'<a class="btn grande verde-b" href="'+A+".html?accion=platillo&p="+A+'">Tomar un pedazo al azar</a>':'<a href="entrar.html">Entra</a> para tomar tu pedazo.')+'</p><div class="caja"><h2>Colección de pedazos ('+r+" de "+e[1].length+')</h2><div class="in"><div class="tarjetas">'+o+'</div><p class="centro nota">Los pedazos más raros alimentan más y valen más en tu tienda. <a href="comedor.html">Ver las probabilidades</a>.</p></div></div>'}},M.donaciones=function(){var a=p("#donaciones-dyn");if(a){var e=T.get("mitopia_arbol",[])||[];if(T.raw("mitopia_arbol_dia")!==D()){for(var t=vt(),n=Object.keys(h.com).filter(function(u){return h.com[u][5]<=4e3}),r=0;r<4;r++)e.unshift({k:"com:"+Ee(n),de:Ee(t),t:Date.now()+r});e=e.slice(0,200),T.set("mitopia_arbol",e);try{localStorage.setItem("mitopia_arbol_dia",D())}catch(u){}}var o=(c.clasico.donTomadas[D()]||{}).n|0,i='<p class="centro">Puedes tomar hasta <b>5</b> objetos al día (llevas '+o+"). Lo que dones aparece aquí para quien lo necesite.</p>";i+=e.length?'<div class="tarjetas">'+e.slice(0,48).map(function(u){var d=ue(u.k);return d.r?'<div class="tarjeta"><div class="marco-obj">'+Ae(u.k,76)+"</div><b>"+b(d.r[0])+"</b><small>de "+b(u.de)+'</small><a class="btn chico verde-b" href="donaciones.html?accion=tomar&t='+u.t+'">Tomar</a></div>':""}).join("")+"</div>":'<p class="centro">El árbol está vacío. ¡Sé la primera persona en donar!</p>';var s=pt(c).slice(0,40);i+='<div class="caja"><h2>Donar algo de tu mochila</h2><div class="in">'+(s.length?'<div class="tarjetas">'+s.map(function(u){return'<div class="tarjeta"><div class="marco-obj">'+Ae(u[0],64)+"</div><b>"+b(ce(u[0]))+"</b><small>× "+u[1]+'</small><a class="btn chico rosa" data-confirma="¿Donar '+b(ce(u[0]))+'?" href="donaciones.html?accion=donar&k='+encodeURIComponent(u[0])+'">Donar</a></div>'}).join("")+"</div>":"<p>Tu mochila está vacía.</p>")+"</div></div>",a.innerHTML=i}},M.adviento=function(){var a=p("#adviento-dyn");if(a){var e=new Date,t=e.getMonth()===11,n=e.getDate(),r=x?c.clasico.adviento:{};a.innerHTML=(t&&n<=24?"":'<div class="aviso">El calendario abre del 1 al 24 de diciembre. ¡Te esperamos!</div>')+'<div class="adviento">'+Array.apply(null,{length:24}).map(function(o,i){var s=i+1;return r[s]?'<span class="ya" title="Abierta">✔</span>':t&&s===n&&x?'<a class="hoy" href="adviento.html?accion=adviento" aria-label="Abrir puerta '+s+'">'+s+"</a>":'<span class="'+(t&&s<n?"":"pronto")+'">'+s+"</span>"}).join("")+"</div>"}},M.avatares=function(){var a=p("#avatares-dyn");if(a){var e=x?c.clasico.logros:{},t=x?c.clasico.avatar:"";a.innerHTML='<div class="tarjetas">'+Ea.map(function(n){var r=!!e[n[0]];return'<div class="tarjeta'+(r?"":" agotado")+'"><div class="marco-obj"><img src="img/especies/'+n[2]+'.svg" alt=""></div><b>'+b(n[1])+"</b><small>"+(r?"Ganado el "+new Date(e[n[0]]).toLocaleDateString("es-MX"):"Bloqueado")+"</small>"+(r?t===n[0]?'<span class="etiq">En uso</span>':'<a class="btn chico azul" href="avatares.html?accion=avatar&id='+n[0]+'">Usar</a>':"")+"</div>"}).join("")+"</div>"+(x&&t?'<p class="centro"><a class="btn gris chico" href="avatares.html?accion=avatar&id=">Usar el retrato de mi criatura</a></p>':"")}},M.records=function(){var a=p("#records-dyn");if(a){var e=te(),t=[];for(var n in h.juegos){var r=null;for(var o in e){var i=T.get(me(o),null),s=i&&i.clasico&&$talentos().marcasDelSalon(i.clasico)[n];s&&(!r||s.p>r.p)&&(r={p:s.p,t:s.t,n:e[o].nick})}t.push([n,r])}t.sort(function(u,d){return(d[1]?d[1].p:-1)-(u[1]?u[1].p:-1)}),a.innerHTML='<table class="tabla"><tr><th>Juego</th><th>Campeón</th><th>Puntos</th><th>Fecha</th></tr>'+t.map(function(u,d){return"<tr><td>"+(d<3&&u[1]?["🥇","🥈","🥉"][d]+" ":"")+'<a href="juego-'+u[0]+'.html"><img class="mini-portada" src="img/juegos/'+u[0]+'.webp" srcset="img/juegos/'+u[0]+'-2x.webp 2x" width="64" height="36" alt="" loading="lazy">'+b(h.juegos[u[0]][0])+"</a></td><td>"+(u[1]?"<b>"+b(u[1].n)+"</b>":'<span class="nota">¡nadie todavía!</span>')+'</td><td class="n">'+(u[1]?q(u[1].p):"—")+"</td><td>"+(u[1]?new Date(u[1].t).toLocaleDateString("es-MX"):"")+"</td></tr>"}).join("")+"</table>"}},M.calculadora=function(){var a=p("#calc-n"),e=p("#calc-t");if(a){var t=function(){p("#interes-hoy").textContent=$diceElInteres();var n=Math.max(0,Math.floor(+a.value||0)),r="<tr><th>Días</th><th>Interés del día</th><th>Bóveda al final</th></tr>";[1,7,30,90,365].forEach(function(o){for(var i=n,s=0,u=0;u<o;u++)s=i>=1e4?$interesDe(i):0,i+=s;r+="<tr><td>"+o+'</td><td class="n">'+q(s)+'</td><td class="n">'+q(i)+"</td></tr>"}),e.innerHTML=r};a.addEventListener("input",t),addEventListener("mitopia-mundo",t),t()}},M.reabastecimiento=function(){var a=p("#reloj-restock");if(a){var e=function(){a.innerHTML="⏰ Próximo reabastecimiento en <b>"+Lt(mt())+"</b>."};e(),setInterval(e,3e4)}},M.tiendas=function(){var a=p("#tiendas-dyn");if(a){var e=te(),t=[];for(var n in e){var r=T.get(me(n),null);r&&r.tienda&&t.push([n,e[n].nick,r.tienda,r])}var o=$surtido.retratos("isla")+'<p class="centro"><a class="btn azul" href="biblia.html?ver=tiendas">Todas las tiendas, tierra por tierra</a></p>';o+='<div class="caja"><h2>Tiendas de jugadores ('+t.length+')</h2><div class="in">'+(t.length?'<table class="tabla"><tr><th>Tienda</th><th>Dueño</th><th>Diseño</th><th>Objetos</th></tr>'+t.map(function(i){var s=0;for(var u in i[2].stock)s+=i[2].stock[u].n;return'<tr><td><a href="tienda.html?u='+encodeURIComponent(i[0])+'">'+b(i[2].nombre)+"</a></td><td>"+b(i[1])+(i[0]===x?' <span class="etiq">tú</span>':"")+"</td><td>"+b((h.temas["d-"+i[2].diseno]||{}).n||"Clásica")+'</td><td class="n">'+s+"</td></tr>"}).join("")+"</table>":"<p>Nadie ha abierto una tienda todavía.</p>")+(x&&!c.tienda?'<p><a class="btn verde-b" href="tienda-editar.html">Abrir mi tienda</a></p>':"")+"</div></div>",a.innerHTML=o}},M.tienda=function(){var a=p("#tienda-dyn");if(a){var e=R.get("u")||x,t=e===x?c:Ze(T.get(me(e),null)||ut()),n=t.tienda,r=e===x?ie:(te()[e]||{}).nick||"JROV";if(!n){a.innerHTML=e===x?ha():'<p class="centro">Esa tienda no existe.</p>';return}var o=bn(n.diseno||"clasica"),i=t.pets[n.tendero]||t.pets[0],s=p(".titulo-pag h1");s&&(s.textContent=n.nombre);var u=p(".titulo-pag p");u&&(u.innerHTML="atendida por <b>"+b(r)+"</b>"),z.title=n.nombre+" · Mitopía";var d=(o.t?'<p class="titulo-deco">'+b(o.t)+"</p>":"")+'<div class="tendero">'+(i?ne(i,170,"Tendero: "+i.name):'<img src="img/especies/jabato.svg" width="170" height="170" alt="">')+"<p><b>"+b(i?i.name:r)+"</b> dice: «"+b(n.saludo)+"»</p></div>";(o.l||n.lista||n.desc)&&(d+='<table class="tabla"><tr><th style="width:35%">Lista de deseos</th><th>Bienvenida a mi galería</th></tr><tr><td>'+b(n.lista||"—")+"</td><td>"+b(n.desc||"—")+(t.galeria.length?"<p>"+t.galeria.slice(0,12).map(function(v){return K("acc",v,40)}).join(" ")+"</p>":"")+"</td></tr></table>");var l=Object.keys(n.stock).filter(function(v){return n.stock[v].n>0&&ue(v).r});d+='<div class="resumen"><span>Mostrando <b>'+(l.length?1:0)+"–"+l.length+"</b> de "+l.length+' objetos</span><div class="pags">Página: <i>‹ Ant</i> <b>1</b> <i>Sig ›</i></div></div>',d+=l.length?'<div class="tarjetas">'+l.map(function(v){var f=ue(v),g=n.stock[v];return e===x?'<div class="tarjeta"><div class="marco-obj">'+Ae(v,76)+"</div><b>"+b(f.r[0])+"</b><small>"+g.n+' en existencia</small><span class="precio">'+q(g.p)+" MP</span></div>":St(f.t,f.id,"u:"+e,g.p,g.n)}).join("")+"</div>":'<p class="centro">Esta tienda está vacía por ahora.</p>',e===x&&(d+='<p class="centro fila" style="justify-content:center"><a class="btn" href="tienda-editar.html">Editar tienda</a><a class="btn azul" href="tienda-existencias.html">Existencias</a><a class="btn verde-b" href="tienda-almacen.html">Agregar objetos</a></p>'),a.innerHTML=d}},M["tienda-editar"]=function(){var a=p("#tienda-editar-dyn");if(a){var e=c.tienda||{},t=e.diseno||"clasica",n=Object.keys(h.temas).map(function(r){var o=r.slice(2),i=h.temas[r];return'<label class="tarjeta" style="cursor:pointer"><div class="marco-obj" style="width:100%;height:auto;aspect-ratio:16/9"><img src="'+$dz(o)+'" alt="" loading="lazy" style="width:100%;height:100%;max-width:100%;max-height:none;object-fit:cover"></div><input type="radio" name="diseno" value="'+o+'"'+(o===t?" checked":"")+"> <b>"+b(i.n)+"</b><small>"+i.cr.slice(0,3).map(function(s){return'<img src="img/especies/'+s+'.svg" width="28" height="28" alt="">'}).join("")+"</small></label>"}).join("");a.innerHTML='<form action="tienda-editar.html" method="get"><input type="hidden" name="accion" value="tienda_guardar"><div class="dos"><fieldset><legend>Tu tienda</legend><p><label for="tn">Nombre:</label><br><input id="tn" type="text" name="nombre" maxlength="40" value="'+b(e.nombre||"Tienda de "+ie)+'" style="width:100%"></p><p><label for="ts">Saludo del tendero:</label><br><input id="ts" type="text" name="saludo" maxlength="160" value="'+b(e.saludo||"¡Bienvenida a mi tienda! Pásale a ver.")+'" style="width:100%"></p><p><label for="tt">Tendero:</label> <select id="tt" name="tendero">'+(c.pets.length?tn(e.tendero|0):'<option value="0">(adopta una criatura)</option>')+'</select></p></fieldset><fieldset><legend>Galería y deseos</legend><p><label for="td">Bienvenida a mi galería:</label><textarea id="td" name="desc" maxlength="400">'+b(e.desc||"")+'</textarea></p><p><label for="tl">Lista de deseos:</label><input id="tl" type="text" name="lista" maxlength="200" value="'+b(e.lista||"")+'" style="width:100%"></p></fieldset></div><fieldset><legend>Diseño de la tienda</legend><div class="tarjetas">'+n+'</div></fieldset><p class="centro"><button class="verde-b grande">'+(c.tienda?"Guardar cambios":"¡Abrir mi tienda!")+"</button></p></form>"+(c.tienda?'<div class="caja"><h2>Ampliar la tienda</h2><div class="in"><p>Ahora caben <b>'+Fa(c.tienda)+"</b> objetos distintos. Ampliarla 5 espacios cuesta <b>"+q(2e4*(1+(c.tienda.ampliaciones|0)))+' MP</b>.</p><a class="btn" data-confirma="¿Ampliar tu tienda?" href="tienda-editar.html?accion=tienda_ampliar">Ampliar</a> <a class="btn azul" href="tienda.html">Ver mi tienda</a></div></div>':"")}},M["tienda-existencias"]=function(){var a=p("#tienda-existencias-dyn");if(a){var e=c.tienda;if(!e){a.innerHTML=ha();return}var t=Object.keys(e.stock).filter(function(n){return ue(n).r});a.innerHTML='<p class="centro">'+t.length+" de "+Fa(e)+" espacios usados. Los habitantes compran más rápido si el precio está cerca del valor de la tienda.</p>"+(t.length?'<form action="tienda-existencias.html" method="get"><input type="hidden" name="accion" value="tienda_precios"><table class="tabla"><tr><th></th><th>Objeto</th><th>Cant.</th><th>Valor</th><th>Tu precio</th><th></th></tr>'+t.map(function(n){var r=e.stock[n];return'<tr><td class="c">'+Ae(n,40)+"</td><td>"+b(ce(n))+'</td><td class="n">'+r.n+'</td><td class="n">'+q(ft(n))+'</td><td><input type="number" name="p_'+b(n)+'" min="0" max="99999999" value="'+r.p+'" style="width:110px" aria-label="Precio de '+b(ce(n))+'"></td><td><a class="btn chico gris" href="tienda-existencias.html?accion=tienda_sacar&k='+encodeURIComponent(n)+'">Sacar 1</a></td></tr>'}).join("")+'</table><p class="centro"><button class="verde-b">Guardar precios</button></p></form>':'<p class="centro">Tu tienda está vacía. Usa el <a href="tienda-almacen.html">Almacén rápido</a>.</p>')}},M["tienda-caja"]=function(){var a=p("#tienda-caja-dyn");if(a){var e=c.tienda;if(!e){a.innerHTML=ha();return}a.innerHTML='<p class="centro" style="font:700 2.2rem var(--red)"><span class="moneda" style="width:30px;height:30px"></span> '+q(e.caja|0)+' MP</p><p class="centro">'+(e.caja>0?'<a class="btn grande verde-b" href="tienda-caja.html?accion=tienda_retirar">Sacar todo</a>':"La caja está vacía por ahora.")+"</p>"}},M["tienda-ventas"]=function(){var a=p("#tienda-ventas-dyn");if(a){var e=c.tienda;if(!e){a.innerHTML=ha();return}a.innerHTML=e.ventas.length?'<table class="tabla"><tr><th>Fecha</th><th>Objeto</th><th>Comprador</th><th>Precio</th></tr>'+e.ventas.slice(0,60).map(function(t){return"<tr><td>"+new Date(t.t).toLocaleString("es-MX",{dateStyle:"short",timeStyle:"short"})+"</td><td>"+Ae(t.k,28)+" "+b(ce(t.k))+"</td><td>"+b(t.c)+'</td><td class="n">'+q(t.p)+"</td></tr>"}).join("")+"</table>":'<p class="centro">Todavía no vendes nada. ¡Pon precios justos y espera!</p>'}},M["tienda-almacen"]=function(){var a=p("#tienda-almacen-dyn");if(a){var e=pt(c);a.innerHTML=(c.tienda?"":ha())+(e.length?'<form action="tienda-almacen.html" method="get"><input type="hidden" name="accion" value="almacen"><table class="tabla"><tr><th></th><th>Objeto</th><th>Quedarse</th><th>Tienda</th><th>Caja fuerte</th><th>Donar</th></tr>'+e.map(function(t){var n="m_"+b(t[0]);return'<tr><td class="c">'+Ae(t[0],36)+"</td><td>"+b(ce(t[0]))+(t[1]>1?" <small>× "+t[1]+"</small>":"")+"</td>"+["quedar","tienda","caja","donar"].map(function(r){return'<td class="c"><input type="radio" name="'+n+'" value="'+r+'"'+(r==="quedar"?" checked":"")+' aria-label="'+r+'"></td>'}).join("")+"</tr>"}).join("")+'</table><p class="centro"><button class="verde-b">Mover objetos</button></p><p class="nota centro">Se mueve una pieza por fila.</p></form>':'<p class="centro">Tu mochila está vacía.</p>')}},M["caja-fuerte"]=function(){var a=p("#caja-fuerte-dyn");if(a){var e=Object.keys(c.cajaFuerte).filter(function(t){return c.cajaFuerte[t]>0&&ue(t).r});a.innerHTML=e.length?'<div class="tarjetas">'+e.map(function(t){return'<div class="tarjeta"><div class="marco-obj">'+Ae(t,76)+"</div><b>"+b(ce(t))+"</b><small>× "+c.cajaFuerte[t]+'</small><a class="btn chico" href="caja-fuerte.html?accion=cf_sacar&k='+encodeURIComponent(t)+'">Sacar 1</a></div>'}).join("")+"</div>":'<p class="centro">Tu caja fuerte está vacía. Guarda objetos con el <a href="tienda-almacen.html">Almacén rápido</a>.</p>'}},M.galeria=function(){var a=p("#galeria-dyn");a&&(a.innerHTML='<p class="centro">Elige hasta 30 accesorios para presumir en tu tienda ('+c.galeria.length+'/30).</p><div class="tarjetas">'+c.owned.filter(function(e){return(h.acc||{})[e]}).map(function(e){var t=c.galeria.indexOf(e)>=0;return'<div class="tarjeta"><div class="marco-obj">'+K("acc",e,76)+"</div><b>"+b(h.acc[e][0])+"</b>"+(t?'<span class="etiq">En galería</span><a class="btn chico gris" href="galeria.html?accion=galeria&id='+encodeURIComponent(e)+'">Quitar</a>':'<a class="btn chico" href="galeria.html?accion=galeria&id='+encodeURIComponent(e)+'">Agregar</a>')+"</div>"}).join("")+"</div>")},M.ajustes=function(){var a=p("#ajustes-dyn");if(a){var e=ae(),t=Se();a.innerHTML='<div class="dos"><fieldset><legend>Sonido de los juegos</legend><p>Ahora está <b>'+(c.sound!==!1?"encendido":"apagado")+'</b>.</p><a class="btn '+(c.sound!==!1?"gris":"verde-b")+'" href="ajustes.html?accion=sonido&v='+(c.sound!==!1?"0":"1")+'">'+(c.sound!==!1?"Apagar sonido":"Encender sonido")+'</a></fieldset><fieldset><legend>Letra y movimiento</legend><form action="ajustes.html" method="get"><input type="hidden" name="accion" value="pref"><p class="fila"><label><input type="radio" name="letra" value="normal"'+(!e.letra||e.letra==="normal"?" checked":"")+'> Normal</label><label><input type="radio" name="letra" value="grande"'+(e.letra==="grande"?" checked":"")+'> Grande</label><label><input type="radio" name="letra" value="enorme"'+(e.letra==="enorme"?" checked":"")+'> Enorme</label></p><p><label><input type="checkbox" name="quieto" value="1"'+(e.quieto?" checked":"")+'> Menos movimiento (sin marquesinas ni brincos)</label><input type="hidden" name="quieto" value="0"></p><button class="chico azul">Guardar</button></form></fieldset></div><fieldset><legend>Copia de tu partida en un archivo</legend><p class="fila"><button class="azul" id="exportar">Descargar mi partida</button> <label for="importar">o cargar una copia (.json):</label> <input type="file" id="importar" accept="application/json,.json"></p><p class="nota">Cargar una copia reemplaza la partida actual de <b>'+b(ie)+'</b>.</p></fieldset><fieldset id="copia"><legend>Copia en tu dominio (opcional)</legend><div id="copia-dyn"></div></fieldset><fieldset><legend>Sesión</legend><a class="btn gris" href="ajustes.html?accion=salir">Cerrar sesión</a></fieldset>',p("#exportar").addEventListener("click",function(){var n="mitopia-"+ie.replace(/[^\w-]+/g,"_")+"-"+D()+".json",r=JSON.stringify({mitopia:"partida",v:h.ver,nick:ie,fecha:new Date().toISOString(),estado:c},null,1);if(window.MitopiaApp&&MitopiaApp.guardarArchivo){MitopiaApp.guardarArchivo(n,r);return}var o=new Blob([r],{type:"application/json"}),i=z.createElement("a");i.href=URL.createObjectURL(o),i.download=n,U.appendChild(i),i.click(),setTimeout(function(){URL.revokeObjectURL(i.href),i.remove()},1e3)}),p("#importar").addEventListener("change",function(n){var r=n.target.files[0];if(r){if(r.size>4e6){se("Ese archivo es demasiado grande.",!0);return}var o=new FileReader;o.onload=function(){Et(o.result)},o.readAsText(r)}}),rr(t.copia)}};function Et(a){try{var e=JSON.parse(a),t=e&&e.estado?e.estado:e;if(!t||typeof t!="object"||!Array.isArray(t.pets)||typeof t.coins!="number")throw new Error("formato");Te({titulo:"¿Cargar la copia?",texto:"Se reemplazará tu partida actual con la del archivo ("+(e.nick||"sin nombre")+").",botones:[{txt:"Cancelar"},{txt:"Cargar",cls:"verde-b",fn:function(){delete t.firma,c=Ze(t),Le(),Fe(null,"Partida cargada.")}}]})}catch(n){se("Ese archivo no es una partida de Mitopía.",!0)}}var Be="mitopia_copia:";function on(a){for(var e="",t=0;t<a.length;t++)e+=String.fromCharCode(a[t]);return btoa(e)}function sn(a){for(var e=atob(a),t=new Uint8Array(e.length),n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function tr(){var a="ABCDEFGHJKMNPQRSTUVWXYZ23456789",e=new Uint8Array(24);crypto.getRandomValues(e);for(var t="",n=0;n<24;n++)t+=a[e[n]%a.length],n%4===3&&n<23&&(t+="-");return t}function Tt(a){var e=new TextEncoder,t=a.replace(/[^A-Z0-9]/gi,"").toUpperCase();return Promise.all([crypto.subtle.digest("SHA-256",e.encode("id|"+t)),crypto.subtle.digest("SHA-256",e.encode("llave|"+t)),crypto.subtle.importKey("raw",e.encode(t),"PBKDF2",!1,["deriveKey"]).then(function(n){return crypto.subtle.deriveKey({name:"PBKDF2",salt:e.encode("mitopia-copia-v1"),iterations:15e4,hash:"SHA-256"},n,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])})]).then(function(n){var r=function(o){return Array.prototype.map.call(new Uint8Array(o),function(i){return("0"+i.toString(16)).slice(-2)}).join("")};return{id:r(n[0]),llave:r(n[1]),k:n[2]}})}function Ct(a,e){return Tt(e).then(function(t){var n=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:"AES-GCM",iv:n},t.k,new TextEncoder().encode(JSON.stringify({v:h.ver,nick:ie,fecha:Date.now(),estado:c}))).then(function(r){return fetch(a+"/api/copia/"+t.id,{method:"PUT",headers:{"Content-Type":"application/json","X-Mitopia-Llave":t.llave},body:JSON.stringify({iv:on(n),datos:on(new Uint8Array(r))})}).then(function(o){if(!o.ok)throw new Error("servidor "+o.status);return o.json()})})})}function cn(a,e){return Tt(e).then(function(t){return fetch(a+"/api/copia/"+t.id).then(function(n){if(n.status===404)throw new Error("No hay ninguna copia con ese código.");if(!n.ok)throw new Error("servidor "+n.status);return n.json()}).then(function(n){return crypto.subtle.decrypt({name:"AES-GCM",iv:sn(n.iv)},t.k,sn(n.datos))}).then(function(n){return new TextDecoder().decode(n)})})}function nr(a,e){return Tt(e).then(function(t){return fetch(a+"/api/copia/"+t.id,{method:"DELETE",headers:{"X-Mitopia-Llave":t.llave}}).then(function(n){if(!n.ok&&n.status!==404)throw new Error("servidor "+n.status)})})}function rr(a){var e=p("#copia-dyn");if(e){if(!a){e.innerHTML='<p class="nota">Las copias en línea ahora viajan por la nube de Mitopía: con tu cuenta conectada, tu partida se guarda sola mientras juegas.</p>';return}if(!(window.crypto&&crypto.subtle&&window.fetch)){e.innerHTML='<p class="nota">Este navegador no permite copias cifradas.</p>';return}var t=T.get(Be+x,null),n=function(i,s){var u=p("#copia-est");u&&(u.textContent=i,u.style.color=s?"#b4321f":"#2b7a1f")};e.innerHTML="<p>Servidor: <b>"+b(a)+"</b>. Tu partida se cifra en este dispositivo con tu código antes de enviarse: el servidor no puede leerla.</p>"+(t?'<p>Tu código de copia: <b style="font:1.15rem var(--vt);letter-spacing:1px">'+b(t.code)+'</b> <span class="nota">(anótalo: sin él no se puede recuperar)</span></p><p class="fila"><button id="cp-sube" class="verde-b">Subir copia ahora</button><button id="cp-baja" class="azul">Bajar copia</button><button id="cp-borra" class="gris">Borrar del servidor</button><button id="cp-olvida" class="gris">Olvidar código</button></p><p><label><input type="checkbox" id="cp-auto"'+(t.auto?" checked":"")+"> Subir automáticamente una vez al día</label></p>"+(t.ult?'<p class="nota">Última copia: '+new Date(t.ult).toLocaleString("es-MX")+"</p>":""):'<p><label><input type="checkbox" id="cp-ok"> Doy permiso para guardar una copia cifrada de mi partida en este servidor.</label></p><p class="fila"><button id="cp-nuevo" class="verde-b">Crear código y subir</button> o <input type="text" id="cp-cod" placeholder="Código de otra copia" style="width:240px"><button id="cp-usar" class="azul">Bajar con ese código</button></p>')+'<p id="copia-est" role="status"></p>';var r=function(i,s){var u=z.getElementById(i);u&&u.addEventListener("click",s)};r("cp-nuevo",function(){if(!p("#cp-ok").checked){n("Marca la casilla de permiso primero.",1);return}var i=tr();n("Cifrando y subiendo…"),Ct(a,i).then(function(){T.set(Be+x,{code:i,ult:Date.now(),auto:!1}),Fe(null,"Copia subida. Anota tu código: "+i)}).catch(function(s){n("No se pudo subir: "+s.message,1)})}),r("cp-usar",function(){var i=String(p("#cp-cod").value||"").trim();if(i.length<10){n("Escribe el código completo.",1);return}if(!p("#cp-ok").checked){n("Marca la casilla de permiso primero.",1);return}n("Bajando…"),cn(a,i).then(function(s){T.set(Be+x,{code:i.toUpperCase(),ult:Date.now(),auto:!1}),Et(s)}).catch(function(s){n(s.message,1)})}),r("cp-sube",function(){n("Cifrando y subiendo…"),Ct(a,t.code).then(function(){t.ult=Date.now(),T.set(Be+x,t),n("Copia subida.")}).catch(function(i){n("No se pudo subir: "+i.message,1)})}),r("cp-baja",function(){n("Bajando…"),cn(a,t.code).then(Et).catch(function(i){n(i.message,1)})}),r("cp-borra",function(){nr(a,t.code).then(function(){n("Copia borrada del servidor.")}).catch(function(i){n(i.message,1)})}),r("cp-olvida",function(){T.del(Be+x),Fe(null,"Este dispositivo olvidó tu código de copia.")});var o=p("#cp-auto");o&&o.addEventListener("change",function(){t.auto=o.checked,T.set(Be+x,t)})}}function ir(){if(x){var a=Se().copia,e=T.get(Be+x,null);!a||!e||!e.auto||e.ult&&D(new Date(e.ult))===D()||!(window.crypto&&crypto.subtle)||Ct(a,e.code).then(function(){e.ult=Date.now(),T.set(Be+x,e)}).catch(function(){})}}M.visitas=function(){var a=p("#visitas-dyn");if(a){var e=T.get("mitopia_visitas",[])||[],t=function(n){var r=Ea.filter(function(o){return o[0]===n})[0];return'<img src="img/especies/'+(r?r[2]:"pompon")+'.svg" width="40" height="40" alt="">'};a.innerHTML=(x?'<fieldset><legend>Firma el libro</legend><form action="visitas.html" method="get"><input type="hidden" name="accion" value="firmar"><textarea name="texto" maxlength="200" required placeholder="¡Saluda a quien use Mitopía en este dispositivo!"></textarea><button class="verde-b">Firmar</button></form></fieldset>':'<p><a href="entrar.html">Entra</a> para firmar el libro.</p>')+(e.length?'<table class="tabla"><tr><th></th><th>Quién</th><th>Mensaje</th><th>Cuándo</th></tr>'+e.map(function(n){return'<tr><td class="c">'+t(n.a)+"</td><td><b>"+b(n.n)+"</b></td><td>"+b(n.x)+"</td><td><small>"+new Date(n.t).toLocaleString("es-MX",{dateStyle:"short",timeStyle:"short"})+"</small>"+(He?' <a class="btn chico gris" href="visitas.html?accion=adm_borra_visita&t='+n.t+'">Borrar</a>':"")+"</td></tr>"}).join("")+"</table>":'<p class="centro">Nadie ha firmado todavía. ¡Sé la primera persona!</p>')}},M.vecinos=function(){var a=p("#vecinos-dyn");if(a){var e=te(),t=Object.keys(e);a.innerHTML=t.length?'<table class="tabla"><tr><th>Jugador</th><th>Desde</th><th>Criaturas</th><th>Nivel</th><th>Tienda</th></tr>'+t.map(function(n){var r=e[n],o=T.get(me(n),null)||{};return"<tr><td><b>"+b(r.nick)+"</b>"+(n===x?' <span class="etiq">tú</span>':"")+"</td><td>"+new Date(r.creado||0).toLocaleDateString("es-MX")+'</td><td class="n">'+(o.pets||[]).length+'</td><td class="n">'+(o.level||1)+"</td><td>"+(o.tienda?'<a href="tienda.html?u='+encodeURIComponent(n)+'">'+b(o.tienda.nombre)+"</a>":"—")+"</td></tr>"}).join("")+"</table>":"<p>No hay cuentas en este dispositivo.</p>"}},M.entrar=function(){var a=R.get("volver")||"index.html";/^[\w.-]+\.html(\?en=[a-z0-9-]+)?$/.test(a)||(a="index.html");var e=function(o,i){var s=p(o);s&&(s.textContent=i,s.hidden=!i)},t=function(o,i){O("button",o).forEach(function(s){s.disabled=i})};x&&wt("#entrar-dyn",'<div class="aviso">Ya entraste como <b>'+b(ie)+'</b>. <a href="'+b(a)+'">Continuar</a> o <a href="ajustes.html?accion=salir">cerrar sesión</a>.</div>');var n=p("#form-entrar");n&&n.addEventListener("submit",function(o){o.preventDefault();var i=n.nick.value.trim(),s=n.clave.value,u=n.mantener.checked;e("#msg-entrar","Revisando…"),t(n,!0),setTimeout(function(){try{if(lt(i)){var lk=T.get("mitopia_adm_lock",{n:0,until:0})||{n:0,until:0};if(n.clave.value="",lk.until>Date.now())return e("#msg-entrar","Demasiados intentos. Espera 5 minutos.");e("#msg-entrar","Verificando con el servidor de Mitopía…"),Promise.resolve().then(function(){t(n,!0)});esperaNube22().then(function(N){if(!N||!N.activo)throw new Error("sin-nube");return N.entrarAdmin(s)}).then(function(G){T.set("mitopia_adm_lock",{n:0,until:0}),we.del("mitopia_sesion_tmp"),T.del("mitopia_sesion"),we.set("mitopia_adm",JSON.stringify({u:G,t:Date.now()})),avisa251(),location.href="index.html?aviso="+encodeURIComponent("Hola, JROV. Tu sesión de administración está iniciada.")}).catch(function(G){var m=G&&G.message||"";(m==="clave"||m==="no-admin")&&T.set("mitopia_adm_lock",{n:lk.n+1,until:lk.n+1>=5?Date.now()+3e5:0}),e("#msg-entrar",m==="sin-nube"?"El acceso de JROV necesita la conexión con el Mundo en línea, y esta copia de Mitopía no la tiene.":m==="servidor"?"El servidor todavía no tiene activada la administración. Falta correr el SQL de la versión 22.4 en Supabase.":m==="https"?"El acceso de JROV necesita abrir Mitopía con https.":m==="red"?"No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.":"Nombre o contraseña incorrectos."),t(n,!1)});return}var l=Kt(i),v="mitopia_lock:"+i.toLowerCase(),f=T.get(v,{n:0,until:0})||{n:0,until:0};if(f.until>Date.now())return e("#msg-entrar","Demasiados intentos. Espera 5 minutos.");if(!l||Yt(l.uid,s,l.salt)!==l.hash)return T.set(v,{n:f.n+1,until:f.n+1>=5?Date.now()+3e5:0}),n.clave.value="",e("#msg-entrar","Nombre o contraseña incorrectos.");if(T.del(v),Pa().indexOf(l.uid)>=0)return e("#msg-entrar","Esta cuenta está bloqueada en este dispositivo.");we.del("mitopia_adm"),u?(localStorage.setItem("mitopia_sesion",l.uid),we.del("mitopia_sesion_tmp")):(T.del("mitopia_sesion"),we.set("mitopia_sesion_tmp",l.uid)),avisa251(),location.href=a+(a.indexOf("?")<0?"?":"&")+"aviso="+encodeURIComponent("¡Hola, "+l.nick+"! Qué gusto verte.")}finally{t(n,!1)}},40)});var r=p("#form-crear");r&&r.addEventListener("submit",function(o){o.preventDefault();var i=r.nick.value.trim(),s=r.clave.value,u=r.clave2.value;if(!Un(i))return e("#msg-crear",lt(i)?"Ese nombre está reservado.":"Escribe un nombre de jugador de 3 a 20 letras o números.");if(reservado251(i))return e("#msg-crear","Ese nombre está reservado para el equipo de Mitopía. Elige otro nombre.");if(Kt(i))return e("#msg-crear","Ya existe una cuenta con ese nombre en este dispositivo.");if(s.length<4)return e("#msg-crear","La contraseña debe tener al menos 4 caracteres.");if(s!==u)return e("#msg-crear","Las contraseñas no coinciden.");if(!r.reglas.checked)return e("#msg-crear","Marca la casilla de las reglas para continuar.");if(r.permiso&&!r.permiso.checked)return e("#msg-crear","Marca la casilla del permiso y los Términos para continuar.");e("#msg-crear","Creando tu cuenta…"),t(r,!0),setTimeout(function(){try{var d="L"+Date.now().toString(36)+Math.random().toString(36).slice(2,8),l=Math.random().toString(36).slice(2)+Date.now().toString(36),v=te();if(v[d]={uid:d,nick:i,salt:l,hash:Yt(d,s,l),creado:Date.now(),terminos:$TEXTOS},!T.set(Qt,v))return e("#msg-crear","No se pudo guardar la cuenta: el almacenamiento está lleno.");we.del("mitopia_adm"),localStorage.setItem("mitopia_sesion",d),r.clave.value=r.clave2.value="",avisa251(),location.href="adoptar.html?aviso="+encodeURIComponent("¡Cuenta creada! Bienvenida a Mitopía, "+i+". Adopta tu primera criatura.")}finally{t(r,!1)}},40)})},M.mando=function(){var a=p("#mando-dyn");if(a){if(!llave22()){a.innerHTML="";location.replace("index.html");return}we.set("mitopia_adm_llave",String(Date.now()));var t=te(),n=Object.keys(t),r=Pa(),o=Se(),i=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];a.innerHTML='<div class="caja"><h2>Cuentas de este dispositivo</h2><div class="in">'+(n.length?'<table class="tabla"><tr><th>Jugador</th><th>Mitopuntos</th><th>Ajustar</th><th>Estado</th></tr>'+n.map(function(s){var u=T.get(me(s),null)||{},d=u.clasico&&u.clasico.alterada;return"<tr><td><b>"+b(t[s].nick)+"</b><br><small>"+b(s)+"</small>"+(d?'<br><span class="etiq rosa">⚠ partida editada fuera del juego ('+d+')</span> <a class="btn chico gris" href="mando.html?accion=adm_perdona&uid='+encodeURIComponent(s)+'">Quitar marca</a>':"")+'</td><td class="n">'+q(u.coins||0)+'</td><td><form action="mando.html" method="get" class="fila"><input type="hidden" name="accion" value="adm_monedas"><input type="hidden" name="uid" value="'+b(s)+'"><input type="number" name="n" style="width:100px" required aria-label="Mitopuntos para '+b(t[s].nick)+'"><button class="chico">Aplicar</button></form></td><td>'+(r.indexOf(s)>=0?'<span class="etiq rosa">Bloqueada</span> ':"")+'<a class="btn chico gris" href="mando.html?accion=adm_bloquear&uid='+encodeURIComponent(s)+'">'+(r.indexOf(s)>=0?"Desbloquear":"Bloquear")+'</a> <a class="btn chico azul" href="mando.html?accion=adm_desbloqueo&nick='+encodeURIComponent(t[s].nick)+'">Borrar intentos</a></td></tr>'}).join("")+"</table>":"<p>No hay cuentas.</p>")+'</div></div><div class="dos"><div class="caja"><h2>Bazar de Kiko</h2><div class="in"><form action="mando.html" method="get"><input type="hidden" name="accion" value="adm_bazar"><p class="fila">'+i.map(function(s,u){return'<label><input type="checkbox" name="d" value="'+u+'"'+(o.bazarDias.indexOf(u)>=0?" checked":"")+"> "+s+"</label>"}).join(" ")+'</p><button class="chico">Guardar días</button></form></div></div><div class="caja"><h2>Regalo diario y aviso</h2><div class="in"><p>Regalo diario: <b>'+(o.regalo?"activo":"en pausa")+'</b> <a class="btn chico" href="mando.html?accion=adm_regalo&v='+(o.regalo?"0":"1")+'">'+(o.regalo?"Pausar":"Activar")+'</a></p><form action="mando.html" method="get"><input type="hidden" name="accion" value="adm_aviso"><input type="text" name="texto" maxlength="160" style="width:100%" value="'+b(o.aviso)+'" aria-label="Aviso general"><button class="chico">Publicar aviso</button></form></div></div></div><p class="fila"><a class="btn gris" href="ajustes.html?accion=salir">Salir del Centro de mando</a> <a class="btn azul" href="visitas.html">Moderar el libro de visitas</a></p>'}};function or(){var a=window.MitopiaApp;if(a){try{a.colorBarra&&a.colorBarra(getComputedStyle(U).getPropertyValue("--borde").trim()||"#6b4fd8")}catch(o){}if(x)try{var e=Y();if(a.widget&&e){var t={nombre:e.name,especie:(h.esp[e.species]||[""])[0],needs:e.needs,t:c.last,monedas:c.coins,diarias:xt()},n="mitopia_widget_k",r=aa(e,{expr:"happy",pose:"stand"});T.raw(n)!==r?be(e,{expr:"happy",pose:"stand"}).then(function(o){var i=new Image;i.onload=function(){try{var s=z.createElement("canvas");s.width=s.height=160,s.getContext("2d").drawImage(i,0,0,160,160),a.widget(JSON.stringify(t),s.toDataURL("image/png")),localStorage.setItem(n,r)}catch(u){a.widget(JSON.stringify(t),"")}},i.src=o}):a.widget(JSON.stringify(t),"")}}catch(o){}}}var N=function(a,e){return'<i class="ic ic-'+a+(e?" "+e:"")+'" aria-hidden="true"></i>'},Ue=z.documentElement,$=Ue.classList.contains("quieto"),ge=Ue.classList.contains("noche");function pa(a,e,t,n){return'<span class="mo" style="--hoja:url(img/criaturas/m-'+a+".webp);--k:"+e+";width:"+t+"px"+(n||"")+'" role="img" aria-label="'+b((h.esp[a]||[""])[0])+'"></span>'}function Ga(a){return a=String(a||""),/Legend|nico/.test(a)?4:/Súper|Mega|Ultra|Mágico/.test(a)?3:/Raro|Muy raro/.test(a)?2:/Poco/.test(a)?1:0}var xi=["Normal","Poco común","Raro","Súper raro","Legendario"],za={pets:["pets","active"],inv:["owned","inv","brushes","cajaFuerte","galeria"],tienda:["tienda"]},Da={},Ya={};for(var ln in za)za[ln].forEach(function(a){Ya[a]=ln});function _e(a){var e="mitopia_v1:"+a,t=T.raw(e);if(t==null)return null;var n;try{n=JSON.parse(t)}catch(m){return null}if(!n||typeof n!="object")return null;var r=!1,o=Da[a]={};if(!n.partes)n.firma&&n.firma!==Ma(n,a)&&(r=!0),o.viejo=1;else{var i=n._f;delete n._f;var s=JSON.stringify(n);i!==De("p|"+a+"|core|"+s)&&(r=!0),o.core=s;for(var u in za){var d=T.raw(e+":"+u);if(d!=null){var l;try{l=JSON.parse(d)}catch(m){r=!0;continue}var v=l._f;delete l._f;var f=JSON.stringify(l);v!==De("p|"+a+"|"+u+"|"+f)&&(r=!0),o[u]=f;for(var g in l)n[g]=l[g]}}}return delete n.firma,r&&(n.__alt=1),n}function Ha(a,e){var t="mitopia_v1:"+a,n=Da[a]||(Da[a]={}),r={partes:1},o={},i=!0;for(var s in e)s==="__alt"||s==="firma"||s==="_f"||(Ya[s]?(o[Ya[s]]=o[Ya[s]]||{})[s]=e[s]:r[s]=e[s]);for(var u in za){var d=o[u];if(!d){n[u]!=null&&(At(t+":"+u),delete n[u]);continue}var l=JSON.stringify(d);if(l!==n[u]){var v=JSON.parse(l);v._f=De("p|"+a+"|"+u+"|"+l),i=Sa(t+":"+u,v)&&i,n[u]=l}}var f=JSON.stringify(r);if(f!==n.core||n.viejo){var g=JSON.parse(f);g._f=De("p|"+a+"|core|"+f),i=Sa(t,g)&&i,n.core=f,delete n.viejo}return i}var Sa=T.set,At=T.del;T.set=function(a,e){return/^mitopia_v1:[^:]+$/.test(a)&&e&&typeof e=="object"?Ha(a.slice(11),e):Sa(a,e)},T.del=function(a){if(/^mitopia_v1:[^:]+$/.test(a)){for(var e in za)At(a+":"+e);delete Da[a.slice(11)]}return At(a)};var sr=T.get;T.get=function(a,e){if(/^mitopia_v1:[^:]+$/.test(a)){var t=_e(a.slice(11));return t==null?e:t}return sr(a,e)};/* v25.6: hora del último guardado al abrir la página, antes de lo que anota la visita (la usa en-linea.js) */var alAbrir256=-1;function kt(){var a=_e(x);alAbrir256<0&&(alAbrir256=a&&+a.last||0);a&&a.__alt&&(delete a.__alt,a.clasico=a.clasico||{},a.clasico.alterada=(a.clasico.alterada|0)+1,a.clasico.alteradaT=Date.now()),c=Ze(a||ut());var e=c.clasico,t=D();e.huevos=e.huevos||{},["premios","explora","cuidados","donTomadas","platosDia"].forEach(function(o){for(var i in e[o])i!==t&&delete e[o][i]});for(var n in e.compras)n.slice(0,10)!==t&&n!==La()&&delete e.compras[n];var r=Math.min(40,(Date.now()-(c.last||Date.now()))/6e4*.5);r>0&&c.pets.forEach(function(o){for(var i in o.needs)o.needs[i]=de(o.needs[i]-r,10,100)}),c.tienda&&Zt(c)}function Le(){if(!x)return!1;$libro(c,$origenDe(_));c.last=Date.now();var a=Ha(x,c);return a||se("No se pudo guardar: el almacenamiento del navegador está lleno.",!0),a}function Qa(a,e){return Da[a]||_e(a),Ha(a,e)}var un="mitopia_arte_idx3";function dn(a){var e=T.get(un,{})||{},t=Math.floor(Date.now()/864e5);if(e[a]!==t){e[a]=t;var n=Object.keys(e);for(n.forEach(function(o){t-e[o]>30&&(wa(o),wa(o+":s"),delete e[o])}),n=Object.keys(e).sort(function(o,i){return e[o]-e[i]});n.length>90;){var r=n.shift();wa(r),wa(r+":s"),delete e[r]}T.set(un,e)}}function Oe(){return new Promise(function(a){window.requestIdleCallback?requestIdleCallback(function(){a()},{timeout:700}):setTimeout(a,60)})}function fn(){var a=T.get("mitopia_motor_falta",{})||{};return a.v!==h.ver&&(a={v:h.ver}),a}function pn(a,e){return a==="arte"?"arte":h.motores&&h.motores.juegos?"juegos":"j-"+e}function Jg(e){var x=R.get("j3d");return"juegos3d/juego.html?j="+encodeURIComponent(e)+(x&&/^[a-z0-9=&]+$/.test(x)?"&"+x:"")}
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
no.length&&gr().then(function(){var nom=[],extra=0;no.forEach(function(rz){rz=TbR.indexOf(rz)>=0?rz:"Normal";var ls=Object.keys(h.acc||{}).filter(function(a){return h.acc[a][3]===rz&&c.owned.indexOf(a)<0});if(ls.length){var a=Ee(ls);je(c,"acc:"+a),nom.push(h.acc[a][0])}else extra+=2e3});c.coins+=extra,Le(),qe(),se(y.concat(nom.length?["Objetos para tu colección: "+nom.join(", ")+"."]:[],extra?["Ya tenías los objetos de esa rareza: te damos "+q(extra)+" Mitopuntos."]:[]).join(" "))}).catch(function(){})}
else y.push("Partida de práctica: el cofre con premio ya se abrió hoy. ¡Vuelve mañana!");R2&&g>0&&y.push("¡Nuevo récord personal!");Le(),se(y.join(" ")),wt("#premios-hoy",Tt()),qe(),Wa(),ke();return!0}
function Ka(a,e){var t=pn(a,e),n=h.motores&&h.motores[t]&&!fn()[t];return"motor/"+(n?t:"motor")+".html?modo="+(a==="arte"?"arte":"juego&j="+encodeURIComponent(e))}function mn(a){var e=fn();e[a]=1,T.set("mitopia_motor_falta",e)}var Ve={};function ma(){return ve||(ve=new Promise(function(a){var e=z.createElement("iframe");e.src=Ka("arte"),e.title="Dibujante de criaturas",e.setAttribute("aria-hidden","true"),e.tabIndex=-1,e.style.cssText="position:absolute;left:-9999px;top:0;width:300px;height:300px;border:0;visibility:hidden",addEventListener("message",function(t){if(t.source===e.contentWindow){var n=t.data||{};if(n.tipo==="falta"){mn("arte"),e.dataset.completo="1",e.src=Ka("arte");return}if(n.tipo==="listo"&&(a(e),e.dataset.completo))for(var r in Ve)e.contentWindow.postMessage(Ve[r],"*");n.tipo==="criatura"&&Me[n.id]&&(Me[n.id](n.svg||""),delete Me[n.id],delete Ve[n.id])}}),U.appendChild(e)}),ve)}function Je(a){if(a.growth!=null)return a.growth;if(!a.born)return 999;var e=(Date.now()-a.born)/864e5;return e<2?0:e<6?100:999}function zt(a){var e=Je(a);return e<60?"Bebé":e<200?"Joven":"Adulta"}function aa(a,e){return De(["a191",a.species,a.c1,a.c2,a.c3,a.eye,a.pattern,a.eyes,a.mouth,a.cheeks,a.size,a.build,a.paint||"",JSON.stringify(a.acc||{}),e.expr||"",e.pose||"",Je(a)].join("|"))}/* v25.6: los Mitpets ya no llevan ropa ni objetos puestos. Toda criatura que se manda a dibujar pasa por aquí, venga de la partida, de otra jugadora o de una estatua. */function sinPuesto256(a){return Object.assign({},a,{acc:{}})}function be(a,e){e=e||{},a=sinPuesto256(Object.assign({},a,{growth:Je(a)}));var t=aa(a,e),n=t+(e.ch?":s":"");return Ie[n]||(Ie[n]=gt(n).then(function(r){return r?(dn(t),Va(r)):Oe().then(ma).then(function(o){return new Promise(function(i){var s="c"+ ++en;Me[s]=i,Ve[s]={tipo:"criatura",id:s,pet:JSON.parse(JSON.stringify(a)),o:{expr:e.expr,pose:e.pose}},o.contentWindow.postMessage(Ve[s],"*")})}).then(function(o){return o?Promise.all([bt(o,640),bt(o,192)]).then(function(i){return Ua(t,i[0]||o),i[1]&&Ua(t+":s",i[1]),dn(t),Va((e.ch?i[1]:i[0])||o)}):""})})),Ie[n]}function Ge(a){var e=a.needs||{};return e.e<25?"sleep":e.h<30?"eat":e.f<30||e.l<25?"sad":"happy"}function vn(a){var e=a.needs||{},t=[];return e.h<30&&t.push(["comida","tiene hambre"]),e.e<25&&t.push(["zzz","tiene sueño"]),e.f<30&&t.push(["triste","está triste"]),e.l<25&&t.push(["jabon","está despeinada y sucia"]),t}function ke(){O("img[data-criatura]").forEach(function(a){var e=a.dataset.criatura,t=null;if(!a.dataset.listo){if(e==="activa")t=Y();else if(e.charAt(0)==="{")try{t=JSON.parse(e)}catch(n){}else t=c&&c.pets[+e];t&&(a.dataset.listo="1",be(t,{expr:a.dataset.expr||Ge(t),pose:"stand",ch:(+a.getAttribute("width")||99)<=64}).then(function(n){n&&(a.src=n,a.dataset.listo2="1")}))}})}var cr="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";function ne(a,e,t,n){return'<img data-criatura="'+b(typeof a=="object"?JSON.stringify(a):a)+'" src="'+cr+'" width="'+e+'" height="'+e+'" alt="'+b(t||"Retrato de tu criatura")+'"'+(n||"")+">"}function Dt(){if(!($||p("#confeti-l"))){var a=["#ff6fa5","#ffd23f","#3ecf8e","#4dabf7","#9b7bea","#ff9f1c"],e=z.createElement("canvas"),t=e.width=innerWidth,n=e.height=innerHeight,r=e.getContext("2d"),o=[],i=performance.now();e.id="confeti-l",e.setAttribute("aria-hidden","true"),e.style.cssText="position:fixed;inset:0;z-index:150;pointer-events:none",U.appendChild(e);for(var s=0;s<40;s++)o.push([t/2,n*.42,(Math.random()*2-1)*7,-Math.random()*9-2,a[s%6],4+Math.random()*5,Math.random()*6]);var u=function(d){var l=(d-i)/1300;if(r.clearRect(0,0,t,n),l>=1){e.remove();return}r.globalAlpha=1-l*l,o.forEach(function(v){v[0]+=v[2],v[1]+=v[3],v[3]+=.32,v[6]+=.2,r.save(),r.translate(v[0],v[1]),r.rotate(v[6]),r.fillStyle=v[4],r.fillRect(-v[5]/2,-v[5]/2,v[5],v[5]*.6),r.restore()}),requestAnimationFrame(u)};requestAnimationFrame(u)}}function Te(a){var e=z.createElement("div");e.className="dlg",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-label",a.titulo);var t=p(".interior .ten");e.innerHTML='<div class="dlg-caja">'+(t&&a.asoma!==!1?'<span class="asoma" style="--ten:'+getComputedStyle(t).getPropertyValue("--ten")+'"></span>':"")+'<div class="dlg-cab">'+b(a.titulo)+'<button type="button" aria-label="Cerrar">'+N("cerrar")+'</button></div><div class="dlg-cuerpo">'+(a.html||"")+(a.icono?'<div class="marco-obj"'+(a.tipo?' data-t="'+a.tipo+'"':"")+">"+a.icono+"</div>":"")+(a.nombre?'<b style="font:600 var(--t3) var(--red)">'+b(a.nombre)+"</b>":"")+(a.precio!=null?'<div style="font:700 var(--t3) var(--red);color:#7a5b00">'+q(a.precio)+" MP</div>":"")+"<p>"+b(a.texto||"")+"</p>"+(a.pie||"")+'</div><div class="dlg-pie"></div></div>';var n=p(".dlg-pie",e),r=function(){e.remove(),z.removeEventListener("keydown",o),a.alCerrar&&a.alCerrar()},o=function(s){s.key==="Escape"&&!e.matches(":has(~.dlg)")&&r()};(a.botones||[{txt:"OK",cls:"azul"}]).forEach(function(s){var u=z.createElement(s.href?"a":"button");u.className="btn "+(s.cls||"gris"),u.textContent=s.txt,s.href?u.href=s.href:u.type="button",u.addEventListener("click",function(){s.fn&&s.fn(),s.href||r()}),n.appendChild(u)}),p(".dlg-cab button",e).addEventListener("click",r),e.addEventListener("click",function(s){s.target===e&&r()}),z.addEventListener("keydown",o),U.appendChild(e);var i=p(".dlg-pie>*:last-child",e);return i&&i.focus(),e}function va(a,e){var t=(a==="acc"?h.acc||{}:a==="com"?h.com:h.pin)[e];if(t){var n=a==="pin"?["Ir a la fuente","fuente.html"]:["Ir a la mochila","mochila.html"],r=p(".interior .ten");r&&(r.style.setProperty("--k",4),r.classList.add("brinca"),setTimeout(function(){r.style.setProperty("--k",1)},1100)),Te({titulo:"¡Comprado!",html:'<div class="bolsa" style="margin-top:40px"><i></i>'+K(a,e,64)+"</div>",nombre:t[0],texto:"Ya está en tu mochila.",botones:[{txt:"Seguir comprando",cls:"gris"},{txt:n[0],cls:"verde-b",href:n[1]}]}),Dt()}}function lr(a,e,t){var n=X("ficha"+e),r=function(u){return u[Math.floor(n()*u.length)]},o=t[0];if(a==="com")return r(["Dicen que "+o+" sabe mejor si se comparte.","La receta de "+o+" pasó de abuelas a nietas por generaciones.","Con "+o+" en la mochila, ningún viaje se hace largo.","Quien prueba "+o+" siempre vuelve por más."]);if(a==="pin")return r(["Un solo trazo del "+o+" y la Piscina Arcoíris hace el resto.","El Pincelito tardó una estación entera en mezclar este color.","Dicen que el "+o+" guarda un poquito de arcoíris en las cerdas."]);var i=t[4]&&h.reg[t[4][0]]?h.reg[t[4][0]][0]:"",s=Ga(t[3]);return(i?r(["Hecho a mano por artesanos de "+i+".","En "+i+" lo usan en los días de fiesta.","Un recuerdo de "+i+" que no se consigue en ningún otro lugar."])+" ":"")+r(s>=4?["Cuentan que solo existen unos cuantos en toda Mitopía.","Quien lo consigue entra en las leyendas del Gran Árbol."]:s>=3?["Kiko lo encontró al final de un arcoíris nocturno.","Brilla un poquito cuando nadie lo ve."]:s>=2?["No es fácil de encontrar: cuídalo bien.","A los coleccionistas les encanta."]:["Sencillo y con mucho encanto.","Un clásico que nunca pasa de moda.","Perfecto para empezar una colección."])}function Ht(a,e){var t=(a==="acc"?h.acc||{}:a==="com"?h.com:h.pin)[e];if(t){var n=a==="acc"?Ga(t[3]):(Ja(e)||{tier:0}).tier;Te({titulo:t[0],asoma:!1,html:'<div class="cerca" data-rz="'+n+'">'+K(a,e,224)+"</div>",texto:"",pie:'<p><span class="rz rz'+n+'">'+(a==="acc"?b(t[3]):$e[n]||"Normal")+"</span>"+(a==="acc"?" · "+b(ea(t[1])):"")+'</p><p class="ficha">«'+b(lr(a,e,t))+"»</p>",botones:[{txt:"Para qué sirve",cls:"azul",href:$surtido.ficha(a,e)},{txt:"Cerrar",cls:"gris"}]})}}function St(a,e,t,n,r,nota){var o=(a==="acc"?h.acc||{}:a==="com"?h.com:h.pin)[e];return o?'<div class="tarjeta comprable" data-t="'+a+'"'+(a==="acc"?' data-rz="'+Ga(o[3])+'"':"")+' data-id="'+b(e)+'" data-p="'+n+'" data-tienda="'+b(t)+'" data-n="'+b(o[0])+'"'+(r!=null?' data-n_="'+r+'"':"")+' tabindex="0" role="button" aria-label="Comprar '+b(o[0])+" por "+q(n)+' Mitopuntos"><div class="marco-obj">'+K(a,e,76)+"</div><b>"+b(o[0])+"</b><small>"+b(nota!=null?nota:a==="acc"?ea(o[1]):"")+'</small><small class="exist"> </small><span class="precio">'+q(n)+" MP</span></div>":""}var ur=Aa;Aa=function(){ur(),O(".tarjeta[data-t][data-id]").forEach(function(o){var i=z.createElement("button");i.type="button",i.className="ver",i.setAttribute("aria-label","Ver de cerca "+(o.dataset.n||"")),i.innerHTML=N("lupa"),i.addEventListener("click",function(s){s.stopPropagation(),Ht(o.dataset.t,o.dataset.id)}),i.addEventListener("keydown",function(s){s.stopPropagation()}),o.appendChild(i)});var a=p("#estante");if(a){var e=O(".tarjeta.comprable:not(.agotado)"),t=X("estante"+D()+_+A),n=[];e=e.slice();for(var r=0;r<6&&e.length;r++)n.push(e.splice(Math.floor(t()*e.length),1)[0]);a.innerHTML=n.map(function(o,i){return'<a href="#" data-i="'+i+'" title="Destacado de hoy: '+b(o.dataset.n)+'">'+Hn(o,56)+"</a>"}).join(""),O("a",a).forEach(function(o){o.addEventListener("click",function(i){i.preventDefault(),n[+o.dataset.i].click()})})}};function hn(){var a=p(".interior");if(a){try{var e=JSON.parse(a.dataset.frases||"[]");if(e.length){var t=p(".frase",a);t&&(t.textContent=e[Math.floor(Math.random()*e.length)])}}catch(r){}var n=p(".ten",a);n&&(setTimeout(function(){n.style.setProperty("--k",0)},1600),n.addEventListener("mouseenter",function(){n.style.setProperty("--k",1)}),n.addEventListener("mouseleave",function(){n.style.setProperty("--k",0)}))}}var dr=qe;qe=function(){dr();var a=p("#jugador");if(a){var e=p(".campana",a);e&&(e.innerHTML=N("campana","g")+(e.querySelector("b")?e.querySelector("b").outerHTML:""));var t=p('a.pildora[href="mochila.html"]',a);t&&(t.innerHTML=N("mochila"));var n=p("#reloj",a);n&&(n.innerHTML=N("sol")+'<span class="hm"></span><span class="ss"></span>')}};function Wa(){var a=p("#reloj");if(a){var e=p(".hm",a),t=p(".ss",a),n=p(".ic",a),r="",o="",i="";if(e){var s=function(){var u=new Date,d=u.getHours(),l=(d%12||12)+":"+("0"+u.getMinutes()).slice(-2),v=":"+("0"+u.getSeconds()).slice(-2)+(d<12?" am":" pm")+" HM",f=d>=6&&d<19?"sol":"luna";l!==r&&(e.textContent=r=l),v!==o&&(t.textContent=o=v),f!==i&&n&&(n.className="ic ic-"+f,i=f)};s(),window.__reloj||(window.__reloj=setInterval(function(){z.hidden||s()},1e3))}}}function fr(a){var e=p("#contador");e&&(e.innerHTML=("000000"+a).slice(-6).split("").map(function(t){return'<i><b style="--d:'+t+'">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</b></i>'}).join(""),e.setAttribute("aria-label",a+" visitas"))}function pr(a){var e={h:"comida",e:"rayo",f:"corazon",l:"gota"};return Mt.map(function(t){var n=a.needs[t[0]];return'<div class="nec" style="--c:'+t[2]+'" title="'+t[1]+": "+Math.round(n)+' de 100">'+N(e[t[0]])+an(n,t[2])+N(n>=60?"feliz":n>=30?"media":"triste")+"</div>"}).join("")}function Re(a,e,t,n){return'<div class="vacio">'+pa(a,e,140)+"<p>"+t+"</p>"+(n||"")+"</div>"}function ta(){return Re("pompon",1,"Todavía no cuidas a ninguna criatura. En el Refugio hay muchas esperando un hogar.",'<a class="btn verde-b" href="adoptar.html">Ir al Refugio</a>')}function ha(){return Re("jabato",2,"Tu local todavía está cerrado y con las luces apagadas.",'<a class="btn verde-b" href="tienda-editar.html">Abrir mi tienda</a>')}function qa(){var a=new Date,e=("0"+(a.getMonth()+1)).slice(-2)+"-"+("0"+a.getDate()).slice(-2);return(h.fiestas||[]).filter(function(t){return t[2]<=t[3]?e>=t[2]&&e<=t[3]:e>=t[2]||e<=t[3]})}function mr(a){var e="";return a.forEach(function(t,n){e+="<path d='M"+n*16+" 4l8 18 8-18z' fill='"+t+"' stroke='%233b2416' stroke-width='1.5' stroke-linejoin='round'/>"}),`url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 `+a.length*16+" 28'><path d='M0 3h"+a.length*16+"' stroke='%233b2416' stroke-width='2'/>"+e.replace(/#/g,"%23")+'</svg>")'}function vr(){var a=qa(),e=p(".estandarte");if(!(!a.length||!e)){var t=[];a.slice(0,2).forEach(function(r){t=t.concat(r[4])});var n=mr(t);Ue.style.setProperty("--g1",n),e.insertAdjacentHTML("beforeend",'<div class="guirnalda" style="background-size:'+t.length*16+'px 28px"></div><a class="fiesta-hoy" href="noticias.html#fiestas">Hoy: '+a.slice(0,2).map(function(r){return b(r[1])}).join(" · ")+"</a>"),O(".mapa").forEach(function(r){_==="region"&&r.insertAdjacentHTML("beforeend",'<div class="fest" style="background-size:'+t.length*16+'px 28px"></div>')})}}var hr={nieve:["#fff",26,7,"cae"],petalos:["#ffb7d5",16,8,"cae"],"petalos-n":["#ff9f1c",16,8,"cae"],lluvia:["#9fd0ff",30,1.6,"cae"],hojas:["#e8892f",14,9,"cae"],luciernagas:["#ffe66b",14,10,"sube"],estrellas:["#fff",16,12,"sube"],brasas:["#ff7a3c",18,6,"sube"],burbujas:["#d6f3ff",16,8,"sube"],polvo:["#f3d9a0",12,11,"cae"],confeti:["#ff6fa5",18,7,"cae"]};function gn(){O("img[usemap]").forEach(function(a){var e=z.querySelector('map[name="'+a.useMap.replace("#","")+'"]');if(e){var t=+a.dataset.w||a.naturalWidth,n=+a.getAttribute("height")||t/2,r=a.parentNode,o=0,i=0;var s=O("area",e),u=0;s.forEach(function(L){L.dataset.orig=L.coords,L.removeAttribute("title")});var SM=matchMedia("(hover:none)").matches,EQ={},EB=[];if(!z.getElementById("etq-css"))z.head.insertAdjacentHTML("beforeend",'<style id="etq-css">.lienzo .marca,.lienzo .etq,.lienzo .sil{display:none!important}.lienzo .luz{position:absolute;z-index:4;pointer-events:none;box-sizing:content-box;margin:-3px;border:2.5px solid #fffbe9;opacity:0;transition:opacity .16s ease;box-shadow:0 0 0 1.5px #f5b72e,0 0 9px 3px #ffd75ecc,0 0 20px 6px #ff9fd666}.lienzo .luz.on{opacity:1;animation:luz-p 1.2s ease-in-out infinite alternate}@keyframes luz-p{to{box-shadow:0 0 0 2px #ffc93c,0 0 13px 5px #ffe07aee,0 0 28px 10px #ffa8dc88}}.lienzo .luz.flota{margin:0;width:auto;height:auto;white-space:nowrap;transform:translateX(-50%);padding:2px 10px;border-radius:10px;background:#fdf3d6;border-color:#ecdebc;color:#3a2a18;font:600 clamp(.66rem,1.5vw,.9rem)/1.35 var(--red,inherit)}@media (prefers-reduced-motion:reduce){.lienzo .luz.on{animation:none}}@media (forced-colors:active){.lienzo .luz{border-color:Highlight}}</style>');s.forEach(function(L){var k=L.alt;if(!k||EQ[k])return;var q=L.dataset.etq,el=z.createElement("span");el.setAttribute("aria-hidden","true");if(q){q=q.split("|").map(Number);el.className="luz";el.style.cssText="left:"+q[0]/t*100+"%;top:"+q[1]/n*100+"%;width:"+q[2]/t*100+"%;height:"+q[3]/n*100+"%;border-radius:"+(q[4]/q[2]*100).toFixed(2)+"%/"+(q[4]/q[3]*100).toFixed(2)+"%"}else{var c=L.dataset.orig.split(",").map(Number),x0,y0,x1,y1,xs,ys;if(L.shape==="circle")x0=c[0]-c[2],y0=c[1]-c[2],x1=c[0]+c[2],y1=c[1]+c[2];else{xs=c.filter(function(w,j){return j%2===0}),ys=c.filter(function(w,j){return j%2===1}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys)}el.className="luz flota",el.textContent=k.split(" · ")[0],el._b=[x0,y0,x1,y1],el.style.left=(x0+x1)/2/t*100+"%",el.style.top=y0/n*100+"%"}r.appendChild(el),EQ[k]=el,q&&EB.push([q[0],q[1],q[0]+q[2],q[1]+q[3]])});var PF=function(el){var K=a.clientWidth/t;if(!K||!el._b)return;el.style.fontSize=Math.max(8.5,Math.min(14.5,15*K))+"px",el.style.padding=Math.max(1,2*K*1.4)+"px "+Math.max(5,10*K)+"px";var B=el._b,w=el.offsetWidth/K,h=el.offsetHeight/K,g=5/K,mx=(B[0]+B[2])/2,my=(B[1]+B[3])/2,C=[[mx,B[1]-g-h],[mx,B[3]+g],[B[0]-g-w/2,my-h/2],[B[2]+g+w/2,my-h/2],[mx,my-h/2]],P=null,PS=1e9;C.forEach(function(c,ci){var X=Math.min(Math.max(c[0],w/2+2),t-w/2-2),Y=Math.min(Math.max(c[1],1),n-h-1),S=Math.abs(Y-c[1])*w*3+ci;for(var j=0;j<EB.length;j++){var E=EB[j],ox=Math.min(X+w/2,E[2]+2)-Math.max(X-w/2,E[0]-2),oy=Math.min(Y+h,E[3]+2)-Math.max(Y,E[1]-2);ox>0&&oy>0&&(S+=ox*oy*4)}S<PS&&(PS=S,P=[X,Y])});el.style.left=P[0]/t*100+"%",el.style.top=P[1]/n*100+"%"},SV=function(k){k&&EQ[k]&&PF(EQ[k]);for(var j in EQ)EQ[j].classList.toggle("on",j===k)},d=function(){var L=a.clientWidth;if(!(!L||L===u)){u=L;var E=L/t;s.forEach(function(w){w.coords=w.dataset.orig.split(",").map(function(k){return Math.round(+k*E)}).join(",")})}},l=function(L){SV(L.alt)},v=function(){SV(null)};s.forEach(function(L){L.addEventListener("touchstart",function(){l(L)},{passive:!0}),L.addEventListener("click",function(ev){if(SM&&!L._sil&&!ev.defaultPrevented&&!/\?accion=/.test(L.getAttribute("href"))){ev.preventDefault(),L._sil=1,l(L),setTimeout(function(){location.href=L.href},280)}}),L.addEventListener("mouseenter",function(){l(L)}),L.addEventListener("focus",function(){l(L)}),L.addEventListener("mouseleave",v),L.addEventListener("blur",v)}),a.complete&&d(),a.addEventListener("load",d),addEventListener("resize",d),$||s.filter(function(L){return!L.hasAttribute("data-rotulo")}).forEach(function(L,E){var w=L.dataset.orig.split(",").map(Number),k=L.shape==="circle"?w[0]:(w[0]+w[2])/2,C=L.shape==="circle"?w[1]:(w[1]+w[3])/2;E<14&&r.insertAdjacentHTML("beforeend",'<i class="chispa ic-estrella" style="left:'+k/t*100+"%;top:"+C/n*100+"%;--r:"+(E*.37%2.4).toFixed(2)+'s"></i>')});var f=hr[U.dataset.clima];if(f&&_==="region"&&!$){for(var g='<div class="clima'+(f[3]==="sube"?" sube":"")+'" aria-hidden="true">',m=X("clima"+A),y=0;y<f[1];y++)g+='<i style="left:'+(m()*100).toFixed(1)+"%;--pc:"+f[0]+";--d:"+(f[2]*(.7+m()*.6)).toFixed(1)+"s;--r:-"+(m()*f[2]).toFixed(1)+"s;--vx:"+Math.round(m()*60-30)+"px;"+(U.dataset.clima==="lluvia"?"width:2px;height:14px;border-radius:1px;":"")+"transform:scale("+(.5+m()).toFixed(2)+')"></i>';r.insertAdjacentHTML("beforeend",g+"</div>")}if($ti&&x&&!(c.clasico.huevos||{})[$ti]){var j=X("huevo"+$ti+x);r.insertAdjacentHTML("beforeend",'<a class="huevo" href="'+$tp($ti)+'?accion=huevo" style="left:'+(6+j()*86).toFixed(1)+"%;top:"+(58+j()*30).toFixed(1)+'%" aria-label="Sorpresa escondida" title="¿Qué es esto?"></a>')}}})}S.huevo=function(a,e){if(!$ti)return["Aquí no hay nada escondido.",1];var t=c.clasico;t.huevos=t.huevos||{};if(t.huevos[$ti])return["Ya encontraste la sorpresa de esta tierra.",1];t.huevos[$ti]=Date.now(),c.coins+=3e3,fe(3,e);var n=$tc(t.huevos);return["¡Encontraste la sorpresa escondida de "+$tt[$ti]+"! Ganaste 3,000 Mitopuntos. Llevas "+n+" de "+Object.keys($tt).length+"."]},(function(){var a=S.pintar;S.pintar=function(r,o){var i=a(r,o);return i[1]||(c.clasico.ultPincel=r.get("pincel")),i};var e=S.platillo;S.platillo=function(r,o){var i=e(r,o);if(!i[1]){var s=T.get("mitopia_mordidas",{})||{},u=D();s[u]||(s={}),s[u]=s[u]||{},s[u][r.get("p")]=(s[u][r.get("p")]|0)+1,T.set("mitopia_mordidas",s)}return i};var t=S.cuidar;S.cuidar=function(r,o){var i=t(r,o);return i[1]||(i[3]={reac:r.get("tipo")}),i};var n=S.comer;S.comer=function(r,o){var i=n(r,o);return i[1]||(i[2]="criatura.html?i="+ +r.get("i"),i[3]={reac:"comer"}),i},he.pref=function(r){var o=ae();return r.has("letra")&&(o.letra=["normal","grande","enorme"].indexOf(r.get("letra"))>=0?r.get("letra"):"normal"),r.has("quieto")&&(o.quieto=r.getAll("quieto").indexOf("1")>=0),r.has("noche")&&(o.noche=["auto","si","no"].indexOf(r.get("noche"))>=0?r.get("noche"):"auto"),r.has("ahorro")&&(o.ahorro=r.getAll("ahorro").indexOf("1")>=0),T.set("mitopia_pref",o),["Preferencias guardadas en este dispositivo."]}})(),M.criatura=function(){var a=p("#criatura-dyn");if(a){if(!c.pets.length){a.innerHTML=ta();return}var e=xe(),t=c.pets[e],n=h.esp[t.species]||["?","",""],r=R.get("reac"),o=(h.per.filter(function(m){return m[0]===t.persona})[0]||["",""])[1],i=Math.max(0,Math.floor((Date.now()-(t.born||Date.now()))/864e5)),s=vn(t),u={acariciar:"love",comer:"eat",banar:"happy",jugar:"happy",descansar:"sleep"}[r],d=Ge(t)==="happy"&&!u,l=ka("criatura.html",e)+'<div class="dos"><div class="centro"><span class="retrato-vivo'+($?"":" respira")+'">'+ne(e,240,"Retrato de "+t.name,u?' data-expr="'+u+'"':d?' data-expr="normal"':"")+(d&&!$?ne(e,240,"",' class="parpadeo" data-expr="happy" aria-hidden="true"'):"")+'<span id="reacs"></span></span><h2 style="font:700 var(--t5) var(--red);margin:4px 0">'+b(t.name)+"</h2><p>"+(s.length?s.map(function(m){return'<span class="estado">'+N(m[0])+b(m[1])+"</span>"}).join(" "):'<span class="estado" style="background:#e1f3dc;border-color:#bfe2b5;color:#2f5f2a">'+N("feliz")+"está contenta</span>")+'</p></div><div class="caja"><h2>Datos</h2><div class="in"><p><b>Especie:</b> <a href="especies.html#'+b(t.species)+'">'+b(n[0])+"</a> ("+b(n[1])+")<br><b>Personalidad:</b> "+b(o)+"<br><b>Etapa:</b> "+zt(t)+(Je(t)<200?' <small class="nota">(crece con los días)</small>':"")+"<br><b>Días contigo:</b> "+i+"<br><b>Pintura:</b> "+(t.paint&&h.pin[t.paint]?b(h.pin[t.paint][0]):"colores originales")+"</p>"+$talentos().deCriatura(t)+pr(t)+"</div></div></div>";if(l+='<div class="caja"><h2>Cuidados</h2><div class="in fila" style="justify-content:center"><a class="btn rosa" href="criatura.html?accion=cuidar&tipo=acariciar&i='+e+'">'+N("corazon")+' Acariciar</a><a class="btn azul" href="criatura.html?accion=cuidar&tipo=banar&i='+e+'">'+N("gota")+' Bañar</a><a class="btn" href="criatura.html?accion=cuidar&tipo=descansar&i='+e+'">'+N("zzz")+' Siesta</a><a class="btn verde-b" href="criatura.html?accion=cuidar&tipo=jugar&i='+e+'">'+N("control")+' Jugar a la pelota</a><a class="btn" href="mochila.html?i='+e+'">'+N("comida")+" Darle de comer</a></div></div>",l+='<div class="caja"><h2>Más opciones</h2><div class="in"><form action="criatura.html" method="get" class="fila"><input type="hidden" name="accion" value="renombrar"><input type="hidden" name="i" value="'+e+'"><label for="nn">Nuevo nombre:</label><input id="nn" type="text" name="nombre" maxlength="20" value="'+b(t.name)+'" required><button class="chico azul">Cambiar nombre</button></form><p class="fila">'+(e!==c.active?'<a class="btn chico" href="criatura.html?accion=activa&i='+e+'">Que me acompañe</a>':'<span class="etiq">Te acompaña</span>')+'<a class="btn chico azul" href="fuente.html?i='+e+'">Piscina Arcoíris</a></p></div></div>',a.innerHTML=l,r&&!$){var v={acariciar:["corazon","#ff6fa5"],comer:["comida","#ff9f1c"],banar:["gota","#4dabf7"],jugar:["estrella","#ffd23f"],descansar:["zzz","#9b7bea"]}[r];if(v){for(var f="",g=0;g<7;g++)f+='<i class="reac ic ic-'+v[0]+'" style="--rc:'+v[1]+";--j:"+g+";--x:"+(g*34-100)+'px"></i>';p("#reacs").innerHTML=f}}}},(function(){var e=M.fuente;M.fuente=function(){e();var v=p("#fuente-dyn");if(!(!v||!c.pets.length)){var f=(h.pinc||{})[c.clasico.ultPincel]||"#6ec3ff";v.insertAdjacentHTML("afterbegin",'<svg class="fuente-svg" viewBox="0 0 280 150" role="img" aria-label="Piscina Arcoíris"><g stroke="#3b2416" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M140 30q-34 -26 -60 30M140 30q34 -26 60 30M140 30v40" fill="none" stroke="'+f+'" stroke-width="7"/><path d="M118 70h44v34h-44z" fill="#e9eef5"/><ellipse cx="140" cy="70" rx="34" ry="8" fill="'+f+'"/><path d="M20 104q0 40 120 40t120 -40z" fill="#e9eef5"/><ellipse cx="140" cy="104" rx="120" ry="18" fill="'+f+'"/><path d="M60 102q12 -6 24 0M190 106q12 -6 24 0" fill="none" stroke="#fff" stroke-width="3"/><circle cx="140" cy="24" r="8" fill="#ffd23f"/></g></svg><p class="centro nota">El agua toma el color del último pincel que usaste.</p>')}};var t=M.rueda;M.rueda=function(){t();var v=["estrella","estrella","comida","trofeo","triste","pincel","regalo","corazon"];O("#rueda>span").forEach(function(f,g){f.insertAdjacentHTML("afterbegin",N(v[g]||"estrella"))})};var n=M.adviento;M.adviento=function(){n();var v=p("#adviento-dyn .adviento");if(v){var f=z.createElement("div");f.className="casita",v.parentNode.insertBefore(f,v),f.appendChild(v)}};var r=M.records;M.records=function(){r();var v=p("#records-dyn");if(v){var f=te(),g={};for(var m in h.juegos){var y=null,j=null;for(var L in f){var E=T.get(me(L),null),w=E&&E.clasico&&$talentos().marcasDelSalon(E.clasico)[m];w&&(!y||w.p>y)&&(y=w.p,j=L)}j&&(g[j]=(g[j]|0)+1)}var k=Object.keys(g).sort(function(C,H){return g[H]-g[C]}).slice(0,3);v.insertAdjacentHTML("afterbegin",k.length?'<div class="podio">'+[1,0,2].filter(function(C){return k[C]}).map(function(C){return'<div class="p'+(C+1)+'">'+N("trofeo")+"<br>"+b(f[k[C]].nick)+"<br><small>"+g[k[C]]+" récord"+(g[k[C]]>1?"s":"")+"</small><i>"+(C+1)+"</i></div>"}).join("")+"</div>":Re("mono",4,"El podio está vacío. ¡Juega y sube al primer lugar!")),v.insertAdjacentHTML("afterbegin",$talentos().pestanasDelSalon())}};var o=M.platillo;M.platillo=function(){o();var v=p(".plato-wrap");if(v){for(var f=Math.min(9,((T.get("mitopia_mordidas",{})||{})[D()]||{})[A]|0),g=[[86,30],[2,36],[74,8],[12,10],[90,58],[-2,62],[44,-4],[60,2],[26,0]],m=0;m<f;m++)v.insertAdjacentHTML("beforeend",'<i class="mordida" style="left:'+g[m][0]+"%;top:"+g[m][1]+'%"></i>');f&&p("#platillo-dyn").insertAdjacentHTML("afterbegin",'<p class="centro nota">Hoy ya se llevaron '+f+" pedazo"+(f>1?"s":"")+" en este dispositivo.</p>")}};var i=M.region;M.region=function(){if(i(),ge){var v=p(".mapa img");v&&(v.srcset&&(v.srcset=v.getAttribute("srcset").replace(/(-480)?\.webp/g,"-n$1.webp")),v.src=v.getAttribute("src").replace(/\.webp$/,"-n.webp"))}var f=p("#region-dyn .azulito"),g=R.has("hablar")?+R.get("hablar"):-1;f&&g>=0&&f.insertAdjacentHTML("afterbegin",'<span class="ten" style="--ten:url(img/criaturas/t-r-'+A+".webp);--k:"+[0,2,1,3][g%4]+';width:96px;height:96px;margin:0;flex:none"></span>')};var s=M.juegos;M.juegos=function(){s()};var u=M.mando;M.mando=function(){if(u(),!!llave22()){var v=p("#mando-dyn"),f=te(),g=Object.keys(f),m=0,y=0,j=0;g.forEach(function(k){var C=T.get(me(k),null)||{};m+=C.coins|0,C.tienda&&y++,j+=(C.clasico&&C.clasico.visitas)|0});var L=T.get("mitopia_perf",{})||{},E=Object.keys(L).sort(function(k,C){return L[C][1]/L[C][0]-L[k][1]/L[k][0]}).slice(0,12),w=function(k,C,H){return'<div class="medidor"><i style="--v:'+Math.round(de(C/H,0,1)*100)+'"></i><b>'+q(C)+"</b>"+k+"</div>"};v.insertAdjacentHTML("afterbegin",'<div class="cabina"><div class="relojes">'+w("cuentas",g.length,20)+w("Mitopuntos en juego",m,1e7)+w("tiendas abiertas",y,Math.max(1,g.length))+w("páginas vistas",j,5e3)+'</div><div class="caja" style="margin-top:16px"><h2>Tiempos de carga medidos en este dispositivo</h2><div class="in">'+(E.length?'<table class="tabla" id="tiempos"><tr><th>Página</th><th>Visitas</th><th>Promedio</th><th>Más lenta</th></tr>'+E.map(function(k){return"<tr><td>"+b(k)+'</td><td class="n">'+L[k][0]+'</td><td class="n">'+Math.round(L[k][1]/L[k][0])+' ms</td><td class="n">'+Math.round(L[k][2])+" ms</td></tr>"}).join("")+"</table>":"<p>Aún no hay mediciones.</p>")+"</div></div></div>")}};var d=M.ajustes;M.ajustes=function(){d();var v=p("#ajustes-dyn");if(v){var f=ae(),g=f.noche||"auto";p("fieldset",v).insertAdjacentHTML("afterend",""),v.insertAdjacentHTML("afterbegin",'<fieldset><legend>Modo noche y datos</legend><form action="ajustes.html" method="get" class="fila"><input type="hidden" name="accion" value="pref"><label>Modo noche: <select name="noche"><option value="auto"'+(g==="auto"?" selected":"")+'>Automático (de 8 pm a 6 am)</option><option value="si"'+(g==="si"?" selected":"")+'>Siempre</option><option value="no"'+(g==="no"?" selected":"")+'>Nunca</option></select></label><input type="hidden" name="ahorro" value="0"><label><input type="checkbox" name="ahorro" value="1"'+(f.ahorro?" checked":"")+'> Ahorrar datos (sin fondos ilustrados)</label><button class="chico azul">Guardar</button></form></fieldset>')}};var l=M["tienda-editar"];M["tienda-editar"]=function(){l(),O("#tienda-editar-dyn input[name=diseno]").forEach(function(v){v.parentNode.insertAdjacentHTML("beforeend",'<a class="btn chico azul" href="tienda.html?prev='+v.value+'">Vista previa</a>')})}})(),M.donaciones=function(){var a=p("#donaciones-dyn");if(a){var e=T.get("mitopia_arbol",[])||[];if(T.raw("mitopia_arbol_dia")!==D()){for(var t=vt(),n=Object.keys(h.com).filter(function(l){return h.com[l][5]<=4e3}),r=0;r<4;r++)e.unshift({k:"com:"+Ee(n),de:Ee(t),t:Date.now()+r});e=e.slice(0,200),T.set("mitopia_arbol",e);try{localStorage.setItem("mitopia_arbol_dia",D())}catch(l){}}var o=(c.clasico.donTomadas[D()]||{}).n|0,i=[[44,8],[24,22],[64,20],[10,40],[38,36],[60,42],[82,38],[22,58],[50,56],[74,60]],s=e.filter(function(l){return ue(l.k).r}),u='<p class="centro">Puedes tomar hasta <b>5</b> objetos al día (llevas '+o+'). Lo que dones cuelga de las ramas para quien lo necesite.</p><div class="arbol-don">'+s.slice(0,10).map(function(l,v){return'<div class="cuelga" style="left:'+i[v][0]+"%;top:"+i[v][1]+"%;animation-delay:-"+v*.4+'s"><a href="donaciones.html?accion=tomar&t='+l.t+'" title="'+b(ce(l.k))+" · de "+b(l.de)+'" aria-label="Tomar '+b(ce(l.k))+'">'+Ae(l.k,48)+"</a></div>"}).join("")+"</div>";u+=s.length?'<div class="tarjetas">'+s.slice(0,48).map(function(l){return'<div class="tarjeta"><div class="marco-obj">'+Ae(l.k,76)+"</div><b>"+b(ce(l.k))+"</b><small>de "+b(l.de)+'</small><a class="btn chico verde-b" href="donaciones.html?accion=tomar&t='+l.t+'">Tomar</a></div>'}).join("")+"</div>":Re("plumas",2,"El árbol está vacío. ¡Sé la primera persona en donar!");var d=pt(c).slice(0,40);u+='<div class="caja"><h2>Donar algo de tu mochila</h2><div class="in">'+(d.length?'<div class="tarjetas">'+d.map(function(l){return'<div class="tarjeta"><div class="marco-obj">'+Ae(l[0],64)+"</div><b>"+b(ce(l[0]))+"</b><small>× "+l[1]+'</small><a class="btn chico rosa" data-confirma="¿Donar '+b(ce(l[0]))+'?" href="donaciones.html?accion=donar&k='+encodeURIComponent(l[0])+'">Donar</a></div>'}).join("")+"</div>":Re("nebulo",1,"Tu mochila está vacía."))+"</div></div>",a.innerHTML=u}},M.visitas=function(){var a=p("#visitas-dyn");if(a){var e=T.get("mitopia_visitas",[])||[],t=function(n){var r=Ea.filter(function(o){return o[0]===n})[0];return pa(r?r[2]:"pompon",0,40,";display:inline-block;vertical-align:middle")};a.innerHTML=(x?"<fieldset><legend>"+N("pluma")+' Firma el libro</legend><form action="visitas.html" method="get"><input type="hidden" name="accion" value="firmar"><textarea name="texto" maxlength="200" required placeholder="¡Saluda a quien use Mitopía en este dispositivo!"></textarea><button class="verde-b">Firmar</button></form></fieldset>':'<p><a href="entrar.html">Entra</a> para firmar el libro.</p>')+(e.length?'<div class="libro-abierto" id="libro">'+e.map(function(n){return"<article>"+t(n.a)+" <b>"+b(n.n)+"</b> escribió:<br>"+b(n.x)+"<br><small>"+new Date(n.t).toLocaleString("es-MX",{dateStyle:"short",timeStyle:"short"})+"</small>"+(He?' <a class="btn chico gris" href="visitas.html?accion=adm_borra_visita&t='+n.t+'">Borrar</a>':"")+"</article>"}).join("")+"</div>":Re("brotin",2,"Las páginas están en blanco. ¡Sé la primera persona en firmar!"))}};function bn(a){var e=R.get("prev");e&&h.temas["d-"+e]&&(a=e);var t=h.temas["d-"+a]||h.temas["d-clasica"],n="d-"+(h.temas["d-"+a]?a:"clasica");U.className=U.className.replace(/tema-(?!emb-)\S+/,"tema-"+n).replace(/dis-\S+/,"")+" dis-"+a;var r=z.getElementById("css-tema");return r&&(r.href=h.arch&&h.arch["t-"+n+".css"]||"t-"+n+".css"),O(".estandarte .cr").forEach(function(o){o.hidden=!t.b}),e&&se("Vista previa del diseño «"+t.n+"». Todavía no está guardado."),t}function gr(){if(h.__cat)return h.__cat;var a=function(e){for(var t in e.acc)h.mete(t,e.acc[t]);return h.bazar=e.bazar,h.mision=e.mision,h.idx=e.idx,h.pags=e.pags,!0};return h.__cat=gt("cat:"+h.ver).then(function(e){if(e&&typeof e=="string")try{return h.__catIdb=1,a(JSON.parse(e))}catch(t){}return new Promise(function(t){try{for(var n=atob(h.cat),r=new Uint8Array(n.length),o=0;o<n.length;o++)r[o]=n.charCodeAt(o);new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream("gzip"))).json().then(function(i){try{Ua("cat:"+h.ver,JSON.stringify(i))}catch(s){}t(a(i))}).catch(function(){t(!1)})}catch(i){t(!1)}})}),h.__cat}var Pe=null,br=0,na={},Xa=[];function yn(a,e){return new Promise(function(t){var n=function(){var i={};["acc","com","pin","esp","pag"].forEach(function(s){e!=="todo"&&e!==s||(i[s]=(h.idx[s]||[]).filter(function(u){return!a||u[1].indexOf(a)>=0}).map(function(u){return u[0]}))}),t(i)};try{if(!Pe){var r='var I;onmessage=function(e){var d=e.data;if(d.idx){I=d.idx;return}var o={};["acc","com","pin","esp","pag"].forEach(function(t){if(d.en!=="todo"&&d.en!==t)return;o[t]=(I[t]||[]).filter(function(x){return!d.q||x[1].indexOf(d.q)>=0}).map(function(x){return x[0]})});postMessage({id:d.id,o:o})}';Pe=new Worker(URL.createObjectURL(new Blob([r],{type:"text/javascript"}))),Pe.onmessage=function(i){var s=na[i.data.id];s&&(delete na[i.data.id],s(i.data.o))},Pe.onerror=function(){Pe=!1;for(var i in na)delete na[i];n()},Pe.postMessage({idx:h.idx})}if(Pe===!1)return n();var o=++br;na[o]=t,Pe.postMessage({id:o,q:a,en:e}),setTimeout(function(){na[o]&&(delete na[o],n())},1500)}catch(i){Pe=!1,n()}})}M.buscar=function(){var a=p("#buscar-dyn");if(a){var e=String(R.get("q")||"").trim(),t=R.get("en")||"todo",n=p("#q"),r=p("#en");if(n&&(n.value=e),r&&(r.value=t),U.classList.add("cur-lupa"),e.length<2&&t==="todo"){a.innerHTML='<p class="centro">Escribe al menos 2 letras. Por ejemplo: <a href="buscar.html?q=corona">corona</a>, <a href="buscar.html?q=pastel">pastel</a>, <a href="buscar.html?q=dorado">dorado</a>.</p>';return}a.innerHTML='<p class="centro"><span class="andar"></span><br>Buscando…</p>';var o=String(e).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(),i=performance.now();gr().then(function(s){if(!s){a.innerHTML='<div class="aviso mal">Este navegador no pudo abrir la base de datos.</div>';return}return yn(o,t).then(function(u){var d="",l=0,v=function(g,o){return $surtido.enlaces("acc",o)||(g==="g:arbol"?'<a href="misterio.html">Reliquia del misterio del Gran Árbol</a>':"Premio especial (explora, adviento o rueda)")},f=function(g,m,y){if(m&&(l+=m.length,!!m.length)){var j=Xa.length;Xa.push([m,y]),d+='<div class="caja"><h2>'+g+" ("+m.length+')</h2><div class="in"><table class="tabla fichas">'+m.slice(0,20).map(y).join("")+"</table>"+(m.length>20?'<p class="centro"><button type="button" class="chico azul mas-res" data-k="'+j+'" data-n="20">Ver 20 más (quedan '+(m.length-20)+")</button></p>":"")+"</div></div>"}};Xa.length=0,f("Accesorios",u.acc,function(g){var m=h.acc[g];return'<tr><td class="c">'+K("acc",g,40)+'</td><td><b><a href="'+$surtido.ficha("acc",g)+'">'+b(m[0])+"</a></b><br><small>"+b(ea(m[1]))+' · <span class="rz rz'+Ga(m[3])+'">'+b(m[3])+'</span></small></td><td class="n">'+(m[2]>0&&!m[5]?q(m[2])+" MP":"—")+"</td><td>"+v(m[6],g)+"</td></tr>"}),f("Comidas",u.com,function(g){var m=h.com[g];return'<tr><td class="c">'+K("com",g,40)+'</td><td><b><a href="'+$surtido.ficha("com",g)+'">'+b(m[0])+'</a></b></td><td class="n">'+q(m[5])+" MP</td><td>"+(h.platoDe&&h.platoDe[g]?'<a href="'+h.platoDe[g]+'.html">'+b(h.platos[h.platoDe[g]][0])+"</a> · "+$e[Ja(g).tier]:$surtido.enlaces("com",g)||"Premio especial")+"</td></tr>"}),f("Pinceles",u.pin,function(g){var m=h.pin[g];return'<tr><td class="c">'+K("pin",g,40)+'</td><td><b><a href="'+$surtido.ficha("pin",g)+'">'+b(m[0])+'</a></b></td><td class="n">'+q(m[1])+" MP</td><td>"+$surtido.enlaces("pin",g)+"</td></tr>"}),f("Especies",u.esp,function(g){return'<tr><td class="c">'+pa(g,0,40)+'</td><td><a href="especies.html#'+g+'">'+b(h.esp[g][0])+'</a></td><td colspan="2">'+b(h.esp[g][1])+"</td></tr>"}),f("Páginas",u.pag,function(g){var m=h.pags[g];return'<tr><td colspan="4"><a href="'+m[0]+'">'+b(m[1])+"</a></td></tr>"}),a.innerHTML='<p class="centro" id="buscar-res">'+q(l)+" resultado"+(l===1?"":"s")+(e?" para «<b>"+b(e)+"</b>»":"")+' <span class="nota">('+Math.round(performance.now()-i)+" ms)</span></p>"+(d||Re("pip",4,"No encontramos nada. Prueba con otra palabra.")),O(".mas-res",a).forEach(function(g){g.addEventListener("click",function(){var m=Xa[+g.dataset.k],y=+g.dataset.n,j=g.parentNode.previousElementSibling;j.insertAdjacentHTML("beforeend",m[0].slice(y,y+20).map(m[1]).join("")),y+=20,g.dataset.n=y,y>=m[0].length?g.parentNode.remove():g.textContent="Ver 20 más (quedan "+(m[0].length-y)+")"})})})})}};function yr(){var e=$alInstante.prepara;var n=O(".pags a").filter(function(i){return/Sig/.test(i.textContent)})[0];n&&Oe().then(function(){e(n.getAttribute("href"))}),z.addEventListener("visibilitychange",function(){Ue.classList.toggle("pausa",z.hidden)});var r=p(".estandarte");if(r&&!$&&matchMedia("(hover:hover)").matches){var o=!1;r.addEventListener("mousemove",function(i){o||(o=!0,requestAnimationFrame(function(){o=!1;var s=r.getBoundingClientRect();r.style.setProperty("--px",((i.clientX-s.left)/s.width*2-1).toFixed(3))}))},{passive:!0})}addEventListener("load",function(){setTimeout(function(){try{var i=performance.getEntriesByType("navigation")[0];if(!i||!i.loadEventEnd)return;var s=T.get("mitopia_perf",{})||{},u=(location.pathname.split("/").pop()||"index.html").replace(/-(\d+|[a-z]+-\d+)\.html$/,"-*.html").replace(/^(region|juego)-.*$/,"$1-*.html"),d=s[u]||[0,0,0];d[0]++,d[1]+=i.loadEventEnd,d[2]=Math.max(d[2],i.loadEventEnd),d[0]>500&&(d[1]=d[1]/d[0]*100,d[0]=100),s[u]=d,T.set("mitopia_perf",s)}catch(l){}},0)})}(function(){var a=M.banco;M.banco=function(){a();var e=p(".interior .pila");e&&c.banco&&e.style.setProperty("--lleno",Math.round(de(Math.log10(1+(c.banco.boveda|0)/100)*20,0,100))),e&&(e.title="Tus ahorros: "+q(c.banco.boveda|0)+" MP")}})(),(function(){["comprar","comer","cuidar","pintar","adoptar","explorar"].forEach(function(e){var t=S[e];t&&(S[e]=function(n,r){var o=t(n,r);try{o[1]||(c.clasico.ult={k:e==="cuidar"?n.get("tipo"):e,t:Date.now()})}catch(i){}return o})});var a=he.pref;he.pref=function(e){var t=a(e),n=ae();return["sonido","ambiente","comp"].forEach(function(r){e.has(r)&&(n[r]=e.getAll(r).indexOf("1")>=0)}),T.set("mitopia_pref",n),t}})();function jr(a){var e=new Date().getHours(),t=a.needs||{},n=c.clasico.ult,r=function(s){return s[Math.floor(Math.random()*s.length)]},o=(te()[x]||{}).nick||"";if(t.h<30)return r(["Tengo hambrita…","¿Vamos al mercado? Me ruge la panza.","Un tamalito no me caería mal."]);if(t.e<25)return r(["Se me cierran los ojos…","¿Una siestita?"]);if(t.l<25)return r(["Creo que ya me toca baño.","Huelo a aventura… y a lodo."]);if(t.f<30)return r(["¿Jugamos un ratito?","Hoy ando tristona. ¿Un apapacho?"]);if(n&&Date.now()-n.t<9e4){var i={comprar:["¡Qué bonito lo que compramos!","¡Estreno, estreno!"],comer:["¡Estaba riquísimo!","Panza llena, corazón contento."],acariciar:["Otra vez, otra vez.","Me gustan tus apapachos."],banar:["¡Quedé rechinando de limpia!"],jugar:["¡Otra ronda!","¡Qué divertido!"],descansar:["Qué rica siesta."],pintar:["¿Me veo bien con este color?"],adoptar:["¡Gracias por adoptarme!"],explorar:["¡Mira lo que encontramos!"]}[n.k];if(i)return r(i)}return _==="region"?r(["¡Qué lugar tan bonito!","Aquí huele distinto. Me gusta.","¿Buscamos la sorpresa escondida?"]):p(".interior")?r(["¿Qué vamos a llevar?","Solo estoy viendo… bueno, eso sí lo quiero."]):_==="juego"||_==="juegos"?r(["¡Yo quiero jugar!","Hoy sí rompemos el récord."]):e<6?r(["Es muy tarde… zzz"]):e<12?r(["¡Buenos días"+(o?", "+o:"")+"!","¿A dónde vamos hoy?"]):e<19?r(["¡Buenas tardes"+(o?", "+o:"")+"!","¿Damos una vuelta por el Centro de Mitopía?"]):r(["¡Buenas noches"+(o?", "+o:"")+"!","Mira cuántas estrellas."])}function Mr(){$companera()}(function(){var a=M.region;M.region=function(){a();var t=p(".mapa");t&&x&&c.pets.length&&!p(".en-escena",t)&&t.insertAdjacentHTML("beforeend",'<span class="en-escena" title="'+b(Y().name)+' te acompaña">'+ne("activa",96,Y().name+" en "+(h.reg[A]||[""])[0],' data-expr="happy"')+"</span>")};var e=M.ajustes;M.ajustes=function(){e();var t=p("#ajustes-dyn");if(t){var n=ae(),r=function(o,i){return'<input type="hidden" name="'+o+'" value="0"><label><input type="checkbox" name="'+o+'" value="1"'+((o==="ambiente"?n[o]===!0:n[o]!==!1)?" checked":"")+"> "+i+"</label>"};t.insertAdjacentHTML("afterbegin",'<fieldset><legend>Sonido y compañía</legend><form action="ajustes.html" method="get" class="fila"><input type="hidden" name="accion" value="pref">'+r("sonido","Sonidos de botones y compras")+r("ambiente","Ambiente de cada lugar")+r("comp","Que mi criatura me acompañe en todas las páginas")+'<button class="chico azul">Guardar</button></form><p class="nota">El sonido empieza con tu primer toque en cada página (los navegadores no dejan sonar antes).</p></fieldset>')}}})();var Ye={c:null,ok:function(){return ae().sonido!==!1},ctx:function(){if(this.c)return this.c;var a=window.AudioContext||window.webkitAudioContext;if(!a)return null;try{this.c=new a,this.m=this.c.createGain(),this.m.gain.value=.5,this.m.connect(this.c.destination)}catch(e){this.c=null}return this.c},nota:function(a,e,t,n,r){var o=this.ctx();if(o){var i=o.createOscillator(),s=o.createGain(),u=o.currentTime+(e||0);i.type=n||"sine",i.frequency.setValueAtTime(a,u),s.gain.setValueAtTime(0,u),s.gain.linearRampToValueAtTime(r||.12,u+.008),s.gain.exponentialRampToValueAtTime(8e-4,u+t),i.connect(s),s.connect(this.m),i.start(u),i.stop(u+t+.02)}},ruido:function(a,e,t,n,r){var o=this.ctx();if(!o)return null;for(var i=Math.floor(o.sampleRate*a),s=o.createBuffer(1,i,o.sampleRate),u=s.getChannelData(0),d=0;d<i;d++)u[d]=Math.random()*2-1;var l=o.createBufferSource(),v=o.createBiquadFilter(),f=o.createGain();return l.buffer=s,v.type=r||"bandpass",v.frequency.value=e,v.Q.value=t||1,f.gain.value=n||.05,l.connect(v),v.connect(f),f.connect(this.m),{s:l,f:v,g:f}},fx:function(a){if(!(!this.ok()||!this.ctx())){var e=this;if(a==="clic")e.nota(520,0,.05,"triangle",.07),e.nota(330,.012,.06,"square",.03);else if(a==="compra")[784,988,1175,1568].forEach(function(n,r){e.nota(n,r*.07,.35,"sine",.1)});else if(a==="moneda")e.nota(1319,0,.09,"square",.05),e.nota(1760,.07,.22,"square",.05);else if(a==="mal")e.nota(196,0,.16,"sawtooth",.05),e.nota(147,.1,.22,"sawtooth",.05);else if(a==="hoja"){var t=e.ruido(.16,2400,.7,.05,"highpass");t&&(t.g.gain.setValueAtTime(.05,e.c.currentTime),t.g.gain.exponentialRampToValueAtTime(.001,e.c.currentTime+.15),t.s.start())}else a==="hola"&&(e.nota(660,0,.1,"sine",.07),e.nota(880,.09,.16,"sine",.07))}},inicia:function(){var a=this,e=!1;try{window.MITOPIA_CLASICA&&(MITOPIA_CLASICA.son=a)}catch(n){}var t=function(n){if(!(e||!a.ctx())){e=!0;try{a.c.state==="suspended"&&a.c.resume()}catch(o){}if(a.ok())if(R.get("dlg")==="ok")a.fx("compra");else{var r=p("#aviso");r&&!r.hidden&&a.fx(r.classList.contains("mal")?"mal":/ganaste|mitopuntos/i.test(r.textContent)?"moneda":"hola")}}};["pointerdown","keydown"].forEach(function(n){addEventListener(n,t,{passive:!0,capture:!0})}),z.addEventListener("click",function(n){if(!(!a.ok()||!a.c)){var r=n.target.closest&&n.target.closest("a,button,.tarjeta,area");r&&a.fx(r.matches("a:not(.btn),area")?"hoja":"clic")}},!0),z.addEventListener("visibilitychange",function(){a.c&&a.m&&(a.m.gain.value=z.hidden?0:.5)})}},xr=ee;ee=function(){xr();try{Oe().then(function(){fr(x&&c?c.clasico.visitas:0)}),vr(),yr(),(/tema-(mercado|boutique|bazar|pinceles|banco)/.test(U.className)||_==="tienda"||_==="region")&&U.classList.add("cur-varita"),R.get("pz")&&Dt(),Mr(),ke(),Ye.inicia(),navigator.serviceWorker&&navigator.serviceWorker.controller&&Oe().then(function(){navigator.serviceWorker.controller.postMessage("llena")})}catch(a){console.error(a)}};var G=function(){return c&&c.clasico},pe=new Date,Qe=pe.getMonth();function ia(){return Qe<2||Qe===11?"invierno":Qe<5?"primavera":Qe<8?"verano":"otono"}var Lr=[[1,"Aprendiz"],[3,"Caminante"],[6,"Trotamundos"],[10,"Amistad del Gran Árbol"],[16,"Leyenda de Mitopía"]];function Za(){var a="Aprendiz";return Lr.forEach(function(e){c.level>=e[0]&&(a=e[1])}),a}function W(a){var e=G();if(!(!e||!a)){e.diario=e.diario||[];var t=D(),n=e.diario[e.diario.length-1];n&&n[0]===t?n[1].length<4&&n[1].indexOf(a)<0&&n[1].push(a):e.diario.push([t,[a]]),e.diario.length>30&&e.diario.shift()}}(function(){var a={comprar:"Fuimos de compras.",comer:"Comí algo rico.",pintar:"Estrené color en la Piscina Arcoíris.",adoptar:"Llegué a mi nuevo hogar.",explorar:function(){return"Exploramos "+((h.reg[A]||[""])[0]||"una región")+"."},huevo:function(){return"¡Encontramos una sorpresa escondida en "+($tt[$ti]||"Mitopía")+"!"}};Object.keys(a).forEach(function(r){var o=S[r];o&&(S[r]=function(i,s){var u=o(i,s);try{u[1]||W(typeof a[r]=="function"?a[r]():a[r])}catch(d){}return u})});var e=S.cuidar;S.cuidar=function(r,o){var i=e(r,o);try{i[1]||W({acariciar:"Me apapacharon.",banar:"Me dieron un baño.",descansar:"Dormí una siesta.",jugar:"Jugamos a la pelota."}[r.get("tipo")])}catch(s){}return i};var t=S.huevo;S.huevo=function(r,o){var i=t(r,o);try{var s=G();!i[1]&&$tc(s.huevos)>=Object.keys($tt).length&&!s.vitrina&&(s.vitrina=Date.now(),c.coins+=5e4,i[0]+=" ¡Completaste la vitrina de las 9 sorpresas! Premio: 50,000 Mitopuntos.")}catch(u){}return i};var n=he.pref;he.pref=function(r){var o=n(r),i=ae();return r.has("dens")&&(i.dens=["comoda","compacta","lista"].indexOf(r.get("dens"))>=0?r.get("dens"):"comoda"),r.has("contraste")&&(i.contraste=r.getAll("contraste").indexOf("1")>=0),T.set("mitopia_pref",i),o}})();function wr(){var a=G();if(!a||!$ti)return 0;a.visTie=a.visTie||{},a.visTieD=a.visTieD||{};if(a.visTieD[$ti]!==D()){a.visTieD[$ti]=D(),a.visTie[$ti]=(a.visTie[$ti]|0)+1,a.visTieF=a.visTieF||{},a.visTieF[$ti]||(a.visTieF[$ti]=D());var e=a.estampas=a.estampas||{},t=e[$ti]=e[$ti]||[],n=[1,2,3,4].filter(function(r){return t.indexOf(r)<0});n.length&&($te=n[Math.floor(Math.random()*n.length)],t.push($te))}return a.visTie[$ti]}function $a(){var a=G(),e=$tc(a.visTie),t=$tc(a.huevos),n=$juegosDelSalonCon(a.records);return[["Primer hogar","Adopta a tu primera criatura",c.pets.length>=1,"corazon"],["Familia grande","Cuida a 3 criaturas",c.pets.length>=3,"huella"],["Primeros pasos","Visita 5 tierras",e>=5,"mapa"],["Vuelta al mundo","Visita las 9 tierras",e>=9,"isla"],["Buen ojo","Encuentra 3 sorpresas escondidas",t>=3,"lupa"],["Vitrina completa","Encuentra las 9 sorpresas",t>=9,"estrella"],["A jugar","Juega 5 juegos distintos",n>=5,"control"],["Salón de la fama","Juega los 27 juegos",n>=27,"trofeo"],["Comerciante","Abre tu tienda",!!c.tienda,"tienda"],["Ahorro","Guarda 100,000 Mitopuntos en el banco",(c.banco&&c.banco.boveda|0)>=1e5,"banco"],["Constancia","Visita Mitopía 100 veces",(a.visitas|0)>=100,"calendario"],["Nivel 10","Llega al nivel 10",c.level>=10,"trofeo"]]}M.pasaporte=function(){var a=p("#pasaporte-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"ver tu pasaporte");return}var e=G(),t=e.visTie||{},n=e.visTieF||{},r=Object.keys($tt),o=$tc(t),i=$tc(e.huevos),s=$a();a.innerHTML='<div class="pasaporte"><div class="pas-cab">'+N("isla","g")+"<div><b>"+b((te()[x]||{}).nick||"")+"</b><br><small>"+b(Za())+" · nivel "+c.level+"</small></div></div><h2>Sellos de tierras <small>("+o+" de "+r.length+')</small></h2><div class="sellos">'+r.map(function(u,d){return t[u]?'<a class="sello" href="'+$tp(u)+'" style="--g:'+(d*37%21-10)+"deg;--c:var(--p-"+["rosa","cielo","menta","mandarina","uva","turquesa","coral"][d%7]+')">'+$escudo(u,56)+"<b>"+b($tt[u])+"</b><small>"+b(n[u]||"")+" · "+t[u]+(t[u]>1?" visitas":" visita")+"</small></a>":'<span class="sello vacio-s">'+$escudo(u,56)+'<b>?</b><small>sin visitar</small></span>'}).join("")+"</div><h2>Vitrina de sorpresas <small>("+i+" de "+r.length+')</small></h2><div class="vitrina-s">'+r.map(function(u){return'<span class="'+(e.huevos&&e.huevos[u]?"hay":"")+'" title="'+b($tt[u])+(e.huevos&&e.huevos[u]?": encontrada":": aún escondida")+'">'+N("estrella")+"</span>"}).join("")+"</div>"+(e.vitrina?'<p class="verde"><b>¡Vitrina completa!</b> Ganaste el premio de 50,000 Mitopuntos.</p>':'<p class="nota">Hay una sorpresa escondida en cada tierra. Al completar las 9 hay un premio de 50,000 Mitopuntos.</p>')+"<h2>Medallas <small>("+s.filter(function(u){return u[2]}).length+" de "+s.length+')</small></h2><div class="medallas">'+s.map(function(u){return'<div class="medalla'+(u[2]?" ganada":"")+'">'+N(u[3],"g")+"<b>"+u[0]+"</b><small>"+u[1]+"</small></div>"}).join("")+"</div></div>"}},(function(){var a=M.criatura;M.criatura=function(){a();var i=p("#criatura-dyn");if(!(!i||!c.pets.length)){var s=xe(),u=c.pets[s],d=G(),l=Je(u),v=l<60?0:l<200?1:2;if(u.born){var f=new Date(u.born),g=pe.getFullYear();if(f.getMonth()===pe.getMonth()&&f.getDate()===pe.getDate()&&g>f.getFullYear()){d.cumple=d.cumple||{};var m=(u.name||s)+"|"+u.born;d.cumple[m]!==g&&(d.cumple[m]=g,c.coins+=1e4,W("¡Hoy fue mi cumpleaños de adopción!"),Le(),qe(),se("¡Hoy "+u.name+" cumple "+(g-f.getFullYear())+(g-f.getFullYear()>1?" años":" año")+" contigo! Regalo: 10,000 Mitopuntos."),Dt()),i.insertAdjacentHTML("afterbegin",'<p class="cumple">'+N("pastel","g")+" ¡Feliz cumpleaños de adopción, "+b(u.name)+"!</p>")}}var y=(d.diario||[]).slice(-7).reverse();i.insertAdjacentHTML("beforeend",'<div class="dos"><div class="caja"><h2>Crecimiento</h2><div class="in"><div class="regla" role="img" aria-label="Etapa: '+zt(u)+'">'+["Bebé","Joven","Adulta"].map(function(j,L){return'<span class="'+(L===v?"aqui":L<v?"ya":"")+'" style="--h:'+(40+L*24)+'px"><i></i>'+j+"</span>"}).join("")+'</div><p class="nota">Bebé los 2 primeros días, joven hasta el sexto y adulta después.</p></div></div><div class="caja"><h2>Diario de '+b(u.name)+'</h2><div class="in diario">'+(y.length?y.map(function(j){return"<p><b>"+b(j[0])+"</b> "+j[1].map(b).join(" ")+"</p>"}).join(""):'<p class="nota">Todavía no hay nada escrito. Lo que hagan juntas se anota aquí solo.</p>')+"</div></div></div>")}};var e=M.region;M.region=function(){e();var i=wr(),s=p("#region-dyn"),u=p(".mapa");if(!(!i||!s)){var d=(h.reg[A]||["",""])[1],l=Za(),v=i===1?"¡Bienvenida a nuestra tierra! Soy "+d+". Mira todo con calma.":i<5?"¡Qué gusto verte otra vez por aquí!":i<20?"¡"+l+"! Ya eres de casa: es tu visita número "+i+".":"¡"+l+"! "+i+" visitas… aquí ya te guardamos tu lugar.";s.insertAdjacentHTML("afterbegin",'<p class="saludo-hab">'+N("pluma")+" <b>"+b(d)+":</b> «"+b(v)+"»</p>"),u&&!$&&u.insertAdjacentHTML("beforeend",'<i class="ave a1"></i><i class="ave a2"></i>'),u&&x&&u.insertAdjacentHTML("afterend",'<p class="centro"><button type="button" class="chico azul" id="postal">'+N("cuadro")+" Guardar postal con "+b(Y()?Y().name:"tu criatura")+"</button></p>");var f=p("#postal");f&&f.addEventListener("click",Er);var g=(G().explora||{})[D()];u&&g&&u.classList.add("explorada")}};var t=M.records;M.records=function(){t();var i=p("#records-dyn");!i||!x||!c.pets.length||(i.insertAdjacentHTML("beforeend",'<div class="caja"><h2>Retratos del salón</h2><div class="in galeria-fama">'+c.pets.map(function(s,u){return'<figure class="marco-fama">'+ne(u,96,"Retrato de "+s.name,' data-expr="happy"')+"<figcaption>"+b(s.name)+"</figcaption></figure>"}).join("")+"</div></div>"),ke())};var n=M.ajustes;M.ajustes=function(){n();var i=p("#ajustes-dyn");if(i){var s=ae(),u=s.dens||"comoda";i.insertAdjacentHTML("afterbegin",'<fieldset><legend>Vista</legend><form action="ajustes.html" method="get" class="fila"><input type="hidden" name="accion" value="pref"><label>Tarjetas: <select name="dens">'+[["comoda","Cómodas"],["compacta","Compactas"],["lista","En lista"]].map(function(d){return'<option value="'+d[0]+'"'+(u===d[0]?" selected":"")+">"+d[1]+"</option>"}).join("")+'</select></label><input type="hidden" name="contraste" value="0"><label><input type="checkbox" name="contraste" value="1"'+(s.contraste?" checked":"")+'> Alto contraste</label><button class="chico azul">Guardar</button></form></fieldset>')}};var r=M.pinceles;r&&(M.pinceles=function(){r(),jn()});var o=M.mando;M.mando=function(){if(o(),!!He){var i=p(".cabina");if(i){var s=T.get("mitopia_vit",{})||{},u=Object.keys(s).sort(function(d,l){return s[l][1]/s[l][0]-s[d][1]/s[d][0]}).slice(0,12);i.insertAdjacentHTML("beforeend",'<div class="caja" style="margin-top:16px"><h2>Lo que siente quien juega (medido en este dispositivo)</h2><div class="in">'+(u.length?'<table class="tabla" id="vitales"><tr><th>Página</th><th>Visitas</th><th>Pintado principal</th><th>Saltos de diseño</th></tr>'+u.map(function(d){return"<tr><td>"+b(d)+'</td><td class="n">'+s[d][0]+'</td><td class="n">'+Math.round(s[d][1]/s[d][0])+' ms</td><td class="n">'+(s[d][2]/s[d][0]).toFixed(3)+"</td></tr>"}).join("")+'</table><p class="nota">Pintado principal: cuándo aparece lo más grande de la página (bueno: menos de 2,500 ms). Saltos: cuánto se mueve el contenido solo (bueno: menos de 0.1).</p>':"<p>Aún no hay mediciones.</p>")+"</div></div>")}}}})();function jn(){O(".tarjeta[data-t=pin]").forEach(function(a){var e=(h.pinc||{})[a.dataset.id];e&&!p(".trazo",a)&&a.insertAdjacentHTML("beforeend",'<span class="trazo" style="--c:'+e+'" title="Color del pincel"></span>')})}function Er(){var a=p(".mapa img[usemap]"),e=p(".en-escena img");if(a){var t=z.createElement("canvas");t.width=860,t.height=500;var n=t.getContext("2d");n.fillStyle="#fff8e6",n.fillRect(0,0,860,500);try{n.drawImage(a,10,10,840,420),e&&e.complete&&e.naturalWidth&&n.drawImage(e,70,270,150,150),n.strokeStyle="#3b2416",n.lineWidth=3,n.strokeRect(10,10,840,420),n.fillStyle="#3b2416",n.font="600 26px Fredoka, sans-serif",n.fillText("Saludos desde "+(h.reg[A]||[""])[0],24,468),n.font="16px Fredoka, sans-serif",n.fillText((Y()?Y().name+" · ":"")+D()+" · Mitopía",24,490),t.toBlob(function(r){if(!r)return se("No se pudo crear la postal.",!0);var o=z.createElement("a");o.href=URL.createObjectURL(r),o.download="postal-"+A+".png",U.appendChild(o),o.click(),o.remove(),W("Mandamos una postal."),Le(),se("Postal guardada: postal-"+A+".png")},"image/png")}catch(r){se("Este navegador no dejó crear la postal.",!0)}}}function Tr(){if(_==="mapa"){var a=p(".mapa img[usemap]"),e=p(".mapa");if(!(!a||!e)){var t=+a.dataset.w,n=+a.getAttribute("height"),r=G()&&G().visReg||{};O("map area").forEach(function(o){var i=/region-([\w-]+)\.html/.exec(o.getAttribute("href")||"");if(i){var s=(o.dataset.orig||o.coords).split(",").map(Number),u=o.shape==="circle"?s[0]:(s[0]+s[2])/2,d=o.shape==="circle"?s[1]:(s[1]+s[3])/2;x&&!r[i[1]]&&e.insertAdjacentHTML("beforeend",'<i class="niebla" style="left:'+u/t*100+"%;top:"+d/n*100+'%"></i>'),o.addEventListener("click",function(l){if(!($||l.ctrlKey||l.metaKey||e.querySelector(".barco"))){l.preventDefault();var v=z.createElement("i");v.className="barco",v.style.left="50%",v.style.top="52%",e.appendChild(v),requestAnimationFrame(function(){v.style.left=u/t*100+"%",v.style.top=d/n*100+"%"}),setTimeout(function(){location.href=o.href},650)}})}})}}}function Mn(){if(_==="isla"){var a=p(".mapa img[usemap]"),e=p(".mapa");if(!(!a||!e)){var t=+a.dataset.w,n=+a.getAttribute("height"),r=pe.getHours(),o=Date.now()%(6*36e5)<36e5;O("map area").forEach(function(i){var s=i.getAttribute("href");if(/^(mercado|boutique|bazar|pinceles|banco)\.html/.test(s)){var u=(i.dataset.orig||i.coords).split(",").map(Number),d=s==="banco.html"?r>=8&&r<20?"Abierto":"Cajero 24 h":s==="bazar.html"&&!Ia()?"Hoy no vino":o?"¡Llegó mercancía!":"Abierto";e.insertAdjacentHTML("beforeend",'<span class="estado-t'+(/mercancía/.test(d)?" nuevo":"")+'" style="left:'+(u[0]+u[2])/2/t*100+"%;top:"+u[3]/n*100+'%">'+d+"</span>")}}),$||e.insertAdjacentHTML("beforeend",'<i class="barquito"></i><i class="nube-i n1"></i><i class="nube-i n2"></i>')}}}var xn=[["01-06","la Rosca de Reyes"],["02-14","el Día del Cariño"],["03-21","la llegada de la primavera"],["06-21","la noche más corta"],["08-12","la lluvia de estrellas"],["09-16","las fiestas patrias"],["11-02","el Día de Muertos"],["12-24","la Nochebuena"]];function Cr(){if(_==="portada"){var a=p("#heraldo-tuyo .in");if(!(!x||!c||!a)){var e=G(),n=Y(),r=[],o=("0"+(Qe+1)).slice(-2)+"-"+("0"+pe.getDate()).slice(-2);r.push("En Mitopía es <b>"+{invierno:"invierno",primavera:"primavera",verano:"verano",otono:"otoño"}[ia()]+"</b>."),n&&r.push("<b>"+b(n.name)+"</b> es "+zt(n).toLowerCase()+" y "+(Ge(n)==="happy"?"está contenta":vn(n).map(function(d){return d[1]}).join(" y "))+".");var i=$juegosDelSalonCon(e.records);i&&r.push("Llevas récord en <b>"+i+"</b> de 27 juegos."),c.tienda&&r.push("Tu tienda tiene <b>"+q(c.tienda.caja|0)+" MP</b> en la caja.");var s=$tc(e.huevos);r.push("Sorpresas encontradas: <b>"+s+"</b> de "+Object.keys($tt).length+'. <a href="pasaporte.html">Ver tu pasaporte</a>.');var u=xn.map(function(d){var l=new Date(pe.getFullYear(),+d[0].slice(0,2)-1,+d[0].slice(3));return d[0]<o&&l.setFullYear(l.getFullYear()+1),[Math.round((l-new Date(pe.getFullYear(),Qe,pe.getDate()))/864e5),d[1]]}).sort(function(d,l){return d[0]-l[0]})[0];r.push(u[0]===0?"¡Hoy es <b>"+u[1]+"</b>!":"Faltan <b>"+u[0]+"</b> días para "+u[1]+"."),a.innerHTML="<ul>"+r.map(function(d){return"<li>"+d+"</li>"}).join("")+"</ul>"}}}function Ar(){$barraDeAbajo()}function kr(){var a=p(".titulo-pag h1"),e=p(".titulo-pag .volver");if(!(!a||p(".migas")||_==="portada")){var t=e?e.getAttribute("href"):"index.html",n={"index.html":"Inicio","mapa.html":"Mapa","isla.html":"Centro de Mitopía","boutique.html":"Tienda de Magia","juegos.html":"Juegos","regiones.html":"Regiones","comedor.html":"Comedor"}[t]||"";p(".titulo-pag").insertAdjacentHTML("beforebegin",'<nav class="migas" aria-label="Dónde estás"><a href="index.html">Inicio</a>'+(n&&t!=="index.html"?'<i></i><a href="'+t+'">'+n+"</a>":"")+'<i></i><span aria-current="page">'+b(a.textContent)+"</span></nav>")}}function zr(){var a=z.createElement("div");a.id="globito",a.setAttribute("role","tooltip"),a.hidden=!0,U.appendChild(a);var e=null,t=function(r){var o=r.target.closest&&r.target.closest("[title],[data-ayuda]");if(!(!o||o.closest("#comp"))){o.title&&(o.dataset.ayuda=o.title,o.removeAttribute("title"));var i=o.dataset.ayuda;if(i){e=o,a.textContent=i,a.hidden=!1;var s=o.getBoundingClientRect(),u=a.offsetWidth;a.style.left=Math.max(4,Math.min(innerWidth-u-4,s.left+s.width/2-u/2))+"px",a.style.top=(s.top>48?s.top-a.offsetHeight-8:s.bottom+8)+scrollY+"px"}}},n=function(r){e&&(!r.relatedTarget||!e.contains(r.relatedTarget))&&(a.hidden=!0,e=null)};z.addEventListener("mouseover",t,{passive:!0}),z.addEventListener("focusin",t),z.addEventListener("mouseout",n,{passive:!0}),z.addEventListener("focusout",n),addEventListener("scroll",function(){a.hidden=!0},{passive:!0})}function Dr(){var a=p('#jugador a.pildora[href="banco.html"]'),e=a&&a.lastChild;if(!(!e||e.nodeType!==3||$||!x)){var t=+sessionStorage.getItem("mitopia_mon_"+x),n=c.coins;if(sessionStorage.setItem("mitopia_mon_"+x,n),!sessionStorage.getItem("mitopia_mon0_"+x)){sessionStorage.setItem("mitopia_mon0_"+x,1);return}if(!(isNaN(t)||t===n)){var r=performance.now(),o=function(i){var s=Math.min(1,(i-r)/600);e.textContent=q(Math.round(t+(n-t)*s)),s<1&&requestAnimationFrame(o)};a.classList.add(n>t?"sube":"baja"),requestAnimationFrame(o)}}}function Hr(){try{var a=0,e=0;new PerformanceObserver(function(r){r.getEntries().forEach(function(o){a=o.startTime})}).observe({type:"largest-contentful-paint",buffered:!0}),new PerformanceObserver(function(r){r.getEntries().forEach(function(o){o.hadRecentInput||(e+=o.value)})}).observe({type:"layout-shift",buffered:!0});var t=!1,n=function(){if(!(t||!a)){t=!0;var r=T.get("mitopia_vit",{})||{},o=(location.pathname.split("/").pop()||"index.html").replace(/-(\d+|[a-z]+-\d+)\.html$/,"-*.html").replace(/^(region|juego)-.*$/,"$1-*.html"),i=r[o]||[0,0,0];i[0]++,i[1]+=a,i[2]+=e,i[0]>300&&(i[1]=i[1]/i[0]*100,i[2]=i[2]/i[0]*100,i[0]=100),r[o]=i,T.set("mitopia_vit",r),window.__vit=[a,e]}};z.addEventListener("visibilitychange",function(){z.hidden&&n()}),addEventListener("pagehide",n),setTimeout(n,4e3)}catch(r){}}function Sr(){var a=navigator.serviceWorker;!a||!a.controller||a.addEventListener("controllerchange",$versionNueva)}(function(){var a=va;va=function(e,t){a(e,t);try{var n=p(".interior .dice b"),r=O(".dlg .dlg-cuerpo").pop();if(r&&r.classList.add("comprado"),!n||!r)return;var o=X("voz"+t),i=function(u){return u[Math.floor(o()*u.length)]},s=i(e==="com"?["Recién hecho, para que se lo coma calientito.","De eso ya casi no me queda, ¡buen ojo!","Vuelva pronto, que mañana hay más."]:e==="pin"?["Con ese color va a deslumbrar.","Una sola pasada y queda parejito."]:["Buena pieza: de las que todos quieren en un trueque.","Ese me gustaba para mí… pero ya es suyo.","¡Pieza de colección! Cuídela, que luego vale más."]);r.insertAdjacentHTML("beforeend",'<p class="voz"><b>'+b(n.textContent)+":</b> «"+s+"»</p>")}catch(u){}}})();function qr(){var a=p(".interior"),e=O(".tarjeta.comprable[data-rz]:not(.agotado)");if(!(!a||!e.length||p(".vitrina-dia"))){var t=e.slice().sort(function(n,r){return r.dataset.rz-n.dataset.rz||(n.dataset.id<r.dataset.id?-1:1)})[0];+t.dataset.rz<2||(a.insertAdjacentHTML("beforeend",'<a href="#" class="vitrina-dia" title="El más raro de hoy: '+b(t.dataset.n)+'"><small>Lo más raro de hoy</small>'+Hn(t,64)+"</a>"),p(".vitrina-dia").addEventListener("click",function(n){n.preventDefault(),t.click()}))}}function _r(){if(!(_!=="especies"||p(".lomos"))){var a=p("#contenido .mitpets245, #contenido table, #contenido .tabla");if(a){var e=["rosa","cielo","menta","mandarina","uva","turquesa","coral","lavanda","sol","lima","anil"];a.insertAdjacentHTML("beforebegin",'<nav class="lomos" aria-label="Especies">'+Object.keys(h.esp).map(function(n,r){return'<a href="#'+n+'" style="--c:var(--p-'+e[r%e.length]+");--h:"+(92+r*29%34)+'px"><span>'+b(h.esp[n][0])+"</span></a>"}).join("")+"</nav>");var t=p("#imprime");t&&t.addEventListener("click",function(){print()})}}}yn=function(a,e){var t={},n=a.split(/[^a-z0-9]+/).filter(function(r){return r.length>1});return["acc","com","pin","esp","pag"].forEach(function(r){if(!(e!=="todo"&&e!==r)){var o=h.idx[r]||[];if(!a){t[r]=o.map(function(y){return y[0]});return}h.pre=h.pre||{};var i=h.pre[r];if(!i){var s={};o.forEach(function(y,j){(y[1].match(/[a-z0-9]{2,}/g)||[]).forEach(function(L){(s[L]=s[L]||[]).indexOf(j)<0&&s[L].push(j)})}),i=h.pre[r]=Object.keys(s).sort().map(function(y){return[y,s[y]]})}if(!a){t[r]=o.map(function(y){return y[0]});return}var u={},d=[];if(n.length){for(var l=n[0],v=0,f=i.length;v<f;){var g=v+f>>1;i[g][0]<l?v=g+1:f=g}for(;v<i.length&&i[v][0].lastIndexOf(l,0)===0;v++)i[v][1].forEach(function(y){!u[y]&&n.every(function(j){return o[y][1].indexOf(j)>=0})&&(u[y]=1,d.push(o[y][0]))})}for(var m=0;m<o.length;m++)!u[m]&&o[m][1].indexOf(a)>=0&&d.push(o[m][0]);t[r]=d}}),Promise.resolve(t)},z.addEventListener("click",function(a){if(navigator.vibrate&&ae().sonido!==!1&&a.target.closest&&a.target.closest(".dlg button,.dlg .btn,.comprable,.btn.verde-b"))try{navigator.vibrate(18)}catch(e){}},{passive:!0});var Or=ee;ee=function(){Or();try{Ue.classList.add("est-"+ia());var t=p("#jugador .quien small");t&&x&&t.insertAdjacentHTML("afterbegin",'<span class="titulo-j">'+b(Za())+"</span> · ");if(ge){var r=z.querySelector("link[rel=icon]");r&&(r.href="icon-noche.png")}Tr(),Mn(),kr(),Ar(),_r(),qr(),_==="pinceles"&&jn(),Cr(),Oe().then(function(){zr(),Dr(),Hr(),Sr()})}catch(o){console.error(o)}};var oa={arrecife:1,caracolas:1,turquesa:1,errante:1,estanque:1,pantano:1,selva:1,nieve:1,polonorte:1},Ln={bosque:1,hadas:1,jade:1,bruma:1,sabana:1,faroles:1,arcoiris:1};function qt(){var a=(h.mision||[]).filter(function(t){return c.owned.indexOf(t)<0});if(!a.length)return null;var e=a[Math.floor(Math.random()*a.length)];return c.owned.push(e),h.acc&&h.acc[e]?h.acc[e][0]:"un objeto de colección"}function ye(a,sirve){var e=Object.keys(h.com).filter(function(t){return(!sirve||sirve(t))&&!(h.platoDe&&h.platoDe[t])&&!{ambrosia:1,nectar:1,pz_omelette_oro:1,pz_gelatina_oro:1,pz_sopa_luna:1,pz_pan_oro:1}[t]});return e[Math.floor((a||Math.random)()*e.length)]}S.pescar=function(){if(_!=="region"||!(oa[A]||Ln[A]))return["Aquí no hay dónde pescar ni recolectar.",1];var a=oe("explora"),e="pesca:"+A,t=oa[A];if(a[e])return[(t?"Ya pescaste":"Ya recolectaste")+" aquí hoy. Mañana habrá más.",1];a[e]=1;var n=Math.random(),r=c.clasico;if(r.pescas=(r.pescas|0)+1,n<.06){var o=qt();if(o)return W(t?"¡Pescamos un tesoro!":"¡Hallamos un tesoro entre las hojas!"),["¡Hallazgo raro! "+(t?"En el anzuelo venía ":"Entre las hojas estaba ")+o+"."]}if(n<.5){var i=ye();return c.inv[i]=(c.inv[i]|0)+1,W(t?"Fuimos de pesca.":"Salimos a recolectar."),[(t?"¡Picó! Sacaste ":"Encontraste ")+h.com[i][0]+". Ya está en tu mochila."]}var s=1500+Math.floor(Math.random()*5e3);return c.coins+=s,[(t?"El anzuelo trajo una bolsita con ":"Bajo una piedra había ")+q(s)+" Mitopuntos."]},S.recado=function(){if(_!=="region")return["Los recados se piden en las regiones.",1];var a=c.clasico;if(a.recado&&a.recado.d===D()&&!a.recado.ok)return["Ya llevas un recado: entrégalo primero en "+h.reg[a.recado.a][0]+".",1];var e=a.recado&&a.recado.d===D()?a.recado.n|0:0;if(e>=3)return["Por hoy ya no hay más recados. ¡Gracias por la ayuda!",1];var t=Object.keys(h.reg).filter(function(r){return r!==A}),n=t[Math.floor(X("recado"+D()+A+e)()*t.length)];return a.recado={d:D(),de:A,a:n,n:e},["Llevas un recado de "+h.reg[A][1]+" para "+h.reg[n][1]+", en "+h.reg[n][0]+"."]},S.encargo=function(a){var e=c.clasico,t=wn(a.get("t")||_);if(!t)return["Hoy no hay encargo aquí.",1];if(e.encargos=e.encargos||{},e.encargos[t.k])return["Ya entregaste el encargo de hoy.",1];if(!(c.inv[t.id]>0))return["No tienes "+h.com[t.id][0]+" en tu mochila.",1];c.inv[t.id]--,e.encargos[t.k]=1;var n=qt();return n?(W("Cumplimos un encargo."),["¡Justo lo que necesitaba! A cambio te regalo "+n+", que no se vende en ninguna tienda."]):(c.coins+=15e3,["¡Gracias! Como ya tienes toda la colección, te doy 15,000 Mitopuntos."])},S.ambulante=function(a){var e=En();if(!e||String(a.get("v"))!==String(e.v))return["El vendedor ambulante ya se fue. Volverá cuando menos lo esperes.",1];var t=c.clasico;return t.ambu===e.v?["Ya le compraste en esta visita.",1]:c.coins<e.p?["Te faltan Mitopuntos para esa oferta.",1]:(c.coins-=e.p,c.inv[e.id]=(c.inv[e.id]|0)+1,t.ambu=e.v,["Compraste "+h.com[e.id][0]+" por "+q(e.p)+" Mitopuntos, a mitad de precio."])},S.secreto=function(a){var e=Ot(),t=c.clasico;return e?(t.secretos=t.secretos||{},t.secretos[e[0]]?["Ya descubriste este secreto.",1]:(t.secretos[e[0]]=D(),c.coins+=15e3,W("Descubrimos un secreto."),["¡Secreto descubierto! "+e[2]+" Ganaste 15,000 Mitopuntos."])):["Aquí no hay nada escondido ahora.",1]},S.truco=function(){return["Listo."]},(function(){var a=S.cuidar;S.cuidar=function(n,r){var o=a(n,r);return o[1]||(c.clasico.totalCuid=(c.clasico.totalCuid|0)+1),o};var e=S.explorar;S.explorar=function(n,r){var o=e(n,r);if(!o[1]){var i=c.clasico;i.expReg=i.expReg||{},i.expReg[A]=(i.expReg[A]|0)+1}return o};var t=he.pref;he.pref=function(n){var r=t(n);if(n.has("musica")){var o=ae();o.musica=n.getAll("musica").indexOf("1")>=0,T.set("mitopia_pref",o)}return r}})();function wn(a){var e={mercado:1,boutique:1,bazar:1,pinceles:1};if(!e[a])return null;var t=ye(X("encargo"+a+D()),function(o){var i=$surtido.reglas.donde("com",o);return i.length&&i.indexOf(a)<0});return{id:t,k:a+":"+D(),t:a}}function En(){var a=Math.floor(Date.now()/6e5),e=X("ambu"+a);if(e()>.17)return null;var t=ye(e);return{v:a,id:t,p:Math.max(1,Math.round(h.com[t][5]/2)),fin:(a+1)*6e5}}var _t=[["faroles-noche","region","Las linternas de papel forman, por un instante, la silueta de un dragón que te guiña un ojo.",function(){return A==="faroles"&&ge}],["nieve-invierno","region","Bajo la nieve recién caída asoma una flor de cristal que solo abre en invierno.",function(){return(A==="nieve"||A==="escarcha")&&ia()==="invierno"}],["isla-niebla","isla","El Gran Árbol deja caer una hoja dorada justo en tu mano.",function(){return X("hoja-dorada"+D())()<.1}],["espacio-madrugada","region","A esta hora pasa un cometa con cola de arcoíris: pide un deseo.",function(){var a=new Date().getHours();return A==="espacio"&&a<5}]];function Ot(){for(var a=0;a<_t.length;a++){var e=_t[a];if(e[1]===_&&e[3]())return e}return null}function Tn(){var a=c.clasico,e=a.conoce=a.conoce||{};return c.pets.forEach(function(t){e[t.species||t.sp]=1}),e}function Rr(a,e){var t=X("cielo"+a),n=5+Math.floor(t()*3),r=[],o;for(o=0;o<n;o++)r.push([14+t()*92,12+t()*66]);r.sort(function(s,u){return s[0]-u[0]});var i=e?'<polyline points="'+r.map(function(s){return s[0].toFixed(1)+","+s[1].toFixed(1)}).join(" ")+'" fill="none" stroke="#bcd0ff" stroke-width=".8" stroke-dasharray="2 1.5"/>':"";return'<svg viewBox="0 0 120 90" aria-hidden="true">'+i+r.map(function(s,u){return'<circle cx="'+s[0].toFixed(1)+'" cy="'+s[1].toFixed(1)+'" r="'+(e?1.6+u%3*.5:1)+'" fill="'+(e?"#fff6c9":"#6f78b8")+'"/>'}).join("")+"</svg>"}M.cielo=function(){var a=p("#cielo-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"ver tu cielo");return}var e=Tn(),t=Object.keys(h.esp),n=t.filter(function(r){return e[r]}).length;a.innerHTML='<p class="centro">Conoces <b>'+n+"</b> de "+t.length+' constelaciones. Se encienden al adoptar a la criatura o al leer su ficha en la <a href="especies.html">Enciclopedia</a>.</p><div class="cielo-n">'+t.map(function(r){return'<a class="const'+(e[r]?" si":"")+'" href="especies.html#'+r+'">'+Rr(r,e[r])+"<b>"+(e[r]?b(h.esp[r][0]):"· · ·")+"</b></a>"}).join("")+"</div>"}};function Cn(a,e){if(a.length<2)return"";var t=Math.max.apply(0,a)||1,n=Math.min.apply(0,a),r=320,o=110,i=function(l){return 12+l*(r-24)/(a.length-1)},s=function(l){return o-14-(l-n)/(t-n||1)*(o-30)},u=X("cr"+a.length+t),d=a.map(function(l,v){return(i(v)+(u()-.5)*2).toFixed(1)+","+(s(l)+(u()-.5)*2).toFixed(1)}).join(" ");return'<svg class="crayon" viewBox="0 0 '+r+" "+o+'" role="img" aria-label="Gráfica: de '+q(a[0])+" a "+q(a[a.length-1])+'"><path d="M10 '+(o-12)+"h"+(r-20)+"M12 8v"+(o-20)+'" stroke="#3b2416" stroke-width="2" fill="none" stroke-linecap="round"/><polyline points="'+d+'" fill="none" stroke="'+e+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><polyline points="'+d+'" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1 5" opacity=".7"/><text x="'+(r-12)+'" y="14" text-anchor="end" font-size="11" font-weight="700" fill="#3b2416">'+q(t)+" MP</text></svg>"}(function(){var a=M.banco;M.banco=function(){a&&a();var o=p("#banco-dyn");if(!(!o||!x)){var i=(c.banco.libro||[]).slice(0,30).reverse().map(function(s){return s.saldo|0});i.length>1&&o.insertAdjacentHTML("beforeend",'<div class="caja"><h2>Tus ahorros</h2><div class="in">'+Cn(i,"#1c7ed6")+'<p class="nota">Saldo de la bóveda en tus últimos '+i.length+" movimientos.</p></div></div>")}};var e=M.criatura;M.criatura=function(){e();var o=p("#criatura-dyn");if(!(!o||!c.pets.length)){var i=xe(),s=c.pets[i],u=c.clasico.totalCuid|0,d=[["saludar",10],["girar",30],["bailar",60]],l=p("img[data-pet], .retrato img, #criatura-dyn img",o)||p("#criatura-dyn img"),v=d.filter(function(j){return u>=j[1]}),f=d.filter(function(j){return u<j[1]})[0],g='<div class="caja"><h2>Trucos</h2><div class="in"><p>'+(v.length?b(s.name)+" ya sabe: <b>"+v.map(function(j){return j[0]}).join(", ")+"</b>. Tócala para verlos.":b(s.name)+" todavía no aprende trucos.")+(f?" Con "+(f[1]-u)+" cuidados más aprenderá a <b>"+f[0]+"</b>.":"")+"</p>";if(c.pets.length>1){var m=c.pets[(i+1+Math.floor(X("amiga"+D()+i)()*(c.pets.length-1)))%c.pets.length];m!==s&&(g+='<p class="conviven">'+N("corazon")+" Hoy "+b(s.name)+" "+["jugó a las escondidas con","durmió la siesta junto a","compartió su comida con","le enseñó un truco a"][Math.floor(X("conv"+D()+i)()*4)]+" <b>"+b(m.name)+"</b>.</p>")}o.insertAdjacentHTML("beforeend",g+"</div></div>");var y=0;l&&v.length&&(l.style.cursor="pointer",l.addEventListener("click",function(){var j=v[y++%v.length][0];l.classList.remove("t-saludar","t-girar","t-bailar"),l.offsetWidth,l.classList.add("t-"+j),Ye.fx("hola")}))}};var t=M.region;M.region=function(){t();var o=p("#region-dyn");if(!(!o||!x)){var i=c.clasico,s="",u=(i.explora||{})[D()]||{};if(i.recado&&i.recado.d===D()&&i.recado.a===A&&!i.recado.ok){i.recado.ok=1,i.recado.n=(i.recado.n|0)+1;var d=6e3*i.recado.n,l="";if(c.coins+=d,i.recado.n>=3){var v=qt();v&&(l=" Y por los tres recados del día, "+v+".")}W("Llevamos un recado a "+h.reg[A][0]+"."),Le(),qe(),se("¡Recado entregado! "+h.reg[A][1]+" te da "+q(d)+" Mitopuntos."+l)}var f=i.recado&&i.recado.d===D()?i.recado:null;s+='<p class="fila">'+(oa[A]||Ln[A]?'<a class="btn chico azul'+(u["pesca:"+A]?" hecho":"")+'" href="region-'+A+'.html?accion=pescar">'+N(oa[A]?"gota":"hoja")+" "+(oa[A]?"Pescar":"Recolectar")+(u["pesca:"+A]?" (mañana)":"")+"</a>":"")+(f&&!f.ok?'<span class="nota">Llevas un recado para <a href="region-'+f.a+'.html">'+b(h.reg[f.a][0])+"</a>.</span>":f&&f.n>=3?"":'<a class="btn chico" href="region-'+A+'.html?accion=recado">'+N("pluma")+" Llevar un recado</a>")+"</p>";var g=Ot();g&&!(i.secretos||{})[g[0]]&&(s+='<p class="centro"><a class="secreto" href="region-'+A+'.html?accion=secreto" aria-label="Algo brilla por aquí">'+N("estrella")+"</a></p>"),o.insertAdjacentHTML("beforeend",s);var m=p("#cuento");if(m){var y=(i.expReg||{})[A]|0,j=O("li",m);m.hidden=!1,j.forEach(function(L,E){E<y?L.classList.add("abierto"):(L.dataset.t=L.textContent,L.textContent="Capítulo "+(E+1)+": explora "+(E+1-y)+(E+1-y>1?" lugares más":" lugar más")+" para abrirlo.",L.classList.add("cerrado"))})}}};var n=M.isla;M.isla=function(){n&&n();var o=Ot(),i=p(".mapa");x&&o&&i&&!(c.clasico.secretos||{})[o[0]]&&i.insertAdjacentHTML("afterend",'<p class="centro"><a class="secreto" href="isla.html?accion=secreto" aria-label="Algo brilla por aquí">'+N("estrella")+"</a></p>")};var r=M.especies;M.especies=function(){if(r&&r(),!!x){var o=function(){var i=location.hash.slice(1);if(h.esp[i]){var s=Tn();s[i]||(s[i]=1,kn())}};o(),addEventListener("hashchange",o)}}})();function Pr(){var a=wn(_),e=p("#encargo");if(!(!a||!e||!x)){var t=c.clasico,n=(t.encargos||{})[a.k],r=p(".interior .dice b"),o=c.inv[a.id]>0;e.outerHTML='<div class="encargo'+(n?" hecho":"")+'" id="encargo">'+K("com",a.id,40)+"<p><b>Encargo de "+b(r?r.textContent:"la tienda")+":</b> "+(n?"¡Gracias por traérmelo! Mañana te pido otra cosa.":"«¿Me consigues <b>"+b(h.com[a.id][0])+"</b>? Te lo cambio por algo que no se vende.»<br><small>Se vende en "+$surtido.enlaces("com",a.id)+".</small>")+"</p>"+(n?"":o?'<a class="btn chico verde-b" href="'+location.pathname.split("/").pop()+"?accion=encargo&t="+_+'">Entregar</a>':'<a class="btn chico gris" href="'+$surtido.reglas.direccion($surtido.reglas.donde("com",a.id)[0])+'">Buscarlo</a>')+"</div>"}}function Nr(){if(!(!x||_==="entrar"||/juego-/.test(location.pathname))){var a=En();if(!(!a||c.clasico.ambu===a.v||p("#ambulante"))){var e=location.pathname.split("/").pop()||"index.html";p("#contenido").insertAdjacentHTML("afterbegin",'<aside id="ambulante" aria-label="Vendedor ambulante"><button type="button" aria-label="Cerrar">×</button>'+K("com",a.id,48)+"<p><b>¡Vendedor ambulante!</b><br>"+b(h.com[a.id][0])+" a mitad de precio: <b>"+q(a.p)+' MP</b><br><small>Se va en <span id="ambu-t"></span></small></p><a class="btn chico verde-b" href="'+e+"?accion=ambulante&v="+a.v+'">Comprar</a></aside>');var t=p("#ambulante"),n=p("#ambu-t"),r=function(){var i=Math.max(0,Math.round((a.fin-Date.now())/1e3));n.textContent=Math.floor(i/60)+":"+("0"+i%60).slice(-2),i||(t.remove(),clearInterval(o))},o=setInterval(r,1e3);r(),p("button",t).addEventListener("click",function(){t.remove(),clearInterval(o)})}}}function Ir(){}var Fr=ee;ee=function(){Fr();try{if(x&&c){Pr();var a=p("#ajustes-dyn fieldset form.fila");_==="ajustes"&&a&&!p("[name=musica]",a)&&p("button",a).insertAdjacentHTML("beforebegin",'<input type="hidden" name="musica" value="0"><label><input type="checkbox" name="musica" value="1"'+(ae().musica===!0?" checked":"")+"> Música de cada tierra</label>"),Nr(),Ir()}}catch(e){console.error(e)}};var An=864e5,Rt=2*An;(function(){var a=S.explorar;S.explorar=function(e,t){var n=a(e,t);if(!n[1]&&Math.random()<.45){var r=c.clasico,o=r.estampas=r.estampas||{},i=o[A]=o[A]||[],s=1+Math.floor(Math.random()*4);i.indexOf(s)<0&&(i.push(s),n[0]+=" ¡Y encontraste la estampa "+s+" de 4 de "+h.reg[A][0]+" para tu álbum!")}return n}})(),S.sembrar=function(a){var e=a.get("n")|0,t=c.clasico,n=t.jardin=t.jardin||[null,null,null];return e<0||e>2?["Esa maceta no existe.",1]:n[e]?["Esa maceta ya tiene una planta.",1]:c.coins<2500?["La semilla cuesta 2,500 Mitopuntos.",1]:(c.coins-=2500,n[e]={t:Date.now(),s:Math.floor(Math.random()*1e6)},W("Sembramos una semilla."),["Sembraste una semilla. En dos días dará fruto."])},S.cosechar=function(a){var e=a.get("n")|0,t=c.clasico,n=t.jardin||[],r=n[e];if(!r)return["Ahí no hay nada sembrado.",1];if(Date.now()-r.t<Rt)return["Todavía no madura. Vuelve cuando tenga fruto.",1];var o=X("fruto"+r.s),i=ye(o),s=ye(o);return c.inv[i]=(c.inv[i]|0)+1,c.inv[s]=(c.inv[s]|0)+1,n[e]=null,t.cosechas=(t.cosechas|0)+1,W("Cosechamos en el jardín."),["¡Cosecha! Tu planta dio "+h.com[i][0]+" y "+h.com[s][0]+"."]};function Br(a,e){var t=[a,e].sort().join("+"),n=Math.max(h.com[a][5],h.com[e][5]),r=Object.keys(h.com).filter(function(o){return o!==a&&o!==e&&!(h.platoDe&&h.platoDe[o])&&!{ambrosia:1,nectar:1,pz_omelette_oro:1,pz_gelatina_oro:1,pz_sopa_luna:1,pz_pan_oro:1}[o]&&h.com[o][5]>n}).sort();return r.length||(r=Object.keys(h.com).filter(function(o){return o!==a&&o!==e&&!(h.platoDe&&h.platoDe[o])&&!{ambrosia:1,nectar:1,pz_omelette_oro:1,pz_gelatina_oro:1,pz_sopa_luna:1,pz_pan_oro:1}[o]}).sort()),[t,r[Math.floor(X("receta"+t)()*Math.min(r.length,12))]]}S.cocinar=function(a){var e=a.get("a"),t=a.get("b");if(!h.com[e]||!h.com[t])return["Elige dos comidas de tu mochila.",1];if(e===t?!(c.inv[e]>1):!(c.inv[e]>0&&c.inv[t]>0))return["No tienes esos dos ingredientes.",1];var n=Br(e,t),r=c.clasico,o=r.recetas=r.recetas||{},i=!o[n[0]];return c.inv[e]--,c.inv[t]--,c.inv[n[1]]=(c.inv[n[1]]|0)+1,o[n[0]]=n[1],W("Cocinamos algo nuevo."),[(i?"¡Receta nueva! ":"")+h.com[e][0]+" + "+h.com[t][0]+" = "+h.com[n[1]][0]+". Ya está en tu mochila"+(i?" y en tu recetario.":".")]},M.album=function(){var a=p("#album-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"ver tu álbum");return}var e=c.clasico.estampas||{},t=Object.keys($tt),n=0;t.forEach(function(r){n+=(e[r]||[]).length}),a.innerHTML='<p class="centro">Tienes <b>'+n+"</b> de "+t.length*4+" estampas. Cada día que visitas una tierra encuentras una estampa nueva de ella.</p>"+t.map(function(r){var o=e[r]||[];return'<div class="hoja-album"><h3><a href="'+$tp(r)+'">'+b($tt[r])+"</a> <small>"+o.length+'/4</small></h3><div class="estampas">'+[1,2,3,4].map(function(i){return o.indexOf(i)>=0?'<span class="estampa" style="background-image:url('+$tim(r)+");background-position:"+(i-1)%2*100+"% "+(i>2?100:0)+'%" role="img" aria-label="Estampa '+i+" de "+b($tt[r])+'"><i>'+i+"</i></span>":'<span class="estampa falta" aria-label="Estampa '+i+' sin encontrar">'+i+"</span>"}).join("")+"</div></div>"}).join("")}},M.jardin=function(){var a=p("#jardin-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"cuidar tu jardín");return}var e=c.clasico.jardin||[null,null,null];a.innerHTML='<div class="jardin est-j-'+ia()+'">'+[0,1,2].map(function(t){var n=e[t],r=n?Date.now()-n.t:0,o=n?r<An?1:r<Rt?2:3:0,i=n?Math.max(0,Math.ceil((Rt-r)/36e5)):0;return'<div class="maceta e'+o+'"><div class="planta" role="img" aria-label="'+["Maceta vacía","Brote","Planta creciendo","Planta con fruto"][o]+'"><i></i><i></i><i></i></div><b>'+["Vacía","Brote","Creciendo","¡Con fruto!"][o]+"</b>"+(o===0?'<a class="btn chico verde-b" href="jardin.html?accion=sembrar&n='+t+'">Sembrar (25 M)</a>':o===3?'<a class="btn chico azul" href="jardin.html?accion=cosechar&n='+t+'">Cosechar</a>':"<small>Faltan unas "+i+" h</small>")+"</div>"}).join("")+'</div><p class="nota centro">Cada semilla tarda dos días de verdad en dar fruto y regala dos comidas. Cosechas hasta hoy: '+(c.clasico.cosechas|0)+".</p>"}},M.cocina=function(){var a=p("#cocina-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"cocinar");return}var e=Object.keys(c.inv).filter(function(o){return c.inv[o]>0&&h.com[o]&&!(h.platoDe&&h.platoDe[o])}).sort(function(o,i){return h.com[o][0]<h.com[i][0]?-1:1}),t=c.clasico.recetas||{},n=Object.keys(t),r=function(){return e.map(function(o){return'<option value="'+o+'">'+b(h.com[o][0])+" (×"+c.inv[o]+")</option>"}).join("")};a.innerHTML=(e.length?'<form class="fogon" action="cocina.html" method="get"><input type="hidden" name="accion" value="cocinar"><label>Primer ingrediente<br><select name="a">'+r()+'</select></label><span class="mas">+</span><label>Segundo ingrediente<br><select name="b">'+r()+'</select></label><button class="verde-b">¡A la olla!</button></form>':Re("pip",1,"No tienes comida en la mochila. Compra en el Mercado o cosecha en el Jardín.",'<a class="btn" href="mercado.html">Ir al Mercado</a>'))+'<div class="caja"><h2>Recetario ('+n.length+')</h2><div class="in">'+(n.length?'<ul class="recetario">'+n.map(function(o){var i=o.split("+");return"<li>"+K("com",t[o],40)+"<span>"+b((h.com[i[0]]||["?"])[0])+" + "+b((h.com[i[1]]||["?"])[0])+"</span><b>"+b(h.com[t[o]][0])+"</b></li>"}).join("")+"</ul>":'<p class="nota">Cada par de ingredientes da un platillo distinto. Lo que descubras se apunta aquí.</p>')+"</div></div>"}};var Ce={nieve:"hielo",escarcha:"hielo",polonorte:"hielo",arrecife:"coral",caracolas:"coral",turquesa:"coral",volcan:"roca",desierto:"roca",olimpo:"roca",doradas:"roca",cristal:"roca",espacio:"roca",neon:"",juguetes:""};(function(){var a=M.region;M.region=function(){a();var e=p(".mapa"),t=p(".mapa img[usemap]");if(!(!e||!t)){var n=+t.dataset.w,r=+t.getAttribute("height"),o=x?(c.clasico.explora||{})[D()]||{}:{};O("map area[data-zona]").forEach(function(v){if(o[A+":"+v.dataset.zona]){var f=(v.dataset.orig||v.coords).split(",").map(Number);e.insertAdjacentHTML("beforeend",'<i class="ya-vi" style="left:'+(f[0]+f[2])/2/n*100+"%;top:"+(f[1]+f[3])/2/r*100+'%" title="Ya lo exploraste hoy"></i>')}});var i=Ce[A];i===void 0&&(i="rama"),i&&e.insertAdjacentHTML("beforeend",'<i class="marco-nat '+i+' izq"></i><i class="marco-nat '+i+' der"></i>');var u=ia(),d=u==="invierno"&&i!=="coral"?"nieve-s":u==="otono"&&i==="rama"?"hojas-s":"";d&&e.insertAdjacentHTML("beforeend",'<i class="huella-clima '+d+'"></i>');var l=p(".interior");l&&l.insertAdjacentHTML("afterbegin",'<i class="ventana" style="background-image:url(img/regiones/'+A+'-480.webp)" role="img" aria-label="Ventana hacia '+b(h.reg[A][0])+'"></i>')}}})();var Ur=ee;ee=function(){Ur();try{var a=p(".interior");a&&!p(".ventana",a)&&/^(mercado|boutique|bazar|pinceles|banco)$/.test(_)&&a.insertAdjacentHTML("afterbegin",'<i class="ventana isla" role="img" aria-label="Ventana hacia el Centro de Mitopía"></i>')}catch(e){console.error(e)}};function Pt(a){return a&&a.born?X("unica"+a.name+a.born)()*4294967295>>>0:0}aa=function(a,e){var t=a.needs||{};return De(["a255",a.species,a.c1,a.c2,a.c3,a.eye,a.pattern,a.eyes,a.mouth,a.cheeks,a.size,a.build,a.paint||"",JSON.stringify(a.acc||{}),e.expr||"",e.pose||"",Je(a),a.uid20||0,t.e<25?1:0,t.l<20?2:t.l<30?1:0].join("|"))},(function(){var a=be;be=function(t,n){return a(t&&t.born&&!t.uid20?Object.assign({},t,{uid20:Pt(t)}):t,n)};var e=Ge;Ge=function(t){var n=t.needs||{},r=(n.h<30?1:0)+(n.e<25?1:0)+(n.f<30?1:0)+(n.l<25?1:0);if(r>=3)return"sick";var o=e(t);return o==="sad"&&n.l<25&&!(n.f<30)?"shy":o}})();var et=[["cama","Camita",12e3],["alfombra","Alfombra",6e3],["lampara","Lámpara",8e3],["planta","Planta",4e3],["cuadro","Cuadro",7e3],["estante","Estante",11e3],["baul","Baúl de juguetes",9e3],["ventana","Cortinas",5e3]];S.mueble=function(a){var e=a.get("id"),t=et.filter(function(o){return o[0]===e})[0],n=c.clasico,r=n.cuarto=n.cuarto||{};return t?r[e]!==void 0?["Ya tienes ese mueble.",1]:c.coins<t[2]?["Te faltan Mitopuntos para "+t[1].toLowerCase()+".",1]:(c.coins-=t[2],r[e]=1,W("Estrenamos "+t[1].toLowerCase()+" en el cuarto."),["Compraste "+t[1].toLowerCase()+". Ya está en el cuarto: tócalo para cambiarlo de lugar."]):["Ese mueble no existe.",1]},S.mover=function(a){var e=a.get("id"),t=c.clasico.cuarto=c.clasico.cuarto||{};return t[e]===void 0?["Primero compra ese mueble.",1]:(t[e]=(t[e]+1)%4,[t[e]===0?"Guardaste el mueble.":"Lo cambiaste de lugar."])},M.cuarto=function(){var a=p("#cuarto-dyn");if(a){if(!x||!c.pets.length){a.innerHTML="<p>"+(x?'<a href="adoptar.html">Adopta una criatura</a>':'<a href="entrar.html">Entra</a>')+" para decorar su cuarto.</p>";return}var e=c.clasico.cuarto||{},t=xe(),n=c.pets[t];a.innerHTML='<div class="cuarto" role="img" aria-label="Cuarto de '+b(n.name)+'">'+et.map(function(r){return e[r[0]]?'<a class="mb mb-'+r[0]+" p"+e[r[0]]+'" href="cuarto.html?accion=mover&id='+r[0]+'" title="'+r[1]+': tocar para moverlo"></a>':""}).join("")+'<span class="hab">'+ne(t,150,n.name)+'</span></div><div class="caja"><h2>Mueblería</h2><div class="in"><div class="tarjetas">'+et.map(function(r){var o=e[r[0]]!==void 0;return'<div class="tarjeta"><div class="marco-obj"><i class="mb mb-'+r[0]+' mini"></i></div><b>'+r[1]+"</b>"+(o?"<small>"+(e[r[0]]?"En el cuarto":"Guardado")+'</small><a class="btn chico" href="cuarto.html?accion=mover&id='+r[0]+'">'+(e[r[0]]?"Mover":"Sacar")+"</a>":'<span class="precio">'+q(r[2])+' MP</span><a class="btn chico verde-b" href="cuarto.html?accion=mueble&id='+r[0]+'">Comprar</a>')+"</div>"}).join("")+"</div></div></div>",ke()}},M.foto=function(){var a=p("#foto-dyn");if(a){if(!x||!c.pets.length){a.innerHTML="<p>"+(x?'<a href="adoptar.html">Adopta una criatura</a>':'<a href="entrar.html">Entra</a>')+" para tomar fotos.</p>";return}var e=Y(),t=[["happy","Feliz"],["proud","Orgullosa"],["naughty","Traviesa"],["shy","Apenada"],["focus","Concentrada"],["surprised","Sorprendida"],["love","Enamorada"],["sleep","Dormida"]],n=[["stand","De pie"],["wave","Saludando"],["jump","Saltando"],["curl","Acurrucada"]],r=function(d,l){return"<label>"+d[1]+' <select id="f-'+d[0]+'">'+l.map(function(v){return'<option value="'+v[0]+'">'+b(v[1])+"</option>"}).join("")+"</select></label>"};a.innerHTML='<form class="fila centro" id="f-form">'+r(["esc","Escenario"],[["isla","Centro de Mitopía"]].concat(Object.keys(h.reg).map(function(d){return[d,h.reg[d][0]]})))+r(["ges","Gesto"],t)+r(["pos","Pose"],n)+'<label>Lado <select id="f-lado"><option value="0">Izquierda</option><option value="1">Centro</option><option value="2">Derecha</option></select></label></form><canvas id="f-lienzo" width="860" height="430" class="foto-lienzo" role="img" aria-label="Vista previa de la foto"></canvas><p class="centro"><button type="button" class="verde-b" id="f-guarda">'+N("cuadro")+" Guardar foto</button></p>";var o=p("#f-lienzo"),i=o.getContext("2d"),s=0,u=function(){var d=++s,l=p("#f-esc").value,v=new Image,f=new Image,g=0,m=function(){if(!(++g<2||d!==s)){i.clearRect(0,0,860,430);try{var nw=v.naturalWidth,nh=v.naturalHeight,cw=nw,ch=nw/2;ch>nh&&(ch=nh,cw=nh*2);i.drawImage(v,(nw-cw)/2,(nh-ch)*.55,cw,ch,0,0,860,430)}catch(j){}var y=[90,330,570][+p("#f-lado").value];i.fillStyle="#0000002e",i.beginPath(),i.ellipse(y+100,396,62,10,0,0,7),i.fill();try{i.drawImage(f,y,200,200,200)}catch(j){}o.dataset.listo=d}};v.onload=v.onerror=m,f.onload=f.onerror=m,v.src=l==="isla"?"img/isla.webp":"img/regiones/"+l+(ge?"-n":"")+".webp",be(e,{expr:p("#f-ges").value,pose:p("#f-pos").value}).then(function(y){f.src=y||"img/especies/"+e.species+".svg"})};O("#f-form select").forEach(function(d){d.addEventListener("change",u)}),u(),p("#f-guarda").addEventListener("click",function(){try{o.toBlob(function(d){if(!d)return se("No se pudo guardar la foto.",!0);var l=z.createElement("a");l.href=URL.createObjectURL(d),l.download="foto-"+p("#f-esc").value+".png",U.appendChild(l),l.click(),l.remove(),se("Foto guardada.")},"image/png")}catch(d){se("Este navegador no dejó guardar la foto.",!0)}})}},S.pinata=function(a){var e=oe("premios");if(e.pinata)return["La piñata de hoy ya se rompió. Mañana cuelgan otra.",1];if((a.get("g")|0)<7)return["A la piñata hay que darle con ganas: siete golpes.",1];e.pinata=1;var t=ye(),n=ye(),r=3e3+Math.floor(Math.random()*4e3);return c.inv[t]=(c.inv[t]|0)+1,c.inv[n]=(c.inv[n]|0)+1,c.coins+=r,W("Rompimos la piñata."),["¡Se rompió la piñata! Cayeron "+h.com[t][0]+", "+h.com[n][0]+" y "+q(r)+" Mitopuntos."]},M.pinata=function(){var a=p("#pinata-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"romper la piñata");return}var e=(c.clasico.premios[D()]||{}).pinata,t=p(".estandarte [class*=fiesta], #fiesta-hoy"),n=0;a.innerHTML='<div class="pinata-zona'+(e?" rota":"")+'"><button type="button" id="pinata" aria-label="Piñata: dale siete golpes"'+(e?" disabled":"")+'><i></i><i></i><i></i><i></i><i></i><i></i><i></i></button><p id="pinata-t">'+(e?"La de hoy ya se rompió. ¡Vuelve mañana!":"Dale siete golpes para romperla.")+"</p></div>";var r=p("#pinata");e||r.addEventListener("click",function(){n++,r.classList.remove("golpe"),r.offsetWidth,r.classList.add("golpe"),Ye.fx("clic"),p("#pinata-t").textContent=n<7?"¡Dale, dale, dale! Llevas "+n+" de 7.":"¡Crac!",n>=7&&(marca251(base251()+"pinata.html","pinata"),location.href="pinata.html?accion=pinata&g="+n)})}};function Vr(){x&&O(".tarjeta.comprable").forEach(function(a){if(!p(".ins",a)){var e="";if(a.dataset.t==="acc"&&c.owned.indexOf(a.dataset.id)>=0)e='<span class="ins tuyo">Tuyo</span>';else if(+a.dataset.rz>=3)e='<span class="ins raro">Raro</span>';else{var t=p(".exist",a);t&&/\b1\b/.test(t.textContent)&&/queda/i.test(t.textContent)&&(e='<span class="ins ultimo">Último</span>')}e&&a.insertAdjacentHTML("afterbegin",e)}})}function Jr(){var a=p("#aviso");if(!(!a||a.hidden||p(".mo",a))){var e=a.classList.contains("mal");a.classList.add("con-dibujo"),a.insertAdjacentHTML("afterbegin",pa(e?"pip":"nebulo",e?1:3,44))}}function Gr(){_==="guia"&&O("#contenido ol>li").forEach(function(a,e){p(".mo",a)||a.insertAdjacentHTML("afterbegin",'<span class="vin">'+pa(["nebulo","pelusi","brotin","chispita","pelusa","pip"][e%6],e%5,64)+'<span class="paso-n">'+(e+1)+"</span></span>")})}var Yr=ee;ee=function(){Yr();try{Jr(),Gr(),Oe().then(Vr)}catch(a){console.error(a)}};var at=0;function kn(){if(!(at||!x)){at=1;var a=function(){at&&(at=0,Le())};Oe().then(a),addEventListener("pagehide",a,{once:!0})}}addEventListener("pageshow",function(a){if(!(!a.persisted||!x))try{var e=_e(x);e&&(c=Ze(e),qe(),Wa(),U.dataset.bf="1")}catch(t){location.reload()}});var Nt=["¡Qué bonito cuarto!","Pasé a saludar.","Te dejé un regalito.","¡Tu criatura es adorable!"];S.visita=function(a){var e=a.get("u"),t=te(),n=a.get("m")|0;if(!t[e]||e===x)return["Esa casa no existe.",1];var r=oe("premios"),o="casa:"+e;if(r[o])return["Ya visitaste a "+t[e].nick+" hoy. Mañana puedes dejarle otro recado.",1];var i=_e(e);if(!i)return["No se pudo abrir esa casa.",1];i=Ze(i);var s=i.clasico.buzon=i.clasico.buzon||[];return s.unshift({de:ie,m:Math.max(0,Math.min(Nt.length-1,n)),t:Date.now()}),s.length>20&&(s.length=20),i.coins+=1e3,Ha(e,i)?(r[o]=1,c.coins+=500,W("Visitamos la casa de "+t[e].nick+"."),["Le dejaste un recado y un regalito de 1,000 Mitopuntos a "+t[e].nick+". Por la visita recibes 500 Mitopuntos."]):["No se pudo dejar el recado.",1]},S.buzon=function(){return c.clasico.buzon=[],["Guardaste los recados."]};function Qr(a,e){return'<div class="cuarto">'+et.map(function(t){return a[t[0]]?'<i class="mb mb-'+t[0]+" p"+a[t[0]]+'"></i>':""}).join("")+'<span class="hab">'+e+"</span></div>"}M.casa=function(){var a=p("#casa-dyn");if(a){if(!x){MITOPIA_ESTADO.faltaCuenta(a,"visitar a tus vecinos");return}var e=te(),t=R.get("u"),n=Object.keys(e).filter(function(u){return u!==x});if(!t||!e[t]||t===x){a.innerHTML=n.length?'<div class="tarjetas">'+n.map(function(u){var d=_e(u)||{},l=(d.pets||[])[d.active|0];return'<a class="tarjeta casita" href="casa.html?u='+encodeURIComponent(u)+'"><div class="marco-obj"><i class="fachada"></i></div><b>Casa de '+b(e[u].nick)+"</b><small>"+(l?b(l.name):"sin criatura")+"</small></a>"}).join("")+"</div>":Re("pelusi",2,"Todavía no hay vecinos en este dispositivo. Cuando alguien más cree su cuenta aquí, podrás visitar su casa.");return}var r=_e(t)||{},o=r.clasico||{},i=(r.pets||[])[r.active|0],s=oe("premios")["casa:"+t];a.innerHTML='<h2 class="centro">Casa de '+b(e[t].nick)+"</h2>"+Qr(o.cuarto||{},i?'<img id="casa-pet" alt="'+b(i.name)+'" width="150" height="150" src="img/especies/'+b(vivo250(i.species))+'.svg">':"")+(i?'<p class="centro"><b>'+b(i.name)+"</b> te recibe en la puerta.</p>":"")+(s?'<p class="centro nota">Ya le dejaste recado hoy.</p>':'<form class="fila centro" action="casa.html" method="get"><input type="hidden" name="accion" value="visita"><input type="hidden" name="u" value="'+b(t)+'"><label>Recado <select name="m">'+Nt.map(function(u,d){return'<option value="'+d+'">'+u+"</option>"}).join("")+'</select></label><button class="verde-b">Dejar recado y regalito</button></form>')+'<p class="centro"><a href="casa.html">Ver otras casas</a></p>',i&&be(i,{expr:"happy",pose:"wave"}).then(function(u){var d=p("#casa-pet");d&&u&&(d.src=u)})}},(function(){var a=M.cuarto;M.cuarto=function(){a();var t=p("#cuarto-dyn"),n=x&&c.clasico.buzon||[];!t||!x||t.insertAdjacentHTML("beforeend",'<div class="caja"><h2>Buzón de recados ('+n.length+')</h2><div class="in">'+(n.length?'<ul class="buzon">'+n.map(function(r){return"<li><b>"+b(r.de)+"</b> · "+D(new Date(r.t))+": «"+Nt[r.m|0]+"»</li>"}).join("")+'</ul><p><a class="btn chico" href="cuarto.html?accion=buzon">Guardar recados</a></p>':'<p class="nota">Cuando un vecino visite tu casa, su recado aparecerá aquí. <a href="casa.html">Visita tú la suya</a>.</p>')+"</div></div>")};var e=M.foto;M.foto=function(){e();var t=p("#f-pos");t&&!p("option[value=sit]",t)&&t.insertAdjacentHTML("beforeend",'<option value="sit">Sentada</option>')}})();function Kr(){var a=R.get("arranque")==="1";if(!(!(window.MitopiaApp||a)||$)){try{if(!a&&sessionStorage.getItem("mitopia_arr"))return;sessionStorage.setItem("mitopia_arr","1")}catch(t){}U.insertAdjacentHTML("beforeend",'<div id="arranque" aria-hidden="true"><svg viewBox="0 0 420 120"><text x="210" y="84" text-anchor="middle">Mitopía</text></svg></div>');var e=p("#arranque");setTimeout(function(){e.classList.add("fin")},1500),setTimeout(function(){e.remove()},2e3)}}function Wr(){O("#estante a").forEach(function(a){if(!p(".etq-p",a)){var e=p(".ico",a),t=e&&e.getAttribute("aria-label"),n=t&&O(".tarjeta.comprable").filter(function(r){return r.dataset.n===t})[0];n&&a.insertAdjacentHTML("beforeend",'<small class="etq-p">'+q(+n.dataset.p)+" MP</small>")}})}function Xr(){var a=p(".interior");if(!(_!=="boutique"||!A||!a||p(".deco-ran",a))){var e="r"+A;a.insertAdjacentHTML("afterbegin",["d1","d2","d3"].map(function(t){return'<i class="ic ic-'+e+" deco-ran "+t+'"></i>'}).join(""))}}function Zr(){var a=p(".dlg-cuerpo.comprado"),e=a&&p(".marco-obj .ico",a),t=p('#jugador a.pildora[href="mochila.html"]'),n=a&&a.closest(".dlg");!e||!t||!n||$||n.addEventListener("click",function(r){if(!(!r.target.closest("button")&&r.target!==n)){var o=e.getBoundingClientRect(),i=t.getBoundingClientRect(),s=e.cloneNode(!0);s.classList.add("vuela"),s.style.left=o.left+"px",s.style.top=o.top+"px",U.appendChild(s),requestAnimationFrame(function(){s.style.transform="translate("+(i.left-o.left)+"px,"+(i.top-o.top)+"px) scale(.25)",s.style.opacity=".2"}),setTimeout(function(){s.remove(),t.classList.add("sube")},650)}},{once:!0,capture:!0})}(function(){var a=M.region;M.region=function(){a();var e=Ue.classList,t=ge?"":e.contains("m-amanecer")?"a":e.contains("m-tarde")?"t":"",n=p(".mapa img[usemap]");!t||!n||(n.srcset&&(n.srcset=n.getAttribute("srcset").replace(/(-480)?\.webp/g,"-"+t+"$1.webp")),n.src=n.getAttribute("src").replace(/\.webp$/,"-"+t+".webp"),n.dataset.momento=t)}})();var $r=ee;ee=function(){$r();try{Kr(),Xr(),Oe().then(function(){Wr(),Zr()})}catch(a){console.error(a)}},(function(){var a=S.comer;S.comer=function(e,t){var n=a(e,t);try{n[1]||sessionStorage.setItem("mitopia_comio",e.get("comida")||"")}catch(r){}return n}})();function ei(){var a,e=p("#aviso");if(!(!e||e.hidden||R.get("accion"))){try{a=sessionStorage.getItem("mitopia_comio"),sessionStorage.removeItem("mitopia_comio")}catch(t){}!a||!h.com[a]||e.insertAdjacentHTML("beforeend",'<span class="come" role="img" aria-label="'+b(h.com[a][0])+': entera, mordida y migas">'+K("com",a,40)+'<i class="migas-c"></i></span>')}}function ai(){if(_==="region"){var a=oa[A]&&!Ce[A]?"olas":Ce[A]==="hielo"?"copos":Ce[A]==="coral"?"olas":Ce[A]==="roca"||Ce[A]===""?"grecas":"hojas";U.dataset.motivo=a}}var ti=ee;ee=function(){ti();try{ai(),ei()}catch(a){console.error(a)}};function zn(a){var e=unescape(encodeURIComponent(a)),t=new Map,n=256,r="",o=[],i,s;for(i=0;i<e.length;i++){s=e.charAt(i);var u=r+s;u.length===1||t.has(u)?r=u:(o.push(r.length===1?r.charCodeAt(0):t.get(r)),n<65536&&t.set(u,n++),r=s)}r!==""&&o.push(r.length===1?r.charCodeAt(0):t.get(r));var d="",l=0,v=0,f=function(g){for(l=l*65536+g,v+=16;v>=15;){var m=Math.pow(2,v-15),y=Math.floor(l/m);d+=String.fromCharCode(y+32),l-=y*m,v-=15}};for(f(Math.floor(o.length/65536)),f(o.length%65536),i=0;i<o.length;i++)f(o[i]);return v>0&&(d+=String.fromCharCode(Math.floor(l*Math.pow(2,15-v))+32)),d}function It(a){var e=0,t=0,n=0,r=function(){for(;t<16;)e=e*32768+(a.charCodeAt(n++)-32),t+=15;var g=Math.pow(2,t-16),m=Math.floor(e/g);return e-=m*g,t-=16,m},o=r()*65536+r(),i=[],s=256,u,d=[],l,v,f;if(!o)return"";for(f=r(),l=String.fromCharCode(f),d.push(l),u=1;u<o;u++){if(f=r(),f<256)v=String.fromCharCode(f);else if(i[f]!==void 0)v=i[f];else if(f===s)v=l+l.charAt(0);else throw new Error("lz");d.push(v),s<65536&&(i[s++]=l+v.charAt(0)),l=v}return decodeURIComponent(escape(d.join("")))}(function(){var a=Sa,e=T.raw,t="Z";Sa=function(n,r){if(/^mitopia_v1:[^:]+:[a-z]+$/.test(n)&&r&&typeof r=="object")try{var o=JSON.stringify(r);if(o.length>1200){var i=zn(o);if(i.length<o.length*.85&&It(i)===o)return localStorage.setItem(n,t+i),!0}}catch(s){}return a(n,r)},T.raw=function(n){var r=e(n);if(typeof r=="string"&&r.charCodeAt(0)===1&&r.charAt(1)==="Z")try{return It(r.slice(2))}catch(o){return null}return r}})();var Ne={},Ft=!1;(function(){var a=ma;ma=function(){return ve||(Ft||!window.Worker||location.protocol==="file:"||!(h.motores||{}).hilo?a():(ve=new Promise(function(e){var t,n=!1,r=function(){if(!Ft){Ft=!0;try{t&&t.terminate()}catch(i){}ve=null,a().then(function(i){try{for(var s in Ve)i.contentWindow.postMessage(Ve[s],"*")}catch(d){}for(var u in Ne)Ne[u](""),delete Ne[u];e(i)})}};try{t=new Worker("motor/arte-w.js?modo=arte")}catch(i){r();return}var o={contentWindow:{postMessage:function(i){t.postMessage(i),i&&i.id&&i.tipo==="criatura"&&setTimeout(function(){Me[i.id]&&r()},7e3)}},dataset:{},hilo:1};t.onerror=function(i){if(n){i&&i.preventDefault&&i.preventDefault();return}r()},setTimeout(function(){n||r()},6e3),t.onmessage=function(i){var s=i.data||{};s.tipo==="listo"?(n=!0,window.__hilo=1,e(o)):(s.tipo==="falta"||s.tipo==="error")&&!n?r():s.tipo==="criatura"&&Me[s.id]?(Me[s.id](s.svg||""),delete Me[s.id],delete Ve[s.id]):s.id&&Ne[s.id]&&(Ne[s.id](s.svg||""),delete Ne[s.id])}}),ve))}})();var ni=0;function tt(a){return a.pet&&(a.pet=sinPuesto256(a.pet)),ma().then(function(e){return new Promise(function(t){var n="x"+ ++ni;if(a.id=n,e.hilo){Ne[n]=t,e.contentWindow.postMessage(a),setTimeout(function(){Ne[n]&&(delete Ne[n],t(""))},9e3);return}var r=function(o){if(o.source===e.contentWindow){var i=o.data||{};i.id===n&&(removeEventListener("message",r),t(i.svg||""))}};addEventListener("message",r),e.contentWindow.postMessage(a,"*"),setTimeout(function(){removeEventListener("message",r),t("")},9e3)})})}function Dn(a){return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(a)}function ri(){if(!($||ae().ahorro||_!=="criatura"||!c||!c.pets.length)){var a=p("#criatura-dyn img[data-criatura]");if(a){var e=c.pets[xe()],t=a.dataset.expr||Ge(e),n=0,r=function(){a.dataset.listo2==="1"||++n>60?o():setTimeout(r,150)},o=function(){tt({tipo:"criatura",pet:JSON.parse(JSON.stringify(Object.assign({},e,{growth:Je(e),uid20:Pt(e)}))),o:{expr:t==="normal"?"normal":t,vivo:!0}}).then(function(i){if(!(!i||i.indexOf("animateTransform")<0)){var s=p("#criatura-dyn img.parpadeo");s&&s.remove(),a.src=Dn(i),a.dataset.vivo="1",a.dataset.listo2="1"}})};r()}}}function ii(){if(!(_!=="criatura"||!c||!c.pets.length)){var a=p("#criatura-dyn img[data-criatura]"),e=c.clasico.totalCuid|0,t=[["wave",10],["jump",30],["sit",60]].filter(function(o){return e>=o[1]}),n=0,r=c.pets[xe()];!a||!t.length||a.addEventListener("click",function(){var o=a.src,i=t[n++%t.length][0];be(r,{expr:"happy",pose:i}).then(function(s){s&&(a.src=s,a.dataset.truco=i,setTimeout(function(){a.dataset.truco===i&&(a.src=o,delete a.dataset.truco)},1600))})})}}(function(){var a=Ht;Ht=function(e,t){if(a(e,t),e!=="pin"&&e!=="com"&&!(e==="acc"&&N24ART[t])){var n=O(".dlg .dlg-cuerpo").pop();n&&tt({tipo:"objeto",t:e,k:t}).then(function(r){if(!(!r||!n.isConnected)){var o=z.createElement("div");o.className="cerca-v",o.innerHTML=r;var i=p("svg",o);if(i){n.insertBefore(o,n.firstChild);try{var s=i.querySelector("g")||i,u=s.getBBox();if(u.width>2&&u.height>2){var d=Math.max(u.width,u.height)*.12;i.setAttribute("viewBox",u.x-d+" "+(u.y-d)+" "+(u.width+2*d)+" "+(u.height+2*d))}}catch(v){}i.setAttribute("width","256"),i.setAttribute("height","256"),i.setAttribute("role","img"),i.setAttribute("aria-label","Dibujo ampliado");var l=p(".marco-obj",n);l&&(l.hidden=!0)}}})}}})(),(function(){var a=S.comprar;S.comprar=function(s,u){var d=a(s,u);try{var l=s.get("tienda")||"";if(!d[1]&&l.indexOf("r:")===0){var v=c.clasico;v.compReg=v.compReg||{};var f=(h.acc||{})[s.get("id")];f&&(v.compReg[l.slice(2)]=f[0])}}catch(g){}return d};var e=M.region;M.region=function(){e();var s=p(".saludo-hab"),u=x&&(c.clasico.compReg||{})[A];s&&u&&s.insertAdjacentHTML("beforeend",' <span class="recuerda">«¿Y qué tal te quedó '+b(u.charAt(0).toLowerCase()+u.slice(1))+"?»</span>"),O("#cuento li.abierto").forEach(function(d,l){p("img",d)||d.insertAdjacentHTML("afterbegin",'<img src="img/regiones/'+A+["","-a","-t","-n"][l%4]+'-480.webp" width="120" height="60" alt="" loading="lazy">')})};var t=["¡Ay, corazón!","Mire nomás,","¡Órale!","Fíjese que","¡Qué buen gusto!","Ande, ande,"],n=va;va=function(s,u){n(s,u);try{var d=O(".dlg .voz").pop(),l=p(".interior .dice b");if(d&&l&&!d.dataset.mul){d.dataset.mul="1";var v=p("b",d),f=t[Math.floor(X("mul"+l.textContent)()*t.length)];v&&v.insertAdjacentText("afterend"," "+f)}}catch(g){}};var r=S.recado;S.recado=function(s,u){var d=r(s,u);if(!d[1]){var l=(c.clasico.recado||{}).n|0;d[0]+=" "+["«Es urgente, no lo abras», te dice.","«Es la respuesta a lo de la mañana. Ve con cuidado».","«Con esto se arregla todo. ¡Gracias por ir y venir!»"][Math.min(2,l)]}return d},_t.push(["cristal-aura","region","Tu aura hace cantar a los cristales: toda la mina vibra con una sola nota.",function(){var s=Y();return A==="cristal"&&s&&s.acc&&s.acc.aura}],["arcoiris-pintada","region","Los colores de tu criatura se reflejan en la plaza y por un momento hay dos arcoíris.",function(){var s=Y();return A==="arcoiris"&&s&&s.paint}]);var o=M.criatura;M.criatura=function(){o();var s=p(".conviven");if(s&&c.pets.length>1&&!p("img",s)){var u=xe(),d=(u+1+Math.floor(X("amiga"+D()+u)()*(c.pets.length-1)))%c.pets.length;d!==u&&(s.insertAdjacentHTML("afterbegin",'<span class="juntas">'+ne(u,72,c.pets[u].name,' data-expr="happy"')+ne(d,72,c.pets[d].name,' data-expr="love"')+"</span>"),ke())}var l=p("#criatura-dyn .regla"),v=c.pets[xe()];if(l&&v&&v.born&&!p(".crayon",l.parentNode)){for(var f=Math.max(7,Math.min(30,Math.ceil((Date.now()-v.born)/864e5)+1)),g=[],m=0;m<f;m++)g.push(m<2?40+m*6:m<6?58+(m-2)*5:Math.min(100,80+(m-6)*1.5));l.insertAdjacentHTML("afterend",Cn(g,"#e64980").replace("M</text>","</text>").replace(/aria-label="[^"]*"/,'aria-label="Gráfica de crecimiento: bebé, joven y adulta"'))}};var i=he.pref;he.pref=function(s){var u=i(s);if(s.has("dalton")){var d=ae();d.dalton=s.getAll("dalton").indexOf("1")>=0,T.set("mitopia_pref",d)}return u}})();function oi(){var a=("0"+(Qe+1)).slice(-2)+"-"+("0"+pe.getDate()).slice(-2),e=xn.filter(function(n){return n[0]===a})[0];if(e){U.dataset.suceso=e[0];var t=p(".estandarte");t&&!$&&t.insertAdjacentHTML("beforeend",'<i class="suceso-luz" aria-hidden="true"></i>')}}function si(){var a=p(".pinata-zona");if(a){var e=Qe,t=e===11||e===0?"pinata":e===9||e===10?"ofrenda":e>=2&&e<=4?"huevos":"faroles",n={pinata:"Dale siete golpes para romperla.",ofrenda:"Coloca los siete elementos de la ofrenda: toca siete veces.",huevos:"Sacude el arbusto siete veces para encontrar los huevos.",faroles:"Enciende los siete faroles: toca siete veces."};a.classList.add("act-"+t),a.dataset.act=t;var r=p("#pinata-t");r&&!a.classList.contains("rota")&&(r.textContent=n[t]);var o=p(".titulo-pag h1");o&&t!=="pinata"&&(o.textContent={ofrenda:"Ofrenda del día",huevos:"Búsqueda de huevos",faroles:"Faroles del día"}[t])}}function ci(){O(".tarjeta[data-t=com]").forEach(function(a){var e=(a.dataset.n||"").toLowerCase();a.dataset.v=/sopa|caldo|pozole|ramen|guiso|ensalada|cereal|arroz|helado/.test(e)?"cuenco":/tamal|elote|maíz|maiz|taco|quesadilla|tortilla/.test(e)?"hoja":/atole|chocolate|jugo|agua|té|te |café|cafe|leche|malteada|ponche|refresco|limonada/.test(e)?"jarrito":"plato"})}function li(){try{var a=0;new PerformanceObserver(function(t){t.getEntries().forEach(function(n){n.duration>a&&(a=n.duration)})}).observe({type:"event",buffered:!0,durationThreshold:16});var e=function(){if(a){var t=T.get("mitopia_inp",{})||{},n=(location.pathname.split("/").pop()||"index.html").replace(/^(region|juego|boutique)-.*$/,"$1-*.html"),r=t[n]||[0,0,0];r[0]++,r[1]+=a,r[2]=Math.max(r[2],a),t[n]=r,T.set("mitopia_inp",t),a=0}};z.addEventListener("visibilitychange",function(){z.hidden&&e()}),addEventListener("pagehide",e)}catch(t){}}(function(){var a=M.mando;M.mando=function(){if(a(),!!He){var n=p("#vitales"),r=T.get("mitopia_inp",{})||{},o=Object.keys(r);n&&o.length&&n.insertAdjacentHTML("afterend",'<table class="tabla" id="toques"><tr><th>Página</th><th>Respuesta al toque (media)</th><th>La más lenta</th></tr>'+o.slice(0,12).map(function(i){return"<tr><td>"+b(i)+'</td><td class="n">'+Math.round(r[i][1]/r[i][0])+' ms</td><td class="n">'+Math.round(r[i][2])+" ms</td></tr>"}).join("")+'</table><p class="nota">Bueno: menos de 200 ms.</p>')}};var e=M.ajustes;M.ajustes=function(){e();var n=p("#ajustes-dyn fieldset form.fila");n&&!p("[name=dalton]",n)&&p("button",n).insertAdjacentHTML("beforebegin",'<input type="hidden" name="dalton" value="0"><label><input type="checkbox" name="dalton" value="1"'+(ae().dalton?" checked":"")+"> Colores para daltonismo</label>")}})();function Hn(a,e){var t=p(".marco-obj .ico",a);if(!t||t.style.backgroundImage.indexOf("/r-")<0)return K(a.dataset.t,a.dataset.id,e);var n=e/(parseFloat(t.style.width)||76);return'<span class="ico" role="img" aria-label="'+b(a.dataset.n||"")+'" style="width:'+e+"px;height:"+e+"px;background-image:"+t.style.backgroundImage.replace(/"/g,"'")+";background-size:"+parseFloat(t.style.backgroundSize)*n+"px auto;background-position:"+t.style.backgroundPosition.split(" ").map(function(r){return parseFloat(r)*n+"px"}).join(" ")+'"></span>'}var ui=ee;ee=function(){ui();try{try{window.MITOPIA_CLASICA.lz=[zn,It]}catch(a){}oi(),si(),ci(),ii(),li(),Oe().then(ri)}catch(a){console.error(a)}};function Bt(a){return oa[a]&&!Ce[a]?"olas":Ce[a]==="hielo"?"copos":Ce[a]==="coral"?"olas":Ce[a]==="roca"||Ce[a]===""?"grecas":"hojas"}function di(){var a=p(".interior .ten");if(a){var e=function(t,n){a.style.setProperty("--k",t),a.dataset.gesto=t,clearTimeout(a.__g),n&&(a.__g=setTimeout(function(){a.style.setProperty("--k",0),a.dataset.gesto=0},n))};z.addEventListener("mouseover",function(t){var n=t.target.closest&&t.target.closest(".tarjeta.comprable");!n||n===a.__c||(a.__c=n,e(n.classList.contains("agotado")?6:+n.dataset.rz>=3?2:3,1800))},{passive:!0}),z.addEventListener("focusin",function(t){var n=t.target.closest&&t.target.closest(".tarjeta.comprable");n&&e(n.classList.contains("agotado")?6:3,1800)}),setInterval(function(){!z.hidden&&!a.__c&&!$&&e([7,5,0][Math.floor(Math.random()*3)],2200),a.__c=null},7e3),R.get("dlg")==="ok"&&e(5,2600)}}(function(){var a=be;be=function(u,d){var l=_==="foto"&&p("#f-vis")&&p("#f-vis").value;return l?tt({tipo:"criatura",pet:JSON.parse(JSON.stringify(Object.assign({},u,{growth:Je(u),uid20:Pt(u)}))),o:{expr:(d||{}).expr,pose:(d||{}).pose,vista:l}}).then(function(v){return v?Dn(v):a(u,d)}):a(u,d)};var e=M.foto;M.foto=function(){e();var u=p("#f-form"),d=p("#f-pos");!u||p("#f-vis")||(u.insertAdjacentHTML("beforeend",'<label>Vista <select id="f-vis"><option value="">De frente</option><option value="tres">Tres cuartos</option><option value="perfil">Perfil</option></select></label>'),p("#f-vis").addEventListener("change",function(){d.dispatchEvent(new Event("change"))}))};var t=M.region;M.region=function(){t();var u=p(".mapa");if(!(!u||p(".pano"))){u.insertAdjacentHTML("afterend",'<details class="pano"><summary>'+N("mapa")+" Ver la panorámica de "+b(h.reg[A][0])+'</summary><div class="pano-v" tabindex="0" role="img" aria-label="Vista panorámica de '+b(h.reg[A][0])+': desliza para recorrerla"><div class="pano-in"><i class="pano-lejos"></i><i class="pano-cerca"></i></div></div><p class="nota centro">Desliza hacia los lados para recorrer la región completa: es un dibujo del doble de ancho que la escena.</p><style>.pano .pano-in{aspect-ratio:32/9;min-width:960px;max-height:none}.pano .pano-in img{object-position:50% 50%}.pano .pano-lejos{opacity:.22}.pano .pano-cerca{opacity:.4}</style></details>');var d=p(".pano"),l=p(".pano-v"),v="img/pano/"+(ge?"n-":"")+A;d.addEventListener("toggle",function(){if(d.open&&!p("img",d)){var y=new Image;y.alt="",y.width=2400,y.height=675,y.decoding="async",y.onerror=function(){y.onerror=null,y.src=v+"-1280.webp"},y.src=window.innerWidth*(window.devicePixelRatio||1)<900?v+"-1280.avif":v+"-2400.avif",p(".pano-in",d).insertBefore(y,p(".pano-in",d).firstChild),l.scrollLeft=0}}),l.addEventListener("scroll",function(){var y=l.scrollLeft;p(".pano-lejos",l).style.transform="translateX("+y*.45+"px)",p(".pano-cerca",l).style.transform="translateX("+-y*.35+"px)"},{passive:!0});var f=qa();if(f.length){var g=f[0][0],m=/navidad|posada|invierno|reyes|anio|nieve/.test(g)?"nieve":/muert|ofrenda|calaver|halloween/.test(g)?"ofrenda":/farol|lunar|luna|luz/.test(g)?"faroles":"picado";u.insertAdjacentHTML("beforeend",'<i class="fiesta-esc fe-'+m+'" data-fiesta="'+b(g)+'" title="Hoy: '+b(f[0][1])+'"></i>'+(m==="nieve"?'<i class="fiesta-esc fe-luces"></i>':""))}}};var n=(function(){var u=function(m,y){return'<path d="'+m+'" class="'+y+'"/>'},d=function(m,y,j,L){return'<circle cx="'+m+'" cy="'+y+'" r="'+j+'" class="'+L+'"/>'},l=function(m,y,j,L,E,w){return'<rect x="'+m+'" y="'+y+'" width="'+j+'" height="'+L+'" rx="'+E+'" class="'+w+'"/>'},v=function(m,y,j,L,E){return'<ellipse cx="'+m+'" cy="'+y+'" rx="'+j+'" ry="'+L+'" class="'+E+'"/>'},f=function(m){return'<path d="'+m+'" class="lk"/><path d="'+m+'" class="lc"/>'},g=function(m,y){return'<ellipse cx="'+m+'" cy="'+y+'" rx="5" ry="2.6" class="s" transform="rotate(-30 '+m+" "+y+')"/>'};return{estante:l(12,10,76,78,6,"w")+l(18,16,64,20,3,"b")+l(18,40,64,20,3,"b")+l(18,64,64,18,3,"b")+d(30,27,6,"c1")+l(44,21,12,13,3,"c3")+d(70,27,6,"c2")+l(24,46,10,13,3,"c2")+d(50,52,6,"c3")+l(64,46,12,13,3,"c1")+d(32,74,5,"c3")+d(50,74,5,"c1")+d(68,74,5,"c2")+g(27,24),mostrador:u("M22 38 V25 Q22 18 30 18 Q38 18 38 25 V38Z","g")+l(24,13,12,6,2,"c3")+l(58,22,26,17,3,"c2")+l(62,13,18,11,2,"b")+l(8,46,84,42,6,"w")+l(4,38,92,11,4,"w2")+l(18,57,64,22,5,"c1")+u("M50 60l2.6 5.4 5.9.7-4.4 4 1.2 5.8-5.3-3-5.3 3 1.2-5.8-4.4-4 5.9-.7z","c3")+g(14,42),barril:u("M22 14 Q8 51 22 88 H78 Q92 51 78 14Z","w")+u("M16 36 H84 M16 68 H84","n2")+u("M38 16 Q32 51 38 86 M62 16 Q68 51 62 86","n")+v(50,14,28,7,"w2")+g(30,26),cofre:u("M14 48 Q14 18 50 18 Q86 18 86 48Z","c1")+l(14,46,72,42,5,"w")+u("M30 20 V86 M70 20 V86","n")+l(43,40,14,17,3,"c3")+d(50,48,2.2,"k")+g(24,30),farol:d(50,29,25,"glow")+l(47,42,6,44,2,"w2")+u("M32 88 Q50 74 68 88Z","w2")+u("M34 14 H66 L61 44 H39Z","c3")+u("M50 15 V43","n")+u("M28 15 Q50 -2 72 15Z","c1")+d(50,4,3,"c2")+g(41,22),maceta:u("M50 56 Q26 42 32 14 Q52 28 50 56Z","v")+u("M50 56 Q74 42 70 10 Q50 26 50 56Z","v")+u("M50 56 Q42 30 50 6 Q59 30 50 56Z","v2")+d(50,24,5,"c3")+u("M30 60 H70 L64 88 H36Z","c1")+l(26,53,48,10,4,"c2")+g(36,70),caldero:d(38,22,5,"v2")+d(60,14,4,"v2")+d(52,28,3,"v2")+u("M16 40 Q8 88 50 88 Q92 88 84 40Z","k2")+v(50,40,37,9,"c2")+v(50,40,28,5,"v")+u("M26 86 L22 90 M74 86 L78 90","n2")+g(26,56),canasta:u("M24 52 Q50 4 76 52","n2")+d(36,46,10,"c1")+d(57,42,11,"c3")+d(73,48,8,"c2")+u("M12 50 H88 L79 88 H21Z","w")+u("M17 62 H83 M20 75 H80 M36 51 L40 87 M64 51 L60 87","n")+g(30,42),juguetes:d(38,20,6,"w")+d(62,20,6,"w")+d(50,32,15,"w")+v(50,37,6,4.4,"b")+d(44,29,1.8,"k")+d(56,29,1.8,"k")+l(12,44,76,44,7,"c1")+l(8,38,84,11,4,"c2")+u("M50 54l3.4 7 7.6.9-5.7 5.2 1.5 7.5-6.8-3.9-6.8 3.9 1.5-7.5-5.7-5.2 7.6-.9z","c3")+g(20,56),vitrina:l(12,18,76,70,6,"w")+l(18,24,64,42,4,"g")+u("M26 62 Q26 42 38 42 Q50 42 50 62Z","c1")+u("M32 60 V46 M38 60 V43 M44 60 V46","n")+d(66,53,8,"b")+g(63,50)+l(18,70,64,12,3,"w2")+d(50,76,2.6,"c3")+u("M24 30 L34 26","s2"),ancla:f("M50 24 V78 M34 36 H66 M20 58 Q24 84 50 80 Q76 84 80 58")+d(50,15,8,"n2")+u("M14 62 L20 52 L28 60Z","c2")+u("M86 62 L80 52 L72 60Z","c2"),anfora:u("M36 26 Q18 26 26 44 M64 26 Q82 26 74 44","n2")+u("M38 12 H62 Q60 26 70 36 Q88 58 66 88 H34 Q12 58 30 36 Q40 26 38 12Z","c1")+u("M23 54 Q50 64 77 54","n")+u("M28 68 l7 -6 7 6 8 -6 8 6 7 -6 7 6","n")+l(35,8,30,7,3,"c3")+g(32,44),escudos:l(8,12,84,9,4,"w2")+l(10,14,7,74,3,"w2")+l(83,14,7,74,3,"w2")+u("M22 28 H46 V48 Q46 62 34 68 Q22 62 22 48Z","c1")+d(34,45,6,"c3")+u("M54 28 H78 V48 Q78 62 66 68 Q54 62 54 48Z","c3")+u("M66 34 V62 M56 44 H76","n")+u("M6 88 H21 M79 88 H94","n2")+g(27,34),muneco:d(50,66,22,"b")+d(50,34,15,"b")+u("M36 44 Q50 52 64 44 L66 51 Q50 60 34 51Z","c1")+u("M60 50 L68 66 L60 68Z","c1")+l(38,8,24,14,3,"c2")+l(32,20,36,5,2,"c2")+d(45,32,1.9,"k")+d(55,32,1.9,"k")+u("M50 36 L62 39 L50 41Z","c3")+d(50,62,2,"k")+d(50,72,2,"k")+g(40,58),seta:u("M38 54 Q32 88 40 88 H60 Q68 88 62 54Z","b")+u("M8 56 Q10 16 50 16 Q90 16 92 56 Q50 68 8 56Z","c1")+d(30,38,6,"b")+d(54,30,8,"b")+d(74,44,5,"b")+d(44,50,3.4,"b")+g(22,34)}})(),r={clasica:["estante","mostrador"],marea:["vitrina","ancla"],corsaria:["barril","cofre"],sombras:["maceta","farol"],peluche:["juguetes","canasta"],faroles:["farol","anfora"],sierpe:["anfora","vitrina"],embrujado:["caldero","farol"],hadas:["seta","maceta"],ciudadela:["escudos","barril"],escudos:["escudos","cofre"],desierto:["anfora","canasta"],nevada:["muneco","estante"]};function o(u,d){return'<svg class="mueble '+d+'" viewBox="0 -4 100 96" aria-hidden="true" focusable="false">'+n[u]+"</svg>"}function i(u){var d="",l;for(l=0;l<20;l++)d+='<path d="M'+l*20+" 0 H"+(l*20+20)+" V14 "+(u===1?"L"+(l*20+10)+" 26Z":u===2?"V20 H"+l*20+"Z":"Q"+(l*20+10)+" 30 "+l*20+" 14Z")+'" class="'+(l%2?"b":"c1")+'"/>';return'<svg class="toldo" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+d+"</svg>"}var s=M.tienda;M.tienda=function(){s();var u=p("#tienda-dyn"),d=R.get("u")||x,l=d===x?c:_e(d)||{},v=l&&l.tienda;if(!(!u||!v||p(".letrero-mio"))){var f=R.get("prev"),g=r[f]?f:r[v.diseno]?v.diseno:"clasica",m=Object.keys(r).indexOf(g);u.insertAdjacentHTML("afterbegin",'<div class="escaparate" data-diseno="'+g+'">'+i(m%3)+'<div class="letrero-mio"><span>'+b(v.nombre||"Mi tienda")+"</span></div>"+o(r[g][0],"m1")+o(r[g][1],"m2")+'<i class="tapete"></i></div>')}}})();function fi(){var a=p("#applet");if(!(!a||!A||!h.juegos||!h.juegos[A])){var e=h.juegos[A][1];U.dataset.motivo=Bt(e),a.classList.add("tablero"),a.dataset.region=e,p(".tablero-rot",a.parentNode)||a.insertAdjacentHTML("beforebegin",'<div class="tablero-rot">'+N("j"+A)+" <b>"+b(h.juegos[A][0])+"</b> · "+b((h.reg[e]||[(h.tierras||{})[e]||""])[0])+"</div>")}}function pi(){O("table.tabla").forEach(function(a){var e=a.parentNode;if(!(!e||e.classList.contains("tabla-rueda")||a.scrollWidth<=e.clientWidth+1)){var t=z.createElement("div");t.className="tabla-rueda",t.tabIndex=0,t.setAttribute("role","region"),t.setAttribute("aria-label","Tabla: desliza hacia los lados para verla completa"),e.insertBefore(t,a),t.appendChild(a)}})}var mi=ee;ee=function(){mi();try{di(),fi(),pi()}catch(a){console.error(a)}};var sa=null;function Sn(){if(sa)return sa;var a=p("#isla-datos");try{sa=a?JSON.parse(a.textContent):null}catch(e){sa=null}return sa}function le(a,e){return"left:"+(a/sa.w*100).toFixed(2)+"%;top:"+(e/sa.h*100).toFixed(2)+"%"}var qn=["Lo que se cuida, crece.","Hoy es buen día para visitar un lugar nuevo.","Un Mitopunto guardado también es una semilla.","Quien comparte su comida nunca come solo.","Las raíces no se ven, pero sostienen todo.","Descansa: hasta las hojas duermen de noche.","Pregunta al río: siempre sabe por dónde seguir.","Lo pequeño de hoy es la sombra de mañana.","Un amigo nuevo vale más que un cofre lleno.","Mira hacia arriba de vez en cuando.","El que siembra con paciencia cosecha con calma.","Cada anillo de mi tronco fue un año difícil y un año bueno.","No hay prisa: el fruto cae cuando está listo.","Hoy alguien necesita un saludo tuyo.","La lluvia también es un regalo.","Guarda un poco, regala un poco, disfruta un poco.","Las mejores cosas se aprenden jugando.","Quien conoce muchas tierras entiende mejor la suya.","Una casa es donde te esperan.","El viento trae noticias: lee El Heraldo.","Tu criatura te mira más de lo que crees.","Barre tu rincón y el mundo queda más limpio.","Lo torcido también tiene su encanto, mira mis ramas.","Una rama sola se rompe; muchas juntas, no.","Si no sabes qué hacer, haz algo amable.","El faro no persigue a los barcos: solo brilla.","Cada concha guarda el ruido del mar.","Hoy puedes empezar otra vez.","Lo que das al árbol, el árbol lo devuelve.","Gracias por venir a verme."];function _n(){return qn[Math.floor(X("susurro"+D())()*qn.length)]}var nt=[["bolsa","Juntar 100,000 Mitopuntos en la bolsa",function(){return c.coins>=1e5}],["viajes","Visitar las 9 tierras",function(){return $tc(G().visTie)>=9}],["medallas","Ganar 5 medallas",function(){return $a().filter(function(a){return a[2]}).length>=5}],["familia","Cuidar a 2 criaturas",function(){return c.pets.length>=2}],["nivel","Llegar al nivel 5",function(){return c.level>=5}],["pesca","Pescar o recolectar 10 veces",function(){return(G().pescas|0)>=10}],["conchas","Juntar 10 conchas en la playa",function(){return(G().conchas|0)>=10}],["libros","Leer 3 libros de la Biblioteca",function(){return Object.keys(G().leidos||{}).length>=3}],["frutos","Recoger 7 frutos del Gran Árbol",function(){return(G().frutos|0)>=7}]];function Ut(a){for(var e=0;e<nt.length;e++)if(nt[e][0]===a)return nt[e];return null}function On(){var a=G(),e=0;return(a.listones||[]).forEach(function(t){var n=Ut(t.k);n&&!t.ok&&n[2]()&&(t.ok=D(),c.coins+=3e3,e++,W("Cumplimos un deseo del Gran Árbol."))}),e&&Le(),e}function _a(){return $a().filter(function(a){return a[2]}).length+(G().listones||[]).filter(function(a){return a.ok}).length}S.fruto=function(){if(_!=="isla"&&_!=="arbol")return["El fruto cae en el Centro de Mitopía.",1];var a=oe("explora");if(a["isla:fruto"])return["El Gran Árbol ya te dio su fruto de hoy. Mañana madura otro.",1];a["isla:fruto"]=1;var e=c.clasico;if(e.frutos=(e.frutos|0)+1,Math.random()<.6){var t=ye();return c.inv[t]=(c.inv[t]|0)+1,W("Cayó un fruto del Gran Árbol."),["El fruto cayó en tus manos: dentro venía "+h.com[t][0]+". Ya está en tu mochila."]}var n=1e3+Math.floor(Math.random()*3100);return c.coins+=n,W("Cayó un fruto del Gran Árbol."),["El fruto se abrió y soltó "+q(n)+" Mitopuntos dorados."]},S.manantial=function(){if(_!=="isla")return["El manantial está en el Centro de Mitopía.",1];var a=oe("explora");if(a["pesca:isla"])return["Ya pescaste hoy en el manantial. Los peces también descansan.",1];a["pesca:isla"]=1;var e=c.clasico,t=Math.random();if(e.pescas=(e.pescas|0)+1,t<.55){var n=ye();return c.inv[n]=(c.inv[n]|0)+1,W("Pescamos en el manantial de las raíces."),["¡Picó! Del manantial salió "+h.com[n][0]+". Ya está en tu mochila."]}var r=1200+Math.floor(Math.random()*4e3);return c.coins+=r,["Entre las raíces del manantial brillaban "+q(r)+" Mitopuntos."]},S.playa=function(){if(_!=="isla")return["La playa está en el Centro de Mitopía.",1];var a=oe("explora");if(a["isla:playa"])return["Hoy ya recorriste la playa. La marea traerá más conchas mañana.",1];a["isla:playa"]=1;var e=c.clasico,t=1+Math.floor(Math.random()*3),n=500+Math.floor(Math.random()*1600);return e.conchas=(e.conchas|0)+t,c.coins+=n,W("Juntamos conchas en la playa."),["Encontraste "+t+(t===1?" concha":" conchas")+" y "+q(n)+" Mitopuntos que dejó la marea. Llevas "+e.conchas+" conchas."]};var Rn={cueva:"Detrás de la cascada hay una cueva fresca. Alguien dejó ahí una bolsita con 4,000 Mitopuntos.",nido:"En lo alto de la copa hay un nido vacío… con 4,000 Mitopuntos brillantes.",ardilla:"La ardilla guardaba 4,000 Mitopuntos en su hueco y te los presta «para siempre»."};S.rincon=function(a){var e=a.get("k");if(_!=="isla"||!Rn[e])return["Ese rincón no existe.",1];var t=c.clasico;return t.rincones=t.rincones||{},t.rincones[e]?["Ya conoces este rincón.",1]:(t.rincones[e]=D(),c.coins+=4e3,W("Descubrimos un rincón secreto del Centro de Mitopía."),["¡Rincón secreto! "+Rn[e]])},S.liston=function(a){var e=a.get("k"),t=Ut(e);if(_!=="arbol"||!t)return["Ese deseo no existe.",1];var n=c.clasico;return n.listones=n.listones||[],n.listones.some(function(r){return r.k===e})?["Ese listón ya cuelga de tu rama.",1]:n.listones.filter(function(r){return!r.ok}).length>=3?["Tu rama sostiene tres deseos a la vez. Cumple uno y cuelga otro.",1]:(n.listones.push({k:e,d:D()}),W("Colgamos un listón de deseo en el Gran Árbol."),["Colgaste un listón: «"+t[1]+"». Cuando lo cumplas, el árbol lo marcará y te dará 3,000 Mitopuntos."])},S.liston_quita=function(a){var e=a.get("k"),t=c.clasico;return _!=="arbol"?["Los listones se cuelgan dentro del árbol.",1]:(t.listones=(t.listones||[]).filter(function(n){return n.k!==e||n.ok}),["Descolgaste ese listón."])};var vi={ardilla:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20q-6-8 1-12q3 2 1 8z" fill="#c98d52" stroke="#3b2416" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="13" cy="15" rx="5" ry="6" fill="#a8703a" stroke="#3b2416" stroke-width="1.6"/><circle cx="15" cy="8" r="4.2" fill="#a8703a" stroke="#3b2416" stroke-width="1.6"/><circle cx="16.6" cy="7.4" r=".9" fill="#3b2416"/><path d="M12.6 4.8l.4-2.6 2 1.8z" fill="#a8703a" stroke="#3b2416" stroke-width="1.2" stroke-linejoin="round"/></svg>',pajaro:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="11" cy="13" rx="7" ry="6" fill="#4dabf7" stroke="#3b2416" stroke-width="1.6"/><path d="M4 12l-3 3 4 0z" fill="#4dabf7" stroke="#3b2416" stroke-width="1.3" stroke-linejoin="round"/><path d="M18 12l4 1.4-4 1.6z" fill="#ffd23f" stroke="#3b2416" stroke-width="1.2" stroke-linejoin="round"/><circle cx="14" cy="11.4" r="1" fill="#3b2416"/><path d="M8 14q3 3 6 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></svg>',buho:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l2-5 3 3h4l3-3 2 5v6q0 7-7 7t-7-7z" fill="#a8703a" stroke="#3b2416" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="11" r="3.2" fill="#fff7d6" stroke="#3b2416" stroke-width="1.2"/><circle cx="15" cy="11" r="3.2" fill="#fff7d6" stroke="#3b2416" stroke-width="1.2"/><circle cx="9" cy="11" r="1.3" fill="#3b2416"/><circle cx="15" cy="11" r="1.3" fill="#3b2416"/><path d="M12 13l-1.4 2.4h2.8z" fill="#ffd23f" stroke="#3b2416" stroke-width="1"/></svg>'},hi='<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M5 15v17M35 15v17" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"/><path d="M6 22h28v9H6z" fill="#e0b673" stroke="#3b2416" stroke-width="1.8" stroke-linejoin="round"/><circle cx="13" cy="20" r="3" fill="#ff7a5c" stroke="#3b2416" stroke-width="1.2"/><circle cx="20" cy="20" r="3" fill="#ffd23f" stroke="#3b2416" stroke-width="1.2"/><circle cx="27" cy="20" r="3" fill="#8fd14f" stroke="#3b2416" stroke-width="1.2"/><path d="M2 14L8 3h24l6 11q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0z" fill="#fff" stroke="#3b2416" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 3L8 14q3 4 6 0V3zM20 3v11q3 4 6 0V3zM32 3l0 0" fill="#ff6fa5" opacity=".9"/></svg>',Pn='<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M-6 8q40 6 70 34" fill="none" stroke="#7c4f24" stroke-width="7" stroke-linecap="round"/><g stroke="#3b2416" stroke-width="2.2" stroke-linejoin="round"><path d="M20 14q14-16 30-6q-8 16-30 6z" fill="#3ecf8e"/><path d="M38 26q18-10 30 4q-14 12-30-4z" fill="#58d68d"/><path d="M12 24q2 18 20 22q4-16-20-22z" fill="#2f9f72"/><path d="M56 40q16-2 22 14q-18 4-22-14z" fill="#3ecf8e"/></g></svg>',Nn={};Mn=function(){if(_==="isla"){var a=Sn(),e=p(".isla-m"),t=p(".isla-m .lienzo"),n=t&&p("img",t);if(!(!a||!t||!n)){var r="",o=pe.getHours(),i=a.puntos,s=G()||{},u=x?oe("explora"):{},d=X("isla"+D()),l=ia(),f=Date.now()%(6*36e5)<36e5,g,m,y;if(l!=="verano"&&a.copa){var j=a.copa,L="img/copa-"+l;r+='<img class="copa-est" alt="" src="'+L+'.webp" srcset="'+L+".webp 700w, "+L+'-2x.webp 1400w" sizes="(max-width:520px) 350px, 700px" width="'+(j[2]-j[0])+'" height="'+(j[3]-j[1])+'" style="'+le(j[0],j[1])+";width:"+((j[2]-j[0])/a.w*100).toFixed(2)+'%">'}$||a.chimeneas.forEach(function(I,Z){r+='<i class="humo" style="'+le(I[0],I[1])+";animation-delay:-"+(Z*.9).toFixed(1)+'s"></i>'});if(x){var E=Math.min(10,_a()),w=i.rama[0],k=i.listones[0];for(g=0;g<E;g++)r+='<i class="farolito" style="'+le(w[0]+(k[0]-w[0])*(g+.5)/10,w[1]+(k[1]-w[1])*(g+.5)/10+10)+'"></i>';var C=i.listones[1],H=i.rama[1];(s.listones||[]).slice(-6).forEach(function(I,Z){r+='<i class="liston l'+Z%6+(I.ok?" ok":"")+'" style="'+le(C[0]+(H[0]-C[0])*(Z+.5)/6,C[1]+(H[1]-C[1])*(Z+.5)/6+8)+'"></i>'})}if(x&&!u["isla:fruto"]){var B=i.fruto[Math.floor(d()*i.fruto.length)];r+='<a class="fruto" href="isla.html?accion=fruto" style="'+le(B[0],B[1])+'" aria-label="El fruto de hoy: tócalo para que caiga" title="El fruto de hoy"></a>'}if(x&&i.secretos.forEach(function(I){(s.rincones||{})[I[0]]||(r+='<a class="rincon" href="isla.html?accion=rincon&k='+I[0]+'" style="'+le(I[1],I[2])+'" aria-label="Algo se mueve por aquí"></a>')}),i.animales.forEach(function(I){r+='<i class="animalito a-'+I[0]+'" style="'+le(I[1],I[2])+'">'+vi[I[0]]+"</i>"}),!$){var J=Object.keys(a.senderos),F=Object.keys(h.esp),V=o>=9&&o<19?6:4;for(g=0;g<V;g++){var P=a.senderos[J[Math.floor(d()*J.length)]],Q=P[0],Ke=P[P.length-1],ca=F[Math.floor(d()*F.length)];r+='<i class="habitante" title="'+b(h.esp[ca][0])+'" style="--x0:'+(Q[0]/a.w*100).toFixed(1)+"%;--y0:"+(Q[1]/a.h*100).toFixed(1)+"%;--x1:"+(Ke[0]/a.w*100).toFixed(1)+"%;--y1:"+(Ke[1]/a.h*100).toFixed(1)+"%;animation-duration:"+(16+d()*14).toFixed(0)+"s;animation-delay:-"+(d()*12).toFixed(0)+"s;background-image:url(img/criaturas/b-"+ca+".webp)"+(Ke[0]<Q[0]?";--giro:-1":"")+'"></i>'}}x&&c.pets.length&&(r+='<span class="mi-cria" style="'+le(i.casa[0],i.casa[1])+'" title="'+b(Y().name)+' te espera">'+ne("activa",48,Y().name+" junto a Tu casa",' data-expr="happy"')+"</span>"),(pe.getDay()===0||pe.getDay()===6)&&[[560,455],[330,565]].forEach(function(I){r+='<a class="puesto" href="curiosidades.html?en=coralina-baul-de-las-mareas" style="'+le(I[0],I[1])+'" aria-label="El Capitán Ancla vino de Ciudad Coralina con su baúl: ver las curiosidades" title="El baúl del Capitán Ancla, solo en fin de semana">'+hi+"</a>"});var la=qa();if(la.length){var We=la[0][0],yi=/navidad|invierno|posada|nieve|reyes/.test(We)?"nieve":/muert|ofrenda|hallow/.test(We)?"ofrenda":/faro|luna|linterna/.test(We)?"faroles":"picado";r+='<i class="fiesta-esc fe-'+yi+' isla-fiesta" title="Hoy: '+b(la[0][1])+'"></i>'}var ji={mercado:1,boutique:1,bazar:1,pinceles:1,banco:1};if(Object.keys(a.puertas).forEach(function(I){var Z=a.puertas[I];if(ji[I]){var Xe=I==="banco"?o>=8&&o<20?"Abierto":"Cajero 24 h":I==="bazar"&&!Ia()?"Hoy no vino":f?"¡Llegó mercancía!":"Abierto";r+='<span class="estado-t'+(/mercancía/.test(Xe)?" nuevo":"")+'" style="'+le(Z[0]-14,Z[1]-78)+'">'+Xe+"</span>"}Nn[I]&&(r+='<span class="rot-isla" style="'+le(Z[0],Z[1]+4)+'">'+Nn[I]+"</span>")}),t.insertAdjacentHTML("beforeend",r),!$){e.insertAdjacentHTML("beforeend",'<i class="nube-i n1"></i><i class="nube-i n2"></i><i class="hojas-pp h1">'+Pn+'</i><i class="hojas-pp h2">'+Pn+"</i>");var Mi=function(I){var Z=e.getBoundingClientRect();e.style.setProperty("--px",((I.clientX-Z.left)/Z.width*2-1).toFixed(3)),e.style.setProperty("--py",((I.clientY-Z.top)/Z.height*2-1).toFixed(3))};e.addEventListener("pointermove",Mi,{passive:!0}),addEventListener("scroll",function(){var I=e.getBoundingClientRect();e.style.setProperty("--py",Math.max(-1,Math.min(1,-(I.top/(innerHeight||1)))).toFixed(3))},{passive:!0})}ke();var ua=p(".mi-cria",t);ua&&!$&&O("map[name=m-isla] area").forEach(function(I){I.addEventListener("click",function(Z){if(!(Z.detail===0||Z.ctrlKey||Z.metaKey||Z.shiftKey||e.dataset.yendo)){var Xe=(I.dataset.orig||I.coords).split(",").map(Number);Z.preventDefault(),e.dataset.yendo="1",ua.classList.add("anda"),ua.style.left=(Xe[0]+Xe[2])/2/a.w*100+"%",ua.style.top=Xe[3]/a.h*100+"%",setTimeout(function(){location.href=I.getAttribute("href")},620)}})}),addEventListener("pageshow",function(I){I.persisted&&(delete e.dataset.yendo,ua&&(ua.classList.remove("anda"),ua.style.cssText=le(i.casa[0],i.casa[1])))});var ot=p("#isla-zoom");ot&&ot.addEventListener("click",function(){var I=e.classList.toggle("zoom");ot.textContent=I?"Alejar":"Acercar",ot.setAttribute("aria-pressed",I?"true":"false"),n.sizes=I?"1920px":"(max-width:520px) 480px, 960px",I&&(e.scrollLeft=(e.scrollWidth-e.clientWidth)/2,e.scrollTop=(e.scrollHeight-e.clientHeight)*.35),dispatchEvent(new Event("resize"))});var ze=null;e.addEventListener("pointerdown",function(I){!e.classList.contains("zoom")||I.pointerType==="touch"||(ze=[I.clientX,I.clientY,e.scrollLeft,e.scrollTop,0])}),addEventListener("pointermove",function(I){if(ze){var Z=I.clientX-ze[0],Xe=I.clientY-ze[1];Math.abs(Z)+Math.abs(Xe)>6&&(ze[4]=1),e.scrollLeft=ze[2]-Z,e.scrollTop=ze[3]-Xe}},{passive:!0}),addEventListener("pointerup",function(){ze&&ze[4]&&(e.dataset.arrastro="1",setTimeout(function(){delete e.dataset.arrastro},60)),ze=null}),e.addEventListener("click",function(I){e.dataset.arrastro&&(I.preventDefault(),I.stopPropagation())},!0)}}},(function(){var a=M.isla;M.isla=function(){a&&a();var e=p("#isla-dyn");if(!(!e||e.dataset.listo)){e.dataset.listo="1";var t=ia(),r={invierno:"Invierno: la copa amaneció nevada",primavera:"Primavera: el árbol está en flor",verano:"Verano: el árbol está cargado de frutos",otono:"Otoño: la copa se puso dorada"},o=x?oe("explora"):{};x&&On(),e.innerHTML='<p class="fila isla-barra"><button type="button" class="btn chico" id="isla-zoom" aria-pressed="false">Acercar</button><a class="btn chico verde" href="arbol.html">'+N("arbol")+' Entrar al árbol</a><a class="btn chico azul" href="mirador.html">'+N("mapa")+' Mirador</a><a class="btn chico" href="tiendas.html">'+N("bolsa")+" Tiendas</a>"+(x?'<a class="btn chico azul'+(o["pesca:isla"]?" hecho":"")+'" href="isla.html?accion=manantial">'+N("gota")+" Manantial"+(o["pesca:isla"]?" (mañana)":"")+'</a><a class="btn chico'+(o["isla:playa"]?" hecho":"")+'" href="isla.html?accion=playa">'+N("estrella")+" Playa"+(o["isla:playa"]?" (mañana)":"")+"</a>":"")+'</p><p class="isla-susurro"><b>El árbol susurra:</b> «'+b(_n())+'»</p><p class="isla-nota">'+b(r[t])+(x?" · tu rama tiene "+_a()+(_a()===1?" farolito":" farolitos"):"")+"</p>"}},M.arbol=function(){var e=p("#arbol-dyn");if(e){var t=G()||{},n=x?oe("explora"):{},r=x?_a():0,o=x?t.listones||[]:[],i="";x&&On(),i+='<div class="caja" id="susurro"><h2>El susurro de hoy</h2><div class="in"><p class="arbol-susurro">«'+b(_n())+'»</p><p class="mini">El corazón del árbol dice algo distinto cada día.</p></div></div>',x&&(i+='<div class="caja" id="rama"><h2>Tu rama</h2><div class="in"><p>Tu rama tiene <b>'+r+"</b> "+(r===1?"farolito":"farolitos")+': uno por cada medalla ganada y por cada deseo cumplido. Se ven colgados en el Centro de Mitopía.</p><p class="arbol-rama">'+new Array(Math.min(r,24)+1).join('<i class="farolito fijo"></i>')+(r?"":'<span class="mini">Aún no hay farolitos. Gana tu primera medalla en el <a href="pasaporte.html">Pasaporte</a>.</span>')+"</p><h3>Listones de deseos</h3>"+(o.length?'<ul class="arbol-listones">'+o.map(function(s,u){var d=Ut(s.k);return d?'<li class="'+(s.ok?"ok":"")+'"><i class="liston l'+u%6+(s.ok?" ok":"")+' fijo"></i> '+b(d[1])+(s.ok?" <b>· cumplido el "+b(s.ok)+"</b>":' <a class="btn chico gris" href="arbol.html?accion=liston_quita&k='+s.k+'">Descolgar</a>')+"</li>":""}).join("")+"</ul>":'<p class="mini">Cuelga una meta tuya. Cuando la cumplas, el árbol la marca y te da 3,000 Mitopuntos.</p>')+'<form action="arbol.html" method="get" class="fila"><input type="hidden" name="accion" value="liston"><label for="ls-k">Nuevo deseo:</label> <select id="ls-k" name="k">'+nt.filter(function(s){return!o.some(function(u){return u.k===s[0]})}).map(function(s){return'<option value="'+s[0]+'">'+b(s[1])+"</option>"}).join("")+'</select> <button class="btn chico" type="submit">Colgar listón</button></form></div></div>',i+='<div class="caja"><h2>El fruto de hoy</h2><div class="in"><p>'+(n["isla:fruto"]?"Hoy ya recogiste tu fruto. Mañana madura otro.":'Hay un fruto maduro en la copa. <a class="btn chico verde" href="arbol.html?accion=fruto">Sacudir la rama</a>')+" Llevas "+(t.frutos|0)+" frutos.</p></div></div>"),i+='<p class="fila"><a class="btn" href="regalo.html">'+N("regalo")+' Regalo diario</a><a class="btn azul" href="mirador.html">'+N("mapa")+' Subir al mirador</a><a class="btn gris" href="isla.html">Salir al Centro de Mitopía</a></p>',e.innerHTML=i}},M.mirador=function(){var e=p("#mirador-dyn");if(e){var t=(G()||{}).visTie||{},n=Object.keys($tt),r=0,o='<div class="mirador"><i class="mir-sol"></i><div class="mir-mar"></div><div class="mir-islas">';n.forEach(function(i,s){var u=!!t[i];u&&r++,o+=u?'<a class="mir-isla f'+s%3+'" href="'+$tp(i)+'"><img src="'+$tim(i)+'" width="96" height="54" loading="lazy" alt=""><b>'+b($tt[i])+"</b></a>":'<span class="mir-isla f'+s%3+' lejos" title="Una tierra que aún no visitas"><i></i><b>¿?</b></span>'}),o+='</div><i class="mir-baranda"></i></div><p class="centro">Desde aquí distingues <b>'+r+"</b> de "+n.length+' tierras. Las que aún no visitas se pierden en la bruma: viaja a ellas desde el <a href="mapa.html">mapa de Mitopía Central</a>.</p><p class="fila"><a class="btn" href="cielo.html">'+N("estrella")+' Mirar el cielo</a><a class="btn gris" href="arbol.html">Bajar</a></p>',e.innerHTML=o}}})();var re=(function(){var a='stroke="#3b2416" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"',e=function(m,y){return'<path d="'+m+'" fill="'+(y||"none")+'" '+a+"/>"},t=function(m,y,j,L){return'<circle cx="'+m+'" cy="'+y+'" r="'+j+'" fill="'+L+'" '+a+"/>"},n=function(m,y,j,L,E,w){return'<rect x="'+m+'" y="'+y+'" width="'+j+'" height="'+L+'" rx="'+E+'" fill="'+w+'" '+a+"/>"},r=function(m,y,j,L,E){return'<ellipse cx="'+m+'" cy="'+y+'" rx="'+j+'" ry="'+L+'" fill="'+E+'" '+a+"/>"},o=function(m,y){return'<ellipse cx="'+m+'" cy="'+y+'" rx="4" ry="2" fill="#fff" opacity=".7" transform="rotate(-30 '+m+" "+y+')"/>'},i="#fffaf0",s="#a8703a",u="M24 8l4.6 9.6 10.4 1.4-7.6 7.2 1.9 10.4L24 31.6 14.7 36.6l1.9-10.4L9 19l10.4-1.4z",d="M24 38C6 26 12 10 24 18c12-8 18 8 0 20z",l={pelota:function(m,y){return t(24,25,15,m)+e("M10 21q14 8 28 0M13 34q11-7 22 0")+e("M24 10v30",null)+o(18,17)},cuerda:function(m,y){return e("M12 34q12-34 24 0","none")+n(8,30,7,13,3,m)+n(33,30,7,13,3,m)+o(11,33)},sonaja:function(m,y){return n(21,26,6,16,3,y)+t(24,17,11,m)+t(20,15,1.8,i)+t(27,19,1.8,i)+t(25,12,1.8,i)+o(19,12)},trompo:function(m,y){return n(22,7,4,10,2,y)+e("M10 17h28l-14 24z",m)+e("M14 23h20",null)+o(17,20)},libro:function(m,y){return e("M9 11h25a5 5 0 0 1 5 5v23H14a5 5 0 0 1-5-5z",m)+e("M14 34h25v5H14a2.5 2.5 0 0 1 0-5z",i)+n(15,16,16,7,2,i)+e(u.replace(/[\d.]+/g,function(j){return(+j*.28+17.4).toFixed(1)}),y)+o(13,14)},ocarina:function(m,y){return e("M8 26q0-12 16-12q10 0 12 6l5-5 3 5-6 6q0 12-14 12q-16 0-16-12z",m)+t(18,24,2,"#3b2416")+t(25,22,2,"#3b2416")+t(24,30,2,"#3b2416")+o(13,20)},tambor:function(m,y){return e("M9 16v16q15 9 30 0V16",m)+r(24,16,15,6,i)+e("M9 20l8 14M17 22l7 14M24 22l8 13M32 22l7 10",null)+e("M30 6l8 9M18 6l-8 9","none")},marimba:function(m,y){return[0,1,2,3,4].map(function(j){return n(7+j*7,14+j*2,6,24-j*4,2,[m,y,"#ffd23f","#3ecf8e","#4dabf7"][j])}).join("")+e("M6 12h37",null)},campana:function(m,y){return e("M24 8q13 2 13 20l3 6H8l3-6q0-18 13-20z",m)+t(24,38,3.4,y)+t(24,7,2.6,y)+o(17,16)},taza:function(m,y){return e("M10 18h24v10q0 10-12 10t-12-10z",i)+e("M34 21q8 0 8 6t-8 6",null)+r(22,18,12,3.6,m)+e("M18 12q-3-4 0-7M26 12q-3-4 0-7","none")},frasco:function(m,y){return n(17,7,14,7,2,y)+e("M14 16h20l3 6v14a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V22z",m)+n(15,24,18,9,2,i)+o(16,20)},hoja:function(m,y){return e("M8 38q-2-26 30-30q4 30-30 30z",m)+e("M10 36q10-16 24-24M18 28l1-9M24 22l8 1",null)},marco:function(m,y){return n(7,9,34,30,4,m)+n(13,15,22,18,2,i)+e("M13 30l7-7 5 5 4-4 6 6",null)+t(30,20,2.4,y)},chispas:function(m,y){return e(u.replace(/[\d.]+/g,function(j){return(+j*.55+2).toFixed(1)}),m)+e(u.replace(/[\d.]+/g,function(j){return(+j*.36+26).toFixed(1)}),y)+t(36,14,2.6,m)+t(12,36,2.2,y)},estrella:function(m){return e(u,i)+e(u.replace(/[\d.]+/g,function(y){return(+y*.72+6.7).toFixed(1)}),m)},corazon:function(m){return e(d,i)+e(d.replace(/[\d.]+/g,function(y){return(+y*.7+7.2).toFixed(1)}),m)},nube:function(m){return e("M12 34a8 8 0 0 1 2-15a10 10 0 0 1 19-2a8 8 0 0 1 3 17z",m)+o(18,20)},luna:function(m){return e("M30 8a16 16 0 1 0 10 26a13 13 0 0 1-10-26z",m)},sol:function(m){return[0,1,2,3,4,5,6,7].map(function(y){var j=y*.785;return e("M"+(24+13*Math.cos(j)).toFixed(1)+" "+(24+13*Math.sin(j)).toFixed(1)+"L"+(24+19*Math.cos(j)).toFixed(1)+" "+(24+19*Math.sin(j)).toFixed(1),null)}).join("")+t(24,24,10,m)+o(20,20)},flor:function(m,y){return[0,1,2,3,4].map(function(j){var L=j*1.257-1.57;return t((24+10*Math.cos(L)).toFixed(1),(24+10*Math.sin(L)).toFixed(1),7,m)}).join("")+t(24,24,5.6,y)},banca:function(m,y){return n(8,16,32,8,3,m)+n(8,26,32,6,3,m)+e("M12 32v9M36 32v9M12 24v2M36 24v2",null)+o(13,19)},fuente:function(m,y){return r(24,36,16,5,"#d9dde3")+n(21,18,6,18,2,"#d9dde3")+r(24,18,10,3.6,"#7fd3ff")+e("M24 16q-9-12-12 4M24 16q9-12 12 4",null)},farol:function(m,y){return n(22,22,4,20,1,"#3b2416")+e("M16 22h16l-3-12h-10z",m)+e("M13 10q11-9 22 0z",y)+o(21,15)},columpio:function(m,y){return e("M8 42L16 8h16l8 34",null)+e("M18 9v18M30 9v18",null)+n(15,27,18,5,2,m)},cana:function(m,y){return e("M8 40L38 8",null)+e("M38 8q4 12-4 22",null)+t(34,33,3.4,m)+n(9,34,8,5,2,y)},regadera:function(m,y){return e("M12 18h18v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z",m)+e("M30 24l10-8 2 3-9 13",m)+e("M12 20q-8 4 0 12",null)+o(16,22)},red:function(m,y){return e("M8 42L26 22",null)+r(31,16,10,11,i)+e("M24 10l14 12M22 16l14 8M28 6l8 16M34 8l-8 16",null)+t(31,16,0,m)},pala:function(m,y){return e("M30 8l8 8L22 32",null)+e("M14 26l8 8-7 8q-9 1-9-8z",m)+n(31,5,10,5,2,y)},maceta:function(m,y){return n(22,18,4,14,1,s)+t(24,14,11,"#3ecf8e")+t(19,12,3,m)+t(28,10,3,m)+t(26,18,3,m)+e("M14 30h20l-3 12H17z",y)+o(19,10)},cofre:function(m,y){return e("M8 24q0-14 16-14t16 14z",m)+n(8,24,32,16,3,s)+e("M16 11v29M32 11v29",null)+n(20,20,8,10,2,"#ffd23f")+t(24,25,1.6,"#3b2416")+o(13,16)},llave:function(m,y){return t(15,17,8,m)+t(15,17,3,i)+e("M21 22l18 18M32 33l5-5M36 37l4-4",null)},pocion:function(m,y){return n(20,6,8,5,2,s)+e("M20 11h8v8q10 6 10 14a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8q0-8 10-14z",i)+e("M12 30q12-6 24 0q0 3 0 3a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z",m)+t(20,34,1.8,i)+t(28,31,1.4,i)+o(17,24)},tinte:function(m,y){return e("M24 6q14 16 14 24a14 14 0 0 1-28 0q0-8 14-24z",m)+e("M17 30a7 7 0 0 0 7 7",null)+o(19,24)},globo_n:function(m,y){return r(24,38,13,4,s)+t(24,22,15,"#dff3ff")+e("M14 30q4-10 10-6t10-4v8q-8 8-20 2z",m)+t(18,16,1.4,i)+t(28,13,1.4,i)+t(24,20,1.2,i)+o(18,14)},barquito:function(m,y){return e("M6 30h36l-6 10H12z",s)+e("M24 30V6l14 20z",i)+e("M24 8l-10 0 10-5z",m)},globo:function(m,y){return e("M10 20a14 14 0 0 1 28 0q0 8-10 14h-8q-10-6-10-14z",m)+e("M18 14v18M30 14v18",null)+n(19,37,10,7,2,s)+e("M20 34v3M28 34v3",null)+o(17,14)},patineta:function(m,y){return e("M6 26q18 6 36 0l-3 6H9z",m)+t(14,36,4,y)+t(34,36,4,y)},cometa:function(m,y){return e("M24 6l12 14-12 18-12-18z",m)+e("M12 20h24M24 6v32",null)+e("M24 38q-6 2-2 5t-4 3",null)}},v=[];function f(m,y,j,L,E,w,k,C){v.push({id:m,n:y,f:j,p:L*100,svg:'<svg viewBox="0 0 48 48" aria-hidden="true">'+l[E](w,k)+"</svg>",x:C||{}})}f("jug-pelota","Pelota de colores","jug",60,"pelota","#ff6fa5","#fff"),f("jug-cuerda","Cuerda de saltar","jug",70,"cuerda","#4dabf7"),f("jug-sonaja","Sonaja de semillas","jug",55,"sonaja","#ffd23f","#ff7a5c"),f("jug-trompo","Trompo de madera","jug",80,"trompo","#3ecf8e","#a8703a"),f("lib-raices","Las raíces que sostienen","lib",90,"libro","#3ecf8e","#ffd23f",{t:"Cuentan que el Gran Árbol nació de una semilla que nadie quiso. Una criatura la regó cada mañana sin saber qué era. Cuando por fin dio sombra, toda la isla cupo debajo."}),f("lib-faro","El faro que no dormía","lib",90,"libro","#ff7a5c","#fff",{t:"El faro nunca persiguió a los barcos: solo se quedó encendido. Una noche de bruma, veintiocho barquitos encontraron el camino a casa siguiendo su luz."}),f("lib-rio","Adónde va el riachuelo","lib",90,"libro","#4dabf7","#fff",{t:"Un pez quiso saber adónde iba el agua y la siguió hasta la cascada. Del otro lado no había final: estaba el mar, que es donde el río aprende a ser grande."}),f("lib-estrellas","Nombres para las estrellas","lib",120,"libro","#9b7bea","#ffd23f",{t:"Antes las estrellas no tenían nombre. Cada especie subió al mirador y eligió un puñado: por eso en el cielo hay una constelación para cada una."}),f("lib-mercado","La receta de Nutro","lib",120,"libro","#ff9f1c","#fff",{t:"Nutro nunca apuntó su receta. Dice que el secreto es probar, compartir y volver a probar; y que el pan sale mejor cuando alguien lo espera."}),f("lib-viento","El viento mensajero","lib",120,"libro","#22b8cf","#fff",{t:"El viento lleva noticias de isla en isla y por eso El Heraldo siempre sabe todo. A cambio solo pide que alguien, de vez en cuando, le cuente algo bonito."}),f("ins-ocarina","Ocarina de barro","ins",110,"ocarina","#c98d52","",{m:[523,659,784,659,880,784],o:"sine"}),f("ins-tambor","Tambor de fiesta","ins",110,"tambor","#ff7a5c","",{m:[147,147,196,147,196,220],o:"triangle"}),f("ins-marimba","Marimba","ins",140,"marimba","#ff6fa5","#ff9f1c",{m:[392,494,587,784,587,494,392],o:"triangle"}),f("ins-campanas","Campanas de viento","ins",140,"campana","#ffd23f","#a8703a",{m:[1047,1319,1568,1319,2093],o:"sine"}),f("rem-te","Té de hierbas","rem",45,"taza","#8fd14f"),f("rem-unguento","Ungüento de miel","rem",60,"frasco","#ffd23f","#a8703a"),f("rem-cataplasma","Cataplasma de hojas","rem",50,"hoja","#3ecf8e"),f("mar-madera","Marco de madera","mar",120,"marco","#a8703a","#ffd23f",{c:"#a8703a"}),f("mar-rosa","Marco de listón rosa","mar",120,"marco","#ff6fa5","#fff",{c:"#ff6fa5"}),f("mar-noche","Marco de noche estrellada","mar",150,"marco","#5c6bf2","#ffd23f",{c:"#5c6bf2"}),f("dec-chispas","Decorado de chispas","dec",90,"chispas","#ffd23f","#fff",{d:"chispas"}),f("dec-corazones","Decorado de corazones","dec",90,"corazon","#ff6fa5","",{d:"corazones"}),f("dec-nieve","Decorado de copos","dec",90,"chispas","#fff","#bfe6ff",{d:"nieve"}),f("cal-estrella","Calcomanía de estrella","cal",25,"estrella","#ffd23f"),f("cal-corazon","Calcomanía de corazón","cal",25,"corazon","#ff6fa5"),f("cal-nube","Calcomanía de nube","cal",25,"nube","#fff"),f("cal-luna","Calcomanía de luna","cal",25,"luna","#ffe9a8"),f("cal-sol","Calcomanía de sol","cal",25,"sol","#ffd23f"),f("cal-flor","Calcomanía de flor","cal",25,"flor","#ff6fa5","#ffd23f"),f("mja-banca","Banca de jardín","mja",150,"banca","#e0b673"),f("mja-fuente","Fuentecita de piedra","mja",220,"fuente","#7fd3ff"),f("mja-farol","Farol de jardín","mja",130,"farol","#ffd23f","#6b4423"),f("mja-columpio","Columpio","mja",200,"columpio","#ff7a5c"),f("her-cana","Caña fina","her",260,"cana","#ff7a5c","#a8703a",{d:"Al pescar, el anzuelo trae 2,000 Mitopuntos más."}),f("her-regadera","Regadera de cobre","her",240,"regadera","#e8914a","",{d:"Cada cosecha del jardín da una comida más."}),f("her-red","Red de mariposas","her",220,"red","#fff","",{d:"En la playa encuentras una concha más."}),f("her-pala","Pala","her",200,"pala","#aab1bb","#a8703a",{d:"Sirve para excavar donde marca el mapa del tesoro."}),f("esp-vainilla","Vainilla","esp",40,"frasco","#f6e3b4","#a8703a"),f("esp-chile","Chile seco","esp",40,"frasco","#ff7a5c","#a8703a"),f("esp-cacao","Cacao","esp",45,"frasco","#8a5a3c","#a8703a"),f("esp-miel","Miel de azahar","esp",45,"frasco","#ffb03a","#a8703a"),f("sem-naranjo","Naranjo en maceta","sem",160,"maceta","#ff9f1c","#ff7a5c"),f("sem-ciruelo","Ciruelo en maceta","sem",160,"maceta","#c264d9","#4dabf7"),f("sem-manzano","Manzano en maceta","sem",180,"maceta","#ff6fa5","#ffd23f"),[["bosque","#3ecf8e","isla","del Centro de Mitopía"],["nieve","#4dabf7","aurora","de Aurora"],["desierto","#ff9f1c","oasis","del Oasis"],["arrecife","#22b8cf","coralina","de Coralina"]].forEach(function(m){f("cof-"+m[0],"Cofre "+m[3],"cof",180,"cofre",m[1],"",{r:m[0],t:m[2]}),v[v.length-1].svg='<svg viewBox="0 0 48 48" aria-hidden="true"><image href="img/premios/cofre-cerrado.webp" x="1" y="3" width="46" height="42.5"/><circle cx="40" cy="39" r="5.5" fill="'+m[1]+'" stroke="#fff" stroke-width="2"/></svg>',f("lla-"+m[0],"Llave "+m[3],"lla",90,"llave",m[1],"",{r:m[0],t:m[2]})}),f("poc-doble","Poción de la fortuna","poc",150,"pocion","#ffd23f","",{d:"Durante 10 minutos, los juegos pagan el doble de Mitopuntos."}),f("poc-brillo","Poción de brillo","poc",90,"pocion","#ff6fa5","",{d:"Durante una hora, el retrato de tu criatura resplandece."}),f("poc-suerte","Poción de la buena pesca","poc",110,"pocion","#3ecf8e","",{d:"Tu próxima pesca trae 6,000 Mitopuntos extra."}),[["rojo",0,"#ff5c5c"],["dorado",45,"#ffd23f"],["verde",120,"#3ecf8e"],["azul",200,"#4dabf7"],["morado",280,"#c264d9"]].forEach(function(m){f("tin-"+m[0],"Tinte "+m[0],"tin",70,"tinte",m[2],"",{h:m[1]})}),f("tra-barquito","Barquito de vela","tra",0,"barquito","#ff7a5c"),f("tra-globo","Globo de colores","tra",300,"globo","#ff6fa5"),f("tra-patineta","Patineta voladora","tra",260,"patineta","#3ecf8e","#ffd23f"),f("tra-cometa","Papalote","tra",240,"cometa","#4dabf7"),f("fie-farol","Farolito de fiesta","fie",60,"farol","#ff6fa5","#c264d9"),f("fie-estrella","Estrella de piñata","fie",60,"estrella","#ff9f1c"),f("fie-flor","Flor de papel","fie",60,"flor","#ff9f1c","#ffd23f"),f("fie-copo","Copo de fiesta","fie",60,"chispas","#fff","#bfe6ff");var g={};return v.forEach(function(m){g[m.id]=m}),{L:v,I:g,D:l,rec:function(m){return{id:"rec-"+m,n:"Recuerdo de "+($tt[m]||m),f:"rec",p:8e3,svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="9" width="42" height="31" rx="3" fill="#fffaf0" stroke="#3b2416" stroke-width="2.4" transform="rotate(-4 24 24)"/><image href="'+$tim(m)+'" x="6.5" y="12" width="35" height="22" preserveAspectRatio="xMidYMid slice" transform="rotate(-4 24 24)"/></svg>',x:{r:m}}},de:function(m){return g[m]||(m.indexOf("rec-")===0&&$tt[m.slice(4)]?this.rec(m.slice(4)):null)}}})(),Oa={jug:["Juguetes","Tu criatura juega con ellos y se pone contenta (una vez al día cada uno)."],lib:["Libros","Se leen en la Biblioteca y se quedan en tu librero."],ins:["Instrumentos","Tócalos: suenan de verdad y animan a tu criatura."],rem:["Remedios","Para cuando tu criatura está decaída o enferma."],mar:["Marcos de foto","Aparecen en el Modo foto."],dec:["Decorados de foto","Chispas, corazones o copos encima de tu foto."],cal:["Calcomanías","Pégalas en tu pasaporte y en tu tienda."],mja:["Muebles de jardín","Decoran tu Jardín."],her:["Herramientas","No se gastan: mejoran la pesca, el jardín y la playa."],esp:["Especias","Sazonan la comida: tu criatura queda más llena y más feliz."],sem:["Frutales","Tardan cuatro días y dan tres frutos."],cof:["Cofres del tesoro","Cada cofre abre solo con la llave de su tierra."],lla:["Llaves","Se venden cuando ya visitaste esa tierra."],poc:["Pociones","Un efecto corto, una sola vez."],tin:["Tintes","Cambian el color de un accesorio que tu criatura lleva puesto."],tra:["Transportes","Elige en qué viaja tu criatura por el mapa."],fie:["De fiesta","Solo se venden los días de fiesta y llevan su año."],rec:["Recuerdos","Una postal por cada tierra que ya visitaste."]};function ga(){var a=G();return a.cosas=a.cosas||{},a.cosas}function ba(a){return x&&G()&&((G().cosas||{})[a]|0)>0}function gi(a){var e=(G()||{}).efectos||{};return a==="suerte"?!!e.suerte:(+e[a]||0)>Date.now()}function bi(){var a=c.clasico;return(a.mapa|0)>=4||Math.random()>.25?"":(a.mapa=(a.mapa|0)+1," Además encontraste un pedazo de mapa del tesoro ("+a.mapa+" de 4).")}S.cosa_compra=function(a){var e=re.de(a.get("k")||""),t=c.clasico;if(_!=="curiosidades"||!e)return["Ese objeto no existe.",1];var n=ga();return e.f==="fie"&&!qa().length?["Los objetos de fiesta solo se venden los días de fiesta.",1]:(e.f==="lla"||e.f==="rec")&&!(t.visTie||{})[e.x.t||e.x.r]?["Primero visita "+($tt[e.x.t||e.x.r]||"esa tierra")+".",1]:/^(lib|her|tra|mar|dec|mja|cal|rec|fie)$/.test(e.f)&&n[e.id]?["Ya tienes «"+e.n+"».",1]:c.coins<e.p?["Te faltan "+q(e.p-c.coins)+" Mitopuntos.",1]:(c.coins-=e.p,n[e.id]=(n[e.id]|0)+1,e.f==="fie"&&(t.cosasAnio=t.cosasAnio||{},t.cosasAnio[e.id]=new Date().getFullYear()),["Compraste «"+e.n+"» por "+q(e.p)+" Mitopuntos."])},S.cosa_usa=function(a){var e=re.de(a.get("k")||""),t=c.clasico,n=ga(),r=Y(),o=r&&r.needs,i=function(j,L){o[j]=Math.min(100,(o[j]|0)+L)};if(!e||!(n[e.id]>0))return["No tienes ese objeto.",1];if(!r&&/^(jug|ins|rem|esp|tin)$/.test(e.f))return["Necesitas una criatura.",1];if(e.f==="jug"||e.f==="ins"){var s=oe("cuidados");return s["c:"+e.id]?[e.f==="jug"?r.name+" ya jugó hoy con eso. Mañana otra vez.":"Ya tocaron hoy esa melodía juntos.",1]:(s["c:"+e.id]=1,i("f",e.f==="jug"?20:10),W(e.f==="jug"?"Jugamos con "+e.n.toLowerCase()+".":"Tocamos música."),[e.f==="jug"?r.name+" jugó con "+e.n.toLowerCase()+" y quedó más contenta.":"A "+r.name+" le gustó la música."])}if(e.f==="rem")return n[e.id]--,["h","e","f","l"].forEach(function(j){o[j]=Math.max(o[j]|0,70)}),W("Tomamos un remedio y nos sentimos mejor."),[r.name+" tomó "+e.n.toLowerCase()+" y ya se siente mejor."];if(e.f==="esp")return n[e.id]--,i("h",15),i("f",15),t.sazones=t.sazones||{},t.sazones[e.id]=(t.sazones[e.id]|0)+1,["Sazonaste la comida de "+r.name+" con "+e.n.toLowerCase()+": quedó más llena y más feliz."];if(e.f==="cal"||e.f==="mja"){var u=e.f==="cal"?"pegadas":"jardinDeco",d=t[u]=t[u]||[],l=d.indexOf(e.id);return l>=0?(d.splice(l,1),[e.f==="cal"?"Despegaste la calcomanía.":"Guardaste el mueble."]):d.length>=(e.f==="cal"?6:4)?[e.f==="cal"?"Caben seis calcomanías.":"En el jardín caben cuatro muebles.",1]:(d.push(e.id),[e.f==="cal"?"Pegaste la calcomanía: se ve en tu pasaporte y en tu tienda.":"Colocaste «"+e.n+"» en tu jardín."])}if(e.f==="sem")return t.frutales=t.frutales||[],t.frutales.length>=2?["Solo caben dos frutales a la vez.",1]:(n[e.id]--,t.frutales.push({id:e.id,t:Date.now()}),W("Sembramos un frutal."),["Sembraste «"+e.n+"». En cuatro días dará tres frutos: búscalo en tu Jardín.",0,"jardin.html"]);if(e.f==="cof"){if(!(c.clasico.visTie||{})[e.x.t||e.x.r])return["Este cofre se abre cuando ya visitaste "+($tt[e.x.t]||"su tierra")+".",1];n[e.id]--;var v=12e3+Math.floor(Math.random()*10100),f=ye(),g=ye();return c.coins+=v,c.inv[f]=(c.inv[f]|0)+1,c.inv[g]=(c.inv[g]|0)+1,W("Abrimos un cofre."),["¡El cofre se abrió! Dentro había "+q(v)+" Mitopuntos, "+h.com[f][0]+" y "+h.com[g][0]+".",0,null,{cofre:1}]}if(e.f==="poc")return n[e.id]--,t.efectos=t.efectos||{},e.id==="poc-doble"?t.efectos.doble=Date.now()+6e5:e.id==="poc-brillo"?t.efectos.brillo=Date.now()+36e5:t.efectos.suerte=1,["Bebiste «"+e.n+"». "+e.x.d];if(e.f==="tin"){var m=a.get("s"),y=r.acc||{};return y[m]?(n[e.id]--,r.tinte=r.tinte||{},r.tinte[m]=e.x.h||360,["Teñiste de "+e.n.replace("Tinte ","")+" el accesorio de "+r.name+".",0,"criatura.html"]):["Elige un accesorio que "+r.name+" lleve puesto.",1]}return e.f==="tra"?(t.transporte=e.id,["Ahora "+(r?r.name:"tu criatura")+" viaja en "+e.n.toLowerCase()+"."]):["Ese objeto no se usa: se colecciona.",1]},S.leer=function(a){var e=re.de(a.get("k")||""),t=c.clasico;if(_!=="biblioteca"||!e||e.f!=="lib"||!ba(e.id))return["Ese libro no está en tu librero.",1];t.leidos=t.leidos||{};var n=!t.leidos[e.id];return t.leidos[e.id]=D(),n&&Y()&&(Y().needs.f=Math.min(100,(Y().needs.f|0)+10),W("Leímos «"+e.n+"».")),["Leíste «"+e.n+"».",0,null,{libro:e.id}]},S.frutal=function(a){var e=c.clasico,t=e.frutales||[],n=a.get("n")|0,r=t[n];if(!r)return["Ahí no hay frutal.",1];if(Date.now()-r.t<4*864e5)return["Todavía no da fruto.",1];t.splice(n,1);for(var o=[],i=0;i<3+(ba("her-regadera")?1:0);i++){var s=ye();c.inv[s]=(c.inv[s]|0)+1,o.push(h.com[s][0])}return W("Cosechamos un frutal."),["Cosechaste: "+o.join(", ")+"."]},S.excavar=function(){var a=c.clasico;return _!=="isla"||(a.mapa|0)<4?["Necesitas los cuatro pedazos del mapa.",1]:ba("her-pala")?(a.mapa=0,a.tesoros=(a.tesoros|0)+1,c.coins+=2e4,W("¡Desenterramos un tesoro!"),["¡Tesoro! Bajo la equis había un cofrecito con 20,000 Mitopuntos."]):["Hoy no se puede excavar.",1]},(function(){["pescar","manantial","playa","fruto","rincon","cosechar"].forEach(function(l){var v=S[l];v&&(S[l]=function(f,g){var m=v(f,g);if(!m||m[1])return m;var y=c.clasico,j="";if((l==="pescar"||l==="manantial")&&(ba("her-cana")&&(c.coins+=2e3,j+=" Además pescaste 2,000 Mitopuntos más."),(y.efectos||{}).suerte&&(y.efectos.suerte=0,c.coins+=6e3,j+=" ¡La poción de la buena pesca dio 6,000 Mitopuntos extra!")),l==="playa"&&ba("her-red")&&(y.conchas=(y.conchas|0)+1,j+=" Encontraste una concha más."),l==="cosechar"&&ba("her-regadera")){var L=ye();c.inv[L]=(c.inv[L]|0)+1,j+=" La cosecha dio de más: "+h.com[L][0]+"."}return l!=="cosechar"&&l!=="pescar"&&(j+=bi()),m[0]+=j,m})});var a=aa;aa=function(l,v){return a(l,v)+(l&&l.tinte?De(JSON.stringify(l.tinte)):"")};function e(l,v){return'<div class="tarjeta cosa"><div class="marco-obj">'+l.svg+"</div><b>"+b(l.n)+"</b>"+(l.x.d?"<small>"+b(l.x.d)+"</small>":"")+v+"</div>"}M.curiosidades=function(){var l=p("#curiosidades-dyn");if(l){if(!x){MITOPIA_ESTADO.faltaCuenta(l,"ver las curiosidades");return}R.has("cofre")&&setTimeout(function(){l.insertAdjacentHTML("afterbegin",'<figure class="premio22 cofre-cur"><img class="abre22" src="img/premios/cofre-abierto.webp" srcset="img/premios/cofre-abierto-2x.webp 2x" width="220" height="227" alt="El cofre del tesoro, abierto y lleno de monedas"></figure>')},0);var v=G(),f=ga(),g=v.visTie||{},m=Y(),y=Oa[R.get("ver")]?R.get("ver"):"rec",j="",L=qa().length>0,E=re.L.slice();Object.keys($tt).forEach(function(w){g[w]&&E.push(re.rec(w))}),j+='<nav class="cur-fam" aria-label="Familias de objetos">'+Object.keys(Oa).map(function(w){return'<a class="btn chico'+(w===y?" activo":" gris")+'" href="curiosidades.html?ver='+w+'"'+(w===y?' aria-current="true"':"")+">"+Oa[w][0]+"</a>"}).join("")+'</nav><p class="centro"><b>'+Oa[y][0]+".</b> "+Oa[y][1]+(v.mapa|0?" · Mapa del tesoro: "+v.mapa+" de 4 pedazos.":"")+'</p><div class="tarjetas">',E.filter(function(w){return w.f===y}).forEach(function(w){var k=f[w.id]|0,C=/^(lib|her|tra|mar|dec|mja|cal|rec|fie)$/.test(w.f),H="",B="curiosidades.html?ver="+y+"&accion=cosa_usa&k="+w.id,J=w.f==="fie"&&!L?"<small>Vuelve un día de fiesta</small>":(w.f==="lla"||w.f==="rec")&&!g[w.x.t||w.x.r]?"<small>Visita primero "+b($tt[w.x.t||w.x.r]||"esa tierra")+"</small>":C&&k?"":'<a class="btn chico" href="curiosidades.html?ver='+y+"&accion=cosa_compra&k="+w.id+'">'+(w.p?"Comprar · "+q(w.p)+" MP":"Tomar")+"</a>";if(k&&(H+='<small class="exist">Tienes '+(C?"uno":k)+((v.cosasAnio||{})[w.id]?" · "+v.cosasAnio[w.id]:"")+"</small>",w.f==="jug"&&(H+='<a class="btn chico verde" href="'+B+'">Jugar</a>'),w.f==="ins"&&(H+='<button type="button" class="btn chico verde cur-toca" data-k="'+w.id+'" data-u="'+B+'">Tocar</button>'),w.f==="rem"&&(H+='<a class="btn chico verde" href="'+B+'">Dar a '+b(m?m.name:"tu criatura")+"</a>"),w.f==="esp"&&(H+='<a class="btn chico verde" href="'+B+'">Sazonar</a>'),w.f==="lib"&&(H+='<a class="btn chico verde" href="biblioteca.html">Ir a leer</a>'),w.f==="cal"&&(H+='<a class="btn chico verde" href="'+B+'">'+((v.pegadas||[]).indexOf(w.id)>=0?"Despegar":"Pegar")+"</a>"),w.f==="mja"&&(H+='<a class="btn chico verde" href="'+B+'">'+((v.jardinDeco||[]).indexOf(w.id)>=0?"Guardar":"Poner en el jardín")+"</a>"),w.f==="sem"&&(H+='<a class="btn chico verde" href="'+B+'">Sembrar</a>'),w.f==="cof"&&(H+='<a class="btn chico verde" href="'+B+'">Abrir</a>'),w.f==="poc"&&(H+='<a class="btn chico verde" href="'+B+'">Beber</a>'),w.f==="tra"&&(H+=(v.transporte||"tra-barquito")===w.id?"<small>En uso</small>":'<a class="btn chico verde" href="'+B+'">Usar</a>'),(w.f==="mar"||w.f==="dec")&&(H+='<a class="btn chico verde" href="foto.html">Ir al Modo foto</a>'),w.f==="tin"&&m)){var F=Object.keys(m.acc||{}).filter(function(V){return m.acc[V]});H+=F.length?'<form class="cur-tin" action="curiosidades.html" method="get"><input type="hidden" name="ver" value="tin"><input type="hidden" name="accion" value="cosa_usa"><input type="hidden" name="k" value="'+w.id+'"><label>Teñir <select name="s" aria-label="Accesorio que quieres teñir">'+F.map(function(V){return'<option value="'+V+'">'+b(h.acc&&h.acc[m.acc[V]]?h.acc[m.acc[V]][0]:V)+"</option>"}).join("")+'</select></label> <button class="btn chico verde" type="submit">Teñir</button></form>':"<small>Viste primero un accesorio</small>"}j+=e(w,H+J)}),l.innerHTML=j+'</div><p class="centro mini">Las curiosidades se pagan con los Mitopuntos de tu bolsa. Tienes '+q(c.coins)+".</p>",O(".cur-toca",l).forEach(function(w){w.addEventListener("click",function(){var k=re.de(w.dataset.k);Ye.ok()&&Ye.ctx()&&k.x.m.forEach(function(C,H){Ye.nota(C,H*.19,.34,k.x.o,.11)}),w.disabled=!0,setTimeout(function(){oe("cuidados")["c:"+k.id]?w.disabled=!1:location.href=w.dataset.u},k.x.m.length*190+250)})})}},M.biblioteca=function(){var l=p("#biblioteca-dyn");if(l){if(!x){MITOPIA_ESTADO.faltaCuenta(l,"visitar la Biblioteca");return}var v=G(),f=ga(),g=re.L.filter(function(E){return E.f==="lib"}),m=R.get("libro"),y='<div class="caja"><h2>Tu librero</h2><div class="in"><div class="librero">';g.forEach(function(E,w){var k=f[E.id]>0;y+=k?'<a class="libro-l l'+w%6+((v.leidos||{})[E.id]?" leido":"")+'" href="biblioteca.html?accion=leer&k='+E.id+'" title="'+b(E.n)+((v.leidos||{})[E.id]?" · leído":"")+'"><span>'+b(E.n)+"</span></a>":'<span class="libro-l hueco" title="Un hueco para un libro que aún no tienes"></span>'}),y+='</div><p class="mini">Tienes '+g.filter(function(E){return f[E.id]>0}).length+" de "+g.length+" libros y has leído "+Object.keys(v.leidos||{}).length+'.</p></div></div>',g.length||(y=""),m&&re.I[m]&&f[m]>0&&(y+='<div class="caja" id="lectura"><h2>'+b(re.I[m].n)+'</h2><div class="in lectura-libro"><p>'+b(re.I[m].x.t)+'</p><p class="mini">Fin. Lo puedes volver a leer cuando quieras.</p></div></div>');var j=(v.diario||[]).slice(-5).reverse();y+='<div class="caja"><h2>Tu diario</h2><div class="in">'+(j.length?j.map(function(E){return"<p><b>"+b(E[0])+"</b> "+E[1].map(b).join(" ")+"</p>"}).join(""):'<p class="mini">El diario se escribe solo con lo que hacen juntos cada día.</p>')+'<p><a href="criatura.html">Ver el diario completo en la página de tu criatura</a></p></div></div>';l.innerHTML=y}};var t=M.foto;M.foto=function(){t();var l=p("#f-form"),v=p("#f-lienzo");if(!(!l||!v||p("#f-marco"))){var f=ga(),g=re.L.filter(function(E){return E.f==="mar"&&f[E.id]}),m=re.L.filter(function(E){return E.f==="dec"&&f[E.id]});if(!g.length&&!m.length){return}l.insertAdjacentHTML("beforeend",'<label>Marco <select id="f-marco"><option value="">Sin marco</option>'+g.map(function(E){return'<option value="'+E.id+'">'+b(E.n)+"</option>"}).join("")+'</select></label><label>Decorado <select id="f-dec"><option value="">Ninguno</option>'+m.map(function(E){return'<option value="'+E.id+'">'+b(E.n)+"</option>"}).join("")+"</select></label>");var y=v.getContext("2d"),j=function(){var E=re.I[p("#f-marco").value],w=re.I[p("#f-dec").value],k=X("foto"+v.dataset.listo),C;if(w)for(C=0;C<26;C++){var H=k()*860,B=k()*430,J=5+k()*9;if(y.save(),y.translate(H,B),y.globalAlpha=.55+k()*.4,y.fillStyle=w.x.d==="nieve"?"#fff":w.x.d==="corazones"?"#ff6fa5":"#ffd23f",y.beginPath(),w.x.d==="nieve")y.arc(0,0,J*.5,0,7);else if(w.x.d==="corazones")y.moveTo(0,J*.6),y.bezierCurveTo(-J*1.4,-J*.3,-J*.5,-J*1.2,0,-J*.4),y.bezierCurveTo(J*.5,-J*1.2,J*1.4,-J*.3,0,J*.6);else for(var F=0;F<8;F++){var V=F*.785,P=F%2?J*.35:J;y.lineTo(Math.cos(V)*P,Math.sin(V)*P)}y.fill(),y.restore()}E&&(y.save(),y.lineWidth=26,y.strokeStyle=E.x.c,y.strokeRect(13,13,834,404),y.lineWidth=4,y.strokeStyle="#3b2416",y.strokeRect(2,2,856,426),y.strokeRect(26,26,808,378),y.fillStyle="#ffd23f",[[13,13],[847,13],[13,417],[847,417]].forEach(function(Q){y.beginPath(),y.arc(Q[0],Q[1],7,0,7),y.fill(),y.stroke()}),y.restore())};new MutationObserver(function(){setTimeout(j,0)}).observe(v,{attributes:!0,attributeFilter:["data-listo"]});var L=function(){var E=p("#f-esc");E&&E.dispatchEvent(new Event("change",{bubbles:!0}))};p("#f-marco").addEventListener("change",L),p("#f-dec").addEventListener("change",L)}};function n(){var l=(G()||{}).pegadas||[];return l.length?'<p class="pegadas" aria-label="Tus calcomanías">'+l.map(function(v){var f=re.de(v);return f?'<i title="'+b(f.n)+'">'+f.svg+"</i>":""}).join("")+"</p>":""}var r=M.pasaporte;M.pasaporte=function(){r();var l=p("#pasaporte-dyn");if(!(!l||!x||p(".repisa",l))){var v=ga(),f=Object.keys($tt).filter(function(m){return v["rec-"+m]}),g=p(".pas-cab",l);g&&g.insertAdjacentHTML("afterend",n()),l.insertAdjacentHTML("beforeend",'<div class="caja"><h2>Repisa de viajes</h2><div class="in"><p class="repisa">'+(f.length?f.map(function(m){var y=re.rec(m);return'<i title="'+b(y.n)+'">'+y.svg+"</i>"}).join(""):'<span class="mini">Aquí van las postales de las tierras que visitas. Se consiguen con el Capitán Ancla, en el <a href="curiosidades.html?en=coralina-baul-de-las-mareas&ver=rec">Baúl de las mareas</a>.</span>')+'</p><p class="mini">'+f.length+" de "+Object.keys($tt).length+" recuerdos.</p></div></div>")}};var o=M.tienda;M.tienda=function(){o();var l=p(".escaparate");l&&!p(".pegadas")&&(!R.get("u")||R.get("u")===x)&&l.insertAdjacentHTML("afterend",n())};var i=M.jardin;M.jardin=function(){i();var l=p("#jardin-dyn");if(!(!l||!x||p(".frutales",l))){var v=G(),f=(v.jardinDeco||[]).map(re.de,re).filter(Boolean),g=v.frutales||[],m="";f.length&&(m+='<p class="jardin-deco" aria-label="Muebles de tu jardín">'+f.map(function(y){return'<i title="'+b(y.n)+'">'+y.svg+"</i>"}).join("")+"</p>"),g.length&&(m+='<div class="caja frutales"><h2>Frutales</h2><div class="in">'+(g.length?'<div class="tarjetas">'+g.map(function(y,j){var L=re.de(y.id),E=Math.max(0,Math.ceil((4*864e5-(Date.now()-y.t))/864e5));return L?e(L,E?"<small>Dará fruto en "+E+(E===1?" día":" días")+"</small>":'<a class="btn chico verde" href="jardin.html?accion=frutal&n='+j+'">Cosechar</a>'):""}).join("")+"</div>":'')+"</div></div>"),l.insertAdjacentHTML("beforeend",m)}};var s=M.isla;M.isla=function(){s&&s();var l=G()||{},v=p(".isla-m .lienzo"),f=Sn();if(x&&v&&f&&(l.mapa|0)>=4&&!p(".equis",v)){var g=X("tesoro"+(l.tesoros|0)),m=[[236,372],[610,520],[330,596],[690,392]][Math.floor(g()*4)];v.insertAdjacentHTML("beforeend",'<a class="equis" href="isla.html?accion=excavar" style="'+le(m[0],m[1])+'" aria-label="La equis del mapa del tesoro: excavar aquí" title="Aquí marca el mapa"></a>')}};var d=ee;ee=function(){d();try{var l=G();if(!x||!l)return;gi("brillo")&&U.classList.add("con-brillo"),l.transporte&&(U.dataset.tra=l.transporte.slice(4))}catch(g){console.error(g)}}})();var rt={escudo:"M24 4l17 6v13q0 14-17 21Q7 37 7 23V10z",circulo:"M24 4a20 20 0 1 0 .1 0z",hoja:"M24 3q20 10 17 26q-3 12-17 16q-14-4-17-16Q4 13 24 3z",estrella:"M24 3l6.2 12.8 14 2-10.2 9.8 2.5 14L24 35l-12.5 6.6 2.5-14L3.8 17.800l14-2z"},it=["#ff6fa5","#ff7a5c","#ff9f1c","#ffd23f","#8fd14f","#3ecf8e","#22b8cf","#4dabf7","#5c6bf2","#9b7bea","#c264d9"],In=["huella","estrella","corazon","hoja","luna","sol","rayo","trofeo","pluma","pincel","gota","foco"];function Vt(a,e){return a=a||(G()||{}).emblema,!a||!rt[a.f]?"":(e=e||22,'<span class="emblema" style="width:'+e+"px;height:"+e+'px" title="Tu emblema"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+rt[a.f]+'" fill="'+b(a.c)+'" stroke="#3b2416" stroke-width="3" stroke-linejoin="round"/></svg>'+N(a.g)+"</span>")}if(S.emblema=function(a){var e=a.get("f"),t=a.get("c"),n=a.get("g");return!rt[e]||it.indexOf(t)<0||In.indexOf(n)<0?["Elige forma, color y figura.",1]:(c.clasico.emblema={f:e,c:t,g:n},["Tu emblema quedó guardado: aparece junto a tu nombre."])},(function(){Ca[404]=1,Ca.sinconexion=1,Ca.colorear=1,Ca.calendario=1;var a=he.pref;he.pref=function(d){var l=a(d),v=ae();return["espacio","facil","luci","unamano","acento"].forEach(function(f){d.has(f)&&(v[f]=d.getAll(f).indexOf("1")>=0)}),T.set("mitopia_pref",v),l};var e=M.ajustes;M.ajustes=function(){e();var d=p("#ajustes-dyn fieldset form.fila"),l=ae(),v=p("#ajustes-dyn");if(d&&!p("[name=espacio]",d)){var f=function(j,L){return'<input type="hidden" name="'+j+'" value="0"><label><input type="checkbox" name="'+j+'" value="1"'+(l[j]?" checked":"")+"> "+L+"</label>"};p("button",d).insertAdjacentHTML("beforebegin",f("espacio","Más espacio entre líneas")+f("facil","Letra de fácil lectura")+f("luci","Noche de luciérnagas")+f("unamano","Modo de una mano")+f("acento","Acento del color de mi criatura"))}if(v&&x&&!p("#emblema-ed")){var g=G().emblema||{f:"escudo",c:it[0],g:"huella"},m=function(j,L,E){return j.map(function(w){return'<option value="'+w+'"'+(w===L?" selected":"")+">"+(E?E(w):w)+"</option>"}).join("")},y=["Rosa","Coral","Mandarina","Sol","Lima","Menta","Turquesa","Cielo","Añil","Lavanda","Uva"];v.insertAdjacentHTML("beforeend",'<fieldset id="emblema-ed"><legend>Tu emblema</legend><form class="fila" action="ajustes.html" method="get"><input type="hidden" name="accion" value="emblema">'+Vt(g,44)+'<label>Forma <select name="f">'+m(Object.keys(rt),g.f,function(j){return{escudo:"Escudo",circulo:"Círculo",hoja:"Hoja",estrella:"Estrella"}[j]})+'</select></label><label>Color <select name="c">'+m(it,g.c,function(j){return y[it.indexOf(j)]})+'</select></label><label>Figura <select name="g">'+m(In,g.g,function(j){return j.charAt(0).toUpperCase()+j.slice(1)})+'</select></label><button class="btn chico" type="submit">Guardar emblema</button></form></fieldset>')}};var t=qe;qe=function(){t();var d=p("#jugador"),l=d&&p("b",d);if(l&&x&&!p(".emblema",d)){var v=Vt();v&&l.insertAdjacentHTML("beforebegin",v)}};function r(){var d=z.createElement("canvas"),l=d.getContext("2d"),v=G(),f=Y(),g=(te()[x]||{}).nick||"",m=$a().filter(function(L){return L[2]}).length,y=l.createLinearGradient(0,0,900,540);d.width=900,d.height=540,y.addColorStop(0,"#bfe6ff"),y.addColorStop(1,"#ffd6e6"),l.fillStyle=y,l.fillRect(0,0,900,540),l.fillStyle="#fff8e6",l.strokeStyle="#3b2416",l.lineWidth=6,l.beginPath(),l.roundRect(24,24,852,492,34),l.fill(),l.stroke(),l.fillStyle="#ff6fa5",l.beginPath(),l.roundRect(24,24,852,92,[34,34,0,0]),l.fill(),l.stroke(),l.fillStyle="#fff",l.font="700 44px Fredoka, system-ui, sans-serif",l.textBaseline="middle",l.lineWidth=7,l.strokeText("Mitopía · Credencial",60,72),l.fillText("Mitopía · Credencial",60,72),l.fillStyle="#3b2416",l.font="700 56px Fredoka, system-ui, sans-serif",l.fillText(g,340,190),l.font="600 30px Fredoka, system-ui, sans-serif",l.fillText(Za()+" · nivel "+c.level,340,250),l.font="500 26px system-ui, sans-serif",[f?"Criatura: "+f.name:"Aún sin criatura","Medallas: "+m+" · Tierras: "+$tc(v.visTie)+" de "+Object.keys($tt).length,"Farolitos en el Gran Árbol: "+_a(),"Desde "+new Date(f&&f.born||Date.now()).toLocaleDateString("es-MX",{year:"numeric",month:"long",day:"numeric"})].forEach(function(L,E){l.fillText(L,340,310+E*42)}),l.fillStyle="#fff",l.beginPath(),l.arc(182,300,128,0,7),l.fill(),l.lineWidth=6,l.stroke();var j=function(){var L=z.createElement("a");L.download="credencial-mitopia.png",L.href=d.toDataURL("image/png"),L.click()};if(!f){j();return}be(f,{expr:"happy",pose:"stand"}).then(function(L){var E=new Image;E.onload=function(){l.drawImage(E,72,180,220,220),j()},E.onerror=j,E.src=L})}var o=M.pasaporte;M.pasaporte=function(){o();var d=p("#pasaporte-dyn .pas-cab");if(!(!d||!x||p("#cred-btn"))){var l=Vt(null,40);l&&d.insertAdjacentHTML("afterbegin",l),d.insertAdjacentHTML("afterend",'<p class="fila centro"><button type="button" class="btn chico azul" id="cred-btn">'+N("cuadro")+" Descargar mi credencial</button></p>"),p("#cred-btn").addEventListener("click",r)}},M.colorear=function(){var d=p("#colorear-dyn");if(d){var l=Object.keys(h.esp),v=R.get("e")&&h.esp[R.get("e")]?R.get("e"):l[0];d.innerHTML='<form class="fila centro no-imprime"><label for="col-e">Especie</label> <select id="col-e">'+l.map(function(g){return'<option value="'+g+'"'+(g===v?" selected":"")+">"+b(h.esp[g][0])+"</option>"}).join("")+'</select> <button type="button" class="btn chico azul" id="col-imp">Imprimir</button></form><div class="colorear-hoja" id="col-hoja" aria-live="polite"></div><p class="mini centro no-imprime">Se imprime solo el dibujo. Dibujos para colorear trazados de las ilustraciones de cada especie.</p>';var f=function(){var g=p("#col-e").value,m=p("#col-hoja");m.innerHTML='<div class="col-caja"><span>Dibujando…</span></div><p class="colorear-nom">'+b(h.esp[g][0])+"</p>",fetch("img/colorear/"+g+".svg").then(function(y){if(!y.ok)throw new Error("Ese dibujo no llegó. Vuelve a intentarlo.");return y.text()}).then(function(y){y=y.replace(/<(linearGradient|radialGradient)[\s\S]*?<\/\1>/g,"").replace(/fill="(?!none)[^"]*"/g,'fill="#fff"').replace(/stop-color="[^"]*"/g,'stop-color="#fff"').replace(/\sopacity="[^"]*"/g,"").replace(/<(ellipse|circle|path)[^>]*fill-opacity="[^"]*"[^>]*\/>/g,""),m.innerHTML='<div class="col-caja">'+y+'</div><p class="colorear-nom">'+b(h.esp[g][0])+"</p>";var j=p("svg",m);j&&(j.removeAttribute("width"),j.removeAttribute("height"),j.setAttribute("role","img"),j.setAttribute("aria-label","Contorno de "+h.esp[g][0]+" para colorear"))}).catch(function(y){MITOPIA_ESTADO.fallo(m,y,{chica:!0,alReintentar:f})})};p("#col-e").addEventListener("change",f),p("#col-imp").addEventListener("click",function(){print()}),f()}},M.fondos=function(){var d=p("#fondos-dyn");if(d){if(!x||!c.pets.length){d.innerHTML="<p>"+(x?'<a href="adoptar.html">Adopta una criatura</a>':'<a href="entrar.html">Entra</a>')+" para hacer tu fondo de pantalla.</p>";return}var l=Y(),v=Object.keys($tt).filter(function(k){return k!=="isla"});d.innerHTML='<form class="fila centro"><label>Escenario <select id="fp-r"><option value="isla">Centro de Mitopía</option><option value="isla-n">Centro de Mitopía de noche</option>'+v.map(function(L){return'<option value="'+L+'">'+b($tt[L])+"</option>"}).join("")+'</select></label><label>Tamaño <select id="fp-t"><option value="1080x1920">Celular (1080 × 1920)</option><option value="1920x1080">Computadora (1920 × 1080)</option></select></label><button type="button" class="btn chico azul" id="fp-b">Descargar</button></form><div class="fondo-p"><canvas id="fp-c" width="1080" height="1920" role="img" aria-label="Vista previa de tu fondo de pantalla"></canvas></div>';var f=p("#fp-c"),g=f.getContext("2d"),m=0,y=tt({tipo:"criatura",pet:JSON.parse(JSON.stringify(l)),o:{expr:"happy",pose:"stand"}}),j=function(){var L=++m,E=p("#fp-t").value.split("x"),w=+E[0],k=+E[1],C=p("#fp-r").value,H=new Image;f.width=w,f.height=k,f.dataset.listo="",H.onload=H.onerror=function(){if(L===m){var B=g.createLinearGradient(0,0,0,k);if(B.addColorStop(0,"#bfe6ff"),B.addColorStop(1,"#ffd6e6"),g.fillStyle=B,g.fillRect(0,0,w,k),H.naturalWidth){var J=Math.max(w/H.naturalWidth,k/H.naturalHeight),F=H.naturalWidth*J,V=H.naturalHeight*J;g.drawImage(H,(w-F)/2,(k-V)/2,F,V)}y.then(function(P){if(L===m){var Q=Math.round(Math.min(w,k)*.5),Ke=w/2,ca=k*(k>w?.66:.64),la=function(){g.fillStyle="#fff",g.strokeStyle="#3b2416",g.lineWidth=Math.max(6,w/180),g.font="700 "+Math.round(Q*.13)+"px Fredoka, system-ui, sans-serif",g.textAlign="center",g.strokeText(l.name,Ke,ca+Q*.62),g.fillText(l.name,Ke,ca+Q*.62),f.dataset.listo="1"};if(!P){la();return}var We=new Image;We.onload=function(){g.fillStyle="#0000002e",g.beginPath(),g.ellipse(Ke,ca+Q*.46,Q*.3,Q*.05,0,0,7),g.fill(),g.drawImage(We,Ke-Q/2,ca-Q/2,Q,Q),la()},We.onerror=la,We.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(/width=/.test(P.slice(0,200))?P:P.replace("<svg",'<svg width="'+Q+'" height="'+Q+'"'))}})}},H.src=C.indexOf("isla")===0?"img/"+C+"-2x.webp":"img/ciudad-"+C+"-2x.webp"};p("#fp-r").addEventListener("change",j),p("#fp-t").addEventListener("change",j),p("#fp-b").addEventListener("click",function(){f.toBlob(function(L){if(L){var E=z.createElement("a");E.download="mitopia-"+p("#fp-r").value+"-"+p("#fp-t").value+".jpg",E.href=URL.createObjectURL(L),E.click(),setTimeout(function(){URL.revokeObjectURL(E.href)},4e3)}},"image/jpeg",.9)}),j()}},M.calendario=function(){var d=p("#calendario-dyn");if(d){var l=new Date,v=l.getFullYear(),f=l.getMonth()+(+R.get("m")||0),g=new Date(v,f,1),m=new Date(g.getFullYear(),g.getMonth()+1,0).getDate(),y=x?G():{},j="",L=function(P){return("0"+P).slice(-2)},E=L(g.getMonth()+1),w=h.fiestas||[],k=l.getFullYear()+"-"+l.getMonth()+"-"+l.getDate(),C=g.toLocaleDateString("es-MX",{month:"long",year:"numeric"});j+='<p class="fila centro cal-nav"><a class="btn chico gris" href="calendario.html?m='+((+R.get("m")||0)-1)+'">‹ Mes anterior</a><b class="cal-mes">'+b(C.charAt(0).toUpperCase()+C.slice(1))+'</b><a class="btn chico gris" href="calendario.html?m='+((+R.get("m")||0)+1)+'">Mes siguiente ›</a></p><div class="cal-g" role="table" aria-label="Calendario de '+b(C)+'"><div class="cal-s" role="row">'+["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"].map(function(P){return'<b role="columnheader">'+P+"</b>"}).join("")+'</div><div class="cal-d">';for(var H=0;H<(g.getDay()+6)%7;H++)j+='<span class="cal-c vacio"></span>';for(var B=1;B<=m;B++){var J=E+"-"+L(B),F=[],V=new Date(g.getFullYear(),g.getMonth(),B);w.forEach(function(P){(P[2]<=P[3]?J>=P[2]&&J<=P[3]:J>=P[2]||J<=P[3])&&F.push(["fiesta",P[1]])}),x&&(c.pets||[]).forEach(function(P){if(P.born){var Q=new Date(P.born);Q.getMonth()===V.getMonth()&&Q.getDate()===B&&Q.getFullYear()<V.getFullYear()&&F.push(["cumple","Cumpleaños de "+P.name])}}),x&&((y.jardin||[]).forEach(function(P){if(P){var Q=new Date(P.t+1728e5);Q.getMonth()===V.getMonth()&&Q.getDate()===B&&Q.getFullYear()===V.getFullYear()&&F.push(["cosecha","Cosecha del jardín"])}}),(y.frutales||[]).forEach(function(P){var Q=new Date(P.t+3456e5);Q.getMonth()===V.getMonth()&&Q.getDate()===B&&Q.getFullYear()===V.getFullYear()&&F.push(["cosecha","Fruto del frutal"])})),(V.getDay()===0||V.getDay()===6)&&F.push(["puesto","Puestos en la plaza"]),j+='<div class="cal-c'+(V.getFullYear()+"-"+V.getMonth()+"-"+B===k?" hoy":"")+(F.some(function(P){return P[0]==="fiesta"})?" con-fiesta":"")+'" role="cell"><b>'+B+"</b>"+F.map(function(P){return'<span class="cal-e e-'+P[0]+'" title="'+b(P[1])+'">'+b(P[1])+"</span>"}).join("")+"</div>"}d.innerHTML=j+'</div></div><p class="cal-ley mini centro"><span class="cal-e e-fiesta">Fiesta</span> <span class="cal-e e-cumple">Cumpleaños</span> <span class="cal-e e-cosecha">Cosecha</span> <span class="cal-e e-puesto">Puestos de fin de semana</span></p>'}};var i=M.sitio;M.sitio=function(){i&&i();var d=O("#contenido .caja"),l=d[0];if(!(!l||p(".ramas-sitio"))){var v='<nav class="ramas-sitio" aria-label="Las ramas del sitio"><i class="as-copa"></i><ul>';d.forEach(function(f,g){var m=p("h2",f);m&&(f.id=f.id||"rama-"+g,v+='<li class="'+(g%2?"der":"izq")+'"><a href="#'+f.id+'">'+b(m.textContent)+" <small>"+O("a",f).length+"</small></a></li>")}),l.insertAdjacentHTML("beforebegin",v+'</ul><i class="as-tronco"></i></nav>')}};var u=ee;ee=function(){u();try{var d=ae(),l=x&&c&&c.pets.length?Y():null;if(d.acento&&l&&l.c1&&d.acentoC!==l.c1&&(d.acentoC=l.c1,T.set("mitopia_pref",d),Ue.style.setProperty("--acento-p",l.c1),Ue.classList.add("acento-p")),_==="region"&&typeof Bt=="function"){var v=Bt(A)||"hojas";O("#contenido .caja").forEach(function(k,C){C&&!k.previousElementSibling.classList.contains("orn")&&k.insertAdjacentHTML("beforebegin",'<i class="orn orn-'+b(v)+'" aria-hidden="true"></i>')})}var f=p("#contenido .mapa img, #contenido img[data-criatura], #contenido .marco-obj img, #contenido .interior .ten");if(f&&!$&&(f.style.viewTransitionName="viaje"),z.addEventListener("click",function(k){var C=k.target.closest&&k.target.closest("a[href]"),H=C&&(C.querySelector("img")||C.querySelector(".ico-obj,.marco-obj"));!H||$||(f&&(f.style.viewTransitionName=""),H.style.viewTransitionName="viaje")},!0),$||z.addEventListener("pointerup",function(k){var C=k.target.closest&&k.target.closest(".btn");C&&(C.classList.remove("rebota"),C.offsetWidth,C.classList.add("rebota"),setTimeout(function(){C.classList.remove("rebota")},360))},{passive:!0}),d.unamano&&x){var g=O("#abajo a").map(function(k){return k.getAttribute("href")}),m=location.pathname.split("/").pop()||"index.html",y=g.indexOf(m),j=null;g.length&&(addEventListener("touchstart",function(k){var C=k.touches[0];j=k.touches.length===1&&!k.target.closest(".mapa,.pano-v,.tabla-rueda,input,select,textarea,canvas,#applet")?[C.clientX,C.clientY]:null},{passive:!0}),addEventListener("touchend",function(k){if(j){var C=k.changedTouches[0],H=C.clientX-j[0],B=C.clientY-j[1];if(j=null,!(Math.abs(H)<90||Math.abs(B)>50)){var J=y<0?H<0?0:g.length-1:(y+(H<0?1:-1)+g.length)%g.length;location.href=g[J]}}},{passive:!0}))}if(matchMedia("(hover:hover) and (pointer:fine)").matches){var L=null,E=0,w=function(){clearTimeout(E),L&&(L.remove(),L=null)};z.addEventListener("mouseover",function(k){var C=k.target.closest&&k.target.closest(".tarjeta.comprable");!C||L&&L._de===C||(w(),E=setTimeout(function(){var H=C.getBoundingClientRect(),B=p(".marco-obj",C),J=O("small",C).map(function(P){return P.textContent.trim()}).filter(function(P){return P&&P!==" "});L=z.createElement("div"),L._de=C,L.className="vista-r",L.setAttribute("role","tooltip"),L.innerHTML='<div class="vr-ico">'+(B?B.innerHTML:"")+"</div><b>"+b(C.dataset.n||"")+"</b>"+J.slice(0,3).map(function(P){return"<small>"+b(P)+"</small>"}).join("")+'<span class="precio">'+q(+C.dataset.p||0)+" MP</span>"+(x?"<small>"+(c.coins>=(+C.dataset.p||0)?"Te alcanza":"Te faltan "+q((+C.dataset.p||0)-c.coins)+" MP")+"</small>":""),U.appendChild(L);var F=L.offsetWidth,V=H.right+10+F>innerWidth?H.left-F-10:H.right+10;L.style.left=Math.max(6,V+scrollX)+"px",L.style.top=Math.max(6,H.top+scrollY-6)+"px"},420))}),z.addEventListener("mouseout",function(k){var C=k.target.closest&&k.target.closest(".tarjeta.comprable");C&&!C.contains(k.relatedTarget)&&w()}),addEventListener("scroll",function(){L&&(L.remove(),L=null)},{passive:!0}),z.addEventListener("click",w,!0)}}catch(k){console.error(k)}}})(),addEventListener("pageshow",function(a){a.persisted&&location.reload()}),"serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))try{navigator.serviceWorker.register("sw.js").catch(function(){})}catch(a){}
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
  ["cocinar","Cocina una receta en la Cocina del Centro de Mitopía","plato","cocina.html",[1],function(b,m){return m.ev.cocinar|0}],
  ["probar","Prueba un sabor que nunca habías probado","libro","sabores.html",[1],function(b){return nSab()-b.sab},function(){return c.pets.length>0&&nSab()<TOT()}],
  ["comprar","Compra algo en las tiendas del Centro de Mitopía","bolsa","isla.html",[1,2],function(b,m){return m.ev.comprar|0}],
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
function avisa(ic,t,tx,r,pri,sola){AV[pri?"unshift":"push"]({ic:ic,t:t,x:tx,r:r||"",sola:sola})}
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
  ["familia","Gran familia","Criaturas en tu familia","huella",function(){return c.pets.length},[1,3,5]],
  ["moda","A la moda","Accesorios en tu colección","percha",function(){return c.owned.length},[25,150,500]],
  ["ahorro","Alcancía de oro","Mitopuntos en la bóveda del banco","banco",function(){return c.banco.boveda|0},[1e5,1e6,1e7]],
  ["suerte","Suertudo","Vueltas a las ruedas de la suerte","rueda",function(){return c.clasico.m236.ruedasTot|0},[10,100,500]]
];
var TIER=["Bronce","Plata","Oro"],TP=[5e3,15e3,4e4],TX=[5,10,20];
LG[1][5][2]=TOT();
/* Primera hora guiada con Don Sabio */
var GS=[function(){return c.pets.length>0},function(){return(c.stats.comidas|0)>0},function(){return $tc(c.clasico.visTie||{})>0},function(){return(c.stats.games|0)>0},function(){return(c.clasico.m236.ruedasTot|0)>0||ruedasHoy()>0},function(){return(c.clasico.m236.misTot|0)>0}].map(function(cumplido,i){var paso=$mudanzaGuion().PASOS[i];return[paso.titulo,paso.cuenta,paso.pagina,paso.boton,cumplido]});
var SABIO='<img class="sabio-cara" src="img/tenderos22/centro-retrato.webp" width="96" height="96" alt="Don Sabio" decoding="async">';
function medalla(t,ic,tam){return'<span class="medalla236 t'+t+'"'+(tam?' style="--m:'+tam+'px"':"")+">"+icoN(ic)+"</span>"}

function revisa(){
  var m=m236(),d=D(),msg=[];
  /* vueltas de rueda (para logros y la guía) */
  if(m.rsd!==d)m.rsd=d,m.rs=0;
  var rh=ruedasHoy();rh>m.rs&&(m.ruedasTot+=rh-m.rs,m.rs=rh);
  /* sellos de visita */
  if(m.dia!==d){m.dia=d;m.dias++;
    VS.forEach(function(v){if(v[0]===m.dias){$regala(v[1]);avisa(icoN("calendario"),m.dias===1?"¡Tu primer sello de visita!":"¡"+m.dias+" sellos de visita!",m.dias===1?"Cada día que entras suma un sello, y nunca se pierden.":"Gracias por volver a Mitopía. Tus sellos nunca se pierden.",MP(v[1]))}})}
  /* misiones */
  var mi=m.mis;mi.l.forEach(function(l){if(l[3])return;var o=poolDe(l[0]);if(o&&o[5](mi.b,m)>=l[1]){l[3]=1;m.misTot++;$regala(l[2]);fe(5,msg);avisa(icoN(o[2]),"¡Misión cumplida!",textoMision(o,l[1]),MP(l[2]))}});
  if(!mi.cofre&&mi.l.length&&mi.l.every(function(l){return l[3]})){mi.cofre=1;$regala(1e4);var cm=mi.com&&h.com[mi.com]?mi.com:ye();c.inv[cm]=(c.inv[cm]|0)+1;mi.com=cm;fe(10,msg);avisa('<span class="cofre236 abierto" aria-hidden="true"></span>',"¡Abriste el cofre del día!","Cumpliste las tres misiones. Dentro había "+h.com[cm][0]+" (ya está en tu mochila).",MP(1e4))}
  /* logros por niveles: bronce, plata y oro */
  LG.forEach(function(g){var v=g[4]();for(var t=0;t<3;t++){var k=g[0]+t;if(!m.log[k]&&v>=g[5][t]){m.log[k]=Date.now();$regala(TP[t]);fe(TX[t],msg);avisa(medalla(t,g[3],44),"Medalla de "+TIER[t].toLowerCase()+": "+g[1],g[2]+": "+q(g[5][t])+".",MP(TP[t]))}}});
  /* cofres del camino de niveles (cada 5 niveles) */
  if(typeof m.nc!="number")m.nc=Math.floor(c.level/5)*5;
  while(c.level>=m.nc+5){m.nc+=5;var pr=2e3*m.nc;$regala(pr);avisa('<span class="cofre236 abierto" aria-hidden="true"></span>',"¡Cofre del nivel "+m.nc+"!","Llegaste al nivel "+m.nc+" del camino.",MP(pr))}
  /* primera hora guiada */
  var g=m.guia;
  if(!g.ini){g.ini=1;g.p=0;(c.level>=4||(c.clasico.visitas|0)>40)&&(g.fin=1,g.vet=1)}
  if(!g.fin){while(g.p<GS.length&&GS[g.p][4]()){g.p++;$regala(2e3);fe(3,msg);avisa.apply(null,$mudanzaPremio(g.p-1,MP(2e3)))}
    if(g.p>=GS.length){g.fin=1;$regala(1e4);avisa.apply(null,$mudanzaTermina(g,MP(1e4)))}}
  msg.forEach(function(t){avisa(icoN("estrella"),"¡Subiste de nivel!",t,"")})
}

/* Tarjetitas de premio, abajo a la derecha (o abajo en el celular). No bloquean nada. */
function muestraAvisos(){
  $premios(AV.splice(0));
}

/* Tarjeta de Don Sabio arriba de la página mientras dura la primera hora */
function tarjetaSabio(){}      /* ahora es «la mudanza de tu Mitpet»: la pone $mudanza */

/* ---- páginas nuevas ---- */
function barra(v,n){var pc=Math.max(0,Math.min(100,Math.round(v/n*100)));return'<span class="barra236" role="meter" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+Math.min(v,n)+'"><i style="width:'+pc+'%"></i></span>'}
function entra(el,t){MITOPIA_ESTADO.faltaCuenta(el,"ver "+t)}
M.misiones=function(){
  var a=p("#misiones-dyn");if(!a)return;if(!x)return entra(a,"tus misiones");
  var m=m236(),mi=m.mis,hechas=mi.l.filter(function(l){return l[3]}).length,man=new Date;man.setHours(24,0,0,0);
  var h1='<div class="mis236">'+mi.l.map(function(l){var o=poolDe(l[0]);if(!o)return"";var v=Math.max(0,Math.min(l[1],o[5](mi.b,m)));
    return'<div class="mision236'+(l[3]?" hecha":"")+'"><span class="m236-ic">'+icoN(o[2])+'</span><div class="m236-tx"><b>'+b(textoMision(o,l[1]))+"</b>"+barra(l[3]?l[1]:v,l[1])+'<small>'+(l[3]?l[1]:v)+" de "+l[1]+" · premio "+q(l[2])+' MP</small></div><span class="m236-acc">'+(l[3]?'<span class="etiq">✔ Cumplida</span>':'<a class="btn chico" href="'+o[3]+'">Ir</a>')+"</span></div>"}).join("")+"</div>";
  var cof='<div class="caja cofre-caja236"><div class="in"><span class="cofre236'+(mi.cofre?" abierto":"")+'" aria-hidden="true"></span><div><h3>'+(mi.cofre?"¡Cofre del día abierto!":"Cofre del día")+"</h3><p>"+(mi.cofre?"Te dio 10,000 MP y "+b((h.com[mi.com]||["una comida"])[0])+".":"Cumple las tres misiones y ábrelo: 10,000 MP y una comida sorpresa. Llevas "+hechas+" de 3.")+'</p><small class="nota">Mañana habrá misiones nuevas a la medianoche (Hora Mitopía). Si hoy no te da tiempo, no pasa nada: no se pierde nada.</small></div></div></div>';
  var sig=VS.filter(function(v){return v[0]>m.dias})[0];
  var sel='<div class="caja"><h2>'+icoN("calendario")+" Sellos de visita</h2><div class=\"in\"><p>Llevas <b>"+q(m.dias)+"</b> día"+(m.dias===1?"":"s")+" en Mitopía. Cada día que entras suma un sello, aunque no vengas seguido: <b>los sellos nunca se pierden</b>."+(sig?" Próximo regalo en el sello "+sig[0]+": "+q(sig[1])+" MP.":"")+'</p><ol class="sellos236">'+VS.map(function(v){var ok=m.dias>=v[0];return'<li class="'+(ok?"ok":"")+(sig&&sig[0]===v[0]?" sig":"")+'"><span>'+v[0]+"</span><small>"+(v[1]>=1e3?q(v[1]/1e3)+" mil":q(v[1]))+"</small></li>"}).join("")+"</ol></div></div>";
  var g=m.guia,gu='<div class="caja"><h2>'+icoN("libro")+" La mudanza de tu Mitpet</h2><div class=\"in fila-sabio\">"+SABIO+"<div>"+(g.fin?"<p>"+(g.vet?"Ya conoces Mitopía de sobra, así que Don Sabio te deja explorar a tu aire.":"¡Terminaron la mudanza! Tu Mitpet ya vive en Mitopía.")+"</p>":"<p>Vas en el paso <b>"+(g.p+1)+" de "+GS.length+"</b>: "+b(GS[g.p][0])+".</p>"+(g.oculta?'<p><button type="button" class="chico verde-b" id="guia236">Seguir con la mudanza</button></p>':""))+'<ol class="pasos236">'+GS.map(function(s,i){return'<li class="'+(g.fin||i<g.p?"ok":"")+'">'+b(s[0])+"</li>"}).join("")+"</ol></div></div></div>";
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
  var ps=pi?'<div class="caja pista236"><div class="in">'+'<img src="img/tenderos22/cafeteria-retrato.webp" width="80" height="80" alt="" class="sabio-cara"><div><h3>Pista del día de Misha</h3><p>«Prueba a mezclar <b>'+b(h.com[pi[0]][0])+"</b> con <b>"+b(h.com[pi[1]][0])+'</b> en la olla. Nadie te ha contado qué sale…»</p><p><a class="btn chico verde-b" href="cocina.html?pa='+pi[0]+"&pb="+pi[1]+'">'+(pi[2]?"¡Vamos a la Cocina!":"Ver la Cocina")+"</a>"+(pi[2]?"":' <small class="nota">'+pi.slice(0,2).filter(function(cual){return!(c.inv[cual]>0)&&$surtido.reglas.donde("com",cual).length}).map(function(cual){return b(h.com[cual][0])+": "+$surtido.enlaces("com",cual)}).join(". ")+"</small>")+"</p></div></div></div>":"";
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
window.MITOPIA_V236={m:function(){return c&&c.clasico&&c.clasico.m236},guarda:function(){return Le()},mp:function(){return c?c.coins:0},avisa:function(ic,t,tx,r,pri){avisa(ic,t,tx,r,pri,1)},muestra:function(){muestraAvisos()},misiones:function(){var m=m236(),mi=m.mis;return mi.l.map(function(l){var o=poolDe(l[0]);return o?{texto:textoMision(o,l[1]),icono:o[2],pagina:o[3],va:l[3]?l[1]:Math.max(0,Math.min(l[1],o[5](mi.b,m))),meta:l[1],premio:l[2],hecha:!!l[3]}:null}).filter(Boolean)}};
})();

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
  if(nv>(t.vinN|0)){t.vinN=nv;var pr=3e3*nv;$regala(pr);W("¡Ahora somos "+VIN[nv][1].toLowerCase()+"!");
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
function misAccesorios(){return c.owned.length}
function maxVin(){var n=0;c.pets.forEach(function(t){n=Math.max(n,t.vin|0)});return n}
var CNT={
  cocinar:function(){return c.clasico.m237.cnt.cocinar|0},comprar:function(){return c.clasico.m237.cnt.comprar|0},
  recetas:function(){return Object.keys(c.clasico.recetas||{}).length},partidas:function(){return c.stats.games|0},
  comidas:function(){return c.stats.comidas|0},cuidados:function(){return c.clasico.totalCuid|0},
  boveda:function(){return c.banco.boveda|0},hallazgos:function(){return Object.keys(c.clasico.m237.hz).length},
  sabores:nSab,acc:misAccesorios,vin:maxVin,expediciones:function(){return c.clasico.m237.expTot|0},
  dulce:function(){return vtie("dulce")},oasis:function(){return vtie("oasis")}
};
/* paso: [texto, "dar", id, n] o [texto, contador, n, absoluto?] */
var CAD=[
  ["misha","Misha","cafeteria","Cocina","El recetario de la abuela","«Mi abuela tenía un recetario lleno de manchas de chocolate. Lo perdí, pero si me ayudas, ¡lo escribimos otra vez!»",
    [["Tráele 2 manzanas para la masa","dar","manzana",2],["Cocina 2 veces en la Cocina","cocinar",2],["Tráele 1 té de jazmín","dar","te",1],["Descubre 2 recetas nuevas","recetas",2]],[2e4,"pastel",2],"«¡Quedó mejor que el original! Toma, recién salido del horno»."],
  ["donoro","Don Oro","banco","Banco del Gran Árbol","La alcancía del Gran Árbol","«Ahorrar es como regar un árbol: poquito cada día y un día te da sombra. ¿Me acompañas?»",
    [["Guarda 10,000 MP en la bóveda","boveda",1e4,1],["Juega 3 partidas","partidas",3],["Tráele 1 mango dorado","dar","mango",1],["Guarda 50,000 MP en la bóveda","boveda",5e4,1]],[25e3,null,0],"«Tu alcancía ya da sombra. Aquí tienes tu recompensa, bien ganada»."],
  ["pelusi","Pelusi","magia","Tienda de Magia de Pelusi","El escaparate de Pelusi","«¡Voy a renovar el escaparate de la Tienda de Magia y necesito piezas con estilo! ¿Me ayudas a reunirlas?»",
    [["Consigue un accesorio para tu colección","acc",1,1],["Compra 2 cosas en las tiendas","comprar",2],["Visita Villa Dulce para inspirarte","dulce",1,1],["Reúne 3 accesorios en tu colección","acc",3,1]],[2e4,"acc",0],"«¡El escaparate quedó precioso! Te regalo una pieza que no vendo en ninguna tienda»."],
  ["kiko","Kiko","bazar","Bazar de Kiko","El mapa de las nueve tierras","«Compré un mapa viejo con brillos dibujados por todas partes. Dicen que son secretos… ¿los buscamos?»",
    [["Encuentra 2 secretos en los mapas","hallazgos",2],["Visita Oasis Espejismo","oasis",1,1],["Tráele 1 dátiles con miel para el viaje","dar","datilesmiel",1],["Llega a 6 secretos encontrados","hallazgos",6,1]],[25e3,"acc",0],"«¡Qué gran exploración! Esto lo encontré en el fondo de un baúl: es tuyo»."],
  ["nutro","Nutro","supermercado","Supermercado de Nutro","La despensa del Centro de Mitopía","«Se acerca la gran comida del Gran Árbol y mi despensa está vacía. ¡Ayúdame a llenarla!»",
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
  s.p++;$regala(PASO_MP);fe(3,msg);
  if(s.p>=ch[6].length){s.fin=Date.now();var pr=ch[7],t=pr[0],ex="";$regala(t);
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
    $regala(e.mp);out.push(q(e.mp)+" MP");(e.com||[]).forEach(function(f){h.com[f]&&(c.inv[f]=(c.inv[f]|0)+1,out.push(h.com[f][0]))});
    if(e.est){var es=c.clasico.estampas=c.clasico.estampas||{},l=es[e.tie]=es[e.tie]||[],fal=[1,2,3,4].filter(function(n){return l.indexOf(n)<0});fal.length&&(l.push(fal[0]),out.push("la estampa "+fal[0]+" de "+$tt[e.tie]))}
    if(e.acc){var o=qt();o&&out.push(o)}
    t.needs&&(t.needs.f=de((t.needs.f|0)+20,0,100));$tesorosAlVolver(t,e);sumaVin(t,d[6]+(e.vin|0),msg);fe(4,msg);
    m.hist.unshift({de:t.name,tie:e.tie,dur:e.dur,t:now,out:out});m.hist.length>12&&(m.hist.length=12);
    W("Volví de mi "+d[0].toLowerCase()+" por "+($tt[e.tie]||"Mitopía")+".");
    AVS(icoN("mapa"),"¡"+t.name+" volvió de "+$tt[e.tie]+"!","Trajo: "+out.join(", ")+"."+(e.relato?" "+e.relato:""),"")});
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
function entra(el,t){MITOPIA_ESTADO.faltaCuenta(el,"ver "+t)}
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
    var pasos='<ol class="pasos237">'+ch[6].map(function(st,j){var cl=j<s.p||s.fin?"ok":j===s.p?"aqui":"";var det="";if(j===s.p&&!s.fin){var v=Math.max(0,pasoValor(st,s)),me=pasoMeta(st);det=barra(v,me)+'<small class="nota">'+q(Math.min(v,me))+" de "+q(me)+"</small>"+(st[1]==="dar"?(v>=me?' <a class="btn chico verde-b" href="encargos.html?accion=cadena&t='+ch[0]+'">Entregar</a>':' <small class="nota">Se vende en '+$surtido.enlaces("com",st[2])+'; mira también en tu <a href="mochila.html">mochila</a>.</small>'):"")}return'<li class="'+cl+'">'+b(st[0])+det+"</li>"}).join("")+"</ol>";
    var pr=ch[7],prT=q(pr[0])+" MP"+(pr[1]==="acc"?" + un objeto de colección":pr[1]==="sorpresa"?" + "+pr[2]+" comidas sorpresa":pr[1]?" + "+pr[2]+" × "+h.com[pr[1]][0]:"");
    return'<div class="cadena237'+(s.fin?" hecha":"")+'">'+retrato(ch,88)+'<div><p class="nota">'+b(ch[1])+" · "+b(ch[3])+"</p><h3>"+b(ch[4])+"</h3><p><i>"+b(s.fin?ch[8]:ch[5])+"</i></p>"+pasos+'<small class="nota">'+(s.fin?"✔ Terminado":"Paso "+(s.p+1)+" de "+tot+" · "+q(PASO_MP)+" MP por paso · premio final: "+prT)+"</small></div></div>"}).join("");
  a.innerHTML='<p class="centro">Los tenderos del Centro de Mitopía te piden ayuda con historias de varios pasos. Los pasos que no son de entregar algo se cumplen solos cuando los logras. Llevas <b>'+hechos+"</b> de "+CAD.length+" encargos terminados.</p>"+l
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
  Te({titulo:"¡Tienes una carta!",icono:'<img src="img/especies/'+b(vivo250(ca.sp))+'.webp" width="76" height="76" alt="">',nombre:"De "+ca.de,texto:ca.txt+" Regalo: "+regaloTxt(ca)+".",botones:[{txt:"Ver mis cartas",cls:"azul",href:"criatura.html"},{txt:"¡Qué bonito!",cls:"verde-b"}]})
}
var ee0=ee;ee=function(){ee0();try{if(x&&c){brillos();muestraCarta()}}catch(e){console.error(e)}};
window.MITOPIA_V237={m:function(){return c&&c.clasico&&c.clasico.m237},envejece:function(hr){c.last=Date.now()-hr*HR;return MITOPIA_CLASICA.escribe(x,c)},pets:function(){return c&&c.pets},gustos:function(i){return c&&c.pets[i]&&gustos(c.pets[i])},nivelDeVinculo:function(t){return nivelVin(t.vin|0)+1},sumaVinculo:sumaVin,duraciones:DUR};
})();

/* v23.8 · Imagen: mapas con vida (sin clima ni noche desde la v25.6), zoom al entrar a cada tierra, tenderos y criatura
   con movimiento, carta de objeto nuevo con brillo por rareza, ambiente sonoro por tierra (con botón), identidad
   de cada tierra, botones que se sienten y mochila en cuadrícula para el celular. Paso 14 de tierras.py. */
(function(){
var quieto=function(){return $||matchMedia("(prefers-reduced-motion: reduce)").matches};
/* ---------- datos de cada tierra ---------- */
/* color de cada tierra y partículas de su ambiente (desde la v25.6 ya no hay clima del día) */
var TI={
  isla:{c:"#3fae5a",amb:"hojas"},
  aurora:{c:"#4aa8e0",amb:"nieve"},
  caldera:{c:"#e0703a",amb:"chispas"},
  coralina:{c:"#22a9c0",amb:"burbujas"},
  cempasuchil:{c:"#f28a1c",amb:"petalos"},
  draco:{c:"#7b5cd6",amb:"brasas"},
  dulce:{c:"#ff6fa5",amb:"chispitas"},
  heroes:{c:"#3a6fd8",amb:"confeti"},
  oasis:{c:"#d9a640",amb:"arena"},
  central:{c:"#5b7fd6",amb:"nubes"}
};
var JT={vuelohada:"isla",memoplaza:"isla",rebotecoco:"isla",trineo:"aurora",patinaje:"aurora",juguetes:"aurora",lava:"caldera",vagoneta:"caldera",meteoritos:"caldera",nado:"coralina",coro:"coralina",rebotelago:"coralina",calaveritas:"cempasuchil",fantasmas:"cempasuchil",espiritus:"cempasuchil",guardianes:"draco",ascenso:"draco",luciernagas:"draco",petalos:"dulce",ritmo:"dulce",torre:"dulce",pelota:"heroes",saltos:"heroes",coco:"heroes",memorama:"oasis",asteroides:"oasis",dunas:"oasis"};
function tierra(){return _==="mapa"?"central":$ti?$ti:_==="juego"&&JT[A]?JT[A]:""}

/* ---------- mapas con vida ---------- */
/* Cada mapa se ve igual a cualquier hora y cualquier día: la ilustración tal cual, con las partículas de su tierra.
   (v25.6: se quitaron los estados del tiempo y el tinte de noche, que oscurecían los dibujos.)
   Fuente: herramientas/v256/recursos/lugares.vida.js */
var PART={hojas:["hoja",14,"cae"],nieve:["copo",26,"cae"],chispas:["chispa",18,"sube"],burbujas:["burbuja",18,"sube"],petalos:["petalo",18,"cae"],brasas:["chispa",14,"sube"],chispitas:["brillo",16,"flota"],confeti:["confeti",20,"cae"],arena:["grano",22,"lado"],nubes:["brillo",8,"flota"]};
function vida(mp,k){
  if(mp.querySelector(".vida238"))return;var t=TI[k],r=X("vida238"+k),q0=quieto();
  var capa=z.createElement("div");capa.className="vida238 a-"+t.amb;capa.setAttribute("aria-hidden","true");var hh='<b class="marco238"></b>';
  /* sombras de nubes */
  if(k!=="coralina"&&k!=="caldera")for(var i=0;i<3;i++)hh+='<b class="nube238" style="top:'+(4+r()*30).toFixed(1)+"%;--d:"+(70+r()*60).toFixed(0)+"s;--r:-"+(r()*90).toFixed(0)+"s;--s:"+(.7+r()*.8).toFixed(2)+'"></b>';
  /* partículas del ambiente de la tierra */
  var p=PART[t.amb],n=q0?Math.min(6,p[1]):p[1];
  for(var j=0;j<n;j++)hh+='<i class="p238 '+p[0]+" m-"+p[2]+'" style="left:'+(r()*100).toFixed(1)+"%;top:"+(p[2]==="flota"||p[2]==="lado"?(r()*90).toFixed(1)+"%":"")+";--d:"+(4+r()*7).toFixed(1)+"s;--r:-"+(r()*10).toFixed(1)+"s;--x:"+Math.round(r()*80-40)+"px;--e:"+(.6+r()*.8).toFixed(2)+'"></i>';
  /* rayos de luz bajo el agua */
  if(k==="coralina")hh+='<b class="rayos-luz238"></b>';
  capa.innerHTML=hh;mp.appendChild(capa)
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

/* ---------- mochila en cuadrícula ---------- */
var mo0=M.mochila;M.mochila=function(){mo0();try{
  var a=p("#mochila-dyn"),sel=a&&p("select[name=comida]",a);if(!a||!sel||!x)return;
  var ids=Object.keys(c.inv).filter(function(o){return h.com[o]&&c.inv[o]>0}).sort(function(o,i){return h.com[o][0].localeCompare(h.com[i][0],"es")});if(!ids.length)return;
  var e=c.pets.length?xe():-1,fav=null;try{fav=window.MITOPIA_V237&&MITOPIA_V237.gustos(e);fav=fav&&c.pets[e]&&((c.pets[e].vinN|0)>=1||c.pets[e].favVista)?fav.com:null}catch(_e){}
  var grid='<div class="caja mochila238"><h2><i class="ic ic-mochila" aria-hidden="true"></i> Tu mochila</h2><div class="in"><div class="fila m238-filtros" role="group" aria-label="Filtrar"><button type="button" class="chico azul" data-f="">Todo ('+ids.length+')</button><button type="button" class="chico gris" data-f="com">Comida</button><button type="button" class="chico gris" data-f="pz">Pedazos</button>'+(fav&&c.inv[fav]>0?'<button type="button" class="chico gris" data-f="fav">★ Su favorita</button>':"")+'<input type="search" class="m238-busca" placeholder="Buscar…" aria-label="Buscar en la mochila"></div><div class="m238-grid">'+ids.map(function(o){var k=o.indexOf("pz_")===0?"pz":"com";return'<button type="button" class="m238-it" data-id="'+b(o)+'" data-k="'+k+(o===fav?" fav":"")+'" data-n="'+b(h.com[o][0].toLowerCase())+'" aria-label="'+b(h.com[o][0])+'">'+K("com",o,56)+'<b class="m238-n">×'+c.inv[o]+"</b><small>"+b(h.com[o][0])+"</small>"+(o===fav?'<i class="m238-fav" aria-label="Su favorita">★</i>':"")+"</button>"}).join("")+'</div><p class="m238-accion" hidden></p></div></div>';
  var caja=sel.closest(".caja");caja?caja.insertAdjacentHTML("afterend",grid):a.insertAdjacentHTML("afterbegin",grid);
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
  if((_==="isla"||_==="ciudad"||_==="mapa")&&k){var mp=p(".mapa");mp&&vida(mp,k);zoom()}
  else{try{var t=+sessionStorage.getItem("mitopia_zoom");t&&Date.now()-t<4e3&&!quieto()&&p("#contenido")&&p("#contenido").classList.add("llega238");sessionStorage.removeItem("mitopia_zoom")}catch(e){}}
}catch(e){console.error(e)}};
window.MITOPIA_V238={rareza:rareza,tierra:tierra};
})();

/* ===== v23.9 · En línea: ruedas sorteadas en el servidor, torneo de la semana, trueques, retos, meta de la comunidad y cuenta familiar ===== */
(function(){
var NOMJ={"ascenso":"Torre del castillo","asteroides":"Estrellas fugaces","calaveritas":"Calaveritas traviesas","coco":"Ritmo de tambores","coro":"Coro de caracolas","dunas":"Carrera de dunas","espiritus":"Espíritus de colores","fantasmas":"Linterna valiente","guardianes":"Guardianes del castillo","juguetes":"Bolas de nieve","lava":"Carrera de lava","luciernagas":"Luciérnagas del castillo","memoplaza":"Memorama de la plaza","memorama":"Memorama del oasis","meteoritos":"Lluvia de meteoritos","nado":"Nado entre corales","patinaje":"Patinaje en la laguna","pelota":"Gol de héroe","petalos":"Lluvia de dulces","rebotecoco":"Pelota de la aldea","rebotelago":"Conchas saltarinas","ritmo":"Ritmo de caramelo","saltos":"Saltos de héroe","torre":"Torre de gelatina","trineo":"Trineo veloz","vagoneta":"Vagoneta de engranes","vuelohada":"Vuelo de hadas"};
var META={partidas:["Partidas en los juegos","juega cualquier juego con tu cuenta"],regalos:["Regalos entre jugadores","manda un regalo a alguien del Mundo en línea"],trueques:["Trueques cerrados","haz un trueque con otro jugador"]};
var NB=function(){return window.MitopiaNube};
/* hay sesión del Mundo en línea guardada en este navegador (se sabe sin esperar a la red) */
var conSesion=function(){try{return!!(localStorage.getItem("mitopia_nube")||sessionStorage.getItem("mitopia_nube"))}catch(e){return!1}};
/* en-linea.js llega después del portal: se espera a que aparezca (si hay configuración del Mundo en línea) */
var espera=function(ms){return new Promise(function(r){var t0=Date.now(),mira=function(){var n=NB();if(n||Date.now()-t0>ms||!window.MITOPIA_SOCIAL&&Date.now()-t0>1500)return r(n||null);setTimeout(mira,100)};mira()})};
var nube=function(ms){ms=ms||9000;var t0=Date.now();return espera(ms).then(function(n){if(!n||!n.activo||!n.listo)return null;var t=new Promise(function(r){setTimeout(function(){r(null)},Math.max(500,ms-(Date.now()-t0)))});
  return Promise.race([n.listo().then(function(){var y=n.yo&&n.yo(),cl=n.cliente&&n.cliente();return y&&cl?{n:n,cl:cl,yo:y}:null},function(){return null}),t])})};
var rpc=function(ctx,nom,args){return ctx.cl.rpc(nom,args||{}).then(function(r){if(r.error)throw new Error(r.error.message||"No se pudo conectar.");return r.data})};
/* primero se sube lo que haya cambiado en este dispositivo; luego el servidor cambia la partida y nos devuelve cómo quedó */
var sube=function(ctx){return ctx.n.sincronizaAhora().then(function(ok){if(!ok)throw new Error("No se pudo poner al día tu partida con la nube. Intenta otra vez en un momento.");return ctx})};
var aplica=function(ctx,d){if(!d)return;if(typeof d.coins==="number")c.coins=d.coins;if(d.inv&&typeof d.inv==="object")c.inv=d.inv;if(d.brushes&&typeof d.brushes==="object")c.brushes=d.brushes;Le();typeof d.version==="number"&&ctx.n.anotaVersion(d.version)};
var avT=0,av=function(ic,t,tx){var V=window.MITOPIA_V236;if(!V||!V.avisa){se(t+(tx?" · "+tx:""));return}V.avisa('<i class="ic ic-'+ic+'" aria-hidden="true"></i>',t,tx||"");clearTimeout(avT);avT=setTimeout(function(){V.muestra&&V.muestra()},60)};
var nomCom=function(k){return(h.com[k]||[k])[0]};
var cosasTxt=function(l){return(l||[]).map(function(x){return x.n+" × "+nomCom(x.o)}).join(", ")};
var fecha=function(s,mas){try{var f=new Date(String(s).length===10?s+"T12:00:00":s);mas&&f.setDate(f.getDate()+mas);return f.toLocaleDateString("es-MX",{day:"numeric",month:"long"})}catch(e){return s}};
var horas=function(s){var m=Math.max(0,(new Date(s)-Date.now())/36e5);return m>=1?"quedan "+Math.round(m)+" h":"queda menos de 1 h"};
var caja=function(t,ic,cl){return'<div class="caja '+(cl||"")+'"><h2>'+(ic?'<i class="ic ic-'+ic+'" aria-hidden="true"></i> ':"")+t+'</h2><div class="in">'};
var err=function(e){return MITOPIA_ESTADO.dicho(e)};
/* ---------- cuenta familiar (lo decide el servidor; aquí solo se guarda una copia para el reloj) ---------- */
var FK=function(){return"mitopia_familiar:"+x};
var famLee=function(){try{return JSON.parse(localStorage.getItem(FK()))||null}catch(e){return null}};
var famPon=function(f){try{localStorage.setItem(FK(),JSON.stringify(f))}catch(e){}};
var famRefresca=function(ctx,forzar){var f=famLee();if(!forzar&&f&&Date.now()-(f.t||0)<3e5)return Promise.resolve(f);return rpc(ctx,"familiar_estado").then(function(d){d.t=Date.now();famPon(d);return d},function(){return f||{activo:!1}})};
/* reloj de juego del día: solo si un adulto puso un límite */
var RK=function(){return"mitopia_reloj:"+x};
var reloj=function(){var r;try{r=JSON.parse(localStorage.getItem(RK()))}catch(e){}return r&&r.d===D()?r:{d:D(),s:0,extra:0}};
var relojPon=function(r){try{localStorage.setItem(RK(),JSON.stringify(r))}catch(e){}};
var descanso=function(f){if(p(".descanso239"))return;var d=z.createElement("div");d.className="descanso239";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Hora de descansar");
  d.innerHTML='<div class="dc-caja"><div class="dc-luna" aria-hidden="true">🌙</div><h2>¡Hora de descansar!</h2><p>Hoy ya jugaste '+f.minutos+' minutos, el tiempo que acordaron en tu casa. Tus criaturas se quedan felices y te esperan mañana.</p><form class="dc-pin"><label>Un adulto puede dar 30 minutos más con el PIN:<input type="password" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN"></label><button class="btn" type="submit">Dar 30 minutos</button><p class="dc-msg" role="status"></p></form></div>';
  U.appendChild(d);var fm=p(".dc-pin",d),inp=p("input",d),msg=p(".dc-msg",d);
  fm.addEventListener("submit",function(ev){ev.preventDefault();msg.textContent="Revisando…";nube().then(function(ctx){if(!ctx)throw new Error("Sin conexión.");return rpc(ctx,"familiar_pin",{p_pin:inp.value})}).then(function(r){if(!r.ok){msg.textContent="Ese PIN no es.";inp.value="";return}var k=reloj();k.extra+=30;relojPon(k);d.remove()}).catch(function(e){msg.textContent=err(e)})})};
var relojVa=!1,vigilaReloj=function(){var f=famLee();if(relojVa||!x||!f||!f.activo||!(f.minutos>0)||_==="familia")return;
  var tope=function(){var k=reloj();return k.s>=(f.minutos+k.extra)*60};relojVa=!0;if(tope()){descanso(f);return}
  var ult=Date.now();setInterval(function(){var a=Date.now(),dt=Math.min(60,(a-ult)/1e3);ult=a;if(z.hidden)return;var k=reloj();k.s+=dt;relojPon(k);if(tope())descanso(f)},15e3)};
/* ---------- ruedas: con cuenta del Mundo en línea, el premio lo sortea el servidor ---------- */
var S0=S.rueda;S.rueda=function(a,e){if(!conSesion())return S0(a,e);var rk=$rk(a.get("en"));if($rg(rk)>=$rmax)return S0(a,e);return["",0,"rueda.html",rk==="arbol"?{girar:"1"}:{girar:"1",en:rk}]};
var giraNube=function(){var rk=$rk(R.get("en")),dyn=p("#rueda-dyn");dyn&&(dyn.innerHTML='<p class="centro gira239" role="status">Girando la rueda… el premio lo sortea el servidor para que sea justo.</p>');
  var vuelve=function(msg,mal,extra){var q=new URLSearchParams;rk!=="arbol"&&q.set("en",rk);msg&&q.set("aviso",msg);mal&&q.set("mal","1");if(extra)for(var k in extra)q.set(k,extra[k]);location.replace("rueda.html?"+q.toString())};
  nube().then(function(ctx){if(!ctx)throw new Error("No se pudo conectar con el Mundo en línea. Las ruedas necesitan conexión para que el premio sea justo; intenta de nuevo en un momento.");return sube(ctx).then(function(){return rpc(ctx,"rueda_girar",{p_rueda:rk})}).then(function(d){
    var t=c.clasico,o=d.o|0;t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});t.ruedas.n[rk]=d.n;rk==="arbol"&&d.n>=$rmax&&(t.rueda=D());t.ruedaRes=o;o===7&&(t.ruedaGrande=1);
    var s=$dichoDeLaRueda(o,d.mp,d.objeto),ms=[];
    fe(2,ms);aplica(ctx,d);vuelve([s].concat(ms).join(" ")+(d.quedan>0?" Te quedan "+d.quedan+" de "+$rmax+" vueltas hoy en esta rueda.":" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),0,{gira:o})})})
  .catch(function(e){var m=err(e);if(/3 vueltas/.test(m)){var t=c.clasico;t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});t.ruedas.n[rk]=$rmax;rk==="arbol"&&(t.rueda=D());Le()}vuelve(m,1)})};
window.MITOPIA_NUBE245={nube:nube,rpc:rpc,sube:sube,aplica:aplica,err:err};
/* al abrir una rueda, el contador de vueltas se alinea con el del servidor (por si giraste en otro dispositivo) */
var alineaRuedas=function(){nube(6000).then(function(ctx){if(!ctx)return;rpc(ctx,"ruedas_hoy").then(function(g){var t=c.clasico,cambio=!1;t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});for(var k in g)if((g[k]|0)>(t.ruedas.n[k]|0)){t.ruedas.n[k]=g[k]|0;cambio=!0}if(cambio){t.ruedas.n.arbol>=$rmax&&(t.rueda=D());Le()}},function(){})})};
/* ---------- Torneo de la semana ---------- */
M.torneo=function(){var e=p("#torneo-dyn");if(!e)return;MITOPIA_ESTADO.pon(e,"espera",{alReintentar:M.torneo});
  nube().then(function(ctx){if(!ctx){MITOPIA_ESTADO.sinMundo(e,{para:"competir en el torneo",alReintentar:M.torneo});return}var llama=function(n,a){return rpc(ctx,n,a)};
    Promise.all([llama("torneo_semana"),llama("meta_comunidad")]).then(function(r){var T=r[0],Mc=r[1],t=T.tierra,yo=T.yo;
      var h1='<div class="torneo239" style="--t239:var(--t-'+b(t.id)+',#8a5cd6)">'+caja($escudo(t.id,30)+"Torneo de la semana · "+b(t.nombre),"trofeo","tor-cab")
        +'<p>Del lunes '+b(fecha(T.semana))+' al domingo '+b(fecha(T.semana,6))+'. Juega los tres juegos de '+b(t.nombre)+' con tu cuenta: en cada uno ganas hasta <b>1,000 puntos</b> según qué tan cerca estés de la mejor marca de la semana. Con talento te mides contra la mejor de todas; sin talento, contra la mejor sin talento.</p>'
        +'<div class="tor-juegos">'+t.juegos.map(function(j){return'<a class="tor-j" href="juego-'+b(j)+'.html"><img src="img/juegos/'+b(j)+'.webp" srcset="img/juegos/'+b(j)+'-2x.webp 2x" alt="" loading="lazy" width="160" height="90"><b>'+b(NOMJ[j]||j)+'</b><span>Jugar</span></a>'}).join("")+"</div>"
        +'<p class="tor-yo">'+(yo?"Vas en el lugar <b>"+yo.lugar+"</b> de "+T.jugadores+" con <b>"+q(yo.puntos)+"</b> puntos ("+yo.juegos+" de 3 juegos).":"Todavía no juegas esta semana. ¡Cualquier partida cuenta!")+"</p>"
        +'<details class="tor-premios"><summary>Premios (se cobran solos el lunes)</summary><ul><li>Todos los que jueguen: <b>5,000 MP</b></li><li>Lugares 4 a 10: <b>+15,000 MP</b></li><li>3er lugar: <b>+40,000 MP</b> · 2º: <b>+60,000 MP</b> · 1º: <b>+100,000 MP</b></li></ul><p class="mini">La siguiente semana le toca a <b>'+b(T.siguiente.nombre)+"</b>.</p></details></div></div>";
      var tb=caja("Clasificación","estrella")+(T.tabla.length?'<table class="tabla239"><thead><tr><th>#</th><th>Jugador</th><th>Nivel</th><th>Juegos</th><th>Puntos</th></tr></thead><tbody>'+T.tabla.map(function(f){return"<tr"+(f.yo?' class="yo"':"")+"><td>"+(f.lugar<=3?["🥇","🥈","🥉"][f.lugar-1]:f.lugar)+"</td><td>"+b(f.nick)+"</td><td>"+f.nivel+"</td><td>"+f.juegos+"/3</td><td>"+q(f.puntos)+"</td></tr>"}).join("")+"</tbody></table>":'<p class="vacio">Nadie ha jugado todavía. ¡Estrena la tabla!</p>')+"</div></div>";
      var pc=Mc.meta>0?Math.min(100,Math.round(100*Mc.avance/Mc.meta)):0,lg=Mc.avance>=Mc.meta,MM=META[Mc.tipo]||[Mc.tipo,""];
      var mc=caja("Meta de la comunidad","personas","meta239")+"<p><b>"+b(MM[0])+"</b>: entre todos, <b>"+q(Mc.meta)+"</b> esta semana. Para sumar, "+b(MM[1])+".</p>"
        +'<div class="barra239" role="progressbar" aria-valuemin="0" aria-valuemax="'+Mc.meta+'" aria-valuenow="'+Mc.avance+'"><i style="width:'+pc+'%"></i><span>'+q(Mc.avance)+" / "+q(Mc.meta)+"</span></div>"
        +"<p>"+Mc.gente+" jugadores han aportado"+(Mc.mio>0?"; tú llevas <b>"+Mc.mio+"</b>":"")+". Premio para cada quien que aporte: <b>"+q(Mc.premio)+" MP</b>.</p>"
        +(lg&&Mc.mio>0&&!Mc.cobrado?'<p><button type="button" class="btn grande verde-b meta-cobra">¡Lo logramos! Cobrar '+q(Mc.premio)+" MP</button></p>":lg&&Mc.cobrado?'<p class="verde">¡Lo logramos y ya cobraste tu premio!</p>':lg?'<p class="mini">¡La comunidad lo logró! Aporta una vez esta semana para recibir el premio.</p>':"")+"</div></div>";
      var ts=caja("Tablas de la semana","calendario")+'<p><label>Juego: <select class="sel239">'+Object.keys(NOMJ).sort(function(a,c2){return NOMJ[a].localeCompare(NOMJ[c2])}).map(function(j){return'<option value="'+j+'"'+(j===t.juegos[0]?" selected":"")+">"+b(NOMJ[j])+"</option>"}).join("")+'</select></label> <label>Tabla: <select class="cat259"><option value="">Sin talento</option><option value="1">Con talento</option></select></label></p><div class="ts239"></div><p class="mini">Se reinician cada lunes. Tu récord de siempre sigue en el <a href="records.html">Salón de la fama</a>.</p></div></div>';
      e.innerHTML=h1+mc+tb+ts;
      var sel=p(".sel239",e),cat=p(".cat259",e),out=p(".ts239",e),pinta=function(){out.innerHTML='<p class="centro mini">Cargando…</p>';llama("tabla_semanal",{p_juego:sel.value,p_con_talento:cat.value==="1"}).then(function(d){out.innerHTML=d.tabla.length?'<table class="tabla239"><tbody>'+d.tabla.map(function(f){return"<tr"+(f.yo?' class="yo"':"")+"><td>"+f.lugar+"</td><td>"+b(f.nick)+"</td><td>"+q(f.puntos)+"</td></tr>"}).join("")+"</tbody></table>"+(d.yo&&d.yo.lugar>20?'<p class="mini">Tú: lugar '+d.yo.lugar+" con "+q(d.yo.puntos)+"</p>":""):'<p class="vacio">Nadie ha jugado '+b(NOMJ[sel.value])+(cat.value?" con talento":" sin talento")+' esta semana. <a href="juego-'+b(sel.value)+'.html">¡Sé el primero!</a></p>'},function(er){MITOPIA_ESTADO.fallo(out,er,{chica:!0,alReintentar:pinta})})};
      sel.addEventListener("change",pinta);cat.addEventListener("change",pinta);pinta();
      var bt=p(".meta-cobra",e);bt&&bt.addEventListener("click",function(){bt.disabled=!0;sube(ctx).then(function(){return rpc(ctx,"meta_reclamar")}).then(function(d){aplica(ctx,d);d.mp>0?av("personas","¡Meta de la comunidad!","+"+q(d.mp)+" MP"):0;M.torneo()}).catch(function(er){bt.disabled=!1;se(err(er),!0)})});
      /* premios de semanas pasadas: se cobran solos */
      sube(ctx).then(function(){return rpc(ctx,"torneo_reclamar")}).then(function(d){if(d&&d.mp>0){aplica(ctx,d);d.premios.forEach(function(x2){av("trofeo","Torneo de "+x2.tierra,"Lugar "+x2.lugar+" · +"+q(x2.premio)+" MP")})}}).catch(function(){});
    }).catch(function(er){MITOPIA_ESTADO.fallo(e,er,{alReintentar:M.torneo})})})};
/* ---------- Trueques y retos ---------- */
var eligeCosas=function(cls,ids,max){var op='<option value="">— nada —</option>'+ids.map(function(k){return'<option value="'+b(k)+'">'+b(nomCom(k))+(max?" (tienes "+max[k]+")":"")+"</option>"}).join("");
  return[0,1,2].map(function(i){return'<div class="cosa239"><select class="'+cls+'" aria-label="Objeto '+(i+1)+'">'+op+'</select><input type="number" min="1" max="5" value="1" aria-label="Cantidad" class="'+cls+'-n"></div>'}).join("")};
var leeCosas=function(f,cls){var s=O("."+cls,f),n=O("."+cls+"-n",f),r=[],v={};s.forEach(function(x2,i){if(x2.value&&!v[x2.value]){v[x2.value]=1;r.push({o:x2.value,n:de(parseInt(n[i].value,10)||1,1,5)})}});return r};
var buscaNick=function(ctx,nick){return ctx.cl.from("perfiles").select("id,nick").ilike("nick",nick.trim()).maybeSingle().then(function(r){if(r.error||!r.data)throw new Error("No encontramos a nadie llamado «"+nick.trim()+"».");if(r.data.id===ctx.yo.id)throw new Error("Ese eres tú.");return r.data})};
M.trueques=function(){var e=p("#trueques-dyn");if(!e)return;MITOPIA_ESTADO.pon(e,"espera",{alReintentar:M.trueques});
  nube().then(function(ctx){if(!ctx){MITOPIA_ESTADO.sinMundo(e,{para:"intercambiar con otras personas",alReintentar:M.trueques});return}
    /* primero se recibe lo que haya llegado: trueques cerrados y retos terminados */
    sube(ctx).then(function(){return Promise.all([rpc(ctx,"trueque_cobrar"),rpc(ctx,"retos_cobrar")])}).then(function(r){var a=r[0],g=r[1];
      if(a&&a.lista&&a.lista.length){aplica(ctx,a);a.lista.forEach(function(t){av("regalo",t.estado==="aceptado"?"¡Trueque aceptado!":"Te regresamos tu oferta",cosasTxt(t.cosas))})}
      if(g&&g.mp>0){aplica(ctx,g);av("trofeo","Retos","+"+q(g.mp)+" MP"+(g.ganados?" · superaste "+g.ganados:"")+(g.resistieron?" · tu marca resistió "+g.resistieron:""))}
    }).catch(function(er){se(err(er),!0)}).then(function(){return Promise.all([rpc(ctx,"mis_trueques"),rpc(ctx,"mis_retos"),famRefresca(ctx,!0)])}).then(function(r){var TQ=r[0]||[],RT=r[1]||[],F=r[2]||{};
      var con=R.get("nick")||"",inv=c.inv||{},mias=Object.keys(inv).filter(function(k){return(inv[k]|0)>0&&h.com[k]}).sort(function(a2,b2){return nomCom(a2).localeCompare(nomCom(b2))}),
          todas=Object.keys(h.com).filter(function(k){return!/^plato/.test(k)}).sort(function(a2,b2){return nomCom(a2).localeCompare(nomCom(b2))});
      var rec=TQ.filter(function(t){return!t.yo_propuse&&t.estado==="abierto"}),env=TQ.filter(function(t){return t.yo_propuse&&t.estado==="abierto"}),hist=TQ.filter(function(t){return t.estado!=="abierto"}).slice(0,10);
      var est={aceptado:"aceptado ✔",rechazado:"rechazado",cancelado:"cancelado",vencido:"venció"};
      var H=caja("Cómo funciona","ayuda","tq-ayuda")+"<p>Un <b>trueque</b> es cambiar comida o pedazos con otro jugador: lo que ofreces se guarda en el servidor hasta que la otra persona acepta o pasa el tiempo (48 h). Si no acepta, te lo regresamos. Un <b>reto</b> es invitar a alguien a superar tu marca sin talento en un juego: si lo logra gana 5,000 MP y, si nadie lo supera en 48 h, tú ganas 2,000 MP.</p></div></div>";
      H+=caja("Trueques para ti"+(rec.length?" ("+rec.length+")":""),"regalo")+(rec.length?'<ul class="lista239">'+rec.map(function(t){return'<li data-id="'+t.id+'"><p><b>'+b(t.otro)+"</b> te ofrece <b>"+b(cosasTxt(t.da))+"</b> a cambio de <b>"+b(cosasTxt(t.pide))+"</b>"+(t.nota?" · «"+b(t.nota)+"»":"")+' <small>('+horas(t.vence)+')</small></p><p><button type="button" class="btn chico verde-b tq-si">Aceptar</button> <button type="button" class="btn chico gris tq-no">No, gracias</button></p></li>'}).join("")+"</ul>":'<p class="vacio">No tienes trueques esperando respuesta.</p>')+"</div></div>";
      if(F.activo&&F.sin_trueques)H+=caja("Proponer un trueque","regalo")+'<p class="aviso-fam">Los trueques están apagados por la cuenta familiar.</p></div></div>';
      else H+=caja("Proponer un trueque","regalo")+(mias.length?'<form class="tq-form"><p><label>¿Con quién? <input class="tq-nick" maxlength="20" required placeholder="Nombre de jugador" value="'+b(con)+'"></label></p><div class="tq-lados"><fieldset><legend>Tú das</legend>'+eligeCosas("tq-da",mias,inv)+'</fieldset><fieldset><legend>Tú pides</legend>'+eligeCosas("tq-pide",todas)+'</fieldset></div><p><label>Nota (opcional): <input class="tq-nota" maxlength="80" placeholder="¡Hola! ¿Cambiamos?"></label></p><p><button class="btn verde-b" type="submit">Proponer trueque</button></p><p class="mini">Puedes tener hasta 5 trueques esperando y proponer 10 al día.</p></form>':'<p class="vacio">No tienes comida en tu mochila para ofrecer. Consigue algo en el <a href="mercado.html">Mercado</a>.</p>')+"</div></div>";
      H+=caja("Tus trueques enviados","flecha")+(env.length?'<ul class="lista239">'+env.map(function(t){return'<li data-id="'+t.id+'"><p>A <b>'+b(t.otro)+"</b>: das <b>"+b(cosasTxt(t.da))+"</b>, pides <b>"+b(cosasTxt(t.pide))+'</b> <small>('+horas(t.vence)+')</small></p><p><button type="button" class="btn chico gris tq-cancela">Cancelar y recuperar</button></p></li>'}).join("")+"</ul>":'<p class="vacio">No tienes trueques esperando.</p>')
        +(hist.length?'<details><summary>Últimos trueques</summary><ul class="lista239 hist">'+hist.map(function(t){return"<li>"+(t.yo_propuse?"A ":"De ")+"<b>"+b(t.otro)+"</b>: "+b(cosasTxt(t.da))+" ⇄ "+b(cosasTxt(t.pide))+" · "+(est[t.estado]||t.estado)+"</li>"}).join("")+"</ul></details>":"")+"</div></div>";
      var rr=RT.filter(function(t){return!t.yo_rete&&t.estado==="abierto"}),re=RT.filter(function(t){return t.yo_rete&&t.estado==="abierto"}),rh=RT.filter(function(t){return t.estado!=="abierto"}).slice(0,10);
      H+=caja("Retos","trofeo")+(rr.length?'<ul class="lista239">'+rr.map(function(t){return"<li><p><b>"+b(t.otro)+"</b> te reta a superar <b>"+q(t.meta)+"</b> puntos en <b>"+b(NOMJ[t.juego]||t.juego)+'</b> <small>('+horas(t.vence)+')</small></p><p><a class="btn chico verde-b" href="juego-'+b(t.juego)+'.html">Jugar</a></p></li>'}).join("")+"</ul>":'<p class="vacio">Nadie te ha retado. ¡Reta tú a alguien!</p>')
        +(F.activo&&F.sin_retos?'<p class="aviso-fam">Los retos están apagados por la cuenta familiar.</p>':'<form class="rt-form"><p><label>Retar a <input class="rt-nick" maxlength="20" required placeholder="Nombre de jugador" value="'+b(con)+'"></label> <label>en <select class="rt-juego">'+Object.keys(NOMJ).sort(function(a2,b2){return NOMJ[a2].localeCompare(NOMJ[b2])}).map(function(j){return'<option value="'+j+'">'+b(NOMJ[j])+"</option>"}).join("")+'</select></label> <button class="btn verde-b" type="submit">Retar</button></p><p class="mini">La meta es tu mejor marca sin talento (de la semana o de siempre) y se supera jugando sin talento. Hasta 5 retos al día.</p></form>')
        +(re.length?"<p><b>Tus retos esperando:</b></p><ul class=\"lista239\">"+re.map(function(t){return"<li><b>"+b(t.otro)+"</b> · "+b(NOMJ[t.juego]||t.juego)+" · meta "+q(t.meta)+" <small>("+horas(t.vence)+")</small></li>"}).join("")+"</ul>":"")
        +(rh.length?'<details><summary>Resultados</summary><ul class="lista239 hist">'+rh.map(function(t){return"<li>"+(t.yo_rete?"Retaste a ":"Te retó ")+"<b>"+b(t.otro)+"</b> en "+b(NOMJ[t.juego]||t.juego)+": "+(t.estado==="ganado"?"lo superó con "+q(t.logrado):"la marca de "+q(t.meta)+" resistió")+"</li>"}).join("")+"</ul></details>":"")+"</div></div>";
      e.innerHTML=H;
      var ocupa=function(bt,f){bt.disabled=!0;return f().then(function(){M.trueques()},function(er){bt.disabled=!1;se(err(er),!0)})};
      O(".tq-si,.tq-no",e).forEach(function(bt){bt.addEventListener("click",function(){var id=+bt.closest("li").dataset.id,si=bt.classList.contains("tq-si");ocupa(bt,function(){return(si?sube(ctx):Promise.resolve()).then(function(){return rpc(ctx,"trueque_responder",{p_id:id,p_acepta:si})}).then(function(d){if(si){aplica(ctx,d);av("regalo","¡Trueque hecho!","Ya está en tu mochila")}})})})});
      O(".tq-cancela",e).forEach(function(bt){bt.addEventListener("click",function(){var id=+bt.closest("li").dataset.id;ocupa(bt,function(){return sube(ctx).then(function(){return rpc(ctx,"trueque_cancelar",{p_id:id})}).then(function(d){aplica(ctx,d)})})})});
      var tf=p(".tq-form",e),tn=tf&&p(".tq-nota",tf).closest("p");
      if(tf){ctx.n.respeta("silencio",tn,[tn],"Los trueques sí se pueden proponer, sin nota.");ctx.n.respeta("trueques",tf,[tf],"Los que ya están esperando no se pierden.");ctx.n.respeta("congelado",tf,[tf],"")}
      tf&&tf.addEventListener("submit",function(ev){ev.preventDefault();var da=leeCosas(tf,"tq-da"),pi=leeCosas(tf,"tq-pide"),bt=p("button[type=submit]",tf);
        if(!da.length||!pi.length){se("Elige al menos una cosa que das y una que pides.",!0);return}
        for(var i=0;i<da.length;i++)if((inv[da[i].o]|0)<da[i].n){se("No tienes "+da[i].n+" × "+nomCom(da[i].o)+".",!0);return}
        ocupa(bt,function(){return buscaNick(ctx,p(".tq-nick",tf).value).then(function(o){return sube(ctx).then(function(){return rpc(ctx,"trueque_proponer",{p_para:o.id,p_da:da,p_pide:pi,p_nota:ctx.n.amable(p(".tq-nota",tf).value,80)})}).then(function(d){aplica(ctx,d);av("regalo","Trueque enviado a "+o.nick,"Tu oferta queda guardada hasta que responda")})})})});
      var rf=p(".rt-form",e);rf&&rf.addEventListener("submit",function(ev){ev.preventDefault();var bt=p("button",rf);ocupa(bt,function(){return buscaNick(ctx,p(".rt-nick",rf).value).then(function(o){return rpc(ctx,"reto_lanzar",{p_para:o.id,p_juego:p(".rt-juego",rf).value}).then(function(d){av("trofeo","Reto enviado a "+o.nick,"Tiene 48 h para superar "+q(d.meta)+" puntos")})})})});
    }).catch(function(er){MITOPIA_ESTADO.fallo(e,er,{alReintentar:M.trueques})})})};
/* ---------- Cuenta familiar ---------- */
M.familia=function(){var e=p("#familia-dyn");if(!e)return;MITOPIA_ESTADO.pon(e,"espera",{alReintentar:M.familia});
  nube().then(function(ctx){if(!ctx){MITOPIA_ESTADO.sinMundo(e,{para:"ver tu cuenta familiar",alReintentar:M.familia});return}rpc(ctx,"familiar_estado").then(function(F){F.t=Date.now();famPon(F);
    var chk=function(k,t,s){return'<label class="fam-op"><input type="checkbox" name="'+k+'"'+(F.activo?F[k]?" checked":"":s?" checked":"")+"> "+t+"</label>"};
    var mins=[0,30,45,60,90,120,180],ms='<label class="fam-op">Tiempo de juego al día: <select name="minutos">'+mins.map(function(m){return'<option value="'+m+'"'+((F.minutos|0)===m?" selected":"")+">"+(m?m+" minutos":"Sin límite")+"</option>"}).join("")+"</select></label>";
    var ops=chk("sin_trueques","Apagar los trueques (nadie le propone trueques)",!0)+chk("sin_retos","Apagar los retos entre jugadores")+chk("sin_muro","Cerrar el muro (nadie le escribe y no escribe en otros muros)")+chk("sin_plaza","Apagar la Plaza en vivo y los clubes")+chk("sin_chat","Apagar el chat de los clubes (viene apagado: un adulto decide si lo prende)",!0)+ms;
    e.innerHTML=caja("Para las familias","casa","fam239")+"<p>Mitopía no tiene anuncios ni compras. Con la cuenta familiar, un adulto pone un <b>PIN</b> y decide qué se puede hacer en línea con esta cuenta. Las reglas las cuida el servidor, así que valen en cualquier dispositivo. Los regalos siempre se pueden recibir.</p>"
      +(F.activo?'<p class="verde">La cuenta familiar está <b>activa</b>.</p>':"")+'<form class="fam-form">'+ops
      +(F.activo?'<p><label>PIN actual: <input name="pin" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label></p><p><label>PIN nuevo (opcional): <input name="nuevo" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label></p><p><button class="btn verde-b" type="submit">Guardar cambios</button> <button class="btn gris fam-quita" type="button">Quitar la cuenta familiar</button></p>'
        :'<p><label>PIN (4 a 6 números): <input name="pin" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label> <label>Repítelo: <input name="pin2" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label></p><p><button class="btn verde-b" type="submit">Activar la cuenta familiar</button></p>')
      +'<p class="fam-msg" role="status"></p></form><p class="mini">Si se olvida el PIN, escríbenos desde Ayuda: lo restablece la administración.</p></div></div>';
    var f=p(".fam-form",e),msg=p(".fam-msg",e),aj=function(){var o={};["sin_trueques","sin_retos","sin_muro","sin_plaza","sin_chat"].forEach(function(k){o[k]=f[k].checked});o.minutos=+f.minutos.value;return o};
    f.addEventListener("submit",function(ev){ev.preventDefault();var pin=f.pin.value;if(!/^[0-9]{4,6}$/.test(pin)){msg.textContent="El PIN debe tener de 4 a 6 números.";return}
      if(!F.activo&&pin!==f.pin2.value){msg.textContent="Los dos PIN no coinciden.";return}
      var nv=F.activo&&f.nuevo.value?f.nuevo.value:null;if(nv&&!/^[0-9]{4,6}$/.test(nv)){msg.textContent="El PIN nuevo debe tener de 4 a 6 números.";return}
      msg.textContent="Guardando…";rpc(ctx,"familiar_guardar",{p_pin:pin,p_ajustes:aj(),p_nuevo_pin:nv}).then(function(d){if(!d.ok){msg.textContent="Ese PIN no es.";f.pin.value="";return}var s=d.estado;s.t=Date.now();famPon(s);M.familia();av("casa","Cuenta familiar guardada","")}).catch(function(er){msg.textContent=err(er)})});
    var qb=p(".fam-quita",e);qb&&qb.addEventListener("click",function(){var pin=f.pin.value;if(!pin){msg.textContent="Escribe el PIN actual para quitarla.";f.pin.focus();return}msg.textContent="Quitando…";rpc(ctx,"familiar_quitar",{p_pin:pin}).then(function(d){if(!d.ok){msg.textContent="Ese PIN no es.";return}famPon({activo:!1,t:Date.now()});M.familia()}).catch(function(er){msg.textContent=err(er)})});
  }).catch(function(er){MITOPIA_ESTADO.fallo(e,er,{alReintentar:M.familia})})})};
/* ---------- arranque ---------- */
var ee0=ee;ee=function(){ee0();if(!x)return;
  if(_==="rueda"){R.get("girar")&&!R.get("aviso")?giraNube():conSesion()&&alineaRuedas()}
  if(_==="plaza"){var f=famLee();if(f&&f.activo&&f.sin_plaza){var m=p("main .titulo-pag");m&&m.insertAdjacentHTML("afterend",'<p class="aviso-fam caja">La Plaza en vivo está apagada por la cuenta familiar.</p>')}}
  if(conSesion())nube(12000).then(function(ctx){if(ctx)famRefresca(ctx).then(function(){vigilaReloj()})});
  vigilaReloj()};
window.MITOPIA_V239={nomj:NOMJ,reloj:reloj,famLee:famLee};
})();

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
var entra=function(el,t){MITOPIA_ESTADO.faltaCuenta(el,"ver "+t)};
var pagina=function(){return location.pathname.split("/").pop()||"index.html"};
var TIE=function(){return Object.keys($tt)};
var nomCom=function(k){return(h.com[k]||[k])[0]};
var comidas=function(){return Object.keys(h.com).filter(function(t){return!(h.platoDe&&h.platoDe[t])&&!/^pz_/.test(t)&&t!=="ambrosia"&&t!=="nectar"})};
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
  if(nv>(m.famaN[k]|0)){m.famaN[k]=nv;$regala(FPR[nv]);var t="¡Ya eres "+FN[nv][1].toLowerCase()+" en "+$tt[k]+"!";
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
  if($ti&&enHora($ti)&&m.propD[$ti]!==hoy){m.propD[$ti]=hoy;$regala(2e3);cambio=!0;AVS(ico("sol"),"Hora dorada en "+$tt[$ti],"Es la mejor hora del día aquí: tu fama vale el doble y te dieron una propina.",MP(2e3))}
  if(_==="juego"&&JT[A]&&m.jueD[A]!==hoy){m.jueD[A]=hoy;sumaFama(JT[A],6);cambio=!0}
  if(cambio){Le();MUESTRA()}
}

/* ---------- visitantes: cada día pasan 3 viajeros por los mapas ---------- */
var VIS=[["kipo","Kipo","el cartógrafo","Estoy dibujando el mapa de todas las tierras. ¡Gracias por enseñarme este rincón!"],
  ["burbu","Burbu","el cartero de burbujas","Traigo cartas de muy lejos… y esta trae un regalo para ti."],
  ["nebulo","Nébulo","el astrónomo","Esta noche las estrellas tienen algo que contar. Mira el cielo un rato."],
  ["pompon","Pompón","el repostero ambulante","Horneé de más, como siempre. ¿Me ayudas a probar?"],
  ["zumbis","Zumbis","la jardinera viajera","Planto flores por donde paso. Esta vez te traje algo rico."],
  ["mono","Mono","el inventor de caminos","¡Mi máquina de regalos funcionó! Bueno… casi siempre funciona."],
  ["ruko","Ruko","el músico de los caminos","Toco una canción distinta en cada tierra. Esta es la de aquí."],
  ["brotin","Brotín","el cuentacuentos","¿Sabías que el Gran Árbol guarda una promesa? Don Sabio sabe más."]];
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
  var m=m240();if(_!=="isla")return["La semilla se planta junto al Gran Árbol, en el Centro de Mitopía.",1];
  if(m.mis.fin)return["La semilla ya está plantada. ¡El Gran Árbol florece gracias a ti!",1];
  if(capsResueltos()<4)return["Primero resuelve los cuatro capítulos del misterio.",1];
  m.mis.fin=D();c.coins+=5e4;var am=comidaO("ambrosia");je(c,"com:"+am);fe(10,e);
  AVS(ico("arbol"),"¡El Gran Árbol florece!","Plantaste la semilla dorada. Ganaste el título «Guardián del Gran Árbol».",MP(5e4));
  return["Plantaste la semilla dorada junto a las raíces. El Gran Árbol se llena de flores doradas y las nueve tierras lo ven brillar desde lejos. Ganaste 50,000 MP, 3 × "+nomCom(am)+" y el título «Guardián del Gran Árbol»."]
};
/*v254*/var VIN254={"cap-1":[600,526],"cap-2":[596,600],"cap-3":[592,600],"cap-4":[600,498],"final":[600,597],"flores":[308,360]};var vin254=function(k,cl,alt){var d=VIN254[k];return'<img class="vin254'+(cl?" "+cl:"")+'" src="img/misterio/mis-'+k+'.webp" width="'+d[0]+'" height="'+d[1]+'" '+(alt?'alt="'+b(alt)+'"':'alt="" aria-hidden="true"')+' decoding="async">'};
M.misterio=function(){
  var el=p("#misterio-dyn");if(!el)return;if(!x)return entra(el,"el misterio del Gran Árbol");var m=m240(),H=hz(),n=capsResueltos();
  var req=function(k){var lg=k.split("-")[0];return H[k]?'<li class="ok">✦ '+b(HZN[k])+"</li>":'<li class="no">??? <small class="nota">(un secreto escondido en el mapa de <a href="'+lugarPag(lg)+'">'+b(lugarNom(lg))+"</a>)</small></li>"};
  var l=CAP.map(function(ca,i){
    var hecho=m.mis[i],abierto=i===0||m.mis[i-1],listo=capListo(i),cab='<h2><span class="num240">'+(i+1)+"</span> "+(abierto&&listo||hecho?b(ca[0]):"Capítulo cerrado")+(hecho?' <small class="ok240">Resuelto</small>':"")+"</h2>";
    if(hecho)return'<div class="caja cap240 hecho">'+cab+'<div class="in">'+vin254("cap-"+(i+1),"","Ilustración del capítulo: "+ca[0])+'<p>'+b(ca[2])+"</p></div></div>";
    if(!abierto)return'<div class="caja cap240 cerrado">'+cab+'<div class="in">'+vin254("cap-"+(i+1),"velo")+'<p class="nota">Resuelve el capítulo anterior para abrir este.</p></div></div>';
    if(!listo)return'<div class="caja cap240 cerrado">'+cab+'<div class="in">'+vin254("cap-"+(i+1),"velo")+'<p>Para abrir este capítulo necesitas estas pistas del <a href="hallazgos.html">libro de hallazgos</a>:</p><ul class="req240">'+ca[1].map(req).join("")+(i===3?'<li class="'+(todasVisitadas()?"ok":"no")+'">'+(todasVisitadas()?"✦ ":"")+"Visitar las nueve tierras"+(todasVisitadas()?"":' <small class="nota">(te faltan: '+TIE().filter(function(k){return!((c.clasico.visTie||{})[k]|0)}).map(function(k){return'<a href="'+$tp(k)+'">'+b($tt[k])+"</a>"}).join(", ")+")</small>")+"</li>":"")+"</ul></div></div>";
    return'<div class="caja cap240 abierto">'+cab+'<div class="in">'+vin254("cap-"+(i+1),"","Ilustración del capítulo: "+ca[0])+'<p>'+b(ca[2])+'</p><p class="preg240"><b>'+b(ca[3])+'</b></p><div class="ops240">'+ca[4].map(function(o,j){return'<a class="btn" href="misterio.html?accion=misterio240&cap='+i+"&r="+j+'">'+b(o)+"</a>"}).join("")+"</div></div></div>"
  }).join("");
  var fin=m.mis.fin?caja("El Gran Árbol florece","arbol","cap240 final")+vin254("final","","El Gran Árbol florece con flores doradas")+"<p>Plantaste la semilla dorada el "+b(fechaLarga(m.mis.fin))+". Desde entonces, las nueve tierras vuelven a visitarse y el Gran Árbol tiene flores doradas todo el año. Gracias, <b>Guardián del Gran Árbol</b>.</p></div></div>"
    :n>=4?caja("El regreso de la semilla","arbol","cap240 final abierto")+vin254("final","","La semilla dorada vuelve al Gran Árbol")+'<p>Ya sabes toda la historia. Lleva la semilla dorada al Centro de Mitopía y plántala junto a las raíces del Gran Árbol.</p><p class="centro"><a class="btn verde-b" href="isla.html?accion=plantar240">Ir a plantar la semilla</a></p></div></div>'
    :caja("Capítulo final","arbol","cap240 cerrado")+vin254("final","velo")+'<p class="nota">Resuelve los cuatro capítulos para saber qué hacer con la semilla.</p></div></div>';
  el.innerHTML='<p class="centro">Hace mucho, algo le pasó a la semilla del Gran Árbol. Junta las pistas escondidas en los mapas y resuelve el misterio con Don Sabio. Llevas <b>'+n+"</b> de 4 capítulos.</p>"+barra(n,4)+'<div class="caps240">'+l+fin+"</div>"
};
function islaFlorece(){
  if(_!=="isla"||!x)return;var m=m240(),t=p("main .titulo-pag");if(!t)return;
  if(m.mis.fin){var mp=p(".mapa");mp&&mp.classList.add("florece240");t.insertAdjacentHTML("afterend",'<p class="caja florece240-txt">'+vin254("flores","flor")+" El Gran Árbol florece con flores doradas gracias a ti, Guardián del Gran Árbol.</p>")}
  else if(capsResueltos()>=4)t.insertAdjacentHTML("afterend",'<p class="caja florece240-txt">'+ico("arbol")+' Traes la semilla dorada. <a class="btn verde-b" href="isla.html?accion=plantar240">Plantarla junto al Gran Árbol</a></p>')
}

/* ---------- Gran Colección ---------- */
function coleccion(){
  var m237=c.clasico.m237||{},sab=(c.clasico.m236||{}).sab||{},cs=comidas(),pins=Object.keys(h.pin||{}),acc=h.acc?Object.keys(h.acc):null,esp=Object.keys(h.esp||{});
  var sp={};(c.pets||[]).forEach(function(t){t&&t.species&&(sp[t.species]=1)});var m=m240();
  var famaPts=TIE().reduce(function(s,k){return s+(m.famaN[k]|0)},0);
  return[["Libro de sabores","comida",cs.filter(function(k){return sab[k]>0}).length,cs.length,"sabores.html"],
    ["Pinceles","pincel",pins.filter(function(k){return(c.brushes||{})[k]>0}).length,pins.length,"pinceles.html"],
    ["Accesorios","percha",acc?(c.owned||[]).filter(function(k){return h.acc[k]}).length:null,acc?acc.length:0,"mochila.html"],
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
  m.mis.fin&&L.push("Guardián del Gran Árbol");L=L.concat($titulosDeSecretos());CT.forEach(function(t,i){m.col[i]&&L.push("Coleccionista de "+t[1])});return L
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
    +TIE().map(function(k){var v=m.fama[k]|0,nv=nivelF(v),sig=FN[nv+1],hd=horaDorada(k),ya=enHora(k);return'<tr><td><a href="'+$tp(k)+'">'+$escudo(k,28)+b($tt[k])+"</a></td><td"+(ya?' class="dorada240"':"")+">"+pad(hd)+":00 a "+pad(hd+1)+":00"+(ya?" · <b>¡ahora!</b>":"")+"</td><td><b>"+FN[nv][1]+"</b> "+(sig?barra(v-FN[nv][0],sig[0]-FN[nv][0])+'<small class="nota">'+v+" de "+sig[0]+"</small>":'<small class="ok240">Máximo</small>')+"</td></tr>"}).join("")+"</tbody></table></div></div>";
  var md=mdHoy(),cal=caja("Calendario de fiestas","calendario")+'<ul class="cal240">'+FI.map(function(o){var ahora=dentro(md,o);return'<li class="'+(ahora?"ahora":"")+'"><b>'+b(o[1])+"</b> · "+b(fechaTxt(o[2]))+(o[2]===o[3]?"":" al "+b(fechaTxt(o[3])))+(ahora?' <span class="ok240">¡Hoy!</span>':"")+'<br><small class="nota">'+b(o[6])+" Regalo: 2 × "+b(nomCom(comidaO(o[4])))+" y 5,000 MP.</small></li>"}).join("")+"</ul></div></div>";
  var ti=caja("Tus títulos","trofeo")+(tit.length?'<p>Tu título se muestra en tu estatua de la Plaza.</p><div class="tit240">'+tit.map(function(t){return'<a class="btn'+(m.tit===t?" verde-b":"")+'" href="mundo.html?accion=titulo240&t='+encodeURIComponent(t)+'">'+b(t)+"</a>"}).join("")+(m.tit?'<a class="btn" href="mundo.html?accion=titulo240&t=">Sin título</a>':"")+"</div>":'<p class="nota">Gana títulos siendo «Leyenda» en una tierra, resolviendo el misterio del Gran Árbol, completando la historia de una tierra en el Álbum de secretos o completando niveles de la Gran Colección.</p>')+"</div></div>";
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
  var hh='<div class="caja tierra240"><div class="in"><p>'+$escudo(k,28)+"<b>Tu fama en "+b($tt[k])+": "+FN[nv][1]+"</b> "+(sig?barra(v-FN[nv][0],sig[0]-FN[nv][0])+' <small class="nota">'+v+" de "+sig[0]+"</small>":'<small class="ok240">¡Eres leyenda aquí!</small>')+"</p>"
    +"<p>"+ico("sol")+" Hora dorada de hoy: <b>"+pad(hd)+":00 a "+pad(hd+1)+":00</b>"+(ya?" · <b>¡es ahora!</b>":"")+(f&&f[5]===k?" · "+ico("regalo")+" <b>"+b(f[1])+"</b>: tu fama vale el doble":"")+"</p>"
    +(o&&m.vis[k]!==D()?"<p>"+ico("personas")+" <b>"+b(o.v[1])+"</b>, "+b(o.v[2])+", anda por el mapa. ¡Búscalo y salúdalo!</p>":"")+'<p class="mini"><a href="mundo.html">Ver el mundo vivo</a></p></div></div>';
  mp.insertAdjacentHTML("afterend",hh)
}

/* ---------- clubes del barrio (en línea) ---------- */
var NB=function(){return window.MitopiaNube};
var espera=function(ms){return new Promise(function(r){var t0=Date.now(),mira=function(){var n=NB();if(n||Date.now()-t0>ms||!window.MITOPIA_SOCIAL&&Date.now()-t0>1500)return r(n||null);setTimeout(mira,100)};mira()})};
var nube=function(ms){ms=ms||9000;var t0=Date.now();return espera(ms).then(function(n){if(!n||!n.activo||!n.listo)return null;var t=new Promise(function(r){setTimeout(function(){r(null)},Math.max(500,ms-(Date.now()-t0)))});
  return Promise.race([n.listo().then(function(){var y=n.yo&&n.yo(),cl=n.cliente&&n.cliente();return y&&cl?{n:n,cl:cl,yo:y}:null},function(){return null}),t])})};
var rpc=function(ctx,nom,args){return ctx.cl.rpc(nom,args||{}).then(function(r){if(r.error)throw new Error(r.error.message||"No se pudo conectar.");return r.data})};
var sube=function(ctx){return ctx.n.sincronizaAhora().then(function(ok){if(!ok)throw new Error("No se pudo poner al día tu partida con la nube. Intenta otra vez en un momento.");return ctx})};
var aplica=function(ctx,d){if(!d)return;if(typeof d.coins==="number")c.coins=d.coins;if(d.inv&&typeof d.inv==="object")c.inv=d.inv;if(d.brushes&&typeof d.brushes==="object")c.brushes=d.brushes;Le();typeof d.version==="number"&&ctx.n.anotaVersion(d.version)};
var err=function(e){return MITOPIA_ESTADO.dicho(e)};
var hace=function(s){if(!s)return"";var mi=(Date.now()-new Date(s))/6e4;return mi<10?"en línea":mi<60?"hace "+Math.round(mi)+" min":mi<1440?"hace "+Math.round(mi/60)+" h":"hace "+Math.round(mi/1440)+" días"};
var PAL=null;
function insignia(w,cl,grande){return'<span class="ins240'+(grande?" g":"")+'" style="--club:'+b(w.colores[cl.color-1]||"#7b5cd6")+'">'+ico(w.insignias[cl.insignia-1]||"estrella")+"</span>"}
M.clubes=function(){
  var el=p("#clubes-dyn");if(!el)return;if(!x)return entra(el,"los clubes");MITOPIA_ESTADO.pon(el,"espera",{alReintentar:M.clubes});
  var msg=function(t,mal){var s=p(".club-msg",el);s&&(s.textContent=t,s.className="club-msg "+(mal?"mal":"bien"))};
  nube().then(function(ctx){
    if(!ctx){MITOPIA_ESTADO.sinMundo(el,{para:"entrar a los clubes, que se juegan con otras personas",alReintentar:M.clubes});return}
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
    }).catch(function(e){MITOPIA_ESTADO.fallo(el,e,{alReintentar:M.clubes})})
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
  el.insertAdjacentHTML("afterend",'<details class="caja premios240"><summary>'+ico("rueda")+" Premios de la "+b(NRU[rk])+'</summary><div class="in"><ul>'+t.map(function(l,i){return"<li><b>"+b($listaDeLaRueda()[i])+"</b> <span>"+l[1]+" %</span></li>"}).join("")+'</ul><p class="mini nota">'+(rk==="dulce"?"La Torre Dona da comida más seguido.":rk==="aurora"?"El Carrito da pinceles más seguido.":"La rueda clásica: más Mitopuntos.")+" Cada rueda se gira 3 veces al día.</p></div></details>")
}
/* ---------- enganches ---------- */
var hz0=S.hallazgo;if(hz0)S.hallazgo=function(a,e){var i=hz0(a,e);try{if(!i[1]){var kk=String(a.get("k")||"");V241()?V241().hallazgo(kk):sumaFama(kk.split("-")[0],15,e)}}catch(x2){}return i};
var ee0=ee;ee=function(){ee0();try{if(x&&c){famaDeHoy();premiosRueda();pintaVisitante();pintaEstrella();cajaTierra();islaFlorece();plazaEstatua();portada()}}catch(e){console.error(e)}};
window.MITOPIA_V240={m:m240,fnv:fnv,VIS:VIS,CAP:CAP,CT:CT,FN:FN,FPR:FPR,FI:FI,JT:JT,DESEOS:DESEOS,enHora:enHora,lugarNom:lugarNom,nomCom:nomCom,comidaO:comidaO,fiestaHoy:fiestaHoy,claveFi:claveFi,coleccionL:coleccion,pcCol:pcCol,ico:ico,caja:caja,MP:MP,AVS:AVS,
  repinta:function(){O(".vis240,.estrella240,.tierra240,.hoy240-p,.florece240-txt,.plaza240").forEach(function(n){n.remove()});var mp=p(".mapa");mp&&mp.classList.remove("florece240");pintaVisitante();pintaEstrella();cajaTierra();islaFlorece();plazaEstatua();portada();var dp=U.dataset.pagina;dp&&({mundo:1,misterio:1,coleccion:1}[dp])&&M[dp]&&M[dp]()},visitantes:visitantesHoy,noche:nocheDe,fiesta:fiestaHoy,horaDorada:horaDorada,coleccion:function(){return pcCol(coleccion())},titulos:titulos,nivelF:nivelF,tabla:function(rk){return tablaDe(rk)}};
})();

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
var sube=function(ctx){return ctx.n.sincronizaAhora().then(function(ok){if(!ok)throw new Error("No se pudo poner al día tu partida con la nube. Intenta otra vez en un momento.");return ctx})};
var aplica=function(ctx,d){if(!d)return;if(typeof d.coins==="number")c.coins=d.coins;if(d.inv&&typeof d.inv==="object")c.inv=d.inv;if(d.brushes&&typeof d.brushes==="object")c.brushes=d.brushes;Le();typeof d.version==="number"&&ctx.n.anotaVersion(d.version)};
var err=function(e){return MITOPIA_ESTADO.dicho(e)};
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
  if(k==="plantar240"&&_!=="isla")return["La semilla se planta junto al Gran Árbol, en el Centro de Mitopía.",1];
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
  var pet=s.criatura||{},sp=/^[a-z0-9_-]{1,40}$/.test(pet.species||"")?vivo250(pet.species):"pelusi",nom=NB()?NB().texto(pet.name,16):String(pet.name||"").slice(0,16),ni=Math.max(0,Math.min(3,s.nivel_col|0));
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
  box.innerHTML='<h3>'+V.ico("nube")+' Chat del club</h3><div class="chat-reglas"><b>Antes de escribir:</b> sé amable. No compartas tu nombre completo, teléfono, dirección, escuela, redes ni contraseñas, y no quedes de verte en persona. Si algo te incomoda, repórtalo y cuéntale a un adulto. <a href="reglamento.html">Leer el Reglamento</a></div><ol class="chat-lista" aria-live="polite" aria-label="Mensajes del club"><li class="chat-vacio">Cargando mensajes…</li></ol><form class="chat-form"><label class="vh" for="chat241-t">Tu mensaje</label><input id="chat241-t" name="t" maxlength="200" autocomplete="off" placeholder="Escribe algo amable…"><span class="chat-cuenta" aria-hidden="true">0/200</span><button class="btn verde-b">Enviar</button></form><p class="chat-msg" role="status"></p>';
  var L=p(".chat-lista",box),F=p(".chat-form",box),I=F.elements.t,cu=p(".chat-cuenta",box),msg=function(s,mal){var o=p(".chat-msg",box);o.textContent=s||"";o.className="chat-msg"+(mal?" mal":"")};
  NB().respeta("silencio",F,[F],"Por ahora nadie puede escribir, pero puedes leer y seguir jugando.");
  var pinta=function(ms){
    var v=p(".chat-vacio",L);ms.forEach(function(k){if(ids[k.id])return;ids[k.id]=1;ultimo=Math.max(ultimo,k.id);v&&(v.remove(),v=null);
      var li=z.createElement("li");li.className="chat-m"+(k.mio?" mio":"")+(k.oculto?" oculto":"");li.dataset.id=k.id;
      li.innerHTML='<b>'+b(k.nick)+'</b> <time>'+b(hora(k.creado))+"</time>"+(k.oculto?' <small class="nota">(en revisión: lo reportaron y solo tú lo ves)</small>':"")+"<p>"+b(NB().amable(k.texto,200))+'</p><span class="chat-acc">'+(k.mio?'<button type="button" class="chat-borra" aria-label="Borrar mi mensaje">Borrar</button>':'<button type="button" class="chat-rep" aria-label="Reportar el mensaje de '+b(k.nick)+'">Reportar</button>')+"</span>";
      L.appendChild(li)});
    if(!p(".chat-m",L))L.innerHTML='<li class="chat-vacio">Todavía no hay mensajes. ¡Saluda a tu barrio!</li>';
    L.scrollTop=L.scrollHeight
  };
  var trae=function(){if(!vivo)return;if(!box.isConnected){vivo=!1;return}
    if(z.visibilityState==="hidden"){t=setTimeout(trae,8e3);return}
    rpc(ctx,"club_chat",{p_desde:ultimo}).then(function(d){
      if(!d.ok){vivo=!1;box.innerHTML='<h3>'+V.ico("nube")+' Chat del club</h3><p class="nota">'+(d.motivo==="familiar"?"El chat de los clubes está apagado por la cuenta familiar. Un adulto lo puede prender en <a href=\"familia.html\">Cuenta familiar</a>.":"Únete a un club para platicar con tu barrio.")+"</p>";return}
      d.pausa&&msg("Tu cuenta está en pausa hasta el "+d.pausa+": puedes leer, pero no escribir.",1);pinta(d.mensajes||[]);t=setTimeout(trae,6e3)
    }).catch(function(e){var v=p(".chat-vacio",L);v&&!ultimo&&MITOPIA_ESTADO.fallo(v,e,{chica:!0,alReintentar:function(){clearTimeout(t);trae()}});t=setTimeout(trae,15e3)})};
  I.addEventListener("input",function(){cu.textContent=I.value.length+"/200"});
  F.addEventListener("submit",function(ev){ev.preventDefault();var s=I.value.trim();if(!s){msg("Escribe algo antes de enviar.",1);return}
    var bt=p("button",F);bt.disabled=!0;msg("Enviando…");
    rpc(ctx,"club_chat_enviar",{p_texto:s}).then(function(){I.value="";cu.textContent="0/200";msg("");clearTimeout(t);trae()}).catch(function(e){msg(err(e),1)}).then(function(){bt.disabled=!1;I.focus()})});
  L.addEventListener("click",function(ev){var bo=ev.target.closest("button");if(!bo)return;var li=bo.closest("li"),id=+li.dataset.id;
    if(bo.classList.contains("chat-borra"))Te({titulo:"¿Borrar tu mensaje?",texto:"Se borra para todo el club.",botones:[{txt:"Sí, borrar",cls:"rosa",fn:function(){rpc(ctx,"club_chat_borrar",{p_id:id}).then(function(){li.remove();msg("Borraste tu mensaje.")}).catch(function(e){msg(err(e),1)})}},{txt:"No",cls:"gris"}]});
    else Te({titulo:"¿Por qué lo reportas?",texto:"El reporte llega a quien cuida Mitopía. Si dos personas reportan el mismo mensaje, se oculta solo mientras lo revisan.",botones:MOT.map(function(o){return{txt:o[1],cls:"chico",fn:function(){rpc(ctx,"club_chat_reportar",{p_id:id,p_motivo:o[0]}).then(function(d){if(d.oculto)li.remove();msg(d.repetido?"Ya habías reportado ese mensaje.":"Gracias por avisar. Lo vamos a revisar y aquí mismo te contestaremos.")}).catch(function(e){msg(err(e),1)})}}}).concat([{txt:"Cancelar",cls:"gris"}])})});
  trae()
}

/* ---------- enganches ---------- */
var ee0=ee;ee=function(){ee0();try{if(x&&c){arranca();plaza();perfil()}}catch(e){console.error(e)}};
window.MITOPIA_V241={activo:activo,famaDeHoy:function(){},hallazgo:hallazgo,chat:chat,ponEstado:ponEstado};
})();

/* v24.2 · objetos con arte de JROV: «Ver de cerca» muestra su ilustración (no el dibujo vectorial viejo) */
var N24ART={"abanico_bio":1,"abanico_cromo":1,"abanico_cuarzo":1,"abanico_glaseado":1,"abanico_glitch":1,"abanico_holo":1,"abanico_nebula":1,"abanico_origami":1,"abanico_pixel":1,"abanico_solar":1,"adv12":1,"adv18":1,"adv25":1,"aljaba":1,"angel":1,"cal016":1,"cal020":1,"cal022":1,"cal043":1,"cal049":1,"cal084":1,"cal088":1,"cal094":1,"cal106":1,"cal113":1,"cal118":1,"cal123":1,"cal142":1,"cal160":1,"cal164":1,"cal181":1,"cal183":1,"cal190":1,"cal191":1,"cal204":1,"cal269":1,"cal280":1,"cal288":1,"cal293":1,"cal296":1,"cal335":1,"cal343":1,"cal355":1,"cal357":1,"cal358":1,"cal386":1,"cal388":1,"cal390":1,"cal395":1,"cal425":1,"cal435":1,"cal460":1,"cal471":1,"cal473":1,"cal480":1,"cal504":1,"cal513":1,"cal524":1,"cal534":1,"cal549":1,"cal559":1,"cal563":1,"cal599":1,"cal600":1,"cal619":1,"cal626":1,"cal628":1,"cal640":1,"cal649":1,"cal654":1,"cal669":1,"cal679":1,"cal698":1,"cal703":1,"cal716":1,"cal736":1,"cal737":1,"cal738":1,"cal744":1,"cal752":1,"cal763":1,"cal772":1,"cal779":1,"cal786":1,"cal804":1,"cal839":1,"cal841":1,"cal845":1,"cal851":1,"cal860":1,"capa":1,"capa_estelar":1,"capa_real":1,"caparazon":1,"caracol_bio":1,"caracol_cromo":1,"caracol_cuarzo":1,"caracol_glaseado":1,"caracol_glitch":1,"caracol_holo":1,"caracol_nebula":1,"caracol_origami":1,"caracol_pixel":1,"caracol_solar":1,"e24_alitas_bioluminiscentes":1,"e24_alitas_cromadas":1,"e24_alitas_cuarzo":1,"e24_alitas_glaseada":1,"e24_alitas_glitch":1,"e24_alitas_holografica":1,"e24_alitas_nebular":1,"e24_alitas_origami":1,"e24_alitas_pixelada":1,"e24_alitas_solarpunk":1,"e24_alquimista_matraces":1,"e24_arco_carcaj":1,"e24_aventurero_clasica":1,"e24_conejito_bioluminiscente":1,"e24_conejito_cromada":1,"e24_conejito_cuarzo":1,"e24_conejito_esponjosa":1,"e24_conejito_glaseada":1,"e24_conejito_glitch":1,"e24_conejito_holografica":1,"e24_conejito_nebular":1,"e24_conejito_origami":1,"e24_conejito_pixelada":1,"e24_conejito_solarpunk":1,"e24_corazon_cielo":1,"e24_corazon_durazno":1,"e24_corazon_lavanda":1,"e24_escudo_espada_cruzados":1,"e24_estrella_cielo":1,"e24_estrella_coral":1,"e24_estrella_durazno":1,"e24_estrella_lavanda":1,"e24_estrella_limon":1,"e24_explorador_montana":1,"e24_flor_bosque":1,"e24_flor_cereza":1,"e24_flor_coral":1,"e24_flor_durazno":1,"e24_flor_rosa_chicle":1,"e24_fresa_bosque":1,"e24_fresa_cereza":1,"e24_fresa_coral":1,"e24_fresa_lavanda":1,"e24_fresa_limon":1,"e24_fresa_medianoche":1,"e24_funda_espada_aventurero":1,"e24_funda_mandoble_caballero":1,"e24_gema_chocolate":1,"e24_gema_lavanda":1,"e24_gema_menta":1,"e24_herborista_plantas":1,"e24_hoja_bosque":1,"e24_hoja_cereza":1,"e24_hoja_durazno":1,"e24_hoja_limon":1,"e24_hoja_menta":1,"e24_huellita_chocolate":1,"e24_huellita_coral":1,"e24_huellita_durazno":1,"e24_huellita_medianoche":1,"e24_huellita_menta":1,"e24_luna_bosque":1,"e24_luna_coral":1,"e24_luna_lavanda":1,"e24_luna_limon":1,"e24_luna_rosa_chicle":1,"e24_nota_musical_bosque":1,"e24_nota_musical_chocolate":1,"e24_nota_musical_cielo":1,"e24_nota_musical_coral":1,"e24_nota_musical_limon":1,"e24_nota_musical_medianoche":1,"e24_nota_musical_rosa_chicle":1,"e24_nube_bosque":1,"e24_nube_chocolate":1,"e24_nube_cobre":1,"e24_nube_coral":1,"e24_nube_coralina":1,"e24_nube_durazno":1,"e24_nube_escarcha":1,"e24_nube_farol":1,"e24_nube_gelatina":1,"e24_nube_hada":1,"e24_nube_laca":1,"e24_nube_ocaso":1,"e24_nube_orbital":1,"e24_nube_prismatica":1,"e24_peluche_ajolote":1,"e24_peluche_gatito":1,"e24_peluche_oso":1,"e24_peluche_panda":1,"e24_peluche_pinguino":1,"e24_peluche_ranita":1,"e24_porta-pergaminos":1,"e24_rayo_bosque":1,"e24_rayo_chocolate":1,"e24_rayo_cielo":1,"e24_rayo_durazno":1,"e24_rayo_limon":1,"e24_saco_tela_rustica":1,"e24_tesoros_mapas":1,"e24_trebol_cereza":1,"e24_trebol_chocolate":1,"e24_trebol_cielo":1,"e24_trebol_lavanda":1,"escudo":1,"facetadas_bio":1,"facetadas_cromo":1,"facetadas_cuarzo":1,"facetadas_glaseado":1,"facetadas_glitch":1,"facetadas_holo":1,"facetadas_nebula":1,"facetadas_origami":1,"facetadas_pixel":1,"facetadas_solar":1,"hada":1,"hw_alas_murcielago":1,"hw_capa_fantasma":1,"jetpack":1,"libelula_bio":1,"libelula_cromo":1,"libelula_cuarzo":1,"libelula_glaseado":1,"libelula_glitch":1,"libelula_holo":1,"libelula_nebula":1,"libelula_origami":1,"libelula_pixel":1,"libelula_solar":1,"mecanicas":1,"monarca":1,"murcielago":1,"nv_alas_escarcha":1,"nv_capa_duende":1,"ondas_bio":1,"ondas_cromo":1,"ondas_cuarzo":1,"ondas_glaseado":1,"ondas_glitch":1,"ondas_holo":1,"ondas_nebula":1,"ondas_origami":1,"ondas_pixel":1,"ondas_solar":1,"q_jardinorb":1,"r_alascaracola_cobre":1,"r_alascaracola_coralino":1,"r_alascaracola_escarcha":1,"r_alascaracola_farol":1,"r_alascaracola_gelatina":1,"r_alascaracola_hada":1,"r_alascaracola_laca":1,"r_alascaracola_ocaso":1,"r_alascaracola_orbital":1,"r_alascaracola_prismatico":1,"r_alasnube_cobre":1,"r_alasnube_coralino":1,"r_alasnube_escarcha":1,"r_alasnube_farol":1,"r_alasnube_gelatina":1,"r_alasnube_hada":1,"r_alasnube_laca":1,"r_alasnube_ocaso":1,"r_alasnube_orbital":1,"r_alasnube_prismatico":1,"r_alasvapor_cobre":1,"r_alasvapor_coralino":1,"r_alasvapor_escarcha":1,"r_alasvapor_farol":1,"r_alasvapor_gelatina":1,"r_alasvapor_hada":1,"r_alasvapor_laca":1,"r_alasvapor_ocaso":1,"r_alasvapor_orbital":1,"r_alasvapor_prismatico":1,"r_capaaurora_cobre":1,"r_capaaurora_coralino":1,"r_capaaurora_escarcha":1,"r_capaaurora_farol":1,"r_capaaurora_gelatina":1,"r_capaaurora_hada":1,"r_capaaurora_laca":1,"r_capaaurora_ocaso":1,"r_capaaurora_orbital":1,"r_capaaurora_prismatico":1,"r_caparazonhada_cobre":1,"r_caparazonhada_coralino":1,"r_caparazonhada_escarcha":1,"r_caparazonhada_farol":1,"r_caparazonhada_gelatina":1,"r_caparazonhada_hada":1,"r_caparazonhada_laca":1,"r_caparazonhada_ocaso":1,"r_caparazonhada_orbital":1,"r_caparazonhada_prismatico":1,"r_cohete_cobre":1,"r_cohete_coralino":1,"r_cohete_escarcha":1,"r_cohete_farol":1,"r_cohete_gelatina":1,"r_cohete_hada":1,"r_cohete_laca":1,"r_cohete_ocaso":1,"r_cohete_orbital":1,"r_cohete_prismatico":1,"r_estandarte_cobre":1,"r_estandarte_coralino":1,"r_estandarte_escarcha":1,"r_estandarte_farol":1,"r_estandarte_gelatina":1,"r_estandarte_hada":1,"r_estandarte_laca":1,"r_estandarte_ocaso":1,"r_estandarte_orbital":1,"r_estandarte_prismatico":1,"runico_bio":1,"runico_cromo":1,"runico_cuarzo":1,"runico_glaseado":1,"runico_glitch":1,"runico_holo":1,"runico_nebula":1,"runico_origami":1,"runico_pixel":1,"runico_solar":1,"u_alas_aurora":1,"u_capa_constelaciones":1};

/* v24.3 · Muebles de autor de JROV en un Cuarto nuevo (techo, repisa, piso y tapete), puestos de las
   9 tierras con los objetos de las regiones viejas y las reliquias del misterio del Gran Árbol.
   Se inyecta dentro del IIFE de portal.js (tierras.py, paso 19). */
var MB243=[["n24_farol_de_neon_gato_lunar","Farol de neón gato lunar",65000,"techo",0.8,"t:aurora","Neón Aurora",0.733],["n24_set_de_pociones_cristal_aurora","Set de pociones cristal aurora",24500,"repisa",0.6,"t:aurora","Neón Aurora",1.149],["n24_teleferico_de_cristal_flotante","Teleférico de cristal flotante",400000,"techo",0.9,"t:aurora","Neón Aurora",0.951],["n24_arbol_bonsai_de_neon_cosmico","Árbol bonsái de neón cósmico",120000,"repisa",0.68,"t:aurora","Neón Aurora",0.981],["n24_buzon_postal_mensajero_de_luz","Buzón postal mensajero de luz",40000,"piso",0.9,"t:aurora","Neón Aurora",1.067],["n24_reloj_de_pared_aurora_estelar","Reloj de pared aurora estelar",65000,"techo",0.75,"t:aurora","Neón Aurora",0.681],["n24_fuente_de_agua_fluorescente","Fuente de agua fluorescente",200000,"piso",0.95,"t:aurora","Neón Aurora",0.948],["n24_proyector_de_constelaciones_os","Proyector de constelaciones oso",40000,"repisa",0.62,"t:aurora","Neón Aurora",0.761],["n24_acuario_de_medusas_de_luz","Acuario de medusas de luz",65000,"piso",0.8,"t:aurora","Neón Aurora",0.9],["n24_cetro_del_oraculo_de_la_aurora","Cetro del oráculo de la aurora",65000,"repisa",0.62,"t:aurora","Neón Aurora",0.885],["n24_invernadero_de_cristal_miniatu","Invernadero de cristal miniatura",400000,"piso",1.0,"t:isla","Jardín, huerto y terraza",0.919],["n24_carretilla_floreada_del_huerto","Carretilla floreada del huerto",65000,"piso",0.85,"t:isla","Jardín, huerto y terraza",1.238],["n24_regadera_de_hada_y_brotes","Regadera de hada y brotes",40000,"repisa",0.62,"t:isla","Jardín, huerto y terraza",1.037],["n24_colmena_de_abejas_de_porcelana","Colmena de abejas de porcelana",65000,"piso",0.8,"t:isla","Jardín, huerto y terraza",0.942],["n24_nido_de_pajaro_en_caja_de_made","Nido de pájaro en caja de madera",24500,"repisa",0.62,"t:isla","Jardín, huerto y terraza",0.945],["n24_espantapajaros_de_paja_feliz","Espantapájaros de paja feliz",65000,"piso",1.0,"t:isla","Jardín, huerto y terraza",0.816],["n24_mesa_de_trasplante_de_botanica","Mesa de trasplante de botánica",200000,"piso",0.95,"t:isla","Jardín, huerto y terraza",0.957],["n24_farol_de_jardin_con_enredadera","Farol de jardín con enredadera",40000,"piso",1.0,"t:isla","Jardín, huerto y terraza",0.603],["n24_canasta_de_cosecha_de_bayas","Canasta de cosecha de bayas",24500,"repisa",0.62,"t:isla","Jardín, huerto y terraza",1.048],["n24_veleta_de_viento_gallo_dorado","Veleta de viento gallo dorado",120000,"techo",0.8,"t:isla","Jardín, huerto y terraza",0.697],["n24_corona_de_filigrana_del_rey_de","Corona de filigrana del Rey del Sol",400000,"repisa",0.66,"t:heroes","Alta orfebrería y tesoros mágicos",0.927],["n24_broche_de_mariposa_de_opalo_mi","Broche de mariposa de ópalo místico",65000,"repisa",0.6,"t:heroes","Alta orfebrería y tesoros mágicos",1.124],["n24_cetro_de_cristal_de_los_deseos","Cetro de cristal de los deseos",120000,"repisa",0.64,"t:heroes","Alta orfebrería y tesoros mágicos",0.826],["n24_cofre_de_joyas_del_dragon_dora","Cofre de joyas del dragón dorado",200000,"piso",0.8,"t:heroes","Alta orfebrería y tesoros mágicos",1.008],["n24_relicario_del_corazon_de_rubi","Relicario del corazón de rubí",40000,"repisa",0.6,"t:heroes","Alta orfebrería y tesoros mágicos",0.985],["n24_tiara_lunar_de_perlas_y_zafiro","Tiara lunar de perlas y zafiros",65000,"repisa",0.62,"t:heroes","Alta orfebrería y tesoros mágicos",1.03],["n24_anillo_del_fenix_de_oro_rosa","Anillo del fénix de oro rosa",65000,"repisa",0.58,"t:heroes","Alta orfebrería y tesoros mágicos",0.723],["n24_caliz_de_oro_con_gemas_del_rei","Cáliz de oro con gemas del reino",40000,"repisa",0.62,"t:heroes","Alta orfebrería y tesoros mágicos",0.529],["n24_espejo_de_mano_de_cristal_y_fi","Espejo de mano de cristal y filigrana",24500,"repisa",0.62,"t:heroes","Alta orfebrería y tesoros mágicos",0.662],["n24_amuleto_de_la_rosa_eterna_de_o","Amuleto de la rosa eterna de oro",120000,"repisa",0.64,"t:heroes","Alta orfebrería y tesoros mágicos",0.646],["n24_telescopio_de_bronce_y_constel","Telescopio de bronce y constelaciones",120000,"piso",1.0,"t:caldera","Artefactos cósmicos y astronomía estelar",0.741],["n24_esfera_armilar_del_gran_cosmos","Esfera armilar del gran cosmos",200000,"repisa",0.68,"t:caldera","Artefactos cósmicos y astronomía estelar",0.821],["n24_reloj_de_bolsillo_del_tiempo_a","Reloj de bolsillo del tiempo astral",40000,"repisa",0.6,"t:caldera","Artefactos cósmicos y astronomía estelar",0.883],["n24_astrolabio_de_la_orden_estelar","Astrolabio de la orden estelar",65000,"repisa",0.62,"t:caldera","Artefactos cósmicos y astronomía estelar",0.768],["n24_globo_celeste_de_cristal_y_oro","Globo celeste de cristal y oro",65000,"repisa",0.66,"t:caldera","Artefactos cósmicos y astronomía estelar",0.766],["n24_reloj_de_sol_de_laton_del_aman","Reloj de sol de latón del amanecer",24500,"repisa",0.6,"t:caldera","Artefactos cósmicos y astronomía estelar",1.069],["n24_brujula_celestial_del_navegant","Brújula celestial del navegante",40000,"repisa",0.6,"t:caldera","Artefactos cósmicos y astronomía estelar",0.814],["n24_lampara_planetario_de_cristal","Lámpara planetario de cristal",65000,"repisa",0.66,"t:caldera","Artefactos cósmicos y astronomía estelar",0.661],["n24_oraculo_estelar_de_cartas_de_o","Oráculo estelar de cartas de oro",65000,"repisa",0.62,"t:caldera","Artefactos cósmicos y astronomía estelar",0.901],["n24_gran_reloj_del_zodiaco_y_la_et","Gran reloj del zodiaco y la eternidad",400000,"piso",1.1,"t:caldera","Artefactos cósmicos y astronomía estelar",0.604],["n246_relicario_de_semilla_de_luz","Relicario de semilla de luz",120000,"repisa",0.62,"t:isla","Tesoros del bosque del Gran Árbol",0.579],["n246_farol_de_luciernagas_ancestral","Farol de luciérnagas ancestral",65000,"techo",0.72,"t:isla","Tesoros del bosque del Gran Árbol",0.579],["n246_compas_de_raices_del_bosque","Compás de raíces del bosque",40000,"repisa",0.58,"t:isla","Tesoros del bosque del Gran Árbol",0.835],["n246_reloj_de_arena_de_savia_dorada","Reloj de arena de savia dorada",65000,"repisa",0.62,"t:isla","Tesoros del bosque del Gran Árbol",0.64],["n246_baston_de_sabio_de_corteza_sag","Bastón de sabio de corteza sagrada",24500,"repisa",0.7,"t:isla","Tesoros del bosque del Gran Árbol",0.762],["n246_espejo_de_agua_del_gran_arbol","Espejo de agua del Gran Árbol",200000,"piso",0.9,"t:isla","Tesoros del bosque del Gran Árbol",1.034],["n246_amuleto_de_hoja_de_ambar","Amuleto de hoja de ámbar",40000,"repisa",0.56,"t:isla","Tesoros del bosque del Gran Árbol",0.779],["n246_libro_de_secretos_de_la_savia","Libro de secretos de la savia",65000,"repisa",0.58,"t:isla","Tesoros del bosque del Gran Árbol",0.996],["n246_campana_de_resonancia_natural","Campana de resonancia natural",120000,"techo",0.78,"t:isla","Tesoros del bosque del Gran Árbol",0.853],["n246_cofre_de_raices_del_gran_arbol","Cofre de raíces del Gran Árbol",400000,"piso",0.85,"t:isla","Tesoros del bosque del Gran Árbol",1.038],["n246_tetera_de_porcelana_de_petalos","Tetera de porcelana de pétalos",24500,"repisa",0.6,"t:dulce","Cocina de hadas",1.074],["n246_tostadora_mecanica_de_galletas","Tostadora mecánica de galletas",40000,"repisa",0.6,"t:dulce","Cocina de hadas",0.855],["n246_balanza_de_especias_de_laton","Balanza de especias de latón",65000,"repisa",0.62,"t:dulce","Cocina de hadas",0.958],["n246_sopera_de_calabaza_dorada","Sopera de calabaza dorada",40000,"repisa",0.6,"t:dulce","Cocina de hadas",1.074],["n246_molinillo_de_cafe_de_engranaje","Molinillo de café de engranajes",24500,"repisa",0.58,"t:dulce","Cocina de hadas",0.75],["n246_batidora_de_reposteria_de_fant","Batidora de repostería de fantasía",65000,"repisa",0.62,"t:dulce","Cocina de hadas",0.83],["n246_frasco_de_conservas_de_estrell","Frasco de conservas de estrellas",24500,"repisa",0.56,"t:dulce","Cocina de hadas",0.796],["n246_horno_de_piedra_de_pan_de_hada","Horno de piedra de pan de hadas",200000,"piso",0.95,"t:dulce","Cocina de hadas",1.002],["n246_juego_de_tazas_de_te_flotantes","Juego de tazas de té flotantes",120000,"repisa",0.62,"t:dulce","Cocina de hadas",0.711],["n246_carro_de_postres_de_cristal","Carro de postres de cristal",400000,"piso",0.95,"t:dulce","Cocina de hadas",0.878],["n246_arpa_de_hojas_y_cuerdas_de_sed","Arpa de hojas y cuerdas de seda",120000,"piso",0.95,"t:coralina","Música de la Ciudad Coralina",0.633],["n246_gramofono_de_caracola_marina","Gramófono de caracola marina",65000,"repisa",0.66,"t:coralina","Música de la Ciudad Coralina",0.699],["n246_flauta_de_cana_de_cristal","Flauta de caña de cristal",24500,"repisa",0.62,"t:coralina","Música de la Ciudad Coralina",0.823],["n246_tambor_de_setas_del_bosque","Tambor de setas del bosque",40000,"piso",0.75,"t:coralina","Música de la Ciudad Coralina",0.869],["n246_violin_de_madera_de_arce_encan","Violín de madera de arce encantado",65000,"repisa",0.66,"t:coralina","Música de la Ciudad Coralina",0.722],["n246_acordeon_de_fuelles_de_arcoiri","Acordeón de fuelles de arcoíris",40000,"repisa",0.66,"t:coralina","Música de la Ciudad Coralina",1.186],["n246_caja_de_musica_mecanica_de_bai","Caja de música mecánica de bailarina",120000,"repisa",0.6,"t:coralina","Música de la Ciudad Coralina",0.812],["n246_campanas_de_viento_de_cristal_","Campanas de viento de cristal soplado",65000,"techo",0.75,"t:coralina","Música de la Ciudad Coralina",0.584],["n246_pandereta_de_cascabeles_de_oro","Pandereta de cascabeles de oro",24500,"repisa",0.6,"t:coralina","Música de la Ciudad Coralina",0.923],["n246_organo_de_tubos_de_madera_anti","Órgano de tubos de madera antigua",400000,"piso",1.05,"t:coralina","Música de la Ciudad Coralina",0.821],["n246_gabinete_arcade_neon_mitopia","Gabinete arcade neón Mitopía",120000,"piso",1.0,"t:aurora","Neón Aurora",0.691],["n246_holo_acuario_de_peces_de_luz","Holo-acuario de peces de luz",200000,"repisa",0.68,"t:aurora","Neón Aurora",0.703],["n246_audifonos_orejitas_neon","Audífonos orejitas neón",65000,"repisa",0.58,"t:aurora","Neón Aurora",0.861],["n246_patineta_flotante_cometa","Patineta flotante cometa",65000,"piso",0.75,"t:aurora","Neón Aurora",1.288],["n246_camara_instantanea_estrellada","Cámara instantánea estrellada",40000,"repisa",0.56,"t:aurora","Neón Aurora",0.904],["n246_lampara_de_lava_cosmica","Lámpara de lava cósmica",24500,"repisa",0.6,"t:aurora","Neón Aurora",0.419],["n246_mayordomo_esfera_bip","Mayordomo esfera Bíp",120000,"piso",0.8,"t:aurora","Neón Aurora",1.125],["n246_ventana_a_otros_mundos","Ventana a otros mundos",400000,"techo",0.85,"t:aurora","Neón Aurora",0.764],["n246_reloj_holo_de_pulsera","Reloj holo de pulsera",40000,"repisa",0.54,"t:aurora","Neón Aurora",0.901],["n246_scooter_burbuja","Scooter burbuja",65000,"piso",0.95,"t:aurora","Neón Aurora",0.867],["n246_invernadero_huevo_de_cristal","Invernadero huevo de cristal",120000,"piso",0.95,"t:oasis","Jardines del Oasis Espejismo",0.737],["n246_fuente_de_los_deseos_tortuga_a","Fuente de los deseos tortuga anciana",200000,"piso",0.95,"t:oasis","Jardines del Oasis Espejismo",1.481],["n246_hamaca_hoja_de_platano","Hamaca hoja de plátano",65000,"piso",1.1,"t:oasis","Jardines del Oasis Espejismo",1.224],["n246_columpio_luna_creciente","Columpio luna creciente",65000,"techo",0.85,"t:oasis","Jardines del Oasis Espejismo",0.752],["n246_regadera_elefantito_de_cobre","Regadera elefantito de cobre",24500,"repisa",0.6,"t:oasis","Jardines del Oasis Espejismo",1.067],["n246_bonsai_de_cristal_estelar","Bonsái de cristal estelar",120000,"repisa",0.66,"t:oasis","Jardines del Oasis Espejismo",0.941],["n246_farolitos_diente_de_leon","Farolitos diente de león",40000,"repisa",0.62,"t:oasis","Jardines del Oasis Espejismo",0.724],["n246_estanque_koi_nube","Estanque koi nube",65000,"piso",1.05,"t:oasis","Jardines del Oasis Espejismo",1.476],["n246_casita_para_pajaros_castillo","Casita para pájaros castillo",40000,"techo",0.72,"t:oasis","Jardines del Oasis Espejismo",0.67],["n246_arco_de_glicinas_encantado","Arco de glicinas encantado",400000,"piso",1.1,"t:oasis","Jardines del Oasis Espejismo",0.953],["n246_altar_de_cempasuchil_y_velas","Altar de cempasúchil y velas",120000,"piso",1.05,"t:cempasuchil","Fiestas del año",1.127],["n246_arbol_de_navidad_de_cristal_co","Árbol de Navidad de cristal con mundos",400000,"piso",1.05,"t:aurora","Fiestas del año",0.71],["n246_linterna_dragon_de_ano_nuevo_l","Linterna dragón de Año Nuevo Lunar",65000,"techo",0.8,"t:draco","Fiestas del año",0.924],["n246_caldero_de_calabaza_burbujeant","Caldero de calabaza burbujeante",40000,"piso",0.8,"t:cempasuchil","Fiestas del año",0.899],["n246_globo_de_nieve_aldea_de_cabana","Globo de nieve aldea de cabañas",65000,"repisa",0.62,"t:aurora","Fiestas del año",0.78],["n246_carta_grulla_de_san_valentin","Carta grulla de San Valentín",24500,"repisa",0.56,"t:isla","Fiestas del año",0.927],["n246_sombrilla_de_playa_concha","Sombrilla de playa concha",40000,"piso",1.0,"t:coralina","Fiestas del año",0.982],["n246_carroza_de_petalos_de_primaver","Carroza de pétalos de primavera",120000,"piso",1.05,"t:isla","Fiestas del año",1.085],["n246_pastel_del_aniversario_de_mito","Pastel del aniversario de Mitopía",200000,"repisa",0.66,"t:dulce","Fiestas del año",0.906],["n246_reloj_de_medianoche_de_ano_nue","Reloj de medianoche de Año Nuevo",65000,"repisa",0.64,"t:heroes","Fiestas del año",0.882],["n246_espejo_del_eclipse","Espejo del eclipse",1500000,"techo",0.8,"t:draco","Obras maestras de Isla Draco",0.986],["n246_cetro_de_la_llama_eterna","Cetro de la llama eterna",1500000,"repisa",0.7,"t:draco","Obras maestras de Isla Draco",0.396],["n246_esfera_de_aurora_cautiva","Esfera de aurora cautiva",1500000,"repisa",0.64,"t:draco","Obras maestras de Isla Draco",0.698],["n246_astrolabio_de_la_estrella_prim","Astrolabio de la estrella primera",1500000,"repisa",0.64,"t:draco","Obras maestras de Isla Draco",0.902],["n246_huevo_del_ave_del_alba","Huevo del ave del alba",1500000,"repisa",0.62,"t:draco","Obras maestras de Isla Draco",0.794],["n246_velero_volador_de_nubes","Velero volador de nubes",400000,"techo",0.95,"t:draco","Obras maestras de Isla Draco",0.988],["n246_organo_de_burbujas","Órgano de burbujas",400000,"piso",1.0,"t:draco","Obras maestras de Isla Draco",0.785],["n246_estatua_de_marmol_viva","Estatua de mármol viva",400000,"piso",0.95,"t:draco","Obras maestras de Isla Draco",0.71],["n246_biombo_de_laca_de_las_nueve_ti","Biombo de laca de las nueve tierras",400000,"piso",1.1,"t:draco","Obras maestras de Isla Draco",1.309],["n246_planetario_de_bolsillo","Planetario de bolsillo",400000,"techo",0.8,"t:draco","Obras maestras de Isla Draco",0.914],["m24_cofre_del_tesoro","Cofre del tesoro",16500,"repisa",0.62,"mb","Mueblería",1.108],["m24_carretilla_rustica","Carretilla rústica",12000,"piso",0.85,"mb","Mueblería",1.342],["m24_joyero_tallado","Joyero tallado",16000,"repisa",0.62,"mb","Mueblería",1.034],["m24_globo_aerostatico","Globo aerostático",18000,"techo",0.9,"mb","Mueblería",0.694],["m24_caldero_magico","Caldero mágico",26000,"repisa",0.62,"mb","Mueblería",1.139],["m24_yunque_de_hierro","Yunque de hierro",9500,"repisa",0.62,"mb","Mueblería",1.336],["m24_cojin_bordado","Cojín bordado",10000,"repisa",0.62,"mb","Mueblería",1.539],["m24_reloj_cucu","Reloj cucú",21500,"techo",0.75,"mb","Mueblería",0.708],["m24_maceta_con_cactus","Maceta con cactus",28500,"repisa",0.62,"mb","Mueblería",0.734],["m24_jaula_ornamental","Jaula ornamental",24500,"piso",0.8,"mb","Mueblería",0.634],["m24_balanza_dorada","Balanza dorada",20500,"repisa",0.62,"mb","Mueblería",1.097],["m24_buzon_de_cartas","Buzón de cartas",17500,"piso",0.95,"mb","Mueblería",0.96],["m24_abaco_de_madera","Ábaco de madera",27000,"repisa",0.62,"mb","Mueblería",1.232],["m24_timon_de_barco","Timón de barco",26000,"piso",0.85,"mb","Mueblería",0.994],["m24_ancla_marina","Ancla marina",15000,"piso",0.85,"mb","Mueblería",0.8],["m24_casa_de_campana","Casa de campaña",22500,"piso",1.15,"mb","Mueblería",1.531],["m24_trineo_de_madera","Trineo de madera",18000,"piso",0.8,"mb","Mueblería",1.719],["m24_pinata_de_estrella","Piñata de estrella",10000,"techo",0.8,"mb","Mueblería",0.879],["m24_reloj_de_sol","Reloj de sol",20000,"repisa",0.62,"mb","Mueblería",1.184],["m24_bote_de_remos","Bote de remos",23500,"piso",1.0,"mb","Mueblería",1.57],["m24_baul_de_viaje","Baúl de viaje",19000,"repisa",0.62,"mb","Mueblería",1.203],["m24_sofa_nube_de_algodon_lunar","Sofá nube de algodón lunar",190000,"piso",1.15,"au","Casa de autor",1.197],["m24_biblioteca_arbol_de_paginas","Biblioteca árbol de páginas",225000,"piso",1.35,"au","Casa de autor",0.845],["m24_lampara_medusa_de_cristal","Lámpara medusa de cristal",195000,"techo",0.9,"au","Casa de autor",0.55],["m24_cama_concha_de_perla","Cama concha de perla",370000,"piso",1.1,"au","Casa de autor",1.043],["m24_reloj_cucu_de_las_estaciones","Reloj cucú de las estaciones",205000,"techo",0.75,"au","Casa de autor",0.789],["m24_chimenea_dragon_dormido","Chimenea dragón dormido",270000,"piso",1.15,"au","Casa de autor",1.004],["m24_tocador_espejo_de_luna_llena","Tocador espejo de luna llena",385000,"piso",1.1,"au","Casa de autor",0.721],["m24_tapete_constelacion_viva","Tapete constelación viva",230000,"tapete",1.0,"au","Casa de autor",1.373],["m24_banera_petalo_de_loto","Bañera pétalo de loto",330000,"piso",1.0,"au","Casa de autor",1.152],["m24_trono_gran_arbol_en_miniatura","Trono Gran Árbol en miniatura",900000,"piso",1.3,"au","Casa de autor",0.787],["m24_automata_pajarito_de_cuerda_ca","Autómata pajarito de cuerda cantor",60000,"repisa",0.62,"au","Autómatas y juguetes de colección",0.711],["m24_carrusel_de_criaturas_en_caja_","Carrusel de criaturas en caja de música",60000,"piso",0.95,"au","Autómatas y juguetes de colección",0.838],["m24_robotito_jardinero_brote","Robotito jardinero Brote",110000,"repisa",0.62,"au","Autómatas y juguetes de colección",0.829],["m24_teatro_de_sombras_kamishibai","Teatro de sombras kamishibai",75000,"piso",0.9,"au","Autómatas y juguetes de colección",1.15],["m24_trompo_galaxia","Trompo galaxia",90000,"repisa",0.62,"au","Autómatas y juguetes de colección",0.741],["m24_dragoncito_de_engranes_chispa","Dragoncito de engranes Chispa",65000,"repisa",0.62,"au","Autómatas y juguetes de colección",1.02],["m24_casa_de_munecas_torre_dona","Casa de muñecas Torre Dona",100000,"piso",1.05,"au","Autómatas y juguetes de colección",0.73],["m24_peluche_nube_dormilona","Peluche nube dormilona",80000,"repisa",0.62,"au","Autómatas y juguetes de colección",1.131],["m24_tren_de_juguete_expreso_isla","Tren de juguete Expreso Isla",95000,"piso",0.95,"au","Autómatas y juguetes de colección",1.284],["m24_gran_automata_mago_de_las_estr","Gran autómata mago de las estrellas",700000,"piso",1.0,"au","Autómatas y juguetes de colección",0.891],["m24_pastel_catedral_de_siete_pisos","Pastel catedral de siete pisos",105000,"piso",0.85,"au","Alta cocina de colección",0.684],["m24_servicio_de_te_dragon_de_jade","Servicio de té dragón de jade",75000,"repisa",0.62,"au","Alta cocina de colección",1.083],["m24_bento_jardin_zen","Bento jardín zen",100000,"repisa",0.62,"au","Alta cocina de colección",1.267],["m24_helado_nebulosa_en_copa_de_cri","Helado nebulosa en copa de cristal",105000,"repisa",0.62,"au","Alta cocina de colección",0.775],["m24_caja_de_macarons_gemas_del_tes","Caja de macarons gemas del tesoro",75000,"repisa",0.62,"au","Alta cocina de colección",0.971],["m24_ramen_luna_llena","Ramen luna llena",70000,"repisa",0.62,"au","Alta cocina de colección",0.88],["m24_fuente_de_chocolate_cascada","Fuente de chocolate cascada",85000,"piso",0.8,"au","Alta cocina de colección",0.809],["m24_gelatina_acuario","Gelatina acuario",75000,"repisa",0.62,"au","Alta cocina de colección",1.349],["m24_croissant_media_luna_en_campan","Croissant media luna en campana de cristal",115000,"repisa",0.62,"au","Alta cocina de colección",0.795],["m24_boveda_de_bombones_de_don_oro","Bóveda de bombones de Don Oro",105000,"piso",0.8,"au","Alta cocina de colección",1.256],["m24_arpa_arcoiris_de_cuerdas_de_lu","Arpa arcoíris de cuerdas de luz",130000,"piso",1.05,"au","Instrumentos que suenan",0.782],["m24_gramofono_flor_campanilla","Gramófono flor campanilla",125000,"piso",0.8,"au","Instrumentos que suenan",0.791],["m24_piano_de_cola_teclas_de_nube","Piano de cola teclas de nube",650000,"piso",1.2,"au","Instrumentos que suenan",0.943],["m24_xilofono_escalera_de_hongos","Xilófono escalera de hongos",125000,"repisa",0.62,"au","Instrumentos que suenan",1.244],["m24_caracola_que_guarda_el_mar","Caracola que guarda el mar",160000,"repisa",0.62,"au","Instrumentos que suenan",0.971],["m24_violin_de_hoja_de_arce","Violín de hoja de arce",110000,"repisa",0.62,"au","Instrumentos que suenan",0.877],["m24_tambor_luna_de_la_sabana","Tambor luna de la sabana",90000,"repisa",0.62,"au","Instrumentos que suenan",0.725],["m24_campanas_de_viento_de_cristal_","Campanas de viento de cristal estelar",130000,"techo",0.8,"au","Instrumentos que suenan",0.402],["m24_tocadiscos_vinilo_galaxia","Tocadiscos vinilo galaxia",135000,"repisa",0.62,"au","Instrumentos que suenan",0.959],["m24_flauta_de_bambu_luciernaga","Flauta de bambú luciérnaga",105000,"repisa",0.62,"au","Instrumentos que suenan",0.954]],REL243={"o24_relicario_de_la_semilla_dorada":"fin","o24_fragmento_del_estandarte_parti":"c1","o24_farol_de_la_estrella_aurora":"c2","o24_reloj_de_arena_del_oasis":"c2","o24_mapa_de_corteza_que_se_revela":"c3","o24_llave_de_raiz":"c0","o24_pluma_y_sello_del_juez":"c1","o24_brujula_de_savia":"c3","o24_caliz_de_rocio_lunar":"hz","o24_corazon_de_ambar_con_hoja_fosi":"col"},N243ART=["o24_reloj_del_fin_de_los_tiempos","o24_corona_de_dragon_ancestral","o24_huevo_de_fenix_dorado","o24_corazon_mecanico_celestial","o24_brujula_de_realidades","o24_llave_cosmica_runica","o24_orbe_de_estrellas_cautivas","o24_caliz_de_la_eternidad","o24_espejo_de_almas_astrales","o24_libro_de_hechizos_primordiales","o24_cetro_del_soberano_solar","o24_candado_del_destino_eterno","o24_astrolabio_del_vacio","o24_amuleto_de_ojo_celestial","o24_linterna_de_fuego_espiritual","o24_cofre_del_tesoro_abisal","o24_hoz_de_luz_estelar","o24_espada_de_cristal_sagrado","o24_escudo_de_la_aurora_dorada","o24_reloj_de_arena_del_tiempo","o24_anillo_de_fuego_celestial","o24_corona_de_espinas_doradas","o24_craneo_de_cristal_mistico","o24_faro_del_navegante_estelar","o24_pluma_del_fenix_eterno","o24_cubo_de_runas_ancestrales","o24_rosa_de_cristal_eterno","o24_arpa_de_hilos_de_luz","o24_frasco_de_esencia_divina","o24_elixir_de_inmortalidad","o24_cuerno_de_dragon_dorado","o24_diadema_de_estrellas","o24_guantelete_runico_de_poder","o24_campanilla_de_los_susurros","o24_brujula_del_buscador_de_mitos","o24_esfera_del_eclipse_eterno","o24_atrapasuenos_del_crepusculo","o24_caja_de_musica_celestial","o24_talisman_del_sol_y_luna","o24_daga_de_cristal_sombrio","o24_cetro_de_escarcha_eterna","o24_copa_de_ambrosia_divina","o24_amuleto_del_corazon_sagrado","o24_gafas_del_visionario_astral","o24_huevo_de_grifo_enjoyado","o24_sello_de_oro_del_emperador","o24_tambor_de_tormentas_runicas","o24_corona_de_coral_abisal","o24_navaja_celestial_dorada","o24_baul_de_secretos_cosmicos","o24_linterna_de_laton","o24_brujula_dorada","o24_llave_antigua","o24_pocion_magica","o24_mochila_de_viaje","o24_catalejo","o24_reloj_de_bolsillo","mago","o24_escudo_de_madera","o24_cantimplora","o24_espejo_de_mano","flores","o24_tintero_y_pluma","libro","o24_botas_de_viajero","varita","paraguas","o24_cristal_flotante","o24_regadera","o24_candado_de_corazon","o24_caja_de_musica","o24_regalo_con_mono","o24_reloj_de_arena","o24_gafas_de_aviador","o24_pipa_de_burbujas","o24_martillo_de_herrero","o24_atrapasuenos","o24_campanilla","o24_binoculares","o24_guantes_de_trabajo","o24_hoz_de_hierbas","o24_farol_de_luciernaga","o24_amuleto_de_concha","o24_monedero","o24_silbato_de_madera","o24_cesta_de_picnic","o24_caracola_marina","o24_navaja_multiusos","o24_escoba_de_paja","o24_trofeo_dorado","o24_candelabro","o24_dados_de_la_suerte","o24_sello_de_cera","o24_alfiletero","o24_cantarito","o24_mascara_festiva","o24_laud_de_madera","o24_pergamino_sellado","o24_bola_de_cristal","o24_corona_real","o24_flauta_de_bambu","o24_anillo_de_rubi","o24_tambor_festivo","o24_herradura_dorada","o24_peineta_floral","o24_pala_de_jardin","o24_paleta_de_pintor","o24_tijeras_doradas","o24_ovillo_de_lana","o24_astrolabio","o24_lupa_de_laton","o24_cana_de_pescar","o24_red_de_mariposas","o24_mortero_de_piedra","o24_tetera_de_porcelana","o24_lampara_magica","o24_bote_de_pintura","o24_cometa_de_papel","o24_mapa_del_tesoro","o24_trompo_de_madera","o24_rehilete","o24_canicas_de_vidrio","o24_balon_de_tela","o24_abanico_pintado","o24_maracas_festivas","o24_medallon_solar","o24_huevo_de_dragon","o24_bola_de_nieve","o24_sombrero_de_paja","o24_corona_de_aurora_boreal","o24_capa_de_plumas_de_fenix_pastel","o24_monoculo_de_cuarzo_rosa","o24_bufanda_de_nube_con_arcoiris","o24_alas_de_vitral_de_catedral","o24_sombrero_de_copa_jardin_secret","o24_collar_constelacion_de_la_espe","o24_botas_de_charco_saltarin","o24_abanico_de_petalos_de_cerezo","o24_mochila_caracol_viajero","o24_relicario_de_la_semilla_dorada","o24_fragmento_del_estandarte_parti","o24_farol_de_la_estrella_aurora","o24_reloj_de_arena_del_oasis","o24_mapa_de_corteza_que_se_revela","o24_llave_de_raiz","o24_pluma_y_sello_del_juez","o24_brujula_de_savia","o24_caliz_de_rocio_lunar","o24_corazon_de_ambar_con_hoja_fosi"];
N243ART.forEach(function(i){N24ART[i]=1});
(function(){
var ico=function(n){return'<i class="ic ic-'+n+'" aria-hidden="true"></i>'};
var caja=function(t,ic,cl){return'<div class="caja '+(cl||"")+'"><h2>'+(ic?ico(ic)+" ":"")+t+'</h2><div class="in">'};
var AVS=function(ic,t,tx,r){try{window.MITOPIA_V236.avisa(ic,t,tx,r)}catch(e){}};
var TN=function(t){var v=$tt[t];return t==="isla"?"Centro de Mitopía":typeof v=="string"?v:v&&v[0]||t};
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
  return'<a class="mb24 t-'+L[3]+'" style="'+st+";z-index:"+L[4]+'" href="cuarto.html?accion=mover&id='+m[0]+'" title="'+b(m[1])+': tócalo para moverlo">'+(FX244[m[0]]?'<img class="fx244" src="img/objetos/fx/'+m[0]+'.webp" alt="" aria-hidden="true" style="left:'+FX244[m[0]][0]+"%;top:"+FX244[m[0]][1]+"%;width:"+FX244[m[0]][2]+"%;height:"+FX244[m[0]][3]+'%">':"")+'<img src="'+arte(m[0])+'" alt="'+b(m[1])+'" loading="lazy" decoding="async"></a>'};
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
/* ---------- Reliquias del Gran Árbol ---------- */
var relCond=function(k){try{var V=window.MITOPIA_V240,m=V.m(),hz=(c.clasico.m237||{}).hz||{};
  if(k==="fin")return!!m.mis.fin;if(k==="hz")return Object.keys(hz).length>=30;if(k==="col")return V.pcCol(V.coleccionL())>=60;return!!m.mis[+k.slice(1)]}catch(e){return!1}};
var REL_TX={c0:"resolver el capítulo 1",c1:"resolver el capítulo 2",c2:"resolver el capítulo 3",c3:"resolver el capítulo 4",fin:"plantar la semilla dorada",hz:"encontrar los 30 secretos",col:"llegar al 60 % de la Gran Colección"};
var revisaRel=function(){if(!x||!c||!c.owned||!h.acc)return;var nuevos=[];for(var id in REL243)h.acc[id]&&c.owned.indexOf(id)<0&&relCond(REL243[id])&&(c.owned.push(id),nuevos.push(id));
  nuevos.length&&(Le(),nuevos.forEach(function(id){AVS(ico("arbol"),"Reliquia del Gran Árbol",h.acc[id][0]+": la ganaste por "+REL_TX[REL243[id]]+". Ya está en tu mochila.","")}))};
window.MITOPIA_V243={reliquias:revisaRel,relTx:REL_TX,REL:REL243,autor:hoyAutor};
var mis0=M.misterio;M.misterio&&(M.misterio=function(){revisaRel();mis0.apply(this,arguments);var el=p("#misterio-dyn");if(el&&!p(".rel243",el)){var tiene=0,ORD=["c0","c1","c2","c3","fin","hz","col"],ls=Object.keys(REL243).sort(function(u,v){return ORD.indexOf(REL243[u])-ORD.indexOf(REL243[v])}).map(function(id){var o=h.acc&&h.acc[id];if(!o)return"";var si=c&&c.owned&&c.owned.indexOf(id)>=0;si&&tiene++;
  return'<div class="tarjeta'+(si?"":" bloq243")+'"><div class="marco-obj">'+K("acc",id,76)+"</div><b>"+b(o[0])+"</b><small>"+(si?"¡Es tuya!":"Se gana al "+REL_TX[REL243[id]])+"</small></div>"}).join("");
  el.insertAdjacentHTML("beforeend",'<div class="caja rel243"><h2>'+ico("arbol")+" Reliquias del Gran Árbol ("+tiene+' de 10)</h2><div class="in"><p>Diez objetos únicos que no se venden en ninguna tienda: cada uno llega cuando avanzas en el misterio.</p><div class="tarjetas">'+ls+"</div></div></div>")}});
var ini=function(){try{revisaRel();retira()}catch(e){}};z.readyState==="loading"?z.addEventListener("DOMContentLoaded",function(){setTimeout(ini,400)}):setTimeout(ini,400);
})();

/* Mitopía v24.4 · fuera los diseños viejos (tierras.py, paso 20).
   - 1,851 accesorios sin dibujo de JROV y los 55 objetos de dibujo simple del Baúl de las Curiosidades salen del juego:
     a quien los tenía se le devuelve lo que costaron (una sola vez, con aviso).
   - Aria, Lanitas y Tilo dejan de existir: sus criaturas pasaron a Nébulo y Pompón (MDAT.n22m) y se avisa.
   - Las herramientas ya no hacen falta: pescar, excavar, la playa y la cosecha dan su premio a todos. */
var FX244={"n24_farol_de_neon_gato_lunar":[-17.8,-18.9,118.7,118.4],"n24_set_de_pociones_cristal_aurora":[4.0,-60.9,71.9,149.4],"n24_teleferico_de_cristal_flotante":[-10.1,-16.0,130.4,103.2],"n24_arbol_bonsai_de_neon_cosmico":[-1.0,-35.6,116.8,113.6],"n24_buzon_postal_mensajero_de_luz":[38.8,-18.3,74.7,77.1],"n24_reloj_de_pared_aurora_estelar":[-32.4,-2.1,131.7,127.7],"n24_fuente_de_agua_fluorescente":[-12.1,-13.4,108.4,138.3],"n24_proyector_de_constelaciones_os":[-28.3,-60.1,221.5,153.6],"n24_acuario_de_medusas_de_luz":[-9.7,-8.8,135.6,135.5],"n24_cetro_del_oraculo_de_la_aurora":[19.6,-19.8,121.3,168.5],"n24_invernadero_de_cristal_miniatu":[-5.6,-19.8,100.2,61.7],"n24_carretilla_floreada_del_huerto":[26.3,-22.2,51.2,42.8],"n24_regadera_de_hada_y_brotes":[-4.3,0.0,79.2,63.8],"n24_colmena_de_abejas_de_porcelana":[5.4,-12.3,93.4,85.6],"n24_nido_de_pajaro_en_caja_de_made":[14.3,-14.9,81.5,66.1],"n24_espantapajaros_de_paja_feliz":[-6.0,0.7,102.2,105.3],"n24_mesa_de_trasplante_de_botanica":[22.0,13.6,62.3,32.9],"n24_farol_de_jardin_con_enredadera":[-13.0,14.0,124.6,68.3],"n24_canasta_de_cosecha_de_bayas":[16.9,12.4,73.7,40.9],"n24_veleta_de_viento_gallo_dorado":[-5.9,7.5,119.3,67.4],"n24_corona_de_filigrana_del_rey_de":[-3.6,-8.0,103.6,104.7],"n24_broche_de_mariposa_de_opalo_mi":[-11.0,-16.7,108.5,133.9],"n24_cetro_de_cristal_de_los_deseos":[-8.4,-1.5,116.9,101.1],"n24_cofre_de_joyas_del_dragon_dora":[-2.2,-10.2,108.4,102.4],"n24_relicario_del_corazon_de_rubi":[-4.0,-3.5,106.5,110.2],"n24_tiara_lunar_de_perlas_y_zafiro":[-5.3,-13.1,109.6,117.7],"n24_anillo_del_fenix_de_oro_rosa":[-31.1,3.8,142.1,94.0],"n24_caliz_de_oro_con_gemas_del_rei":[-24.7,2.4,149.0,94.7],"n24_espejo_de_mano_de_cristal_y_fi":[-16.1,1.6,127.6,98.4],"n24_amuleto_de_la_rosa_eterna_de_o":[-16.0,-0.7,145.6,122.7],"n24_telescopio_de_bronce_y_constel":[-0.2,2.4,106.4,80.1],"n24_esfera_armilar_del_gran_cosmos":[-11.3,-1.1,117.7,90.6],"n24_reloj_de_bolsillo_del_tiempo_a":[-7.6,4.7,104.4,83.8],"n24_astrolabio_de_la_orden_estelar":[-3.4,7.7,116.6,79.3],"n24_globo_celeste_de_cristal_y_oro":[-5.9,3.1,110.9,86.5],"n24_reloj_de_sol_de_laton_del_aman":[-1.8,-11.8,105.5,88.7],"n24_brujula_celestial_del_navegant":[6.5,3.5,87.0,63.6],"n24_lampara_planetario_de_cristal":[-12.9,14.1,125.8,65.6],"n24_oraculo_estelar_de_cartas_de_o":[6.1,2.6,101.6,71.7],"n24_gran_reloj_del_zodiaco_y_la_et":[-19.3,5.9,134.5,80.7],"n246_relicario_de_semilla_de_luz":[-26.2,15.7,146.1,86.4],"n246_farol_de_luciernagas_ancestral":[-36.8,19.8,154.6,74.6],"n246_compas_de_raices_del_bosque":[-9.9,8.1,120.5,98.4],"n246_reloj_de_arena_de_savia_dorada":[-9.0,6.9,141.5,94.2],"n246_baston_de_sabio_de_corteza_sag":[-3.5,11.2,119.6,97.7],"n246_espejo_de_agua_del_gran_arbol":[-12.8,-16.9,114.2,116.2],"n246_amuleto_de_hoja_de_ambar":[-29.1,-2.6,137.7,103.6],"n246_libro_de_secretos_de_la_savia":[-5.9,-8.0,103.4,108.0],"n246_campana_de_resonancia_natural":[-6.4,12.4,116.6,71.0],"n246_cofre_de_raices_del_gran_arbol":[0.9,-13.8,98.9,111.3],"n246_tetera_de_porcelana_de_petalos":[2.9,-12.3,85.0,108.5],"n246_tostadora_mecanica_de_galletas":[-3.8,-1.0,101.2,95.4],"n246_balanza_de_especias_de_laton":[-1.5,3.2,98.5,95.6],"n246_sopera_de_calabaza_dorada":[9.2,-19.2,88.0,120.5],"n246_molinillo_de_cafe_de_engranaje":[4.9,-1.7,97.9,90.4],"n246_batidora_de_reposteria_de_fant":[-7.8,14.3,99.8,90.4],"n246_frasco_de_conservas_de_estrell":[-27.5,0.9,139.2,111.5],"n246_horno_de_piedra_de_pan_de_hada":[3.7,11.7,91.0,98.0],"n246_juego_de_tazas_de_te_flotantes":[0.8,6.7,106.0,95.6],"n246_carro_de_postres_de_cristal":[8.5,9.4,94.2,92.5],"n246_arpa_de_hojas_y_cuerdas_de_sed":[-25.8,2.5,136.1,101.1],"n246_gramofono_de_caracola_marina":[-18.9,7.7,123.0,88.0],"n246_flauta_de_cana_de_cristal":[-6.8,11.5,108.9,90.6],"n246_tambor_de_setas_del_bosque":[-6.7,11.3,115.2,83.2],"n246_violin_de_madera_de_arce_encan":[-3.0,7.4,113.8,96.2],"n246_acordeon_de_fuelles_de_arcoiri":[-9.6,5.4,105.8,105.4],"n246_caja_de_musica_mecanica_de_bai":[-20.6,6.9,117.1,107.8],"n246_campanas_de_viento_de_cristal_":[-28.8,15.6,158.8,95.0],"n246_pandereta_de_cascabeles_de_oro":[-7.1,5.6,122.2,108.3],"n246_organo_de_tubos_de_madera_anti":[0.2,5.2,112.6,114.9],"n246_gabinete_arcade_neon_mitopia":[-15.1,1.4,136.6,101.9],"n246_holo_acuario_de_peces_de_luz":[-55.3,-5.4,175.4,104.5],"n246_audifonos_orejitas_neon":[-25.8,-4.2,151.4,113.6],"n246_patineta_flotante_cometa":[11.2,-20.1,105.4,133.9],"n246_camara_instantanea_estrellada":[-7.0,-21.6,118.8,98.9],"n246_lampara_de_lava_cosmica":[-39.2,4.9,177.9,81.2],"n246_mayordomo_esfera_bip":[8.2,-6.1,80.4,118.1],"n246_ventana_a_otros_mundos":[-27.9,-4.2,153.9,128.0],"n246_reloj_holo_de_pulsera":[-12.1,-50.7,151.6,94.4],"n246_scooter_burbuja":[-11.1,0.7,106.4,102.4],"n246_invernadero_huevo_de_cristal":[-14.5,2.2,127.9,81.0],"n246_fuente_de_los_deseos_tortuga_a":[13.6,-45.3,72.2,139.4],"n246_hamaca_hoja_de_platano":[3.4,34.6,92.8,52.8],"n246_columpio_luna_creciente":[-20.0,8.0,139.4,105.9],"n246_regadera_elefantito_de_cobre":[-18.7,42.5,40.7,69.5],"n246_bonsai_de_cristal_estelar":[-7.3,-11.8,112.6,107.8],"n246_farolitos_diente_de_leon":[-45.4,-8.4,157.9,81.8],"n246_estanque_koi_nube":[-1.0,-6.0,101.4,101.2],"n246_casita_para_pajaros_castillo":[-14.6,3.3,162.0,87.0],"n246_arco_de_glicinas_encantado":[0.0,-7.6,104.7,103.1],"n246_altar_de_cempasuchil_y_velas":[3.6,0.9,92.1,92.5],"n246_arbol_de_navidad_de_cristal_co":[-0.9,-7.9,100.9,90.0],"n246_linterna_dragon_de_ano_nuevo_l":[-0.9,-0.4,99.3,92.4],"n246_caldero_de_calabaza_burbujeant":[18.5,-11.7,70.8,79.1],"n246_globo_de_nieve_aldea_de_cabana":[-2.6,-3.1,102.6,75.9],"n246_carta_grulla_de_san_valentin":[-15.8,-11.6,125.1,103.3],"n246_sombrilla_de_playa_concha":[5.3,3.8,89.9,90.3],"n246_carroza_de_petalos_de_primaver":[-3.9,4.2,118.9,86.5],"n246_pastel_del_aniversario_de_mito":[0.3,-10.4,97.3,94.9],"n246_reloj_de_medianoche_de_ano_nue":[-10.8,-9.1,121.7,85.5],"n246_espejo_del_eclipse":[-12.0,-11.8,113.8,124.5],"n246_cetro_de_la_llama_eterna":[-118.6,-4.5,238.4,96.2],"n246_esfera_de_aurora_cautiva":[-35.9,-16.8,170.7,114.0],"n246_astrolabio_de_la_estrella_prim":[-8.1,12.9,135.3,89.2],"n246_huevo_del_ave_del_alba":[-19.4,-17.2,148.3,126.6],"n246_velero_volador_de_nubes":[3.3,-31.8,98.1,132.3],"n246_organo_de_burbujas":[-39.9,-9.6,133.6,84.6],"n246_estatua_de_marmol_viva":[-13.4,4.9,116.7,94.4],"n246_biombo_de_laca_de_las_nueve_ti":[1.1,11.8,98.0,73.5],"n246_planetario_de_bolsillo":[-2.4,-5.1,104.3,73.0],"m24_sofa_nube_de_algodon_lunar":[-8.0,-1.3,108.0,94.8],"m24_biblioteca_arbol_de_paginas":[-0.2,1.7,98.2,81.4],"m24_lampara_medusa_de_cristal":[-32.3,3.8,163.5,97.3],"m24_cama_concha_de_perla":[1.7,-4.8,97.0,100.6],"m24_reloj_cucu_de_las_estaciones":[-4.2,2.9,115.0,90.1],"m24_chimenea_dragon_dormido":[-16.1,-16.1,132.1,132.3],"m24_tocador_espejo_de_luna_llena":[-22.3,-16.1,144.6,132.1],"m24_tapete_constelacion_viva":[-16.1,-22.1,132.1,144.1],"m24_banera_petalo_de_loto":[9.8,-25.4,80.6,108.5],"m24_trono_gran_arbol_en_miniatura":[-7.2,-5.8,114.5,89.4],"m24_automata_pajarito_de_cuerda_ca":[-15.4,4.2,110.5,83.2],"m24_carrusel_de_criaturas_en_caja_":[-19.2,-16.1,138.4,132.1],"m24_robotito_jardinero_brote":[-3.5,2.5,101.9,82.1],"m24_teatro_de_sombras_kamishibai":[-16.1,-18.5,132.1,137.0],"m24_trompo_galaxia":[-25.6,5.3,153.9,83.1],"m24_dragoncito_de_engranes_chispa":[-20.3,-5.4,120.3,106.5],"m24_casa_de_munecas_torre_dona":[-28.1,14.5,127.3,76.1],"m24_peluche_nube_dormilona":[-16.1,-18.2,132.1,136.4],"m24_tren_de_juguete_expreso_isla":[-16.1,-20.6,132.1,141.3],"m24_gran_automata_mago_de_las_estr":[-1.2,-5.3,124.2,105.3],"m24_croissant_media_luna_en_campan":[-20.2,-16.1,140.4,132.1],"m24_fuente_de_chocolate_cascada":[-19.9,-16.1,139.7,132.1],"m24_gelatina_acuario":[-16.1,-21.7,132.1,143.4],"m24_servicio_de_te_dragon_de_jade":[-16.1,-17.4,132.1,134.8]},RZ244={"n24_farol_de_neon_gato_lunar":"Mágico","n24_set_de_pociones_cristal_aurora":"Súper raro","n24_teleferico_de_cristal_flotante":"Ultra legendario","n24_arbol_bonsai_de_neon_cosmico":"Legendario","n24_buzon_postal_mensajero_de_luz":"Mega raro","n24_reloj_de_pared_aurora_estelar":"Mágico","n24_fuente_de_agua_fluorescente":"Ultra raro","n24_proyector_de_constelaciones_os":"Mega raro","n24_acuario_de_medusas_de_luz":"Mágico","n24_cetro_del_oraculo_de_la_aurora":"Mágico","n24_invernadero_de_cristal_miniatu":"Ultra legendario","n24_carretilla_floreada_del_huerto":"Mágico","n24_regadera_de_hada_y_brotes":"Mega raro","n24_colmena_de_abejas_de_porcelana":"Mágico","n24_nido_de_pajaro_en_caja_de_made":"Súper raro","n24_espantapajaros_de_paja_feliz":"Mágico","n24_mesa_de_trasplante_de_botanica":"Ultra raro","n24_farol_de_jardin_con_enredadera":"Mega raro","n24_canasta_de_cosecha_de_bayas":"Súper raro","n24_veleta_de_viento_gallo_dorado":"Legendario","n24_corona_de_filigrana_del_rey_de":"Ultra legendario","n24_broche_de_mariposa_de_opalo_mi":"Mágico","n24_cetro_de_cristal_de_los_deseos":"Legendario","n24_cofre_de_joyas_del_dragon_dora":"Ultra raro","n24_relicario_del_corazon_de_rubi":"Mega raro","n24_tiara_lunar_de_perlas_y_zafiro":"Mágico","n24_anillo_del_fenix_de_oro_rosa":"Mágico","n24_caliz_de_oro_con_gemas_del_rei":"Mega raro","n24_espejo_de_mano_de_cristal_y_fi":"Súper raro","n24_amuleto_de_la_rosa_eterna_de_o":"Legendario","n24_telescopio_de_bronce_y_constel":"Legendario","n24_esfera_armilar_del_gran_cosmos":"Ultra raro","n24_reloj_de_bolsillo_del_tiempo_a":"Mega raro","n24_astrolabio_de_la_orden_estelar":"Mágico","n24_globo_celeste_de_cristal_y_oro":"Mágico","n24_reloj_de_sol_de_laton_del_aman":"Súper raro","n24_brujula_celestial_del_navegant":"Mega raro","n24_lampara_planetario_de_cristal":"Mágico","n24_oraculo_estelar_de_cartas_de_o":"Mágico","n24_gran_reloj_del_zodiaco_y_la_et":"Ultra legendario","n246_relicario_de_semilla_de_luz":"Legendario","n246_farol_de_luciernagas_ancestral":"Mágico","n246_compas_de_raices_del_bosque":"Mega raro","n246_reloj_de_arena_de_savia_dorada":"Mágico","n246_baston_de_sabio_de_corteza_sag":"Súper raro","n246_espejo_de_agua_del_gran_arbol":"Ultra raro","n246_amuleto_de_hoja_de_ambar":"Mega raro","n246_libro_de_secretos_de_la_savia":"Mágico","n246_campana_de_resonancia_natural":"Legendario","n246_cofre_de_raices_del_gran_arbol":"Ultra legendario","n246_tetera_de_porcelana_de_petalos":"Súper raro","n246_tostadora_mecanica_de_galletas":"Mega raro","n246_balanza_de_especias_de_laton":"Mágico","n246_sopera_de_calabaza_dorada":"Mega raro","n246_molinillo_de_cafe_de_engranaje":"Súper raro","n246_batidora_de_reposteria_de_fant":"Mágico","n246_frasco_de_conservas_de_estrell":"Súper raro","n246_horno_de_piedra_de_pan_de_hada":"Ultra raro","n246_juego_de_tazas_de_te_flotantes":"Legendario","n246_carro_de_postres_de_cristal":"Ultra legendario","n246_arpa_de_hojas_y_cuerdas_de_sed":"Legendario","n246_gramofono_de_caracola_marina":"Mágico","n246_flauta_de_cana_de_cristal":"Súper raro","n246_tambor_de_setas_del_bosque":"Mega raro","n246_violin_de_madera_de_arce_encan":"Mágico","n246_acordeon_de_fuelles_de_arcoiri":"Mega raro","n246_caja_de_musica_mecanica_de_bai":"Legendario","n246_campanas_de_viento_de_cristal_":"Mágico","n246_pandereta_de_cascabeles_de_oro":"Súper raro","n246_organo_de_tubos_de_madera_anti":"Ultra legendario","n246_gabinete_arcade_neon_mitopia":"Legendario","n246_holo_acuario_de_peces_de_luz":"Ultra raro","n246_audifonos_orejitas_neon":"Mágico","n246_patineta_flotante_cometa":"Mágico","n246_camara_instantanea_estrellada":"Mega raro","n246_lampara_de_lava_cosmica":"Súper raro","n246_mayordomo_esfera_bip":"Legendario","n246_ventana_a_otros_mundos":"Ultra legendario","n246_reloj_holo_de_pulsera":"Mega raro","n246_scooter_burbuja":"Mágico","n246_invernadero_huevo_de_cristal":"Legendario","n246_fuente_de_los_deseos_tortuga_a":"Ultra raro","n246_hamaca_hoja_de_platano":"Mágico","n246_columpio_luna_creciente":"Mágico","n246_regadera_elefantito_de_cobre":"Súper raro","n246_bonsai_de_cristal_estelar":"Legendario","n246_farolitos_diente_de_leon":"Mega raro","n246_estanque_koi_nube":"Mágico","n246_casita_para_pajaros_castillo":"Mega raro","n246_arco_de_glicinas_encantado":"Ultra legendario","n246_altar_de_cempasuchil_y_velas":"Legendario","n246_arbol_de_navidad_de_cristal_co":"Ultra legendario","n246_linterna_dragon_de_ano_nuevo_l":"Mágico","n246_caldero_de_calabaza_burbujeant":"Mega raro","n246_globo_de_nieve_aldea_de_cabana":"Mágico","n246_carta_grulla_de_san_valentin":"Súper raro","n246_sombrilla_de_playa_concha":"Mega raro","n246_carroza_de_petalos_de_primaver":"Legendario","n246_pastel_del_aniversario_de_mito":"Ultra raro","n246_reloj_de_medianoche_de_ano_nue":"Mágico","n246_espejo_del_eclipse":"Único","n246_cetro_de_la_llama_eterna":"Único","n246_esfera_de_aurora_cautiva":"Único","n246_astrolabio_de_la_estrella_prim":"Único","n246_huevo_del_ave_del_alba":"Único","n246_velero_volador_de_nubes":"Ultra legendario","n246_organo_de_burbujas":"Ultra legendario","n246_estatua_de_marmol_viva":"Ultra legendario","n246_biombo_de_laca_de_las_nueve_ti":"Ultra legendario","n246_planetario_de_bolsillo":"Ultra legendario"};
(function(){
var QUITA244={"corona":50500,"corona_cristal":20000,"tiara":10500,"bruja":52500,"fiesta":4500,"charro":315000,"pirata":56500,"vikingo":325000,"astronauta":20000,"gorra":4500,"lana":7000,"mono":4000,"cempasuchil":6500,"halo":53500,"cuernitos":6500,"chef":10500,"copa":57000,"audifonos":10000,"penacho":60000,"kabuto":780000,"conejo":4500,"hongo":6500,"laurel":20000,"orbital_holo":53000,"orbital_bio":15000,"orbital_origami":6500,"orbital_cuarzo":23500,"orbital_cromo":9000,"orbital_pixel":4000,"orbital_nebula":150000,"orbital_solar":15000,"orbital_glaseado":3500,"orbital_glitch":51500,"gatito_holo":47000,"gatito_bio":25000,"gatito_origami":4000,"gatito_cuarzo":14000,"gatito_cromo":9500,"gatito_pixel":4000,"gatito_nebula":48000,"gatito_solar":15500,"gatito_glaseado":4000,"gatito_glitch":53500,"boina_holo":47000,"boina_bio":9000,"boina_origami":3500,"boina_cuarzo":15000,"boina_cromo":9000,"boina_pixel":4000,"boina_nebula":50000,"boina_solar":6000,"boina_glaseado":4000,"boina_glitch":46000,"petalos_holo":320000,"petalos_bio":24000,"petalos_origami":6500,"petalos_cuarzo":24500,"petalos_cromo":25000,"petalos_pixel":4000,"petalos_nebula":150000,"petalos_solar":16000,"petalos_glaseado":4500,"petalos_glitch":50500,"nube_holo":150000,"nube_bio":25000,"nube_origami":7000,"nube_cuarzo":14500,"nube_cromo":24500,"nube_pixel":4500,"nube_nebula":150000,"nube_solar":10000,"nube_glaseado":4500,"nube_glitch":330000,"antenas_holo":340000,"antenas_bio":14500,"antenas_origami":4000,"antenas_cuarzo":14500,"antenas_cromo":24500,"antenas_pixel":4500,"antenas_nebula":310000,"antenas_solar":25000,"antenas_glaseado":4500,"antenas_glitch":47000,"espiral_holo":51500,"espiral_bio":23000,"espiral_origami":7000,"espiral_cuarzo":14500,"espiral_cromo":9500,"espiral_pixel":4000,"espiral_nebula":49500,"espiral_solar":10000,"espiral_glaseado":3500,"espiral_glitch":49500,"astas_holo":50000,"astas_bio":9000,"astas_origami":6500,"astas_cuarzo":25000,"astas_cromo":15000,"astas_pixel":4000,"astas_nebula":315000,"astas_solar":25500,"astas_glaseado":3500,"astas_glitch":51500,"dino_holo":53000,"dino_bio":15000,"dino_origami":7000,"dino_cuarzo":9000,"dino_cromo":14500,"dino_pixel":4500,"dino_nebula":150000,"dino_solar":25000,"dino_glaseado":4000,"dino_glitch":53000,"hexhalo_holo":48000,"hexhalo_bio":24000,"hexhalo_origami":4000,"hexhalo_cuarzo":24000,"hexhalo_cromo":25000,"hexhalo_pixel":4000,"hexhalo_nebula":47500,"hexhalo_solar":16000,"hexhalo_glaseado":4000,"hexhalo_glitch":345000,"bellota":130000,"gorro_navidad":130000,"astas_reno":130000,"corona_primavera":130000,"corona_cempasuchil":130000,"sombrero_playa":130000,"r_farolito_farol":6000,"r_farolito_coralino":15500,"r_farolito_escarcha":15000,"r_farolito_gelatina":6500,"r_farolito_hada":15000,"r_farolito_ocaso":6000,"r_farolito_cobre":6000,"r_farolito_laca":10000,"r_farolito_orbital":56500,"r_farolito_prismatico":49500,"r_caracolas_farol":6000,"r_caracolas_coralino":10000,"r_caracolas_escarcha":15500,"r_caracolas_gelatina":16000,"r_caracolas_hada":9500,"r_caracolas_ocaso":15500,"r_caracolas_cobre":6000,"r_caracolas_laca":15000,"r_caracolas_orbital":21000,"r_caracolas_prismatico":51000,"r_copoalto_farol":25000,"r_copoalto_coralino":16000,"r_copoalto_escarcha":6000,"r_copoalto_gelatina":6000,"r_copoalto_hada":24000,"r_copoalto_ocaso":16000,"r_copoalto_cobre":6500,"r_copoalto_laca":25000,"r_copoalto_orbital":47000,"r_copoalto_prismatico":47000,"r_gelatinita_farol":6000,"r_gelatinita_coralino":6000,"r_gelatinita_escarcha":6000,"r_gelatinita_gelatina":10000,"r_gelatinita_hada":9500,"r_gelatinita_ocaso":6000,"r_gelatinita_cobre":16000,"r_gelatinita_laca":9500,"r_gelatinita_orbital":21000,"r_gelatinita_prismatico":48000,"r_alahada_farol":15500,"r_alahada_coralino":15500,"r_alahada_escarcha":15000,"r_alahada_gelatina":16000,"r_alahada_hada":6000,"r_alahada_ocaso":6000,"r_alahada_cobre":6000,"r_alahada_laca":10000,"r_alahada_orbital":55500,"r_alahada_prismatico":49000,"r_solponiente_farol":25000,"r_solponiente_coralino":9500,"r_solponiente_escarcha":9500,"r_solponiente_gelatina":6000,"r_solponiente_hada":24500,"r_solponiente_ocaso":15000,"r_solponiente_cobre":10000,"r_solponiente_laca":15500,"r_solponiente_orbital":48000,"r_solponiente_prismatico":325000,"r_chistera_farol":9500,"r_chistera_coralino":15000,"r_chistera_escarcha":6000,"r_chistera_gelatina":6000,"r_chistera_hada":6000,"r_chistera_ocaso":9500,"r_chistera_cobre":10500,"r_chistera_laca":9500,"r_chistera_orbital":57000,"r_chistera_prismatico":150000,"r_orejasluz_farol":25000,"r_orejasluz_coralino":10000,"r_orejasluz_escarcha":16000,"r_orejasluz_gelatina":16000,"r_orejasluz_hada":9500,"r_orejasluz_ocaso":15000,"r_orejasluz_cobre":16000,"r_orejasluz_laca":9500,"r_orejasluz_orbital":47000,"r_orejasluz_prismatico":50500,"r_cascoorbital_farol":6000,"r_cascoorbital_coralino":10000,"r_cascoorbital_escarcha":6000,"r_cascoorbital_gelatina":10500,"r_cascoorbital_hada":6000,"r_cascoorbital_ocaso":9500,"r_cascoorbital_cobre":10000,"r_cascoorbital_laca":24500,"r_cascoorbital_orbital":55000,"r_cascoorbital_prismatico":52000,"r_turbante_farol":9500,"r_turbante_coralino":10000,"r_turbante_escarcha":6000,"r_turbante_gelatina":6000,"r_turbante_hada":24000,"r_turbante_ocaso":25000,"r_turbante_cobre":16500,"r_turbante_laca":15500,"r_turbante_orbital":52500,"r_turbante_prismatico":150000,"q_faroles":20000,"q_violeta":20000,"q_cupula":20000,"q_caracolas":60000,"q_turquesa":20000,"q_desfiladero":20000,"q_escarcha":60000,"q_gelatina":20000,"q_ocaso":60000,"q_bodega":20000,"q_cumple":2000,"u_corona_arbol":1805000,"u_tiara_40":1655000,"gorro_santa":60000,"gorro_duende":60000,"adv01":120000,"adv04":120000,"adv10":125000,"adv13":125000,"adv19":120000,"adv22":120000,"advFull":200000,"cal001":4000,"cal006":10500,"cal010":250000,"cal011":6500,"cal012":6000,"cal018":4000,"cal025":7000,"cal026":52000,"cal027":16500,"cal031":6000,"cal037":6000,"cal040":7000,"cal047":4000,"cal050":4000,"cal055":10000,"cal061":11000,"cal062":315000,"cal067":290000,"cal071":10500,"cal073":52500,"cal078":6500,"cal081":4500,"cal083":10500,"cal085":23000,"cal092":10000,"cal093":4500,"cal097":4000,"cal104":3500,"cal115":24000,"cal124":22500,"cal128":22000,"cal138":15000,"cal139":11000,"cal143":4000,"cal147":15500,"cal150":6000,"cal151":6500,"cal153":55500,"cal167":145000,"cal170":4000,"cal178":50500,"cal184":16000,"cal188":7000,"cal199":6000,"cal200":58000,"cal203":51500,"cal209":4500,"cal211":4500,"cal213":4000,"cal219":23500,"cal221":14500,"cal224":6500,"cal232":7000,"cal244":4000,"cal245":6000,"cal248":15500,"cal250":9500,"cal251":325000,"cal253":23500,"cal258":340000,"cal260":11000,"cal262":4000,"cal263":48000,"cal267":15000,"cal273":10000,"cal282":14500,"cal284":10500,"cal287":22500,"cal294":22000,"cal295":24500,"cal299":24500,"cal310":14500,"cal322":305000,"cal323":9500,"cal325":4000,"cal328":6500,"cal329":6000,"cal337":655000,"cal338":4000,"cal342":9000,"cal344":6000,"cal351":4500,"cal354":7000,"cal356":53500,"cal360":4000,"cal361":14000,"cal364":14500,"cal367":4000,"cal369":310000,"cal371":22000,"cal374":4500,"cal377":4000,"cal378":21500,"cal382":7000,"cal400":23000,"cal402":6500,"cal411":11000,"cal421":10000,"cal430":57000,"cal431":50500,"cal434":14500,"cal436":275000,"cal437":10500,"cal439":6000,"cal444":14000,"cal448":150000,"cal452":4000,"cal453":7000,"cal457":10500,"cal458":52000,"cal459":3500,"cal467":150000,"cal472":345000,"cal474":23000,"cal482":6500,"cal498":4500,"cal501":25000,"cal503":4000,"cal508":6500,"cal512":55500,"cal518":335000,"cal520":4500,"cal521":4000,"cal532":4500,"cal533":50500,"cal536":52500,"cal541":52000,"cal545":3500,"cal551":3500,"cal552":330000,"cal554":25000,"cal567":53000,"cal571":9000,"cal575":10000,"cal576":58000,"cal580":9000,"cal588":4000,"cal590":4000,"cal591":23500,"cal602":14000,"cal605":10500,"cal611":11000,"cal613":10500,"cal615":53000,"cal617":4000,"cal618":53500,"cal620":6000,"cal627":15500,"cal630":4500,"cal631":23000,"cal644":6500,"cal651":4000,"cal655":6500,"cal664":3500,"cal671":56000,"cal678":150000,"cal681":10500,"cal693":51500,"cal696":52500,"cal702":15000,"cal707":145000,"cal710":4000,"cal719":4000,"cal727":16000,"cal729":6500,"cal743":15000,"cal747":21500,"cal748":14500,"cal760":6000,"cal761":4000,"cal765":3500,"cal773":4500,"cal775":4000,"cal776":660000,"cal780":4500,"cal783":7000,"cal785":16500,"cal798":11000,"cal799":280000,"cal803":55000,"cal805":10500,"cal807":6500,"cal810":14500,"cal811":59000,"cal812":6500,"cal814":150000,"cal818":23500,"cal822":10500,"cal823":14000,"cal824":47000,"cal828":21500,"cal833":4000,"cal842":6500,"cal843":24500,"cal846":4500,"cal855":14500,"cal856":11000,"cal857":10000,"cal858":9000,"nv_corona_nochebuena":150000,"nv_gorro_terciopelo":775000,"nv_diadema_luces":48000,"nv_astas_doradas":145000,"hw_sombrero_luna":20000,"hw_gorro_calabaza":15000,"redondos":4000,"sol":3500,"lcorazon":3500,"lestrella":3500,"monoculo":10000,"antifaz":3500,"parche":4000,"visor":20000,"buceo":7000,"esqui":10500,"bigote":3500,"pintura":4000,"catrina":60000,"luchador":21000,"visor_holo":24500,"visor_bio":6000,"visor_origami":4000,"visor_cuarzo":10000,"visor_cromo":6000,"visor_pixel":4500,"visor_nebula":23500,"visor_solar":16500,"visor_glaseado":4000,"visor_glitch":9500,"gota_holo":14500,"gota_bio":10000,"gota_origami":4000,"gota_cuarzo":6000,"gota_cromo":6000,"gota_pixel":4000,"gota_nebula":24500,"gota_solar":3500,"gota_glaseado":4000,"gota_glitch":9500,"fugaz_holo":9000,"fugaz_bio":25000,"fugaz_origami":4000,"fugaz_cuarzo":10000,"fugaz_cromo":10000,"fugaz_pixel":4500,"fugaz_nebula":25000,"fugaz_solar":6000,"fugaz_glaseado":4000,"fugaz_glitch":15500,"engranes_holo":24000,"engranes_bio":10000,"engranes_origami":4000,"engranes_cuarzo":9500,"engranes_cromo":10000,"engranes_pixel":4000,"engranes_nebula":23500,"engranes_solar":6500,"engranes_glaseado":4000,"engranes_glitch":24500,"corazones_holo":24500,"corazones_bio":16000,"corazones_origami":4000,"corazones_cuarzo":16000,"corazones_cromo":16000,"corazones_pixel":4000,"corazones_nebula":24000,"corazones_solar":6000,"corazones_glaseado":4500,"corazones_glitch":9500,"kitsune_holo":14000,"kitsune_bio":6000,"kitsune_origami":3500,"kitsune_cuarzo":10000,"kitsune_cromo":6000,"kitsune_pixel":4500,"kitsune_nebula":13500,"kitsune_solar":6000,"kitsune_glaseado":4000,"kitsune_glitch":15500,"pegatinas_holo":23500,"pegatinas_bio":6000,"pegatinas_origami":4000,"pegatinas_cuarzo":15500,"pegatinas_cromo":6500,"pegatinas_pixel":4000,"pegatinas_nebula":25000,"pegatinas_solar":6000,"pegatinas_glaseado":3500,"pegatinas_glitch":9500,"lentes_pina":130000,"r_antifazala_farol":10500,"r_antifazala_coralino":10500,"r_antifazala_escarcha":10000,"r_antifazala_gelatina":3500,"r_antifazala_hada":6000,"r_antifazala_ocaso":10500,"r_antifazala_cobre":4000,"r_antifazala_laca":6000,"r_antifazala_orbital":6000,"r_antifazala_prismatico":22500,"r_gafasburbuja_farol":16500,"r_gafasburbuja_coralino":6500,"r_gafasburbuja_escarcha":6500,"r_gafasburbuja_gelatina":4500,"r_gafasburbuja_hada":6000,"r_gafasburbuja_ocaso":3500,"r_gafasburbuja_cobre":4000,"r_gafasburbuja_laca":6000,"r_gafasburbuja_orbital":10000,"r_gafasburbuja_prismatico":24500,"r_lentesocaso_farol":6000,"r_lentesocaso_coralino":6500,"r_lentesocaso_escarcha":10500,"r_lentesocaso_gelatina":4000,"r_lentesocaso_hada":3500,"r_lentesocaso_ocaso":6000,"r_lentesocaso_cobre":4500,"r_lentesocaso_laca":10500,"r_lentesocaso_orbital":16000,"r_lentesocaso_prismatico":22500,"r_monoculofaro_farol":10500,"r_monoculofaro_coralino":11000,"r_monoculofaro_escarcha":3500,"r_monoculofaro_gelatina":4000,"r_monoculofaro_hada":16500,"r_monoculofaro_ocaso":16500,"r_monoculofaro_cobre":3500,"r_monoculofaro_laca":10500,"r_monoculofaro_orbital":15500,"r_monoculofaro_prismatico":24000,"r_velo_farol":6500,"r_velo_coralino":10500,"r_velo_escarcha":6500,"r_velo_gelatina":3500,"r_velo_hada":16000,"r_velo_ocaso":6500,"r_velo_cobre":4500,"r_velo_laca":10500,"r_velo_orbital":6500,"r_velo_prismatico":23500,"r_pinturaestrellas_farol":6000,"r_pinturaestrellas_coralino":3500,"r_pinturaestrellas_escarcha":6500,"r_pinturaestrellas_gelatina":4000,"r_pinturaestrellas_hada":16000,"r_pinturaestrellas_ocaso":10500,"r_pinturaestrellas_cobre":4000,"r_pinturaestrellas_laca":6000,"r_pinturaestrellas_orbital":10000,"r_pinturaestrellas_prismatico":24500,"r_visorcalor_farol":16500,"r_visorcalor_coralino":6500,"r_visorcalor_escarcha":10500,"r_visorcalor_gelatina":3500,"r_visorcalor_hada":6500,"r_visorcalor_ocaso":6000,"r_visorcalor_cobre":4500,"r_visorcalor_laca":6000,"r_visorcalor_orbital":16000,"r_visorcalor_prismatico":13500,"q_bruma":60000,"q_arcoiris":20000,"q_estanque":60000,"u_antifaz_nebula":1825000,"adv05":120000,"adv15":120000,"cal015":6000,"cal024":6500,"cal028":11000,"cal032":4000,"cal058":4500,"cal098":4000,"cal120":600000,"cal125":4500,"cal130":275000,"cal156":25000,"cal159":850000,"cal175":4000,"cal179":4000,"cal186":6500,"cal192":23500,"cal202":250000,"cal208":52500,"cal215":22000,"cal220":875000,"cal227":16000,"cal229":10000,"cal239":4000,"cal254":335000,"cal276":6000,"cal277":16000,"cal305":3500,"cal306":23500,"cal313":23500,"cal316":4000,"cal324":9000,"cal332":6000,"cal334":150000,"cal352":6000,"cal363":6000,"cal365":7000,"cal379":53500,"cal393":46000,"cal394":10000,"cal401":16500,"cal414":15500,"cal417":15000,"cal419":23500,"cal423":4000,"cal438":4000,"cal442":4000,"cal445":10000,"cal447":50500,"cal463":11000,"cal466":4000,"cal479":4000,"cal481":22000,"cal494":4500,"cal495":23500,"cal497":15500,"cal499":52500,"cal516":145000,"cal517":16000,"cal523":15500,"cal543":9500,"cal562":54500,"cal566":47000,"cal577":6000,"cal583":4000,"cal584":50500,"cal596":9000,"cal637":3500,"cal639":57000,"cal643":4000,"cal646":24500,"cal657":10000,"cal670":4000,"cal677":4000,"cal680":9500,"cal682":51500,"cal688":15000,"cal723":9500,"cal724":4000,"cal732":4000,"cal740":55500,"cal755":11000,"cal758":4000,"cal781":10000,"cal787":14000,"cal797":7000,"cal801":345000,"cal802":22500,"cal817":57000,"cal820":52000,"cal826":4000,"cal831":4500,"cal844":11000,"nv_lentes_copo":250000,"hw_antifaz_luna":9000,"corbatin":4000,"corbata":4000,"bufanda":4500,"bufanda_arcoiris":16500,"perlas":6500,"jade":15000,"medallon":20000,"cascabel":4000,"paliacate":4000,"picos":6500,"gargantilla":6500,"lei":4000,"gola":54500,"luna":16500,"colmillos":7000,"orbitas_holo":14500,"orbitas_bio":6000,"orbitas_origami":4000,"orbitas_cuarzo":6000,"orbitas_cromo":6000,"orbitas_pixel":4000,"orbitas_nebula":14000,"orbitas_solar":4000,"orbitas_glaseado":4000,"orbitas_glitch":6000,"burbuja_holo":9000,"burbuja_bio":16000,"burbuja_origami":3500,"burbuja_cuarzo":15500,"burbuja_cromo":6000,"burbuja_pixel":4000,"burbuja_nebula":25000,"burbuja_solar":4000,"burbuja_glaseado":3500,"burbuja_glitch":24500,"gola_holo":15000,"gola_bio":16000,"gola_origami":3500,"gola_cuarzo":9500,"gola_cromo":16000,"gola_pixel":4500,"gola_nebula":24000,"gola_solar":4000,"gola_glaseado":4500,"gola_glitch":15500,"infinito_holo":9500,"infinito_bio":6000,"infinito_origami":4000,"infinito_cuarzo":10000,"infinito_cromo":6000,"infinito_pixel":4500,"infinito_nebula":14500,"infinito_solar":3500,"infinito_glaseado":4500,"infinito_glitch":15000,"colgante_holo":6000,"colgante_bio":6000,"colgante_origami":4000,"colgante_cuarzo":16500,"colgante_cromo":6500,"colgante_pixel":4500,"colgante_nebula":9000,"colgante_solar":4500,"colgante_glaseado":4000,"colgante_glitch":16000,"capelina_holo":25000,"capelina_bio":6000,"capelina_origami":4000,"capelina_cuarzo":10000,"capelina_cromo":6000,"capelina_pixel":3500,"capelina_nebula":14000,"capelina_solar":4000,"capelina_glaseado":4000,"capelina_glitch":24500,"estrellas_holo":9500,"estrellas_bio":16500,"estrellas_origami":4000,"estrellas_cuarzo":10000,"estrellas_cromo":10500,"estrellas_pixel":4000,"estrellas_nebula":9000,"estrellas_solar":4000,"estrellas_glaseado":4000,"estrellas_glitch":25000,"bufanda_otono":130000,"papel_picado":130000,"r_collarperlas2_farol":3500,"r_collarperlas2_coralino":3500,"r_collarperlas2_escarcha":6500,"r_collarperlas2_gelatina":4500,"r_collarperlas2_hada":3500,"r_collarperlas2_ocaso":6500,"r_collarperlas2_cobre":4000,"r_collarperlas2_laca":6500,"r_collarperlas2_orbital":6000,"r_collarperlas2_prismatico":9500,"r_bufandafarol_farol":11000,"r_bufandafarol_coralino":6500,"r_bufandafarol_escarcha":16500,"r_bufandafarol_gelatina":4500,"r_bufandafarol_hada":6500,"r_bufandafarol_ocaso":11000,"r_bufandafarol_cobre":4000,"r_bufandafarol_laca":6500,"r_bufandafarol_orbital":10000,"r_bufandafarol_prismatico":24500,"r_golaescarcha_farol":10500,"r_golaescarcha_coralino":3500,"r_golaescarcha_escarcha":3500,"r_golaescarcha_gelatina":4500,"r_golaescarcha_hada":6500,"r_golaescarcha_ocaso":6500,"r_golaescarcha_cobre":4000,"r_golaescarcha_laca":10500,"r_golaescarcha_orbital":6000,"r_golaescarcha_prismatico":24500,"r_medallonsol_farol":6500,"r_medallonsol_coralino":6000,"r_medallonsol_escarcha":6500,"r_medallonsol_gelatina":4000,"r_medallonsol_hada":3500,"r_medallonsol_ocaso":10500,"r_medallonsol_cobre":3500,"r_medallonsol_laca":10500,"r_medallonsol_orbital":16500,"r_medallonsol_prismatico":15000,"r_corbatagear_farol":3500,"r_corbatagear_coralino":6500,"r_corbatagear_escarcha":6500,"r_corbatagear_gelatina":4000,"r_corbatagear_hada":10000,"r_corbatagear_ocaso":6500,"r_corbatagear_cobre":3500,"r_corbatagear_laca":6500,"r_corbatagear_orbital":10000,"r_corbatagear_prismatico":24500,"r_lazocaramelo_farol":6500,"r_lazocaramelo_coralino":6500,"r_lazocaramelo_escarcha":6000,"r_lazocaramelo_gelatina":4000,"r_lazocaramelo_hada":6000,"r_lazocaramelo_ocaso":3500,"r_lazocaramelo_cobre":4500,"r_lazocaramelo_laca":3500,"r_lazocaramelo_orbital":6000,"r_lazocaramelo_prismatico":14500,"r_amuletoestelar_farol":10500,"r_amuletoestelar_coralino":6500,"r_amuletoestelar_escarcha":6000,"r_amuletoestelar_gelatina":4000,"r_amuletoestelar_hada":6500,"r_amuletoestelar_ocaso":10500,"r_amuletoestelar_cobre":3500,"r_amuletoestelar_laca":10000,"r_amuletoestelar_orbital":6000,"r_amuletoestelar_prismatico":24500,"q_coralina":60000,"q_feria":60000,"u_corazon_cometa":2290000,"u_collar_estaciones":1605000,"adv02":120000,"adv11":120000,"adv17":125000,"cal002":6000,"cal007":21000,"cal008":4500,"cal014":15500,"cal017":6500,"cal019":9500,"cal029":4000,"cal036":4000,"cal039":22500,"cal042":6500,"cal045":6500,"cal051":14000,"cal052":4000,"cal068":3500,"cal074":54500,"cal077":14000,"cal087":280000,"cal103":4500,"cal111":4000,"cal116":6500,"cal119":47000,"cal121":4000,"cal127":265000,"cal137":7000,"cal144":22000,"cal145":4500,"cal158":4000,"cal163":11000,"cal166":4500,"cal169":6500,"cal172":10000,"cal185":51500,"cal187":48000,"cal194":4000,"cal195":6000,"cal198":10500,"cal201":6000,"cal205":56000,"cal216":52000,"cal225":25000,"cal228":6000,"cal231":6000,"cal236":15000,"cal237":6000,"cal242":23500,"cal252":21000,"cal256":4000,"cal261":22500,"cal264":50500,"cal266":145000,"cal286":4500,"cal289":56000,"cal291":15000,"cal300":4000,"cal303":15000,"cal308":10000,"cal346":10000,"cal348":6500,"cal362":51500,"cal368":9000,"cal372":4000,"cal383":145000,"cal384":6000,"cal385":4500,"cal387":3500,"cal391":9500,"cal392":4000,"cal396":49500,"cal398":6500,"cal406":7000,"cal408":6000,"cal412":52500,"cal416":16000,"cal418":3500,"cal420":7000,"cal429":15500,"cal443":10500,"cal446":4500,"cal456":21000,"cal462":4000,"cal468":6000,"cal470":47000,"cal476":22000,"cal477":56500,"cal483":3500,"cal484":21500,"cal488":3500,"cal489":4000,"cal496":3500,"cal506":4000,"cal514":6000,"cal530":3500,"cal531":52000,"cal535":3500,"cal540":4500,"cal542":4000,"cal546":4000,"cal548":4000,"cal556":9500,"cal558":4000,"cal561":21000,"cal565":4000,"cal568":55000,"cal569":4000,"cal572":300000,"cal606":4000,"cal607":11000,"cal614":3500,"cal624":295000,"cal629":10500,"cal635":4500,"cal648":6000,"cal665":10000,"cal666":4500,"cal668":9500,"cal672":4000,"cal674":25000,"cal686":7000,"cal697":625000,"cal699":14500,"cal700":9500,"cal701":11000,"cal712":14500,"cal718":24500,"cal725":13500,"cal728":21000,"cal762":25500,"cal766":4000,"cal784":4000,"cal789":49500,"cal790":6000,"cal793":4000,"cal794":15000,"cal800":6500,"cal825":4000,"cal827":15500,"cal837":9000,"cal840":4000,"cal847":4000,"cal849":10500,"cal850":6500,"nv_bufanda_rombos":48000,"nv_collar_cascabeles":300000,"mochila":4000,"tanque":3500,"nubemochila_holo":150000,"nubemochila_bio":340000,"nubemochila_origami":6500,"nubemochila_cuarzo":46000,"nubemochila_cromo":51500,"nubemochila_pixel":10500,"nubemochila_nebula":145000,"nubemochila_solar":25500,"nubemochila_glaseado":6000,"nubemochila_glitch":285000,"propulsores_holo":150000,"propulsores_bio":345000,"propulsores_origami":6500,"propulsores_cuarzo":48000,"propulsores_cromo":51500,"propulsores_pixel":6500,"propulsores_nebula":885000,"propulsores_solar":14500,"propulsores_glaseado":6000,"propulsores_glitch":300000,"r_mochilafarol_farol":50500,"r_mochilafarol_coralino":15000,"r_mochilafarol_escarcha":52500,"r_mochilafarol_gelatina":24500,"r_mochilafarol_hada":52500,"r_mochilafarol_ocaso":56000,"r_mochilafarol_cobre":15500,"r_mochilafarol_laca":56500,"r_mochilafarol_orbital":45000,"r_mochilafarol_prismatico":275000,"q_doradas":20000,"adv06":125000,"adv23":120000,"cal059":23000,"cal072":7000,"cal086":16000,"cal140":4500,"cal154":325000,"cal161":4000,"cal189":10000,"cal196":56500,"cal197":9500,"cal206":800000,"cal235":11000,"cal249":21500,"cal265":4000,"cal312":6000,"cal318":10500,"cal366":6000,"cal373":4000,"cal409":315000,"cal464":9000,"cal586":14000,"cal587":10500,"cal592":22500,"cal638":14000,"cal739":6000,"cal751":14500,"cal764":10000,"cal806":3500,"cal816":3500,"cal835":6000,"espada":4500,"tridente":60000,"globo":4000,"paleta":3500,"helado":4000,"girasol":3500,"farol":4000,"guitarra":21500,"pelota":3500,"antorcha":60000,"orbe":51500,"cometa_holo":14500,"cometa_bio":9500,"cometa_origami":4000,"cometa_cuarzo":9500,"cometa_cromo":10000,"cometa_pixel":4000,"cometa_nebula":24500,"cometa_solar":6000,"cometa_glaseado":4000,"cometa_glitch":23500,"globoestrella_holo":25000,"globoestrella_bio":9500,"globoestrella_origami":3500,"globoestrella_cuarzo":25500,"globoestrella_cromo":10000,"globoestrella_pixel":4500,"globoestrella_nebula":14000,"globoestrella_solar":6500,"globoestrella_glaseado":4000,"globoestrella_glitch":24000,"medusa_holo":9000,"medusa_bio":9500,"medusa_origami":3500,"medusa_cuarzo":24500,"medusa_cromo":10000,"medusa_pixel":4000,"medusa_nebula":25000,"medusa_solar":6000,"medusa_glaseado":4000,"medusa_glitch":15000,"espiralpaleta_holo":24000,"espiralpaleta_bio":6000,"espiralpaleta_origami":4000,"espiralpaleta_cuarzo":24500,"espiralpaleta_cromo":16000,"espiralpaleta_pixel":4500,"espiralpaleta_nebula":24000,"espiralpaleta_solar":6000,"espiralpaleta_glaseado":4000,"espiralpaleta_glitch":9500,"escudopetalo_holo":9000,"escudopetalo_bio":6000,"escudopetalo_origami":4000,"escudopetalo_cuarzo":6000,"escudopetalo_cromo":6000,"escudopetalo_pixel":4000,"escudopetalo_nebula":24500,"escudopetalo_solar":16000,"escudopetalo_glaseado":4000,"escudopetalo_glitch":14500,"cetroluna_holo":23000,"cetroluna_bio":9500,"cetroluna_origami":3500,"cetroluna_cuarzo":24500,"cetroluna_cromo":10000,"cetroluna_pixel":4000,"cetroluna_nebula":24500,"cetroluna_solar":10500,"cetroluna_glaseado":4000,"cetroluna_glitch":14500,"tetera_holo":24000,"tetera_bio":9500,"tetera_origami":4000,"tetera_cuarzo":9500,"tetera_cromo":10000,"tetera_pixel":4000,"tetera_nebula":22500,"tetera_solar":6000,"tetera_glaseado":4000,"tetera_glitch":9000,"planetita_holo":24500,"planetita_bio":15500,"planetita_origami":4000,"planetita_cuarzo":15500,"planetita_cromo":16000,"planetita_pixel":3500,"planetita_nebula":14000,"planetita_solar":10500,"planetita_glaseado":4500,"planetita_glitch":9500,"farol_lunar":130000,"r_farolmano_farol":6000,"r_farolmano_coralino":10500,"r_farolmano_escarcha":6000,"r_farolmano_gelatina":6500,"r_farolmano_hada":6000,"r_farolmano_ocaso":10000,"r_farolmano_cobre":6000,"r_farolmano_laca":6000,"r_farolmano_orbital":24500,"r_farolmano_prismatico":22000,"r_caracolmano_farol":3500,"r_caracolmano_coralino":6500,"r_caracolmano_escarcha":10000,"r_caracolmano_gelatina":6500,"r_caracolmano_hada":10000,"r_caracolmano_ocaso":6000,"r_caracolmano_cobre":6000,"r_caracolmano_laca":6000,"r_caracolmano_orbital":15500,"r_caracolmano_prismatico":22000,"r_heladomano_farol":6000,"r_heladomano_coralino":16500,"r_heladomano_escarcha":6000,"r_heladomano_gelatina":10500,"r_heladomano_hada":16000,"r_heladomano_ocaso":6000,"r_heladomano_cobre":3500,"r_heladomano_laca":6000,"r_heladomano_orbital":6000,"r_heladomano_prismatico":24500,"r_gelatinamano_farol":6000,"r_gelatinamano_coralino":6000,"r_gelatinamano_escarcha":6000,"r_gelatinamano_gelatina":10500,"r_gelatinamano_hada":6500,"r_gelatinamano_ocaso":10500,"r_gelatinamano_cobre":11000,"r_gelatinamano_laca":10500,"r_gelatinamano_orbital":16000,"r_gelatinamano_prismatico":25000,"r_varitahada_farol":6000,"r_varitahada_coralino":6000,"r_varitahada_escarcha":6500,"r_varitahada_gelatina":10500,"r_varitahada_hada":6000,"r_varitahada_ocaso":16500,"r_varitahada_cobre":10500,"r_varitahada_laca":10500,"r_varitahada_orbital":15500,"r_varitahada_prismatico":22500,"r_abanico_farol":16500,"r_abanico_coralino":6000,"r_abanico_escarcha":16000,"r_abanico_gelatina":10500,"r_abanico_hada":10000,"r_abanico_ocaso":10000,"r_abanico_cobre":6500,"r_abanico_laca":6000,"r_abanico_orbital":10000,"r_abanico_prismatico":23500,"r_llave_farol":10500,"r_llave_coralino":6500,"r_llave_escarcha":10000,"r_llave_gelatina":10500,"r_llave_hada":10000,"r_llave_ocaso":16500,"r_llave_cobre":3500,"r_llave_laca":6000,"r_llave_orbital":6000,"r_llave_prismatico":13500,"r_telescopio_farol":6500,"r_telescopio_coralino":6000,"r_telescopio_escarcha":6500,"r_telescopio_gelatina":11000,"r_telescopio_hada":10000,"r_telescopio_ocaso":10000,"r_telescopio_cobre":3500,"r_telescopio_laca":10000,"r_telescopio_orbital":25000,"r_telescopio_prismatico":23000,"q_puerto":20000,"q_hadas":20000,"u_baculo_alba":1500000,"u_farol_eterno":1555000,"adv03":125000,"adv09":120000,"adv14":125000,"adv20":130000,"cal004":56000,"cal009":4000,"cal023":14500,"cal030":145000,"cal035":290000,"cal041":4000,"cal044":48000,"cal046":45000,"cal048":21500,"cal054":4500,"cal057":4000,"cal060":4000,"cal063":3500,"cal066":20500,"cal075":9500,"cal076":53500,"cal079":7000,"cal082":4000,"cal090":4000,"cal091":55000,"cal100":15000,"cal101":6000,"cal108":24500,"cal110":340000,"cal131":54000,"cal132":9000,"cal134":23500,"cal135":9000,"cal146":21000,"cal148":9500,"cal157":50500,"cal162":145000,"cal168":7000,"cal171":13500,"cal173":16000,"cal177":4000,"cal182":60000,"cal212":14000,"cal214":4000,"cal218":47000,"cal230":24000,"cal238":60000,"cal241":335000,"cal243":3500,"cal246":16500,"cal257":4000,"cal259":15000,"cal275":24000,"cal278":23000,"cal279":13500,"cal283":55500,"cal297":10500,"cal301":10000,"cal302":4500,"cal309":60000,"cal311":4000,"cal317":4000,"cal327":23000,"cal331":6500,"cal336":4000,"cal339":6000,"cal340":58000,"cal341":51500,"cal345":4500,"cal347":4500,"cal353":310000,"cal370":24500,"cal375":4000,"cal397":10500,"cal404":58000,"cal407":3500,"cal413":21000,"cal415":9500,"cal422":14000,"cal428":49500,"cal441":10500,"cal450":6000,"cal451":10500,"cal454":24500,"cal475":6000,"cal485":4000,"cal486":9000,"cal490":54500,"cal492":24500,"cal493":22500,"cal500":4000,"cal505":4000,"cal511":7000,"cal515":23500,"cal522":9000,"cal526":150000,"cal527":22000,"cal528":53500,"cal537":7000,"cal544":23500,"cal547":4500,"cal550":150000,"cal555":14500,"cal557":4000,"cal570":7000,"cal574":9000,"cal582":10500,"cal593":10500,"cal597":52500,"cal603":53500,"cal608":10500,"cal612":9500,"cal623":6500,"cal632":3500,"cal633":10500,"cal641":14500,"cal642":47000,"cal645":9000,"cal647":49000,"cal650":7000,"cal652":10000,"cal653":3500,"cal658":46000,"cal659":6500,"cal660":23000,"cal667":4000,"cal675":4000,"cal676":9000,"cal683":16000,"cal685":3500,"cal691":4000,"cal692":16000,"cal694":320000,"cal695":9500,"cal706":7000,"cal708":53500,"cal709":49000,"cal717":6000,"cal720":7000,"cal721":50500,"cal722":6500,"cal726":6000,"cal731":10000,"cal733":4000,"cal734":10000,"cal741":4000,"cal745":25000,"cal750":4500,"cal753":9500,"cal757":4500,"cal759":3500,"cal768":10000,"cal770":51500,"cal777":4000,"cal782":3500,"cal791":4000,"cal809":22000,"cal813":9000,"cal819":21500,"cal838":25000,"cal853":9500,"cal854":7000,"nv_pinata":150000,"nv_ponche":53000,"nv_farolito":270000,"hw_linterna_calabaza":10000,"botas":4500,"tenis":4000,"patines":6000,"pantuflas":4500,"vaqueras":6500,"aletas":3500,"nieve":3500,"aladas":50500,"plataforma_holo":9500,"plataforma_bio":3500,"plataforma_origami":3500,"plataforma_cuarzo":10500,"plataforma_cromo":3500,"plataforma_pixel":4000,"plataforma_nebula":9500,"plataforma_solar":4000,"plataforma_glaseado":4500,"plataforma_glitch":25500,"alitas_holo":15000,"alitas_bio":10500,"alitas_origami":4500,"alitas_cuarzo":6000,"alitas_cromo":4000,"alitas_pixel":4000,"alitas_nebula":14500,"alitas_solar":4500,"alitas_glaseado":4000,"alitas_glitch":16500,"nubepatin_holo":9500,"nubepatin_bio":10000,"nubepatin_origami":3500,"nubepatin_cuarzo":6000,"nubepatin_cromo":4000,"nubepatin_pixel":4000,"nubepatin_nebula":25000,"nubepatin_solar":4000,"nubepatin_glaseado":3500,"nubepatin_glitch":16000,"conejito_holo":25000,"conejito_bio":16500,"conejito_origami":4500,"conejito_cuarzo":16500,"conejito_cromo":4000,"conejito_pixel":4000,"conejito_nebula":25000,"conejito_solar":3500,"conejito_glaseado":4500,"conejito_glitch":16000,"r_patinesescarcha_farol":4000,"r_patinesescarcha_coralino":4500,"r_patinesescarcha_escarcha":4000,"r_patinesescarcha_gelatina":4000,"r_patinesescarcha_hada":11000,"r_patinesescarcha_ocaso":3500,"r_patinesescarcha_cobre":4000,"r_patinesescarcha_laca":3500,"r_patinesescarcha_orbital":16000,"r_patinesescarcha_prismatico":25000,"r_sandaliasconcha_farol":4000,"r_sandaliasconcha_coralino":4000,"r_sandaliasconcha_escarcha":4000,"r_sandaliasconcha_gelatina":4000,"r_sandaliasconcha_hada":6500,"r_sandaliasconcha_ocaso":4000,"r_sandaliasconcha_cobre":4000,"r_sandaliasconcha_laca":4000,"r_sandaliasconcha_orbital":6000,"r_sandaliasconcha_prismatico":25000,"r_botasvapor_farol":4000,"r_botasvapor_coralino":4500,"r_botasvapor_escarcha":4000,"r_botasvapor_gelatina":4000,"r_botasvapor_hada":6000,"r_botasvapor_ocaso":3500,"r_botasvapor_cobre":3500,"r_botasvapor_laca":4000,"r_botasvapor_orbital":6500,"r_botasvapor_prismatico":23500,"r_zapatosnube_farol":3500,"r_zapatosnube_coralino":4000,"r_zapatosnube_escarcha":3500,"r_zapatosnube_gelatina":3500,"r_zapatosnube_hada":10500,"r_zapatosnube_ocaso":4500,"r_zapatosnube_cobre":4500,"r_zapatosnube_laca":4000,"r_zapatosnube_orbital":10500,"r_zapatosnube_prismatico":9500,"r_botasorbita_farol":4500,"r_botasorbita_coralino":4000,"r_botasorbita_escarcha":4000,"r_botasorbita_gelatina":4000,"r_botasorbita_hada":3500,"r_botasorbita_ocaso":3500,"r_botasorbita_cobre":4000,"r_botasorbita_laca":4000,"r_botasorbita_orbital":6500,"r_botasorbita_prismatico":24000,"u_botas_viento":1840000,"adv08":120000,"adv21":125000,"cal003":52500,"cal005":6000,"cal021":9000,"cal033":56000,"cal038":4000,"cal053":14500,"cal064":24500,"cal065":6000,"cal069":23500,"cal070":13500,"cal080":51500,"cal089":3500,"cal095":23000,"cal099":3500,"cal105":4000,"cal114":6000,"cal117":16000,"cal122":270000,"cal126":4000,"cal129":7000,"cal133":4000,"cal141":52000,"cal149":4000,"cal165":50500,"cal174":4000,"cal176":3500,"cal193":7000,"cal217":46000,"cal222":7000,"cal223":14000,"cal233":10000,"cal240":10000,"cal247":51000,"cal268":54000,"cal271":4000,"cal274":6000,"cal281":10000,"cal285":9500,"cal290":340000,"cal292":10500,"cal298":145000,"cal304":4000,"cal307":4000,"cal315":6500,"cal319":13500,"cal326":56500,"cal350":51000,"cal359":10000,"cal376":46000,"cal405":9500,"cal427":4500,"cal455":10000,"cal461":150000,"cal465":15000,"cal469":52000,"cal478":7000,"cal487":145000,"cal491":6000,"cal502":21500,"cal507":6000,"cal510":765000,"cal519":6000,"cal525":6000,"cal529":6000,"cal538":10500,"cal539":14000,"cal553":14000,"cal560":52500,"cal564":150000,"cal573":11000,"cal578":11000,"cal579":6500,"cal581":4000,"cal585":7000,"cal594":16000,"cal595":4000,"cal598":7000,"cal601":10000,"cal604":22500,"cal610":22500,"cal621":10000,"cal625":58000,"cal634":4000,"cal656":4500,"cal661":16500,"cal662":4000,"cal663":10500,"cal684":54500,"cal689":25000,"cal690":6000,"cal704":4000,"cal705":4000,"cal713":10500,"cal715":9500,"cal730":9500,"cal735":7000,"cal742":335000,"cal754":10000,"cal769":605000,"cal771":10500,"cal774":6000,"cal778":4000,"cal788":15500,"cal792":9000,"cal796":51000,"cal821":4500,"cal829":15500,"cal836":6500,"cal848":6500,"cal852":23500,"nv_botas_peluche":49500,"chispas":16500,"corazones":6500,"estrellas":16000,"fuego":21000,"hielo":55500,"burbujas":3500,"arcoiris":335000,"rayos":46000,"hojas":11000,"notas":10500,"anillos_holo":900000,"anillos_bio":320000,"anillos_origami":6500,"anillos_cuarzo":150000,"anillos_cromo":47000,"anillos_pixel":6000,"anillos_nebula":600000,"anillos_solar":54000,"anillos_glaseado":6000,"anillos_glitch":275000,"prismas_holo":270000,"prismas_bio":49000,"prismas_origami":16000,"prismas_cuarzo":48500,"prismas_cromo":54000,"prismas_pixel":10000,"prismas_nebula":620000,"prismas_solar":54500,"prismas_glaseado":6000,"prismas_glitch":150000,"petalera_holo":145000,"petalera_bio":45000,"petalera_origami":6000,"petalera_cuarzo":45000,"petalera_cromo":50500,"petalera_pixel":6000,"petalera_nebula":900000,"petalera_solar":47000,"petalera_glaseado":10500,"petalera_glitch":280000,"pixeles_holo":900000,"pixeles_bio":50500,"pixeles_origami":10000,"pixeles_cuarzo":150000,"pixeles_cromo":54500,"pixeles_pixel":10500,"pixeles_nebula":640000,"pixeles_solar":51500,"pixeles_glaseado":6500,"pixeles_glitch":260000,"cintas_holo":145000,"cintas_bio":150000,"cintas_origami":6000,"cintas_cuarzo":46000,"cintas_cromo":325000,"cintas_pixel":6500,"cintas_nebula":705000,"cintas_solar":57000,"cintas_glaseado":6000,"cintas_glitch":890000,"constelacion_holo":145000,"constelacion_bio":150000,"constelacion_origami":6000,"constelacion_cuarzo":150000,"constelacion_cromo":52500,"constelacion_pixel":10500,"constelacion_nebula":705000,"constelacion_solar":50500,"constelacion_glaseado":6000,"constelacion_glitch":285000,"r_faroles_farol":50500,"r_faroles_coralino":51500,"r_faroles_escarcha":50500,"r_faroles_gelatina":9500,"r_faroles_hada":330000,"r_faroles_ocaso":45000,"r_faroles_cobre":14500,"r_faroles_laca":54500,"r_faroles_orbital":300000,"r_faroles_prismatico":890000,"r_burbujascoral_farol":49500,"r_burbujascoral_coralino":51500,"r_burbujascoral_escarcha":54500,"r_burbujascoral_gelatina":9500,"r_burbujascoral_hada":54500,"r_burbujascoral_ocaso":56000,"r_burbujascoral_cobre":24000,"r_burbujascoral_laca":49500,"r_burbujascoral_orbital":48500,"r_burbujascoral_prismatico":150000,"r_copos_farol":345000,"r_copos_coralino":53500,"r_copos_escarcha":54000,"r_copos_gelatina":9500,"r_copos_hada":51500,"r_copos_ocaso":54000,"r_copos_cobre":14500,"r_copos_laca":335000,"r_copos_orbital":48500,"r_copos_prismatico":815000,"r_engranes_farol":49500,"r_engranes_coralino":50500,"r_engranes_escarcha":335000,"r_engranes_gelatina":24500,"r_engranes_hada":54500,"r_engranes_ocaso":48000,"r_engranes_cobre":24000,"r_engranes_laca":330000,"r_engranes_orbital":295000,"r_engranes_prismatico":145000,"r_constelacion_farol":48000,"r_constelacion_coralino":52500,"r_constelacion_escarcha":53500,"r_constelacion_gelatina":24500,"r_constelacion_hada":325000,"r_constelacion_ocaso":48000,"r_constelacion_cobre":15000,"r_constelacion_laca":51500,"r_constelacion_orbital":150000,"r_constelacion_prismatico":145000,"q_prisma":60000,"u_aura_eclipse":2120000,"u_aura_fenix":2140000,"aura_set_farol":60000,"aura_set_coralino":60000,"aura_set_escarcha":60000,"aura_set_gelatina":60000,"aura_set_hada":60000,"aura_set_ocaso":60000,"aura_set_cobre":60000,"aura_set_laca":60000,"aura_set_orbital":60000,"aura_set_prismatico":60000,"adv07":125000,"adv16":120000,"adv24":160000,"cal013":150000,"cal034":4500,"cal056":9500,"cal096":6000,"cal102":49500,"cal107":15000,"cal109":4000,"cal112":3500,"cal136":22500,"cal152":4000,"cal155":9500,"cal180":21500,"cal207":6000,"cal210":9500,"cal226":14500,"cal234":50000,"cal255":4000,"cal270":24000,"cal272":340000,"cal314":11000,"cal320":55500,"cal321":4000,"cal330":16500,"cal333":4000,"cal349":3500,"cal380":23500,"cal381":3500,"cal389":16000,"cal399":16500,"cal403":24000,"cal410":6000,"cal424":4000,"cal426":6500,"cal432":150000,"cal433":21500,"cal440":295000,"cal449":3500,"cal509":14000,"cal589":4000,"cal609":6000,"cal616":10500,"cal622":11000,"cal636":145000,"cal673":46000,"cal687":6000,"cal711":25000,"cal714":7000,"cal746":23000,"cal749":6000,"cal756":14500,"cal767":25000,"cal795":11000,"cal808":7000,"cal815":10000,"cal830":49500,"cal832":3500,"cal834":23500,"cal859":7000,"nv_aura_esferas":150000,"aura_caleido15":60000,"aura_paleta15":60000,"camiseta":3500,"marinera":3500,"vestido":6500,"overol":7000,"sudadera":6500,"kimono":21000,"banio":4500,"pijama":4000,"tutu":3500,"chaleco":4000,"impermeable":3500,"futbol":4000,"bata":6500,"hawaiana":4000,"espacial":50500,"pintor":4500,"princesa":53500,"dinohoodie":16500,"smoking":57000,"poncho":6000},ESP244={aria:"nebulo",lanitas:"pompon",tilo:"nebulo"};
var AVS=function(ic,t,tx,r){try{window.MITOPIA_V236.avisa('<i class="ic ic-'+ic+'" aria-hidden="true"></i>',t,tx,r)}catch(e){}};
var CO244=re.L.slice(),PR244={};CO244.forEach(function(o){PR244[o.id]=o.p|0});
/* se quedan los cofres (dibujo de JROV) y los recuerdos; las llaves de dibujo simple se van: el cofre abre al visitar su tierra */
var V244=/^(cof|rec)-/,K244=re.L.filter(function(o){return V244.test(o.id)});re.L.length=0;K244.forEach(function(o){re.L.push(o)});
for(var i244 in re.I)V244.test(i244)||delete re.I[i244];
for(var k244 in Oa)k244!=="rec"&&k244!=="cof"&&delete Oa[k244];
Oa.cof=["Cofres del tesoro","Cada cofre se abre cuando ya visitaste su tierra."];Oa.rec=["Recuerdos","Una postal por cada tierra que ya visitaste."];
ba=function(a){return a.indexOf("her-")===0?!!x:x&&G()&&((G().cosas||{})[a]|0)>0};
var limpia244=function(){if(!x||!c||!c.clasico||!c.owned)return;var t=c.clasico,m=t.m244=t.m244||{},dev=0,n=0,i,k;
  /* accesorios */
  c.owned=c.owned.filter(function(id){if(QUITA244[id]!==void 0){dev+=QUITA244[id];n++;return!1}return!0});
  Array.isArray(c.galeria)&&(c.galeria=c.galeria.filter(function(id){return QUITA244[id]===void 0}));
  for(k in c.cajaFuerte||{})if(k.indexOf("acc:")===0&&QUITA244[k.slice(4)]!==void 0){dev+=QUITA244[k.slice(4)]*(c.cajaFuerte[k]|0);n+=c.cajaFuerte[k]|0;delete c.cajaFuerte[k]}
  var ti=c.tienda;if(ti&&ti.stock)for(k in ti.stock)if(k.indexOf("acc:")===0&&QUITA244[k.slice(4)]!==void 0){dev+=QUITA244[k.slice(4)]*((ti.stock[k]||{}).n|0);n+=(ti.stock[k]||{}).n|0;delete ti.stock[k]}
  /* curiosidades */
  var co=t.cosas||{},dc=0,nc=0;for(k in co)if(!V244.test(k)){var q0=co[k]|0;dc+=(PR244[k]||5e3)*q0;nc+=q0;delete co[k]}
  (t.frutales||[]).forEach(function(f){dc+=PR244[f.id]||16e3;nc++});t.frutales=[];
  t.pegadas=(t.pegadas||[]).filter(function(i){return i.indexOf("rec-")===0});t.jardinDeco=[];delete t.transporte;t.efectos={};
  if(dev||dc){c.coins+=dev+dc;Le();
    dev&&AVS("percha","Accesorios con arte nuevo","En Mitopía ya solo quedan los accesorios dibujados por JROV. Retiramos "+n+" accesorio"+(n===1?"":"s")+" del diseño anterior y te devolvimos lo que costaron.","+"+q(dev)+" MP");
    dc&&AVS("tienda","El Baúl de las Curiosidades cambió","Los juguetes, libros, remedios, herramientas, llaves y demás objetos de dibujo simple se retiraron. Te devolvimos lo que costaron ("+nc+"). Pescar, excavar y cosechar dan su premio sin herramientas, y los cofres se abren al visitar su tierra.","+"+q(dc)+" MP")}
  /* especies que se fueron */
  if(!m.esp){var ya=[];(c.pets||[]).forEach(function(p){ESP244[p.antes]&&ya.push(p.name+" ahora es "+h.esp[p.species][0])});
    m.esp=1;Le();ya.length&&AVS("huella","Tu criatura tiene nueva especie",ya.join(" · ")+". Las especies Aria, Lanitas y Tilo se retiraron de Mitopía; su nombre, sus accesorios y su historia siguen iguales.","")}
  try{window.MITOPIA_V236.muestra()}catch(e){}};
window.MITOPIA_V244={limpia:limpia244,quita:QUITA244,estado:function(){return c}};
var ini244=function(){try{limpia244()}catch(e){}};z.readyState==="loading"?z.addEventListener("DOMContentLoaded",function(){setTimeout(ini244,450)}):setTimeout(ini244,450);
})();
/* v24.4 · piezas de autor de las tierras: 40 objetos nuevos de JROV (familias 7–10) con su capa de efecto que respira.
   Se venden siempre (sin cuenta regresiva) en el puesto de su tierra y se acomodan en el Cuarto. */
(function(){
var MBT=MB243.filter(function(m){return m[5].indexOf("t:")===0});
var ico=function(n){return'<i class="ic ic-'+n+'" aria-hidden="true"></i>'};
var TN=function(t){var v=$tt[t];return t==="isla"?"Centro de Mitopía":typeof v=="string"?v:v&&v[0]||t};
var RZC={"Súper raro":"sr","Mega raro":"mr","Mágico":"mg","Legendario":"lg","Ultra raro":"ur","Ultra legendario":"ul","Único":"un"};
var cu=function(){var k=c.clasico;return k.cuarto=k.cuarto||{}};
var fxi=function(id){var f=FX244[id];return f?'<img class="fx244" src="img/objetos/fx/'+id+'.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" style="left:'+f[0]+"%;top:"+f[1]+"%;width:"+f[2]+"%;height:"+f[3]+'%">':""};
var carta=function(m){var cq=x&&c&&c.clasico?cu():{},v=cq[m[0]],tiene=v!==void 0,r=RZ244[m[0]]||"";
  return'<div class="tarjeta pz244 rz244-'+(RZC[r]||"x")+'"><div class="marco-obj"><span class="fxw244">'+fxi(m[0])+'<img src="img/objetos/arte/'+m[0]+'.webp" alt="" loading="lazy" decoding="async"></span></div><b>'+b(m[1])+'</b><small class="rz244">'+r+"</small>"+
  (tiene?"<small>"+(v?"En el cuarto":"Guardado")+'</small><a class="btn chico" href="cuarto.html?accion=mover&id='+m[0]+'">'+(v?"Mover":"Sacar")+"</a>"+(v?'<a class="btn chico" href="cuarto.html?accion=guardar243&id='+m[0]+'">Guardar</a>':""):
  '<span class="precio">'+q(m[2])+" MP</span>"+(x?'<a class="btn chico verde-b" href="cuarto.html?accion=mueble&id='+m[0]+'">Comprar</a>':'<a class="btn chico" href="entrar.html">Entra para comprar</a>'))+"</div>"};
var tierras=function(){var o=[];MBT.forEach(function(m){var t=m[5].slice(2);o.indexOf(t)<0&&o.push(t)});return o};
var c0=M.cuarto;c0&&(M.cuarto=function(){c0.apply(this,arguments);var a=p("#cuarto-dyn");if(!a||!x||!c.pets||!c.pets.length||p(".pz244caja",a))return;
  var cq=cu(),tuyas=MBT.filter(function(m){return cq[m[0]]!==void 0});
  a.insertAdjacentHTML("beforeend",'<div class="caja pz244caja"><h2>'+ico("estrella")+' Piezas de autor de las tierras</h2><div class="in"><p>Cada tierra vende sus piezas en su puesto: '+tierras().map(function(z){return'<a href="'+$surtido.reglas.direccion($surtido.reglas.puestoDe(z))+'">'+b(TN(z))+"</a>"}).join(" · ")+'. Las de jardín están en la <a href="jardin.html">Floristería</a>.</p>'+
    (tuyas.length?'<div class="tarjetas">'+tuyas.map(carta).join("")+"</div>":'<p class="nota">Todavía no tienes ninguna.</p>')+"</div></div>")});
window.MITOPIA_V244.piezas=MBT;window.MITOPIA_V244.carta=carta;
})();

/* Mitopía v24.5 (tierras.py, paso 21).
   - 6 comidas especiales: dejan Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles.
     Ambrosía y Néctar estelar se venden solo en el Bazar de Kiko (Ultra legendario).
   - Perfil: el panel de cuidados va justo debajo de la criatura.
   - Ruedas: se gira sin recargar la página y el premio sale en una ventana al centro.
   - Acciones que vuelven a la misma página: la página se queda donde estaba y el aviso flota.
   - Enciclopedia de Mitpets: tarjetas con el dibujo completo y una vista completa.
   - Cuenta bloqueada por la administración: pantalla de bloqueo. */
(function(){
var ESP245={pz_omelette_oro:1,pz_gelatina_oro:1,pz_sopa_luna:1,pz_pan_oro:1,ambrosia:1,nectar:1};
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
var premio=function(o,obj,msg,rk,mp){var TT=["¡Ganaste Mitopuntos!","¡Ganaste Mitopuntos!","¡Te tocó algo de comer!","¡Ganaste Mitopuntos!","¡Uy, nada esta vez!","¡Te tocó un pincel!","¡¡Muchos Mitopuntos!!","¡¡PREMIO MAYOR!!"],t=obj?obj.split(":"):null,ic,nom,bts=[{txt:"Seguir",cls:""}],quedan=$rmax-$rg(rk);
  if(t&&h[t[0]]&&h[t[0]][t[1]]){ic=K(t[0],t[1],96);nom=h[t[0]][t[1]][0];bts.push(t[0]==="com"?{txt:"Ir a la mochila",cls:"verde-b",href:"mochila.html"}:{txt:"Ir a la Piscina Arcoíris",cls:"verde-b",href:"fuente.html"})}
  else if(o===4){ic='<span class="nada245" aria-hidden="true">'+N("nube")+"</span>";nom="Mañana tendrás más suerte"}
  else{ic='<span class="mpm245'+(mp>=5e4?" bolsa":mp>=25e3?" pila":"")+'" aria-hidden="true"><span class="moneda"></span></span>';nom=q(mp)+" Mitopuntos"}
  quedan>0&&bts.push({txt:"Girar otra vez",cls:"azul",fn:function(){setTimeout(function(){var a=p('#rueda-dyn a[href*="accion=rueda"]');a&&a.click()},60)}});
  Te({titulo:TT[o]||"¡Premio!",icono:ic,nombre:nom,texto:msg,tipo:"rueda",html:'<span class="rz245 rueda245">'+b(($rn[rk]||["Rueda"])[0])+"</span>",botones:bts})};
var gira=function(o,rk){var op=SL.map(function(v,i){return v===o?i:-1}).filter(function(i){return i>=0});return W5&&op.length?W5.gira(op[Math.floor(Math.random()*op.length)],4200):Promise.resolve()};
var errorRueda=function(m,rk,otraVez){pintaDyn(rk);Te({titulo:"La rueda no pudo girar",icono:'<span class="nada245" aria-hidden="true">'+N("nube")+"</span>",texto:m,botones:(otraVez?[{txt:"Reintentar",cls:"verde-b",fn:function(){giraAqui(rk)}}]:[]).concat([{txt:"Entendido",cls:""}])})};
var giraAqui=function(rk,bt){if(girando)return;girando=1;bt&&(bt.classList.add("girando245"),bt.setAttribute("aria-disabled","true"),bt.textContent="Girando…");
  var fin=function(){girando=0};
  if(!ses()){var a0=foto(),ms=[],pr=new URLSearchParams("accion=rueda"+(rk==="arbol"?"":"&en="+rk)),r=S.rueda(pr,ms);if(r[1]){errorRueda(r[0],rk);fin();return}Le();var o=c.clasico.ruedaRes|0,ob=nuevo(a0);monedas();
    gira(o,rk).then(function(){pintaDyn(rk);premio(o,ob,[r[0]].concat(ms).join(" "),rk,$premiosDeLaRueda()[o]);fin()});return}
  var V=window.MITOPIA_NUBE245;if(!V){marca251(base251()+"rueda.html","rueda"),location.href="rueda.html?accion=rueda"+(rk==="arbol"?"":"&en="+rk);return}
  V.nube().then(function(ctx){if(!ctx)throw new Error("No se pudo conectar con el Mundo en línea. Las ruedas necesitan conexión para que el premio sea justo; intenta de nuevo en un momento.");
    return V.sube(ctx).then(function(){return V.rpc(ctx,"rueda_girar",{p_rueda:rk})}).then(function(d){var t=c.clasico,o=d.o|0,ms=[];t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});t.ruedas.n[rk]=d.n;rk==="arbol"&&d.n>=$rmax&&(t.rueda=D());t.ruedaRes=o;o===7&&(t.ruedaGrande=1);
      var s=$dichoDeLaRueda(o,d.mp,d.objeto);
      fe(2,ms);V.aplica(ctx,d);monedas();var ob=o===2?"com:"+d.objeto:o===5?"pin:"+d.objeto:null;
      return gira(o,rk).then(function(){pintaDyn(rk);premio(o,ob,[s].concat(ms).join(" ")+(d.quedan>0?" Te quedan "+d.quedan+" de "+$rmax+" vueltas hoy en esta rueda.":" Ya usaste tus "+$rmax+" vueltas de hoy en esta rueda."),rk,d.mp);fin()})})})
  .catch(function(e){var m=V.err?V.err(e):String(e&&e.message||e);if(/3 vueltas/.test(m)){var t=c.clasico;t.ruedas&&t.ruedas.d===D()||(t.ruedas={d:D(),n:{}});t.ruedas.n[rk]=$rmax;rk==="arbol"&&(t.rueda=D());Le()}fin();errorRueda(m,rk,!/3 vueltas/.test(m))})};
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
  v.y>160&&$avisoDeAccion().flota()};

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
  if(t==="navigate"){var q=new URLSearchParams(location.search),u=o.__ult;if(!((q.has("aviso")||vuelve247)&&u&&u.p===location.pathname&&Date.now()-u.ts<2e4&&u.v))return;v=u.v;$avisoDeAccion().flota()}
  else if(t!=="reload"&&t!=="back_forward")return;else v=o[posK()];if(!v)return;y=typeof v==="number"?v:v.y;if(!(y>0))return;if(v.r){var e=busca246(v.r);
  /* v24.7: si arriba apareció algo nuevo (tu listón, una receta) el camino cambia: se busca el mismo elemento por su texto dentro del mismo bloque, el más cercano a donde estaba */
  var enSuLugar=e;if(!(e&&firma246(e)===v.f)&&v.f){e=null;var r0=typeof v.r[0]==="string"?z.getElementById(v.r[0].slice(1)):z.body,ul=v.r[v.r.length-1],tg=ul&&typeof ul!=="string"?ul[0].split(".")[0]:"";if(r0&&tg){var mj=1e9;[].forEach.call(r0.getElementsByTagName(tg),function(c){if(firma246(c)===v.f){var d=Math.abs(arriba246(c)-v.t-y);d<mj&&(mj=d,e=c)}})}}
  e=e||enSuLugar;if(e&&$mismoSalvoLaCuenta(v.f||"",firma246(e))&&isFinite(v.t)){var y2=Math.round(arriba246(e)-v.t);isFinite(y2)&&(y=Math.max(0,y2))}}meta246=y;scrollTo(0,y);
  addEventListener("load",function(){toco246||Math.abs(scrollY-meta246)<=2||scrollTo(0,meta246)},{once:!0})};
/* se muestra cuando ya está todo: las letras (Fredoka, Comic Neue) y el catálogo de objetos (puestos, tiendas), que llega después */
var listo=function(){var hecho=0,fin=function(){if(hecho)return;hecho=1;try{restaura()}catch(e){}z.documentElement.classList.remove("cargando245")},esp=[],f=z.fonts;
  f&&f.ready&&f.status!=="loaded"&&esp.push(f.ready);
  h.__cat&&typeof h.__cat.then==="function"&&esp.push(h.__cat.then(function(){return new Promise(function(r){setTimeout(r,0)})}));esp.push($tesorosYaPintaron);
  /* y luego, que el acomodo ya no cambie (menú lateral, criatura activa, avisos que llegan un instante después) */
  var quieto=function(){var t0=Date.now(),ult="",igual=0,L=p("#lateral"),C=p("#contenido");(function paso(){if(hecho)return;var k=z.documentElement.scrollHeight+"/"+(C?C.offsetHeight:0)+"/"+(L?L.offsetHeight:0)+"/"+(z.fonts?z.fonts.status:"");k===ult?igual++:(igual=0,ult=k);igual>=2||Date.now()-t0>900?fin():setTimeout(paso,45)})()};
  setTimeout(fin,2400);esp.length?Promise.all(esp).then(quieto,quieto):quieto()};
var ee5=ee;ee=function(){try{ee5()}catch(e){$laPaginaFallo(e)}try{_==="criatura"&&perfil();_==="mochila"&&marca();_==="rueda"&&ruedaClick();_==="especies"&&mitpets();vuelve()}catch(e){console.error(e)}listo();try{bloqueo()}catch(e){}};
})();

/* ---------- v24.6 · piezas de autor por capas: 70 nuevas en 6 tierras + familias 1 y 3 redibujadas (herramientas/mejoras/v246.js) ---------- */
(function(){
/* las piezas redibujadas cambian de proporción: se actualiza su ancho/alto */
var ASP={"m24_sofa_nube_de_algodon_lunar":0.937,"m24_biblioteca_arbol_de_paginas":0.814,"m24_lampara_medusa_de_cristal":0.484,"m24_cama_concha_de_perla":0.987,"m24_reloj_cucu_de_las_estaciones":0.733,"m24_banera_petalo_de_loto":1.218,"m24_trono_gran_arbol_en_miniatura":0.73,"m24_automata_pajarito_de_cuerda_ca":0.737,"m24_robotito_jardinero_brote":0.783,"m24_trompo_galaxia":0.678,"m24_dragoncito_de_engranes_chispa":0.855,"m24_casa_de_munecas_torre_dona":0.759,"m24_gran_automata_mago_de_las_estr":0.788};MB243.forEach(function(m){ASP[m[0]]&&(m[7]=ASP[m[0]])});
window.MITOPIA_V246={mb:MB243};
})();

/* v24.7 · Gráficos de interfaz de JROV: escudos de antigüedad (sellos de visita), medallas de logros con su marco
   de bronce, plata y oro, insignias de rango (camino de niveles y pasaporte) y medallas del pasaporte.
   Los iconos a color y la moneda MP van solo con CSS (v247.css). Toda imagen tiene su caja reservada: no mueve la página. */
(function(){
var CJ={"esc-ant-001":{"w":425,"h":518,"cinta":[-3.3,73.0,106.6,28.2]},"esc-ant-003":{"w":427,"h":520,"cinta":[-3.0,73.1,106.1,28.1]},"esc-ant-007":{"w":454,"h":518,"cinta":[0.2,73.0,99.6,28.2]},"esc-ant-014":{"w":428,"h":521,"fx":[0.5,1.9,97.7,87.5],"cinta":[-3.0,72.9,106.1,28.0]},"esc-ant-021":{"w":441,"h":536,"fx":[0.9,0.7,97.3,88.2],"cinta":[-1.4,72.2,102.7,27.2]},"esc-ant-030":{"w":425,"h":527,"fx":[6.1,5.7,91.8,83.1],"cinta":[-3.3,73.2,106.4,27.9]},"esc-ant-045":{"w":433,"h":539,"fx":[6.5,6.1,91.7,81.6],"cinta":[-2.1,72.5,104.4,27.3]},"esc-ant-060":{"w":434,"h":541,"fx":[-4.1,0.4,106.5,88.4],"cinta":[-2.1,72.6,104.1,27.2]},"esc-ant-090":{"w":434,"h":540,"fx":[-3.0,-1.5,118.7,91.9],"cinta":[-2.1,72.6,104.1,27.2]},"esc-ant-100":{"w":496,"h":539,"fx":[0.0,-5.8,99.6,96.7],"cinta":[4.0,72.5,91.1,27.3]},"esc-ant-150":{"w":625,"h":600,"fx":[-4.2,-15.7,111.7,126.0],"cinta":[6.2,68.2,87.4,25.2]},"esc-ant-200":{"w":497,"h":621,"fx":[-9.5,-3.2,120.1,102.6],"cinta":[-4.8,68.0,109.7,24.2]},"esc-ant-300":{"w":504,"h":629,"fx":[-7.9,-2.1,120.8,103.5],"cinta":[-4.2,68.0,108.3,24.0]},"esc-ant-365":{"w":545,"h":738,"fx":[-11.9,-0.3,127.9,105.4],"cinta":[-1.1,70.6,102.2,24.8]},"log-marco-bronce":{"w":406,"h":522,"fx":[-0.7,21.6,98.8,76.4]},"log-marco-plata":{"w":405,"h":522,"fx":[-1.2,19.9,106.2,77.2]},"log-marco-oro":{"w":478,"h":522,"fx":[23.2,14.8,77.8,91.4]},"log-comidas":{"w":436,"h":301,"fx":[12.2,-7.0,67.0,95.0]},"log-sabores":{"w":440,"h":383,"fx":[70.9,-2.6,18.9,21.7]},"log-partidas":{"w":430,"h":434,"fx":[3.5,-16.1,94.7,70.3]},"log-carino":{"w":382,"h":332,"fx":[-2.1,-19.9,109.7,123.8]},"log-recetas":{"w":410,"h":404,"fx":[-1.7,-10.6,102.2,89.9]},"log-misiones":{"w":362,"h":454,"fx":[90.1,52.9,8.3,8.1]},"log-fiel":{"w":366,"h":392,"fx":[-12.0,-9.2,124.0,77.3]},"log-viajero":{"w":454,"h":417,"fx":[12.3,7.4,81.5,85.4]},"log-album":{"w":391,"h":431,"fx":[-1.3,12.1,103.3,74.0]},"log-sorpresas":{"w":385,"h":407,"fx":[-4.4,-0.5,103.9,100.0]},"log-familia":{"w":440,"h":397,"fx":[13.9,3.0,83.0,96.2]},"log-moda":{"w":447,"h":320,"fx":[11.9,10.6,79.4,50.9]},"log-ahorro":{"w":403,"h":354,"fx":[-8.4,-17.8,93.3,54.5]},"log-suerte":{"w":399,"h":416,"fx":[-7.5,-0.2,109.5,98.3]},"rng-0":{"w":434,"h":408,"fx":[10.4,12.7,82.0,26.0]},"rng-1":{"w":415,"h":410,"fx":[6.0,-0.5,95.7,57.3]},"rng-2":{"w":449,"h":376,"fx":[6.2,7.7,83.3,93.4]},"rng-3":{"w":437,"h":489,"fx":[-2.7,4.1,104.3,94.5]},"rng-4":{"w":472,"h":491,"fx":[-1.9,3.5,103.8,94.1]},"pas-primer-hogar":{"w":478,"h":480,"fx":[12.3,8.1,75.1,79.4]},"pas-familia-grande":{"w":474,"h":474,"fx":[15.6,14.3,75.5,74.3]},"pas-primeros-pasos":{"w":416,"h":486,"fx":[15.9,24.1,71.4,50.2]},"pas-vuelta-al-mundo":{"w":474,"h":483,"fx":[8.9,7.5,79.3,82.2]},"pas-buen-ojo":{"w":417,"h":488,"fx":[8.2,11.5,83.2,80.7]},"pas-vitrina-completa":{"w":417,"h":498,"fx":[-4.6,16.3,108.9,73.9]},"pas-a-jugar":{"w":479,"h":480,"fx":[8.1,9.4,82.9,80.6]},"pas-salon-de-la-fama":{"w":470,"h":496,"fx":[0.2,3.2,100.0,95.6]},"rng-3-gris":{"w":437,"h":489},"rng-4-gris":{"w":472,"h":492},"pas-primer-hogar-gris":{"w":478,"h":480},"pas-familia-grande-gris":{"w":475,"h":474},"pas-primeros-pasos-gris":{"w":416,"h":486},"pas-vuelta-al-mundo-gris":{"w":473,"h":483},"pas-buen-ojo-gris":{"w":417,"h":488},"pas-vitrina-completa-gris":{"w":417,"h":498},"pas-a-jugar-gris":{"w":479,"h":480},"pas-salon-de-la-fama-gris":{"w":471,"h":496},"pas-comerciante":{"w":480,"h":445},"pas-comerciante-gris":{"w":480,"h":445},"pas-ahorro":{"w":480,"h":453},"pas-ahorro-gris":{"w":480,"h":453},"pas-constancia":{"w":480,"h":478},"pas-constancia-gris":{"w":480,"h":478},"pas-nivel-10":{"w":480,"h":404},"pas-nivel-10-gris":{"w":480,"h":404},"mp-moneda":{"w":481,"h":509,"fx":[53.8,3.9,37.0,77.4]},"mp-pila":{"w":490,"h":498,"fx":[72.0,-11.2,30.8,28.9]},"mp-bolsa":{"w":508,"h":541,"fx":[11.6,-10.4,78.0,39.7]}},U="img/ui/",MAR=["bronce","plata","oro"];
var LGI=["comidas","sabores","partidas","carino","recetas","misiones","fiel","viajero","album","sorpresas","familia","moda","ahorro","suerte"];
var PAS=["primer-hogar","familia-grande","primeros-pasos","vuelta-al-mundo","buen-ojo","vitrina-completa","a-jugar","salon-de-la-fama","comerciante","ahorro","constancia","nivel-10"];
var pos=function(r){return"left:"+r[0]+"%;top:"+r[1]+"%;width:"+r[2]+"%;height:"+r[3]+"%"};
/* una pieza por capas: efecto (detrás, animado), dibujo, cinta y texto sobre la cinta */
var capa=function(id,o){o=o||{};var c=CJ[id];if(!c)return"";var h='<span class="capa247'+(o.cls?" "+o.cls:"")+'" style="aspect-ratio:'+c.w+"/"+c.h+'">';
  c.fx&&o.fx&&(h+='<img class="fx247" src="'+U+id+'-fx.webp" alt="" aria-hidden="true" decoding="async" style="'+pos(c.fx)+'">');
  h+=(o.atras||"")+'<img class="b247" src="'+U+id+'.webp" width="'+c.w+'" height="'+c.h+'" decoding="async" '+(o.alt?'alt="'+b(o.alt)+'"':'alt="" aria-hidden="true"')+">";
  c.cinta&&(h+='<img class="ci247" src="'+U+id+'-cinta.webp" alt="" aria-hidden="true" decoding="async" style="'+pos(c.cinta)+'">'+(o.txt!=null?'<b class="tx247" style="'+pos(c.cinta)+'">'+o.txt+"</b>":""));
  return h+"</span>"};
var rango=function(){var k=0;Lr.forEach(function(e,i){c.level>=e[0]&&(k=i)});return k};
var insignia=function(k,gris,tam){var id="rng-"+k+(gris&&CJ["rng-"+k+"-gris"]?"-gris":""),cj=CJ[id]||{w:1,h:1};return'<img class="rng247'+(gris?" no":"")+'" src="'+U+id+'.webp" width="'+tam+'" height="'+tam+'" alt="'+b(Lr[k][1])+'" decoding="async" style="object-fit:contain">'};

/* medalla de logro: marco del nivel ganado y, en el hueco, el dibujo del logro */
var med=function(t,src){var id="log-marco-"+MAR[t<0?1:t],cj=CJ[id];if(!cj)return"";var dw=26400/cj.w;
  return'<span class="med247 t'+t+'">'+capa(id,{fx:t>=0,atras:'<span class="hue247" style="left:'+(50-dw*0.52).toFixed(1)+"%;top:"+(61.3-26.3)+"%;width:"+(dw*1.04).toFixed(1)+'%;height:52.6%"><img src="'+src+'" alt="" aria-hidden="true" decoding="async"></span>'})+"</span>"};
var tier=function(el){var m=/\bt(-?\d)\b/.exec(el.className);return m?+m[1]:-1};

var mm=M.misiones;mm&&(M.misiones=function(){mm.apply(this,arguments);try{var ol=p(".sellos236");if(!ol)return;O("li",ol).forEach(function(li){var s=p("span",li),n=s&&+s.textContent,id="esc-ant-"+("00"+n).slice(-3);if(!n||!CJ[id])return;
  li.classList.add("esc247");s.outerHTML=capa(id,{txt:n,fx:li.classList.contains("ok"),alt:(li.classList.contains("ok")?"Escudo ganado: ":"Escudo por ganar: ")+n+(n===1?" día":" días")})})}catch(e){console.error(e)}});

var ml=M.logros;ml&&(M.logros=function(){ml.apply(this,arguments);try{var a=p("#logros-dyn");if(!a)return;
  O(".logro236",a).forEach(function(el,i){var m=p(".medalla236",el);m&&LGI[i]&&(m.outerHTML=med(tier(m),U+"log-"+LGI[i]+".webp"))});
  O(".resumen236 .medalla236",a).forEach(function(m){m.outerHTML=med(tier(m),"img/ic/trofeo.webp")});
  var cam=p(".camino236",a);if(cam){var k=rango(),fila='<div class="rangos247">'+Lr.map(function(e,i){return'<figure class="'+(i<k?"ya":i===k?"aqui":"no")+'">'+insignia(i,i>k,64)+"<figcaption><b>"+b(e[1])+"</b><small>desde nivel "+e[0]+"</small></figcaption></figure>"}).join("")+"</div>";
    cam.insertAdjacentHTML("beforebegin",fila)}
}catch(e){console.error(e)}});

var mp=M.pasaporte;mp&&(M.pasaporte=function(){mp.apply(this,arguments);try{var a=p("#pasaporte-dyn");if(!a)return;
  var cab=p(".pas-cab .ic",a);cab&&(cab.outerHTML=insignia(rango(),0,56));
  O(".medallas .medalla",a).forEach(function(el,i){var ic=p(".ic",el);if(!ic||!PAS[i])return;var g=el.classList.contains("ganada"),id="pas-"+PAS[i]+(g?"":"-gris");
    ic.outerHTML='<img class="pas247" src="'+U+id+'.webp" width="64" height="64" alt="" aria-hidden="true" decoding="async">'})
}catch(e){console.error(e)}});
})();

$avisoDeAccion();

/* v24.7: «Acercar» en el mapa del Centro de Mitopía acerca dentro del mismo cuadro: el mapa ya no crece y no empuja hacia abajo los botones (en celular el botón se iba 270 px) */
document.addEventListener("click",function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest("#isla-zoom");if(!b)return;var m=document.querySelector(".mapa.isla-m");if(!m)return;
  if(m.classList.contains("zoom")){m.style.height="";m.style.maxHeight=""}else{m.style.height=m.offsetHeight+"px";m.style.maxHeight="none"}},!0);

/* Mitopía v25.0 · seis especies se despiden: Boti, Ardita, Melenas, Pogu, Velo y Zafir (tierras.py, paso 26).
   El cambio de especie lo hace MDAT.n22m al cargar la partida (la criatura conserva nombre, accesorios, pincel e historia);
   aquí solo se le cuenta a quien tenía una, una sola vez por criatura. */
/* una especie retirada que llegue en datos guardados o de otra persona (cartas, estatuas, casas, perfiles) se dibuja con la actual */
var vivo250=function(a){a=String(a||"");return h.n22m&&Object.prototype.hasOwnProperty.call(h.n22m,a)?h.n22m[a]:a},pa250=pa;
pa=function(a,e,t,n){return pa250(vivo250(a),e,t,n)};
(function(){
var ESP250={boti:"nebulo",ardita:"kipo",melenas:"chispita",pogu:"pompon",velo:"aullo",zafir:"zarpon"};
var avisa250=function(){if(!x||!c||!Array.isArray(c.pets))return;var ya=[];
  c.pets.forEach(function(p){if(p&&ESP250[p.antes]&&!p.av250&&h.esp[p.species]){p.av250=1;ya.push(p.name+" ahora es "+h.esp[p.species][0])}});
  if(!ya.length)return;Le();
  try{window.MITOPIA_V236.avisa('<i class="ic ic-huella" aria-hidden="true"></i>',"Tu Mitpet tiene nueva especie",ya.join(" · ")+". Boti, Ardita, Melenas, Pogu, Velo y Zafir se despidieron de Mitopía; su nombre, sus accesorios y su historia siguen iguales.","",1)}catch(e){}
  try{window.MITOPIA_V236.muestra()}catch(e){}};
window.MITOPIA_V250={mapa:ESP250,avisa:avisa250};
var ini250=function(){try{avisa250()}catch(e){}};z.readyState==="loading"?z.addEventListener("DOMContentLoaded",function(){setTimeout(ini250,650)}):setTimeout(ini250,650);
})();

/* ---------- v25.1 · blindaje ---------- */
/* Puerta de acciones: una acción (?accion=…) o un aviso (?aviso=…) solo cuentan cuando la visita viene de Mitopía misma
   (de una página del portal, o de un botón o formulario que se tocó aquí hace un momento). Un enlace llegado de fuera
   (un mensaje, otra página, un correo) abre la página sin hacer nada en la cuenta. */
var K251="mitopia_paso251",bloq251=0,
base251=function(){return location.pathname.replace(/[^\/]*$/,"")},
deCasa251=function(){try{var r=z.referrer;if(!r)return!1;var u=new URL(r);return u.origin===location.origin&&u.pathname.indexOf(base251())===0}catch(e){return!1}},
marca251=function(p,a){try{sessionStorage.setItem(K251,JSON.stringify({p:p,a:String(a||""),t:Date.now()}))}catch(e){}},
lee251=function(k){var v=null;try{v=JSON.parse(sessionStorage.getItem(k)||"null");sessionStorage.removeItem(k)}catch(e){}return v&&typeof v=="object"&&Date.now()-v.t<6e4?v:null},
puerta251=function(){
  var a=R.get("accion"),av=R.has("aviso"),pase=lee251(K251),paseAv=lee251(K251+"a");
  if(!a&&!av)return;
  if(deCasa251())return;
  if(a&&pase&&pase.p===location.pathname&&pase.a===a)return;
  if(!a&&paseAv)return;
  var o=new URLSearchParams,NAV={i:1,r:1,p:1,u:1,ver:1,q:1,en:1};
  R.forEach(function(v,k){NAV[k]&&o.set(k,v)});
  R=o;try{history.replaceState(null,"",location.pathname+(o.toString()?"?"+o.toString():"")+location.hash)}catch(e){}
  bloq251=a?1:0},
form251=function(f){if(!f||!f.querySelector)return;var i=f.querySelector('[name="accion"]');if(!i)return;var u;try{u=new URL(f.getAttribute("action")||location.href,location.href)}catch(e){return}u.origin===location.origin&&marca251(u.pathname,i.value)},
/* nombres que se hacen pasar por el equipo (las mismas reglas que el servidor, supabase/v25.1-seguridad.sql) */
reservado251=function(a){var m={"á":"a","é":"e","í":"i","ó":"o","ú":"u","ü":"u","ñ":"n","0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s","!":"i","|":"i"},
  n=String(a||"").toLowerCase().replace(/[áéíóúüñ013457@$!|]/g,function(k){return m[k]}).replace(/[^a-z]/g,"");
  return/(jrov|^admin|admin$|administra|moderador|soporte|^staff|staff$|mitopiaoficial|equipomitopia|equipodemitopia|oficialmitopia)/.test(n)||["mitopia","sistema","oficial","mod","mods","donsabio","elgranarbol"].indexOf(n)>=0};
z.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a)return;var u;try{u=new URL(a.href,location.href)}catch(er){return}u.origin===location.origin&&u.searchParams.get("accion")&&marca251(u.pathname,u.searchParams.get("accion"))},!0);
z.addEventListener("submit",function(e){form251(e.target)},!0);
z.addEventListener("change",function(e){var s=e.target;s&&s.classList&&s.classList.contains("auto-envio")&&form251(s.form)},!0);
/* los avisos que Mitopía misma manda a la página siguiente dejan su pase (para navegadores que no dicen de dónde vienes) */
var avisa251=function(){try{sessionStorage.setItem(K251+"a",JSON.stringify({t:Date.now()}))}catch(e){}},Fe251=Fe;Fe=function(a,e,t,n){e&&avisa251();return Fe251(a,e,t,n)};
var ee251=ee;ee=function(){try{puerta251()}catch(e){}ee251();if(bloq251){bloq251=0;try{se("Por seguridad, ese enlace no hizo nada en tu cuenta. Si querías hacerlo, usa los botones de Mitopía.",!0)}catch(e){}}};
window.MITOPIA_V251={reservado:reservado251};

z.readyState==="loading"?z.addEventListener("DOMContentLoaded",ee):ee(),setTimeout(ir,4e3),(function(){var n=0,t0=0;z.addEventListener("click",function(e){var r=e.target&&e.target.closest&&e.target.closest("#reloj");if(!r||!He)return;var a=Date.now();n=a-t0<1400?n+1:1,t0=a,r.classList.remove("toque"),void r.offsetWidth,r.classList.add("toque"),r.style.setProperty("--toques",n);if(n>=5){n=0,we.set("mitopia_adm_llave",String(a)),location.href="mando.html"}})})();/* v23.0 · temas del portal (ilustraciones de JROV): barra superior, estandarte, menú lateral y criatura activa */
;(function(){var _p=function(){try{
var PIELES=[["principal","Principal","El portal de siempre, de día y soleado"],["bosque","Bosque dorado","Pergamino, hojas y filigrana"],["aurora","Aurora","Perla, nácar y cielo de aurora"],["real","Real","Azul marino y oro"],["nevada","Navidad nevada","Nieve, luces y listones rojos"],["nochebuena","Nochebuena","Noche azul, faroles y muérdago"],["jengibre","Casita de jengibre","Galleta, glaseado y bastones"],["clasico","Clásico","El diseño anterior de Mitopía"]];
var HT=document.documentElement;
function pref(){try{return JSON.parse(localStorage.getItem("mitopia_pref")||"{}")||{}}catch(e){return{}}}function glo(){try{var o=JSON.parse(localStorage.getItem("mitopia_tema_global")||"null"),g=o&&o.g;if(g&&g.piel&&(!g.hasta||Date.parse(g.hasta)>Date.now()))return g}catch(e){}return null}function forz(){var g=glo();return g&&g.modo==="forzar"?g:null}function efe(){var g=glo(),u=pref().piel;return g&&g.modo==="forzar"?g.piel:u||(g?g.piel:"principal")}function nomDe(v){var r=PIELES.filter(function(q){return q[0]===pielDe(v)})[0];return v==="auto"?"Automático ("+r[1]+")":r[1]}function nota(){var g=glo(),u=pref().piel,f=function(t){return new Date(t).toLocaleString("es-MX",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}).replace(/\.$/,"")};if(!g)return"";if(g.modo==="forzar")return'<p class="piel-evento">🎉 JROV puso el tema <b>'+b(nomDe(g.piel))+"</b> para todo Mitopía"+(g.hasta?" hasta el "+f(g.hasta):"")+". Lo que elijas aquí se guarda y vuelve a verse cuando termine el evento.</p>";return u?"":'<p class="piel-evento">✨ Estás viendo el tema que JROV eligió para Mitopía: <b>'+b(nomDe(g.piel))+"</b>. Si eliges otro, verás el tuyo.</p>"}
function pielDe(v){if(v==="auto"){var d=new Date(),m=d.getMonth(),n=d.getDate();return m===11||(m===0&&n<=6)?"nevada":"principal"}return PIELES.some(function(q){return q[0]===v})?v:"principal"}
function aplica(){var q=pref(),v=pielDe(efe());HT.setAttribute("data-piel",v);HT.classList.toggle("piel-evento",!!forz());HT.classList.toggle("piel-fondo",q.pielFondo==="tema");var u=z.querySelector(".busca"),eh=z.querySelector(".estandarte"),bb=z.querySelector(".barra-piel");if(u&&eh&&bb){if(v==="clasico"){u.parentNode!==eh&&eh.insertBefore(u,eh.querySelector(".sup"))}else if(u.parentNode!==bb)bb.insertBefore(u,bb.firstChild)}}
function guarda(k,v){var q=pref();q[k]=v;try{localStorage.setItem("mitopia_pref",JSON.stringify(q))}catch(e){}aplica();pinta();var A2=p("#pieles-dyn p:not(.piel-evento) b");A2&&(A2.textContent=nombre())}
function cfg(A){A.innerHTML=nota()+'<p>Tema actual: <b>'+b(nombre())+'</b>.</p><p><button type="button" class="btn azul">Cambiar tema del portal</button></p>';p("button",A).addEventListener("click",selector)}window.MITOPIA_PIEL={refresca:function(){aplica();try{pinta()}catch(e){}var A3=p("#pieles-dyn");A3&&cfg(A3)},lista:PIELES,elige:function(v){guarda("piel",v)},fondo:function(v){guarda("pielFondo",v)}};
var S=p("#sitio");if(!S||!p(".estandarte",S))return;
// barra superior
var B=p("#sitio>.barra-piel")||z.createElement("div");B.className="barra-piel";B.setAttribute("role","navigation");B.setAttribute("aria-label","Tu cuenta");
var bu=p(".estandarte .busca");
function barra(){var h="";if(x&&c){var cm=p("#jugador .campana b"),n=cm?+cm.textContent||0:0;h='<span class="hola">¡Hola, <b>'+b(ie)+'</b>!</span><i></i><a href="banco.html">Mitopuntos: <b>'+q(c.coins)+' MP</b></a><i></i><a href="ajustes.html">Mi cuenta</a><i></i><a href="diarias.html">Diarias'+(n?" ("+n+")":"")+'</a><i></i><a href="ajustes.html?accion=salir">Salir</a>'}else h='<span class="hola">¡Hola, visitante!</span><i></i><a href="entrar.html">Entrar</a><i></i><a href="entrar.html#form-crear">Crear cuenta</a>';B.innerHTML='<div class="enlaces">'+h+"</div>";bu&&B.insertBefore(bu,B.firstChild)}
barra();S.insertBefore(B,S.firstChild);
// menú lateral
var L=p("#lateral")||z.createElement("aside");L.id="lateral";L.setAttribute("aria-label","Accesos y tu criatura");
var BOT=[["adoptar.html","huella","Adoptar"],["mapa.html","mapa","Explorar"],["juegos.html","control","Juegos"],["tiendas.html","tienda","Tiendas"],["banco.html","banco","Banco MP"],["jugadores.html","personas","Comunidad"]];
function tarjeta(){var t=Y&&Y();if(!x||!t)return'<div class="pl-activa pl-vacia"><h3>Tu criatura</h3><p>'+(x?'Todavía no adoptas a nadie.</p><a class="pl-b" href="adoptar.html">Adoptar</a>':'Entra para ver a tu criatura aquí.</p><a class="pl-b" href="entrar.html">Entrar</a>')+"</div>";
var nd=t.needs||{},bar=function(k,nm,cl){var v=Math.max(0,Math.min(100,Math.round(+nd[k]||0)));return'<div class="pl-nec"><span>'+nm+": "+v+'%</span><i style="--v:'+v+"%;--c:"+cl+'"></i></div>'};
return'<div class="pl-activa"><h3>Criatura activa: '+b(t.name)+'</h3><a class="pl-retr" href="criatura.html?i='+c.active+'">'+ne("activa",150,t.name)+"</a>"+bar("f","Felicidad","#ff5fa2")+bar("h","Llenita","#ffb020")+bar("e","Energía","#3ecf8e")+'<div class="pl-acc"><a class="pl-b" href="mochila.html">Alimentar</a><a class="pl-b" href="juegos.html">Jugar</a><a class="pl-b" href="criatura.html?accion=cuidar&tipo=acariciar&i='+c.active+'">Mimar</a></div></div>'}
function nombre(){return nomDe(efe())+(forz()?" · evento":"")}
function pinta(){L.innerHTML='<nav class="pl-botones">'+BOT.map(function(q){var a=location.pathname.split("/").pop()===q[0];return'<a href="'+q[0]+'"'+(a?' aria-current="page"':"")+'><i class="ic ic-'+q[1]+'" aria-hidden="true"></i>'+q[2]+"</a>"}).join("")+"</nav>"+tarjeta()+'<button type="button" class="elige-piel"><i class="ic ic-pincel" aria-hidden="true"></i>Tema: <b>'+b(nombre())+"</b></button>";ke&&ke();var e=p(".elige-piel",L);e&&e.addEventListener("click",selector)}
var J=p("#jugador",S);(J||p("main",S)).insertAdjacentElement(J?"afterend":"beforebegin",L);pinta();
// selector de temas
function selector(){var quien247=z.activeElement,v=pref(),act=v.piel||"principal",d=z.createElement("div");d.className="piel-modal";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Elige el tema del portal");
d.innerHTML='<div class="caja"><h2>Tema del portal</h2><div class="in"><p>Elige cómo se ve Mitopía en este dispositivo. Se guarda en tus ajustes.</p>'+nota()+'<div class="pieles">'+PIELES.map(function(q){return'<button type="button" data-p="'+q[0]+'"'+(act===q[0]?' aria-pressed="true"':' aria-pressed="false"')+'>'+(q[0]==="clasico"?'<span class="vista clasica"></span>':'<img src="img/pieles/vista-'+q[0]+'.webp" srcset="img/pieles/vista-'+q[0]+'.webp 480w, img/pieles/vista-'+q[0]+'-2x.webp 960w" sizes="240px" width="480" height="270" alt="" loading="lazy">')+"<b>"+q[1]+"</b><small>"+q[2]+"</small></button>"}).join("")+
'</div><label class="op"><input type="checkbox" data-o="auto"'+(act==="auto"?" checked":"")+'> Cambiar solo con la temporada (Navidad nevada del 1 de diciembre al 6 de enero)</label><label class="op"><input type="checkbox" data-o="fondo"'+(v.pielFondo==="tema"?" checked":"")+'> Usar el color del tema de fondo en lugar del mapa de Mitopía Central</label><p class="centro"><button type="button" class="btn azul cerrar">Listo</button></p></div></div>';
z.body.appendChild(d);var cierra=function(){d.remove();var e=quien247&&quien247.isConnected&&quien247!==z.body?quien247:p(".elige-piel",L);e&&e.focus({preventScroll:!0})};
d.addEventListener("click",function(e){var t=e.target.closest("[data-p]");if(t){guarda("piel",t.dataset.p);O("[data-p]",d).forEach(function(o){o.setAttribute("aria-pressed",o===t?"true":"false")});p('[data-o=auto]',d).checked=!1}if(e.target===d||e.target.closest(".cerrar"))cierra()});
d.addEventListener("change",function(e){var o=e.target.dataset.o;if(o==="auto")guarda("piel",e.target.checked?"auto":"principal");if(o==="fondo")guarda("pielFondo",e.target.checked?"tema":"")});
d.addEventListener("keydown",function(e){e.key==="Escape"&&cierra()});var f=p("[aria-pressed=true]",d)||p("button",d);f&&f.focus({preventScroll:!0})}
var A=p("#pieles-dyn");A&&cfg(A);
aplica();
}catch(e){}};z.readyState==="loading"?z.addEventListener("DOMContentLoaded",_p):_p()})();/* escudos */
/* Escudos de las tierras (ilustraciones de JROV en img/escudos/).
   $escudo(tierra, lado) devuelve la imagen del escudo lista para ir dentro de una cadena de HTML; «lado» es su
   tamaño en pantalla, en px. Una tierra sin escudo no pinta nada, así que se puede llamar con datos que llegan de fuera.
   Fuente: herramientas/paquetes/recursos/escudos.portal.js */
function $escudo(tierra, lado) {
  var CON_ESCUDO = ["aurora","caldera","cempasuchil","central","coralina","draco","dulce","heroes","isla","oasis"];
  if (CON_ESCUDO.indexOf(tierra) < 0) return "";
  var base = "img/escudos/esc-" + tierra + "-";
  return '<img class="escudo" src="' + base + '64.webp"'
    + ' srcset="' + base + '64.webp 64w, ' + base + '128.webp 128w, ' + base + '256.webp 256w" sizes="' + lado + 'px"'
    + ' width="' + lado + '" height="' + lado + '" alt="" loading="lazy" decoding="async">';
}
/* fin escudos */
/* menus */
/* Menús desplegables del listón (Ayuda, Eventos, Lugares, Criaturas, Juegos, Tiendas, Comunidad, Mi cuenta).
   Un toque o un clic en el botón abre su panel y lo deja abierto; el siguiente toque elige una opción. Se cierra
   con el mismo botón, con la tecla Escape, al tocar fuera o al llevar el foco a otra parte. Al tocar, el panel
   nunca se abre por «pasar encima»: así no aparece bajo el dedo ni se elige una opción sin querer.
   La hoja de estilo decide cómo se ve (menus.css); aquí solo se decide cuál está abierto.
   Fuente: herramientas/v256/recursos/menus.portal.js */
function $menus(tira) {
  if (!tira) return;
  var ABIERTO = "abierto";                    /* clase del menú abierto */
  var HAY_MENU_ABIERTO = "menu-abierto";      /* clase de <html> mientras hay uno abierto */
  var MARGEN_AL_SUBIR = 8;                    /* px que quedan sobre el listón al acercar el panel */
  var raiz = document.documentElement;
  var botones = [].slice.call(tira.querySelectorAll(":scope > div > button"));

  /* Telón: en pantallas táctiles cubre la página mientras hay un panel abierto, para que tocar fuera solo lo cierre. */
  var telon = document.createElement("div");
  telon.className = "telon-menus";
  tira.insertAdjacentElement("afterend", telon);

  function menuAbierto() {
    return tira.querySelector(":scope > div." + ABIERTO);
  }

  function cierra(devuelveElFoco) {
    var menu = menuAbierto();
    if (!menu) return;
    var boton = menu.querySelector("button");
    menu.classList.remove(ABIERTO);
    boton.setAttribute("aria-expanded", "false");
    raiz.classList.remove(HAY_MENU_ABIERTO);
    if (devuelveElFoco) boton.focus({ preventScroll: true });
  }

  /* En el celular el panel cuelga del listón: si el listón quedó en la mitad baja de la pantalla, la página sube. */
  function acercaElPanel() {
    var telonVisible = getComputedStyle(telon).display !== "none";
    var caja = tira.getBoundingClientRect();
    if (!telonVisible || caja.bottom <= innerHeight / 2) return;
    scrollBy({ top: caja.top - MARGEN_AL_SUBIR, behavior: raiz.classList.contains("quieto") ? "auto" : "smooth" });
  }

  function abre(boton) {
    cierra(false);
    boton.parentNode.classList.add(ABIERTO);
    boton.setAttribute("aria-expanded", "true");
    raiz.classList.add(HAY_MENU_ABIERTO);
    acercaElPanel();
  }

  botones.forEach(function (boton) {
    boton.setAttribute("aria-haspopup", "true");
    boton.setAttribute("aria-expanded", "false");
    boton.addEventListener("click", function () {
      if (boton.parentNode.classList.contains(ABIERTO)) cierra(false);
      else abre(boton);
    });
  });

  telon.addEventListener("click", function () { cierra(false); });
  document.addEventListener("pointerdown", function (evento) {
    if (evento.target !== telon && !tira.contains(evento.target)) cierra(false);
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") cierra(true);
  });
  tira.addEventListener("focusout", function (evento) {
    if (evento.relatedTarget && !tira.contains(evento.relatedTarget)) cierra(false);
  });
  /* al volver con «atrás», la página guardada no debe traer un menú abierto */
  addEventListener("pageshow", function (evento) {
    if (evento.persisted) cierra(false);
  });
}
/* fin menus */
/* celular256 */
/* Celular (v25.6). Fuente: herramientas/v256/recursos/celular.portal.js */
/* La barra «Ir a» se desliza de lado en pantallas angostas: si la página actual queda fuera de la vista,
   la tira se recorre para dejarla al centro. */
function $centraIrA(tira) {
  var MARGEN_DEL_DESVANECIDO = 28;            /* px del borde derecho donde la tira se desvanece */
  var actual = tira && tira.querySelector('[aria-current="page"]');
  if (!actual || actual.offsetLeft + actual.offsetWidth <= tira.clientWidth - MARGEN_DEL_DESVANECIDO) return;
  tira.scrollLeft = actual.offsetLeft - (tira.clientWidth - actual.offsetWidth) / 2;
}
$centraIrA(p(".ir-a"));
/* fin celular256 */
/* visita257 */
/* Jugar de visita (v25.7): quien todavía no tiene cuenta puede entrar al Salón de juegos y jugar, con un Mitpet de
   muestra. De visita no se guarda nada, ni en el aparato ni en la nube: los Mitopuntos, los récords y el Gran
   Tablero (que reparte el Cofre del Gran Árbol) siguen pidiendo cuenta, y cada página lo dice junto al botón para
   crearla.
   Del portal usa: p (busca un elemento), z (document), h.esp (las especies) y Jg (dirección del juego dentro de
   su marco).
   Fuente: herramientas/v257/recursos/visita.portal.js */
function $visita() {
  var CLAVE_DEL_MITPET = "mitopia_visita_mitpet";    /* sessionStorage: la misma criatura mientras dure la visita */
  var JUEGO_QUE_PIDE_CUENTA = "tablero";
  var ventana = null;                                /* el marco del juego, desde que se pulsa «Jugar» */

  function paraCrearCuenta(volverA) {
    return "entrar.html?volver=" + encodeURIComponent(volverA);
  }

  /* La invitación a crear cuenta, arriba del contenido de la página. `texto` es HTML escrito aquí mismo. */
  function invita(texto, volverA) {
    var aviso = $avisoDeAccion().lugar();
    if (!aviso || p(".invita-visita")) return;
    var caja = z.createElement("div");
    caja.className = "verde invita-visita";
    caja.innerHTML = texto + ' <a class="btn verde-b chico" href="' + paraCrearCuenta(volverA) + '">Crea tu cuenta gratis</a>';
    aviso.insertAdjacentElement("afterend", caja);
  }

  /* El Mitpet de muestra: una especie al azar, con el nombre de su especie. */
  function mitpetDeMuestra() {
    var especies = Object.keys(h.esp), especie = null;
    try { especie = sessionStorage.getItem(CLAVE_DEL_MITPET); } catch (error) { /* sin almacenamiento: una nueva cada vez */ }
    if (especies.indexOf(especie) < 0) {
      especie = especies[Math.floor(Math.random() * especies.length)];
      try { sessionStorage.setItem(CLAVE_DEL_MITPET, especie); } catch (error) { /* se juega igual */ }
    }
    return { species: especie, name: h.esp[especie][0] };
  }

  function ponTexto(selector, texto) {
    var donde = p(selector);
    if (donde) donde.textContent = texto;
  }

  /* Abre el juego en su marco. Pulsar «Jugar» otra vez lo abre de nuevo. */
  function abre(marco, juego) {
    ventana = $marcoDelJuego.abre(marco, Jg(juego), "Minijuego", function () { abre(marco, juego); });
  }

  /* Cuando el juego avisa que ya cargó, se le manda con quién se juega. Del final no hay nada que anotar: de
     visita no se guarda nada, y la invitación a crear la cuenta ya va en la tarjeta final del juego. */
  function escucha(marco, juego) {
    addEventListener("message", function (evento) {
      if (!ventana || evento.source !== ventana.contentWindow || (evento.data || {}).tipo !== "listo") return;
      $marcoDelJuego.ensena(ventana);
      ventana.contentWindow.postMessage({ tipo: "jugar", juego: juego, pet: mitpetDeMuestra(), sonido: true, musica: true, visita: true }, location.origin);
      ventana.focus();
    });
  }

  return {
    /* Para las otras páginas que se abren de visita (la Aventura, en $aventura). */
    invita: invita,
    mitpet: mitpetDeMuestra,

    /* Página de un juego. `marco` es el recuadro donde se abre. */
    juego: function (marco, juego) {
      var pagina = "juego-" + juego + ".html", boton = p("#jugar"), pideCuenta = juego === JUEGO_QUE_PIDE_CUENTA;
      ponTexto("#premios-hoy", "Los premios piden cuenta");
      ponTexto("#record", "Se guarda con tu cuenta");
      invita(pideCuenta
        ? "<b>El Gran Tablero pide cuenta</b>, porque al llegar a la meta reparte el Cofre del Gran Árbol. Los demás juegos del salón puedes probarlos de visita."
        : "<b>Estás de visita.</b> Juega cuanto quieras: con tu cuenta ganas Mitopuntos y guardas tus récords.", pagina);
      if (!boton) return;
      if (!pideCuenta) escucha(marco, juego);
      boton.addEventListener("click", function () {
        if (pideCuenta) location.href = paraCrearCuenta(pagina);
        else abre(marco, juego);
      });
    },

    /* Salón de juegos: la lista se ve igual que con cuenta; solo se agrega la invitación. */
    salon: function () {
      invita("<b>Estás de visita.</b> Entra a cualquier juego y pruébalo: con tu cuenta ganas Mitopuntos, guardas tus récords y abres el Gran Tablero.", "juegos.html");
    }
  };
}
/* fin visita257 */
/* talentos259 */
/* Talentos de especie (v25.9): cada especie tiene uno de seis talentos y a cada juego le conviene uno. El talento
   cuenta cuando los dos coinciden y el vínculo con la criatura llegó al nivel 2; mejora en el 4 y en el 6 deja una
   estela. Aquí va lo que el portal sabe de eso según quién juega: en la página de cada juego (con quién se entra,
   con cuál otra criatura se podría entrar y si se entra sin talento), en el Salón de juegos (dónde cuenta el de la
   criatura que acompaña), en la ficha de la criatura y en los récords, que se guardan aparte con y sin talento.
   Lo que el talento hace dentro del juego está en herramientas/juegos3d (src/talentos.js).

   La tabla (talentos, especies y juegos) es herramientas/juegos3d/src/datos/talentos.json: la pone aquí el paso
   «talentos» de herramientas/v259, para que el portal y los juegos lean lo mismo. Ese paso también deja en las
   páginas lo que es igual para todos (el recuadro «Talento que conviene» de cada juego y las etiquetas del Salón
   y del Refugio); las etiquetas de aquí se escriben igual que las suyas (ver `etiqueta` en cambios/talentos.py).
   Del portal usa: p y O (buscan uno o todos los elementos), b (escapa texto), q (número con comas), c (la partida),
   x (hay cuenta), Y (la criatura que acompaña), ne (retrato de una criatura), R (lo que pide la dirección),
   h.juegos (títulos de los juegos) y MITOPIA_V237.nivelDeVinculo.
   Fuente: herramientas/v259/recursos/talentos.portal.js */
function $talentos() {
  var TABLA = {"niveles":{"activa":2,"mejora":4,"brilla":6},"talentos":{"alas":{"nombre":"Alas","lema":"Planea y da doble salto","color":"#4dabf7","icono":"img/talentos/alas.svg"},"aletas":{"nombre":"Aletas","lema":"Nada más rápido y aguanta las corrientes","color":"#22c1b0","icono":"img/talentos/aletas.svg"},"zancada":{"nombre":"Zancada","lema":"Arranca veloz","color":"#ff9f43","icono":"img/talentos/zancada.svg"},"fuerza":{"nombre":"Fuerza","lema":"Rompe un obstáculo por partida","color":"#ff6b6b","icono":"img/talentos/fuerza.svg"},"suerte":{"nombre":"Suerte","lema":"Atrae lo que brilla cerca","color":"#f5b700","icono":"img/talentos/suerte.svg"},"memoria":{"nombre":"Memoria","lema":"Segundos extra y una pista","color":"#9775fa","icono":"img/talentos/memoria.svg"}},"especies":{"aeris":"alas","celeste":"alas","flamas":"alas","pip":"alas","plumas":"alas","siseo":"alas","zumbis":"alas","burbu":"aletas","croac":"aletas","keta":"aletas","nebulo":"aletas","nutro":"aletas","pipin":"aletas","aullo":"zancada","brinco":"zancada","chispita":"zancada","pelusa":"zancada","zarpon":"zancada","zig":"zancada","gordis":"fuerza","jabato":"fuerza","krok":"fuerza","pintas":"fuerza","rino":"fuerza","ruge":"fuerza","brotin":"suerte","kipo":"suerte","peco":"suerte","pelusi":"suerte","pompon":"suerte","rulito":"suerte","draco":"memoria","ignis":"memoria","mono":"memoria","ruko":"memoria","trompo":"memoria","zen":"memoria"},"juegos":{"trineo":{"talento":"alas"},"vuelohada":{"talento":"alas"},"ascenso":{"talento":"alas"},"saltos":{"talento":"alas"},"nado":{"talento":"aletas"},"rebotelago":{"talento":"aletas"},"patinaje":{"talento":"aletas"},"lava":{"talento":"zancada"},"dunas":{"talento":"zancada"},"meteoritos":{"talento":"zancada"},"rebotecoco":{"talento":"zancada"},"vagoneta":{"talento":"fuerza"},"guardianes":{"talento":"fuerza"},"pelota":{"talento":"fuerza"},"juguetes":{"talento":"fuerza"},"fantasmas":{"talento":"fuerza"},"petalos":{"talento":"suerte"},"luciernagas":{"talento":"suerte"},"asteroides":{"talento":"suerte"},"torre":{"talento":"suerte"},"ritmo":{"talento":"suerte"},"memoplaza":{"talento":"memoria"},"memorama":{"talento":"memoria"},"coro":{"talento":"memoria"},"espiritus":{"talento":"memoria"},"calaveritas":{"talento":"memoria"},"coco":{"talento":"memoria"}}};
  var NIVELES = TABLA.niveles;
  var GRADO = { dormido: 0, activo: 1, mejorado: 2 };
  var SIN_TALENTO = "entra-sin-talento";               /* la casilla «Entrar sin talento» de la página del juego */
  var SALON_CON_TALENTO = "talento";                   /* records.html?talento=1 muestra las marcas con talento */

  function talentoDe(criatura) { return TABLA.especies[criatura.species] || null; }
  function talentoDelJuego(juego) { return (TABLA.juegos[juego] || {}).talento || null; }

  /* Nivel de vínculo de una criatura, de 1 a 6. */
  function vinculo(criatura) { return window.MITOPIA_V237.nivelDeVinculo(criatura); }

  /* Cuánto cuenta el talento de una criatura en un juego: dormido, activo o mejorado. */
  function grado(criatura, juego) {
    var suyo = talentoDe(criatura), nivel = vinculo(criatura);
    if (!suyo || suyo !== talentoDelJuego(juego) || nivel < NIVELES.activa) return GRADO.dormido;
    return nivel >= NIVELES.mejora ? GRADO.mejorado : GRADO.activo;
  }

  /* Etiqueta de un talento: su icono y su nombre, con su color. */
  function etiqueta(talento) {
    var ficha = TABLA.talentos[talento];
    return '<span class="tal-chip" style="--tal:' + b(ficha.color) + '"><img class="tal-ico" src="' + b(ficha.icono)
      + '" width="18" height="18" alt="">' + b(ficha.nombre) + "</span>";
  }

  /* Cómo le va a una criatura en un juego, en una frase corta. */
  function comoLeVa(criatura, juego) {
    var nivel = vinculo(criatura), cuenta = grado(criatura, juego);
    if (talentoDe(criatura) !== talentoDelJuego(juego)) return "su talento no cuenta en este juego";
    if (cuenta === GRADO.dormido) return "su talento despierta con el vínculo en nivel " + NIVELES.activa + " (va en el " + nivel + ")";
    if (cuenta === GRADO.activo) return "su talento cuenta (vínculo nivel " + nivel + "; mejora en el " + NIVELES.mejora + ")";
    return "su talento cuenta, ya mejorado (vínculo nivel " + nivel + ")" + (nivel >= NIVELES.brilla ? " y deja su estela" : "");
  }

  /* La criatura que entra a jugar, con su retrato y cómo le va aquí. */
  function quienEntra(criatura, juego) {
    var suyo = talentoDe(criatura), cuenta = grado(criatura, juego) > GRADO.dormido;
    return '<div class="tal-entra">' + ne(c.active, 64, "Retrato de " + criatura.name)
      + "<p><b>" + b(criatura.name) + " entra a jugar.</b> " + (suyo ? etiqueta(suyo) + " " : "") + b(comoLeVa(criatura, juego)) + "."
      + (cuenta ? ' <span class="nota">Las partidas con talento tienen su propia tabla de récords.</span>' : "") + "</p></div>"
      + (cuenta ? '<p><label class="tal-sin"><input type="checkbox" id="' + SIN_TALENTO + '"> Entrar sin talento</label> '
        + '<span class="nota">Así la partida va a la tabla sin talento y sirve para los retos entre jugadores.</span></p>' : "");
  }

  /* Las demás criaturas del jugador: tocar una la vuelve la que acompaña, y con ella se entra. */
  function otrasCriaturas(juego) {
    var otras = c.pets.map(function (criatura, i) { return { criatura: criatura, i: i }; })
      .filter(function (otra) { return otra.i !== c.active; });
    if (!otras.length) return "";
    return '<p class="tal-otras-t">O entra con otra de tus criaturas:</p><div class="tal-otras">' + otras.map(function (otra) {
      var suyo = talentoDe(otra.criatura), cuenta = grado(otra.criatura, juego) > GRADO.dormido;
      return '<a class="tal-opc' + (cuenta ? " cuenta" : "") + '" href="juego-' + b(juego) + ".html?accion=activa&i=" + otra.i + '">'
        + ne(otra.i, 48, "Retrato de " + otra.criatura.name) + "<span><b>" + b(otra.criatura.name) + "</b>"
        + (suyo ? etiqueta(suyo) : "") + "<small>" + b(comoLeVa(otra.criatura, juego)) + "</small></span></a>";
    }).join("") + "</div>";
  }

  /* Los récords de una partida guardada en una de las dos categorías: {juego: {p: puntos, t: cuándo}}. */
  function marcas(clasico, conTalento) {
    if (!conTalento) return clasico.records;
    clasico.recordsTalento = clasico.recordsTalento || {};
    return clasico.recordsTalento;
  }

  return {
    /* Lo que el mensaje «jugar» dice del talento: el nivel de vínculo y si el jugador pidió entrar sin talento.
       La casilla queda fija desde ese momento: el juego ya arrancó con lo que decía. */
    alJugar: function (criatura) {
      var casilla = p("#" + SIN_TALENTO);
      if (casilla) casilla.disabled = true;
      return { vinculo: vinculo(criatura), sinTalento: !!(casilla && casilla.checked) };
    },

    /* Página de un juego, con cuenta: quién entra y con quién más se podría entrar. */
    juego: function (juego) {
      var lugar = p("#talento-dyn"), acompana = x ? Y() : null;
      if (lugar && acompana) lugar.innerHTML = quienEntra(acompana, juego) + otrasCriaturas(juego);
    },

    /* Salón de juegos: resalta los juegos donde cuenta el talento de la criatura que acompaña. */
    salon: function () {
      var acompana = x ? Y() : null;
      if (!acompana) return;
      O(".tal-linea[data-j]").forEach(function (linea) {
        if (grado(acompana, linea.dataset.j) === GRADO.dormido) return;
        linea.classList.add("cuenta");
        linea.title = "Aquí cuenta el talento de " + acompana.name;
      });
    },

    /* Ficha de una criatura: su talento, cómo va y en qué juegos conviene. */
    deCriatura: function (criatura) {
      var talento = talentoDe(criatura), nivel = vinculo(criatura);
      if (!talento) return "";
      var juegos = Object.keys(TABLA.juegos).filter(function (juego) { return TABLA.juegos[juego].talento === talento; });
      var estado = nivel >= NIVELES.mejora ? "mejorado" + (nivel >= NIVELES.brilla ? ", con estela" : "")
        : nivel >= NIVELES.activa ? "activo; mejora con el vínculo en nivel " + NIVELES.mejora
          : "dormido; despierta con el vínculo en nivel " + NIVELES.activa;
      return '<p class="tal-ficha"><b>Talento:</b> ' + etiqueta(talento) + " " + b(TABLA.talentos[talento].lema) + ' <span class="nota">(' + estado
        + ")</span><br><b>Le conviene:</b> " + juegos.map(function (juego) {
          return '<a href="juego-' + b(juego) + '.html">' + b((h.juegos[juego] || [juego])[0]) + "</a>";
        }).join(", ") + ".</p>";
    },

    /* Los récords del jugador en la categoría de la partida que acaba de terminar (`talento` es '' si no contó). */
    marcasDeLaPartida: function (talento) { return marcas(c.clasico, !!talento); },

    /* «Tu récord» en la página de un juego: la marca sin talento y, si la hay, la marca con talento. */
    recordDe: function (juego) {
      var sinTalento = marcas(c.clasico, false)[juego], conTalento = marcas(c.clasico, true)[juego];
      if (!sinTalento && !conTalento) return "aún no tienes récord";
      return (sinTalento ? q(sinTalento.p) + " puntos" : "sin talento: aún no")
        + (conTalento ? '<br><small class="nota">con talento: ' + q(conTalento.p) + " puntos</small>" : "");
    },

    /* Salón de la fama de este dispositivo: los récords de una partida guardada, en la categoría que se está viendo. */
    marcasDelSalon: function (clasico) { return marcas(clasico, R.has(SALON_CON_TALENTO)) || {}; },

    /* Salón de la fama de este dispositivo: las dos pestañas, «Sin talento» y «Con talento». */
    pestanasDelSalon: function () {
      var conTalento = R.has(SALON_CON_TALENTO);
      return '<p class="tal-pestanas"><a class="btn chico' + (conTalento ? " gris" : "") + '" href="records.html"'
        + (conTalento ? "" : ' aria-current="page"') + '>Sin talento</a> <a class="btn chico' + (conTalento ? "" : " gris")
        + '" href="records.html?' + SALON_CON_TALENTO + '=1"' + (conTalento ? ' aria-current="page"' : "") + ">Con talento</a></p>";
    }
  };
}
/* fin talentos259 */
/* escalada260 */
/* La Escalada del Gran Árbol (v26.0): el reto del día. Se sube el Gran Árbol piso por piso, cada piso es uno de los
   juegos del Salón en versión relámpago, y todos reciben la misma escalada cada día. El juego en sí vive en
   herramientas/juegos3d (src/escalada/); para el portal es un juego más: se abre, premia y guarda su récord con lo
   mismo que los demás (M.juego). Aquí va lo único que es suyo: la tabla del día, que guarda el servidor.

   El servidor vuelve a sacar los puntos de cada escalada antes de anotarla (supabase/v26.0-escalada.sql). La manda
   en-linea.js al terminar la partida, y cuando el servidor contesta avisa con «record»: ahí se vuelve a pintar.

   Del portal usa: p (busca un elemento), b (escapa texto), q (número con comas), x (hay cuenta) y MITOPIA_NUBE245
   (nube: espera la conexión con el Mundo en línea; rpc: llama una función del servidor).
   Fuente: herramientas/v260/recursos/escalada.portal.js */
function $escalada() {
  var JUEGO = "escalada";
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var MEDALLAS = { 1: "🥇", 2: "🥈", 3: "🥉" };

  var CARGANDO = '<p class="centro mini">Cargando la tabla de hoy…</p>';
  var PIDE_CUENTA = '<p class="nota">Con tu cuenta, tu mejor escalada del día entra a esta tabla y compites con todos.</p>';
  var SIN_LA_TABLA = { titulo: "No llegó la tabla de hoy", texto: "Puedes subir igual, pero sin conexión esa escalada no entrará a la tabla.", chica: true };
  var NO_ENTRO = '<p class="aviso mal">El servidor no pudo validar tu última escalada, así que no entró a la tabla.</p>';

  /* «2026-12-26» → «26 de diciembre». */
  function fechaLarga(dia) {
    var partes = String(dia).split("-");
    return Number(partes[2]) + " de " + MESES[Number(partes[1]) - 1];
  }

  function pisos(cuantos) { return cuantos === 1 ? "1 piso" : q(cuantos) + " pisos"; }

  function renglon(fila) {
    return "<tr" + (fila.yo ? ' class="yo"' : "") + '><td class="c">' + (MEDALLAS[fila.lugar] || fila.lugar) + "</td><td>" + b(fila.nick)
      + ' <small class="nota">nivel ' + q(fila.nivel) + '</small></td><td class="n">' + q(fila.pisos) + '</td><td class="n">' + q(fila.puntos) + "</td></tr>";
  }

  /* La tabla del día como la manda el servidor: { dia, jugadores, tabla: [{ lugar, nick, nivel, puntos, pisos, yo }],
     yo: { lugar, puntos, pisos } o nada si quien mira no ha subido hoy }. */
  function tablaDelDia(datos) {
    var encabezado = '<p class="esc-hoy"><b>Hoy, ' + b(fechaLarga(datos.dia)) + "</b> · "
      + (datos.jugadores === 1 ? "1 jugador ha subido" : q(datos.jugadores) + " jugadores han subido") + "</p>";
    if (!datos.tabla.length) return encabezado + '<p class="vacio">Nadie ha subido hoy todavía. ¡Estrena la tabla!</p>';
    var estaEnLaTabla = datos.tabla.some(function (fila) { return fila.yo; });
    return encabezado + '<table class="tabla esc-tabla"><tr><th>Lugar</th><th>Jugador</th><th>Pisos</th><th>Puntos</th></tr>'
      + datos.tabla.map(renglon).join("") + "</table>"
      + (datos.yo && !estaEnLaTabla ? '<p class="nota">Tú vas en el lugar ' + q(datos.yo.lugar) + " con " + q(datos.yo.puntos) + " puntos (" + pisos(datos.yo.pisos) + ").</p>" : "")
      + (datos.yo ? "" : '<p class="nota">Todavía no subes hoy: tu primera escalada te pone en la tabla.</p>');
  }

  /* Pide la tabla al servidor y la pinta. `antes` es un aviso que va arriba de ella. */
  function trae(caja, conexion, antes) {
    return window.MITOPIA_NUBE245.rpc(conexion, "escalada_tabla", {}).then(function (datos) {
      caja.innerHTML = antes + tablaDelDia(datos);
    }, function (error) {
      MITOPIA_ESTADO.fallo(caja, error, Object.assign({ alReintentar: function () { trae(caja, conexion, antes); } }, SIN_LA_TABLA));
      caja.insertAdjacentHTML("afterbegin", antes);
    });
  }

  return {
    /* Página de un juego: si es la de la Escalada, pinta la tabla del día y la renueva con cada escalada anotada. */
    pagina: function (juego) {
      var caja = p("#escalada-dyn");
      if (juego !== JUEGO || !caja) return;
      if (!x) { caja.innerHTML = PIDE_CUENTA; return; }
      caja.innerHTML = CARGANDO;
      window.MITOPIA_NUBE245.nube().then(function (conexion) {
        if (!conexion) { MITOPIA_ESTADO.sinMundo(caja, Object.assign({ alReintentar: function () { $escalada().pagina(juego); } }, SIN_LA_TABLA)); return; }
        trae(caja, conexion, "");
        conexion.n.on("record", function (anotada) { trae(caja, conexion, anotada && anotada.ok ? "" : NO_ENTRO); });
      });
    }
  };
}

/* Cuántos de los juegos del Salón tienen récord en esa lista ({ juego: { p, t } }). El Gran Tablero y la Escalada
   guardan su récord junto a los demás, pero no son de los 27 juegos del Salón: no cuentan para «Juega los 27
   juegos» ni para el resumen de la partida. */
function $juegosDelSalonCon(records) {
  var APARTE = { tablero: true, escalada: true };
  return Object.keys(records || {}).filter(function (juego) { return !APARTE[juego]; }).length;
}
/* fin escalada260 */
/* aventura261 */
/* Aventuras por tierra (v26.1): el camino de 10 niveles de una tierra. Cada nivel es uno de los juegos de la tierra
   con una pista fija y una meta, y da de 1 a 3 estrellas; el último es el duelo con el guardián. Las estrellas
   juntadas abren los niveles que siguen.

   Cuántas estrellas da una partida lo decide el juego (herramientas/juegos3d, src/aventura/). Aquí va lo que se
   guarda: las mejores estrellas de cada nivel, qué niveles están abiertos y los Mitopuntos por cada estrella nueva.
   Los niveles los trae la página: cada parada del sendero dice su juego, su meta y cuántas estrellas pide (los
   escribe herramientas/v266/cambios/aventura.py a partir de la tabla de niveles del juego).

   Con cuenta, las estrellas van en la partida guardada (clasico.aventuras). De visita se juega igual, pero las
   estrellas duran lo que dure abierta la página.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), q (número con comas), x (hay cuenta), c (la
   partida guardada), Y (la criatura que acompaña), kt (vuelve a leer la partida), Le (la guarda), se (aviso),
   fe (experiencia), qe, Wa y ke (vuelven a pintar el recuadro del jugador), Jg (dirección del juego), Jm (manda
   «jugar» con el retrato), $talentos y $visita.
   Fuente: herramientas/v266/recursos/aventura.portal.js */

/* Lo que se guarda de una Aventura y lo que eso abre, sin página.
   niveles: [{ pide }], en orden; `pide` son las estrellas de la tierra que abren ese nivel.
   premios: { porEstrella, porGuardian }, en Mitopuntos.
   `ganadas` es siempre la lista de las mejores estrellas de cada nivel, en orden. */
function $aventuraAvance(niveles, premios) {
  var ESTRELLAS_POR_NIVEL = 3;

  function numeros() {
    return niveles.map(function (nivel, i) { return i + 1; });
  }

  function unaMarca(estrellas) {
    return Math.max(0, Math.min(ESTRELLAS_POR_NIVEL, Math.floor(+estrellas || 0)));
  }

  /* La lista guardada, en orden: un número de 0 a 3 por nivel, venga como venga. */
  function ordena(guardadas) {
    var lista = Array.isArray(guardadas) ? guardadas : [];
    return niveles.map(function (nivel, i) { return unaMarca(lista[i]); });
  }

  function juntas(ganadas) {
    return ganadas.reduce(function (total, estrellas) { return total + estrellas; }, 0);
  }

  function abierto(numero, ganadas) {
    return juntas(ganadas) >= niveles[numero - 1].pide;
  }

  /* Anota una partida de ese nivel: las estrellas de un nivel nunca bajan y solo las nuevas dan premio.
     Vencer al guardián (el último nivel) da su premio una sola vez, la primera.
     Devuelve { estrellas: las de esta partida, ganadas: la lista ya anotada, nuevas, vencioAlGuardian, mitopuntos,
     seAbrieron: los niveles que esta partida abrió }. */
  function anota(numero, ganadas, estrellas) {
    var antes = ganadas[numero - 1], estaVez = unaMarca(estrellas), despues = ganadas.slice();
    despues[numero - 1] = Math.max(antes, estaVez);
    var nuevas = despues[numero - 1] - antes, vencioAlGuardian = numero === niveles.length && antes === 0 && nuevas > 0;
    return {
      estrellas: estaVez,
      ganadas: despues,
      nuevas: nuevas,
      vencioAlGuardian: vencioAlGuardian,
      mitopuntos: nuevas * premios.porEstrella + (vencioAlGuardian ? premios.porGuardian : 0),
      seAbrieron: numeros().filter(function (otro) { return abierto(otro, despues) && !abierto(otro, ganadas); })
    };
  }

  /* El nivel que toca jugar: el primero abierto que no tiene estrellas; si todos tienen, el primero al que le
     faltan; y si ya están todas, el último. */
  function elQueSigue(ganadas) {
    var abiertos = numeros().filter(function (numero) { return abierto(numero, ganadas); });
    var sinEstrellas = abiertos.filter(function (numero) { return ganadas[numero - 1] === 0; });
    var incompletos = abiertos.filter(function (numero) { return ganadas[numero - 1] < ESTRELLAS_POR_NIVEL; });
    return sinEstrellas.concat(incompletos, niveles.length)[0];
  }

  return {
    porNivel: ESTRELLAS_POR_NIVEL,
    todas: niveles.length * ESTRELLAS_POR_NIVEL,
    ordena: ordena, juntas: juntas, abierto: abierto, anota: anota, elQueSigue: elQueSigue
  };
}

function $aventura() {
  var EXPERIENCIA_POR_NIVEL = 6;          /* la misma que da una partida con premio en el Salón de juegos */
  var SIN_CRIATURA = "Necesitas una criatura para jugar. Adopta una en el Refugio.";
  var INVITACION = "<b>Estás de visita.</b> Puedes jugar los niveles; con tu cuenta se guardan tus estrellas y ganas Mitopuntos por cada una.";

  var tierra = "";              /* la tierra de esta página */
  var caja = null;              /* el recuadro de la Aventura */
  var niveles = [];             /* los que trae la página, en orden */
  var avance = null;            /* las reglas de lo guardado, para estos niveles */
  var elegido = null;           /* el nivel que muestra la ficha */
  var enJuego = null;           /* { nivel, criatura, ventana }: el nivel abierto en su marco, o nada */
  var deVisita = [];            /* las estrellas de quien juega sin cuenta */

  /* ---------- lo guardado ---------- */

  function ganadas() {
    return avance.ordena(x ? (c.clasico.aventuras || {})[tierra] : deVisita);
  }

  function guarda(lista) {
    if (!x) { deVisita = lista; return; }
    c.clasico.aventuras = c.clasico.aventuras || {};
    c.clasico.aventuras[tierra] = lista;
  }

  /* ---------- la página ---------- */

  /* Los niveles como los trae la página: cada parada del sendero dice lo suyo. */
  function leeLosNiveles() {
    return O(".av-parada", caja).map(function (parada) {
      var dice = parada.dataset;
      return {
        numero: +dice.nivel, pide: +dice.pide, juego: dice.juego, nombre: dice.nombre, titulo: dice.titulo, meta: dice.meta,
        portada: dice.portada, tamanos: dice.tamanos, parada: parada
      };
    });
  }

  function cuantas(estrellas) {
    return estrellas === 1 ? "1 estrella" : q(estrellas) + " estrellas";
  }

  /* La fila de estrellas de un nivel: las ganadas, encendidas. */
  function fila(tengo) {
    var estrellas = "";
    for (var i = 0; i < avance.porNivel; i++) estrellas += "<i" + (i < tengo ? ' class="si"' : "") + ">★</i>";
    return estrellas;
  }

  // Se busca en toda la página: «Tu avance» va en su propio recuadro, fuera de la caja del sendero y la ficha.
  function ponTexto(selector, texto) {
    p(selector).textContent = texto;
  }

  function pintaElSendero(mias) {
    var sigue = avance.elQueSigue(mias);
    niveles.forEach(function (nivel) {
      var tengo = mias[nivel.numero - 1], abierto = avance.abierto(nivel.numero, mias), parada = nivel.parada;
      parada.classList.toggle("cerrada", !abierto);
      parada.classList.toggle("ganada", tengo > 0);
      parada.classList.toggle("sigue", nivel.numero === sigue && tengo === 0);
      parada.classList.toggle("elegida", nivel === elegido);
      parada.setAttribute("aria-pressed", String(nivel === elegido));
      parada.setAttribute("aria-label", "Nivel " + nivel.numero + ": " + nivel.titulo + ". "
        + (abierto ? tengo + " de " + avance.porNivel + " estrellas" : "Se abre con " + cuantas(nivel.pide)));
      p(".av-estrellas", parada).innerHTML = abierto ? fila(tengo) : "";
    });
    /* Cada paso del sendero sale de un nivel: se pinta andado cuando ese nivel ya tiene estrellas. */
    O(".av-paso", caja).forEach(function (paso, i) { paso.classList.toggle("andado", mias[i] > 0); });
  }

  function pintaLaFicha(mias) {
    var nivel = elegido, tengo = mias[nivel.numero - 1], abierto = avance.abierto(nivel.numero, mias);
    var siguiente = niveles[nivel.numero], portada = p("#av-portada", caja);
    ponTexto("#av-titulo", "Nivel " + nivel.numero + " · " + nivel.titulo);
    ponTexto("#av-meta", nivel.meta);
    ponTexto("#av-de", nivel.nombre ? "Juego: " + nivel.nombre : "El duelo con " + caja.dataset.guardian);
    if (portada.getAttribute("src") !== nivel.portada) {
      portada.srcset = nivel.tamanos;
      portada.src = nivel.portada;
    }
    portada.classList.toggle("cerrada", !abierto);
    p("#av-estado", caja).innerHTML = abierto
      ? '<span class="av-estrellas">' + fila(tengo) + "</span> " + (tengo ? tengo + " de " + avance.porNivel + " estrellas" : "Todavía sin estrellas")
      : '<i class="av-candado" aria-hidden="true"></i> Se abre con ' + cuantas(nivel.pide) + " de esta Aventura. Te faltan " + q(nivel.pide - avance.juntas(mias)) + ".";
    p("#jugar", caja).hidden = !abierto;
    p("#av-siguiente", caja).hidden = !(tengo > 0 && siguiente && avance.abierto(siguiente.numero, mias));
  }

  function pintaElAvance(mias) {
    var juntas = avance.juntas(mias), guardian = caja.dataset.guardian, ultimo = niveles[niveles.length - 1];
    var cerrado = niveles.filter(function (nivel) { return !avance.abierto(nivel.numero, mias); })[0];
    var falta;
    if (cerrado) falta = "Con " + cuantas(cerrado.pide - juntas) + " más se abre " + (cerrado === ultimo ? "el duelo con " + guardian : "el nivel " + cerrado.numero) + ".";
    else if (mias[ultimo.numero - 1] === 0) falta = "El duelo con " + guardian + " ya está abierto.";
    else if (juntas < avance.todas) falta = "¡Venciste a " + guardian + "! Todavía puedes ganar " + cuantas(avance.todas - juntas) + " más.";
    else falta = "¡Aventura completa! Venciste a " + guardian + " y tienes todas las estrellas.";
    ponTexto("#av-juntas", q(juntas) + " de " + q(avance.todas) + " estrellas");
    p("#av-barra i").style.width = (100 * juntas / avance.todas) + "%";
    ponTexto("#av-falta", falta);
  }

  function pinta() {
    var mias = ganadas();
    pintaElSendero(mias);
    pintaLaFicha(mias);
    pintaElAvance(mias);
  }

  /* ---------- el juego en su marco ---------- */

  function cierraElJuego() {
    enJuego = null;
    p("#av-marco", caja).hidden = true;
    p("#applet", caja).innerHTML = "";
  }

  function elige(nivel) {
    if (nivel === elegido) return;
    cierraElJuego();
    elegido = nivel;
    pinta();
  }

  /* Abre el nivel elegido en su marco. Con cuenta se juega con la criatura que acompaña; de visita, con la de muestra. */
  function abre() {
    var nivel = elegido, criatura = x ? Y() : $visita().mitpet();
    if (!criatura) { se(SIN_CRIATURA, true); return; }
    var marco = p("#av-marco", caja);
    var ventana = $marcoDelJuego.abre(p("#applet", caja), Jg(nivel.juego), "Nivel " + nivel.numero + ": " + nivel.titulo, abre);
    ponTexto("#av-pie", "Nivel " + nivel.numero + " de " + niveles.length);
    marco.hidden = false;
    marco.scrollIntoView({ block: "nearest" });
    enJuego = { nivel: nivel, criatura: criatura, ventana: ventana };
  }

  /* El juego ya cargó: se le dice con quién se juega y qué nivel es. */
  function empieza() {
    var nivel = enJuego.nivel, ventana = enJuego.ventana;
    var mensaje = { tipo: "jugar", juego: nivel.juego, pet: JSON.parse(JSON.stringify(enJuego.criatura)), aventura: { tierra: tierra, nivel: nivel.numero } };
    $marcoDelJuego.ensena(ventana);
    if (x) Jm(ventana.contentWindow, enJuego.criatura, Object.assign(mensaje, { sonido: c.sound !== false, musica: c.music !== false }, $talentos().alJugar(enJuego.criatura)));
    else ventana.contentWindow.postMessage(Object.assign(mensaje, { sonido: true, musica: true, visita: true }), location.origin);
    ventana.focus();
  }

  /* Lo que se le dice al jugador al terminar un nivel. */
  function cuenta(nivel, anotado) {
    var guardian = caja.dataset.guardian, estrellas = anotado.estrellas;
    if (estrellas === 0) return ["No se logró la meta del nivel " + nivel.numero + ". ¡Inténtalo otra vez!"];
    var dice = [(anotado.vencioAlGuardian ? "¡Venciste a " + guardian + "! " : "¡Nivel " + nivel.numero + " superado! ") + "Ganaste " + cuantas(estrellas) + "."];
    if (anotado.nuevas && x) dice.push((anotado.nuevas === 1 ? "1 es nueva" : anotado.nuevas + " son nuevas") + ": +" + q(anotado.mitopuntos) + " Mitopuntos.");
    if (!anotado.nuevas) dice.push("Ya tenías " + (estrellas === 1 ? "esa estrella" : "esas estrellas") + ", así que no hay premio nuevo.");
    if (anotado.seAbrieron.length) {
      dice.push(anotado.seAbrieron[0] === niveles.length ? "¡Se abrió el duelo con " + guardian + "!"
        : anotado.seAbrieron.length === 1 ? "Se abrió el nivel " + anotado.seAbrieron[0] + "."
          : "Se abrieron los niveles " + anotado.seAbrieron[0] + " a " + anotado.seAbrieron[anotado.seAbrieron.length - 1] + ".");
    }
    if (!x) dice.push("Con tu cuenta se guardan tus estrellas.");
    return dice;
  }

  /* El nivel terminó. Antes de anotar se vuelve a leer la partida guardada: así una estrella ganada en otra pestaña
     no se paga dos veces. */
  function termina(estrellas) {
    var nivel = enJuego.nivel;
    if (x) kt();
    var anotado = avance.anota(nivel.numero, ganadas(), estrellas), dice = cuenta(nivel, anotado);
    guarda(anotado.ganadas);
    if (x) {
      c.stats.games = (c.stats.games | 0) + 1;
      c.coins += anotado.mitopuntos;
      if (anotado.nuevas) fe(EXPERIENCIA_POR_NIVEL, dice);
      Le();
      qe(); Wa(); ke();
    }
    se(dice.join(" "));
    pinta();
  }

  /* Los mensajes del juego abierto: «listo» al cargar y «fin» al terminar cada partida del nivel. */
  function escucha(evento) {
    var datos = evento.data || {}, delNivel = datos.aventura || {};
    if (!enJuego || evento.source !== enJuego.ventana.contentWindow) return;
    if (datos.tipo === "listo") { empieza(); return; }
    if (datos.tipo !== "fin" || datos.juego !== enJuego.nivel.juego) return;
    if (delNivel.tierra === tierra && delNivel.nivel === enJuego.nivel.numero) termina(delNivel.estrellas);
  }

  return {
    /* Página de la Aventura de una tierra. */
    pagina: function (deLaPagina) {
      caja = p("#aventura");
      if (!caja) return;
      tierra = deLaPagina;
      niveles = leeLosNiveles();
      avance = $aventuraAvance(niveles, { porEstrella: +caja.dataset.porEstrella, porGuardian: +caja.dataset.porGuardian });
      elegido = niveles[avance.elQueSigue(ganadas()) - 1];
      if (!x) $visita().invita(INVITACION, "aventura-" + tierra + ".html");
      niveles.forEach(function (nivel) { nivel.parada.addEventListener("click", function () { elige(nivel); }); });
      p("#jugar", caja).addEventListener("click", abre);
      p("#av-siguiente", caja).addEventListener("click", function () { elige(niveles[elegido.numero]); });
      addEventListener("message", escucha);
      pinta();
    }
  };
}
/* fin aventura261 */
/* paisaje */
/* Paisaje sonoro: la música de cada tierra (v26.3) y el ambiente de cada lugar (v26.5).

   Cada tierra tiene su tema. En su mapa suena la base; dentro de un edificio entra la melodía; en un juego entra el
   ritmo, y eso lo toca el juego mismo con la misma partitura. El tema sigue el reloj del mundo: al cambiar de
   página retoma donde iba. En el Cuarto puede sonar uno de los discos ganados ($discos).

   Y cada lugar tiene su ambiente: el horno y la campanita en la panadería, monedas en el banco, burbujas en Coralina.
   Una página que no es un lugar (Ajustes, la mochila) no tiene ambiente.

   Las dos cosas vienen apagadas. Se encienden con los botones «Música» y «Ambiente» que van al final de las migas de cada
   página (o en Ajustes) y con ese mismo botón se callan.

   Cómo suenan vive en paisaje-sonoro.js (fuente: herramientas/paisaje-sonoro/src), que solo se pide si algo está
   encendido. Aquí va lo que decide el portal: qué le toca a cada página, las preferencias y los botones.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), A (lo que esa página muestra: un platillo, un
   juego), R (parámetros de la dirección), ae (las preferencias), T (lo guardado en el navegador), Ye (el sonido del
   portal, dueño del contexto de audio), $ti (la tierra del mapa que se está viendo) y $tt (los nombres de las tierras).
   Solo eso: lo demás del portal vive dentro de otros bloques y desde aquí no se alcanza (lo vigila pruebas/portal.test.mjs).
   Fuente: herramientas/paisaje-sonoro/portal/paisaje.portal.js */

/* El ambiente de cada mapa, por su tierra. */
var $AMBIENTE_DEL_MAPA = {
  central: "mar", isla: "bosque", aurora: "nevada", caldera: "maquinas", coralina: "submarino", cempasuchil: "ofrenda",
  draco: "cumbre", dulce: "golosinas", heroes: "plaza", oasis: "desierto"
};

/* El ambiente de cada edificio, por el tipo de su página. Los platillos gigantes comparten tipo: van con su nombre. */
var $AMBIENTE_DE_LA_PAGINA = {
  bosque: "arbol donaciones jardin mirador",
  agua: "diarias fuente regalo",
  horno: "pastel platillo:pan",
  cocina: "cocina platillo:omelette platillo:sopa",
  golosinas: "platillo:gelatina",
  fonda: "comedor",
  mercado: "bazar mercado puesto tienda tiendas trueques",
  monedas: "banco caja-fuerte",
  costura: "boutique",
  pintura: "colorear pinceles",
  biblioteca: "biblioteca farmacia jugadores noticias",
  museo: "album especies galeria records",
  estrellas: "cielo",
  feria: "juegos pinata rueda",
  plaza: "plaza vecinos",
  refugio: "adoptar",
  hogar: "adviento casa criaturas cuarto"
};

/* Los lugares de las tierras que no suenan como su página: el salón de juegos de las Grutas de hielo es una cueva. */
var $AMBIENTE_DEL_LUGAR = {
  agua: "isla-orilla-del-rio isla-rio oasis-puente-de-las-palmeras",
  cocina: "caldera-fonda-del-fogon cempasuchil-botica-de-pociones",
  costura: "aurora-ropa-de-invierno caldera-sastreria-de-tuercas",
  cueva: "aurora-grutas-de-hielo caldera-grutas-de-cuarzo",
  cumbre: "draco-puerto-de-dirigibles isla-globo",
  forja: "caldera-taller-del-hojalatero draco-forja-de-cristales",
  maquinas: "caldera-casa-del-consejo caldera-estacion-de-vapor dulce-fabrica-de-caramelos",
  mar: "heroes-faro-del-puerto heroes-puerto-viejo",
  ofrenda: "cempasuchil-panteon-de-las-ofrendas",
  pintura: "coralina-taller-submarino",
  plaza: "cempasuchil-mariachi-del-mas-alla",
  submarino: "coralina-baul-de-las-mareas coralina-casitas-de-concha",
  taller: "aurora-taller-de-juguetes aurora-taller-de-regalos caldera-faroles-de-chispa"
};

/* Qué suena en una página, sin página: se prueba suelto.
   pagina: el tipo de página. muestra: lo que esa página muestra. deLaPagina: la tierra de un mapa («central» en el mapa
   del mundo). lugar: la clave «?en=<tierra>-<lugar>» de un interior. tierras: las que tienen tema. recordada: la última
   por la que pasó el jugador.
   Devuelve { tierra, sitio, ambiente }, con el ambiente vacío si la página no es un lugar, o null si el sonido de esa
   página lo lleva el juego. */
function $paisajeDe(pagina, muestra, deLaPagina, lugar, tierras, recordada) {
  var LO_LLEVA_EL_JUEGO = { juego: 1, aventura: 1 }, DE_CASA = "isla";
  var clave = String(lugar || ""), delLugar = clave.split("-")[0];
  var conocida = function (tierra) { return tierras.indexOf(tierra) >= 0; };
  var busca = function (tabla, que) {
    return Object.keys(tabla).filter(function (ambiente) { return tabla[ambiente].split(" ").indexOf(que) >= 0; })[0] || "";
  };
  var deLaTabla = function () {
    return busca($AMBIENTE_DEL_LUGAR, clave) || busca($AMBIENTE_DE_LA_PAGINA, pagina) || busca($AMBIENTE_DE_LA_PAGINA, pagina + ":" + muestra);
  };
  if (LO_LLEVA_EL_JUEGO[pagina]) return null;
  if (conocida(delLugar)) return { tierra: delLugar, sitio: "lugar", ambiente: deLaTabla() };
  if (conocida(deLaPagina)) return { tierra: deLaPagina, sitio: "mapa", ambiente: $AMBIENTE_DEL_MAPA[deLaPagina] };
  return { tierra: conocida(recordada) ? recordada : DE_CASA, sitio: "lugar", ambiente: deLaTabla() };
}

function $paisaje() {
  var GUION = "paisaje-sonoro.js", PREFERENCIAS = "mitopia_pref", RECORDADA = "mitopia_tierra_sonora";
  var MUNDO = "central";                      // el tema del mapa del mundo, que no es de ninguna tierra
  var GESTOS = ["pointerdown", "keydown"];     // los navegadores solo dejan sonar después de uno
  var que = null, disco = null, pedido = null, alCambiar = null;

  /* Las dos cosas que suenan. La clave es el nombre de su preferencia y de su parte en paisaje-sonoro.js. */
  var musica = {
    clave: "musica", nombre: "♪ Música", apagada: "♪ Música (apagada)", boton: null,
    pide: function () { return disco ? [disco.tierra, "disco"] : [que.tierra, que.sitio]; },
    ayuda: function (si) {
      var cual = disco ? "el disco «" + disco.titulo + "»" : "la música de esta tierra: " + ($tt[que.tierra] || "Mapa del mundo");
      return si ? "Suena " + cual + ". Toca para callar." : "Toca para oír " + cual + ".";
    }
  };
  var ambiente = {
    clave: "ambiente", nombre: "≈ Ambiente", apagada: "≈ Ambiente (apagado)", boton: null,
    pide: function () { return [que.ambiente, que.tierra, que.sitio]; },
    ayuda: function (si) { return si ? "Suena este lugar. Toca para callar." : "Toca para oír cómo suena este lugar."; }
  };
  var sonidos = [ambiente, musica];

  function encendido(sonido) { return ae()[sonido.clave] === true; }

  /* La tierra del mapa que se está viendo; en una página que no es un mapa, ninguna. */
  function delMapa() { return _ === "mapa" ? MUNDO : $ti; }

  function conTema() { return Object.keys($tt).concat(MUNDO); }

  function recordada() {
    try { return sessionStorage.getItem(RECORDADA) || ""; } catch (error) { return ""; }
  }

  function recuerda(tierra) {
    try { sessionStorage.setItem(RECORDADA, tierra); } catch (error) { /* sin guardado, las páginas sin tierra suenan al Centro de Mitopía */ }
  }

  /* Pide el guion de los sonidos, una sola vez. */
  function pide() {
    if (!pedido) {
      pedido = new Promise(function (listo, falla) {
        var guion = z.createElement("script");
        guion.src = GUION;
        guion.onload = listo;
        guion.onerror = falla;
        z.head.appendChild(guion);
      });
    }
    return pedido;
  }

  /* Donde el botón no se ve (una página que esconde sus migas) tampoco suena: nada suena sin su botón para callarlo. */
  function puedeSonar(sonido) {
    return encendido(sonido) && !z.hidden && !!sonido.boton && sonido.boton.getClientRects().length > 0;
  }

  function suena() {
    var contexto = sonidos.some(puedeSonar) && Ye.ctx();
    if (!contexto) return;
    if (contexto.state === "suspended") contexto.resume();
    pide().then(function () {
      sonidos.filter(puedeSonar).forEach(function (sonido) {
        var aparato = window.MitopiaPaisaje[sonido.clave];
        aparato.toca.apply(aparato, [contexto].concat(sonido.pide()));
      });
    }, function () { /* sin el guion (sin conexión, por ejemplo) la página se queda en silencio */ });
  }

  function calla(sonido) {
    if (window.MitopiaPaisaje) window.MitopiaPaisaje[sonido.clave].calla();
  }

  function pinta(sonido) {
    var si = encendido(sonido);
    if (!sonido.boton) return;
    sonido.boton.classList.toggle("on", si);
    sonido.boton.setAttribute("aria-pressed", si ? "true" : "false");
    sonido.boton.textContent = si ? sonido.nombre : sonido.apagada;
    sonido.boton.title = sonido.ayuda(si);
  }

  function pon(sonido, si) {
    var preferencias = ae();
    preferencias[sonido.clave] = si;
    T.set(PREFERENCIAS, preferencias);
    pinta(sonido);
    if (si) suena(); else calla(sonido);
    if (alCambiar) alCambiar();
  }

  function ponBoton(sonido, fila) {
    sonido.boton = z.createElement("button");
    sonido.boton.type = "button";
    sonido.boton.addEventListener("click", function () { pon(sonido, !encendido(sonido)); });
    fila.appendChild(sonido.boton);
    pinta(sonido);
  }

  /* Los botones van al final del caminito de migas, que está en todas las páginas menos la portada: ahí van arriba. */
  function ponLosBotones() {
    var migas = p(".migas"), contenido = p("#contenido"), fila = z.createElement("div");
    fila.className = "sonidos";
    if (que.ambiente) ponBoton(ambiente, fila);
    ponBoton(musica, fila);
    if (migas) migas.appendChild(fila);
    else if (contenido) contenido.insertBefore(fila, contenido.firstChild);
  }

  return {
    /* Al cargar una página, ya pintada por el portal (lo llama el arranque que pone la herramienta). */
    empieza: function () {
      if (p(".sonidos") || !(window.AudioContext || window.webkitAudioContext)) return;
      que = $paisajeDe(_, A, delMapa(), z.documentElement.getAttribute("data-lugar") || R.get("en"), conTema(), recordada());
      if (!que) return;
      recuerda(que.tierra);
      ponLosBotones();
      z.addEventListener("visibilitychange", function () { if (z.hidden) sonidos.forEach(calla); else suena(); });
      if (!sonidos.some(encendido)) return;
      GESTOS.forEach(function (gesto) { z.addEventListener(gesto, suena, { once: true, passive: true }); });
      suena();
    },

    /* Para el Cuarto: pone un disco ({ tierra, titulo }) en lugar del tema de la página, o lo quita con null. */
    ponDisco: function (cual) {
      disco = cual;
      pinta(musica);
      suena();
    },

    /* Enciende la música, como si se tocara su botón. */
    enciendeLaMusica: function () { pon(musica, true); },
    musicaEncendida: function () { return encendido(musica); },
    /* Avisa cuando se enciende o se apaga algo con un botón. */
    cuandoCambie: function (hace) { alCambiar = hace; }
  };
}
/* fin paisaje */
/* discos */
/* Los discos del Cuarto (v26.5): cada tierra tiene el suyo, con su tema completo.

   Un disco se gana jugando los juegos donde suena su tema: los tres de la tierra o, para el del mapa del mundo, el
   Gran Tablero. No hay nada que comprar ni que reclamar: qué discos tiene un jugador se calcula de sus récords, así que
   quien ya había jugado los encuentra ganados. En clasico.discos se guardan dos cosas: cuáles ya se le anunciaron
   (vistos) y cuál puso (suena).

   En el Cuarto hay un estante con los diez. Tocar uno lo pone y enciende la música; tocar el que suena lo quita.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), _ (tipo de página), x (la clave del jugador, o nada si
   está de visita), c (su partida), h (los datos del sitio), Le (guarda la partida), b (escapa texto), $tt (los nombres
   de las tierras) y $escudo (el escudo de una tierra).
   Fuente: herramientas/paisaje-sonoro/portal/discos.portal.js */

var $DISCOS = {
  isla: "Hojas del Gran Árbol", aurora: "Campanas sobre la nieve", caldera: "La máquina no duerme",
  coralina: "Sube la marea", cempasuchil: "Vals de la ofrenda", draco: "El castillo viejo", dulce: "Cajita de caramelo",
  heroes: "Marcha del laurel", oasis: "Tambor del desierto", central: "La vuelta al mundo"
};

/* Los juegos de cada disco y los que al jugador le faltan, sin página: se prueba suelto.
   juegos: los del sitio ({ trineo: ["Trineo veloz", "aurora"] }). marcas: los récords del jugador ({ trineo: … }). */
function $discosDe(juegos, marcas) {
  var DEL_MUNDO = "tablero", DE_TODAS = "escalada";      // el Gran Tablero recorre el mundo y la Escalada mezcla todos los juegos
  var deCual = function (juego) { return juego === DEL_MUNDO ? "central" : juego === DE_TODAS ? "" : juegos[juego][1]; };
  return Object.keys($DISCOS).map(function (tierra) {
    var suyos = Object.keys(juegos).filter(function (juego) { return deCual(juego) === tierra; });
    return { tierra: tierra, titulo: $DISCOS[tierra], juegos: suyos, faltan: suyos.filter(function (juego) { return !marcas[juego]; }) };
  });
}

function $discos(paisaje) {
  var NOTAS_AL_AIRE = 3;
  var discos = [];

  function ganado(disco) { return disco.faltan.length === 0; }
  function deDonde(disco) { return $tt[disco.tierra] || "Mapa del mundo"; }

  function guardado() {
    var suyo = c.clasico.discos = c.clasico.discos || {};
    suyo.vistos = suyo.vistos || [];
    return suyo;
  }

  /* El disco que el jugador dejó puesto, si es suyo. */
  function puesto() {
    return discos.filter(function (disco) { return ganado(disco) && disco.tierra === guardado().suena; })[0] || null;
  }

  /* Anuncia los discos ganados desde la última vez. A quien ya jugaba antes de la v26.5 le llegan juntos en un aviso. */
  function anuncia() {
    var suyo = guardado(), avisos = window.MITOPIA_V236;
    var nuevos = discos.filter(function (disco) { return ganado(disco) && suyo.vistos.indexOf(disco.tierra) < 0; });
    if (!nuevos.length || !avisos) return;
    suyo.vistos = suyo.vistos.concat(nuevos.map(function (disco) { return disco.tierra; }));
    Le();
    avisos.avisa('<i class="disco-vinilo" data-tierra="' + nuevos[0].tierra + '"></i>',
      nuevos.length === 1 ? "¡Ganaste un disco!" : "¡Ganaste " + nuevos.length + " discos!",
      nuevos.length === 1 ? "«" + nuevos[0].titulo + "», la música de " + deDonde(nuevos[0]) + ". Ponlo en tu Cuarto." : "Con la música de las tierras donde has jugado. Ponlos en tu Cuarto.");
    avisos.muestra();
  }

  function queFalta(disco) {
    var enlaces = disco.faltan.map(function (juego) { return '<a href="juego-' + juego + '.html">' + b(h.juegos[juego][0]) + "</a>"; });
    return "Juega " + (enlaces.length > 1 ? enlaces.slice(0, -1).join(", ") + " y " : "") + enlaces[enlaces.length - 1] + ".";
  }

  /* La funda con el escudo de la tierra y su disco asomado. La de uno que falta va vacía. */
  function tarjeta(disco) {
    var es = ganado(disco), marca = es ? "button" : "div";
    return "<" + marca + ' class="disco' + (es ? "" : " falta") + '" data-tierra="' + disco.tierra + '"' + (es ? ' type="button"' : "") + ">" +
      '<span class="disco-funda" aria-hidden="true">' + (es ? '<i class="disco-vinilo" data-tierra="' + disco.tierra + '"></i>' : "") +
      '<span class="disco-tapa">' + $escudo(disco.tierra, 60) + "</span></span>" +
      "<b>" + b(disco.titulo) + "</b><small>" + b(deDonde(disco)) + "</small>" +
      '<small class="disco-estado">' + (es ? "" : queFalta(disco)) + "</small></" + marca + ">";
  }

  /* Deja el estante y el cuarto como lo que suena: el disco puesto da vueltas y del cuarto salen notas. */
  function pinta() {
    var suyo = puesto(), suena = !!suyo && paisaje.musicaEncendida();
    O("#discos button.disco").forEach(function (boton) {
      var es = !!suyo && boton.dataset.tierra === suyo.tierra;
      boton.setAttribute("aria-pressed", es ? "true" : "false");
      boton.classList.toggle("gira", es && suena);
      p(".disco-estado", boton).textContent = !es ? "Poner" : suena ? "Suena ahora" : "Puesto, sin sonar";
    });
    p("#cuarto-dyn .cuarto").classList.toggle("con-disco", suena);
  }

  function toca(tierra) {
    var suyo = puesto(), quita = !!suyo && suyo.tierra === tierra && paisaje.musicaEncendida();
    guardado().suena = quita ? "" : tierra;
    Le();
    paisaje.ponDisco(puesto());
    if (!quita) paisaje.enciendeLaMusica();
    pinta();
  }

  function ponElEstante(cuarto) {
    var notas = "", i;
    for (i = 0; i < NOTAS_AL_AIRE; i++) notas += '<i class="disco-nota" aria-hidden="true">' + (i % 2 ? "♫" : "♪") + "</i>";
    cuarto.insertAdjacentHTML("beforeend", notas);
    (p("#cuarto-dyn .cuarto + .nota") || cuarto).insertAdjacentHTML("afterend",
      '<div class="caja" id="discos"><h2>Discos</h2><div class="in"><p>La música de cada tierra, completa, para que suene en este cuarto. Cada disco se gana en los juegos de su tierra. ' +
      "Tienes <b>" + discos.filter(ganado).length + "</b> de " + discos.length + '.</p><div class="disco-fila">' + discos.map(tarjeta).join("") + "</div></div></div>");
    O("#discos button.disco").forEach(function (boton) { boton.addEventListener("click", function () { toca(boton.dataset.tierra); }); });
    paisaje.cuandoCambie(pinta);
    pinta();
  }

  return {
    /* Al cargar una página, después de que $paisaje empezó. */
    empieza: function () {
      var cuarto = p("#cuarto-dyn .cuarto");
      if (!x || !c || !c.clasico) return;
      discos = $discosDe(h.juegos, Object.assign({}, c.clasico.records, c.clasico.recordsTalento));   // con talento o sin él
      anuncia();
      if (!cuarto) return;
      paisaje.ponDisco(puesto());
      ponElEstante(cuarto);
    }
  };
}
/* fin discos */
/* tesoros */
/* Los objetos de colección con uso: la maleta de expedición, los sueños del Mitpet, los rincones donde despierta cada
   pieza, el Duelo de tesoros, las botellas al mar, las cápsulas del tiempo y la bitácora de las piezas legendarias.

   Aquí va solo lo que hace falta en todas las páginas: cuánto más vale una pieza por lo que ha vivido, la limpieza
   de las marcas de las piezas que ya no son tuyas y quién pide qué. Lo demás vive en la carpeta tesoros/ del sitio
   (fuente: herramientas/tesoros/recursos/tesoros/) y se descarga solo en las páginas que lo usan.

   Usa del portal: c, x, h, $tt, _, A, R, z, p, O, b, q, D, X, K, ne, ke, xe, qe, se, Te, fe, W, ft, je, fa, kt, Le, S, M,
   lo que publican MITOPIA_V236 (tarjetas de aviso) y MITOPIA_V237 (vínculo y gustos), y el medidor del día de los
   juegos ($medidorCuentas y $topeDelDia, de la v26.8) y las tiendas ($surtido, de la v27.2). */

/* La señal de que este sitio ya da uso a los objetos de colección: existe en todas las páginas desde que corre el
   portal. Los módulos de la carpeta tesoros/ se cuelgan de este mismo nombre cuando se descargan. */
window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {};

/* Lo que el portal espera antes de mostrar la página (junto con las letras y el catálogo): que los módulos de los
   tesoros que cambian su acomodo ya la hayan pintado. Así la maleta, el sueño, las cápsulas o el aviso de un rincón
   no empujan lo que ya se estaba viendo. Se cumple siempre, también si un módulo no llega, y el portal tiene su
   propio límite de espera. */
var $tesorosAvisaQueYaPintaron;
var $tesorosYaPintaron = new Promise(function (avisa) { $tesorosAvisaQueYaPintaron = avisa; });

/* Por ciento que vale de más una pieza añejada en una cápsula del tiempo, según los días que pasó enterrada. */
var $TESOROS_ANEJO = { 30: 10, 90: 25, 365: 100 };
/* Los grados de una pieza con bitácora: [puntos de historia que pide, por ciento que vale de más, cómo se le dice]. */
var $TESOROS_GRADOS = [[30, 35, "de leyenda"], [15, 20, "célebre"], [5, 10, "con historia"]];
/* Los puntos de historia que da cada cosa vivida: un viaje, un duelo ganado, un dueño anterior y cada hito (despertar
   en su rincón, ser el tesoro de un Mitpet, salir de una cápsula del tiempo). */
var $TESOROS_PUNTOS = { viaje: 1, duelo: 2, dueno: 2, hito: 3 };

/* Lo que la partida guarda de los tesoros; si aún no guarda nada, una hoja en blanco que no se escribe. */
function $tesorosGuardado() {
  return c && c.clasico && c.clasico.tesoros || {};
}

/* Cuántos ejemplares de una pieza tienes: en la mochila, en la caja fuerte, en el mostrador de tu tienda y enterrados
   en cápsulas del tiempo. */
function $tesorosEjemplares(id) {
  var clave = "acc:" + id, enVenta = c.tienda && c.tienda.stock && c.tienda.stock[clave];
  return (c.owned.indexOf(id) >= 0 ? 1 : 0) + ((c.cajaFuerte || {})[clave] | 0) + (enVenta && enVenta.n > 0 ? enVenta.n | 0 : 0) +
    ($tesorosGuardado().capsulas || []).filter(function (capsula) { return capsula.id === id; }).length;
}

/* La historia de una pieza en números: sus puntos, su grado y cuánto vale de más (en por ciento). Los puntos salen
   de su bitácora, con lo que vale cada cosa en $TESOROS_PUNTOS. */
function $tesorosHistoria(id) {
  var mio = $tesorosGuardado(), hoja = (mio.bitacora || {})[id], anejo = (mio.anejo || {})[id];
  var puntos = 0, grado = null;
  if (hoja) {
    puntos = $TESOROS_PUNTOS.viaje * (hoja.v | 0) + $TESOROS_PUNTOS.duelo * (hoja.g | 0) + $TESOROS_PUNTOS.dueno * Math.max(0, (hoja.u | 0) - 1) +
      $TESOROS_PUNTOS.hito * (((mio.ecos || {})[id] ? 1 : 0) + (hoja.s ? 1 : 0) + (anejo ? 1 : 0));
    grado = $TESOROS_GRADOS.filter(function (fila) { return puntos >= fila[0]; })[0] || null;
  }
  var porAnejo = anejo ? $TESOROS_ANEJO[anejo.d] | 0 : 0;
  return { puntos: puntos, grado: grado ? grado[2] : "", porHistoria: grado ? grado[1] : 0, porAnejo: porAnejo, masValor: (grado ? grado[1] : 0) + porAnejo };
}

/* El valor de una pieza con lo que ha vivido. El portal lo usa en tu tienda: el precio que propone y qué tan pronto
   se vende. Solo cambia el de los accesorios con marcas; todo lo demás vale lo de siempre. Las marcas son de un solo
   ejemplar: mientras tengas dos iguales no se sabe cuál es cuál, y los dos valen lo de catálogo. */
var $valorDeCatalogo = ft;
ft = function (clave) {
  var valor = $valorDeCatalogo(clave);
  if (clave.slice(0, 4) !== "acc:" || !c) return valor;
  var id = clave.slice(4), mas = $tesorosHistoria(id).masValor;
  return mas && $tesorosEjemplares(id) === 1 ? Math.round(valor * (100 + mas) / 10000) * 100 : valor;
};

/* Las marcas de una pieza (añejada, bitácora, descanso) son de ese ejemplar: se van con él cuando sale de tus manos. */
function $tesorosLimpia() {
  var mio = c && c.clasico && c.clasico.tesoros;
  if (!mio) return;
  ["anejo", "bitacora", "descanso"].forEach(function (parte) {
    for (var id in mio[parte]) $tesorosEjemplares(id) || delete mio[parte][id];
  });
}
/* Se limpia al leer la partida, que es cuando tu tienda vende: antes de que una compra traiga otro ejemplar. */
var $leeLaPartida = kt;
kt = function () {
  var leida = $leeLaPartida.apply(this, arguments);
  try { $tesorosLimpia(); } catch (error) { console.error(error); }
  return leida;
};

/* Lo que la maleta le dejó al Mitpet para cuando vuelva (lo llama el regreso de las expediciones): `animo` trae
   cuánto sube cada necesidad, por ejemplo { f: 20, e: 30 }. */
function $tesorosAlVolver(criatura, expedicion) {
  var animo = expedicion.animo;
  if (!criatura.needs || !animo) return;
  for (var necesidad in animo) {
    if (necesidad in criatura.needs) criatura.needs[necesidad] = Math.max(0, Math.min(100, (criatura.needs[necesidad] | 0) + (animo[necesidad] | 0)));
  }
}

/* Cobra un premio que se puede ganar todos los días en un juego de los tesoros (hoy, las victorias repetidas del
   Duelo). Son Mitopuntos de juego, así que entran al medidor del día como los de cualquier partida: se paga lo que
   quepa, y en un día de premio doble, el doble. Devuelve cuánto se pagó. El medidor no reparte aquí experiencia: cada juego de los tesoros da la suya. */
function $tesorosCobraDelDia(juego, premio) {
  var cuentas = $medidorCuentas({ tope: $topeDelDia(), experienciaPorPartida: 0, partidasConExperiencia: 0 });
  var cuenta = cuentas.cobra(cuentas.delDia(c.clasico.medidor, D()), juego, premio * $porDoble("juegos"));
  c.clasico.medidor = cuenta.hoy;
  c.coins += cuenta.pagado;
  return cuenta.pagado;
}

function $tesoros() {
  var CARPETA = "tesoros/", HOJA = CARPETA + "tesoros.css";
  var CATALOGO = "datos-obj.b6dae286.js";               // el paso «modulos» escribe aquí el nombre que tiene en el sitio
  /* Los módulos de cada página (base.js va siempre). Las que no están aquí solo piden algo si una pieza despierta
     en ese lugar o si toca contar el sueño de hoy. */
  var DE_LA_PAGINA = {
    expediciones: ["maleta"], criatura: ["suenos"], jardin: ["capsulas"],
    tesoros: ["maleta", "rivales", "duelo", "ecos", "resonancias", "cofre"],
    resonancias: ["ecos", "resonancias"], duelo: ["rivales", "duelo"], botellas: ["rivales", "ecos", "botellas"]
  };
  /* Donde no se interrumpe: los juegos llenan la pantalla y el Centro de mando es de trabajo. */
  var SIN_AVISOS = { juego: 1, aventura: 1, mando: 1, entrar: 1 };
  var pedidos = {};

  /* El lugar que se está viendo: el que vistió lugares.js («?en=…») o, si no hay, el edificio de esta página. */
  function lugar() {
    return z.documentElement.getAttribute("data-lugar") || _;
  }

  function pideGuion(direccion) {
    if (!pedidos[direccion]) {
      pedidos[direccion] = new Promise(function (listo, falla) {
        var guion = z.createElement("script");
        guion.src = direccion;
        guion.onload = function () { listo(); };
        guion.onerror = function () { delete pedidos[direccion]; falla(new Error("No se pudo cargar " + direccion)); };
        z.head.appendChild(guion);
      });
    }
    return pedidos[direccion];
  }

  /* La hoja de estilos: las páginas de los tesoros ya la traen; en las demás se pide antes de pintar nada. */
  function pideHoja() {
    if (p('link[href="' + HOJA + '"]')) return Promise.resolve();
    return new Promise(function (lista) {
      var hoja = z.createElement("link");
      hoja.rel = "stylesheet";
      hoja.href = HOJA;
      hoja.onload = hoja.onerror = function () { lista(); };
      z.head.appendChild(hoja);
    });
  }

  function pideCatalogo() {
    return h.acc && Object.keys(h.acc).length ? Promise.resolve() : pideGuion(CATALOGO);
  }

  /* Pone al día los Mitopuntos y el nivel que se ven arriba. El portal vuelve a pintar su cabecera desde cero y
     cuenta con que la página se recargue: aquí se le devuelven el retrato, el reloj que ya andaba y el título del
     jugador, y se corrige la barra de hasta arriba, que el portal pinta una sola vez. */
  function ponLaCabecera() {
    var cabecera = p("#jugador"), titulo = p(".titulo-j", cabecera), barra = p('.enlaces a[href="banco.html"] b');
    var seQuedan = [".avatar", "#reloj"].map(function (cual) { return [cual, p(cual, cabecera)]; });
    qe();
    seQuedan.forEach(function (par) { p(par[0], cabecera).replaceWith(par[1]); });
    if (titulo) p(".quien small", cabecera).prepend(titulo, " · ");
    if (barra) barra.textContent = q(c.coins) + " MP";
  }

  /* La puerta: lo único del portal que ven los módulos de tesoros/. */
  function puerta() {
    return {
      cuenta: x, pagina: _, id: A, consulta: R, datos: h, tierras: $tt, lugar: lugar,
      partida: function () { return c; },
      guarda: function () { return Le(); },
      hoy: D, azar: X, escapa: b, numero: q, uno: p, todos: O,
      icono: function (id, lado) { return K("acc", id, lado); },
      /* Las tiendas que venden una pieza. Las legendarias no están siempre: llegan de una en una a la vitrina. */
      tiendasDe: function (id) {
        return $surtido.reglas.donde("acc", id).map(function (clave) {
          var tienda = $surtido.reglas.tienda(clave);
          return { nombre: tienda.nombre, tierra: $surtido.nombreDeTierra(tienda.tierra), enlace: $surtido.reglas.direccion(clave), deVezEnCuando: $surtido.reglas.venta("acc", id) === "leyenda" };
        });
      },
      retrato: ne, pintaRetratos: ke,
      /* El índice de la criatura que se está viendo (la de «?i=…» o la activa). */
      criaturaVista: xe,
      /* Suma (o resta) Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) { c.coins = Math.max(0, c.coins + mitopuntos); ponLaCabecera(); },
      /* Paga un premio de todos los días por el medidor de los juegos: devuelve lo que cupo. */
      cobraDelDia: function (juego, premio) { var pagado = $tesorosCobraDelDia(juego, premio); ponLaCabecera(); return pagado; },
      /* Empieza una partida de un juego de los tesoros: se suma, sin decir de quién, a «Qué se usa de verdad». */
      empieza: function (juego) { if (window.MITOPIA_CONTEOS) window.MITOPIA_CONTEOS.cuenta("juego:" + juego); },
      avisa: se, dialogo: Te,
      tarjeta: function (icono, titulo, texto, premio) {
        window.MITOPIA_V236.avisa(icono, titulo, texto, premio || "");
        window.MITOPIA_V236.muestra();
      },
      experiencia: function (puntos) { var avisos = []; fe(puntos, avisos); ponLaCabecera(); return avisos; },
      diario: W,
      valor: function (id) { return ft("acc:" + id); },
      historia: $tesorosHistoria,
      ejemplares: $tesorosEjemplares,
      anejo: $TESOROS_ANEJO, grados: $TESOROS_GRADOS, puntosDeHistoria: $TESOROS_PUNTOS,
      pon: function (id) { return je(c, "acc:" + id); },
      quita: function (id) { return fa(c, "acc:" + id); },
      sumaVinculo: function (criatura, puntos) { var avisos = []; window.MITOPIA_V237.sumaVinculo(criatura, puntos, avisos); return avisos; },
      gustos: function (indice) { return window.MITOPIA_V237.gustos(indice); },
      /* Manda a una criatura de expedición con las reglas de siempre. Devuelve [aviso, 1 si no se pudo]. */
      saleDeExpedicion: function (indice, tierra, duracion) {
        return S.expedicion(new URLSearchParams({ i: indice, tierra: tierra, dur: duracion }), []);
      },
      /* Las filas de cada viaje: { paseo: [nombre, milisegundos, [MP mínimos, MP máximos], …], … }. */
      duraciones: function () { return window.MITOPIA_V237.duraciones; },
      /* Vuelve a pintar lo que el portal pinta en esta página, con sus retratos. */
      pinta: function () { M[_] && M[_](); ke(); },
      nube: function () { return window.MitopiaNube || null; },
      pideModulos: pideModulos
    };
  }

  /* Lo que esta página pide, por grupos: cada grupo se descarga por su cuenta, para que si uno falla sigan los demás. */
  function quePide() {
    var mio = $tesorosGuardado(), deLaPagina = DE_LA_PAGINA[_] || [], grupos = deLaPagina.length ? [deLaPagina] : [];
    var falta = function (nombre) { return deLaPagina.indexOf(nombre) < 0; };
    if (SIN_AVISOS[_]) return grupos;
    var hayPiezaNueva = (mio.cuenta | 0) !== c.owned.length, despiertaAqui = (mio.llamadas || []).indexOf(lugar()) >= 0;
    if (falta("resonancias") && (hayPiezaNueva || despiertaAqui)) grupos.push(["ecos", "resonancias"]);
    if (falta("suenos") && c.pets.length && mio.suenoContado !== D()) grupos.push(["suenos"]);
    return grupos;
  }

  /* Descarga y pone en marcha los módulos pedidos, una vez cada uno. Devuelve una promesa con lo que publican. */
  var enMarcha = null, publicado = {};
  function pideModulos(nombres) {
    var nuevos = nombres.filter(function (nombre) { return !(nombre in publicado); });
    var descargas = [pideHoja(), pideCatalogo(), pideGuion(CARPETA + "base.js")].concat(nuevos.map(function (nombre) {
      return pideGuion(CARPETA + nombre + ".js");
    }));
    var anterior = enMarcha ? enMarcha.catch(function () { /* lo que falló antes ya se avisó */ }) : null;
    enMarcha = Promise.all([anterior].concat(descargas)).then(function () {
      var tesoros = window.MITOPIA_TESOROS, entrada = puerta();
      publicado.base = publicado.base || tesoros.base(entrada);
      nuevos.forEach(function (nombre) {
        if (!(nombre in publicado)) publicado[nombre] = tesoros[nombre](entrada, publicado.base, publicado) || true;
      });
      tesoros.enMarcha = Object.keys(publicado);
      return publicado;
    });
    return enMarcha;
  }

  return {
    /* Pide lo de esta página. Devuelve una promesa que se cumple cuando todo lo pedido ya pintó (o no llegó). */
    empieza: function () {
      var grupos = x && c ? quePide() : [];
      return Promise.all(grupos.map(function (modulos) {
        return pideModulos(modulos).catch(function (error) {
          if (modulos === DE_LA_PAGINA[_] && !M[_]) $laPaginaFallo(error); else console.error(error);
        });
      }));
    }
  };
}

/* Empieza cuando el portal ya pintó lo suyo, y le avisa cuando los tesoros terminaron para que muestre la página. */
(function (empieza) { z.readyState === "loading" ? z.addEventListener("DOMContentLoaded", empieza) : empieza(); })(function () {
  try {
    $tesoros().empieza().then($tesorosAvisaQueYaPintaron);
  } catch (error) {
    console.error(error);
    $tesorosAvisaQueYaPintaron();
  }
});
/* fin tesoros */
/* secretos */
/* Los secretos de los interiores: cada ilustración cuenta la historia de su lugar y esconde un secreto en uno de sus
   detalles. Aquí va solo lo que hace falta en todas las páginas: qué lugares tienen historia, los títulos que se ganan
   al completar cada tierra y la puerta por la que los módulos usan el portal. Lo demás vive en la carpeta secretos/ del
   sitio (fuente: herramientas/secretos/recursos/secretos/) y se descarga solo donde hace falta.

   Usa del portal: c, x, h, _, z, p, b, q, D, K, xe, fe, je, W, se, qe, Le. */

/* La señal de que este sitio ya tiene secretos en sus interiores: existe en todas las páginas desde que corre el portal. */
window.MITOPIA_SECRETOS = window.MITOPIA_SECRETOS || {};

/* Los edificios del Centro que tienen ilustración, por su tipo de página. Los demás lugares llegan con «?en=…». */
var $SECRETOS_EDIFICIOS = {"banco":1,"donaciones":1,"pinceles":1,"bazar":1,"cocina":1,"noticias":1,"comedor":1,"jugadores":1,"farmacia":1,"jardin":1,"criaturas":1,"juegos":1,"biblioteca":1,"boutique":1,"adoptar":1,"pastel":1,"fuente":1,"plaza":1,"tiendas":1,"mercado":1};
/* El título que se gana al completar la historia de cada tierra, y el de las nueve (clave «fin»). */
var $SECRETOS_TITULOS = {"isla":"Alma de los Primeros Días","aurora":"Amistad de la Aurora","caldera":"Décima Pieza de la Gran Máquina","cempasuchil":"Manos de Cempasúchil","coralina":"Familia de la Abuela","draco":"Confianza de Brasita","dulce":"Ingrediente Secreto de Villa Dulce","heroes":"Cualquiera lo Habría Hecho","oasis":"Vecindad del Espejismo","fin":"Cronista de Mitopía"};

/* Los títulos que ya ganó el jugador (los suma la lista de títulos de Mundo vivo). */
function $titulosDeSecretos() {
  var mio = c && c.clasico && c.clasico.secretos, ganados = [];
  if (!mio) return ganados;
  for (var tierra in $SECRETOS_TITULOS) {
    if (tierra === "fin" ? mio.fin : (mio.tesoros || {})[tierra]) ganados.push($SECRETOS_TITULOS[tierra]);
  }
  return ganados;
}

function $secretos() {
  var HOJA = "secretos/secretos.css";
  /* Las páginas que no son un interior y también traen algo de los secretos: el álbum, la repisa del Cuarto y las
     postales del Río y la Orilla, que se abren sobre el mapa del Centro. */
  var OTRAS_PAGINAS = { secretos: 1, cuarto: 1, isla: 1 };

  /* El lugar que se está viendo, si tiene historia: el que vistió lugares.js o el edificio de esta página. */
  function lugar() {
    return z.documentElement.getAttribute("data-lugar") || ($SECRETOS_EDIFICIOS[_] ? _ : "");
  }

  /* La hoja de estilos se pide antes de pintar nada, para que nada se vea sin vestir. */
  function pideHoja() {
    if (p('link[href="' + HOJA + '"]')) return Promise.resolve();
    return new Promise(function (lista) {
      var hoja = z.createElement("link");
      hoja.rel = "stylesheet";
      hoja.href = HOJA;
      hoja.onload = hoja.onerror = function () { lista(); };
      z.head.appendChild(hoja);
    });
  }

  /* La puerta: lo único del portal que ven los módulos de secretos/. */
  function puerta() {
    return {
      pagina: _,
      partida: function () { return c; },
      guarda: function () { return Le(); },
      hoy: function () { return D(); },
      escapa: b, numero: q, uno: p, avisa: se,
      /* Suma Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) { c.coins += mitopuntos; qe(); },
      /* Suma experiencia. Devuelve los avisos de subir de nivel. */
      experiencia: function (puntos) { var avisos = []; fe(puntos, avisos); return avisos; },
      diario: W,
      nombreDeComida: function (id) { return h.com[id] ? h.com[id][0] : ""; },
      iconoDeComida: function (id, lado) { return K("com", id, lado); },
      daComida: function (id) { return h.com[id] ? je(c, "com:" + id) : false; },
      /* El Mitpet que se está viendo (el de «?i=…» o el activo), o null. */
      mitpet: function () { return c.pets[xe()] || null; },
      /* Le sube una necesidad (h hambre, e energía, f felicidad, l limpieza) a ese Mitpet. */
      hazleBien: function (necesidad, puntos) {
        var criatura = c.pets[xe()];
        if (!criatura || !criatura.needs) return false;
        criatura.needs[necesidad] = Math.max(0, Math.min(100, (+criatura.needs[necesidad] || 0) + puntos));
        return true;
      }
    };
  }

  return {
    empieza: function () {
      var clave = lugar();
      if (!x || !c || !clave && !OTRAS_PAGINAS[_]) return;
      Promise.all([import("./secretos/entrada.js"), pideHoja()]).then(function (listos) {
        return listos[0].empieza(puerta(), clave);
      }).catch(function (error) { if (_ === "secretos") $laPaginaFallo(error); else console.error(error); });
    }
  };
}

/* Empieza cuando el portal ya pintó la página. */
(function (empieza) { z.readyState === "loading" ? z.addEventListener("DOMContentLoaded", empieza) : empieza(); })(function () {
  try { $secretos().empieza(); } catch (error) { console.error(error); }
});
/* fin secretos */
(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{var paisaje=$paisaje();paisaje.empieza();$discos(paisaje).empieza()}catch(e){console.error(e)}});/* medidor268 */
/* El medidor del día (v26.8): cuántos Mitopuntos pagan los juegos en un día. Es uno solo para los 27 juegos del Salón
   y la Escalada: cada partida paga su premio mientras el medidor tenga lugar, y la que ya no cabe entera paga lo que
   quepa. Con el medidor lleno los juegos siguen dando récords, estrellas y discos, pero ya no Mitopuntos. Empieza de
   cero cada día.

   Antes cada juego pagaba 3 partidas al día: para no dejar premio sin cobrar había que jugar 84.

   Fuera del medidor quedan el Cofre del Gran Tablero (uno al día; lo sortea el servidor) y los premios por estrella
   de las Aventuras (cada estrella se paga una sola vez).

   Lo guardado va en la partida (clasico.medidor), como los Mitopuntos mismos. El juego recibe cuánto queda en el
   mensaje «jugar» y, después de cada partida, en un mensaje «medidor»: con eso su tarjeta final anuncia lo mismo que
   aquí se paga (herramientas/juegos3d/src/medidor.js).

   Del portal usa: p y O (buscan uno o varios elementos), q (número con comas), x (hay cuenta), c (la partida
   guardada), D (el día de hoy), fe (experiencia), $palanca (lo que JROV movió en el Centro de mando) y $porDoble (si hoy
   el premio es doble); estas dos son de herramientas/centro/recursos/economia.portal.js.
   Fuente: herramientas/v268/recursos/medidor.portal.js */

/* Las reglas del medidor, como están en herramientas/v268/datos/medidor.json. */
var $REGLAS_DEL_MEDIDOR = {"tope":150000,"experienciaPorPartida":6,"partidasConExperiencia":30};

/* El tope del día: los Mitopuntos que los juegos pagan en un día. Es el único lugar que lo dice: el cobro, la tira y
   los textos lo piden aquí cada vez que hace falta. Es el de las reglas, salvo que JROV haya movido la palanca del
   Centro de mando; en un día de premio doble también se dobla, para que el doble valga aunque se juegue mucho. */
function $topeDelDia() {
  return $palanca("tope", $REGLAS_DEL_MEDIDOR.tope) * $porDoble("juegos");
}

/* Las cuentas del medidor, sin página.
   reglas: { tope: Mitopuntos que pagan los juegos en el día, experienciaPorPartida, partidasConExperiencia: cuántas
   partidas con premio dan experiencia al día }.
   `hoy` es siempre lo guardado del día, ya ordenado: { d: el día, n: Mitopuntos pagados, p: partidas que ya dieron
   experiencia, j: { juego: Mitopuntos que pagó } }. */
function $medidorCuentas(reglas) {
  function entero(valor) {
    return Math.max(0, Math.floor(+valor || 0));
  }

  /* Lo guardado, ordenado, venga como venga. Si es de otro día o no hay nada, el medidor empieza vacío. */
  function delDia(guardado, dia) {
    var deHoy = guardado && typeof guardado === "object" && guardado.d === dia ? guardado : {};
    var guardados = deHoy.j && typeof deHoy.j === "object" ? deHoy.j : {}, porJuego = {};
    Object.keys(guardados).forEach(function (juego) {
      if (entero(guardados[juego]) > 0) porJuego[juego] = entero(guardados[juego]);
    });
    return { d: dia, n: Math.min(reglas.tope, entero(deHoy.n)), p: entero(deHoy.p), j: porJuego };
  }

  function queda(hoy) {
    return reglas.tope - hoy.n;
  }

  /* Cobra el premio de una partida: entra al medidor lo que quepa. La experiencia es de las partidas que cobran algo,
     hasta las que dicen las reglas: sin ese límite, mil partidas de premio mínimo subirían de nivel sin parar, y cada
     nivel da Mitopuntos.
     Devuelve { hoy: lo guardado ya con esta partida, premio: lo que la partida ganó, pagado: lo que entró al medidor,
     experiencia, yaEstabaLleno, seLleno }. */
  function cobra(hoy, juego, premio) {
    var lugar = queda(hoy), ganado = entero(premio), pagado = Math.min(ganado, lugar);
    var daExperiencia = pagado > 0 && hoy.p < reglas.partidasConExperiencia;
    var porJuego = {};
    Object.keys(hoy.j).forEach(function (otro) { porJuego[otro] = hoy.j[otro]; });
    if (pagado > 0) porJuego[juego] = (porJuego[juego] || 0) + pagado;
    return {
      hoy: { d: hoy.d, n: hoy.n + pagado, p: hoy.p + (daExperiencia ? 1 : 0), j: porJuego },
      premio: ganado,
      pagado: pagado,
      experiencia: daExperiencia ? reglas.experienciaPorPartida : 0,
      yaEstabaLleno: lugar === 0,
      seLleno: lugar > 0 && pagado === lugar
    };
  }

  return { tope: reglas.tope, delDia: delDia, queda: queda, cobra: cobra };
}

/* El medidor en las páginas: lo cobra al terminar una partida y lo pinta en el Salón, en cada juego y en las diarias.
   El premio de toda partida pasa por `cobra`, y por ningún otro lugar, antes de medirse con el tope.
   Todo lo que lee lo lee al momento: el portal vuelve a cargar la partida antes de anotar cada juego, y el tope se
   le pide a $topeDelDia cada vez. */
function $medidor() {
  /* El medidor en este momento: { cuentas (con el tope de ahora), hoy (lo guardado del día), tope, pagado, queda }. */
  function ahora() {
    var cuentas = $medidorCuentas({
      tope: $topeDelDia(),
      experienciaPorPartida: $REGLAS_DEL_MEDIDOR.experienciaPorPartida,
      partidasConExperiencia: $REGLAS_DEL_MEDIDOR.partidasConExperiencia
    });
    var hoy = cuentas.delDia(c.clasico.medidor, D());
    return { cuentas: cuentas, hoy: hoy, tope: cuentas.tope, pagado: hoy.n, queda: cuentas.queda(hoy) };
  }

  /* Lo que el aviso dice de la partida recién cobrada. */
  function loQuePaso(puntos, cuenta) {
    var hiciste = "Hiciste " + q(puntos) + " puntos";
    if (cuenta.yaEstabaLleno) return hiciste + ". Tu medidor de hoy ya está lleno: esta partida cuenta para tu récord, no para tus Mitopuntos.";
    if (!cuenta.pagado) return hiciste + ". Esta vez no hubo premio.";
    var ganaste = "¡Bien jugado! " + hiciste + " y ganaste " + q(cuenta.pagado) + " Mitopuntos" + ($porDoble("juegos") > 1 ? " con el premio doble de hoy" : "");
    if (!cuenta.seLleno) return ganaste + ".";
    return ganaste + (cuenta.pagado < cuenta.premio ? ", lo que le faltaba a tu medidor de hoy. ¡Lo llenaste!" : ". ¡Llenaste tu medidor de hoy!");
  }

  /* Lo que la tira dice debajo de la barra. */
  function loQueSigue(medidor) {
    if (!medidor.queda) return "¡Lleno! Los juegos siguen dando récords, estrellas y discos. Mañana empieza de nuevo.";
    if (!medidor.pagado) return "Los juegos te dan hasta " + q(medidor.tope) + " Mitopuntos al día. ¡A llenarlo!";
    return "Te quedan " + q(medidor.queda) + " Mitopuntos por ganar hoy en los juegos.";
  }

  /* La tira del medidor (la trae la página, escondida): la barra, la cuenta y lo que sigue. */
  function pintaLaTira(medidor) {
    var tira = p("#medidor-dia");
    if (!tira) return;
    var barra = p(".md-barra", tira), deCien = medidor.tope ? 100 * medidor.pagado / medidor.tope : 100;
    barra.setAttribute("aria-valuemax", medidor.tope);
    barra.setAttribute("aria-valuenow", medidor.pagado);
    barra.setAttribute("aria-valuetext", q(medidor.pagado) + " de " + q(medidor.tope) + " Mitopuntos");
    p("i", barra).style.width = deCien.toFixed(1) + "%";
    p(".md-cuenta", tira).innerHTML = "<b>" + q(medidor.pagado) + "</b> de " + q(medidor.tope) + " MP";
    p(".md-nota", tira).textContent = loQueSigue(medidor);
    tira.classList.toggle("lleno", !medidor.queda);
    tira.hidden = false;
  }

  /* Lo que el juego necesita saber: cuánto queda y por cuánto se multiplica hoy el premio. */
  function paraElJuego() {
    return { queda: ahora().queda, por: $porDoble("juegos") };
  }

  return {
    /* Lo que el mensaje «jugar» le dice al juego del medidor. */
    alJugar: function () {
      return { medidor: paraElJuego() };
    },

    /* Se lo vuelve a decir: ya cobrada la partida que acaba de terminar, o cuando JROV mueve algo a media partida. */
    avisa: function (ventana) {
      ventana.postMessage(Object.assign({ tipo: "medidor" }, paraElJuego()), location.origin);
    },

    /* Cobra el premio de una partida (doble, si hoy toca): Mitopuntos y experiencia a la partida guardada, y a `avisos`
       lo que pasó. */
    cobra: function (juego, puntos, premio, avisos) {
      var medidor = ahora(), cuenta = medidor.cuentas.cobra(medidor.hoy, juego, premio * $porDoble("juegos"));
      c.clasico.medidor = cuenta.hoy;
      c.coins += cuenta.pagado;
      avisos.push(loQuePaso(puntos, cuenta));
      if (cuenta.experiencia) fe(cuenta.experiencia, avisos);
    },

    /* Página de un juego: la tira bajo el juego y la casilla «Hoy» de «Tus premios». */
    juego: function () {
      var medidor = ahora(), casilla = p("#premios-hoy");
      pintaLaTira(medidor);
      if (casilla) {
        casilla.innerHTML = medidor.queda
          ? "Te quedan <b>" + q(medidor.queda) + "</b> Mitopuntos en tu medidor de hoy."
          : "Tu medidor de hoy está lleno. ¡Sigue jugando por tu récord!";
      }
    },

    /* Salón de juegos: la tira y, en cada tarjeta, lo que ese juego ya pagó hoy. De visita no hay medidor. */
    salon: function () {
      var medidor = x ? ahora() : null;
      if (medidor) pintaLaTira(medidor);
      O(".premio-juego").forEach(function (rotulo) {
        var pagado = medidor ? medidor.hoy.j[rotulo.dataset.j] || 0 : 0;
        rotulo.textContent = pagado ? "+" + q(pagado) + " MP hoy" : "";
      });
    },

    /* El renglón de las diarias: [página, nombre, icono, hecho, detalle]. */
    diaria: function () {
      var medidor = ahora();
      return ["juegos.html", "Medidor de los juegos", "control", !medidor.queda,
        q(medidor.pagado) + " de " + q(medidor.tope) + " Mitopuntos ganados hoy"];
    }
  };
}
/* fin medidor268 */
/* cabecera */
/* Cabecera que se recoge: en el celular los ocho menús del listón, el buscador y la cuenta pasan al botón «Menú» de
   la barra de abajo; la hoja de estilo ya no los dibuja arriba (cabecera.css). Con eso lo primero que se ve es la
   página: el Mitpet, el mapa o la tienda.

   La barra de abajo sale también de visita (con «Juegos» y «Entrar» en vez de la criatura y la mochila) y deja
   encendida la pestaña de donde estás. No hay barra en una página de juego, donde el juego ocupa la pantalla, ni
   al entrar o crear la cuenta, donde taparía el formulario al abrirse el teclado.

   El menú completo es una hoja que cubre la página: buscador, tu cuenta y las ocho secciones del listón, plegadas
   y de una en una. Sus enlaces se copian del listón (marco.*.js), que sigue siendo la única lista de páginas.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), U (body), b (texto seguro), N (icono),
   x (hay cuenta) y _ (el tipo de la página).
   Fuente: herramientas/primera-pantalla/recursos/cabecera.portal.js */

/* Las pestañas de la barra de abajo, en orden: a dónde lleva, su icono, su nombre y los tipos de página donde queda
   encendida. La última abre el menú completo. */
function $pestanasDeAbajo(hayCuenta) {
  var inicio = { va: "index.html", icono: "isla", nombre: "Inicio", paginas: ["portada"] };
  var mapa = { va: "mapa.html", icono: "mapa", nombre: "Mapa", paginas: ["mapa", "isla", "ciudad"] };
  var menu = { va: "#menu", icono: "engrane", nombre: "Menú", paginas: [] };
  if (hayCuenta) {
    return [inicio,
      { va: "criatura.html", icono: "huella", nombre: "Criatura", paginas: ["criatura", "criaturas"] },
      { va: "mochila.html", icono: "mochila", nombre: "Mochila", paginas: ["mochila"] },
      mapa, menu];
  }
  return [inicio, mapa,
    { va: "juegos.html", icono: "control", nombre: "Juegos", paginas: ["juegos", "aventura"] },
    { va: "entrar.html", icono: "feliz", nombre: "Entrar", paginas: [] },
    menu];
}

/* El menú completo. `tira` es el listón de la página (de ahí salen las secciones); `boton`, quien lo abre y lo cierra. */
function $menuCompleto(tira, boton, hayCuenta) {
  var HOJA = "menu-total";                    /* id de la hoja */
  var ABIERTO = "menu-completo";              /* clase de <html> mientras está abierta: la página de atrás no se desliza */
  var ICONOS = { "Ayuda": "ayuda", "Eventos": "calendario", "Lugares": "mapa", "Criaturas": "huella", "Juegos": "control",
    "Tiendas": "tienda", "Comunidad": "personas", "Mi cuenta": "engrane" };
  var ICONO_SI_NO_HAY = "estrella";
  var raiz = z.documentElement;

  function hoja() { return z.getElementById(HOJA); }

  function secciones() {
    var nombres = O(":scope > div > button", tira), paneles = O(":scope > div > .mega", tira);
    return paneles.map(function (panel, i) {
      var nombre = nombres[i] ? nombres[i].textContent.trim() : "";
      return '<details class="menu-seccion" name="menu-seccion"><summary>' + N(ICONOS[nombre] || ICONO_SI_NO_HAY, "g") +
        b(nombre) + '</summary><div class="panel">' + panel.innerHTML + "</div></details>";
    }).join("");
  }

  function cuenta() {
    return hayCuenta
      ? '<a class="btn azul" href="ajustes.html">' + N("engrane") + 'Mi cuenta</a><a class="btn gris" href="ajustes.html?accion=salir">' + N("salir") + "Salir</a>"
      : '<a class="btn azul" href="entrar.html">Entrar</a><a class="btn verde-b" href="entrar.html#form-crear">Crear cuenta</a>';
  }

  function cierra(devuelveElFoco) {
    var abierta = hoja();
    if (!abierta) return;
    abierta.remove();
    raiz.classList.remove(ABIERTO);
    boton.setAttribute("aria-expanded", "false");
    if (devuelveElFoco) boton.focus({ preventScroll: true });
  }

  /* Al abrir una sección se pliega la que estaba abierta: si iba arriba, todo sube y su nombre quedaría detrás de la
     cabecera de la hoja. Se corrige antes de que se dibuje; cuando el nombre ya se ve, no se mueve nada. */
  function dejaElNombreALaVista(nombre) {
    requestAnimationFrame(function () { nombre.scrollIntoView({ block: "nearest" }); });
  }

  function abre() {
    var nueva = z.createElement("div");
    nueva.id = HOJA;
    nueva.setAttribute("role", "dialog");
    nueva.setAttribute("aria-modal", "true");
    nueva.setAttribute("aria-label", "Menú de Mitopía");
    nueva.innerHTML = '<div class="menu-cab"><h2>Menú</h2><button type="button" class="chico gris" id="cierra-menu">Cerrar</button></div>' +
      '<form class="menu-busca" action="buscar.html" method="get" role="search"><input type="search" name="q" placeholder="Buscar en Mitopía…" aria-label="Buscar en Mitopía"><button class="azul" aria-label="Buscar">' + N("lupa") + "</button></form>" +
      '<p class="menu-cuenta">' + cuenta() + "</p>" + $conexionEnElMenu() + secciones();
    U.appendChild(nueva);
    raiz.classList.add(ABIERTO);
    boton.setAttribute("aria-expanded", "true");
    p("#cierra-menu", nueva).addEventListener("click", function () { cierra(true); });
    p("#cierra-menu", nueva).focus({ preventScroll: true });
    O(".menu-seccion > summary", nueva).forEach(function (nombre) {
      nombre.addEventListener("click", function () { dejaElNombreALaVista(nombre); });
    });
  }

  boton.setAttribute("aria-haspopup", "dialog");
  boton.setAttribute("aria-expanded", "false");
  boton.addEventListener("click", function (evento) {
    evento.preventDefault();
    if (hoja()) cierra(false); else abre();
  });
  z.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") cierra(true);
  });
  /* al volver con «atrás», la página guardada no debe traer la hoja abierta */
  addEventListener("pageshow", function (evento) {
    if (evento.persisted) cierra(false);
  });
  /* al ensanchar la pantalla (girar la tableta) el listón vuelve a estar arriba y la hoja sobra */
  addEventListener("resize", function () {
    if (hoja() && getComputedStyle(hoja()).display === "none") cierra(false);
  });
}

/* Dónde no va la barra de abajo: en una página de juego (por su dirección), donde el juego ocupa la pantalla, y al
   entrar o crear la cuenta (por su tipo), donde taparía el formulario al abrirse el teclado. */
function $barraDeAbajoNoVa() {
  return { direccion: "juego-", tipo: "entrar" };
}

/* Pone la barra de abajo en la página. La hoja de estilo solo la muestra en pantallas angostas. Si pref.js ya la
   adelantó con lo de la página anterior (bloque «instante»), se aprovecha esa misma y se vuelve a llenar. */
function $barraDeAbajo() {
  var BARRA = "abajo";
  var ADELANTADA = "data-adelantada";        /* la marca que le pone pref.js */
  var noVa = $barraDeAbajoNoVa(), barra = z.getElementById(BARRA);
  if (barra && !barra.hasAttribute(ADELANTADA)) return;
  if (location.pathname.indexOf(noVa.direccion) >= 0 || _ === noVa.tipo) {
    if (barra) barra.remove();
    return;
  }
  var hayCuenta = !!x;
  barra = barra || z.createElement("nav");
  barra.id = BARRA;
  barra.removeAttribute(ADELANTADA);
  barra.setAttribute("aria-label", "Accesos rápidos");
  barra.innerHTML = $pestanasDeAbajo(hayCuenta).map(function (pestana) {
    var esMenu = pestana.va === "#menu";
    return '<a href="' + pestana.va + '"' + (esMenu ? ' id="abre-menu" role="button"' : ' data-paginas="' + pestana.paginas.join(" ") + '"') + ">" +
      (pestana.va === "criatura.html" ? $caraEnLaBarra(N(pestana.icono, "g")) : N(pestana.icono, "g")) + "<span>" + pestana.nombre + "</span></a>";
  }).join("");
  U.appendChild(barra);

  /* Deja encendida una sola pestaña: la que diga `esLaEncendida`. */
  function enciende(esLaEncendida) {
    O("a[data-paginas]", barra).forEach(function (pestana) {
      if (esLaEncendida(pestana)) pestana.setAttribute("aria-current", "page");
      else pestana.removeAttribute("aria-current");
    });
  }

  function esLaDeAqui(pestana) {
    return pestana.getAttribute("data-paginas").split(" ").indexOf(_) >= 0;
  }

  enciende(esLaDeAqui);
  /* la pestaña que tocas se enciende de una vez, sin esperar a la página siguiente */
  barra.addEventListener("click", function (evento) {
    var tocada = evento.target.closest("a[data-paginas]");
    if (tocada) enciende(function (pestana) { return pestana === tocada; });
  });
  /* al volver con «atrás», la página guardada vuelve a encender la suya */
  addEventListener("pageshow", function (evento) {
    if (evento.persisted) enciende(esLaDeAqui);
  });
  var tira = z.getElementById("tira");
  if (tira) $menuCompleto(tira, p("#abre-menu", barra), hayCuenta);
}
/* fin cabecera */
/* portada */
/* Portada «Hoy en Mitopía» (mejora 3): al entrar con tu cuenta, lo primero es tu Mitpet en grande y tres cosas
   para hoy: lo que volvió (expedición, cosecha, ventas de tu tienda), lo que te espera (misión, diarias, fiesta) y
   dónde te quedaste (tu Aventura). El Heraldo queda un escalón abajo.

   La página trae el hueco vacío (<section id="hoy" hidden>): se llena al cargar, antes de que la página se muestre,
   así que nada brinca. De visita el hueco sigue escondido y la portada es la de siempre.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), A (su tierra), b (escapa texto), N (icono),
   x (hay cuenta), c (la partida guardada), Y (la criatura que acompaña), Ge y vn (su ánimo y lo que le falta),
   ne y ke (su retrato), Le (guarda la partida), $tt (nombres de las tierras), qa (fiestas de hoy), Rt (lo que tarda
   en madurar una planta) y xt (cuántas diarias faltan).
   Fuente: herramientas/primera-pantalla/recursos/portada.portal.js */

var $HOY = {
  UN_MINUTO: 6e4,
  UNA_HORA: 36e5,
  UN_DIA: 864e5,
  NIVELES_POR_AVENTURA: 10,
  ESTRELLAS_POR_NIVEL: 3,
  PRIMERA_AVENTURA: "isla"
};

/* «12,000»: un número con comas, igual en cualquier navegador. */
function $hoyMiles(numero) {
  return String(Math.round(+numero || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* «35 min», «2 h 10 min», «1 día y 3 h»: cuánto falta, dicho corto. */
function $hoyFalta(milisegundos) {
  var minutos = Math.max(1, Math.ceil(milisegundos / $HOY.UN_MINUTO)), horas = Math.floor(minutos / 60), dias = Math.floor(horas / 24);
  if (dias) return (dias === 1 ? "1 día" : dias + " días") + (horas % 24 ? " y " + (horas % 24) + " h" : "");
  if (horas) return horas + " h" + (minutos % 60 ? " " + (minutos % 60) + " min" : "");
  return minutos + " min";
}

/* «de Aldea Aurora», «del Centro de Mitopía». */
function $hoyDe(nombre) {
  return (/^Centro\b/.test(nombre) ? "del " : "de ") + nombre;
}

/* «Trajo 12,000 MP, Bollo de niebla y la estampa 3 de Aldea Aurora.» */
function $hoyEnLista(cosas) {
  if (cosas.length < 2) return cosas.join("");
  return cosas.slice(0, -1).join(", ") + " y " + cosas[cosas.length - 1];
}

/* Las tres tarjetas de hoy, sin página. `partida` es lo que la portada sabe de tu partida:
     viajes       [{ quien, tierra, vuelve }]            expediciones en camino (`vuelve`, en milisegundos)
     regresos     [{ quien, tierra, cuando, trajo }]     las que ya volvieron, la más nueva primero
     macetas      [cuándo madura | null, …]              las macetas del jardín
     caja         Mitopuntos en la caja de tu tienda
     misiones     [{ texto, icono, pagina, va, meta, premio, hecha }]
     diarias      cuántas diarias faltan hoy
     fiestas      [nombre de cada fiesta de hoy]
     aventuras    { tierra: [estrellas de cada nivel] }
     ultimaAventura   la tierra de la última Aventura que abriste, o ""
     tierras      { tierra: nombre }
     companera    el nombre de tu Mitpet, o ""
   Devuelve { volvio, espera, sigue }; cada una es { que, icono, rotulo, titulo, detalle, pagina }. */
function $hoyTarjetas(partida, ahora) {
  function tarjeta(que, icono, rotulo, titulo, detalle, pagina) {
    return { que: que, icono: icono, rotulo: rotulo, titulo: titulo, detalle: detalle, pagina: pagina };
  }

  function nombreDe(tierra) {
    return partida.tierras[tierra] || "Mitopía";
  }

  function elMasProximo(cuandos) {
    return cuandos.reduce(function (menor, cuando) { return Math.min(menor, cuando); }, Infinity);
  }

  /* Lo que volvió: primero lo que ya está en tus manos, luego lo que viene en camino. */
  function volvio() {
    var regreso = partida.regresos.filter(function (uno) { return ahora - uno.cuando < $HOY.UN_DIA; })[0];
    var sembradas = partida.macetas.filter(function (madura) { return madura !== null; });
    var conFruto = sembradas.filter(function (madura) { return madura <= ahora; }).length;
    var viaje = partida.viajes.slice().sort(function (uno, otro) { return uno.vuelve - otro.vuelve; })[0];
    if (regreso) {
      return tarjeta("volvio", "mapa", "Volvió", "¡" + regreso.quien + " volvió " + $hoyDe(nombreDe(regreso.tierra)) + "!",
        regreso.trajo.length ? "Trajo " + $hoyEnLista(regreso.trajo) + "." : "Mira su bitácora de viaje.", "expediciones.html");
    }
    if (conFruto) {
      return tarjeta("volvio", "hoja", "Cosecha lista", conFruto === 1 ? "Tu jardín dio fruto" : "Tu jardín dio " + conFruto + " frutos",
        "Cada fruto regala dos comidas. ¡A cosechar!", "jardin.html");
    }
    if (partida.caja > 0) {
      return tarjeta("volvio", "tienda", "Ventas", "Tu tienda vendió", $hoyMiles(partida.caja) + " Mitopuntos te esperan en la caja.", "tienda-caja.html");
    }
    if (viaje) {
      return tarjeta("volvio", "mapa", "En camino", viaje.quien + " anda de expedición",
        "Vuelve " + $hoyDe(nombreDe(viaje.tierra)) + " en " + $hoyFalta(viaje.vuelve - ahora) + ".", "expediciones.html");
    }
    if (sembradas.length) {
      return tarjeta("volvio", "hoja", "En camino", "Tu jardín está creciendo",
        "El primer fruto madura en " + $hoyFalta(elMasProximo(sembradas) - ahora) + ".", "jardin.html");
    }
    return tarjeta("volvio", "mapa", "En camino", "Nada en camino todavía",
      partida.companera ? "Manda a " + partida.companera + " de expedición: vuelve con regalos." : "Siembra una semilla en el jardín: en dos días da fruto.",
      partida.companera ? "expediciones.html" : "jardin.html");
  }

  /* Lo que te espera: la misión que sigue; sin misiones, las diarias; y si ya no queda nada, la fiesta o el descanso. */
  function espera() {
    var mision = partida.misiones.filter(function (una) { return !una.hecha; })[0];
    if (mision) {
      return tarjeta("espera", mision.icono, "Misión de hoy", mision.texto,
        "Vas " + mision.va + " de " + mision.meta + " · premio " + $hoyMiles(mision.premio) + " MP", mision.pagina);
    }
    if (partida.diarias > 0) {
      return tarjeta("espera", "calendario", "Para hoy", partida.diarias === 1 ? "Te queda 1 diaria" : "Te quedan " + partida.diarias + " diarias",
        "Regalo, ruedas y platillos: pasa antes de que acabe el día.", "diarias.html");
    }
    if (partida.fiestas.length) {
      return tarjeta("espera", "regalo", "Fiesta de hoy", partida.fiestas[0], "Mitopía está de fiesta: mira qué hay.", "noticias.html#fiestas");
    }
    return tarjeta("espera", "estrella", "Para mañana", "¡Día completo!", "Cumpliste tus misiones y tus diarias. Mañana hay nuevas.", "misiones.html");
  }

  /* Dónde te quedaste: la Aventura que traes a medias; la última que abriste va primero. */
  function sigue() {
    var todas = $HOY.NIVELES_POR_AVENTURA * $HOY.ESTRELLAS_POR_NIVEL;
    function estrellas(tierra) {
      return (partida.aventuras[tierra] || []).reduce(function (suma, deUnNivel) { return suma + (+deUnNivel || 0); }, 0);
    }
    function aMedias(tierra) {
      return estrellas(tierra) > 0 && estrellas(tierra) < todas;
    }
    var empezadas = Object.keys(partida.aventuras).filter(function (tierra) { return partida.tierras[tierra] && estrellas(tierra) > 0; });
    var pendientes = empezadas.filter(aMedias).sort(function (una, otra) { return estrellas(otra) - estrellas(una); });
    var tierra = aMedias(partida.ultimaAventura) && partida.tierras[partida.ultimaAventura] ? partida.ultimaAventura : pendientes[0];
    if (tierra) {
      var niveles = partida.aventuras[tierra], sinJugar = -1, i;
      for (i = 0; i < $HOY.NIVELES_POR_AVENTURA && sinJugar < 0; i++) if (!(+niveles[i] > 0)) sinJugar = i;
      return tarjeta("sigue", "estrella", "Tu Aventura", "Aventura " + $hoyDe(nombreDe(tierra)),
        (sinJugar < 0 ? "Te faltan " + (todas - estrellas(tierra)) + " estrellas para completarla" : "Sigue el nivel " + (sinJugar + 1)) +
        " · llevas " + estrellas(tierra) + " de " + todas + " ★", "aventura-" + tierra + ".html");
    }
    if (empezadas.length && empezadas.length === Object.keys(partida.tierras).length) {
      return tarjeta("sigue", "trofeo", "Tu Aventura", "¡Completaste todas las Aventuras!", "Ve por un récord nuevo en el Salón de juegos.", "juegos.html");
    }
    var nueva = Object.keys(partida.tierras).filter(function (otra) { return !estrellas(otra); });
    var primera = nueva.indexOf($HOY.PRIMERA_AVENTURA) >= 0 ? $HOY.PRIMERA_AVENTURA : nueva[0];
    return tarjeta("sigue", "estrella", "Tu Aventura", empezadas.length ? "Te espera la Aventura " + $hoyDe(nombreDe(primera)) : "Tu Aventura empieza en el Centro de Mitopía",
      $HOY.NIVELES_POR_AVENTURA + " niveles y un duelo con su guardián.", "aventura-" + primera + ".html");
  }

  return { volvio: volvio(), espera: espera(), sigue: sigue() };
}

/* Cómo saluda tu Mitpet según su ánimo: { titulo, dice, boton, pagina }. `falta` es lo que le hace falta, en palabras. */
function $hoySaludo(nombre, animo, falta, deViaje) {
  if (deViaje) {
    return { titulo: nombre + " anda de expedición", dice: "Vuelve " + deViaje + ". Mientras, mira lo que hay para hoy.", boton: "Ver su viaje", pagina: "expediciones.html" };
  }
  if (animo === "eat") return { titulo: nombre + " tiene hambre", dice: "Dale algo rico de tu mochila y se pone feliz.", boton: "Darle de comer", pagina: "mochila.html" };
  if (animo === "sleep") return { titulo: nombre + " tiene sueño", dice: "Un descanso en su perfil y vuelve con energía.", boton: "Cuidarla", pagina: "criatura.html" };
  if (animo === "sad") return { titulo: nombre + " te extrañó", dice: "Ahora " + $hoyEnLista(falta) + ". Un apapacho lo arregla.", boton: "Cuidarla", pagina: "criatura.html" };
  return { titulo: nombre + " te estaba esperando", dice: "Está contenta y con ganas de salir a jugar.", boton: "Ver a " + nombre, pagina: "criatura.html" };
}

function $hoyEnMitopia() {
  var RETRATO = 176;            /* px del retrato grande (la hoja de estilo lo ajusta al ancho de la pantalla) */
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function nombreDeLaTierra(tierra) {
    var dato = tierra === "isla" ? "Centro de Mitopía" : $tt[tierra];
    return typeof dato === "string" ? dato : dato && dato[0] || "";
  }

  function tierras() {
    var nombres = { isla: nombreDeLaTierra("isla") };
    Object.keys($tt).forEach(function (tierra) { nombres[tierra] = nombreDeLaTierra(tierra); });
    return nombres;
  }

  /* Lo que la portada sabe de tu partida (ver $hoyTarjetas). */
  function leeLaPartida(ahora) {
    var expediciones = window.MITOPIA_V237 && window.MITOPIA_V237.m() || {}, misiones = [];
    try { misiones = window.MITOPIA_V236.misiones(); } catch (e) { console.error(e); }
    return {
      viajes: c.pets.filter(function (criatura) { return criatura.exp && criatura.exp.fin > ahora; })
        .map(function (criatura) { return { quien: criatura.name, tierra: criatura.exp.tie, vuelve: criatura.exp.fin }; }),
      regresos: (expediciones.hist || []).map(function (viaje) { return { quien: viaje.de, tierra: viaje.tie, cuando: viaje.t, trajo: viaje.out || [] }; }),
      macetas: (c.clasico.jardin || []).map(function (maceta) { return maceta ? maceta.t + Rt : null; }),
      caja: c.tienda ? c.tienda.caja | 0 : 0,
      misiones: misiones,
      diarias: Math.max(0, xt() - misiones.filter(function (una) { return !una.hecha; }).length),
      fiestas: qa().map(function (fiesta) { return fiesta[1]; }),
      aventuras: c.clasico.aventuras || {},
      ultimaAventura: $loMirado(c).aventura || "",
      tierras: tierras(),
      companera: Y() ? Y().name : ""
    };
  }

  function escribeLaTarjeta(tarjeta) {
    return '<a class="hoy-tarjeta" data-que="' + tarjeta.que + '" href="' + b(tarjeta.pagina) + '">' + N(tarjeta.icono) +
      "<span><em>" + b(tarjeta.rotulo) + "</em><b>" + b(tarjeta.titulo) + "</b><small>" + b(tarjeta.detalle) + "</small></span></a>";
  }

  /* El encabezado del recuadro: «Hoy en Mitopía», la fecha y, si hay, la fiesta del día. */
  function escribeElEncabezado(fiestas) {
    var hoy = new Date(), fecha = DIAS[hoy.getDay()] + " " + hoy.getDate() + " de " + MESES[hoy.getMonth()];
    return '<div class="hoy-cab"><p class="hoy-rotulo"><b>Hoy en Mitopía</b><span>' + fecha + "</span>" +
      (fiestas.length ? '<a href="noticias.html#fiestas">' + b(fiestas[0]) + "</a>" : "") + "</p></div>";
  }

  /* Tu Mitpet en grande y cómo está. Si anda de expedición, su retrato sale desvanecido. */
  function escribeLaEscena(partida, ahora) {
    var criatura = Y(), viaje = partida.viajes.filter(function (uno) { return uno.quien === criatura.name; })[0];
    var saludo = $hoySaludo(criatura.name, Ge(criatura), vn(criatura).map(function (necesidad) { return necesidad[1]; }),
      viaje ? $hoyDe(nombreDeLaTierra(viaje.tierra)) + " en " + $hoyFalta(viaje.vuelve - ahora) : "");
    return '<div class="hoy-escena"><a class="hoy-mitpet' + (viaje ? " de-viaje" : "") + '" href="criatura.html" aria-label="Ver a ' + b(criatura.name) + '">' +
      ne("activa", RETRATO, "Retrato de " + criatura.name, ' fetchpriority="high"') + '</a><div class="hoy-dice">' +
      '<h2 id="hoy-titulo">' + b(saludo.titulo) + "</h2><p>" + b(saludo.dice) + '</p><a class="btn chico verde-b" href="' + saludo.pagina + '">' + b(saludo.boton) + "</a></div></div>";
  }

  /* Cuenta nueva, todavía sin Mitpet: la portada invita a ir por él. */
  function escribeLaInvitacion() {
    return '<div class="hoy-escena"><span class="hoy-mitpet sin-mitpet" aria-hidden="true"></span><div class="hoy-dice">' +
      '<h2 id="hoy-titulo">Tu Mitpet te espera en el Refugio</h2><p>Elige al tuyo y hoy mismo se muda contigo.</p>' +
      '<a class="btn chico verde-b" href="adoptar.html">Ir al Refugio</a></div></div>';
  }

  /* Los botones de sonido de la portada, que van sueltos arriba de la página, pasan al encabezado del recuadro:
     así no ocupan un renglón propio. */
  function acomodaElSonido(caja) {
    var sonido = p("#contenido > .sonidos");
    if (sonido) p(".hoy-cab", caja).appendChild(sonido);
  }

  function pintaLaPortada(caja) {
    var ahora = Date.now(), partida, tarjetas;
    if (!c.pets.length) {
      caja.innerHTML = escribeElEncabezado(qa().map(function (fiesta) { return fiesta[1]; })) + escribeLaInvitacion();
    } else {
      partida = leeLaPartida(ahora);
      tarjetas = $hoyTarjetas(partida, ahora);
      caja.innerHTML = escribeElEncabezado(partida.fiestas) + escribeLaEscena(partida, ahora) + '<div class="hoy-tarjetas">' +
        escribeLaTarjeta(tarjetas.volvio) + escribeLaTarjeta(tarjetas.espera) + escribeLaTarjeta(tarjetas.sigue) + "</div>";
    }
    caja.setAttribute("aria-labelledby", "hoy-titulo");
    caja.hidden = false;
    acomodaElSonido(caja);
    ke();
  }

  /* En la página de una Aventura se anota cuál fue, para que la portada sepa dónde te quedaste. */
  function recuerdaLaAventura() {
    if (_ !== "aventura" || !A || $loMirado(c).aventura === A) return;
    $loMirado(c).aventura = A;
    Le();
  }

  return {
    /* Lo que la portada sabe de tu partida en ese momento (para $hoyTarjetas y $avisosPendientes). */
    partida: leeLaPartida,

    /* Al cargar una página, ya pintada por el portal. */
    empieza: function () {
      var caja = p("#hoy");
      if (!x || !c || !c.clasico) return;
      recuerdaLaAventura();
      if (_ === "portada" && caja) pintaLaPortada(caja);
    }
  };
}
/* Aviso opcional de la app instalada (mejora 3): si tú lo enciendes, Mitopía te avisa cuando vuelve una expedición o
   madura tu jardín aunque la app esté cerrada.

   Cómo funciona, sin servidor: la página deja escrito en el aparato qué va a estar listo y cuándo; el trabajador sin
   conexión (sw.js, bloque «avisos-de-hoy») lo revisa cuando el sistema le da turno y, si algo ya está listo y
   Mitopía no está a la vista, muestra el aviso. Solo existe donde el navegador ofrece esa revisión periódica: hoy,
   la app instalada en Android. El turno lo decide el sistema: el aviso llega en las horas siguientes, no al minuto.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), x (hay cuenta), c (la partida guardada),
   ae (preferencias de este aparato), T (lo guardado en el aparato), Oe (espera a que la página esté quieta) y
   $hoyDe (portada). Fuente: herramientas/primera-pantalla/recursos/avisos.portal.js */

var $AVISOS = {
  NOMBRE: "avisos-de-hoy",            /* el caché donde queda lo pendiente y la etiqueta de la revisión periódica */
  GUARDADO: "__avisos-de-hoy",
  PREFERENCIAS: "mitopia_pref",
  ELEGIDO: "avisosDeHoy",             /* true: encendidos; false: dijo que no; sin valor: no ha elegido */
  CADA_CUANTO: 3 * 36e5               /* lo mínimo que se le pide al sistema entre una revisión y otra */
};

/* Lo que va a estar listo y cuándo, sin página: [{ cuando, titulo, texto, pagina }], lo más próximo primero.
   `partida` es la misma que usa $hoyTarjetas. Lo que ya está listo no entra: eso lo dice la portada. */
function $avisosPendientes(partida, ahora) {
  var pendientes = [];
  partida.viajes.forEach(function (viaje) {
    if (viaje.vuelve <= ahora) return;
    pendientes.push({
      cuando: viaje.vuelve, titulo: "¡" + viaje.quien + " volvió de su expedición!",
      texto: "Entra a ver qué trajo " + $hoyDe(partida.tierras[viaje.tierra] || "Mitopía") + ".", pagina: "expediciones.html"
    });
  });
  partida.macetas.forEach(function (madura) {
    if (madura === null || madura <= ahora) return;
    pendientes.push({ cuando: madura, titulo: "Tu jardín dio fruto", texto: "Hay una planta lista para cosechar.", pagina: "jardin.html" });
  });
  return pendientes.sort(function (uno, otro) { return uno.cuando - otro.cuando; });
}

function $avisosDeHoy(portada) {
  var QUE_AVISA = "cuando vuelva una expedición o madure tu jardín";

  /* ---------- lo que este aparato puede y lo que elegiste ---------- */

  function sePuede() {
    return "serviceWorker" in navigator && "Notification" in window && "caches" in window && "PeriodicSyncManager" in window &&
      window.matchMedia("(display-mode: standalone)").matches;
  }

  function elegido() {
    return ae()[$AVISOS.ELEGIDO];
  }

  function encendidos() {
    return elegido() === true && sePuede() && Notification.permission === "granted";
  }

  function recuerda(valor) {
    var preferencias = ae();
    preferencias[$AVISOS.ELEGIDO] = valor;
    T.set($AVISOS.PREFERENCIAS, preferencias);
  }

  /* ---------- encender, apagar y dejar escrito lo pendiente ---------- */

  function guardaLoPendiente() {
    var ahora = Date.now(), pendientes = c.pets.length ? $avisosPendientes(portada.partida(ahora), ahora) : [];
    return caches.open($AVISOS.NOMBRE).then(function (cache) {
      return cache.put($AVISOS.GUARDADO, new Response(JSON.stringify({ pendientes: pendientes }), { headers: { "content-type": "application/json" } }));
    });
  }

  function enciende() {
    return Notification.requestPermission().then(function (permiso) {
      if (permiso !== "granted") throw new Error("el aparato no dio permiso para avisos");
      return navigator.serviceWorker.ready;
    }).then(function (registro) {
      return registro.periodicSync.register($AVISOS.NOMBRE, { minInterval: $AVISOS.CADA_CUANTO });
    }).then(function () {
      recuerda(true);
      return guardaLoPendiente();
    });
  }

  function apaga() {
    recuerda(false);
    return Promise.all([
      navigator.serviceWorker.ready.then(function (registro) { return registro.periodicSync && registro.periodicSync.unregister($AVISOS.NOMBRE); }),
      caches.delete($AVISOS.NOMBRE)
    ]);
  }

  /* ---------- la invitación de la portada ---------- */

  function invitaEnLaPortada(caja) {
    var renglon = z.createElement("p");
    renglon.className = "hoy-avisos";
    renglon.innerHTML = "<span>¿Te aviso " + QUE_AVISA + '?</span><button type="button" class="chico verde-b" data-avisos="si">Sí, avísame</button>' +
      '<button type="button" class="chico gris" data-avisos="no">Ahora no</button>';
    caja.appendChild(renglon);
    renglon.addEventListener("click", function (toque) {
      var boton = toque.target.closest("[data-avisos]");
      if (!boton) return;
      if (boton.dataset.avisos === "no") { recuerda(false); renglon.remove(); return; }
      enciende().then(function () {
        renglon.textContent = "Listo: te aviso " + QUE_AVISA + ". Se apaga cuando quieras en Ajustes.";
      }, function () {
        renglon.innerHTML = 'Este aparato no dejó encender los avisos. Puedes intentarlo otra vez en <a href="ajustes.html#avisos-de-hoy">Ajustes</a>.';
      });
    });
  }

  /* ---------- el recuadro de Ajustes ---------- */

  function pintaLosAjustes(recuadro) {
    var si = encendidos();
    if (!sePuede()) {
      recuadro.innerHTML = "<legend>Avisos de la app</legend><p>Mitopía puede avisarte " + QUE_AVISA +
        '. Por ahora solo funciona en la app instalada en un celular Android. <a href="instalar.html">Cómo instalar Mitopía</a>.</p>';
      return;
    }
    recuadro.innerHTML = "<legend>Avisos de la app</legend><p>Ahora están <b>" + (si ? "encendidos" : "apagados") + "</b>. " +
      (si ? "Te avisamos " : "Si los enciendes, te avisamos ") + QUE_AVISA + '. Llegan cuando tu celular revisa, no al minuto.</p>' +
      '<button type="button" class="' + (si ? "gris" : "verde-b") + '">' + (si ? "Apagar avisos" : "Encender avisos") + '</button><p class="nota" role="status"></p>';
    p("button", recuadro).addEventListener("click", function () {
      (si ? apaga() : enciende()).then(function () { pintaLosAjustes(recuadro); }, function () {
        p(".nota", recuadro).textContent = "Este aparato no dejó encender los avisos. Revisa en los ajustes de tu celular que Mitopía tenga permiso de notificaciones.";
      });
    });
  }

  function ponLosAjustes(ajustes) {
    var recuadro = z.createElement("fieldset");
    recuadro.id = "avisos-de-hoy";
    ajustes.appendChild(recuadro);
    pintaLosAjustes(recuadro);
  }

  return {
    /* Al cargar una página, después de la portada. */
    empieza: function () {
      var hoy = p("#hoy"), ajustes = p("#ajustes-dyn");
      if (!x || !c || !c.clasico) return;
      if (_ === "ajustes" && ajustes && !p("#avisos-de-hoy")) ponLosAjustes(ajustes);
      if (_ === "portada" && hoy && !hoy.hidden && c.pets.length && sePuede() && elegido() === undefined) invitaEnLaPortada(hoy);
      if (!encendidos()) return;
      if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
      Oe().then(guardaLoPendiente).catch(function (error) { console.error(error); });
    }
  };
}
(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{var portada=$hoyEnMitopia();portada.empieza();$avisosDeHoy(portada).empieza()}catch(e){console.error(e)}});
/* fin portada */
/* mudanza */
/* La primera hora como historia (mejora 4): los seis pasos de Don Sabio son ahora «la mudanza de tu Mitpet».
   Cada paso ocurre en su lugar (el Refugio, la mochila, el mapa…): ahí la tarjeta se abre como una escena y el
   Mitpet dice lo que quiere; al cumplirlo, festeja. En las demás páginas la mudanza es una tira de un renglón, y en
   la portada es la tercera tarjeta de «Hoy en Mitopía». Al terminar llega su primer mueble y la invitación a su
   primera foto.

   Lo que se guarda no cambia: el avance sigue en clasico.m236.guia (p: pasos cumplidos; fin; oculta; vet: quien
   ya conocía Mitopía y no lleva guía). La mudanza suma ahí: mud (terminó como mudanza), regalo (el objeto que
   recibió) y cierre (ya cerró la tarjeta final). Hasta qué paso ya se festejó no es avance, se anota con solo
   abrir una página: va con lo mirado ($loMirado(c).festejo), que la nube no cuenta como un cambio.

   Los premios y cuándo se cumple cada paso siguen en el módulo de progreso (v23.6), que toma de aquí los textos.
   Mientras la tarjeta está en pantalla, la criatura que acompaña no abre su globo: antes tapaba el texto de la guía.

   Del portal usa: p (busca un elemento), z (document), U (body), _ (tipo de página), b (escapa texto), x (hay
   cuenta), c (la partida guardada), Y (la criatura que acompaña), ne y ke (su retrato), Le (guarda la partida),
   se (aviso) y N (icono). Fuente: herramientas/primera-pantalla/recursos/mudanza.portal.js */

/* El guion de la mudanza. Es una función y no una tabla suelta porque el módulo de progreso, que está antes en
   portal.js, lo lee al cargarse. */
function $mudanzaGuion() {
  return {
    /* El regalo del final, su primer objeto con función. Con los tesoros en el sitio (los accesorios ya sirven para
       algo) es una mochila para la maleta de su primera expedición; mientras no estén, un mueble para su Cuarto. */
    REGALOS: {
      mochila: { objeto: "acc:e24_hoja_menta", nombre: "Mochila con hoja color menta", llego: "su primera mochila de viaje",
        uso: "Métela en la maleta de su primera expedición: con ella vuelve con más Mitopuntos.", pagina: "expediciones.html", lugar: "expediciones", boton: "Preparar su expedición" },
      mueble: { objeto: "m24_baul_de_viaje", nombre: "Baúl de viaje", llego: "su primer mueble",
        uso: "Está guardado en su Cuarto: sácalo de la Mueblería y elige dónde va.", pagina: "cuarto.html", lugar: "cuarto", boton: "Ir a su Cuarto" }
    },
    /* Páginas donde la mudanza no se asoma: ahí se está en otra cosa. */
    SIN_TARJETA: ["entrar", "mando", "juego"],
    /* Los seis pasos, en orden (el mismo de siempre: adoptar, comer, visitar, jugar, girar la rueda y una misión).
       lugares: tipos de página donde el paso ocurre. gesto y festejo: la cara del Mitpet antes y después. */
    PASOS: [
      { titulo: "Recoge a tu Mitpet en el Refugio", pagina: "adoptar.html", boton: "Ir al Refugio", lugares: ["adoptar"],
        cuenta: "En el Refugio hay Mitpets que todavía no tienen casa. Elige al tuyo: hoy mismo se muda contigo.",
        pide: "", gesto: "happy", logro: "¡Ya tengo casa! Gracias por elegirme.", festejo: "love" },
      { titulo: "Su primera comida en casa", pagina: "mochila.html", boton: "Abrir la mochila", lugares: ["mochila"],
        cuenta: "Abre tu mochila y dale algo de comer. Si se acaba, cada tienda de comida vende lo suyo: la fruta está en el Supermercado y el pan, en la Panadería.",
        pide: "Vengo con hambre del viaje… ¿hay algo rico en la mochila?", gesto: "eat", logro: "¡Qué rico! Ya me siento en casa.", festejo: "happy" },
      { titulo: "Conozcan el vecindario", pagina: "mapa.html", boton: "Ver el mapa", lugares: ["mapa", "isla", "ciudad"],
        cuenta: "Desde el mapa se viaja a las 9 tierras. Cada día que visitan una, encuentran una estampa para su álbum.",
        pide: "¿Qué hay más allá del Gran Árbol? ¡Llévame a conocer una tierra!", gesto: "surprised", logro: "¡Cuánto mundo! Ya tenemos nuestra primera estampa.", festejo: "proud" },
      { titulo: "Jueguen su primera partida", pagina: "juegos.html", boton: "Ir a los juegos", lugares: ["juegos"],
        cuenta: "En el Salón de juegos hay 27 juegos, tres por tierra. Los puntos que hagan se vuelven Mitopuntos.",
        pide: "Ya desempaqué. ¿Jugamos una partida?", gesto: "naughty", logro: "¡Otra, otra! Jugar contigo es lo mejor.", festejo: "happy" },
      { titulo: "El regalo de bienvenida del Gran Árbol", pagina: "rueda.html", boton: "Girar la rueda", lugares: ["rueda"],
        cuenta: "Cada rueda de la suerte da tres vueltas gratis al día. Gira la del Gran Árbol y vean qué les toca.",
        pide: "Dicen que el Gran Árbol recibe a los vecinos nuevos con una vuelta de la suerte.", gesto: "focus", logro: "¡Nos tocó premio de bienvenida!", festejo: "surprised" },
      { titulo: "Su primer encargo del día", pagina: "misiones.html", boton: "Ver las misiones", lugares: ["misiones"],
        cuenta: "Cada día hay tres misiones nuevas. Cumplan una; con las tres se abre el cofre del día.",
        pide: "Ya somos vecinos: nos toca nuestro primer encargo.", gesto: "proud", logro: "¡Misión cumplida! Hacemos buen equipo.", festejo: "love" }
    ]
  };
}

/* Qué le toca mostrar a la mudanza en una página, sin página: null (nada) o
   { que: "final" } · { que: "festejo", paso, sigue } · { que: "paso", paso, enSuLugar }.
   `guia` es clasico.m236.guia, `pagina` el tipo de página (data-pagina) y `festejados` hasta qué paso ya se
   festejó ($loMirado(c).festejo). */
function $mudanzaQueToca(guia, pagina, festejados) {
  if (!guia || guia.vet || $mudanzaGuion().SIN_TARJETA.indexOf(pagina) >= 0) return null;
  if (guia.fin) return guia.mud && !guia.cierre ? { que: "final" } : null;
  if (guia.oculta) return null;
  var cumplidos = guia.p | 0;
  if ((festejados | 0) < cumplidos) return { que: "festejo", paso: cumplidos - 1, sigue: cumplidos };
  return { que: "paso", paso: cumplidos, enSuLugar: $mudanzaGuion().PASOS[cumplidos].lugares.indexOf(pagina) >= 0 };
}

/* El retrato chico del Mitpet con una cara; antes de adoptar, el icono de la casa. */
function $mudanzaCara(gesto, lado) {
  return c.pets.length ? ne("activa", lado, "", ' data-expr="' + gesto + '"') : N("casa");
}

/* La tarjetita de premio de un paso cumplido, como la pide el módulo de progreso: [icono, título, texto, premio, va primero]. */
function $mudanzaPremio(indice, premio) {
  var paso = $mudanzaGuion().PASOS[indice];
  return [$mudanzaCara(paso.festejo, 44), "La mudanza: paso " + (indice + 1) + " de " + $mudanzaGuion().PASOS.length, paso.titulo + ".", premio, 1];
}

/* ¿El sitio ya da uso a los accesorios? Lo dice el módulo de los tesoros con su nombre público. */
function $mudanzaHayTesoros() {
  return !!window.MITOPIA_TESOROS;
}

/* Entrega el regalo del final en la partida y dice cuál fue: "mochila", "mueble" o "" si ya lo tenía. */
function $mudanzaRegala(partida, hayTesoros) {
  var regalos = $mudanzaGuion().REGALOS, cuarto;
  if (hayTesoros) return je(partida, regalos.mochila.objeto) ? "mochila" : "";
  cuarto = partida.clasico.cuarto = partida.clasico.cuarto || {};
  if (cuarto[regalos.mueble.objeto] !== undefined) return "";
  cuarto[regalos.mueble.objeto] = 0;           /* 0: guardado; se saca y se acomoda en el Cuarto */
  return "mueble";
}

/* Termina la mudanza: queda anotada, llega el regalo y devuelve su tarjetita de premio. */
function $mudanzaTermina(guia, premio) {
  guia.mud = 1;
  guia.regalo = $mudanzaRegala(c, $mudanzaHayTesoros());
  return [$mudanzaCara("love", 44), "¡Mudanza terminada!", (Y() ? Y().name : "Tu Mitpet") + " ya vive en Mitopía." +
    (guia.regalo ? " De regalo llegó " + $mudanzaGuion().REGALOS[guia.regalo].llego + "." : ""), premio];
}

function $mudanza() {
  var RETRATO = 96, RETRATO_DE_TIRA = 44;
  var total = $mudanzaGuion().PASOS.length;

  function guia() {
    return c.clasico.m236 && c.clasico.m236.guia;
  }

  function nombre() {
    return Y() ? Y().name : "tu Mitpet";
  }

  function titulo() {
    return "La mudanza de " + nombre();
  }

  /* ---------- las tarjetas ---------- */

  function puntos(cumplidos) {
    return '<p class="mud-pasos" aria-hidden="true">' + $mudanzaGuion().PASOS.map(function (paso, i) {
      return '<i class="' + (i < cumplidos ? "hecho" : i === cumplidos ? "aqui" : "") + '"></i>';
    }).join("") + "</p>";
  }

  /* «La mudanza de Grifito · paso 2 de 6». El nombre va aparte porque la tira del celular lo omite para caber. */
  function encabezado(dice) {
    return '<p class="mud-cab"><b>La mudanza<span> de ' + b(nombre()) + "</span></b> · " + dice + "</p>";
  }

  function retrato(gesto, lado) {
    return '<span class="mud-mitpet' + (c.pets.length ? "" : " sin-mitpet") + '">' + (c.pets.length ? ne("activa", lado, "Retrato de " + nombre(), ' data-expr="' + gesto + '"') : "") + "</span>";
  }

  var BOTON_DE_GUARDAR = '<button type="button" class="mud-guarda" aria-label="Dejar la mudanza para después">×</button>';

  /* El paso en su lugar: la escena completa, con lo que el Mitpet pide. */
  function escena(indice) {
    var paso = $mudanzaGuion().PASOS[indice];
    return retrato(paso.gesto, RETRATO) + "<div>" + encabezado("paso " + (indice + 1) + " de " + total) + "<h3>" + b(paso.titulo) + "</h3>" +
      (paso.pide && c.pets.length ? '<p class="mud-dice">«' + b(paso.pide) + "»</p>" : "") + "<p>" + b(paso.cuenta) + "</p>" + puntos(indice) + "</div>" + BOTON_DE_GUARDAR;
  }

  /* El paso visto desde otra página: un renglón que lleva a su lugar. */
  function tira(indice) {
    var paso = $mudanzaGuion().PASOS[indice];
    return retrato(paso.gesto, RETRATO_DE_TIRA) + "<div>" + encabezado("paso " + (indice + 1) + " de " + total) + "<h3>" + b(paso.titulo) + "</h3></div>" +
      '<a class="btn chico verde-b" href="' + paso.pagina + '">' + b(paso.boton) + "</a>" + BOTON_DE_GUARDAR;
  }

  /* El paso recién cumplido: el Mitpet festeja y dice qué sigue. */
  function festejo(indice, sigue) {
    var paso = $mudanzaGuion().PASOS[indice], siguiente = $mudanzaGuion().PASOS[sigue];
    return retrato(paso.festejo, RETRATO) + "<div>" + encabezado("paso " + (indice + 1) + " de " + total + " cumplido") +
      '<h3 class="mud-dice">«' + b(paso.logro) + "»</h3><p>Sigue: <b>" + b(siguiente.titulo) + "</b>. " + b(siguiente.cuenta) + "</p>" +
      '<p class="fila"><a class="btn chico verde-b" href="' + siguiente.pagina + '">' + b(siguiente.boton) + "</a></p>" + puntos(sigue) + "</div>";
  }

  /* El final: el regalo y la primera foto. En el Modo foto la tarjeta dice cómo tomarla. */
  function final() {
    var regalo = $mudanzaGuion().REGALOS[guia().regalo];
    var loQueLlego = regalo ? "De regalo llegó " + regalo.llego + ": <b>" + b(regalo.nombre) + "</b>. " + b(regalo.uso) + " " : "";
    var laFoto = _ === "foto" ? "Elige escenario, gesto y pose, y guarda su primera foto." : "Y tómale su primera foto de recuerdo.";
    return retrato("love", RETRATO) + "<div>" + encabezado("terminada") + "<h3>¡" + b(nombre()) + " ya vive en Mitopía!</h3>" +
      '<p class="mud-dice">«' + b($mudanzaGuion().PASOS[total - 1].logro) + "»</p><p>" + loQueLlego + laFoto + '</p><p class="fila">' +
      (regalo && _ !== regalo.lugar ? '<a class="btn chico verde-b" href="' + regalo.pagina + '">' + b(regalo.boton) + "</a>" : "") +
      (_ === "foto" ? "" : '<a class="btn chico azul" href="foto.html">Tomar su primera foto</a>') +
      '<button type="button" class="chico gris mud-cierra">Listo</button></p></div>';
  }

  /* ---------- en la página ---------- */

  function ponLaTarjeta(clase, contenido) {
    var tarjeta = z.createElement("aside"), principal = p("#contenido"), hoy = p("#hoy"), tituloDeLaPagina = p(".titulo-pag", principal);
    tarjeta.className = "mudanza " + clase;
    tarjeta.setAttribute("aria-label", titulo());
    tarjeta.innerHTML = contenido;
    if (tituloDeLaPagina) tituloDeLaPagina.parentNode.insertBefore(tarjeta, tituloDeLaPagina.nextSibling);
    else principal.insertBefore(tarjeta, hoy && !hoy.hidden ? hoy : principal.firstChild);
    U.classList.add("con-mudanza");
    return tarjeta;
  }

  function quita(tarjeta) {
    tarjeta.remove();
    U.classList.remove("con-mudanza");
  }

  function alGuardarla(tarjeta) {
    p(".mud-guarda", tarjeta).addEventListener("click", function () {
      guia().oculta = 1;
      Le();
      quita(tarjeta);
      se("Listo. La mudanza sigue cuando quieras: la encuentras en Misiones del día.");
    });
  }

  function cierraElFinal() {
    guia().cierre = 1;
    Le();
  }

  function ponElFinal() {
    var tarjeta = ponLaTarjeta("mud-escena mud-final", final()), guardaLaFoto = p("#f-guarda");
    p(".mud-cierra", tarjeta).addEventListener("click", function () { cierraElFinal(); quita(tarjeta); });
    if (guardaLaFoto) guardaLaFoto.addEventListener("click", function () { cierraElFinal(); quita(tarjeta); }, { once: true });
  }

  /* En la portada el paso va como la tercera tarjeta de «Hoy en Mitopía» (antes de adoptar, la portada ya invita al
     Refugio). */
  function ponElPasoEnLaPortada(indice) {
    var paso = $mudanzaGuion().PASOS[indice], donde = p('#hoy .hoy-tarjeta[data-que="sigue"]');
    if (!donde) return;
    donde.href = paso.pagina;
    donde.classList.add("de-mudanza");
    donde.innerHTML = N("casa") + "<span><em>La mudanza · paso " + (indice + 1) + " de " + total + "</em><b>" + b(paso.titulo) + "</b><small>«" + b(paso.pide || paso.boton) + "»</small></span>";
  }

  return {
    /* Al cargar una página, después de la portada. */
    empieza: function () {
      if (!x || !c || !c.clasico || !p("#contenido")) return;
      var toca = $mudanzaQueToca(guia(), _, $loMirado(c).festejo);
      if (!toca) {
        ke();                         /* los retratos de las tarjetitas de premio, si las hay */
        return;
      }
      if (toca.que === "final") {
        ponElFinal();
      } else if (toca.que === "festejo") {
        ponLaTarjeta("mud-escena mud-festejo", festejo(toca.paso, toca.sigue));
        $loMirado(c).festejo = toca.sigue;
        Le();
      } else if (_ === "portada") {
        ponElPasoEnLaPortada(toca.paso);
      } else {
        alGuardarla(ponLaTarjeta(toca.enSuLugar ? "mud-escena" : "mud-tira", toca.enSuLugar ? escena(toca.paso) : tira(toca.paso)));
      }
      ke();
    }
  };
}
(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{$mudanza().empieza()}catch(e){console.error(e)}});
/* fin mudanza */
/* instante */
/* Páginas que abren al instante (mejora 5). Mitopía carga una página completa en cada toque; para que se sienta
   como caminar y no como esperar:

   1. El marco no parpadea. Lo que es igual en todas las páginas (la barra de la cuenta, el listón, la barra del
      jugador con tu Mitpet y tus Mitopuntos, el menú lateral y la barra de abajo) se guarda al salir de cada página
      y pref.js lo pone en la siguiente antes del primer cuadro. Aquí se guarda, y al cargar se siembran los
      retratos, que el portal vuelve a pedir en cada página y tardan un instante en llegar.
   2. La página siguiente se prepara cuando el dedo toca el enlace: se pide la página y, de lo que trae, las hojas
      de estilo y las primeras ilustraciones, para que ya estén guardadas cuando abra. Con ratón o teclado, la
      página se pide desde que pasan por su enlace (lo que el portal ya hacía) y lo demás al bajar el botón. Con el
      ahorro de datos encendido no se adelanta nada.
   3. La página anterior se queda a la vista hasta que la nueva está dibujada (lo hace la hoja de estilo,
      instante.css); mientras, el enlace tocado queda hundido para que se note que el toque sí entró.

   No se dibuja la página siguiente por adelantado: al abrir, cada página cuenta la visita y hace lo que su
   dirección le pide, y eso solo puede pasar cuando de verdad se abre.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), c (la partida), Y (la criatura activa) y
   Oe (espera a que la página esté quieta).
   Fuente: herramientas/primera-pantalla/recursos/instante.portal.js */

var $MARCO = {
  GUARDADO: "mitopia_marco",                  /* memoria de la pestaña; la lee pref.js antes de pintar */
  SESION: "mitopia_sesion",                   /* de quién es la partida abierta en este aparato */
  PARTES: [".barra-piel", "#tira", "#jugador", "#lateral"],
  BARRA: "#abajo",
  NITIDEZ: 2,                                 /* los retratos se guardan al doble de su tamaño en pantalla */
  CALIDAD: 0.9
};

/* La clave de un retrato del marco: de quién es, con qué cara y de qué tamaño. */
function $marcoClave(criatura, gesto, lado) {
  return criatura + "|" + (gesto || "") + "|" + lado;
}

/* Lo que distingue a una criatura de otra a la vista: todo menos sus necesidades, que cambian a cada rato. */
function $marcoFirma(criatura) {
  return criatura ? JSON.stringify(criatura, function (campo, valor) { return campo === "needs" ? undefined : valor; }) : "";
}

function $marcoFijo() {
  var RELOJ = "#reloj";                       /* cambia cada segundo: eso no es un cambio del marco */
  var copias = {};                            /* dirección de un retrato en esta página → su copia en datos */
  var guardadoPendiente = false;

  function aLaVista(parte) {
    return !!parte && parte.getClientRects().length > 0;
  }

  /* Las partes del marco que esta página tiene y dibuja: [[selector, parte], …]. En el celular son menos. */
  function partes() {
    return $MARCO.PARTES.map(function (selector) { return [selector, p(selector)]; })
      .filter(function (par) { return aLaVista(par[1]) && par[1].firstChild; });
  }

  function retratos(parte) {
    return O("img[data-criatura]", parte);
  }

  function retratosDelMarco() {
    var barra = p($MARCO.BARRA);
    return partes().reduce(function (todos, par) { return todos.concat(retratos(par[1])); }, barra ? [].slice.call(retratos(barra)) : []);
  }

  function claveDe(imagen) {
    return $marcoClave(imagen.dataset.criatura, imagen.dataset.expr, imagen.getAttribute("width"));
  }

  /* Los retratos del portal son direcciones «blob:», que mueren con la página: aquí se copian a una dirección de
     datos, que la página siguiente sí puede mostrar. Sin retrato dibujado todavía, no hay copia. */
  function copia(imagen) {
    var direccion = imagen.currentSrc || imagen.src;
    if (!/^blob:/.test(direccion)) return "";
    if (!copias[direccion] && imagen.complete && imagen.naturalWidth) {
      var lado = (+imagen.getAttribute("width") || imagen.width) * $MARCO.NITIDEZ, lienzo = z.createElement("canvas");
      lienzo.width = lienzo.height = lado;
      try {
        lienzo.getContext("2d").drawImage(imagen, 0, 0, lado, lado);
        copias[direccion] = lienzo.toDataURL("image/webp", $MARCO.CALIDAD);
      } catch (e) {
        copias[direccion] = "";               /* sin copia, ese retrato llega como siempre */
      }
    }
    return copias[direccion] || "";
  }

  /* El html de una parte como debe llegar a la página siguiente: con sus retratos en datos y sin menús abiertos. */
  function htmlDe(parte, retratosGuardados) {
    var gemela = parte.cloneNode(true), originales = retratos(parte);
    retratos(gemela).forEach(function (imagen, i) {
      var guardado = copia(originales[i]);
      if (guardado) {
        imagen.setAttribute("src", guardado);
        retratosGuardados[claveDe(imagen)] = guardado;
      }
    });
    O(".abierto", gemela).forEach(function (abierto) { abierto.classList.remove("abierto"); });
    O('[aria-expanded="true"]', gemela).forEach(function (boton) { boton.setAttribute("aria-expanded", "false"); });
    return gemela.innerHTML;
  }

  /* La barra de abajo viaja sin pestaña encendida: pref.js enciende la de la página a la que llega. */
  function htmlDeLaBarra(barra, retratosGuardados) {
    var gemela = barra.cloneNode(false);
    gemela.innerHTML = htmlDe(barra, retratosGuardados);
    O("[aria-current]", gemela).forEach(function (pestana) { pestana.removeAttribute("aria-current"); });
    O("[aria-expanded]", gemela).forEach(function (boton) { boton.setAttribute("aria-expanded", "false"); });
    return gemela.innerHTML;
  }

  function sesion() {
    try { return localStorage.getItem($MARCO.SESION) || ""; } catch (e) { return ""; }
  }

  function lee() {
    try {
      var marco = JSON.parse(sessionStorage.getItem($MARCO.GUARDADO) || "null");
      return marco && marco.de === sesion() ? marco : null;
    } catch (e) {
      return null;
    }
  }

  function guarda() {
    var marco = { de: sesion(), activa: $marcoFirma(c && Y()), partes: {}, retratos: {} }, barra = p($MARCO.BARRA);
    guardadoPendiente = false;
    partes().forEach(function (par) { marco.partes[par[0]] = htmlDe(par[1], marco.retratos); });
    if (aLaVista(barra)) marco.barra = { html: htmlDeLaBarra(barra, marco.retratos), noVa: $barraDeAbajoNoVa() };
    try {
      sessionStorage.setItem($MARCO.GUARDADO, JSON.stringify(marco));
    } catch (e) { /* memoria llena o cerrada: la página siguiente carga como siempre */ }
  }

  /* El marco se guarda con la página quieta, para que salir de ella no cueste nada; si cambió justo antes de
     salir (acabas de ganar Mitopuntos), se guarda al salir. */
  function guardaLuego() {
    if (guardadoPendiente) return;
    guardadoPendiente = true;
    Oe().then(function () { if (guardadoPendiente) guarda(); });
  }

  function alSalir() {
    if (guardadoPendiente) guarda();
  }

  /* Vuelve a guardar cuando el portal redibuja una parte o cuando llega un retrato que faltaba. */
  function vigilaLosCambios() {
    var vigia = new MutationObserver(function (cambios) {
      var cambioElMarco = cambios.some(function (cambio) {
        var donde = cambio.target.nodeType === 1 ? cambio.target : cambio.target.parentElement;
        return !(donde && donde.closest(RELOJ));
      });
      if (cambioElMarco) guardaLuego();
    });
    partes().forEach(function (par) { vigia.observe(par[1], { childList: true, subtree: true }); });
    retratosDelMarco().forEach(function (imagen) {
      if (!copia(imagen)) imagen.addEventListener("load", guardaLuego, { once: true });
    });
  }

  /* El portal acaba de redibujar el marco y sus retratos llegan un instante después: mientras, se ve el de la página
     anterior. Si la criatura activa cambió, no se siembra nada. La marca «listo2» es la que la hoja de estilo pide
     para mostrar un retrato; el portal la vuelve a poner cuando llega el suyo. */
  function siembra() {
    var marco = lee();
    if (!marco || !marco.retratos || marco.activa !== $marcoFirma(c && Y())) return;
    retratosDelMarco().forEach(function (imagen) {
      var guardado = marco.retratos[claveDe(imagen)];
      if (!guardado || imagen.dataset.listo2) return;
      imagen.src = guardado;
      imagen.dataset.listo2 = "1";
    });
  }

  return {
    empieza: function () {
      siembra();
      addEventListener("load", function () {
        Oe().then(function () {
          guarda();
          vigilaLosCambios();
        });
      });
      addEventListener("pagehide", alSalir);
    }
  };
}

/* De una dirección, la página que hay que preparar: su dirección sin consulta ni ancla, o "" si no es una página de
   esta misma carpeta, si pide una acción o si es la página donde ya estás. `aqui` es la dirección actual. */
function $paginaPorPreparar(direccion, aqui) {
  var destino, actual;
  try {
    destino = new URL(direccion, aqui);
    actual = new URL(aqui);
  } catch (e) {
    return "";
  }
  var carpeta = function (ruta) { return ruta.slice(0, ruta.lastIndexOf("/") + 1); };
  if (destino.origin !== actual.origin || !/^https?:$/.test(destino.protocol)) return "";
  if (!/\.html$/.test(destino.pathname) || carpeta(destino.pathname) !== carpeta(actual.pathname)) return "";
  if (destino.pathname === actual.pathname || /(^|[?&])accion=/.test(destino.search)) return "";
  return destino.origin + destino.pathname;
}

/* ¿Tocar este enlace lleva a otra página de Mitopía en esta misma pestaña? `aqui` es la dirección actual. */
function $enlaceQueLleva(enlace, aqui) {
  var destino, actual;
  if (enlace.target === "_blank" || enlace.hasAttribute("download")) return false;
  try {
    destino = new URL(enlace.getAttribute("href"), aqui);
    actual = new URL(aqui);
  } catch (e) {
    return false;
  }
  var sinAncla = function (direccion) { return direccion.origin + direccion.pathname + direccion.search; };
  return destino.origin === actual.origin && !(destino.hash && sinAncla(destino) === sinAncla(actual));
}

/* ¿Es el mismo elemento? Por su texto, sin contar las cifras: el botón que tocaste puede volver con su cuenta cambiada
   («me gusta»: de 4 a 5). Lo usa el regreso a tu lugar después de una acción (v24.7). */
function $mismoSalvoLaCuenta(antes, ahora) {
  var sinCifras = function (texto) { return texto.replace(/\d[\d.,]*/g, "#"); };
  return sinCifras(antes) === sinCifras(ahora);
}

function $paginasAlInstante() {
  var YENDO = "yendo";                        /* clase del enlace tocado mientras llega su página */
  var ILUSTRACIONES = 2;                      /* cuántas ilustraciones de la página siguiente se adelantan */
  var ANCHO_DE_ILUSTRACION = 300;             /* px: de ahí para arriba es una ilustración, no un icono */
  var PEDIDA = 1, COMPLETA = 2;               /* hasta dónde se preparó una página: solo ella, o también lo que trae */
  var preparadas = {};                        /* dirección de la página → PEDIDA | COMPLETA */
  var vistos = new WeakSet();                 /* enlaces por los que ya pasó el ratón o el teclado */

  function conAhorro() {
    return z.documentElement.classList.contains("ahorro");
  }

  /* Pide un archivo para que quede guardado; la respuesta no se usa aquí. */
  function trae(direccion) {
    return fetch(direccion, { credentials: "same-origin" });
  }

  /* De la página que llegó, sus hojas de estilo y sus primeras ilustraciones. */
  function adelanta(html) {
    var pagina = new DOMParser().parseFromString(html, "text/html");
    O('link[rel="stylesheet"][href]', pagina).forEach(function (hoja) {
      if (!p('link[rel="stylesheet"][href="' + hoja.getAttribute("href") + '"]')) trae(hoja.getAttribute("href")).catch(function () {});
    });
    O("main img[src]", pagina).filter(function (imagen) {
      return imagen.getAttribute("loading") !== "lazy" && +imagen.getAttribute("width") >= ANCHO_DE_ILUSTRACION;
    }).slice(0, ILUSTRACIONES).forEach(function (imagen) {
      var adelantada = new Image();
      ["sizes", "srcset", "src"].forEach(function (atributo) {
        if (imagen.hasAttribute(atributo)) adelantada.setAttribute(atributo, imagen.getAttribute(atributo));
      });
    });
  }

  /* Prepara la página de esa dirección. Con el ratón o el teclado encima de su enlace basta pedirla; con el dedo o
     el botón ya abajo (`completa`) se piden también sus hojas de estilo y sus primeras ilustraciones. */
  function prepara(direccion, completa) {
    var pagina = $paginaPorPreparar(direccion, location.href), hasta = completa ? COMPLETA : PEDIDA;
    if (!pagina || preparadas[pagina] >= hasta || conAhorro()) return;
    preparadas[pagina] = hasta;
    trae(pagina).then(function (respuesta) {
      return completa && respuesta.ok ? respuesta.text() : "";
    }).then(function (html) {
      if (html) adelanta(html);
    }).catch(function () { /* sin red: la página abrirá de su copia guardada, como siempre */ });
  }

  function enlaceDe(evento) {
    var enlace = evento.target.closest && evento.target.closest("a[href],area[href]");
    return enlace && $enlaceQueLleva(enlace, location.href) ? enlace : null;
  }

  /* El ratón o el teclado llegan a un enlace: puede que lo abran. */
  function alAcercarse(evento) {
    var enlace = enlaceDe(evento);
    if (!enlace || vistos.has(enlace)) return;
    vistos.add(enlace);
    prepara(enlace.getAttribute("href"), false);
  }

  /* El dedo o el botón del ratón bajan sobre un enlace: lo van a abrir. */
  function alTocar(evento) {
    var enlace = enlaceDe(evento);
    if (enlace) prepara(enlace.getAttribute("href"), true);
  }

  /* El toque que sí lleva a otra página: sin teclas de «abrir aparte» y sin que nadie lo haya cancelado. */
  function alIr(evento) {
    var enlace = evento.target.closest && evento.target.closest("a[href]");
    var aparte = evento.button || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey;
    if (enlace && !aparte && !evento.defaultPrevented && $enlaceQueLleva(enlace, location.href)) enlace.classList.add(YENDO);
  }

  /* Al volver con «atrás», la página guardada no debe traer un enlace hundido. */
  function alVolver(evento) {
    if (evento.persisted) O("." + YENDO).forEach(function (enlace) { enlace.classList.remove(YENDO); });
  }

  return {
    /* Para quien sabe de antemano cuál página sigue (la siguiente de una lista por páginas). */
    prepara: function (direccion) { prepara(direccion, false); },

    empieza: function () {
      z.addEventListener("mouseover", alAcercarse, { passive: true });
      z.addEventListener("focusin", alAcercarse);
      z.addEventListener("touchstart", alTocar, { passive: true });
      z.addEventListener("mousedown", alTocar, { passive: true });
      addEventListener("click", alIr);        /* en la ventana: corre después de quien pudiera cancelar el toque */
      addEventListener("pageshow", alVolver);
    }
  };
}

/* Una sola para toda la página: así cada página siguiente se pide una vez, la pida quien la pida. */
var $alInstante = $paginasAlInstante();
(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{$marcoFijo().empieza();$alInstante.empieza()}catch(e){console.error(e)}});
/* fin instante */
/* lo-mirado */
/* Lo que el portal anota con solo mirar una página: la última Aventura que abriste (aventura; la usa «Hoy en
   Mitopía») y hasta qué paso de la mudanza ya se festejó (festejo). Va todo junto en clasico.mirado porque no es
   avance: la nube lo deja fuera de la huella con la que compara partidas (huella() en en-linea.js), así que mirar
   páginas en un aparato nunca le gana a lo que se jugó en otro y todavía no subía. Viaja con la partida en la
   siguiente subida, y lo que se anote aquí debe poder perderse sin que nadie pierda nada.
   Fuente: herramientas/primera-pantalla/recursos/mirado.portal.js */
function $loMirado(partida) {
  return partida.clasico.mirado = partida.clasico.mirado || {};
}
/* fin lo-mirado */
/* economía */
/* Las palancas que JROV mueve en el Centro de mando, el premio doble y el libro del día.
   Las palancas y el doble llegan en MITOPIA_MUNDO (pref.js), que no los cree para siempre: sin noticias del servidor, o si
   lo guardado no tiene la forma esperada, vale el número de fábrica que dé quien pregunta. */
var $DE_FABRICA={"interes":1,"interes_max":50000,"rueda":[5000,10000,25000,50000,100000]};
function $palanca(cual,fabrica){
  var llego=(MITOPIA_MUNDO.lee("palancas")||{})[cual];
  var sirve=Array.isArray(fabrica)?Array.isArray(llego)&&llego.length===fabrica.length&&llego.every(Number.isFinite):Number.isFinite(llego);
  return sirve?llego:fabrica;
}
/* por cuánto se multiplica hoy un premio en "juegos" o en "ruedas" */
function $porDoble(donde){var d=MITOPIA_MUNDO.lee("doble");return d&&d[donde]?2:1}
function $elInteres(){return{porCiento:$palanca("interes",$DE_FABRICA.interes),maximo:$palanca("interes_max",$DE_FABRICA.interes_max)}}
function $interesDe(boveda){var i=$elInteres();return Math.min(i.maximo,Math.floor(boveda*i.porCiento/100))}
function $diceElInteres(){var i=$elInteres();return i.porCiento.toLocaleString("es-MX")+" % diario, hasta "+q(i.maximo)+" Mitopuntos por día"}
function $interesDeHoy(){return c.banco.interesClasico===D()?"✔ cobrados":q($interesDe(c.banco.boveda))+" MP"}
/* los ocho lugares de la rueda, en Mitopuntos; 0 donde toca comida, pincel o nada */
function $premiosDeLaRueda(){var p=$palanca("rueda",$DE_FABRICA.rueda).map(function(mp){return mp*$porDoble("ruedas")});return[p[0],p[1],0,p[2],0,0,p[3],p[4]]}
function $dichoDeLaRueda(lugar,mp,objeto){
  var gana="anaste "+q(mp)+" Mitopuntos";
  return["G"+gana+".","G"+gana+".","Ganaste "+((h.com[objeto]||[objeto])[0])+".","¡G"+gana+"!","La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.","¡Ganaste el "+((h.pin[objeto]||[objeto])[0])+"!","¡¡G"+gana+"!!","¡¡PREMIO MAYOR!! G"+gana+"."][lugar];
}
/* `rebanadas`: qué lugar le toca a cada una de las doce */
function $rotulosDeLaRueda(rebanadas){
  var mp=$premiosDeLaRueda().map(q),dice=[mp[0],mp[1],"Comida",mp[3],"¡Nada!","Pincel",mp[6],mp[7]];
  return{rebanadas:rebanadas.map(function(lugar){return dice[lugar]}),todo:"Rueda de premios: "+[mp[0],mp[1],mp[3]].join(", ")+" y "+mp[6]+" Mitopuntos, algo de comer, un pincel, nada o el premio mayor de "+mp[7]+" Mitopuntos"};
}
/* los mismos ocho lugares, como los nombra la lista «Premios de la rueda» */
function $listaDeLaRueda(){return $premiosDeLaRueda().map(function(mp,lugar){return lugar===7?"Premio mayor: "+q(mp)+" MP":mp?q(mp)+" MP":["Algo de comer","¡Nada!","Un pincel"][[2,4,5].indexOf(lugar)]})}
function $rotulaLaRueda(rueda,rebanadas){
  var dice=$rotulosDeLaRueda(rebanadas);rueda.setAttribute("aria-label",dice.todo);
  O(".r22-disco>span>b",rueda).forEach(function(b0,i){b0.textContent=dice.rebanadas[i]});
  O(".premios240 li b").forEach(function(b0,i){b0.textContent=$listaDeLaRueda()[i]});
}
/* Si JROV mueve algo o empieza un día de premio doble con la página abierta: el banco se corrige, el medidor de los juegos se
   vuelve a pintar y el juego que esté corriendo se entera. La calculadora y la rueda se escuchan solas. */
addEventListener("mitopia-mundo",function(){
  if(!x)return;
  var delBanco=p("#interes-del-banco");
  if(delBanco)delBanco.textContent=$interesDeHoy();
  if(!p("#medidor-dia"))return;                 /* solo lo hay en el Salón y en cada juego */
  var medidor=$medidor(),recuadro=p("#applet"),juego=recuadro&&p("iframe",recuadro);
  recuadro?medidor.juego():medidor.salon();
  if(juego)medidor.avisa(juego.contentWindow);
});
/* Libro del día: cuánto ganó y cuánto gastó esta partida, por origen. Sale de comparar lo que tiene ahora (bolsa, bóveda y
   caja de su tienda) con lo que tenía la última vez que se guardó. Lo que entra a la caja son ventas, pase donde pase.
   Se queda dentro de la partida una semana; el servidor lo copia al guardarla (`mitopia_anota_libro`). */
function $origenDe(pagina){var de={"juegos":["juego","juegos","aventura","duelo","records"],"ruedas":["rueda"],"banco":["banco","caja-fuerte"],"tiendas":["mercado","boutique","bazar","pinceles","farmacia","curiosidades","puesto","tienda","tienda-almacen","tienda-caja","tienda-editar","tienda-existencias","tienda-ventas","tiendas"],"regalos":["regalo","adviento","arbol","botellas","calendario","ciudad","cielo","coleccion","diarias","donaciones","encargos","expediciones","fuente","hallazgos","isla","logros","mirador","misiones","misterio","mundo","pasaporte","pastel","pinata","resonancias","tesoros"],"comunidad":["clubes","jugadores","plaza","torneo","trueques","vecinos","visitas"],"cuarto":["casa","cocina","comedor","cuarto","fondos","jardin","platillo","sabores"]};return Object.keys(de).filter(function(o){return de[o].indexOf(pagina)>=0})[0]||"otros"}
function $libro(partida,origen){
  var tiene=(+partida.coins||0)+(+(partida.banco||{}).boveda||0),caja=+(partida.tienda||{}).caja||0,libro=partida.libro;
  if(!libro||!libro.dias||!Number.isFinite(libro.tiene)||!Number.isFinite(libro.caja)){partida.libro={tiene:tiene,caja:caja,dias:{}};return}
  var ventas=Math.max(0,caja-libro.caja),cambio=tiene+caja-libro.tiene-libro.caja-ventas,hoy=D();
  libro.tiene=tiene;libro.caja=caja;
  [["tiendas",ventas],[origen,cambio]].forEach(function(x){
    if(!x[1])return;
    var dia=libro.dias[hoy]=libro.dias[hoy]||{},renglon=dia[x[0]]=dia[x[0]]||[0,0];
    renglon[x[1]>0?0:1]+=Math.abs(x[1]);
  });
  Object.keys(libro.dias).sort().slice(0,-7).forEach(function(viejo){delete libro.dias[viejo]});
}
/* un premio que sale en cualquier página: lo que venía de ella se anota antes, y él va con los regalos */
function $regala(mp){$libro(c,$origenDe(_));c.coins+=mp;$libro(c,"regalos")}
/* fin economía */
/* cuenta */
/* La cuenta de quien juega: qué versión de los textos aceptó y lo que hace falta para borrarla de este dispositivo.
   Lo usan «Crear cuenta» (portal), la portada (abajo) y Ajustes (borrar-cuenta.js).
   Del portal: te y Qt (las cuentas del dispositivo), x (la abierta), Yt (la huella de una contraseña), T, z, p, b.
   Fuente: herramientas/confianza/recursos/cuenta.portal.js */
var $TEXTOS="2026-12-27";             /* los Términos y el Aviso de privacidad vigentes */
var $CUENTA={
  FALLAS_SEGUIDAS:5,
  CASTIGO:3e5,
  /* lo que se guarda de quien tiene la sesión abierta sin llevar su clave en el nombre */
  DE_LA_SESION:["mitopia_sesion","mitopia_sesion_tmp","mitopia_marco","mitopia_lugar","mitopia_nube","mitopia_nube_perfil","mitopia_nube_pend","mitopia_heraldo","mitopia_pos246"],
  /* la cuenta abierta; JROV no tiene una en el dispositivo */
  abierta:function(){return x&&!He&&te()[x]||null},
  /* «si», «no» o «espera»: lleva la misma cuenta de fallas que «Entrar» */
  esSuClave:function(clave){
    var cuenta=this.abierta(),cerrojo="mitopia_lock:"+cuenta.nick.toLowerCase(),fallas=T.get(cerrojo,null)||{n:0,until:0};
    if(fallas.until>Date.now())return"espera";
    if(Yt(cuenta.uid,clave,cuenta.salt)===cuenta.hash){T.del(cerrojo);return"si"}
    fallas.n++;T.set(cerrojo,{n:fallas.n,until:fallas.n>=this.FALLAS_SEGUIDAS?Date.now()+this.CASTIGO:0});return"no"
  },
  /* Quita la cuenta y todo lo suyo de este dispositivo. `idDeLaNube` es el que tenía en el servidor, si tenía. */
  olvida:function(idDeLaNube){
    var cuenta=this.abierta();if(!cuenta)return;
    var suyas=[cuenta.uid].concat(idDeLaNube||[]),deLaSesion=this.DE_LA_SESION,cuentas=te();
    x=null;                                   /* desde aquí el portal ya no guarda nada */
    delete cuentas[cuenta.uid];T.set(Qt,cuentas);T.del("mitopia_lock:"+cuenta.nick.toLowerCase());
    [localStorage,sessionStorage].forEach(function(memoria){
      Object.keys(memoria).forEach(function(clave){
        if(deLaSesion.indexOf(clave)>=0||suyas.some(function(id){return clave.indexOf(id)>=0}))memoria.removeItem(clave)
      })
    });
    T.set("mitopia_visitas",(T.get("mitopia_visitas",[])||[]).filter(function(firma){return firma.u!==cuenta.uid}));
    T.set("mitopia_arbol",(T.get("mitopia_arbol",[])||[]).filter(function(regalo){return regalo.de!==cuenta.nick}))
  },
  despide:function(){avisa251();location.replace("index.html?aviso="+encodeURIComponent("Tu cuenta se borró. Gracias por haber cuidado de Mitopía."))},
  alDia:function(){var cuenta=this.abierta();return!cuenta||cuenta.terminos===$TEXTOS},
  acepta:function(){var cuentas=te();if(!cuentas[x])return;cuentas[x].terminos=$TEXTOS;T.set(Qt,cuentas)}
};
window.MITOPIA_CUENTA=$CUENTA;
/* si la cuenta se borró en otra pestaña, ésta deja de guardar y regresa a la portada */
addEventListener("storage",function(e){if(e.key===Qt&&x&&!He&&!te()[x]){x=null;location.replace("index.html")}});
/* quien ya tenía cuenta se entera en la portada, debajo de «Hoy en Mitopía», de que los textos son nuevos; se dice una vez por versión */
(function(cuando){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",cuando):cuando()})(function(){
  var hoy=_==="portada"&&p("#hoy");if(!hoy||$CUENTA.alDia())return;
  (p("#destacados-hoy")||hoy).insertAdjacentHTML("afterend",'<aside class="textos-nuevos" aria-label="Términos y privacidad"><img src="img/tenderos22/centro-retrato.webp" width="56" height="56" alt="Don Sabio"><div><p><b>Mitopía estrena sus Términos y su Aviso de privacidad.</b> Dicen qué guardamos, quién lo ve y cómo cuidamos a quien juega. Si tienes menos de 18 años, léelos con tu mamá, tu papá o quien te cuida.</p><p class="fila"><a class="btn chico azul" href="terminos.html">Leer los Términos</a><a class="btn chico azul" href="privacidad.html">Leer el Aviso</a><button type="button" class="btn chico verde-b">Entendido</button></p></div></aside>');
  p(".textos-nuevos button").addEventListener("click",function(){$CUENTA.acepta();this.closest(".textos-nuevos").remove()})
});
/* fin cuenta */
/* surtido */
/* Qué hay hoy en cada tienda, cuántas piezas quedan, qué se puede comprar y dónde se vende cada cosa. Sin página.
   La tabla (MDAT.surtido) la arma herramientas/surtido: { giros: { giro: [tipo, nombre] }, tiendas: { clave: { nombre,
   tierra, tendero, pagina, forma, vende: { giro: "id id id" }, juego } } }. Tipos: com, acc, pin y pz (piezas del cuarto).
   De los accesorios, los de fuente «t:…» rotan cada día y los de fuente «z» son legendarios; los demás están siempre.
   `mundo`: { tabla, catalogo(), pieza(id), tierra(id), azar(semilla), dia(), turno(), bazarAbierto(), comprado(tienda, id) }. */
function $surtidoDe(mundo) {
  var PIEZAS = { com: 12, pin: 3, siempre: 4, rota: 3, leyenda: 1 };
  var SE_AGOTA = .12;                                  /* de cada cien veces, las que algo amanece agotado */
  var ROTAN = { parte: .6, maximo: 12, sinRotar: 3 };  /* con tres productos o menos, todos están siempre */
  var TESOROS_DE_LA_CARAVANA = 12;
  var tiendas = mundo.tabla.tiendas, giros = mundo.tabla.giros, vendedores = null, delDia = {};

  function tienda(clave) { return Object.prototype.hasOwnProperty.call(tiendas, clave) ? tiendas[clave] : null; }

  function fila(tipo, id) {
    return tipo === "pz" ? mundo.pieza(id) : (mundo.catalogo()[tipo] || {})[id] || null;
  }

  function nombreDe(tipo, id) { return fila(tipo, id)[tipo === "pz" ? 1 : 0]; }

  /* 0: no se vende, o ya no existe (una página vieja puede seguir nombrándolo). */
  function precio(tipo, id) { return (fila(tipo, id) || [])[{ com: 5, acc: 2, pin: 1, pz: 2 }[tipo]] || 0; }

  /* Cómo se vende un producto: «siempre», «rota», «leyenda» o «premio» (no se vende: se gana). */
  function venta(tipo, id) {
    var cual = fila(tipo, id);
    if (precio(tipo, id) <= 0 || tipo === "acc" && cual[5]) return "premio";
    if (tipo !== "acc") return "siempre";
    return cual[6] === "z" ? "leyenda" : String(cual[6]).indexOf("t:") === 0 ? "rota" : "siempre";
  }

  function idsDe(clave, giro) { return tiendas[clave].vende[giro].split(" "); }

  /* Las tiendas que venden cada producto. Se arma una vez, la primera que alguien pregunta. */
  function donde(tipo, id) {
    if (!vendedores) {
      vendedores = {};
      Object.keys(tiendas).forEach(function (clave) {
        Object.keys(tiendas[clave].vende).forEach(function (giro) {
          idsDe(clave, giro).forEach(function (cual) {
            var producto = giros[giro][0] + ":" + cual;
            (vendedores[producto] = vendedores[producto] || []).push(clave);
          });
        });
      });
    }
    return (vendedores[tipo + ":" + id] || []).slice();
  }

  /* `cuantos` de `ids`, al azar con esa semilla y en el orden en que venían. */
  function escoge(ids, cuantos, semilla) {
    var quedan = ids.slice(), azar = mundo.azar(semilla), salen = {};
    for (var n = 0; n < cuantos && quedan.length; n++) salen[quedan.splice(Math.floor(azar() * quedan.length), 1)[0]] = 1;
    return ids.filter(function (id) { return salen[id]; });
  }

  /* Lo que hay hoy: { cerrado, giros: [{ giro, nombre, tipo, ids }], leyenda: [ids], otroDia: [ids que hoy no llegaron] }.
     Se calcula una vez por tienda y día. */
  function hoy(clave) {
    var esLaCaravana = !!tiendas[clave].caravana, llave = clave + "|" + mundo.dia();
    if (esLaCaravana && !mundo.bazarAbierto()) return { cerrado: true, giros: [], leyenda: [], otroDia: [] };
    if (delDia[llave]) return delDia[llave];
    var rotan = [], leyendas = [], enElEstante = [], faltan = false;
    Object.keys(tiendas[clave].vende).forEach(function (giro) {
      var tipo = giros[giro][0], quedan = [];
      idsDe(clave, giro).forEach(function (id) {
        if (!fila(tipo, id)) { faltan = true; return; }
        var como = venta(tipo, id);
        if (como === "leyenda") leyendas.push(id);
        else if (como !== "premio") { quedan.push(id); como === "rota" && rotan.push(id); }
      });
      if (quedan.length) enElEstante.push({ giro: giro, nombre: giros[giro][1], tipo: tipo, ids: quedan });
    });
    var cuantos = rotan.length <= ROTAN.sinRotar ? rotan.length : Math.min(ROTAN.maximo, Math.ceil(rotan.length * ROTAN.parte));
    var llegaron = escoge(rotan, cuantos, "surtido" + llave);
    var otroDia = rotan.filter(function (id) { return llegaron.indexOf(id) < 0; });
    enElEstante.forEach(function (estante) {
      if (estante.tipo === "acc") estante.ids = estante.ids.filter(function (id) { return otroDia.indexOf(id) < 0; });
    });
    var surtido = {
      cerrado: false,
      giros: enElEstante.filter(function (estante) { return estante.ids.length; }),
      leyenda: escoge(leyendas, esLaCaravana ? TESOROS_DE_LA_CARAVANA : 1, "vitrina" + llave),
      otroDia: otroDia
    };
    if (!faltan) delDia[llave] = surtido;              /* sin los accesorios (se descargan aparte) aún no está completo */
    return surtido;
  }

  function estaHoy(clave, tipo, id) {
    var surtido = hoy(clave);
    return tipo === "acc" && surtido.leyenda.indexOf(id) >= 0 ||
      surtido.giros.some(function (estante) { return estante.tipo === tipo && estante.ids.indexOf(id) >= 0; });
  }

  /* Piezas que le quedan a la tienda hasta el próximo reabastecimiento. La legendaria del día nunca amanece agotada. */
  function piezas(clave, tipo, id) {
    if (!fila(tipo, id)) return 0;
    var semilla = clave + "|" + id + "|" + mundo.turno(), como = venta(tipo, id), tope = PIEZAS[tipo] || PIEZAS[como];
    var llegan = como !== "leyenda" && mundo.azar(semilla)() < SE_AGOTA ? 0 : 1 + Math.floor(mundo.azar(semilla + "b")() * tope);
    return Math.max(0, llegan - mundo.comprado(clave, id));
  }

  function conTierra(clave) { return tiendas[clave].nombre + " (" + mundo.tierra(tiendas[clave].tierra) + ")"; }

  /* "" si esa tienda lo vende ahora; si no, por qué no y dónde está. */
  function impide(clave, tipo, id) {
    if (!fila(tipo, id)) return "Ese objeto no está a la venta.";
    var nombre = nombreDe(tipo, id), venden = donde(tipo, id);
    if (tipo === "acc" && venta(tipo, id) === "premio") return nombre + " es un premio especial: no se vende. Sale en la Rueda de la suerte, en los cofres y en el Gran Tablero.";
    if (!venden.length) return nombre + " no está a la venta.";
    if (venden.indexOf(clave) < 0) return nombre + " no se vende aquí: búscalo en " + venden.map(conTierra).join(" o en ") + ".";
    if (hoy(clave).cerrado) return "La caravana de Kiko no está hoy. Vuelve un día de Bazar.";
    return estaHoy(clave, tipo, id) ? "" : nombre + " hoy no llegó a " + tiendas[clave].nombre + ". El surtido cambia cada día.";
  }

  /* La dirección que abre una tienda. Las del Centro son su página; las demás se piden por su clave. */
  function direccion(clave) {
    var pagina = tiendas[clave].pagina;
    return pagina === clave + ".html" ? pagina : pagina + "?en=" + clave;
  }

  function puestoDe(tierra) {
    return Object.keys(tiendas).filter(function (clave) { return tiendas[clave].puesto && tiendas[clave].tierra === tierra; })[0] || "";
  }

  return {
    claves: function () { return Object.keys(tiendas); }, tienda: tienda, puestoDe: puestoDe, direccion: direccion, conTierra: conTierra,
    hoy: hoy, estaHoy: estaHoy, piezas: piezas, impide: impide, donde: donde, precio: precio, venta: venta, nombreDe: nombreDe
  };
}
/* Las tiendas en su página. Un solo pintor para todas: cada página trae un hueco #surtido-dyn y aquí se decide qué
   tienda es, qué hay hoy y cómo se ve («tienda» ocupa la página; «mostrador» y «plegado» van dentro de otra). */
var $surtido = (function () {
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var NOTA_DEL_GIRO = { manjar: "Kiko los trae del otro lado del mar. Quien los prueba queda con <b>Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles</b>." };
  var FALTAN_QUE_SE_NOMBRAN = 6, TIENDAS_QUE_SE_NOMBRAN = 2;
  var POCOS = 12;                     /* con pocos productos la tienda no se parte en estantes: van juntos, cada uno con su giro */
  var PAGINA = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") + ".html";
  var piezas = null;

  function pieza(id) {
    if (!piezas) { piezas = {}; MB243.forEach(function (cual) { piezas[cual[0]] = cual; }); }
    return piezas[id] || null;
  }

  function nombreDeTierra(id) { var tierra = $tt[id]; return id === "isla" ? "Centro de Mitopía" : Array.isArray(tierra) ? tierra[0] : tierra || id; }

  /* «Aldea Aurora», «el Centro de Mitopía»: el nombre de la tierra como va a media frase. */
  function conArticulo(id) { return (id === "isla" ? "el " : "") + nombreDeTierra(id); }

  /* «martes, jueves y sábado» */
  function enSerie(palabras) { return palabras.length > 1 ? palabras.slice(0, -1).join(", ") + " y " + palabras[palabras.length - 1] : palabras.join(""); }

  var reglas = $surtidoDe({
    tabla: h.surtido || { giros: {}, tiendas: {} },      /* los datos viejos de una copia guardada no la traen */
    catalogo: function () { return h; },
    pieza: pieza,
    tierra: nombreDeTierra,
    azar: X,
    dia: function () { return D(); },
    turno: function () { return La(); },
    bazarAbierto: Ia,
    comprado: function (tienda, id) { var hoy = c && c.clasico.compras[La()]; return hoy ? hoy[tienda + "|" + id] | 0 : 0; }
  });

  /* ---------- qué tienda es esta página ---------- */
  function abreAqui(clave) { var tienda = reglas.tienda(clave || ""); return !!tienda && tienda.pagina === PAGINA; }

  /* El lugar que viste la página manda; sin lugar, la del Centro que lleva el nombre de la página o la única que abre en ella. */
  function aqui() {
    var lugar = z.documentElement.getAttribute("data-lugar"), pedida = lugar || R.get("en");
    if (abreAqui(pedida)) return pedida;
    if (lugar) return "";
    if (_ === "puesto") return reglas.puestoDe(R.get("t")) || reglas.puestoDe("isla");
    if (abreAqui(_)) return _;
    var suyas = reglas.claves().filter(function (clave) { return reglas.tienda(clave).pagina === _ + ".html"; });
    return suyas.length === 1 ? suyas[0] : "";
  }

  /* Lo que se agrega a una compra para volver a la misma tienda. */
  function regreso() { var clave = aqui(); return clave && reglas.direccion(clave).indexOf("?") > 0 ? "&en=" + clave : ""; }

  /* ---------- enlaces ---------- */
  function enlace(clave) { return '<a href="' + reglas.direccion(clave) + '">' + b(reglas.tienda(clave).nombre) + "</a>"; }

  /* «Nevería Copo Dulce (Aldea Aurora) o Heladería Nube (Villa Dulce)»: dónde se vende algo, con enlaces. Si son muchas,
     nombra las primeras y dice cuántas más hay. */
  function enlaces(tipo, id) {
    var venden = reglas.donde(tipo, id), sobran = venden.length - TIENDAS_QUE_SE_NOMBRAN;
    return venden.slice(0, TIENDAS_QUE_SE_NOMBRAN).map(function (clave) { return enlace(clave) + " (" + b(nombreDeTierra(reglas.tienda(clave).tierra)) + ")"; }).join(" o ") +
      (sobran > 0 ? ' y <a href="' + ficha(tipo, id) + '">' + sobran + " más</a>" : "");
  }

  /* La ficha de un producto en la Biblia de Mitopía. */
  function ficha(tipo, id) { return "biblia.html?ver=" + tipo + ":" + encodeURIComponent(id); }

  /* ---------- piezas de la página ---------- */
  var icono = function (nombre) { return '<i class="ic ic-' + nombre + '" aria-hidden="true"></i>'; };

  function carta(clave, tipo, id, nota) {
    if (tipo === "pz") return window.MITOPIA_V244.carta(pieza(id));
    return St(tipo, id, clave, reglas.precio(tipo, id), null, tipo === "acc" ? h.acc[id][3] : nota || "");
  }

  function tarjetas(clave, tipo, ids, nota) {
    return '<div class="tarjetas">' + ids.map(function (id) { return carta(clave, tipo, id, nota); }).join("") + "</div>";
  }

  function estante(clave, giro) {
    return '<section class="surt-giro" id="giro-' + giro.giro + '"><h2>' + b(giro.nombre) + " <small>" + giro.ids.length + "</small></h2>" +
      (NOTA_DEL_GIRO[giro.giro] ? '<p class="surt-nota">' + NOTA_DEL_GIRO[giro.giro] + "</p>" : "") + tarjetas(clave, giro.tipo, giro.ids) + "</section>";
  }

  function vitrina(clave, ids) {
    if (!ids.length) return "";
    var varias = ids.length > 1;
    return '<section class="surt-vitrina" id="giro-leyenda"><h2>' + icono("estrella") + (varias ? " Los tesoros de hoy" : " Vitrina de leyenda") + "</h2>" +
      "<p>" + (varias ? "Doce piezas legendarias que cambian cada día, y de cada una llega una sola." : "Una pieza legendaria al día, y llega una sola. Mañana habrá otra.") + "</p>" +
      tarjetas(clave, "acc", ids) + "</section>";
  }

  function noLlegaron(clave, ids) {
    if (!ids.length) return "";
    var nombres = ids.slice(0, FALTAN_QUE_SE_NOMBRAN).map(function (id) { return b(reglas.nombreDe("acc", id)); }), sobran = ids.length - nombres.length;
    return '<p class="nota surt-faltan">Hoy no llegaron: ' + nombres.join(", ") + (sobran ? " y " + sobran + " más" : "") + ". El surtido de cada tierra cambia cada día.</p>";
  }

  /* Las demás tiendas de la misma tierra. */
  function vecinas(clave) {
    var tierra = reglas.tienda(clave).tierra;
    var otras = reglas.claves().filter(function (otra) { return otra !== clave && reglas.tienda(otra).tierra === tierra; });
    return '<nav class="surt-vecinas" aria-label="Más tiendas"><b>Más tiendas en ' + b(conArticulo(tierra)) + "</b>" +
      otras.map(function (otra) { return '<a class="btn chico" href="' + reglas.direccion(otra) + '">' + b(reglas.tienda(otra).nombre) + "</a>"; }).join("") +
      '<a class="btn chico azul" href="biblia.html?ver=tiendas">Todas las tiendas de Mitopía</a></nav>';
  }

  /* Las tiendas de una tierra con el retrato de quien atiende: la portada de «Explorar tiendas». */
  function retratos(tierra) {
    return '<div class="tarjetas">' + reglas.claves().filter(function (clave) { return reglas.tienda(clave).tierra === tierra && reglas.tienda(clave).escena; }).map(function (clave) {
      var tienda = reglas.tienda(clave);
      return '<a class="tarjeta" href="' + reglas.direccion(clave) + '"><div class="marco-obj"><img src="img/tenderos22/' + tienda.escena + '-retrato.webp" alt="" width="480" height="480" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:10px"></div><b>' + b(tienda.nombre) + "</b><small>" + b(tienda.lema) + "</small></a>";
    }).join("") + "</div>";
  }

  /* El juego del Salón que se abre desde la tienda (la Juguetería del Dragón guarda la Torre del castillo). */
  function juegoDeLaTienda(id) {
    if (!id) return "";
    var pagina = "juego-" + id + ".html", nombre = b(h.juegos[id][0]);
    return '<section class="surt-juego" aria-label="' + nombre + '"><img src="img/juegos/' + id + '-2x.webp" width="640" height="360" alt="" loading="lazy"><div><h2>' + nombre +
      '</h2><p>También se juega aquí.</p><a class="btn verde-b" href="' + pagina + '">' + icono("control") + " Jugar</a></div></section>";
  }

  function cuantos(surtido) {
    return surtido.giros.reduce(function (suma, giro) { return suma + giro.ids.length; }, surtido.leyenda.length);
  }

  function resumen(surtido) {
    var total = cuantos(surtido);
    return '<div class="resumen"><span>Hoy hay <b>' + total + "</b> " + (total === 1 ? "producto" : "productos") + ' · <span class="restock">reabastece cada 6 horas</span></span></div>';
  }

  /* ---------- las formas de una tienda ---------- */
  function cerrada() {
    return '<div class="aviso">La caravana de Kiko no está hoy. Llega cada <b>' + enSerie(Se().bazarDias.map(function (dia) { return DIAS[dia]; })) + "</b>.</div>";
  }

  function tiendaEntera(clave, surtido) {
    var pocos = cuantos(surtido) - surtido.leyenda.length <= POCOS;
    var indice = surtido.giros.map(function (giro) {
      return '<a class="btn chico" href="#giro-' + giro.giro + '">' + b(giro.nombre) + " <small>" + giro.ids.length + "</small></a>";
    });
    if (surtido.leyenda.length) indice.push('<a class="btn chico" href="#giro-leyenda">' + icono("estrella") + " De leyenda</a>");
    return resumen(surtido) + (indice.length > 1 && !pocos ? '<nav class="surt-indice" aria-label="Qué vende esta tienda">' + indice.join("") + "</nav>" : "") +
      (pocos ? '<div class="tarjetas">' + sinEstantes(clave, surtido.giros) + "</div>" : surtido.giros.map(function (giro) { return estante(clave, giro); }).join("")) + vitrina(clave, surtido.leyenda) +
      noLlegaron(clave, surtido.otroDia) + juegoDeLaTienda(reglas.tienda(clave).juego) + vecinas(clave);
  }

  function sinEstantes(clave, giros) {
    var nota = function (giro) { return giros.length > 1 ? giro.nombre : ""; };
    return giros.map(function (giro) { return giro.ids.map(function (id) { return carta(clave, giro.tipo, id, nota(giro)); }).join(""); }).join("");
  }

  /* El mostrador: todo en una sola fila de tarjetas (en el celular se desliza), con el giro en cada tarjeta. */
  function mostrador(clave, surtido) {
    return '<div class="surt-fila" tabindex="0" role="group" aria-label="Lo que hay en el mostrador"><div class="tarjetas">' + sinEstantes(clave, surtido.giros) + surtido.leyenda.map(function (id) { return carta(clave, "acc", id); }).join("") + "</div></div>" + noLlegaron(clave, surtido.otroDia);
  }

  function titulo(tienda, surtido) {
    var total = cuantos(surtido);
    return icono("bolsa") + "<b>En el mostrador</b> <small>" + b(tienda.nombre) + " · " + total + (total === 1 ? " producto" : " productos") + "</small>";
  }

  var FORMAS = {
    tienda: tiendaEntera,
    caravana: tiendaEntera,
    mostrador: function (clave, surtido) {
      return '<section class="caja surt-mostrador" aria-label="Mostrador"><h2>' + titulo(reglas.tienda(clave), surtido) + '</h2><div class="in">' + mostrador(clave, surtido) + "</div></section>";
    },
    plegado: function (clave, surtido) {
      var acabaDeComprar = R.has("dlg") || R.get("mal") === "1";
      return '<details class="caja surt-mostrador"' + (acabaDeComprar ? " open" : "") + "><summary>" + titulo(reglas.tienda(clave), surtido) + '</summary><div class="in">' + mostrador(clave, surtido) + "</div></details>";
    }
  };

  /* El puesto de una tierra no es un lugar de su mapa: su nombre, su pastilla y el camino de vuelta se ponen aquí (los de
     los demás los pone lugares.js antes de pintar). */
  function ponElNombre(tienda) {
    var tierra = nombreDeTierra(tienda.tierra), mapa = tienda.tierra === "isla" ? "isla.html" : "ciudad-" + tienda.tierra + ".html";
    var migaja = p(".migas [aria-current]"), volver = p(".titulo-pag a.volver"), pastilla = p(".titulo-pag .lugar22 a");
    p("h1").textContent = migaja.textContent = tienda.nombre;
    migaja.insertAdjacentHTML("beforebegin", '<a href="' + mapa + '">' + b(tierra) + "</a><i></i>");
    pastilla.href = volver.href = mapa;
    pastilla.textContent = tierra;
    volver.setAttribute("data-padre", mapa);
    volver.setAttribute("aria-label", "Volver a " + tierra);
    z.title = tienda.nombre + " · Mitopía";
  }

  /* La Guía de estilo enseña una tarjeta de cada rareza: objetos que hoy están a la venta, en la tienda que los tiene. */
  function pintaLasRarezas() {
    var hueco = p("#rarezas-dyn"), deCada = [];
    if (!hueco) return;
    reglas.claves().forEach(function (clave) {
      reglas.hoy(clave).giros.concat({ tipo: "acc", ids: reglas.hoy(clave).leyenda }).forEach(function (estante) {
        if (estante.tipo === "acc") estante.ids.forEach(function (id) { var rareza = Ga(h.acc[id][3]); deCada[rareza] = deCada[rareza] || carta(clave, "acc", id); });
      });
    });
    hueco.innerHTML = deCada.join("");
  }

  function pinta() { pintaLasRarezas(); pintaLaTienda(); }

  function pintaLaTienda() {
    var hueco = p("#surtido-dyn"), clave = hueco && aqui();
    if (!hueco) return;
    if (!clave) { hueco.remove(); return; }
    var tienda = reglas.tienda(clave), surtido = reglas.hoy(clave);
    if (_ === "puesto" && !z.documentElement.hasAttribute("data-lugar")) ponElNombre(tienda);
    hueco.innerHTML = surtido.cerrado ? cerrada() + vecinas(clave) : FORMAS[tienda.forma](clave, surtido);
  }

  return { reglas: reglas, aqui: aqui, regreso: regreso, enlace: enlace, enlaces: enlaces, ficha: ficha, nombreDeTierra: nombreDeTierra, retratos: retratos, pinta: pinta };
})();
window.MITOPIA_SURTIDO = $surtido;

/* Cobra una compra en tienda: lo que venía de esta página se anota antes, y la compra va con las tiendas. */
function $compraEnTienda(mp) { $libro(c, $origenDe(_)); c.coins -= mp; $libro(c, "tiendas"); }
/* fin surtido */
/* biblia */
/* La puerta de la Biblia de Mitopía: lo que el portal le presta a biblia.js para pintar sus fichas (qué es cada cosa, ahí). */
M.biblia = function () {
  var ficheros = window.MITOPIA_BIBLIA, tesoros = window.MITOPIA_TESOROS, reglas = $surtido.reglas, piezas = {};
  if (!ficheros || !tesoros.maleta || !tesoros.duelo) return;
  MB243.forEach(function (fila) { piezas[fila[0]] = fila; });
  var deAutorHoy = window.MITOPIA_V243.autor();

  function esDeAutor(tipo, id) { return tipo === "pz" && piezas[id][5] === "au"; }

  function rareza(tipo, id) {
    var pedazo = tipo === "com" ? Ja(id) : null;
    if (pedazo) return { nombre: $e[pedazo.tier], clase: "rz" + pedazo.tier };
    var nombre = tipo === "acc" ? h.acc[id][3] : tipo === "pz" ? RZ244[id] : window.MITOPIA_V245.esp[id] ? "Ultra legendario" : "";
    return nombre ? { nombre: nombre, clase: "rz" + Ga(nombre) } : null;
  }

  ficheros.pinta({
    consulta: R, escapa: b, numero: q, uno: p, datos: h, piezas: piezas, tiendas: reglas, rareza: rareza, escudo: $escudo,
    /* Las piezas de autor rotan aparte: la Mueblería enseña seis al día. */
    estaHoy: function (tienda, tipo, id) { return reglas.estaHoy(tienda, tipo, id) && (!esDeAutor(tipo, id) || deAutorHoy.indexOf(id) >= 0); },
    dibujo: function (tipo, id, lado) {
      return tipo === "pz" ? '<img src="img/objetos/arte/' + id + '.webp" width="' + lado + '" height="' + lado + '" alt="" loading="lazy" decoding="async">' : K(tipo, id, lado);
    },
    frase: function (tipo, id) { return tipo === "pz" ? "" : lr(tipo, id, h[tipo][id]); },
    platillo: function (id) { var pedazo = Ja(id); return pedazo && { clave: pedazo.plato, nombre: h.platos[pedazo.plato][0] }; },
    esEspecial: function (id) { return !!window.MITOPIA_V245.esp[id]; },
    tesoros: { base: tesoros.base({ datos: h, tierras: h.tierras }), maleta: tesoros.maleta.reglas, duelo: tesoros.duelo.reglas }
  });
};
/* fin biblia */
/* avisos */
/* El rincón de avisos: un solo lugar para todo lo que flota sobre la página.

   Antes había seis cosas flotando sin saber unas de otras: las tarjetitas de premio, el resultado de lo que acabas de
   hacer, la respuesta a un reporte, el aviso de versión nueva, la pastilla de conexión y tu Mitpet con su globo. Cada
   una elegía su esquina y se tapaban entre ellas, tapaban el panel de tu criatura y tapaban los botones de una carta.

   Ahora viven en una sola columna, abajo a la derecha (en el celular, arriba de la barra):

     lista   lo que se lee y se va: premios, resultados, respuestas. Sale de a poco y lo demás espera su turno.
     globo   lo que dice tu Mitpet. Solo habla si no hay nada más que leer.
     base    la conexión y tu Mitpet. Cada uno se quita si debajo tiene un botón o un texto, y vuelve cuando hay lugar.

   En el celular no sobra una esquina: ahí la base no flota. Tu Mitpet va en la barra de abajo, en su pestaña, y la
   conexión es el primer renglón del menú. Lo demás es igual.

   Mientras hay una ventana abierta (una carta, un premio, el menú) o un duelo a la mitad, nada sale y ningún reloj corre.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), U (body), b (texto seguro), _ (el tipo de la
   página), x (hay cuenta), c (la partida), Y (la criatura activa), ae (las preferencias), ne (retrato de una
   criatura), ke (pinta los retratos que falten), Ge (su expresión), jr (una frase suya) y R (la consulta de la
   dirección).
   Fuente: herramientas/avisos-y-errores/recursos/avisos.portal.js */

/* Cuánto dura a la vista un texto para que dé tiempo de leerlo, en milisegundos. */
function $tiempoDeLectura(texto) {
  var MINIMO = 6500, MAXIMO = 14000, SALUDO = 4000, POR_LETRA = 55;
  return Math.max(MINIMO, Math.min(MAXIMO, SALUDO + POR_LETRA * String(texto || "").trim().length));
}

/* El rincón es uno por página: la primera vez que alguien lo pide se arma y después siempre es el mismo. */
function $rincon() {
  if ($rincon.unico) return $rincon.unico;

  var ID = "rincon-avisos";
  var CELULAR = "(max-width:820px)";          /* el mismo corte que la hoja de estilo */
  var A_LA_VEZ = { celular: 2, computadora: 3 };
  /* Lo que pide toda la atención: lo que cubre la página entera y un duelo a la mitad. Mientras tanto, los avisos esperan. */
  var VENTANAS = '[aria-modal="true"]:not([hidden]),dialog[open],.manta-mundo,.ts-mesa:not([data-fase="final"])';
  var ALTO_MAXIMO = .55;                      /* parte de la pantalla que puede ocupar la lista */
  var LATIDO = 250, SALIDA = 260;             /* milisegundos */
  var DURA_EL_GLOBO = 6500;
  var SE_LEYO = 2000;                         /* con este tiempo a la vista, un aviso ya se leyó */
  var SE_VA = "se-va";
  /* Lo que hay en la base y la marca que lleva la base cuando esa pieza no tiene lugar. La marca no va en la pieza
     porque en-linea.js vuelve a dibujar la suya a cada rato. */
  var CONEXION = { pieza: ".nube-pildora", sinLugar: "sin-lugar-conexion" };
  var MITPET = { pieza: "#comp", sinLugar: "sin-lugar-mitpet" };
  /* Lo que se toca: si está debajo de la base, la base se quita. */
  var SE_TOCA = 'a[href],button,input,select,textarea,summary,label,area,iframe,canvas,video,img[usemap],[role="button"]';

  var caja = null, lista = null, globo = null, base = null;
  var aLaVista = [], enFila = [], esperan = [];   /* avisos a la vista, avisos en espera y funciones que esperan */
  var reloj = 0, relojDelGlobo = 0;

  /* ---------- la columna ---------- */

  function crea(clase, dentroDe) {
    var parte = z.createElement("div");
    parte.className = clase;
    dentroDe.appendChild(parte);
    return parte;
  }

  function arma() {
    if (caja && caja.isConnected) return;
    caja = crea("", U);
    caja.id = ID;
    base = crea("ra-base", caja);
    apartaLaBarra();                          /* antes del primer aviso, para que no brinque al aparecer */
    vigilaLaPagina();
  }

  function laLista() {
    arma();
    if (!lista || !lista.isConnected) {
      lista = z.createElement("div");
      lista.className = "ra-lista avisos236";
      caja.insertBefore(lista, caja.firstChild);
      aLaVista = [];
    }
    return lista;
  }

  function laBase() {
    arma();
    return base;
  }

  /* Hay una ventana encima, o la página todavía no se muestra. */
  function hayVentana() {
    return !!p(VENTANAS) || z.documentElement.classList.contains("cargando245");
  }

  /* ---------- la lista ---------- */

  function busca(donde, elemento) {
    return donde.filter(function (uno) { return uno.elemento === elemento; })[0];
  }

  function esDemasiadoAlta() {
    return aLaVista.length > 1 && lista.offsetHeight > innerHeight * ALTO_MAXIMO;
  }

  function pon(uno) {
    laLista().appendChild(uno.elemento);
    aLaVista.push(uno);
    ke();                                     /* si trae un retrato de criatura, se pinta */
  }

  /* Saca de la vista al aviso más viejo que no urge y lo deja primero en la fila. */
  function regresaUno() {
    var viejo = aLaVista.filter(function (uno) { return !uno.urge; })[0];
    if (!viejo) return false;
    aLaVista.splice(aLaVista.indexOf(viejo), 1);
    viejo.elemento.remove();
    enFila.unshift(viejo);
    return true;
  }

  /* Pasa de la fila a la vista los avisos que quepan. */
  function atiende() {
    if (hayVentana()) return;
    var maximo = matchMedia(CELULAR).matches ? A_LA_VEZ.celular : A_LA_VEZ.computadora;
    while (enFila.length && aLaVista.length < maximo) {
      var uno = enFila.shift();
      pon(uno);
      if (esDemasiadoAlta()) {
        aLaVista.pop();
        uno.elemento.remove();
        enFila.unshift(uno);
        return;
      }
    }
  }

  /* Muestra un aviso. `elemento` es su tarjeta, ya armada. Opciones:
       dura      milisegundos a la vista; sin él se queda hasta que alguien lo quite
       urge      es la respuesta a lo que acabas de tocar: sale ya, sin hacer fila
       alLeerse  función que se llama una vez, cuando ya dio tiempo de leerlo o alguien lo cerró
       alIrse    función que se llama cuando el aviso ya no está */
  function mensaje(elemento, opciones) {
    var pedido = opciones || {};
    var uno = busca(aLaVista, elemento) || busca(enFila, elemento);
    var esNuevo = !uno;
    uno = uno || { elemento: elemento };
    uno.falta = pedido.dura || Infinity;
    uno.visto = 0;
    uno.urge = !!pedido.urge;
    uno.alLeerse = pedido.alLeerse;
    uno.alIrse = pedido.alIrse;
    callaElGlobo();
    laLista();
    elemento.classList.remove(SE_VA);
    clearTimeout(uno.salida);
    if (esNuevo && uno.urge) {
      pon(uno);
      while (esDemasiadoAlta() && regresaUno());
    } else if (esNuevo) {
      enFila.push(uno);
      atiende();
    }
    late();
  }

  function yaSeLeyo(uno) {
    var avisa = uno.alLeerse;
    uno.alLeerse = null;
    if (avisa) avisa();
  }

  function quita(elemento) {
    var enEspera = busca(enFila, elemento), uno = busca(aLaVista, elemento);
    if (enEspera) enFila.splice(enFila.indexOf(enEspera), 1);
    if (!uno || elemento.classList.contains(SE_VA)) return;
    yaSeLeyo(uno);
    elemento.classList.add(SE_VA);
    uno.salida = setTimeout(function () {
      aLaVista = aLaVista.filter(function (otro) { return otro !== uno; });
      elemento.classList.remove(SE_VA);
      elemento.remove();
      if (uno.alIrse) uno.alIrse();
      atiende();
      acomoda();
    }, SALIDA);
  }

  /* ---------- el reloj: solo corre con algo que leer, la página a la vista y ninguna ventana encima ---------- */

  function seLee() {
    if (lista.querySelector(":focus-visible")) return true;
    return matchMedia("(hover:hover)").matches && lista.matches(":hover");
  }

  function unLatido() {
    if (!lista || !lista.isConnected) aLaVista = [];
    if (!aLaVista.length && !enFila.length && !esperan.length) {
      clearInterval(reloj);
      reloj = 0;
      return;
    }
    if (z.hidden || hayVentana()) return;
    if (esperan.length) {
      esperan.shift()();
      return;
    }
    atiende();
    aLaVista.forEach(function (uno) {
      uno.visto += LATIDO;
      if (uno.visto >= SE_LEYO) yaSeLeyo(uno);
    });
    if (!aLaVista.length || seLee()) return;
    aLaVista.forEach(function (uno) {
      uno.falta -= LATIDO;
      if (uno.falta <= 0) quita(uno.elemento);
    });
  }

  function late() {
    if (!reloj) reloj = setInterval(unLatido, LATIDO);
  }

  /* Corre `accion` cuando no haya otra ventana abierta: dos ventanas nunca salen una encima de la otra. */
  function cuandoSeDesocupe(accion) {
    if (!hayVentana() && !esperan.length) {
      accion();
      return;
    }
    esperan.push(accion);
    late();
  }

  /* ---------- tu Mitpet ---------- */

  function callaElGlobo() {
    clearTimeout(relojDelGlobo);
    if (globo) globo.remove();
    globo = null;
  }

  function seVeTuMitpet() {
    var enLaBarra = p("#abajo .ab-cara"), enLaBase = p("#comp");
    if (enLaBarra && enLaBarra.getClientRects().length) return true;
    return !!enLaBase && enLaBase.getClientRects().length > 0 && !base.classList.contains(MITPET.sinLugar);
  }

  /* Tu Mitpet dice algo. Si hay algo más importante que leer, si él no está a la vista o si su globo taparía un botón,
     se lo guarda. */
  function dice(texto, seQueda) {
    arma();
    callaElGlobo();
    acomoda();
    if (aLaVista.length || enFila.length || hayVentana() || !seVeTuMitpet()) return;
    globo = z.createElement("span");
    globo.className = "ra-globo" + (seQueda ? " suena" : "");
    globo.setAttribute("role", "status");
    globo.textContent = texto;
    caja.insertBefore(globo, base);
    if (!seQueda) relojDelGlobo = setTimeout(callaElGlobo, DURA_EL_GLOBO);
    acomoda();
  }

  /* ---------- la base no estorba ---------- */

  /* Una letra del elemento cae en `zona`. Cuentan también sus partes en línea (<b>, <small>…): entre renglón y renglón,
     lo que se toca no es la parte, sino el párrafo. */
  function tieneTextoEn(elemento, zona) {
    return [].some.call(elemento.childNodes, function (nodo) {
      if (nodo.nodeType === 1) return getComputedStyle(nodo).display === "inline" && tieneTextoEn(nodo, zona);
      if (nodo.nodeType !== 3 || !nodo.nodeValue.trim()) return false;
      var tramo = z.createRange();
      tramo.selectNodeContents(nodo);
      return [].some.call(tramo.getClientRects(), function (renglon) {
        return renglon.left < zona.right && renglon.right > zona.left && renglon.top < zona.bottom && renglon.bottom > zona.top;
      });
    });
  }

  /* Lo primero de la página que queda debajo de un punto (sin contar el rincón). */
  function loDeAbajo(x0, y0) {
    return z.elementsFromPoint(x0, y0).filter(function (elemento) { return !caja.contains(elemento); })[0];
  }

  /* De `desde` a `hasta` sin saltos de más de unos pixeles: por ahí no cabe un botón ni una palabra sin que se note. */
  function pasos(desde, hasta) {
    var SALTO = 12, ORILLA = 1;
    var largo = hasta - desde - 2 * ORILLA, cuantos = Math.max(1, Math.ceil(largo / SALTO)), puntos = [];
    for (var i = 0; i <= cuantos; i++) puntos.push(desde + ORILLA + largo * i / cuantos);
    return puntos;
  }

  /* Debajo de `zona` hay algo que cumple `importa`. */
  function hayDebajo(zona, importa) {
    var columnas = pasos(zona.left, zona.right), anterior = null;
    return pasos(zona.top, zona.bottom).some(function (alto) {
      return columnas.some(function (ancho) {
        var debajo = loDeAbajo(ancho, alto);
        if (!debajo || debajo === anterior) return false;
        anterior = debajo;
        return importa(debajo, zona);
      });
    });
  }

  function seToca(elemento) {
    return !!elemento.closest(SE_TOCA);
  }

  function seTocaOSeLee(elemento, zona) {
    return seToca(elemento) || tieneTextoEn(elemento, zona);
  }

  function laEstanUsando() {
    return !!base.querySelector('[aria-expanded="true"]') || !!base.querySelector(":focus-visible");
  }

  function apartaLaBarra() {
    var barra = z.getElementById("abajo");
    caja.style.setProperty("--alto-barra", (barra ? barra.offsetHeight : 0) + "px");
  }

  function acomoda() {
    apartaLaBarra();
    if (z.documentElement.classList.contains("cargando245")) return;
    [CONEXION, MITPET].forEach(function (parte) {
      var pieza = base.querySelector(parte.pieza), zona = pieza && pieza.getBoundingClientRect();
      if (zona && zona.width) base.classList.toggle(parte.sinLugar, !laEstanUsando() && hayDebajo(zona, seTocaOSeLee));
    });
    if (globo && (!seVeTuMitpet() || hayDebajo(globo.getBoundingClientRect(), seToca))) callaElGlobo();
  }

  /* Se vuelve a acomodar cuando la página queda quieta: al deslizar, al cambiar de tamaño, al llenarse, al tocar algo. */
  function vigilaLaPagina() {
    var QUIETA = 140, pendiente = 0;
    var pronto = function () {
      clearTimeout(pendiente);
      pendiente = setTimeout(acomoda, QUIETA);
    };
    addEventListener("scroll", pronto, { passive: true });
    addEventListener("resize", pronto);
    addEventListener("load", pronto);
    z.addEventListener("click", pronto);
    new MutationObserver(pronto).observe(z.documentElement, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(pronto).observe(base, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(pronto).observe(U);
    pronto();
  }

  return ($rincon.unico = { mensaje: mensaje, quita: quita, dice: dice, base: laBase, cuandoSeDesocupe: cuandoSeDesocupe });
}

/* Los premios y las noticias de tu partida que todavía no has leído. Pasan de una página a otra: si te vas antes de que
   salgan (había una carta abierta, o tocaste otro enlace), salen en la siguiente. */
function $porLeer() {
  if ($porLeer.unico) return $porLeer.unico;
  var LLAVE = "mitopia_por_leer";
  var lista = [];

  function guarda() {
    try {
      if (lista.length) sessionStorage.setItem(LLAVE, JSON.stringify({ de: x, lista: lista }));
      else sessionStorage.removeItem(LLAVE);
    } catch (error) { /* sin memoria de la visita: cada aviso sale solo en su página */ }
  }

  function deLaPaginaAnterior() {
    try {
      var guardado = JSON.parse(sessionStorage.getItem(LLAVE));
      return guardado && guardado.de === x ? guardado.lista : [];
    } catch (error) { return []; }
  }

  return ($porLeer.unico = {
    /* Suma los nuevos y devuelve lo que hay que enseñar: primero lo de ahora y, la primera vez en cada página, después
       lo que quedó pendiente. */
    suma: function (nuevos) {
      var pendientes = $porLeer.retomado ? [] : deLaPaginaAnterior();
      $porLeer.retomado = true;
      var porEnsenar = nuevos.concat(pendientes);
      lista = lista.concat(porEnsenar);
      if (porEnsenar.length) guarda();
      return porEnsenar;
    },
    leidos: function (vistos) {
      lista = lista.filter(function (uno) { return vistos.indexOf(uno) < 0; });
      guarda();
    }
  });
}

/* Cómo se reparten en tarjetas. Lo que solo se dice una vez (`sola`: un encargo terminado, una especie nueva) sale
   siempre completo; los premios del día, que después se ven en los logros, salen los primeros y el resto en un renglón. */
function $repartePremios(lista, cuantas) {
  var solas = lista.filter(function (uno) { return uno.sola; });
  var premios = lista.filter(function (uno) { return !uno.sola; });
  var caben = premios.length > cuantas + 1 ? cuantas : premios.length;
  return { completas: solas.concat(premios.slice(0, caben)), juntas: premios.slice(caben) };
}

/* Las tarjetitas de premio. */
function $premios(nuevos) {
  var EN_EL_CELULAR = 1, EN_COMPUTADORA = 2, UNA_TRAS_OTRA = 600;
  var reparto = $repartePremios($porLeer().suma(nuevos), matchMedia("(max-width:820px)").matches ? EN_EL_CELULAR : EN_COMPUTADORA);

  function muestra(tarjeta, turno, cuales) {
    $rincon().mensaje(tarjeta, {
      dura: $tiempoDeLectura(tarjeta.textContent) + turno * UNA_TRAS_OTRA,
      alLeerse: function () { $porLeer().leidos(cuales); }
    });
  }

  reparto.completas.forEach(function (premio, turno) {
    var tarjeta = z.createElement("div");
    tarjeta.className = "ra-tarjeta aviso236";
    tarjeta.setAttribute("role", "status");
    tarjeta.innerHTML = '<span class="a236-ic">' + premio.ic + "</span><b>" + b(premio.t) + "</b><small>" + b(premio.x) +
      (premio.r ? ' <span class="a236-r">' + b(premio.r) + "</span>" : "") + '</small><button type="button" class="ra-cierra" aria-label="Cerrar">×</button>';
    p(".ra-cierra", tarjeta).addEventListener("click", function () { $rincon().quita(tarjeta); });
    muestra(tarjeta, turno, [premio]);
  });
  if (!reparto.juntas.length) return;
  var mas = z.createElement("a");
  mas.className = "ra-tarjeta aviso236 mas";
  mas.href = "logros.html";
  mas.textContent = "Y " + reparto.juntas.length + " premios más · ver mis logros";
  mas.addEventListener("click", function () { $porLeer().leidos(reparto.juntas); });
  muestra(mas, reparto.completas.length, reparto.juntas);
}

/* El aviso de lo que acabas de hacer (#aviso). Si llegas a la página con él, está arriba, en su lugar. Si llega con la
   página ya a la vista (comprar, alimentar, guardar), sale en el rincón: no empuja el contenido ni queda fuera de la
   vista. Al irse vuelve a su lugar, escondido. */
function $avisoDeAccion() {
  if ($avisoDeAccion.unico) return $avisoDeAccion.unico;
  var aviso = z.getElementById("aviso"), raiz = z.documentElement;
  var lugar = null;                           /* de dónde salió el aviso; ahí vuelve */
  var altoArriba = 0;                         /* lo que ocupa el aviso con el que llegaste, mientras siga arriba */
  if (!aviso) return ($avisoDeAccion.unico = { flota: function () { /* esta página no tiene avisos */ }, lugar: function () { return null; } });

  function vuelveASuLugar() {
    aviso.hidden = true;
    aviso.classList.remove("ra-tarjeta");
    if (lugar.isConnected) lugar.before(aviso);
    else (p("#contenido") || U).prepend(aviso);
    if (!lugar.style.height) lugar.remove();
  }

  /* Marca de dónde sale. Si estaba ocupando un renglón de la página, deja ese hueco: el contenido no brinca. */
  function marcaSuLugar() {
    if (!lugar) {
      lugar = z.createElement("div");
      lugar.className = "lugar-del-aviso";
      lugar.setAttribute("aria-hidden", "true");
    }
    if (altoArriba) lugar.style.height = altoArriba + "px";
    altoArriba = 0;
    aviso.after(lugar);
  }

  function flota() {
    if (aviso.hidden) return;
    if (!aviso.closest(".ra-lista")) marcaSuLugar();
    aviso.classList.add("ra-tarjeta");
    aviso.setAttribute("role", "status");
    $rincon().mensaje(aviso, { dura: $tiempoDeLectura(aviso.textContent), urge: true, alIrse: vuelveASuLugar });
  }

  function seVe() {
    var orilla = aviso.getBoundingClientRect();
    return orilla.height > 0 && orilla.bottom > 0 && orilla.top < innerHeight;
  }

  /* Con la página ya a la vista, cada cambio del aviso lo lleva al rincón. El que se está viendo arriba cambia ahí. */
  function vigila() {
    if (!aviso.closest(".ra-lista")) altoArriba = aviso.offsetHeight;
    new MutationObserver(function () {
      if (aviso.hidden) {
        altoArriba = 0;
        if (aviso.closest(".ra-lista")) $rincon().quita(aviso);
      } else if (altoArriba && seVe()) {
        altoArriba = aviso.offsetHeight;
      } else {
        flota();
      }
    }).observe(aviso, { attributes: true, attributeFilter: ["hidden"], childList: true, characterData: true, subtree: true });
  }

  aviso.addEventListener("click", function () {
    if (aviso.closest(".ra-lista")) $rincon().quita(aviso);
  });
  if (raiz.classList.contains("cargando245")) {
    new MutationObserver(function (cambios, vigia) {
      if (raiz.classList.contains("cargando245")) return;
      vigia.disconnect();
      vigila();
    }).observe(raiz, { attributes: true, attributeFilter: ["class"] });
  } else {
    vigila();
  }
  /* El sitio del aviso dentro de la página, para quien quiera poner algo junto a él. */
  function suLugar() {
    return aviso.closest(".ra-lista") ? lugar : aviso;
  }

  return ($avisoDeAccion.unico = { flota: flota, lugar: suLugar });
}

/* Tu Mitpet te acompaña si tienes uno y no lo apagaste en Ajustes. */
function $teAcompana() {
  return !!(x && c && c.pets && c.pets.length) && ae().comp !== false;
}

/* De noche, o si está muy cansado, tu Mitpet duerme. */
function $duerme(mitpet) {
  var hora = new Date().getHours();
  return hora >= 22 || hora < 6 || (mitpet.needs || {}).e < 25;
}

function $caraDe(mitpet, lado, atributos) {
  return ne("activa", lado, "", ' data-expr="' + ($duerme(mitpet) ? "sleep" : Ge(mitpet)) + '"' + (atributos || ""));
}

/* En la barra de abajo del celular, la pestaña «Criatura» lleva la cara de tu Mitpet. Mientras llega su retrato, o si
   no te acompaña, se ve el icono de siempre. */
function $caraEnLaBarra(icono) {
  if (!$teAcompana()) return icono;
  return '<span class="ab-cara">' + icono + $caraDe(Y(), 30, ' aria-hidden="true"') + "</span>";
}

/* La conexión con el mundo en línea, como primer renglón del menú del celular: quiénes están y si te espera un regalo. */
function $conexionEnElMenu() {
  var nube = window.MitopiaNube, ahora = nube ? nube.estado().estado : "apagado";
  if (ahora === "apagado" || ahora === "sin-cuenta") return "";
  var conectado = ahora === "conectado", cuantos = Object.keys(nube.gente()).length, regalos = nube.pendientes();
  var dice = conectado ? cuantos + " en línea" : ahora === "conectando" ? "Conectando…" : "Sin conectar";
  return '<a class="menu-conexion" href="jugadores.html' + (regalos ? "#buzon" : "") + '"><i class="nube-punto ' +
    (conectado ? "si" : ahora === "conectando" ? "medio" : "no") + '" aria-hidden="true"></i><b>' + dice + "</b><span>" +
    (regalos ? "🎁 " + regalos + (regalos === 1 ? " regalo te espera" : " regalos te esperan") : "Mundo en línea") + "</span></a>";
}

/* Tu Mitpet en el rincón y lo que dice al llegar. No sale en una página de juego ni al entrar. */
function $companera() {
  var TARDA_EN_HABLAR = 900, GANAS_DE_HABLAR = .75;
  if (!$teAcompana() || _ === "juego" || _ === "entrar" || p("#comp")) return;
  var mitpet = Y(), duerme = $duerme(mitpet), necesita = mitpet.needs || {};
  var enlace = z.createElement("a");
  enlace.id = "comp";
  enlace.href = "criatura.html";
  enlace.className = duerme ? "duerme" : "";
  enlace.setAttribute("aria-label", "Tu criatura " + mitpet.name + " te acompaña. Ir a su página.");
  enlace.innerHTML = $caraDe(mitpet, 64) + "<i></i>";
  $rincon().base().appendChild(enlace);
  if (R.get("dlg") === "ok") enlace.classList.add("brinca");
  setTimeout(function () {
    $rincon().cuandoSeDesocupe(function () {
      if (duerme && !(necesita.h < 30)) $rincon().dice("z z z", true);
      else if (Math.random() < GANAS_DE_HABLAR || Ge(mitpet) !== "happy") $rincon().dice(jr(mitpet));
    });
  }, TARDA_EN_HABLAR);
}

/* Hay una versión nueva: se queda en el rincón hasta que la actualices o la cierres. */
function $versionNueva() {
  if (p("#nueva-version")) return;
  var tarjeta = z.createElement("div");
  tarjeta.id = "nueva-version";
  tarjeta.className = "ra-tarjeta ra-nota";
  tarjeta.setAttribute("role", "status");
  tarjeta.innerHTML = '<p>Hay una versión nueva de Mitopía.</p><button type="button" class="chico verde-b">Actualizar</button><button type="button" class="ra-cierra" aria-label="Ahora no">×</button>';
  p(".verde-b", tarjeta).addEventListener("click", function () { location.reload(); });
  p(".ra-cierra", tarjeta).addEventListener("click", function () { $rincon().quita(tarjeta); });
  $rincon().mensaje(tarjeta);
}

/* Lo que usan los demás archivos (en-linea.js, tesoros/) para poner algo en el rincón. */
window.MITOPIA_AVISOS = {
  mensaje: function (elemento, opciones) { $rincon().mensaje(elemento, opciones); },
  quita: function (elemento) { $rincon().quita(elemento); },
  base: function () { return $rincon().base(); },
  cuandoSeDesocupe: function (accion) { $rincon().cuandoSeDesocupe(accion); },
  lugarDelAviso: function () { return $avisoDeAccion().lugar(); }
};
/* fin avisos */
/* errores */
/* Fallas con salida, la parte del portal. Las tarjetas (espera, falla, sin señal, falta tu cuenta) son de
   window.MITOPIA_ESTADO, que está en pref.js. Aquí va lo que solo sabe el portal: que una página no terminó de
   dibujarse, el marco donde se abre un juego y el aviso de que se fue la señal mientras jugabas.
   Del portal usa: p (busca un elemento), z (el documento), x (hay cuenta) y $rincon (los avisos que flotan).
   Fuente: herramientas/avisos-y-errores/recursos/errores.portal.js */

/* La página no terminó de dibujarse: se dice arriba, junto a lo que sí alcanzó a salir. */
function $laPaginaFallo(error) {
  console.error(error);
  if (window.MITOPIA_AL_ABRIR) window.MITOPIA_AL_ABRIR.fallas.push({ error: error });
  var hueco = MITOPIA_ESTADO.enLaPagina();
  if (hueco) MITOPIA_ESTADO.fallo(hueco, new Error("Esta página no terminó de dibujarse. Vuelve a intentarlo: lo que ya tenías guardado sigue en su lugar."));
}

/* El marco donde se abre un juego. Mientras carga hay una espera; si no carga o se atora, se explica y «Reintentar» lo
   abre de nuevo. Lo usan la página de cada juego, la visita y la Aventura. */
var $marcoDelJuego = (function () {
  /* El juego deja una nota en su ventana en cuanto arranca: si no está, lo que cargó no es el juego. */
  function arranco(ventana) {
    try { return !!ventana.contentWindow.__mj; } catch (error) { return false; }
  }

  function abre(lugar, direccion, titulo, otraVez) {
    var ventana = z.createElement("iframe");
    function falla(texto) {
      if (!ventana.isConnected) return;
      MITOPIA_ESTADO.fallo(lugar, new Error(texto), { titulo: "El juego se atoró", alReintentar: otraVez });
    }

    lugar.classList.add("marco-del-juego");
    MITOPIA_ESTADO.pon(lugar, "espera", { texto: "Preparando el juego.", alReintentar: otraVez });
    ventana.src = direccion;
    ventana.title = titulo;
    ventana.setAttribute("allow", "autoplay; fullscreen");
    ventana.setAttribute("allowfullscreen", "");
    ventana.style.visibility = "hidden";
    ventana.addEventListener("load", function () {
      if (!arranco(ventana)) falla("El juego no terminó de cargar. Vuelve a intentarlo.");
    });
    addEventListener("message", function (evento) {
      var datos = evento.data || {};
      if (evento.source === ventana.contentWindow && ventana.contentWindow && datos.tipo === "falla") falla(String(datos.texto));
    });
    lugar.appendChild(ventana);
    return ventana;
  }

  /* El juego avisó que ya está listo: se quita la espera y se enseña. */
  function ensena(ventana) {
    var espera = p(".tarjeta-estado", ventana.parentNode);
    if (espera) espera.remove();
    ventana.style.visibility = "visible";
  }

  return { abre: abre, ensena: ensena };
})();

/* La señal se va o vuelve con Mitopía abierta: se dice una vez, en el rincón. */
(function () {
  var YA_SE_DIJO = "mitopia_sin_senal", UN_RATO = 5000, UN_RATO_LARGO = 12000;
  var tarjeta = null;

  function yaSeDijo(si) {
    try {
      if (si === undefined) return sessionStorage.getItem(YA_SE_DIJO) === "1";
      if (si) sessionStorage.setItem(YA_SE_DIJO, "1"); else sessionStorage.removeItem(YA_SE_DIJO);
    } catch (error) { /* sin memoria de la pestaña se repite en cada página */ }
    return false;
  }

  function di(texto, dura) {
    if (tarjeta) $rincon().quita(tarjeta);
    tarjeta = z.createElement("div");
    tarjeta.className = "ra-tarjeta ra-nota";
    tarjeta.setAttribute("role", "status");
    tarjeta.innerHTML = "<p></p>" + '<button type="button" class="ra-cierra" aria-label="Cerrar">×</button>';
    p("p", tarjeta).textContent = texto;
    var esta = tarjeta;
    p(".ra-cierra", tarjeta).addEventListener("click", function () { $rincon().quita(esta); });
    $rincon().mensaje(tarjeta, { dura: dura });
  }

  function seFue() {
    if (yaSeDijo()) return;
    yaSeDijo(true);
    di(x ? "Se fue la señal. Puedes seguir jugando: lo que hagas se guarda en este dispositivo."
      : "Se fue la señal. Lo que ya habías abierto sigue funcionando.", UN_RATO_LARGO);
  }

  function volvio() {
    if (!yaSeDijo()) return;
    yaSeDijo(false);
    di("¡Volvió la señal!", UN_RATO);
  }

  addEventListener("offline", seFue);
  addEventListener("online", volvio);
  if (navigator.onLine === false) seFue(); else volvio();
})();
/* fin errores */
window.MITOPIA_CLASICA={retrato:be,ico:K,existencias:Na,firma:Ma,lee:function(a){return _e(a)},escribe:function(a,e){return Ha(a,e)},admin:function(){try{return Gn()}catch(e){return!1}},llave:function(){try{return llave22()}catch(e){return!1}},alAbrir:function(){return Math.max(0,alAbrir256)},anota:$libro}})();

;(function(){var f=function(){try{window.__v208=1;var c=document.querySelector(".copy");if(c&&c.firstChild&&c.firstChild.nodeValue)c.firstChild.nodeValue=c.firstChild.nodeValue.replace("v20.7","v20.8")}catch(e){}};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",function(){setTimeout(f,0)}):setTimeout(f,0)})();

;(function(){var f=function(){try{var c=document.querySelector(".copy");if(c&&c.firstChild&&c.firstChild.nodeValue)c.firstChild.nodeValue=c.firstChild.nodeValue.replace(/v2(?:0\.[789]|1\.[01]|2\.[0-9]|3\.[0-9]|4\.[0-9]|5\.[0123456789]|6\.[0123456789]|7\.[01234])/,"v27.5");document.querySelectorAll('.tira a[href="vecinos.html"]').forEach(function(v){if(v.parentNode.querySelector('a[href="plaza.html"]'))return;[["jugadores.html","ic-mapa","Mundo en línea"],["plaza.html","ic-personas","Plaza en vivo"]].forEach(function(x){var a=document.createElement("a");a.href=x[0];a.innerHTML='<i class="ic '+x[1]+'" aria-hidden="true"></i>'+x[2]+'<span class=etiq>NUEVO</span>';v.parentNode.insertBefore(a,v)})})}catch(e){}};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",function(){setTimeout(f,0)}):setTimeout(f,0)})();

;(function(){if(window.MitopiaNube||document.querySelector('script[src="en-linea.js"]'))return;var c=document.createElement("script");c.src="social-config.js";c.onload=function(){if(!window.MITOPIA_SOCIAL||!window.MITOPIA_SOCIAL.url)return;var e=document.createElement("script");e.src="en-linea.js";document.head.appendChild(e)};document.head.appendChild(c)})();
