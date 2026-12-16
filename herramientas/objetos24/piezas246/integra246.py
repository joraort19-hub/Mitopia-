"""v24.6 · 70 piezas de autor nuevas de JROV por capas (objeto + efecto) y las familias 1 y 3 redibujadas por capas.
Lee /root/w/arte246/out (corta.py). Escribe img/objetos/arte|fx/<id>.webp y AÑADE a /root/w/nob/nuevos.json
(lo lee tierras.py paso 20). Se corre al final de integra.py."""
import json,re,unicodedata,os
from PIL import Image
W='/root/w/web/mitopia-web/'; N='/root/w/nob/'; A='/root/w/arte246/out/'
def nz(t): return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(ch)!='Mn').strip()
def slug(t): return re.sub(r'_+','_',re.sub(r'[^a-z0-9]+','_',nz(t))).strip('_')
PR={'Súper raro':24500,'Mega raro':40000,'Mágico':65000,'Legendario':120000,'Ultra raro':200000,'Ultra legendario':400000,'Único':1500000}
# clave de celda, nombre, rareza, lugar, escala, tierra, familia
F4='Tesoros del bosque del Gran Árbol'; F5='Cocina de hadas'; F6='Música de la Ciudad Coralina'
F7='Neón Aurora'; F8='Jardines del Oasis Espejismo'; F9='Fiestas del año'; F10='Obras maestras de Isla Draco'
L=[
('k4-1','Relicario de semilla de luz','Legendario','repisa',.62,'isla',F4),('k4-2','Farol de luciérnagas ancestral','Mágico','techo',.72,'isla',F4),
('k4-3','Compás de raíces del bosque','Mega raro','repisa',.58,'isla',F4),('k4-4','Reloj de arena de savia dorada','Mágico','repisa',.62,'isla',F4),
('k4-5','Bastón de sabio de corteza sagrada','Súper raro','repisa',.7,'isla',F4),('k4-6','Espejo de agua del Gran Árbol','Ultra raro','piso',.9,'isla',F4),
('k4-7','Amuleto de hoja de ámbar','Mega raro','repisa',.56,'isla',F4),('k4-8','Libro de secretos de la savia','Mágico','repisa',.58,'isla',F4),
('k4-9','Campana de resonancia natural','Legendario','techo',.78,'isla',F4),('k4-10','Cofre de raíces del Gran Árbol','Ultra legendario','piso',.85,'isla',F4),
('k5-1','Tetera de porcelana de pétalos','Súper raro','repisa',.6,'dulce',F5),('k5-2','Tostadora mecánica de galletas','Mega raro','repisa',.6,'dulce',F5),
('k5-3','Balanza de especias de latón','Mágico','repisa',.62,'dulce',F5),('k5-4','Sopera de calabaza dorada','Mega raro','repisa',.6,'dulce',F5),
('k5-5','Molinillo de café de engranajes','Súper raro','repisa',.58,'dulce',F5),('k5-6','Batidora de repostería de fantasía','Mágico','repisa',.62,'dulce',F5),
('k5-7','Frasco de conservas de estrellas','Súper raro','repisa',.56,'dulce',F5),('k5-8','Horno de piedra de pan de hadas','Ultra raro','piso',.95,'dulce',F5),
('k5-9','Juego de tazas de té flotantes','Legendario','repisa',.62,'dulce',F5),('k5-10','Carro de postres de cristal','Ultra legendario','piso',.95,'dulce',F5),
('k6-1','Arpa de hojas y cuerdas de seda','Legendario','piso',.95,'coralina',F6),('k6-2','Gramófono de caracola marina','Mágico','repisa',.66,'coralina',F6),
('k6-3','Flauta de caña de cristal','Súper raro','repisa',.62,'coralina',F6),('k6-4','Tambor de setas del bosque','Mega raro','piso',.75,'coralina',F6),
('k6-5','Violín de madera de arce encantado','Mágico','repisa',.66,'coralina',F6),('k6-6','Acordeón de fuelles de arcoíris','Mega raro','repisa',.66,'coralina',F6),
('k6-7','Caja de música mecánica de bailarina','Legendario','repisa',.6,'coralina',F6),('k6-8','Campanas de viento de cristal soplado','Mágico','techo',.75,'coralina',F6),
('k6-9','Pandereta de cascabeles de oro','Súper raro','repisa',.6,'coralina',F6),('k6-10','Órgano de tubos de madera antigua','Ultra legendario','piso',1.05,'coralina',F6),
('f7-1','Gabinete arcade neón Mitopía','Legendario','piso',1.0,'aurora',F7),('f7-2','Holo-acuario de peces de luz','Ultra raro','repisa',.68,'aurora',F7),
('f7-3','Audífonos orejitas neón','Mágico','repisa',.58,'aurora',F7),('f7-4','Patineta flotante cometa','Mágico','piso',.75,'aurora',F7),
('f7-5','Cámara instantánea estrellada','Mega raro','repisa',.56,'aurora',F7),('f7-6','Lámpara de lava cósmica','Súper raro','repisa',.6,'aurora',F7),
('f7-7','Mayordomo esfera Bíp','Legendario','piso',.8,'aurora',F7),('f7-8','Ventana a otros mundos','Ultra legendario','techo',.85,'aurora',F7),
('f7-9','Reloj holo de pulsera','Mega raro','repisa',.54,'aurora',F7),('f7-10','Scooter burbuja','Mágico','piso',.95,'aurora',F7),
('f8-1','Invernadero huevo de cristal','Legendario','piso',.95,'oasis',F8),('f8-2','Fuente de los deseos tortuga anciana','Ultra raro','piso',.95,'oasis',F8),
('f8-3','Hamaca hoja de plátano','Mágico','piso',1.1,'oasis',F8),('f8-4','Columpio luna creciente','Mágico','techo',.85,'oasis',F8),
('f8-5','Regadera elefantito de cobre','Súper raro','repisa',.6,'oasis',F8),('f8-6','Bonsái de cristal estelar','Legendario','repisa',.66,'oasis',F8),
('f8-7','Farolitos diente de león','Mega raro','repisa',.62,'oasis',F8),('f8-8','Estanque koi nube','Mágico','piso',1.05,'oasis',F8),
('f8-9','Casita para pájaros castillo','Mega raro','techo',.72,'oasis',F8),('f8-10','Arco de glicinas encantado','Ultra legendario','piso',1.1,'oasis',F8),
('f9-1','Altar de cempasúchil y velas','Legendario','piso',1.05,'cempasuchil',F9),('f9-2','Árbol de Navidad de cristal con mundos','Ultra legendario','piso',1.05,'aurora',F9),
('f9-3','Linterna dragón de Año Nuevo Lunar','Mágico','techo',.8,'draco',F9),('f9-4','Caldero de calabaza burbujeante','Mega raro','piso',.8,'cempasuchil',F9),
('f9-5','Globo de nieve aldea de cabañas','Mágico','repisa',.62,'aurora',F9),('f9-6','Carta grulla de San Valentín','Súper raro','repisa',.56,'isla',F9),
('f9-7','Sombrilla de playa concha','Mega raro','piso',1.0,'coralina',F9),('f9-8','Carroza de pétalos de primavera','Legendario','piso',1.05,'isla',F9),
('f9-9','Pastel del aniversario de Mitopía','Ultra raro','repisa',.66,'dulce',F9),('f9-10','Reloj de medianoche de Año Nuevo','Mágico','repisa',.64,'heroes',F9),
('f10-1','Espejo del eclipse','Único','techo',.8,'draco',F10),('f10-2','Cetro de la llama eterna','Único','repisa',.7,'draco',F10),
('f10-3','Esfera de aurora cautiva','Único','repisa',.64,'draco',F10),('f10-4','Astrolabio de la estrella primera','Único','repisa',.64,'draco',F10),
('f10-5','Huevo del ave del alba','Único','repisa',.62,'draco',F10),('f10-6','Velero volador de nubes','Ultra legendario','techo',.95,'draco',F10),
('f10-7','Órgano de burbujas','Ultra legendario','piso',1.0,'draco',F10),('f10-8','Estatua de mármol viva','Ultra legendario','piso',.95,'draco',F10),
('f10-9','Biombo de laca de las nueve tierras','Ultra legendario','piso',1.1,'draco',F10),('f10-10','Planetario de bolsillo','Ultra legendario','techo',.8,'draco',F10)]
# familias 1 y 3 redibujadas por capas: mismo objeto (mismo id m24_*), arte nuevo + efecto
R13={'f1-1':'m24_sofa_nube_de_algodon_lunar','f1-2':'m24_biblioteca_arbol_de_paginas','f1-3':'m24_lampara_medusa_de_cristal',
 'f1-4':'m24_cama_concha_de_perla','f1-5':'m24_reloj_cucu_de_las_estaciones','f1-6':'m24_chimenea_dragon_dormido',
 'f1-7':'m24_tocador_espejo_de_luna_llena','f1-8':'m24_tapete_constelacion_viva','f1-9':'m24_banera_petalo_de_loto',
 'f1-10':'m24_trono_gran_arbol_en_miniatura','f3-1':'m24_automata_pajarito_de_cuerda_ca','f3-2':'m24_carrusel_de_criaturas_en_caja_',
 'f3-3':'m24_robotito_jardinero_brote','f3-4':'m24_teatro_de_sombras_kamishibai','f3-5':'m24_trompo_galaxia',
 'f3-6':'m24_dragoncito_de_engranes_chispa','f3-7':'m24_casa_de_munecas_torre_dona','f3-8':'m24_peluche_nube_dormilona',
 'f3-9':'m24_tren_de_juguete_expreso_isla','f3-10':'m24_gran_automata_mago_de_las_estr'}
