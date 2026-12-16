import os,shutil,filecmp
S='/root/w/web/mitopia-web'; R='/home/user/mitop-a'
EX={'.git','herramientas','supabase','LICENSE','README.md','SUPABASE.md','social-config.js','.gitignore','.nojekyll'}
nuevos=cambia=borra=0; vistos=set()
for raiz,dirs,fs in os.walk(S):
  rel=os.path.relpath(raiz,S); 
  if rel.split(os.sep)[0] in EX: dirs[:]=[];continue
  dirs[:]=[d for d in dirs if not (rel=='.' and d in EX)]
  for f in fs:
    if f.endswith('.br') or (rel=='.' and f in EX): continue
    r=os.path.normpath(os.path.join(rel,f)); vistos.add(r); d=os.path.join(R,r)
    if not os.path.exists(d): nuevos+=1
    elif filecmp.cmp(os.path.join(raiz,f),d,shallow=False): continue
    else: cambia+=1
    os.makedirs(os.path.dirname(d),exist_ok=True); shutil.copy2(os.path.join(raiz,f),d)
for raiz,dirs,fs in os.walk(R):
  rel=os.path.relpath(raiz,R)
  if rel.split(os.sep)[0] in EX: dirs[:]=[];continue
  for f in fs:
    r=os.path.normpath(os.path.join(rel,f))
    if rel=='.' and f in EX: continue
    if r not in vistos: os.remove(os.path.join(raiz,f)); borra+=1
print('nuevos',nuevos,'cambian',cambia,'borrados',borra)
