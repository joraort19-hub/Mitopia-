"""v24.2 · criaturas pintadas y arte de espalda de JROV. El JS del portal va en tierras.py (paso 18).
Se puede correr varias veces."""
import pathlib,subprocess,shutil,re
R=pathlib.Path('/root/w/web/mitopia-web')
d=next(R.glob('datos.*.js')); s=d.read_text()
if '"ver":"24.2"' not in s and '"ver":"24.3"' not in s:
    assert s.count('"ver":"22.9"')==1; d.write_text(s.replace('"ver":"22.9"','"ver":"24.2"')); print('datos ver 24.2')
dst=R/'img/especies/pintados'; dst.mkdir(exist_ok=True)
for f in pathlib.Path('/root/w/pint/web').glob('*.webp'): shutil.copy(f,dst/f.name)
subprocess.run(['python3','/root/w/v242/inject.py'],check=True)
