"""v24.1 · CSS, texto de la página de clubes y caja de chat en el Centro de mando. El JS va en tierras.py (paso 17).
Se puede correr varias veces: cada cambio revisa si ya está."""
import pathlib,runpy
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent
css=next(R.glob('portal.*.css')); s=css.read_text()
blk='/* v24.1 · mundo en el servidor */\n'+(AQUI/'v241.css').read_text().strip()+'\n/* fin v24.1 */\n'
i=s.find('/* v24.1 · mundo en el servidor */')
if i>=0: j=s.find('/* fin v24.1 */',i); s=s[:i]+s[j+len('/* fin v24.1 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)
p=R/'clubes.html'; t=p.read_text()
a='Únete a un club y cumplan juntos la misión de la semana'; b='Únete a un club, cumplan juntos la misión de la semana y platiquen en su chat'
if a in t: t=t.replace(a,b); p.write_text(t); print('clubes.html')
runpy.run_path(str(AQUI/'v241_mando.py'))
