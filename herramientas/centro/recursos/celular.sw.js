/* Los avisos del Centro de mando que JROV recibe en su celular (opción 29). Llegan cifrados desde la función «avisa-celular» y solo a los
   dispositivos que él activó. Todos llevan una etiqueta «mando-…»: así conviven con los avisos de otras partes de Mitopía. */
const DEL_MANDO=/^mando-/;
self.addEventListener('push',e=>{let a=null;try{a=e.data.json().notification}catch(x){return}
 if(a&&DEL_MANDO.test(a.tag))e.waitUntil(self.registration.showNotification(a.title,{body:a.body,lang:a.lang,tag:a.tag,renotify:true,icon:'icon-192.png',data:{abre:a.navigate}}))});
self.addEventListener('notificationclick',e=>{const n=e.notification;if(!DEL_MANDO.test(n.tag))return;n.close();
 const abre=new URL(n.data.abre);if(abre.origin!==location.origin)return;
 e.waitUntil(self.clients.matchAll({type:'window'}).then(ventanas=>{const centro=ventanas.find(v=>new URL(v.url).pathname===abre.pathname);
  return centro?centro.navigate(abre.href).then(v=>(v||centro).focus()):self.clients.openWindow(abre.href)}))});
