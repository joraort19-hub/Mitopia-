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

