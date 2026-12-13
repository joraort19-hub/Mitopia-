"""Cierra la versión: manifiesto del trabajador sin conexión, huella, version.json, LEEME y copias .br."""
import pathlib,re,json,hashlib,brotli
ROOT=pathlib.Path('/root/w/web/mitopia-web')
sw=ROOT/'sw.js'; s=sw.read_text()
m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
ch=[]
for k in MAN:
    h=hashlib.sha256((ROOT/k).read_bytes()).hexdigest()[:8]
    if h!=MAN[k]: MAN[k]=h; ch.append(k)
man=json.dumps(MAN,separators=(',',':'),ensure_ascii=False)
# conserva el formato original (", " y ": ")
orig=m.group(1); sep=(', ' in orig[:200]); 
if '": "' in orig[:200] or '":"' not in orig[:200]: man=json.dumps(MAN,ensure_ascii=False)
huella=hashlib.sha256(man.encode()).hexdigest()[:10]
s=s[:m.start(1)]+man+s[m.end(1):]
s=re.sub(r"CACHE='mitopia-clasica-[0-9a-f]+'","CACHE='mitopia-clasica-%s'"%huella,s)
sw.write_text(s)
(ROOT/'version.json').write_text(json.dumps({"version":"22.4","huella":huella}))
l=ROOT/'LEEME.txt'; l.write_text(l.read_text().replace("(v20.9)","(v22.4)").replace("(v21.0)","(v22.4)").replace("(v21.1)","(v22.4)").replace("(v22.0)","(v22.4)").replace("(v22.1)","(v22.4)").replace("(v22.2)","(v22.4)").replace("(v22.3)","(v22.4)"))
n=0
for f in ch+['sw.js','version.json','LEEME.txt']:
    p=ROOT/f; b=ROOT/(f+'.br')
    if b.exists(): b.write_bytes(brotli.compress(p.read_bytes(),quality=11)); n+=1
print('cambiados',ch,'huella',huella,'br',n)
