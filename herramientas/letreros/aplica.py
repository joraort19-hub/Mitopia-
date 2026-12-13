"""v22.6: al pasar o tocar un lugar de los mapas solo se ilumina el contorno de su letrero."""
import re,json
W='/root/w/web/mitopia-web/'
B='/root/w/etq/bak/'
d=json.load(open('/root/w/etq/etq.json'))
def radio(p,h):
    c=p.replace('ciudad-','')
    if c in('caldera','coralina','dulce'): return h/2
    if c=='draco': return h/2.6
    if c=='isla': return min(h/2,19)
    return {'aurora':8,'cempasuchil':4,'oasis':4,'heroes':8.5,'mapa':4}.get(c,6)
for p,info in d.items():
    s=open(B+p+'.html').read()
    def area(m):
        t=m.group(0)
        t=re.sub(r'\s+data-sil="[^"]*"','',t); t=re.sub(r'\s+title="[^"]*"','',t)
        alt=re.search(r'alt="([^"]*)"',t).group(1); e=info['etq'].get(alt)
        if e:
            x0,y0,x1,y1=e; h=y1-y0
            t=t.replace('<area','<area data-etq="%s"'%'|'.join('%g'%round(v,1) for v in (x0,y0,x1-x0,h,radio(p,h))),1)
            co=re.search(r'coords="([^"]*)"',t).group(1).split(',')
            if re.search(r'shape="rect"',t) and float(co[0])>=e[0]-2 and float(co[1])>=e[1]-2 and float(co[2])<=e[2]+2 and float(co[3])<=e[3]+2:
                t=t.replace('<area','<area data-rotulo',1)
        return t
    mp=re.search(r'<map[^>]*>.*?</map>',s,re.S)
    s=s[:mp.start()]+re.sub(r'<area[^>]*>',area,mp.group(0))+s[mp.end():]
    open(W+p+'.html','w').write(s)
# portal.js
s=open(B+'portal.js').read()
a=s.index('o=z.createElement("div"),i=z.createElement("div");o.className="marca"')
b=s.index('L.addEventListener("blur",v)})',a)+len('L.addEventListener("blur",v)})')
nuevo=open('/root/w/etq/gn.js').read().strip()
s=s[:a]+nuevo+s[b:]
s=s.replace('$||s.forEach(function(L,E){var w=L.dataset.orig','$||s.filter(function(L){return!L.hasAttribute("data-rotulo")}).forEach(function(L,E){var w=L.dataset.orig',1)
open(W+'portal.js','w').write(s)
print('ok')
