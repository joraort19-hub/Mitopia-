/* v22.9 · flecha «Volver»: regresa paso a paso por las páginas visitadas hasta la portada */
(function(){try{var S=sessionStorage,K="mitopia_ruta",W={i:1,r:1,p:1,u:1,ver:1,volver:1,q:1,en:1};
function clave(h){var u=new URL(h,location.href),f=u.pathname.split("/").pop()||"index.html",s=new URLSearchParams;new URLSearchParams(u.search).forEach(function(v,k){W[k]&&s.set(k,v)});var q=s.toString();return f+(q?"?"+q:"")}
function lee(){try{var r=JSON.parse(S.getItem(K)||"[]");return Array.isArray(r)?r.filter(function(x){return typeof x=="string"&&/^[\w.-]+\.html(\?|$)/.test(x)}):[]}catch(e){return[]}}
function guarda(r){try{S.setItem(K,JSON.stringify(r.slice(-60)))}catch(e){}}
function registra(){var r=lee(),c=clave(location.href),i;if(/^index\.html(\?|$)/.test(c))r=[c];else if(r[r.length-1]!==c){i=r.lastIndexOf(c);i>=0?r=r.slice(0,i+1):r.push(c)}guarda(r);return r}
function arma(){var r=registra();[].forEach.call(document.querySelectorAll("a.volver"),function(a){a.hasAttribute("data-padre")||a.setAttribute("data-padre",a.getAttribute("href")||"index.html");a.setAttribute("href",r.length>1?r[r.length-2]:a.getAttribute("data-padre"))})}
arma();addEventListener("pageshow",function(e){e.persisted&&arma()});
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a.volver");if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var r=lee();r.length>1?r.pop():r=[clave(a.getAttribute("href"))];guarda(r)},!0)}catch(e){}})();
