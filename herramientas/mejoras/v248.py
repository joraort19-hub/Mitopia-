"""v24.8 · Gran Tablero 3D de JROV: motor de juegos recompilado (/root/w/mj, coordenadas nuevas en src/tablero/tablero.js),
ilustración img/tablero/gran-tablero-3d.webp, vistas previas img/juegos/tablero*.webp y manifiesto del trabajador sin conexión."""
import pathlib,shutil,re,json
R=pathlib.Path('/root/w/web/mitopia-web'); T=pathlib.Path('/root/w/tab3d/site'); OUT=pathlib.Path('/root/w/mj/out')
assert any(f.name.startswith('mj-') for f in OUT.iterdir()), 'primero: cd /root/w/mj && python3 build.py'
shutil.rmtree(R/'juegos3d'); shutil.copytree(OUT,R/'juegos3d')
shutil.copy2(T/'gran-tablero-3d.webp',R/'img/tablero/gran-tablero-3d.webp')
(R/'img/tablero/gran-tablero.webp').unlink(missing_ok=True)
for n in ('tablero.webp','tablero-2x.webp','tablero-3x.webp'):
    if (T/n).exists(): shutil.copy2(T/n,R/'img/juegos'/n)
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
orden=list(MAN.items()); nuevo={}
puesto=False
for k,v in orden:
    if k.startswith('juegos3d/'):
        if not puesto:
            for f in sorted(p.name for p in (R/'juegos3d').iterdir()): nuevo['juegos3d/'+f]='0'
            puesto=True
        continue
    if k=='img/tablero/gran-tablero.webp': nuevo['img/tablero/gran-tablero-3d.webp']='0'; continue
    nuevo[k]=v
sep=', ' in m.group(1)[:200] or '": "' in m.group(1)[:200]
man=json.dumps(nuevo,ensure_ascii=False) if sep else json.dumps(nuevo,separators=(',',':'),ensure_ascii=False)
sw.write_text(s[:m.start(1)]+man+s[m.end(1):])
print('v248: tablero 3D, juegos3d', len(list((R/'juegos3d').iterdir())), 'archivos')
