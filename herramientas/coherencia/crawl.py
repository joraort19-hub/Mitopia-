import asyncio,json,glob,os,sys
from prueba import ctx_,O
from playwright.async_api import async_playwright
W='/root/w/web/mitopia-web/'
P=sorted(os.path.basename(f) for f in glob.glob(W+'*.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    res={}
    for w,h,noche in [(1280,800,False),(390,844,True)]:
      c=await ctx_(b,False,w,h); pg=await c.new_page()
      if noche: await c.add_init_script("try{localStorage.setItem('mitopia_tema','noche')}catch(e){}")
      for f in P:
        er=[];bad=[]
        pg.on('pageerror',lambda e,er=er:er.append(str(e)[:160]))
        pg.on('response',lambda r,bad=bad:(r.status>=400 and r.url.startswith(O)) and bad.append(r.url[len(O):]))
        try:
          await pg.goto(O+'/'+f,wait_until='load',timeout=30000); await pg.wait_for_timeout(250)
          await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); await pg.wait_for_timeout(250)
        except Exception as e: er.append('NAV '+str(e)[:100])
        pg.remove_listener('pageerror',pg.listeners('pageerror')[-1]) if hasattr(pg,'listeners') else None
        if er or bad: res[f'{w}:{f}']=dict(err=er,bad=sorted(set(bad)))
      await c.close()
    json.dump(res,open('/tmp/crawl.json','w'),ensure_ascii=False,indent=1); print(len(P),'páginas',len(res),'con problemas')
    for k,v in list(res.items())[:40]: print(k,v)
asyncio.run(main())
