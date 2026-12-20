/*N26<*/
/* Mitopía v25.2 · atuendos «ya puestos» (fase 2): piezas que JROV dibujó sobre el maniquí común, en dos capas.
   «Delante» va encima de la criatura y «detrás» detrás de ella, para que la cabeza quede metida en el sombrero o la corona.
   Cajas en unidades del maniquí de 1024: cabeza de 480 de ancho centrada en x=512, coronilla y=185, ojos (372,420) y (552,420).
   Datos y herramientas: herramientas/atuendos2. */
var N26=__N26__,N26IMG={},N26PR={};
/* ajuste por especie solo para sombreros y coronas nuevas: Ruge tiene la cabeza más grande que su ancla de cabeza */
var N26S={ruge:1.35};
function N26carga1(n){if(N26IMG[n]!==undefined)return Promise.resolve();return N26PR[n]||(N26PR[n]=fetch("../img/objetos/puestos/"+n+".webp").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){N26IMG[n]="data:image/webp;base64,"+N22b64(b)}).catch(function(){N26IMG[n]=""}))}
function N26carga(id){var F=N26[id];if(!F)return Promise.resolve();var l=[N26carga1(id+"-d")];if(F.t)l.push(N26carga1(id+"-t"));return Promise.all(l)}
(function(){var t0=N22todo;N22todo=function(p){var a=t0(p);try{var g=p&&p.acc||{},l=[a];["cabeza","cara"].forEach(function(q){if(g[q]&&N26[g[q]])l.push(N26carga(g[q]))});return Promise.all(l)}catch(x){return a}}})();
/* coloca una caja del maniquí sobre la criatura: A = punto de la criatura, M = punto del maniquí, s = escala, fl = espejo */
function N26caja(b,A,M,s,fl,sy){sy=sy||s;var w=b[2]*s,h=b[3]*sy,x=fl?A[0]-(b[0]+b[2]-M[0])*s:A[0]+(b[0]-M[0])*s;return[x,A[1]+(b[1]-M[1])*sy,w,h]}
var N26pon0=N25pon;
N25pon=function(e,d,q,id,o,c,kh,kb){
 var F=N26[id];if(!F||(q!=="cabeza"&&q!=="cara"))return N26pon0.apply(this,arguments);
 if(N25no(e,q))return"";
 var D=N25[e.species];if(!D)return N26pon0.apply(this,arguments);
 if(N25K&&N25P[N25K])D=Object.assign({},D,N25P[N25K]);
 var im=N26IMG[id+"-d"],it=F.t?N26IMG[id+"-t"]:"";
 if(im===undefined||(F.t&&it===undefined)){N26carga(id);return null}
 if(!im)return N26pon0.apply(this,arguments);
 var fl=D.f>0,sh=D.c[2]/480,A,M,s,sy,r=0,P;
 if(F.k==="c"){A=[D.c[0],D.c[1]];M=[512,185];r=D.c[3]||0;
  /* la línea de los ojos del maniquí cae sobre la de la criatura (sin deformar más de la cuenta); si los ojos van arriba de la cabeza (Croac, Zen), escala pareja */
  var Oc=D.o||[],ey=Oc.length?Oc.reduce(function(t,z){return t+z[1]},0)/Oc.length:0,r0=Oc.length?(ey-D.c[1])/(235*sh):1,rc=r0<.5?1:Math.max(.72,Math.min(1.25,r0));
  var ks=(F.e||1)*(N26S[e.species]||1);s=sh*(.6+.4*rc)*ks;sy=sh*rc*ks;
  /* con el perfil de abajo de la pieza, se sube lo justo para que no tape más de una décima parte de cada ojo */
  if(F.p){var L=0,n=F.p.length;Oc.forEach(function(z){var li=z[1]-z[3]*.8;for(var i=0;i<n;i++){if(F.p[i]<0)continue;var px=F.d[0]+(i+.5)*F.d[2]/n,X=fl?A[0]-(px-512)*s:A[0]+(px-512)*s;if(Math.abs(X-z[0])>z[2]*.9)continue;L=Math.max(L,A[1]+(F.p[i]-185)*sy-li)}});A=[A[0],A[1]-L]}}
 else{var O=(D.o||[]).slice().sort(function(a,b){return a[0]-b[0]});if(!O.length)return N26pon0.apply(this,arguments);
  if(O.length>1&&F.k!=="m"){var E1=O[0],E2=O[O.length-1],dx=E2[0]-E1[0],dy=E2[1]-E1[1];A=[(E1[0]+E2[0])/2,(E1[1]+E2[1])/2];M=[462,420];
   s=Math.max(sh*.78,Math.min(sh*1.12,Math.hypot(dx,dy)/180));r=+(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)}
  else{var En=O.length>1?(fl?O[0]:O[O.length-1]):O[0];A=[En[0],En[1]];M=[552,420];s=sh}
  s*=F.e||1}
 var ti=e.tinte&&e.tinte[q]?' style="filter:hue-rotate('+((+e.tinte[q]|0)%360)+'deg)"':"";
 var G=function(z){return'<g class="acc-'+q+'"'+ti+">"+z+"</g>"};
 var B=N26caja(F.d,A,M,s,fl,sy);N25bb(c,B[0],B[1],B[2],B[3],r,A[0],A[1]);
 if(F.t&&it){var T=N26caja(F.t,A,M,s,fl,sy);N25bb(c,T[0],T[1],T[2],T[3],r,A[0],A[1]);c.bk=(c.bk||"")+G(N25im(it,T[0],T[1],T[2],T[3],r,A[0],A[1],fl))}
 return G(N25im(im,B[0],B[1],B[2],B[3],r,A[0],A[1],fl))};
/* la capa «detrás» se mete justo antes del cuerpo de la criatura */
var N26fin0=N25fin;N25fin=function(s,c){if(c&&c.bk&&c.cu){var i=s.indexOf(c.cu);if(i>=0)s=s.slice(0,i)+c.bk+s.slice(i)}return N26fin0(s,c)};
/*N26>*/
