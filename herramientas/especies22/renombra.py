"""Renombra archivos con huella en el nombre cuando su contenido cambió y actualiza todas las referencias."""
import pathlib,hashlib,re,json,brotli,os
R=pathlib.Path('/root/w/web/mitopia-web'); MAPF=pathlib.Path('/root/w/pj/renombres.json')
mapa=json.loads(MAPF.read_text()) if MAPF.exists() else {}
for f in sorted(R.glob('*.*')):
    m=re.fullmatch(r'(.+)\.([0-9a-f]{8})\.(js|css)',f.name)
    if not m: continue
    h=hashlib.sha256(f.read_bytes()).hexdigest()[:8]
    if h!=m.group(2):
        nuevo='%s.%s.%s'%(m.group(1),h,m.group(3))
        for k,v in list(mapa.items()):
            if v==f.name: mapa[k]=nuevo
        mapa[f.name]=nuevo; f.rename(R/nuevo)
        b=R/(f.name+'.br')
        if b.exists(): b.unlink()
        (R/(nuevo+'.br')).write_bytes(brotli.compress((R/nuevo).read_bytes(),quality=11))
        print(f.name,'->',nuevo)
MAPF.write_text(json.dumps(mapa))
txt=[p for p in R.rglob('*') if p.is_file() and p.suffix in ('.html','.js','.css','.json','.txt','.conf') or p.name=='_headers']
for p in txt:
    s=p.read_text(errors='surrogateescape'); t=s
    for a,b in mapa.items(): t=t.replace(a,b)
    if t!=s:
        p.write_text(t,errors='surrogateescape')
        br=p.with_name(p.name+'.br')
        if br.exists(): br.write_bytes(brotli.compress(t.encode('utf-8','surrogateescape'),quality=11))
print('mapa',mapa)
