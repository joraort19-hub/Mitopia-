const fs=require('fs'),z=require('zlib'),path=require('path');
const W='/root/w/web/mitopia-web';
global.window=global;require(W+'/datos.089e5746.js');
for(const f of fs.readdirSync(W).filter(f=>/^obj-.*\.js$|^datos-obj.*\.js$/.test(f)))require(W+'/'+f);
global.MDAT=window.MDAT; require(W+'/catalogo.297ba10e.js');
const cat=JSON.parse(z.gunzipSync(Buffer.from(MDAT.cat,'base64')).toString());
for(const t in cat.acc)MDAT.mete(t,cat.acc[t]);
let ok=0,bad=[];
for(const f of fs.readdirSync(W).filter(f=>f.endsWith('.html'))){
  const s=fs.readFileSync(W+'/'+f,'utf8');
  const re=/data-t="(\w+)"[^>]*?data-id="([^"]+)" data-p="(\d+)"/g;let m;
  while((m=re.exec(s))){const [_,t,id,p]=m;const r=t==='acc'?MDAT.acc[id]:t==='com'?MDAT.com[id]:MDAT.pin[id];
    if(!r){bad.push([f,t,id,'sin dato']);continue}
    const pr=t==='acc'?r[2]:t==='com'?r[5]:r[1];
    if(+p!==pr)bad.push([f,t,id,p,pr]);else ok++;}
}
console.log('ok',ok,'mal',bad.length);console.log(bad.slice(0,20));
const vals=[...Object.values(MDAT.acc).map(r=>r[2]),...Object.values(MDAT.com).map(r=>r[5]),...Object.values(MDAT.pin).map(r=>r[1])].filter(x=>x>0);
console.log('acc',Object.keys(MDAT.acc).length,'min',Math.min(...vals),'max',Math.max(...vals),'no múltiplos de 100',vals.filter(v=>v%100).length);
