#!/usr/bin/env python3
"""Compila el motor de juegos 3D y lo copia al sitio (juegos3d/)."""
import subprocess, os, shutil, hashlib, glob, json, sys
B = '/root/w/mj'; OUT = B + '/out'; SITIO = '/root/w/web/mitopia-web/juegos3d'
shutil.rmtree(OUT, ignore_errors=True)
r = subprocess.run(['npx', 'esbuild', 'src/main.js', '--bundle', '--splitting', '--format=esm', '--minify', '--target=es2020',
                    '--outdir=' + OUT, '--entry-names=mj-[hash]', '--chunk-names=c-[hash]', '--legal-comments=none', '--metafile=' + B + '/meta.json'],
                   cwd=B, capture_output=True, text=True)
print(r.stderr[-1500:])
if r.returncode: sys.exit(1)
entrada = [f for f in os.listdir(OUT) if f.startswith('mj-')][0]
css = open(B + '/web/juego.css').read()
h = hashlib.sha1(css.encode()).hexdigest()[:8]
open(OUT + f'/juego.{h}.css', 'w').write(css)
html = open(B + '/web/juego.html').read().replace('__CSS__', f'juego.{h}.css').replace('__JS__', entrada)
open(OUT + '/juego.html', 'w').write(html)
shutil.rmtree(SITIO, ignore_errors=True); shutil.copytree(OUT, SITIO)
tot = sum(os.path.getsize(f) for f in glob.glob(SITIO + '/*'))
print('listo:', len(os.listdir(SITIO)), 'archivos,', tot // 1024, 'KB; entrada', entrada)
