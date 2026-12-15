import os,re,unicodedata,json
B='/mnt/user-data/uploads/GRÁFICOS MITOPIA/PERSONAJES/'
CAR={'PINTADOS CON PINCEL PREHISTORICO':'prehistorico','Pintados pincel navidad':'navideno','pintados con pincel abuelito':'abuelito','pintados con pincel faraonico':'faraon'}
ESP='aeris ardita aria aullo boti brinco brotin burbu celeste chispita croac draco flamas ignis jabato keta kipo krok lanitas melenas mono nebulo nutro peco pelusa pelusi pintas pip pipin plumas pogu pompon rino ruge ruko rulito siseo tilo trompo velo zafir zarpon zen zig zumbis'.split()
def sa(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn').lower()
L=[]
for d,p in CAR.items():
  for f in sorted(os.listdir(B+'personajes básicos y pintados/'+d)):
    n=sa(f.rsplit('.',1)[0])
    if n=='ruko navideno': continue   # mantis: no coincide con Ruko; se usa «ruko navideño 2»
    if 'ejemplos' in n or n.startswith('marin'): continue
    if n.startswith('gordis hembra') or n=='draco' or n=='gordis navideno' or n=='gordis esfingue': e='draco'
    elif n.startswith('gordis') or n.startswith('draco papa'): e='gordis'
    else: e=n.split()[0]
    assert e in ESP+['gordis'],(f,e)
    L.append(dict(f=B+'personajes básicos y pintados/'+d+'/'+f,e=e,p=p))
S={'AERIS ORIGAMI':('aeris','origami'),'CHISPITA SAN VALENTIN':('chispita','sanvalentin'),'Gemini_Generated_Image_tbix6tbix6tbix6t':('brinco','bosque'),'KROG PANTANO':('krok','pantano'),'NUTRO ENGRANES':('nutro','vapor'),'PECO ANIVERSARIO':('peco','aniversario'),'PELUSI HALOWEEN':('pelusi','brujas'),'POGU PELUCHE':('pogu','peluche'),'ZAFIR SIGILO':('zafir','sigilo'),'aria cristal':('aria','abisal'),'aullo espectro':('aullo','espectro'),'celeste dimensional':('celeste','dimensional'),'ignis villano':('ignis','villano'),'oelusa hada':('pelusa','hada'),'pompon dulce':('pompon','dulce'),'ruge reliquia':('ruge','reliquia'),'trompo agua':('trompo','agua'),'zarpon real':('zarpon','real')}
for k,(e,p) in S.items(): L.append(dict(f=B+'personajes pintados con pinceles/'+k+'.jpeg',e=e,p=p))
keys=[(x['e'],x['p']) for x in L]; assert len(keys)==len(set(keys)),[k for k in keys if keys.count(k)>1]
json.dump(L,open('lista.json','w'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(L),Counter(x['p'] for x in L))
