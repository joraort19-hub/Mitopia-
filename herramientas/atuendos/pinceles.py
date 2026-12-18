# Pinceles de disfraz: el dibujo pintado de JROV ya trae su propio atuendo, así que esas ranuras no se dibujan encima.
# Regla por familia (revisada en las hojas rev/Q1-Q3 de los 190 pintados) y casos sueltos.
import os
FAM={
 'abuelito':     ['cabeza','cara','cuello','mano','pies'],   # boina, lentes, bufanda, bastón y pantuflas
 'navideno':     ['cabeza','cuello'],                        # gorro y bufanda
 'faraon':       ['cabeza','cara','cuello','mano','pies','bolsa'],   # tocado, collar, cetro y pedestal (pose distinta); 'bolsa' = mochilas y capas (las alas sí)
 'prehistorico': ['cabeza','cuello','mano'],                 # hueso en el pelo, collar de colmillos y garrote
}
SUELTOS={'pelusi|brujas':['cabeza','cuello','espalda'],'zarpon|real':['cabeza','cuello','espalda'],'peco|aniversario':['cabeza','cuello'],
 'nutro|vapor':['cabeza'],'zafir|sigilo':['cara'],'chispita|sanvalentin':['espalda'],'pelusa|hada':['espalda']}
# El motor busca "especie|pincel" y luego "*|pincel"; solo aplica cuando existe el pintado de esa especie.
PINCEL_NO={'*|'+k:v for k,v in FAM.items()}
PINCEL_NO.update(SUELTOS)
_hay={}
for f in sorted(os.listdir('/root/w/web/mitopia-web/img/especies/pintados/')):
    if f.endswith('.webp'):
        sp,p=f[:-5].split('-',1); _hay.setdefault(p,set()).add(sp)
def faltan(especies):
    """especies que NO tienen pintado de cada familia (ahí el pincel solo recolorea y sí se dibujan las piezas)"""
    return {p:sorted(set(especies)-_hay.get(p,set())) for p in FAM}
PINCEL_P={}
