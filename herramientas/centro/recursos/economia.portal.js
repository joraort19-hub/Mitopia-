/* Las palancas que JROV mueve en el Centro de mando, el premio doble y el libro del día.
   Las palancas y el doble llegan en MITOPIA_MUNDO (pref.js), que no los cree para siempre: sin noticias del servidor, o si
   lo guardado no tiene la forma esperada, vale el número de fábrica que dé quien pregunta. */
var $DE_FABRICA=/*PALANCAS*/null;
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
function $origenDe(pagina){var de=/*ORIGENES*/null;return Object.keys(de).filter(function(o){return de[o].indexOf(pagina)>=0})[0]||"otros"}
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
