"""Tema de cada objeto: a qué tierra pertenece (o None) y a qué tienda va."""
import unicodedata,re
def nz(t): return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(ch)!='Mn')
# material o variante (manda sobre la forma)
MAT=[('holograf','aurora'),('nebular','aurora'),('escarcha','aurora'),('orbital','aurora'),
 ('glitch','caldera'),('pixelad','caldera'),('cuarzo','caldera'),('croma','caldera'),('de cobre','caldera'),
 ('biolumin','coralina'),('coralin','coralina'),
 ('de farol','cempasuchil'),('solarpunk','oasis'),('del ocaso','draco'),
 ('glasead','dulce'),('de gelatina','dulce'),('esponjos','dulce'),
 ('de laca','heroes'),('prismat','heroes'),('de origami','isla'),('de hada','isla')]
# forma, motivo o uso
FORMA=[
 ('aurora',['copo','nieve','escarcha','polar','aurora boreal','duende','nochebuena','constelacion','estelar','estrella','cosmic','astral','astrolabio','catalejo','binoculares','montana','obsidiana']),
 ('caldera',['mecanic','engrane','vapor','laton','herrero','martillo','cristal flotante','cristal sagrado','cristal sombrio','rayo','gema','dados','trompo','canicas','rehilete','balon','cometa','alquimista','fenix','fuego','huevo de dragon','reloj de bolsillo','cubo de runas','jetpack','cohete']),
 ('coralina',['coral','concha','caracol','abisal','marin','perla','burbuja','charco','ranita','ajolote','pescar','navegante','faro','pinguino','tortuga','tesoro abisal']),
 ('cempasuchil',['farol','calavera','fantasm','espiritual','candelabro','crepusculo','atrapasuenos','susurros','laud','maracas','tambor','flauta','festiv','nota musical','notas','musica','arpa','campanilla','cantarito']),
 ('oasis',['sol','arena','oasis','cantimplora','emperador','lampara magica','brujula','mapa','explorador','pergamino','tela rustica','sello','herradura','tintero','cetro del soberano']),
 ('draco',['dragon','murcielago','luna','lunar','sombrio','craneo','eclipse','runic','runas','tormenta','daga','guantelete','espinas','candado','hoz de luz','fin de los tiempos','almas']),
 ('dulce',['fresa','cereza','corazon','caramelo','pastel','rosa chicle','globos','arcoiris','picnic','tetera','regalo','conejito','peluche','nube','monedero','ovillo','alfiletero','bola de nieve','cesta']),
 ('heroes',['heroe','capa real','corona real','escudo','espada','mandoble','estandarte','trofeo','caballero','arco y carcaj','aljaba','cetro','terciopelo','carmesi','vitral','aventurero','juez','vikingo','medallon','sagrado','ambrosia','caliz','anillo','navaja','tijeras doradas']),
 ('isla',['hada','flor','hoja','trebol','mariposa','libelula','jardin','regadera','pala','semilla','raiz','savia','ambar','herborista','red de mariposas','paja','escoba','bambu','cerezo','petalos','rocio','huellita','mago','hechizos','varita','pocion','bola de cristal','paleta de pintor','pintura','mortero','hierbas','guantes de trabajo','espejo','paraguas','abanico']),
]
def tierra(nombre):
  n=nz(nombre)
  for k,t in MAT:
    if k in n: return t
  for t,ks in FORMA:
    for k in ks:
      if re.search(r'(^|\W)'+re.escape(k),n): return t
  return None