cj=json.load(open(A+'caja.json')); nv=json.load(open(N+'nuevos.json'))
nv['muebles']=[m for m in nv['muebles'] if not m[0].startswith('n246_')]
def guarda(k,iid):
  o=Image.open(A+k+'-obj.png'); f=Image.open(A+k+'-fx.png')
  s=min(1,560/max(o.size))
  if s<1: o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS); f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
  o.save(W+'img/objetos/arte/%s.webp'%iid,'WEBP',quality=86,method=5); f.save(W+'img/objetos/fx/%s.webp'%iid,'WEBP',quality=80,method=5)
  nv['fx'][iid]=cj[k][:4]; return o
os.makedirs(W+'img/objetos/fx',exist_ok=True); ids=set()
for k,nom,r,lug,e,t,fam in L:
  iid='n246_'+slug(nom)[:30]; assert iid not in ids,iid; ids.add(iid)
  o=guarda(k,iid); nv['muebles'].append([iid,nom,PR[r],lug,e,'t:'+t,fam,round(o.width/o.height,3)]); nv['rz'][iid]=r
for k,iid in R13.items():
  assert os.path.exists(W+'img/objetos/arte/%s.webp'%iid),iid
  o=guarda(k,iid); nv.setdefault('asp',{})[iid]=round(o.width/o.height,3)
nv['r13']=sorted(R13.values())
json.dump(nv,open(N+'nuevos.json','w'),ensure_ascii=False)
print(len(L),'piezas nuevas,',len(R13),'redibujadas; total piezas',len(nv['muebles']))
