import pathlib,re
ROOT=pathlib.Path('/root/w/web/mitopia-web')
src=(ROOT/'motor/motor.html').read_text()
def body(anchor, key='down(e,a,t){'):
    i=src.index(anchor); j=src.index(key,i)+len(key)-1
    d=0;k=j
    while True:
        c=src[k]
        if c=='{':d+=1
        elif c=='}':
            d-=1
            if d==0:break
        k+=1
    return src[j:k+1]
fix={111:body('o.k=s<.12?"oro":s<.32?"vela":"cala"}}for(const t of e.h)t.up&&(t.t+=a,t.t>t.life&&(t.up=0))},'),
     118:body('name:"Rompe-rocas"'),119:body('name:"Tiro al blanco"')}
p=ROOT/'motor/juegos.html'; s=p.read_text()
for n,b in fix.items():
    old='down(e,a,t){return __F19(%d)}'%n
    if old in s:
        assert s.count(old)==1; s=s.replace(old,'down(e,a,t)'+b); print('restaurada',n,len(b))
old='function agendaRevisar(e){return __F19(783)}'
if old in s: s=s.replace(old,'function agendaRevisar(e){}'); print('agenda ok')
js=open('/root/w/tools/tableros21.js').read()
s=re.sub(r'<script id="tab21">.*?</script>\n','',s,flags=re.S)
tail='</script>\n</body>'
assert s.count(tail)==1
s=s.replace(tail,'</script>\n<script id="tab21">'+js+'</script>\n</body>')
p.write_text(s); print('ok',len(s))
