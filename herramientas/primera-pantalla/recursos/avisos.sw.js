/* Avisos de hoy (opcional; lo enciende cada quien en la portada o en Ajustes): cuando el sistema le da turno al
   trabajador, revisa lo que la página dejó pendiente (una expedición que vuelve, una planta que madura) y avisa
   de lo que ya está listo si Mitopía no está a la vista.
   Fuente: herramientas/primera-pantalla/recursos/avisos.sw.js */
const AVISOS_DE_HOY={NOMBRE:'avisos-de-hoy',GUARDADO:'__avisos-de-hoy',ETIQUETA:'hoy-listo',ICONO:'icon-192.png',PORTADA:'index.html'};
/* Qué decir de lo que ya está listo y no se ha avisado; null si no hay nada. Varias cosas se juntan en un solo aviso. */
function avisoDeLoListo(pendientes,ahora){
 const listos=pendientes.filter(uno=>uno.cuando<=ahora&&!uno.avisado);
 if(!listos.length)return null;
 if(listos.length===1)return{titulo:listos[0].titulo,texto:listos[0].texto,pagina:listos[0].pagina,cuantos:1};
 return{titulo:'Hay '+listos.length+' cosas listas en Mitopía',texto:listos.map(uno=>uno.titulo).join(' · '),pagina:AVISOS_DE_HOY.PORTADA,cuantos:listos.length}}
async function avisaLoListo(){
 const cache=await caches.open(AVISOS_DE_HOY.NOMBRE),guardado=await cache.match(AVISOS_DE_HOY.GUARDADO);
 if(!guardado)return;
 const datos=await guardado.json(),ahora=Date.now(),aviso=avisoDeLoListo(datos.pendientes||[],ahora);
 if(!aviso)return;
 const ventanas=await self.clients.matchAll({type:'window'});
 if(ventanas.some(ventana=>ventana.visibilityState==='visible'))return;      /* con Mitopía a la vista, la portada ya lo dice */
 datos.pendientes.forEach(uno=>{if(uno.cuando<=ahora)uno.avisado=true});
 await cache.put(AVISOS_DE_HOY.GUARDADO,new Response(JSON.stringify(datos)));
 await self.registration.showNotification(aviso.titulo,{body:aviso.texto,tag:AVISOS_DE_HOY.ETIQUETA,icon:AVISOS_DE_HOY.ICONO,data:{pagina:aviso.pagina}});
 if(self.navigator.setAppBadge)await self.navigator.setAppBadge(aviso.cuantos).catch(()=>{})}
self.addEventListener('periodicsync',e=>{if(e.tag===AVISOS_DE_HOY.NOMBRE)e.waitUntil(avisaLoListo())});
/* Al tocar el aviso se abre su página. Solo atiende los avisos de este bloque (etiqueta «hoy-…»): los de otros
   módulos tienen su propio manejador. */
self.addEventListener('notificationclick',e=>{
 if(!/^hoy-/.test(e.notification.tag||''))return;
 e.notification.close();
 const pagina=new URL(e.notification.data&&e.notification.data.pagina||AVISOS_DE_HOY.PORTADA,self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ventanas=>
  ventanas.length?ventanas[0].focus().then(ventana=>ventana.navigate(pagina)).catch(()=>self.clients.openWindow(pagina)):self.clients.openWindow(pagina)))});
