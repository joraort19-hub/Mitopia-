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
