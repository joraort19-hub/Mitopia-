/* La copia que deja abrir Mitopía sin red: lo esencial se guarda al instalarse y lo demás conforme se usa. Nadie baja lo que no
   ha pedido. Al salir una versión, lo que este dispositivo ya tenía pasa a la copia nueva: lo que no cambió, tal cual; lo que
   cambió se vuelve a bajar. */
const laRuta=url=>decodeURIComponent(url.split('?')[0].slice(self.registration.scope.length));
async function copiasAnteriores(){
 const nombres=(await caches.keys()).filter(nombre=>nombre.startsWith(PRE)&&nombre!==CACHE).reverse();
 return Promise.all(nombres.map(async nombre=>{
  const copia=await caches.open(nombre),manifiesto=await copia.match('__manifiesto');
  return{nombre,copia,man:manifiesto?await manifiesto.json().catch(()=>({})):{},tiene:new Set((await copia.keys()).map(uno=>laRuta(uno.url)))}}))}
async function ponAlDia(){
 const anteriores=await copiasAnteriores(),copia=await caches.open(CACHE),ya=new Set((await copia.keys()).map(uno=>laRuta(uno.url)));
 let faltan=0;
 for(const archivo of Object.keys(MAN)){
  if(ya.has(archivo))continue;
  const antes=anteriores.find(una=>una.tiene.has(archivo));
  if(!antes)continue;
  const respuesta=antes.man[archivo]===MAN[archivo]?await antes.copia.match(archivo):await fetch(archivo,{cache:'no-cache'}).catch(()=>null);
  if(respuesta&&respuesta.ok)await copia.put(archivo,respuesta);else faltan++}
 if(!faltan){await Promise.all(anteriores.map(una=>caches.delete(una.nombre)));lasDeAntes=Promise.resolve([])}}
/* Lo pide la página cuando ya se abrió. «llena» es el recado de las versiones de antes, que puede llegar de una pestaña vieja. */
let poniendoAlDia=null;
self.addEventListener('message',e=>{
 if(e.data!=='ponte-al-dia'&&e.data!=='llena')return;
 poniendoAlDia=poniendoAlDia||ponAlDia().catch(()=>1).then(()=>{poniendoAlDia=null});
 e.waitUntil(poniendoAlDia)});
/* Una página sale al instante de la copia de esta versión y se pone al día por detrás. Si ahí no está, viene de la red; sin red,
   la que haya de antes, y si no hay ninguna, la que explica qué pasó. */
async function unaPagina(e){
 const pagina=e.request.url.split(/[?#]/)[0],copia=await caches.open(CACHE),guardada=await copia.match(pagina);
 const red=fetch(pagina,{cache:'no-cache'}).then(async respuesta=>{
  if(respuesta.status===200&&respuesta.type==='basic')await copia.put(pagina,respuesta.clone());
  return respuesta}).catch(()=>null);
 if(guardada){e.waitUntil(red);return guardada}
 return await red||await caches.match(pagina)||await caches.match('sin-conexion.html')||await caches.match('404.html')||caches.match('index.html')}
/* Un archivo del sitio: de la copia de esta versión; si ahí no está, de una anterior cuando no ha cambiado; si no, de la red,
   y sin red, el que haya. */
async function unArchivo(pedido){
 const copia=await caches.open(CACHE),guardado=await copia.match(pedido,{ignoreSearch:true});
 if(guardado)return guardado;
 const archivo=laRuta(pedido.url),igual=MAN[archivo]&&(await copiasDeAntes()).find(una=>una.tiene.has(archivo)&&una.man[archivo]===MAN[archivo]);
 if(igual)return igual.copia.match(pedido,{ignoreSearch:true});
 try{
  const respuesta=await fetch(pedido);
  if(respuesta.status===200)await copia.put(pedido,respuesta.clone());
  return respuesta}
 catch(sinRed){return await caches.match(pedido,{ignoreSearch:true})||Promise.reject(sinRed)}}
let lasDeAntes=null;
const copiasDeAntes=()=>lasDeAntes=lasDeAntes||copiasAnteriores().catch(()=>[]);
