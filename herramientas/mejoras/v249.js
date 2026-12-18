/* v24.9 · Atuendos bien puestos. El motor de dibujo coloca cada pieza sobre la anatomía de cada especie (motor/arte.html, bloque N25).
   Aquí, el Vestidor explica cuándo una pieza no se dibuja: el pincel de disfraz ya trae la suya, el dibujo de la especie ya la trae
   o la especie no tiene patas. La pieza se queda guardada en su ranura; no se pierde. */
(function(){
var D=__NO249__,MAPA=__MAPA249__;
var lista=function(v){return v.length<2?v.join(""):v.slice(0,-1).join(", ")+" y "+v[v.length-1]};
/* ranuras que no se dibujan para esta criatura: {ranura: motivo} con motivo "p" (pincel), "e" (especie) o "s" (sin patas) */
var bloqueadas=function(t){var sp=MAPA[t.species]||t.species,o={},pin=t.paint||"",r="",m="e";
  if(pin&&(D.no[sp+"|"+pin]||(D.no["*|"+pin]&&(D.faltan[pin]||[]).indexOf(sp)<0))){r=D.no[sp+"|"+pin]||D.no["*|"+pin];m="p"}else r=D.no[sp]||"";
  r&&r.split(",").forEach(function(q){o[q]=m});
  D.sinpatas.indexOf(sp)>=0&&!o.pies&&(o.pies="s");
  return o};
window.MITOPIA_ATUENDOS249={bloqueadas:bloqueadas};
var v0=M.vestidor;
M.vestidor=function(){v0();try{
  var a=p("#vestidor-dyn"),tb=a&&a.querySelector("table.tabla");if(!tb||!c.pets.length)return;
  var t=c.pets[xe()],B=bloqueadas(t),es=t.acc.espalda&&(h.acc||{})[t.acc.espalda];
  B.bolsa&&!B.espalda&&es&&/^(Mochila|Caparazón|Concha|Peluche|Jetpack|Capa)(\s|$)/.test(es[0])&&(B.espalda=B.bolsa);
  var ks=h.ran.filter(function(i){return B[i[0]]});if(!ks.length)return;
  var filas=tb.querySelectorAll("tr");
  h.ran.forEach(function(i,n){var f=filas[n+1];if(!f||!B[i[0]]||!t.acc[i[0]])return;var td=f.lastElementChild;
    td.insertAdjacentHTML("beforeend",'<br><small class="nota" style="display:inline-block;margin-top:4px">🎭 Guardada: no se dibuja '+(B[i[0]]==="p"?"con este pincel":B[i[0]]==="s"?"en esta especie":"sobre su dibujo")+".</small>")});
  var por={p:[],e:[],s:[]};ks.forEach(function(i){por[B[i[0]]].push(i[1])});
  var nom=b(t.name),pn=((h.pin||{})[t.paint]||[])[0]||"Este pincel",tx=[];
  por.p.length&&tx.push("<b>"+b(pn)+"</b> ya viste a "+nom+" con su propio atuendo, así que las piezas de <b>"+b(lista(por.p))+"</b> se quedan guardadas y no se dibujan encima. Con otro pincel vuelven a verse.");
  por.e.length&&tx.push("El dibujo de "+nom+" ya trae su gorro y su bufanda, así que las piezas de <b>"+b(lista(por.e))+"</b> se quedan guardadas y no se dibujan encima.");
  por.s.length&&tx.push(nom+" no tiene patas, así que las piezas de <b>"+b(lista(por.s))+"</b> se quedan guardadas y no se dibujan.");
  var d=a.querySelector(".perchero")||a.querySelector(".dos");
  d&&d.insertAdjacentHTML("afterend",'<p class="nota aviso249" role="note" style="margin:10px auto;max-width:640px;padding:10px 14px;border-radius:14px;background:rgba(155,123,234,.12);text-align:left">🎭 '+tx.join(" ")+"</p>")
}catch(x){console.error(x)}};
})();
