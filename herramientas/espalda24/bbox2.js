const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.route('https://mitopia.test/**',async r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname.replace(/^\//,''))||'index.html';const path='/root/w/web/mitopia-web/'+f;if(fs.existsSync(path)){const ct=f.endsWith('.js')?'application/javascript':f.endsWith('.html')?'text/html':f.endsWith('.webp')?'image/webp':'application/octet-stream';r.fulfill({body:fs.readFileSync(path),contentType:ct})}else r.fulfill({status:404,body:''})});
await p.goto('https://mitopia.test/motor/arte.html');await p.waitForTimeout(2500);
const ids=JSON.parse(fs.readFileSync('/root/w/esp/esp_ids.json'));
const r=await p.evaluate(async(ids)=>{const o={};const pet=newPet('gato');SIN_DET20=!0;const S=2,cv=document.createElement('canvas');cv.width=cv.height=320*S;const cx=cv.getContext('2d');
for(const id of ids){const t=ACC_BY[id];if(!t){o[id]=null;continue}
 const svg=svgTexto18(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -50 320 320" width="${320*S}" height="${320*S}"><g>${t.d(pet,'b'+id.replace(/[^a-z0-9]/gi,''))}</g></svg>`);
 const im=new Image();await new Promise(res=>{im.onload=res;im.onerror=res;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
 cx.clearRect(0,0,cv.width,cv.height);try{cx.drawImage(im,0,0)}catch(e){o[id]=null;continue}
 const d=cx.getImageData(0,0,cv.width,cv.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){if(d[(y*cv.width+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 o[id]=x1<0?null:[x0/S-60,y0/S-50,(x1-x0)/S,(y1-y0)/S]}
return o},ids);
fs.writeFileSync('/root/w/esp/bbox.json',JSON.stringify(r));console.log(Object.keys(r).length,Object.values(r).filter(x=>!x).length);await b.close()})();
