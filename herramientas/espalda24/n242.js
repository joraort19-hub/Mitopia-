/* Mitopía v24.2 · criaturas pintadas por JROV: si la especie tiene ilustración propia con ese pincel, se dibuja esa en vez del recoloreo */
/* v24.3 · Gordis, especie nueva de JROV */
N22.gordis={i:[-14.3,-28.0,228.6,224.0],h:[75,25,82],n:[76,62,62],b:[80,122,90],m:[100,118],p:[78,182,120]};
var N24P=__N24P__,N24IMG={},N24PR={};
function N24k(e){var sp=e&&e.species;if(sp&&N22MAP[sp])sp=N22MAP[sp];return sp&&e.paint&&N24P[sp+"|"+e.paint]?sp+"|"+e.paint:""}
function N24carga(k){if(!k||N24IMG[k])return Promise.resolve();return N24PR[k]||(N24PR[k]=fetch("../img/especies/pintados/"+k.replace("|","-")+".webp").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){N24IMG[k]="data:image/webp;base64,"+N22b64(b)}).catch(function(){delete N24PR[k]}))}
(function(){var t0=N22todo;N22todo=function(p){var a=t0(p);try{var k=N24k(p);if(k)return Promise.all([a,N24carga(k)])}catch(x){}return a};
var s0=N22svg;N22svg=function(e,a){var k=N24k(e);if(!k)return s0(e,a);if(!N24IMG[k]){N24carga(k);return s0(e,a)}var sp=k.split("|")[0],r=N24P[k],d=N22[sp],I0=d.i,M0=N22IMG[sp];d.i=r.slice(0,4);N22IMG[sp]=N24IMG[k];try{var sv=s0(Object.assign({},e,{species:sp,paint:""}),a);if(r[4])sv=sv.replace('viewBox="-30 -40 260 250"','viewBox="'+r[4]+'"');return sv}finally{d.i=I0;N22IMG[sp]=M0}}})();
/* Mitopía v24.2 · objetos de espalda con arte de JROV: se dibuja su ilustración en la criatura */
var N24A=__N24A__,N24AN=__N24AN__,N24AIMG={},N24APR={};
function N24Acarga(id){if(!N24A[id]||N24AIMG[id])return Promise.resolve();return N24APR[id]||(N24APR[id]=fetch("../img/objetos/arte/"+id+".webp").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){N24AIMG[id]="data:image/webp;base64,"+N22b64(b)}).catch(function(){delete N24APR[id]}))}
(function(){Object.keys(N24A).forEach(function(id){var b=N24A[id],o=ACC_BY[id],d0=o&&o.d;var d=function(){if(N24AIMG[id])return'<image href="'+N24AIMG[id]+'" x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'" preserveAspectRatio="xMidYMid meet"/>';N24Acarga(id);try{return d0?d0.apply(this,arguments):""}catch(x){return""}};if(o)o.d=d;else{o={id:id,name:N24AN[id]||id,slot:b[4]||"espalda",price:0,d:d};ACC.push(o);ACC_BY[id]=o}});
var t0=N22todo;N22todo=function(p){var a=t0(p);try{var g=p&&p.acc||{},l=[a];for(var q in g)if(N24A[g[q]])l.push(N24Acarga(g[q]));return Promise.all(l)}catch(x){return a}}})();
