snip=open('/root/w/pj/n22.js').read()
A='a.tipo==="criatura"?responde18({tipo:"criatura",id:a.id,svg:dibujaCriatura18(a.pet,a.o||{})})'
B='a.tipo==="criatura"?N22todo(a.pet).then(function(){try{responde18({tipo:"criatura",id:a.id,svg:dibujaCriatura18(a.pet,a.o||{})})}catch(t){responde18({tipo:"error",id:a.id,msg:String(t&&t.message||t)})}})'
C='a.tipo==="jugar"&&MOT18.modo==="juego"&&arrancaJuego18(a)'
Dd='a.tipo==="jugar"&&MOT18.modo==="juego"&&N22todo(a.pet).then(function(){arrancaJuego18(a)})'
for f in ['arte-w.js','arte.html','juegos.html','motor.html']:
    s=open('/root/w/pj/bak/'+f).read().replace(A,B).replace(C,Dd)
    if f.endswith('.js'): s=s+'\n'+snip
    else:
        i=s.rindex('responde18({tipo:"listo"'); j=s.index('</script>',i); s=s[:j]+'\n'+snip+'\n'+s[j:]
    open('/root/w/web/mitopia-web/motor/'+f,'w').write(s)
print('inyectado')
