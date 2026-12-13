W='/root/w/web/mitopia-web/'
import glob
f=[x for x in glob.glob(W+'portal.*.css')][0]; s=open(f).read()
if 'v22.7 · interiores' not in s:
    s+=('/* v22.7 · interiores de JROV */'
    '.escena22{margin:4px 0 14px;border:3px solid var(--titulo);border-radius:16px;overflow:hidden;box-shadow:var(--sombra);background:#efe2c4;line-height:0}'
    '.escena22 img,main .interior.int-foto img{display:block;width:100%;height:auto}'
    'main .interior.int-foto{padding:0!important;background:#efe2c4!important;line-height:normal}'
    'main .interior.int-foto:before,main .interior.int-foto:after{content:none!important}'
    'main .interior.int-foto .dice{position:relative;margin:10px auto 12px;max-width:min(560px,92%)}'
    '@media (max-width:600px){main .interior.int-foto .dice{font-size:var(--t1);padding:4px 12px}}'
    'html.noche .escena22 img,html.noche main .interior.int-foto img{filter:brightness(.84) saturate(1.05)}'
    '.asoma[style*="tenderos22"]{display:none}')
    open(f,'w').write(s); print('css ok',f)
