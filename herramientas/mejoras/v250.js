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
