"""v23.8 · CSS de imagen al final de portal.*.css (el JS va en tierras.py, paso 14). Se puede correr varias veces."""
import pathlib
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent
css=next(R.glob('portal.*.css')); s=css.read_text()
blk=(AQUI/'v238.css').read_text().strip()+'\n/* fin v23.8 */\n'
i=s.find('/* v23.8 · imagen */')
if i>=0: j=s.find('/* fin v23.8 */',i); s=s[:i]+s[j+len('/* fin v23.8 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)
