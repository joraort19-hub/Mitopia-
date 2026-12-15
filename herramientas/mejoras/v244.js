/* Mitopía v24.4 · fuera los diseños viejos (tierras.py, paso 20).
   - 1,851 accesorios sin dibujo de JROV y los 55 objetos de dibujo simple del Baúl de las Curiosidades salen del juego:
     a quien los tenía se le devuelve lo que costaron (una sola vez, con aviso).
   - Aria, Lanitas y Tilo dejan de existir: sus criaturas pasan a Nébulo, Pompón y Boti (MDAT.n22m) y se avisa.
   - Las herramientas ya no hacen falta: pescar, excavar, la playa y la cosecha dan su premio a todos. */
var FX244=__FX244__,RZ244=__RZ244__;
(function(){
var QUITA244=__QUITA244__,ESP244={aria:"nebulo",lanitas:"pompon",tilo:"boti"};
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
  (c.pets||[]).forEach(function(p){for(var s in p.acc||{})QUITA244[p.acc[s]]!==void 0&&delete p.acc[s]});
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
var TN=function(t){var v=$tt[t];return t==="isla"?"Isla del Gran Árbol":typeof v=="string"?v:v&&v[0]||t};
var RZC={"Súper raro":"sr","Mega raro":"mr","Mágico":"mg","Legendario":"lg","Ultra raro":"ur","Ultra legendario":"ul"};
var cu=function(){var k=c.clasico;return k.cuarto=k.cuarto||{}};
var fxi=function(id){var f=FX244[id];return f?'<img class="fx244" src="img/objetos/fx/'+id+'.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" style="left:'+f[0]+"%;top:"+f[1]+"%;width:"+f[2]+"%;height:"+f[3]+'%">':""};
var carta=function(m){var cq=x&&c&&c.clasico?cu():{},v=cq[m[0]],tiene=v!==void 0,r=RZ244[m[0]]||"";
  return'<div class="tarjeta pz244 rz244-'+(RZC[r]||"x")+'"><div class="marco-obj"><span class="fxw244">'+fxi(m[0])+'<img src="img/objetos/arte/'+m[0]+'.webp" alt="" loading="lazy" decoding="async"></span></div><b>'+b(m[1])+'</b><small class="rz244">'+r+"</small>"+
  (tiene?"<small>"+(v?"En el cuarto":"Guardado")+'</small><a class="btn chico" href="cuarto.html?accion=mover&id='+m[0]+'">'+(v?"Mover":"Sacar")+"</a>"+(v?'<a class="btn chico" href="cuarto.html?accion=guardar243&id='+m[0]+'">Guardar</a>':""):
  '<span class="precio">'+q(m[2])+" MP</span>"+(x?'<a class="btn chico verde-b" href="cuarto.html?accion=mueble&id='+m[0]+'">Comprar</a>':'<a class="btn chico" href="entrar.html">Entra para comprar</a>'))+"</div>"};
var tierras=function(){var o=[];MBT.forEach(function(m){var t=m[5].slice(2);o.indexOf(t)<0&&o.push(t)});return o};
var p0=M.puesto;p0&&(M.puesto=function(){p0.apply(this,arguments);var a=p("#puesto-dyn");if(!a||!p(".resumen",a)||p(".pz244caja",a))return;
  var t=R.get("t")||"isla";$tt[t]||t==="isla"||(t="isla");var L=MBT.filter(function(m){return m[5]==="t:"+t}).sort(function(u,v){return u[2]-v[2]});
  var otras=tierras().filter(function(z){return z!==t}).map(function(z){return'<a class="btn chico" href="puesto.html?t='+z+'">'+b(TN(z))+"</a>"}).join(" ");
  var html=L.length?'<div class="caja pz244caja"><h2>'+ico("estrella")+" Piezas de autor de "+b(TN(t))+'</h2><div class="in"><p>'+b(L[0][6])+": diez piezas dibujadas por JROV para decorar el cuarto de tu criatura. Siempre están a la venta y su brillo se mueve.</p>"+
    '<div class="tarjetas">'+L.map(carta).join("")+"</div></div></div>":'<p class="nota centro pz244caja">Las piezas de autor por ahora están en: '+otras+"</p>";
  var r=p(".resumen",a);r.insertAdjacentHTML("afterend",html)});
var c0=M.cuarto;c0&&(M.cuarto=function(){c0.apply(this,arguments);var a=p("#cuarto-dyn");if(!a||!x||!c.pets||!c.pets.length||p(".pz244caja",a))return;
  var cq=cu(),tuyas=MBT.filter(function(m){return cq[m[0]]!==void 0});
  a.insertAdjacentHTML("beforeend",'<div class="caja pz244caja"><h2>'+ico("estrella")+' Piezas de autor de las tierras</h2><div class="in"><p>Cada tierra vende sus piezas en su puesto: '+tierras().map(function(z){return'<a href="puesto.html?t='+z+'">'+b(TN(z))+"</a>"}).join(" · ")+".</p>"+
    (tuyas.length?'<div class="tarjetas">'+tuyas.map(carta).join("")+"</div>":'<p class="nota">Todavía no tienes ninguna.</p>')+"</div></div>")});
window.MITOPIA_V244.piezas=MBT;
})();
