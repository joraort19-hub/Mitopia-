/* Supabase de mentira para pruebas: reenvía todo a Python (Postgres real con las mismas reglas) */
(function(){
var call=function(op,a){return window.__sb(op,a)};
var canales={};
window.__sbev=function(cid,tipo,x){var c=canales[cid];if(!c)return;if(tipo==='pg'){(c.h.pg||[]).forEach(function(h){if(h.t===x.table)h.f({new:x.row})});return}if(tipo==='broadcast')(c.h.broadcast||[]).forEach(function(f){f({payload:x})});else if(tipo==='sync'){c.estado=x;(c.h.sync||[]).forEach(function(f){f()})}};
function Q(cl,t){this.cl=cl;this.a={t:t,op:'select',cols:'*',f:[],order:null,limit:null,single:false,head:false,count:null,body:null,onConflict:null}}
Q.prototype.select=function(c,o){if(this.a.op==='select'){this.a.cols=c||'*';if(o){this.a.head=!!o.head;this.a.count=o.count||null}}return this};
['eq','neq','is','ilike','in'].forEach(function(k){Q.prototype[k]=function(c,v){this.a.f.push([k,c,v]);return this}});
Q.prototype.order=function(c,o){this.a.order=[c,!(o&&o.ascending===false)];return this};
Q.prototype.limit=function(n){this.a.limit=n;return this};
Q.prototype.maybeSingle=function(){this.a.single=true;return this};
Q.prototype.insert=function(b){this.a.op='insert';this.a.body=Array.isArray(b)?b:[b];return this};
Q.prototype.upsert=function(b,o){this.a.op='upsert';this.a.body=Array.isArray(b)?b:[b];this.a.onConflict=o&&o.onConflict;return this};
Q.prototype.update=function(b){this.a.op='update';this.a.body=b;return this};
Q.prototype.delete=function(){this.a.op='delete';return this};
Q.prototype.then=function(r,j){this.a.uid=this.cl.uid();return call('q',this.a).then(r,j)};
window.supabase={createClient:function(url,key,opts){
  var sk=(opts&&opts.auth&&opts.auth.storageKey)||'sb',st=(opts&&opts.auth&&opts.auth.storage)||localStorage,ses=null;try{ses=JSON.parse(st.getItem(sk))}catch(e){}
  var cl={uid:function(){return ses&&ses.user.id}};
  function guarda(r){if(r.error)return{data:{session:null,user:null},error:r.error};ses=r.session;st.setItem(sk,JSON.stringify(ses));return{data:{session:ses,user:ses.user},error:null}}
  cl.auth={getSession:function(){return Promise.resolve({data:{session:ses},error:null})},
    signInWithPassword:function(c){return call('signin',c).then(guarda)},
    signUp:function(c){return call('signup',{email:c.email,password:c.password,data:(c.options||{}).data}).then(guarda)},
    signOut:function(){ses=null;st.removeItem(sk);return Promise.resolve({error:null})}};
  cl.from=function(t){return new Q(cl,t)};
  cl.rpc=function(n,a){return call('rpc',{name:n,args:a||{},uid:cl.uid()})};
  cl.channel=function(name,cfg){var cid=Math.random().toString(36).slice(2);var key=cfg&&cfg.config&&cfg.config.presence&&cfg.config.presence.key;
    var ch={cid:cid,h:{},estado:{},on:function(tipo,filtro,f){if(tipo==='postgres_changes'){(this.h.pg=this.h.pg||[]).push({t:filtro.table,filter:filtro.filter,f:f});return this}var k=tipo==='broadcast'?'broadcast':filtro.event;(this.h[k]=this.h[k]||[]).push(f);return this},
      subscribe:function(cb){canales[cid]=ch;call('sub',{chan:name,cid:cid,pg:(ch.h.pg||[]).map(function(h){return{table:h.t,filter:h.filter}})}).then(function(){cb&&cb('SUBSCRIBED')});return ch},
      send:function(m){return call('send',{chan:name,cid:cid,payload:m.payload})},
      track:function(meta){return call('track',{chan:name,cid:cid,key:key,meta:meta})},
      untrack:function(){return call('unsub',{chan:name,cid:cid})},
      presenceState:function(){return ch.estado}};return ch};
  cl.removeChannel=function(ch){delete canales[ch.cid];return call('unsub',{chan:'',cid:ch.cid})};
  return cl}};
})();
