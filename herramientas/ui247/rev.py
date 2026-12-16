from PIL import Image, ImageDraw
import json,sys
c=json.load(open('out/caja.json')); ids=[k for k in c if (len(sys.argv)<2 or any(k.startswith(p) for p in sys.argv[1:]))]
S=170
for p in range(0,len(ids),48):
  sub=ids[p:p+48]; cols=8; rows=(len(sub)+cols-1)//cols
  M=Image.new('RGB',(cols*S,rows*(S+16)),(200,220,235)); d=ImageDraw.Draw(M)
  for i,k in enumerate(sub):
    e=c[k]; o=Image.open('out/%s.png'%k)
    cv=Image.new('RGBA',(int(e['w']*2.0),int(e['h']*2.0)),(0,0,0,0)); ox=int(e['w']*0.5); oy=int(e['h']*0.5)
    if 'fx' in e:
      f=Image.open('out/%s-fx.png'%k); fx=e['fx']; fw=max(1,int(fx[2]/100*e['w'])); fh=max(1,int(fx[3]/100*e['h']))
      cv.alpha_composite(f.resize((fw,fh)),(max(0,ox+int(fx[0]/100*e['w'])),max(0,oy+int(fx[1]/100*e['h']))))
    cv.alpha_composite(o,(ox,oy))
    if 'cinta' in e:
      ct=Image.open('out/%s-cinta.png'%k); q=e['cinta']; cv.alpha_composite(ct.resize((int(q[2]/100*e['w']),int(q[3]/100*e['h']))),(max(0,ox+int(q[0]/100*e['w'])),max(0,oy+int(q[1]/100*e['h']))))
    cv.thumbnail((S-6,S-6)); x=(i%cols)*S; y=(i//cols)*(S+16); M.paste(cv,(x+3,y+3),cv); d.text((x+3,y+S),k[:26],fill='black')
  M.save('rev%d.jpg'%(p//48),quality=82)
print(len(ids))
