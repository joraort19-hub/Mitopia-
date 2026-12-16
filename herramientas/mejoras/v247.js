/* v24.7 · Gráficos de interfaz de JROV: escudos de antigüedad (sellos de visita), medallas de logros con su marco
   de bronce, plata y oro, insignias de rango (camino de niveles y pasaporte) y medallas del pasaporte.
   Los iconos a color y la moneda MP van solo con CSS (v247.css). Toda imagen tiene su caja reservada: no mueve la página. */
(function(){
var CJ=__CAJA247__,U="img/ui/",MAR=["bronce","plata","oro"];
var LGI=["comidas","sabores","partidas","carino","recetas","misiones","fiel","viajero","album","sorpresas","familia","moda","ahorro","suerte"];
var PAS=["primer-hogar","familia-grande","primeros-pasos","vuelta-al-mundo","buen-ojo","vitrina-completa","a-jugar","salon-de-la-fama"];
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

/* v24.7: los avisos que llegan con la página ya a la vista (comprar, alimentar, girar, guardar…) flotan abajo:
   no empujan el contenido hacia abajo (en iPhone eso era un brinco) ni quedan arriba fuera de la vista. Se van solos o al tocarlos.
   La regla vive en <html class="vivo247">: el portal reescribe la clase del aviso y así nunca llega a ocupar lugar en la página. */
(function(){var av=document.getElementById("aviso");if(!av)return;var tm=0,t2=0,D=document.documentElement;
  var abajo=function(){var b=0;[].forEach.call(document.querySelectorAll("body>div>nav,body>nav"),function(n){var r=n.getBoundingClientRect();getComputedStyle(n).position==="fixed"&&r.height<120&&r.bottom>=innerHeight-2&&(b=Math.max(b,r.height))});return b};
  var oculta=function(){if(av.hidden||av.hasAttribute("data-quieto247"))return;av.classList.add("sale247");clearTimeout(t2);t2=setTimeout(function(){av.hidden=!0;av.classList.remove("sale247")},300)};
  var flota=function(){if(av.hidden||av.hasAttribute("data-quieto247"))return;clearTimeout(t2);av.classList.contains("sale247")&&av.classList.remove("sale247");
    D.style.setProperty("--abajo247",abajo()+"px");av.setAttribute("role","status");clearTimeout(tm);tm=setTimeout(oculta,6500)};
  /* al mostrarse la página: un aviso que ya estaba arriba (llegaste con él) se queda en su lugar; los siguientes flotan */
  var vivo=function(){if(D.classList.contains("vivo247"))return;!av.hidden&&!av.classList.contains("flota247")&&av.setAttribute("data-quieto247","");D.classList.add("vivo247");av.classList.contains("flota247")&&flota()};
  D.classList.contains("cargando245")?new MutationObserver(function(r,o){D.classList.contains("cargando245")||(o.disconnect(),vivo())}).observe(D,{attributes:!0,attributeFilter:["class"]}):vivo();
  new MutationObserver(function(){D.classList.contains("vivo247")&&flota()}).observe(av,{attributes:!0,attributeFilter:["hidden"],childList:!0,characterData:!0,subtree:!0});
  av.addEventListener("click",oculta);
})();

/* v24.7: «Acercar» en el mapa de la Isla acerca dentro del mismo cuadro: el mapa ya no crece y no empuja hacia abajo los botones (en celular el botón se iba 270 px) */
document.addEventListener("click",function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest("#isla-zoom");if(!b)return;var m=document.querySelector(".mapa.isla-m");if(!m)return;
  if(m.classList.contains("zoom")){m.style.height="";m.style.maxHeight=""}else{m.style.height=m.offsetHeight+"px";m.style.maxHeight="none"}},!0);
