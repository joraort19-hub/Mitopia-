"""v24.6 · CSS de las piezas por familias y versión de datos."""
import pathlib,re
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent
css=next(R.glob('portal.*.css')); t=css.read_text()
if '/* v24.6 ·' in t: t=t[:t.index('/* v24.6 ·')].rstrip('\n')+'\n'
t=t.rstrip('\n')+'\n'+(AQUI/'v246.css').read_text().strip()+'\n/* fin v24.6 */\n'; css.write_text(t)
print('css v24.6')
