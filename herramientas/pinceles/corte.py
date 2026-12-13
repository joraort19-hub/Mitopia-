import glob,numpy as np
from PIL import Image
R={}
for f in sorted(glob.glob('/mnt/project-files/pinceles/*.jpeg')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(int); H,W,_=a.shape
    bg=np.median(np.concatenate([a[:20,:20].reshape(-1,3),a[:20,-20:].reshape(-1,3)]),0)
    d=np.abs(a-bg).sum(2)>60
    rows=d[:, int(W*0.05):int(W*0.95)].sum(1)>3
    # desde abajo: banda de letrero, luego hueco >=25 filas
    y=H-1
    while y>0 and not rows[y]: y-=1
    fin_label=y
    while y>0 and rows[y]: y-=1   # sube por la banda del letrero (tolera huecos chicos)
    # tolerar huecos pequeños dentro del letrero
    while True:
        g=y
        while g>0 and not rows[g]: g-=1
        if y-g<25: 
            y=g
            while y>0 and rows[y]: y-=1
        else: break
    R[f.split('/')[-1]]=(y,fin_label,H)
    print(f.split('/')[-1],y,fin_label,H)
import json; json.dump(R,open('corte.json','w'))
