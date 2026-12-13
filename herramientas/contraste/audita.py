"""Contraste real de cada texto: color del texto contra el fondo pintado detrás (captura sin texto)."""
import asyncio,sys,json,io,importlib.util
import numpy as np
from PIL import Image
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
JS_TEXTOS=r"""()=>{
 const out=[];const W=document.documentElement.scrollWidth;
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 const par=c=>{const m=(c.match(/[\d.]+/g)||[0,0,0,1]).map(Number);if(/^color\(srgb/.test(c)){return [m[0]*255,m[1]*255,m[2]*255,m.length>3?m[3]:1]}return m};
 while(n=tw.nextNode()){
  const t=n.nodeValue.replace(/\s+/g,' ').trim(); if(t.length<2) continue;
  const el=n.parentElement; if(!el) continue;
  if(el.closest('details:not([open])')&&!el.closest('summary')) continue;
  if(el.closest('script,style,noscript,svg,option,[hidden],[aria-hidden="true"] .sr-only,.sr-only,.visually-hidden')) continue;
  const cs=getComputedStyle(el); if(cs.visibility!=='visible') continue;
  let op=1,e=el; while(e){const o=+getComputedStyle(e).opacity; op*=o; if(getComputedStyle(e).display==='none'){op=0;break} e=e.parentElement}
  if(op<0.05) continue;
  const r=document.createRange(); r.selectNodeContents(n);
  const rs=[...r.getClientRects()].filter(q=>q.width>2&&q.height>4);
  if(!rs.length) continue;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of rs){x0=Math.min(x0,q.left);y0=Math.min(y0,q.top);x1=Math.max(x1,q.right);y1=Math.max(y1,q.bottom)}
  if(x1<0||x0>W) continue;
  // ¿está tapado por otro elemento? (centro)
  const cx=(x0+x1)/2,cy=(y0+y1)/2;
  out.push({t:t.slice(0,60),tag:el.tagName.toLowerCase(),cls:(el.className&&el.className.baseVal===undefined?el.className:'').toString().slice(0,40),
   sel:(el.id?'#'+el.id:'')||(el.closest('[id]')?'#'+el.closest('[id]').id:''),
   x0:x0+scrollX,y0:y0+scrollY,x1:x1+scrollX,y1:y1+scrollY,c:par(cs.color),op,fs:parseFloat(cs.fontSize),fw:+cs.fontWeight||400,
   sh:cs.textShadow,st:cs.webkitTextStrokeWidth+' '+cs.webkitTextStrokeColor});
 }
 return out}"""
def lum(c):
    c=np.asarray(c,dtype=float)/255; c=np.where(c<=0.03928,c/12.92,((c+0.055)/1.055)**2.4); return 0.2126*c[...,0]+0.7152*c[...,1]+0.0722*c[...,2]
def ratio(a,b): a,b=max(a,b),min(a,b); return (a+0.05)/(b+0.05)
def sombras(sh):
    if not sh or sh=='none': return []
    import re
    out=[]
    for m in re.finditer(r'rgba?\(([^)]+)\)\s*(-?[\d.]+)px\s*(-?[\d.]+)px\s*([\d.]+)?',sh):
        v=[float(x) for x in m.group(1).split(',')]; a=v[3] if len(v)>3 else 1
        out.append((v[:3],a,float(m.group(4) or 0)))
    return out
async def pagina(ctx,n,full=True):
    pg=await ctx.new_page()
    try:
        await pg.goto(S.ORI+'/'+n,timeout=40000); await pg.wait_for_timeout(1200)
        h=await pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0,min(h,12000),700): await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(60)
        await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(500)
        vw=pg.viewport_size['width']
        h=await pg.evaluate('document.documentElement.scrollHeight')
        await pg.set_viewport_size({'width':vw,'height':min(h,14000)}); await pg.wait_for_timeout(600)
        h2=await pg.evaluate('document.documentElement.scrollHeight')
        if h2!=h: await pg.set_viewport_size({'width':vw,'height':min(h2,14000)}); await pg.wait_for_timeout(400)
        await pg.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}')
        await pg.wait_for_timeout(200)
        tx=await pg.evaluate(JS_TEXTOS)
        await pg.add_style_tag(content='*{color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0!important;text-decoration-color:transparent!important}input::placeholder,textarea::placeholder{color:transparent!important}')
        await pg.wait_for_timeout(150)
        png=await pg.screenshot()
        im=np.asarray(Image.open(io.BytesIO(png)).convert('RGB'))
    finally:
        await pg.close()
    malos=[]
    H,W=im.shape[:2]
    for t in tx:
        x0,y0,x1,y1=[int(round(v)) for v in (t['x0'],t['y0'],t['x1'],t['y1'])]
        x0=max(0,x0);y0=max(0,y0);x1=min(W,x1);y1=min(H,y1)
        if x1-x0<2 or y1-y0<3: continue
        bg=im[y0:y1,x0:x1].reshape(-1,3)
        L=lum(bg); a=t['c'][3] if len(t['c'])>3 else 1; a*=t['op']
        tc=np.array(t['c'][:3])
        # color del texto mezclado sobre el fondo mediano
        med=np.median(bg,axis=0); col=tc*a+med*(1-a); Lt=float(lum(col))
        # fondo peor: el percentil más cercano a la luminancia del texto
        p10,p50,p90=np.percentile(L,[10,50,90])
        peor=min((ratio(Lt,p) for p in (p10,p50,p90)))
        r50=ratio(Lt,p50)
        # sombra o contorno fuerte cuentan como fondo propio
        rsh=0
        for c,al,bl in sombras(t['sh']):
            if al>=0.6 and bl<=4: rsh=max(rsh,ratio(Lt,float(lum(c))))
        st=t['st'].split(' ',1)
        if st and st[0].endswith('px') and float(st[0][:-2])>=1:
            rsh=max(rsh,3.0)
        grande=t['fs']>=24 or (t['fs']>=18.66 and t['fw']>=700)
        lim=3.0 if grande else 4.5
        efec=max(r50 if p90-p10<0.25 else peor, rsh if rsh>=lim else 0)
        if efec<lim:
            malos.append({'p':n,'t':t['t'],'tag':t['tag'],'cls':t['cls'],'sel':t['sel'],'fs':t['fs'],'r':round(efec,2),'r50':round(r50,2),'var':round(float(p90-p10),2),'col':[int(v) for v in t['c'][:3]],'bg':[int(v) for v in med],'box':[x0,y0,x1,y1]})
    return len(tx),malos
async def main():
    w=int(sys.argv[1]); est=sys.argv[2]; tz=sys.argv[3]; salida=sys.argv[4]
    sel=sys.argv[5].split(',') if len(sys.argv)>5 else None
    pages=sel or sorted(f.name for f in S.ROOT.glob('*.html'))
    res={'textos':0,'malos':[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        kw=dict(viewport={'width':w,'height':900},service_workers='block',timezone_id=tz,device_scale_factor=1)
        if est!='-': kw['storage_state']=est
        ctx=await b.new_context(**kw); await ctx.route(S.ORI+'/**',S.serve)
        sem=asyncio.Semaphore(3)
        async def una(n):
            async with sem:
                try:
                    k,m=await pagina(ctx,n); res['textos']+=k; res['malos']+=m
                except Exception as e: res['malos'].append({'p':n,'err':str(e)[:200]})
        await asyncio.gather(*[una(n) for n in pages])
        await b.close()
    json.dump(res,open(salida,'w'),ensure_ascii=False,indent=0)
    print(w,est[-10:],tz,'textos',res['textos'],'malos',len(res['malos']))
asyncio.run(main())
