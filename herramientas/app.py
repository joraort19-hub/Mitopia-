import zipfile,sys,pathlib,hashlib
old=pathlib.Path('/root/w/orig/mitopia-web'); new=pathlib.Path('/root/w/web/mitopia-web')
src,dst=sys.argv[1],sys.argv[2]
zf=zipfile.ZipFile(src); names=zf.namelist()
root=[n for n in names if 'www/' in n][0].split('www/')[0]+'www/'
out=zipfile.ZipFile(dst,'w')
rep=0;dif=[]
for n in names:
    if n.startswith('META-INF/'): continue
    i=zf.getinfo(n); data=zf.read(n)
    if n.startswith(root):
        rel=n[len(root):]; o=old/rel; f=new/rel
        if o.is_file() and o.read_bytes()!=data:
            ob=o.read_bytes(); nb=f.read_bytes()
            if nb!=ob:
                k=0
                while ob[k]==data[k]: k+=1
                cut=ob[k:k+len(ob)-len(data)]
                assert ob[:k]+ob[k+len(cut):]==data and nb.count(cut)==1, rel
                data=nb.replace(cut,b''); rep+=1; print('variante app actualizada',rel)
            else: dif.append(rel)
        elif f.is_file() and f.read_bytes()!=data: data=f.read_bytes(); rep+=1
    z=zipfile.ZipInfo(n,date_time=i.date_time); z.compress_type=i.compress_type; z.external_attr=i.external_attr
    out.writestr(z,data)
add=0
for f in sorted((new/'img/pano').iterdir()):
    z=zipfile.ZipInfo(root+'img/pano/'+f.name,date_time=(1981,1,1,1,1,2)); z.compress_type=0
    out.writestr(z,f.read_bytes()); add+=1
out.close(); print(dst,'reemplazados',rep,'añadidos',add,'variantes app sin cambio',len(dif))
