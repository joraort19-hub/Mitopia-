/* Lugares de cada tierra (ilustraciones de JROV).

   Cada letrero de un mapa abre su página de siempre con «?en=<tierra>-<lugar>». Con esa clave la página se viste
   de ese lugar: su escena, su tierra en las migas y en la flecha de volver, su escudo y quien recibe ahí.
   Sin «?en=» todo queda como antes.

   Este archivo solo se descarga cuando hace falta (lo pide pref.js) y corre antes de que se pinte la página,
   por eso viste cada parte en cuanto aparece y nada salta.

   ARCHIVO GENERADO: la fuente es herramientas/paquetes/recursos/lugares.fuente.js y las tablas salen de
   herramientas/paquetes/datos/. Se arma con «python3 herramientas/paquetes/integra.py lugares». */
(function () {
  "use strict";

  /* ---------- tablas generadas ---------- */
  var TIERRAS = {"isla":["Centro de Mitopía","isla.html","#3fae5a"],"aurora":["Aldea Aurora","ciudad-aurora.html","#4aa8e0"],"caldera":["Caldera de Engranes","ciudad-caldera.html","#e0703a"],"coralina":["Ciudad Coralina","ciudad-coralina.html","#22a9c0"],"cempasuchil":["Pueblo Cempasúchil","ciudad-cempasuchil.html","#f28a1c"],"draco":["Isla Draco","ciudad-draco.html","#7b5cd6"],"dulce":["Villa Dulce","ciudad-dulce.html","#ff6fa5"],"heroes":["Ciudad de los Héroes","ciudad-heroes.html","#3a6fd8"],"oasis":["Oasis Espejismo","ciudad-oasis.html","#d9a640"]};    /* { tierra: [nombre, página, color] } */
  var LUGARES = {"aurora-calendario-de-adviento":["diarias.html?hoja=adviento","Calendario de adviento","Calendario de adviento: sala con una pared entera de 24 puertitas numeradas, como un gran calendario de madera. Una escalera rodante permite llegar a las de arriba",["Abuela Copito","chispita","¡Una puertita más y llega la Navidad!"],0],"aurora-carrito-de-la-suerte":["rueda.html","Carrito de la suerte","Carrito de la suerte: feria nevada: el carrito de la rueda con foquitos, rodeado de puestos con guirnaldas y un muñeco de nieve",0,0],"aurora-chocolateria-alpina":["cocina.html","Chocolatería alpina","Chocolatería alpina: chocolatería con ollas de cobre, fuente de chocolate y tazas humeantes. Mesitas junto a la ventana con mantel de cuadros",["Cacao","chispita","Mezcla y descubre una receta nueva."],0],"aurora-criaturas-del-frio":["especies.html","Criaturas del frío","Criaturas del frío: pabellón de naturalista: vitrinas con dibujos de criaturas, herbario de flores de nieve, un globo terráqueo y un gran libro abierto sobre un atril",["Profe Escarcha","aullo","Hay un Mitpet para cada corazón."],0],"aurora-grutas-de-hielo":["juegos.html","Grutas de hielo","Grutas de hielo: caverna de hielo azul con estalactitas transparentes y una pista de juegos tallada en hielo: mesas de hockey, bolos de hielo y un tobogán",0,0],"aurora-mirador-de-auroras":["cielo.html","Mirador de auroras","Mirador de auroras: dentro de la cúpula de vidrio del mirador: un telescopio de madera y latón apunta a la aurora boreal que se ondula en verde y rosa sobre el vidrio. Mantas, cojines y una estufita de hierro",0,0],"aurora-neveria-copo-dulce":["puesto.html","Nevería Copo Dulce","Nevería Copo Dulce: nevería alpina: mostrador de vidrio con helados de colores en tinas, conos en torre y bancos altos. Afuera nieva, adentro es tibio",["Nieves","pipin","¿Una bola o tres?"],0],"aurora-pinata-del-dia":["diarias.html?hoja=pinata","Piñata del día","Piñata del día: plaza nevada con una cuerda entre dos postes donde cuelga la piñata. Los Mitpets esperan su turno con palos de madera",0,0],"aurora-raspados-del-polo":["puesto.html","Raspados del Polo","Raspados del Polo: puesto cerrado de raspados: un gran bloque de hielo, botellas de jarabe de colores y vasos de papel. Ambiente de cabaña con banderines",["Polo","pompon","¡Raspado de aurora, el favorito!"],0],"aurora-ropa-de-invierno":["puesto.html","Ropa de invierno","Ropa de invierno: tienda de ropa tejida: bufandas, gorros con pompón, guantes y suéteres en maniquíes. Un probador con cortina y un espejo de marco dorado",["Lanita","pintas","¡Abrígate con estilo!"],0],"aurora-taller-de-juguetes":["juegos.html","Taller de juguetes","Taller de juguetes: taller de juguetes de madera: bancos de carpintero, trenes, soldaditos, muñecos de nieve de peluche. Estantes llenos de juguetes terminados",["Maese Viruta","rulito","¡Cada juguete lleva un poquito de magia!"],0],"aurora-taller-de-regalos":["diarias.html?hoja=regalo","Taller de regalos","Taller de regalos: taller de elfos tiernos: mesas largas con papel de envolver, listones y cajas. Una banda transportadora pequeña lleva regalos hacia un trineo",["Moñito","pompon","¡Este lo envolví solo para ti!"],0],"caldera-cafe-de-lava":["comedor.html","Café de lava","Café de lava: café junto a un ventanal hacia la lava: mesas de piedra volcánica, cafeteras de cobre y pasteles que humean",["Magma","ignis","¡Café a la temperatura de un volcán!"],0],"caldera-casa-del-consejo":["noticias.html","Casa del Consejo","Casa del Consejo: sala del consejo con mesa redonda de engranes, imprenta de vapor que saca periódicos y tubos neumáticos",["Consejera Remache","jabato","¡Últimas noticias de vapor!"],0],"caldera-estacion-de-vapor":["mapa.html","Estación de vapor","Estación de vapor: estación con locomotora de vapor, taquilla, relojes y un mapa de rutas a las 9 tierras",["Jefe Pistón","ruge","¡Pasajeros a bordo!"],"chica"],"caldera-faroles-de-chispa":["puesto.html","Faroles de Chispa","Faroles de Chispa: tienda de faroles: cientos de lámparas colgando del techo, engranes, frascos con luciérnagas mecánicas",["Chispa","flamas","¡Una luz para cada rincón!"],0],"caldera-fonda-del-fogon":["puesto.html","Fonda del Fogón","Fonda del Fogón: fonda con fogones, comales y canastas de comida; estantes de frascos y ristras de chiles",["Doña Brasa","gordis","¡Siéntate, que ya está la comida!"],0],"caldera-grutas-de-cuarzo":["banco.html?hoja=caja-fuerte","Grutas de cuarzo","Grutas de cuarzo: gruta con una bóveda tallada en roca y cristales; una puerta circular de caja fuerte al fondo",0,0],"caldera-observatorio-de-cristales":["cielo.html","Observatorio de cristales","Observatorio de cristales: observatorio dentro de una geoda: cristales de cuarzo forman el techo y proyectan estrellas",["Cuarcita","trompo","Hasta bajo tierra se ven las estrellas."],0],"caldera-sastreria-de-tuercas":["puesto.html","Sastrería de Tuercas","Sastrería de Tuercas: sastrería steampunk: maniquíes, máquina de coser de pedal, rollos de tela y espejo de tres hojas",["Maestro Puntada","zarpon","Telas finas y piezas de colección: mira sin prisa."],0],"caldera-taller-del-hojalatero":["puesto.html","Taller del Hojalatero","Taller del Hojalatero: taller lleno de objetos de lata, autómatas a medio hacer, un yunque y un horno",["Hojalín","zig","¡Lo raro de hoy no vuelve mañana!"],0],"cempasuchil-botica-de-pociones":["puesto.html","Botica de pociones","Botica de pociones: botica de frascos de colores, caldero burbujeante, hierbas colgando y talavera en los mostradores",["Doña Ruda","ruko","Para cada mal, una pócima dulce."],0],"cempasuchil-casa-chueca":["juegos.html","Casa Chueca","Casa Chueca: casa de cuartos inclinados: cuadros chuecos, piso de tablero, juegos de lotería y canicas",0,0],"cempasuchil-dulceria-calaverita":["puesto.html","Dulcería Calaverita","Dulcería Calaverita: dulcería de calaveritas de azúcar, alfeñiques y frascos de dulces típicos. Todo sonriente y colorido",["Azuquita","pelusi","¡Escoge tu calaverita con tu nombre!"],0],"cempasuchil-mariachi-del-mas-alla":["juegos.html","Mariachi del Más Allá","Mariachi del Más Allá: esquina de la plaza donde tocan los mariachis esqueletitos tiernos, con mesitas, velas y luces colgadas",0,0],"cempasuchil-observatorio-de-la-luna":["cielo.html","Observatorio de la Luna","Observatorio de la Luna: torre con un telescopio que apunta a una luna enorme; papel picado colgando y velas en el piso",["Don Lunario","aullo","La luna guarda a quien la mira."],0],"cempasuchil-panaderia-calabaza":["comedor.html?hoja=pan","Panadería Calabaza","Panadería Calabaza: panadería dentro de una calabaza: horno de leña, charolas de pan de muerto y conchas, canastos de mimbre",["Doña Hogaza","jabato","¡Pan calientito para las ánimas y los vivos!"],"chica"],"cempasuchil-panteon-de-las-ofrendas":["donaciones.html","Panteón de las ofrendas","Panteón de las ofrendas: gran ofrenda de varios niveles con flores de cempasúchil, velas, pan y marcos para las fotos. Es un lugar tierno y luminoso",0,0],"cempasuchil-tianguis-de-la-ofrenda":["puesto.html","Tianguis de la Ofrenda","Tianguis de la Ofrenda: mercado techado con lonas de colores y puestos de fruta, flores y velas. Pasillo de piso de barro",["Marchanta Tula","kipo","¡Pásale, pásale, que hay de todo!"],0],"coralina-acuario-de-perlas":["album.html?hoja=galeria","Acuario de perlas","Acuario de perlas: galería submarina con nichos de concha donde se exhiben objetos sobre almohadones de perla, iluminados por medusas-lámpara",["Perlina","keta","Tus tesoros merecen brillar."],0],"coralina-baul-de-las-mareas":["tiendas.html?hoja=curiosidades","Baúl de las mareas","Baúl de las mareas: tienda dentro de un barco hundido: baúles abiertos, botellas con mensaje, brújulas y mapas mojados",["Capitán Ancla","zen","¡El mar trae cosas curiosas!"],0],"coralina-biblioteca-coralina":["biblioteca.html","Biblioteca coralina","Biblioteca coralina: biblioteca dentro de un caracol gigante: estanterías en espiral que suben, libros protegidos en burbujas y una escalera de coral",["Don Marea","krok","Shhh… aquí los cuentos se oyen como olas."],0],"coralina-caracoles-de-coleccion":["album.html","Caracolario","Caracolario: pequeño gabinete con cajoneras de concha llenas de caracoles clasificados y un álbum gigante abierto",["Espirilla","rulito","¡Te falta solo una para completarla!"],0],"coralina-casitas-de-concha":["tesoros.html?hoja=botellas","Casitas de concha","Casitas de concha: recibidor submarino: puertitas redondas de concha con buzones de botella y tapetes de esponja de mar",0,0],"coralina-fonda-de-las-algas":["comedor.html?hoja=sopa","Fonda de las algas","Fonda de las algas: fonda marina con barra de concha, ollas de sopa de algas burbujeando y mesas de caparazón de tortuga",["Doña Alga","siseo","¡Una sopa calientita para el corazón!"],"chica"],"coralina-refugio-del-arrecife":["adoptar.html","Refugio del arrecife","Refugio del arrecife: refugio con camas de anémona, cunas de concha y un pequeño estanque de juegos. Los carteles llevan corazones",["Nana Coral","burbu","Aquí todos encuentran familia."],0],"coralina-taller-submarino":["puesto.html","Taller submarino","Taller submarino: estudio de pintura bajo el agua: caballetes de coral, paletas de concha, pinturas que flotan como nubes de tinta de pulpo",["Tintín","nebulo","¡Pinta a tu Mitpet con el color del mar!"],0],"draco-barrio-de-las-gargolas":["tesoros.html?hoja=prestamos","Barrio de las Gárgolas","Barrio de las Gárgolas: calle empedrada en pendiente con casas de piedra lila, balcones con flores y gárgolas tiernas sentadas en los aleros como si fueran mascotas",0,0],"draco-biblioteca-arcana":["biblioteca.html","Biblioteca arcana","Biblioteca arcana: biblioteca de torre redonda, de tres pisos de altura, con estanterías curvas de madera oscura. Libros que vuelan como pájaros entre los pisos, escaleras que flotan y una esfera de cristal sobre un pedestal al centro",["Archimaga Runa","aeris","Cada libro guarda un hechizo."],0],"draco-capilla-de-los-vitrales":["album.html","Sala de los Vitrales","Sala de los Vitrales: sala luminosa de techo alto con nueve vitrales: cada vitral muestra la estampa de una tierra. Los rayos de color pintan el piso de mosaico",["Maga Prisma","zarpon","Cada estampa es una ventana a otra tierra."],0],"draco-estudio-del-pintor":["foto.html?hoja=colorear","Estudio del Pintor","Estudio del Pintor: estudio en lo alto de una torre, con un gran ventanal redondo hacia el mar de nubes. Caballetes con contornos de especies listos para colorear, frascos de crayones y bocetos por todas partes",["Maese Trazo","nebulo","¡Colorea sin salirte… o sí, también se vale!"],0],"draco-forja-de-cristales":["puesto.html","Forja de cristales","Forja de cristales: forja mágica abovedada: un horno donde arde fuego azul, un yunque de cristal y piezas brillantes que flotan esperando su forma. Vitrinas con joyas y espadas de cristal",["Forjador Brillo","draco","Cada cristal es único, como tú."],0],"draco-puerto-de-dirigibles":["mapa.html","Puerto de dirigibles","Puerto de dirigibles: terminal de madera y hierro forjado sobre las nubes. Por el gran arco se ve un dirigible amarrado; adentro, taquilla, tablero de salidas y un mapa de rutas a las 9 tierras",["Capitán Nimbo","mono","¡Rumbo a las nubes!"],"chica"],"dulce-casa-barquillo":["album.html?hoja=sabores","Casa Barquillo","Casa Barquillo: recibidor de casitas de barquillo: puertas de galleta con buzones de chocolate y tapetes de malvavisco",0,0],"dulce-castillo-de-azucar":["juegos.html","Castillo de Azúcar","Castillo de Azúcar: salón del trono convertido en sala de juegos: piso de tablero de ajedrez de chocolate, maquinitas de dulce y un trono de caramelo",0,0],"dulce-fabrica-de-caramelos":["cocina.html","Fábrica de caramelos","Fábrica de caramelos: fábrica de golosinas con tubos transparentes por donde viajan caramelos, una gran olla de jarabe y bandas que llevan paletas",["Doña Melcocha","zumbis","¡Dos ingredientes y… magia!"],0],"dulce-heladeria-nube":["comedor.html","Heladería Nube","Heladería Nube: heladería donde todo parece nube: sillones de algodón de azúcar, mesas en forma de nube y copas de helado gigantes",["Nubi","celeste","¡Siéntate en una nube!"],0],"dulce-montana-de-gomitas":["diarias.html?hoja=pinata","Montaña de gomitas","Montaña de gomitas: ladera de gomitas de colores con un arco de caramelo donde se cuelga la piñata",0,0],"dulce-museo-de-gelatina":["comedor.html?hoja=gelatina","Museo de gelatina","Museo de gelatina: museo de vitrinas con gelatinas de todas formas que tiemblan. Al centro, una maqueta de la gelatina gigante del Reino de Gelatina",["Profe Temblín","croac","¡No la toques… bueno, solo un poquito!"],"chica"],"dulce-torre-dona":["rueda.html","Torre Dona","Torre Dona: plaza al pie de la Torre Dona, con puestos de algodón de azúcar y la entrada a la rueda",0,0],"dulce-villa-dulce":["tiendas.html?hoja=pastel","Pastelería de Villa Dulce","Pastelería de Villa Dulce: salón de pastelería fina con columnas de barquillo, sillones de galleta y charolas de pastelitos. Del techo de betún cuelga una lámpara de velitas",["Chef Merengue","pompon","Todo recién hecho, ¡y con betún de más!"],0],"heroes-faro-del-puerto":["mapa.html","Faro del Puerto","Faro del Puerto: cuarto de la linterna en lo alto del faro: escalera de caracol que sube, la gran lámpara con lente de cristal y mapas náuticos sobre una mesa redonda. Ventanales al mar",["Guardiana Bruma","kipo","La luz siempre te guía a casa."],"chica"],"heroes-huerto-de-olivos":["jardin.html","Huerto de olivos","Huerto de olivos: huerto en terrazas con olivos, una pérgola de parra, ánforas y surcos listos para sembrar",0,0],"heroes-observatorio-de-las-estrellas":["cielo.html","Observatorio de las Estrellas","Observatorio de las Estrellas: observatorio de cúpula de bronce con mosaico de estrellas. Al centro, una esfera armilar gigante; alrededor, mapas celestes y un telescopio largo",["Sabio Astro","pip","Las estrellas cuentan historias de héroes."],0],"heroes-palacio-de-los-heroes":["records.html","Palacio de los Héroes","Palacio de los Héroes: gran salón del trono con columnas de mármol, estatuas de Mitpets héroes en pose victoriosa, vitrinas de trofeos y coronas de laurel. Al fondo, un podio de tres escalones",["General Laurel","peco","¡Supera tu récord y entra a la historia!"],0],"heroes-puerto-viejo":["puesto.html","Puerto Viejo","Puerto Viejo: muelle de piedra con puestos de toldo rojo: pescado, frutas, aceitunas y quesos. Barcas de colores amarradas y redes secándose",0,0],"heroes-templo-de-las-musas":["biblioteca.html","Templo de las Musas","Templo de las Musas: templo luminoso con nichos llenos de pergaminos enrollados, liras, máscaras de teatro y estatuas de musas. Piso de mosaico con olas",["Musa Calíope","brinco","Cada historia merece ser contada."],0],"isla-casitas-de-los-vecinos":["diarias.html?hoja=encargos","Casitas de los vecinos","Casitas de los vecinos: calle de casitas al pie del Gran Árbol, con techos de teja y de paja, faroles encendidos, un puentecito y un camino de piedra que pasa por todas las puertas",0,0],"isla-fuente-de-los-deseos":["diarias.html?hoja=regalo","Fuente de los deseos","Fuente de los deseos: fuente de piedra con agua turquesa llena de monedas brillantes. En el borde, Monedita entrega el regalo del día",0,0],"isla-fuente-del-reloj":["diarias.html","Fuente del reloj","Fuente del reloj: plazoleta con una fuente coronada por un reloj de torre. Junto a ella, un pizarrón de madera donde se clavan las tareas del día",0,0],"isla-globo":["mapa.html","Globo","Globo: sala de espera de la estación de globos aerostáticos. En la pared principal, un gran mapa ilustrado de las 9 tierras con alfileres. Por la ventana se ve la canasta del globo lista para despegar",["Capitana Brisa","pipin","¡Abróchate el cinturón, nos vamos!"],"chica"],"isla-globo-del-cielo":["cielo.html","Globo del cielo","Globo del cielo: cúpula de observatorio abierta a la noche. Un telescopio de latón enorme apunta al cielo; en las paredes, cartas de estrellas donde cada constelación tiene forma de una especie de Mitopía",["Lucerito","pip","¿Ya encontraste tu constelación?"],0],"isla-museo":["album.html","Museo","Museo: gran sala con techo de vigas y claraboya. Al centro, el pedestal de la estatua de la semana. Alrededor, vitrinas de cristal con estampas enmarcadas: una pared por tierra",["Doña Vitrina","plumas","¡Cada estampa cuenta una historia!"],0],"isla-orilla-del-rio":["isla.html","Orilla del río","Orilla del río: orilla de arena fina donde el río se abre. Conchas, piedritas de colores y un castillito de arena a medio hacer",0,0],"isla-rio":["isla.html","Muelle de pesca del río","Muelle de pesca del río: muelle de madera sobre el río tranquilo, con cañas, cubetas y una barquita amarrada. Peces de colores se ven bajo el agua clara",0,0],"oasis-bazar-del-oasis":["puesto.html","Bazar del Oasis","Bazar del Oasis: bazar bajo toldos de rayas: alfombras colgadas, montañas de cojines, cofres abiertos y lámparas de cobre caladas que proyectan estrellitas",["Mercader Dátil","siseo","Lo raro del desierto, solo hoy."],0],"oasis-caravana-errante":["tiendas.html","Caravana errante","Caravana errante: caravana detenida junto al río: carretas con toldos convertidas en puestos, cada una con su mercancía y un farol",0,0],"oasis-manantial-espejismo":["fuente.html","Manantial Espejismo","Manantial Espejismo: manantial de agua turquesa rodeado de mosaicos y palmeras. Sobre el agua flota un reflejo de arcoíris, como un espejismo",0,0],"oasis-puente-de-las-palmeras":["juegos.html","Puente de las Palmeras","Puente de las Palmeras: puente de arenisca en arco sobre el río, con mesitas de juegos de mesa a lo largo, palmeras a los lados y faroles",0,0]};    /* { lugar: [página, nombre, descripción de la escena, anfitrión o 0, tamaño de la escena o 0] }
                                   anfitrión = [nombre, especie, frase] */
  var ALIAS = {"rueda.html":{"aurora":"aurora-carrito-de-la-suerte","dulce":"dulce-torre-dona"},"tiendas.html?hoja=ambulante":{"aurora":"aurora-carrito-de-la-suerte"},"records.html?hoja=torneo":{"dulce":"dulce-torre-dona"}};        /* { página: { valor de «en» que esa página ya usaba: lugar } } */
  var CON_SU_NOMBRE = {"puesto.html":1,"cocina.html":1,"comedor.html":1,"juegos.html":1,"comedor.html?hoja=pan":1,"comedor.html?hoja=sopa":1,"comedor.html?hoja=gelatina":1,"tiendas.html?hoja=pastel":1,"tiendas.html?hoja=curiosidades":1,"tiendas.html?hoja=ambulante":1,"rueda.html":1};           /* páginas que comparten varios lugares: el título es el del lugar */
  var SIN_NOMBRE_PROPIO = {"puesto.html":1,"rueda.html":1,"tiendas.html?hoja=pastel":1};   /* de esas, las que no son nada más: la pastilla solo dice la tierra */
  var POSTALES = {"isla-rio":1,"isla-orilla-del-rio":1};  /* lugares sin página propia: su escena sale como postal después de una acción */

  /* ---------- constantes ---------- */
  var ANCHOS_AVIF = [640, 1280, 1920, 2688];
  var ANCHOS_WEBP = [640, 1280, 1920];
  var ANCHO_SI_NO_HAY_SRCSET = 1280;
  var MEDIDA_DE_LA_ESCENA = "(max-width:700px) 96vw, (max-width:1100px) 80vw, 900px";
  var ESCENA_ANCHO = 2688, ESCENA_ALTO = 1512;
  var LADO_DEL_ESCUDO = 28;
  var MEMORIA = "mitopia_lugar";   /* pref.js la lee para dejarte en el mismo lugar tras una acción o un formulario */

  var documento = document, raiz = documento.documentElement;
  var pagina = MITOPIA_HOJA.direccion;

  /* ---------- qué lugar se pidió ---------- */
  var pedido = raiz.getAttribute("data-lq") || "";
  raiz.removeAttribute("data-lq");
  var clave = (ALIAS[pagina] && ALIAS[pagina][pedido]) || pedido;
  var fila = Object.prototype.hasOwnProperty.call(LUGARES, clave) ? LUGARES[clave] : null;

  var sesion = null;
  try { sesion = sessionStorage; } catch (e) { /* sin permiso de guardar: el lugar no se recuerda */ }

  function olvidaElLugar() {
    try { if (sesion) sesion.removeItem(MEMORIA); } catch (e) { /* nada que olvidar */ }
  }

  function recuerdaElLugar() {
    try { if (sesion) sesion.setItem(MEMORIA, JSON.stringify({ p: pagina, k: pedido })); } catch (e) { /* sin espacio */ }
  }

  /* La dirección de otra página con lo que se pidió en esta, menos la hoja: cada página tiene las suyas. */
  function direccionDe(otra) {
    var pedido = new URLSearchParams(location.search);
    pedido.delete("hoja");
    return otra + (otra.indexOf("?") < 0 ? "?" : "&") + pedido + location.hash;
  }

  if (!fila) { olvidaElLugar(); return; }
  /* La dirección pide un lugar que abre en otra página (se mudó, o alguien guardó la de antes): se va allá con todo lo que se pidió.
     Si no lo pide, la página está siempre en ese lugar: el vendedor atiende en el Carrito, que abre su rueda. */
  var esSuPagina = fila[0] === pagina;
  if (!esSuPagina && new URLSearchParams(location.search).has("en")) { olvidaElLugar(); location.replace(direccionDe(fila[0])); return; }

  var lugar = { nombre: fila[1], descripcion: fila[2], anfitrion: fila[3] || null, tamano: fila[4] || "" };
  var idDeTierra = clave.split("-")[0];
  var tierra = { id: idDeTierra, nombre: TIERRAS[idDeTierra][0], pagina: TIERRAS[idDeTierra][1], color: TIERRAS[idDeTierra][2] };
  var estaEnElMapaDelMundo = pagina === "mapa.html", tomaElNombre = !!CON_SU_NOMBRE[pagina];

  /* ---------- piezas ---------- */
  function crea(etiqueta, clase, texto) {
    var elemento = documento.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto != null) elemento.textContent = texto;
    return elemento;
  }

  function enlace(direccion, texto) {
    var a = crea("a", "", texto);
    a.href = direccion;
    return a;
  }

  function fuenteDeEscena(tipo, extension, anchos) {
    var fuente = crea("source");
    fuente.type = tipo;
    fuente.setAttribute("srcset", anchos.map(function (ancho) {
      return "img/interiores/int-" + clave + "-" + ancho + "." + extension + " " + ancho + "w";
    }).join(", "));
    fuente.setAttribute("sizes", MEDIDA_DE_LA_ESCENA);
    return fuente;
  }

  function escena(esLoPrimeroQueSeVe) {
    var marco = crea("picture", "esc"), imagen = crea("img");
    marco.appendChild(fuenteDeEscena("image/avif", "avif", ANCHOS_AVIF));
    marco.appendChild(fuenteDeEscena("image/webp", "webp", ANCHOS_WEBP));
    imagen.width = ESCENA_ANCHO;
    imagen.height = ESCENA_ALTO;
    imagen.alt = lugar.descripcion;
    imagen.decoding = "async";
    if (esLoPrimeroQueSeVe) imagen.setAttribute("fetchpriority", "high");
    imagen.src = "img/interiores/int-" + clave + "-" + ANCHO_SI_NO_HAY_SRCSET + ".webp";
    marco.appendChild(imagen);
    return marco;
  }

  function escudoDeLaTierra() {
    var base = "img/escudos/esc-" + tierra.id + "-", imagen = crea("img", "escudo");
    imagen.src = base + "64.webp";
    imagen.setAttribute("srcset", base + "64.webp 64w, " + base + "128.webp 128w");
    imagen.setAttribute("sizes", LADO_DEL_ESCUDO + "px");
    imagen.width = imagen.height = LADO_DEL_ESCUDO;
    imagen.alt = "";
    return imagen;
  }

  /* ---------- postal: el Río y la Orilla del Centro de Mitopía son un toque en el mapa; su escena sale con lo que encontraste ---------- */
  function abreLaPostal() {
    var aviso = documento.getElementById("aviso"), consulta = new URLSearchParams(location.search);
    var hayAvisoQueMostrar = aviso && !aviso.hidden && consulta.has("aviso") && aviso.textContent;
    if (!hayAvisoQueMostrar || documento.querySelector(".postal254") || !window.HTMLDialogElement) return;

    var dialogo = crea("dialog", "postal254"), figura = crea("figure", "escena22 lug254"), cuerpo = crea("div", "postal254-c");
    var seguir = crea("button", "btn verde-b", "Seguir paseando");
    dialogo.setAttribute("aria-label", lugar.nombre);
    figura.appendChild(escena(false));
    cuerpo.appendChild(crea("p", "lugar254", lugar.nombre + " · " + tierra.nombre));
    cuerpo.appendChild(crea("p", "postal254-t" + (aviso.classList.contains("mal") ? " mal" : ""), aviso.textContent));
    seguir.type = "button";
    cuerpo.appendChild(seguir);
    dialogo.appendChild(figura);
    dialogo.appendChild(cuerpo);
    documento.body.appendChild(dialogo);

    function cierra() {
      try { dialogo.close(); } catch (e) { /* ya estaba cerrado */ }
      dialogo.remove();
    }
    seguir.addEventListener("click", cierra);
    dialogo.addEventListener("click", function (toque) { if (toque.target === dialogo) cierra(); });
    dialogo.addEventListener("close", function () { dialogo.remove(); });

    aviso.hidden = true;
    try {
      dialogo.showModal();
      seguir.focus({ preventScroll: true });
    } catch (e) {            /* si el navegador no pudo abrirla, el aviso de siempre vuelve a verse */
      aviso.hidden = false;
      dialogo.remove();
    }
  }

  if (POSTALES[clave]) {
    documento.addEventListener("DOMContentLoaded", function () { setTimeout(abreLaPostal, 0); });
    return;
  }

  /* ---------- lugar: la página se viste mientras se va leyendo ---------- */
  raiz.setAttribute("data-lugar", clave);
  raiz.setAttribute("data-lugar-t", tierra.id);
  if (esSuPagina) recuerdaElLugar(); else olvidaElLugar();

  var hecho = { cuerpo: false, migas: false, titulo: false, escena: false };
  var vigia = null;

  function pintaElCuerpo() {
    if (!estaEnElMapaDelMundo) documento.body.setAttribute("data-tierra", tierra.id);
    documento.body.style.setProperty("--t238", tierra.color);
  }

  /* Migas: Inicio › Mapa del mundo › <tierra> › <página>. */
  function ponLasMigas(migas) {
    var actual = migas.querySelector("[aria-current]");
    if (!actual || estaEnElMapaDelMundo) return;
    while (migas.firstChild && migas.firstChild !== actual) migas.removeChild(migas.firstChild);
    [["index.html", "Inicio"], ["mapa.html", "Mapa del mundo"], [tierra.pagina, tierra.nombre]].forEach(function (paso) {
      migas.insertBefore(enlace(paso[0], paso[1]), actual);
      migas.insertBefore(crea("i"), actual);
    });
    if (tomaElNombre) actual.textContent = lugar.nombre;
  }

  /* Título: la flecha vuelve a la tierra y arriba del título va la pastilla «<escudo> Lugar · Tierra». Si varios lugares
     comparten la página, el título es el del lugar y la pastilla dice qué más hay ahí: «Salón de juegos · Tierra». */
  function ponElTitulo(titulo) {
    var volver = titulo.querySelector("a.volver"), encabezado = titulo.querySelector("h1"), pastilla, enLaPastilla;
    if (volver) {
      volver.setAttribute("href", tierra.pagina);
      volver.setAttribute("data-padre", tierra.pagina);   /* el portal respeta este destino al reescribir la flecha */
      volver.setAttribute("aria-label", MITOPIA_VOZ.lugar("Volver a", tierra.nombre));
    }
    if (!encabezado) return;
    pastilla = crea("div", "lugar254");
    pastilla.appendChild(escudoDeLaTierra());
    enLaPastilla = lugar.nombre;
    if (tomaElNombre) {
      enLaPastilla = SIN_NOMBRE_PROPIO[pagina] || encabezado.textContent === lugar.nombre ? "" : encabezado.textContent;
      encabezado.textContent = lugar.nombre;
      documento.title = lugar.nombre + " · Mitopía";
    }
    if (enLaPastilla) pastilla.appendChild(documento.createTextNode(enLaPastilla + " · "));
    pastilla.appendChild(enlace(tierra.pagina, tierra.nombre));
    encabezado.parentNode.insertBefore(pastilla, encabezado);
  }

  function tiraDelAnfitrion() {
    var tira = crea("div", "anf254"), retrato = crea("img"), frase = crea("p");
    retrato.src = "img/especies/" + lugar.anfitrion[1] + ".svg";
    retrato.width = retrato.height = 64;
    retrato.alt = "";
    frase.appendChild(crea("b", "", lugar.anfitrion[0]));
    frase.appendChild(documento.createTextNode(" te recibe: «" + lugar.anfitrion[2] + "»"));
    tira.appendChild(retrato);
    tira.appendChild(frase);
    return tira;
  }

  /* Barra «IR A»: el botón de donde estás dice el nombre del lugar cuando la página no es, además, otra cosa. */
  function ponLaTira(irA) {
    var actual = irA.querySelector("[aria-current]");
    if (actual && SIN_NOMBRE_PROPIO[pagina]) actual.textContent = lugar.nombre;
  }

  /* Escena del lugar (y quien recibe) justo debajo de la barra «IR A» o, si no hay, del título. */
  function ponLaEscena(ancla) {
    var figura = crea("figure", "escena22 lug254" + (lugar.tamano ? " " + lugar.tamano : ""));
    figura.appendChild(escena(true));
    ancla.parentNode.insertBefore(figura, ancla.nextSibling);
    if (lugar.anfitrion) figura.parentNode.insertBefore(tiraDelAnfitrion(), figura.nextSibling);
  }

  /* La escena (y el tendero) del Centro de Mitopía que traía la página queda oculta por la hoja de estilo: aquí se evita descargarla. */
  function noDescargues(contenido) {
    var ocultas = ".escena22:not(.lug254) picture" + (tierra.id === "isla" ? "" : ", .interior.tendero picture");
    [].forEach.call(contenido.querySelectorAll(ocultas), function (marco) {
      [].forEach.call(marco.querySelectorAll("source"), function (fuente) { fuente.remove(); });
      var imagen = marco.querySelector("img[src]");
      if (imagen) { imagen.removeAttribute("srcset"); imagen.removeAttribute("src"); }
    });
  }

  /* Viste lo que ya haya llegado de la página. «yaLlegoTodo» = terminó de leerse: lo que falte se pone ya. */
  function viste(yaLlegoTodo) {
    var contenido = documento.getElementById("contenido");
    if (!contenido) return;
    var migas = contenido.querySelector("nav.migas"), titulo = contenido.querySelector(".titulo-pag");
    var irA = contenido.querySelector("nav.ir-a"), ancla = irA || titulo;

    if (!hecho.cuerpo && documento.body) { hecho.cuerpo = true; pintaElCuerpo(); }
    if (!hecho.migas && migas && (titulo || yaLlegoTodo)) { hecho.migas = true; ponLasMigas(migas); }
    if (!hecho.titulo && titulo && (irA || yaLlegoTodo)) { hecho.titulo = true; ponElTitulo(titulo); }
    if (!hecho.escena && ancla && (ancla.nextSibling || yaLlegoTodo)) { hecho.escena = true; if (irA) ponLaTira(irA); ponLaEscena(ancla); }
    noDescargues(contenido);

    if (yaLlegoTodo && vigia) { vigia.disconnect(); vigia = null; }
  }

  try {
    vigia = new MutationObserver(function () { viste(false); });
    vigia.observe(raiz, { childList: true, subtree: true });
  } catch (e) { /* sin MutationObserver la página se viste al terminar de leerse */ }
  documento.addEventListener("DOMContentLoaded", function () { viste(true); });
})();
