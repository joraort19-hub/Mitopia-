import asyncio,sys
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O
from playwright.async_api import async_playwright
P=sys.argv[1].split(',')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b,True,1280,850,device_scale_factor=1);pg=await c.new_page()
    err=[];pg.on('pageerror',lambda e:err.append(str(e)[:120]))
    for u in P:
      await pg.goto(O+'/'+u);await pg.wait_for_timeout(1500)
      await pg.screenshot(path='/tmp/v-'+u.replace('.html','').replace('?','_')+'.png',full_page=True)
    print(err)
asyncio.run(main())
