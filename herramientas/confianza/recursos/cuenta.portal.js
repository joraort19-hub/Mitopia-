/* La cuenta de quien juega: qué versión de los textos aceptó y lo que hace falta para borrarla de este dispositivo.
   Lo usan «Crear cuenta» (portal), la portada (abajo) y Ajustes (borrar-cuenta.js).
   Del portal: te y Qt (las cuentas del dispositivo), x (la abierta), Yt (la huella de una contraseña), T, z, p, b.
   Fuente: herramientas/confianza/recursos/cuenta.portal.js */
var $TEXTOS="{{vigentes_desde}}";             /* los Términos y el Aviso de privacidad vigentes */
var $CUENTA={
  FALLAS_SEGUIDAS:5,
  CASTIGO:3e5,
  /* lo que se guarda de quien tiene la sesión abierta sin llevar su clave en el nombre */
  DE_LA_SESION:["mitopia_sesion","mitopia_sesion_tmp","mitopia_marco","mitopia_lugar","mitopia_nube","mitopia_nube_perfil","mitopia_nube_pend","mitopia_heraldo","mitopia_pos246"],
  /* la cuenta abierta; JROV no tiene una en el dispositivo */
  abierta:function(){return x&&!He&&te()[x]||null},
  /* «si», «no» o «espera»: lleva la misma cuenta de fallas que «Entrar» */
  esSuClave:function(clave){
    var cuenta=this.abierta(),cerrojo="mitopia_lock:"+cuenta.nick.toLowerCase(),fallas=T.get(cerrojo,null)||{n:0,until:0};
    if(fallas.until>Date.now())return"espera";
    if(Yt(cuenta.uid,clave,cuenta.salt)===cuenta.hash){T.del(cerrojo);return"si"}
    fallas.n++;T.set(cerrojo,{n:fallas.n,until:fallas.n>=this.FALLAS_SEGUIDAS?Date.now()+this.CASTIGO:0});return"no"
  },
  /* Quita la cuenta y todo lo suyo de este dispositivo. `idDeLaNube` es el que tenía en el servidor, si tenía. */
  olvida:function(idDeLaNube){
    var cuenta=this.abierta();if(!cuenta)return;
    var suyas=[cuenta.uid].concat(idDeLaNube||[]),deLaSesion=this.DE_LA_SESION,cuentas=te();
    x=null;                                   /* desde aquí el portal ya no guarda nada */
    delete cuentas[cuenta.uid];T.set(Qt,cuentas);T.del("mitopia_lock:"+cuenta.nick.toLowerCase());
    [localStorage,sessionStorage].forEach(function(memoria){
      Object.keys(memoria).forEach(function(clave){
        if(deLaSesion.indexOf(clave)>=0||suyas.some(function(id){return clave.indexOf(id)>=0}))memoria.removeItem(clave)
      })
    });
    T.set("mitopia_visitas",(T.get("mitopia_visitas",[])||[]).filter(function(firma){return firma.u!==cuenta.uid}));
    T.set("mitopia_arbol",(T.get("mitopia_arbol",[])||[]).filter(function(regalo){return regalo.de!==cuenta.nick}))
  },
  despide:function(){avisa251();location.replace("index.html?aviso="+encodeURIComponent("Tu cuenta se borró. Gracias por haber cuidado de Mitopía."))},
  alDia:function(){var cuenta=this.abierta();return!cuenta||cuenta.terminos===$TEXTOS},
  acepta:function(){var cuentas=te();if(!cuentas[x])return;cuentas[x].terminos=$TEXTOS;T.set(Qt,cuentas)}
};
window.MITOPIA_CUENTA=$CUENTA;
/* si la cuenta se borró en otra pestaña, ésta deja de guardar y regresa a la portada */
addEventListener("storage",function(e){if(e.key===Qt&&x&&!He&&!te()[x]){x=null;location.replace("index.html")}});
/* quien ya tenía cuenta se entera en la portada, debajo de «Hoy en Mitopía», de que los textos son nuevos; se dice una vez por versión */
(function(cuando){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",cuando):cuando()})(function(){
  var hoy=_==="portada"&&p("#hoy");if(!hoy||$CUENTA.alDia())return;
  (p("#destacados-hoy")||hoy).insertAdjacentHTML("afterend",'<aside class="textos-nuevos" aria-label="Términos y privacidad"><img src="img/tenderos22/centro-retrato.webp" width="56" height="56" alt="Don Sabio"><div><p><b>Mitopía estrena sus Términos y su Aviso de privacidad.</b> Dicen qué guardamos, quién lo ve y cómo cuidamos a quien juega. Si tienes menos de 18 años, léelos con tu mamá, tu papá o quien te cuida.</p><p class="fila"><a class="btn chico azul" href="terminos.html">Leer los Términos</a><a class="btn chico azul" href="privacidad.html">Leer el Aviso</a><button type="button" class="btn chico verde-b">Entendido</button></p></div></aside>');
  p(".textos-nuevos button").addEventListener("click",function(){$CUENTA.acepta();this.closest(".textos-nuevos").remove()})
});
