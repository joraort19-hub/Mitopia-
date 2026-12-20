# rev2.py especies salida sitio [tam] · las 14 piezas de la tanda 1 (cabeza y cara)
import sys,json,subprocess,os
P=[('nada',{}),('copa',{"cabeza":"o24_sombrero_de_copa_jardin_secret"}),('paja',{"cabeza":"o24_sombrero_de_paja"}),('real',{"cabeza":"o24_corona_real"}),
 ('coral',{"cabeza":"o24_corona_de_coral_abisal"}),('aurora',{"cabeza":"o24_corona_de_aurora_boreal"}),('dragon',{"cabeza":"o24_corona_de_dragon_ancestral"}),
 ('espinas',{"cabeza":"o24_corona_de_espinas_doradas"}),('flores',{"cabeza":"flores"}),('diadema',{"cabeza":"o24_diadema_de_estrellas"}),('peineta',{"cabeza":"o24_peineta_floral"}),
 ('visionario',{"cara":"o24_gafas_del_visionario_astral"}),('aviador',{"cara":"o24_gafas_de_aviador"}),('mascara',{"cara":"o24_mascara_festiva"}),('monoculo',{"cara":"o24_monoculo_de_cuarzo_rosa"})]
sps,dest,sitio=sys.argv[1:4]; tam=sys.argv[4] if len(sys.argv)>4 else '200'
sel=os.environ.get('COLS'); P=[p for p in P if not sel or p[0] in sel.split(',')]
subprocess.run(['python3','/root/w/atu2/hoja2.py',sps,json.dumps([[n,a,None] for n,a in P]),dest,tam],env=dict(os.environ,SITIO=sitio))
