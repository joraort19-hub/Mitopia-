# v23.2: precios en páginas fijas escritos "N M" -> "N MP"
import re,glob
n=0
for f in glob.glob('/root/w/web/mitopia-web/*.html'):
    if f.endswith(('acerca.html',)) or '/noticias' in f: continue
    s=open(f).read()
    t,k=re.subn(r'(\d[\d,]*) M(</span>|</b>|</td>|</small>|</div>|</p>)',r'\1 MP\2',s)
    if k: open(f,'w').write(t); n+=k
print(n)
