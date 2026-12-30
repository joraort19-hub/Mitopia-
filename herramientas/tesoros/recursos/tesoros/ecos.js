// Mitopía · tesoros: dónde despierta cada objeto y qué pasa cuando despierta (los datos; la lógica está en
// resonancias.js).
//
// Cada pieza del catálogo tiene un rincón de Mitopía donde cobra vida: uno de los lugares de su tierra de origen
// (las piezas sin tierra, en el Centro de Mitopía). No hay una lista pieza por pieza: el rincón sale del nombre de
// la pieza y de su familia, así que un objeto nuevo en el catálogo ya tiene el suyo. Lo que se cuenta al despertar
// se arma con un arranque de su familia y con lo que pasa en ese lugar. Las piezas de UNICAS tienen su rincón y su
// historia escritos a mano.
//
// Un lugar es un edificio del Centro de Mitopía (su clave es el tipo de la página: «banco») o un interior de otra
// tierra (su clave es la de «?en=…»: «aurora-mirador-de-auroras»).
(function (tesoros) {
  'use strict';

  // clave: [página, cómo se le dice («en …»), familias a las que más les llama, [lo que pasa ahí, otra versión]]
  const LUGARES = {
    // ---------- Centro de Mitopía ----------
    arbol: ['arbol.html', 'el Gran Árbol', ['instrumentos', 'joyas', 'luces'], ['Las hojas del Gran Árbol caen en espiral y una trae una pista escrita con savia.', 'Una raíz se mueve apenas y deja ver una puertita que nadie había notado.']],
    donaciones: ['donaciones.html', 'el Árbol del Dinero', ['mochilas', 'joyas'], ['Una moneda de hoja dorada baja flotando de una rama y se te queda en la mano.', 'Los regalos colgados tintinean todos a la vez, como si aplaudieran.']],
    pinceles: ['tiendas.html?hoja=pinceles', 'el Centro de Arte', ['oficios', 'juguetes'], ['Un pincel se moja solo y pinta en el aire una flecha de colores.', 'Las manchas del piso se juntan y forman, por un momento, el mapa de un tesoro.']],
    juegos: ['juegos.html', 'la Juguetería', ['juguetes', 'relojes'], ['Todos los juguetes del estante giran la cabeza hacia ti y uno guiña un ojo.', 'Una caja sorpresa se abre sola y adentro hay una ficha con tu nombre.']],
    tiendas: ['subastas.html', 'la Casa de Subastas', ['joyas', 'defensas', 'relojes'], ['El mazo de las subastas golpea tres veces sin que nadie lo sostenga: «¡Adjudicado!».', 'Una vitrina vacía se enciende y muestra el lugar exacto donde iría tu pieza.']],
    banco: ['banco.html', 'el Banco', ['mochilas', 'relojes', 'joyas'], ['La puerta de la bóveda rechina y por la rendija rueda una moneda muy antigua.', 'Las monedas del mostrador se acomodan solas y forman una estrella.']],
    comedor: ['comedor.html', 'la Tienda de Comida', ['mochilas', 'oficios'], ['Las ollas tapadas levantan su tapa al mismo tiempo y sale olor a fiesta.', 'Un platito con algo recién hecho aparece en el mostrador, sin nota y sin dueño.']],
    biblioteca: ['biblioteca.html', 'la Librería', ['guias', 'luces', 'oficios'], ['Un libro sale un dedo de su estante; entre sus páginas hay un mapa doblado.', 'Las letras de un lomo viejo cambian de lugar y deletrean una pista.']],
    mercado: ['tiendas.html?hoja=mercado', 'el Supermercado', ['mochilas', 'oficios'], ['Una fila de manzanas rueda por el pasillo y se detiene formando una flecha.', 'La báscula marca un peso aunque no tiene nada encima.']],
    pastel: ['tiendas.html?hoja=pastel', 'la Panadería', ['mochilas', 'juguetes'], ['El horno hace «¡pum!» y sale un panecillo con una carita sonriente.', 'El azúcar glas del mostrador se levanta en una nubecita y dibuja un corazón.']],
    bazar: ['tiendas.html?hoja=bazar', 'el Bazar', ['guias', 'joyas', 'defensas'], ['En el fondo de un baúl de Kiko algo responde con el mismo brillo.', 'Una alfombra enrollada se desenrolla sola y enseña un bordado que parece mapa.']],
    adoptar: ['adoptar.html', 'la Tienda de Mascotas', ['juguetes', 'abrigos'], ['Todos los Mitpets del refugio se asoman al mismo tiempo, llenos de curiosidad.', 'Un cascabel suena debajo de una camita y de ahí sale rodando una canica.']],
    jardin: ['jardin.html', 'la Floristería', ['oficios', 'alas', 'luces'], ['Una flor que estaba cerrada se abre de golpe y suelta una mariposa de luz.', 'La tierra de una maceta se mueve y asoma un brote que no estaba sembrado.']],
    fuente: ['fuente.html', 'la Piscina Arcoíris', ['alas', 'abrigos'], ['El agua salpica hacia arriba y deja en el aire un arcoíris chiquito.', 'Una burbuja de siete colores sube despacio y estalla en confeti.']],
    noticias: ['noticias.html', 'El Heraldo', ['guias', 'oficios', 'instrumentos'], ['La imprenta echa a andar sola y saca una hoja con un titular: «¡Despertó un tesoro!».', 'Don Sabio levanta la vista de su periódico y asiente, como si ya lo supiera.']],
    plaza: ['plaza.html', 'la Plaza', ['instrumentos', 'alas', 'juguetes'], ['Las palomas de la plaza alzan el vuelo y dibujan un círculo sobre ti.', 'El kiosco se llena de música un momento, aunque los músicos no han llegado.']],
    jugadores: ['plaza.html?hoja=jugadores', 'el Correo', ['mochilas', 'alas', 'guias'], ['Una carta sin remitente cae del buzón más alto: adentro solo hay un dibujo de tu pieza.', 'Las palomas mensajeras se alborotan y una deja caer una pluma dorada.']],
    cocina: ['cocina.html', 'la Cafetería', ['oficios', 'abrigos'], ['El vapor de una taza dibuja en el aire una flecha hacia la ventana.', 'Las cucharitas del mostrador tintinean a coro una canción de cuna.']],
    boutique: ['tiendas.html?hoja=boutique', 'la Tienda de Magia', ['abrigos', 'joyas', 'luces'], ['Las varitas del aparador chisporrotean y saludan con chispas de colores.', 'Un sombrero de copa da un brinco y de adentro sale humo con forma de estrella.']],
    farmacia: ['tiendas.html?hoja=farmacia', 'la Farmacia', ['oficios', 'luces', 'relojes'], ['Un frasco del estante de arriba burbujea y cambia de color tres veces.', 'Las hierbas colgadas sueltan un perfume que te recuerda algo muy feliz.']],
    criaturas: ['criaturas.html', 'el Hotel', ['abrigos', 'relojes', 'mochilas'], ['La campanilla de la recepción suena sola y una llave se balancea en su gancho.', 'En el pasillo se oye un bostezo y una cobija se acomoda sin que nadie la toque.']],
    'isla-casitas-de-los-vecinos': ['diarias.html?hoja=encargos', 'las Casitas de los vecinos', ['abrigos', 'juguetes', 'luces'], ['Las ventanas de las casitas se encienden una por una, como saludando.', 'Un gato de barro en una repisa mueve la cola una sola vez.']],
    'isla-fuente-de-los-deseos': ['diarias.html?hoja=regalo', 'la Fuente de los deseos', ['joyas', 'mochilas'], ['Una moneda sale del agua, da una vuelta en el aire y vuelve a caer con un «plin».', 'El agua se queda quieta como espejo y por un segundo refleja otra tierra.']],
    'isla-fuente-del-reloj': ['diarias.html', 'la Fuente del reloj', ['relojes', 'instrumentos'], ['El reloj de la fuente da una campanada que no tocaba a esta hora.', 'Los chorros de agua suben y bajan marcando un compás, como un tambor.']],
    'isla-globo': ['mapa.html', 'la Estación del globo', ['alas', 'guias', 'mochilas'], ['Los alfileres del gran mapa se iluminan y trazan una ruta que no estaba.', 'La canasta del globo se levanta un palmo del suelo, lista para llevarte.']],
    'isla-globo-del-cielo': ['cielo.html', 'el Globo del cielo', ['alas', 'guias', 'luces'], ['Una nube se abre justo arriba y deja ver una estrella en pleno día.', 'El telescopio gira solo y apunta a un puntito que parpadea.']],
    'isla-museo': ['album.html', 'el Museo', ['defensas', 'joyas', 'guias'], ['Un cuadro vacío de la galería muestra, por un instante, el retrato de tu pieza.', 'La vitrina más vieja se abre un dedo y deja salir olor a tiempo guardado.']],

    // ---------- Aldea Aurora ----------
    'aurora-calendario-de-adviento': ['diarias.html?hoja=adviento', 'el Calendario de adviento', ['relojes', 'mochilas', 'juguetes'], ['Una puertita que todavía no tocaba se abre sola; adentro hay un copo que no se derrite.', 'Los números de las puertitas brillan en orden, del 1 al 24, como una ola.']],
    'aurora-carrito-de-la-suerte': ['tiendas.html?hoja=ambulante', 'el Carrito de la suerte', ['joyas', 'juguetes'], ['Las ruedas del carrito dan una vuelta solas y se detienen frente a algo que no estaba.', 'Las campanitas del carrito suenan tres veces: suerte, suerte, suerte.']],
    'aurora-chocolateria-alpina': ['cocina.html', 'la Chocolatería alpina', ['abrigos', 'oficios'], ['El chocolate de la olla dibuja un remolino con forma de copo de nieve.', 'Una taza humeante aparece en la barra con un malvavisco que sonríe.']],
    'aurora-criaturas-del-frio': ['especies.html', 'el refugio de las Criaturas del frío', ['abrigos', 'juguetes'], ['Las criaturas del frío dejan huellas en la nieve que forman una flecha.', 'Un cachorro de nieve estornuda y de su estornudo sale una chispa azul.']],
    'aurora-grutas-de-hielo': ['juegos.html', 'las Grutas de hielo', ['luces', 'defensas', 'guias'], ['Las estalactitas suenan como campanas de cristal y el eco repite tu nombre.', 'Dentro del hielo se enciende una luz y deja ver algo guardado hace mucho.']],
    'aurora-mirador-de-auroras': ['cielo.html', 'el Mirador de auroras', ['guias', 'luces', 'alas'], ['La aurora baja casi hasta tocarte y por un momento se ve una isla en el cielo.', 'Las luces del cielo se ordenan y forman una flecha que señala al norte.']],
    'aurora-neveria-copo-dulce': ['puesto.html', 'la Nevería Copo Dulce', ['mochilas', 'juguetes'], ['Una bola de nieve de vainilla rueda sola por el mostrador y deja un caminito.', 'El letrero de sabores cambia y anuncia uno nuevo: «Tesoro despierto».']],
    'aurora-pinata-del-dia': ['diarias.html?hoja=pinata', 'la Piñata del día', ['juguetes', 'defensas'], ['La piñata se mece sola y deja caer un dulce envuelto en papel dorado.', 'Los listones de colores se enredan y forman un moño perfecto.']],
    'aurora-raspados-del-polo': ['puesto.html', 'los Raspados del Polo', ['mochilas', 'oficios'], ['El hielo raspado cae en forma de montañita con una banderita arriba.', 'Los jarabes de colores burbujean y pintan un arcoíris en el vaso.']],
    'aurora-ropa-de-invierno': ['puesto.html', 'la tienda de Ropa de invierno', ['abrigos', 'alas'], ['Las bufandas del perchero ondean como si pasara una ventisca, pero no hay viento.', 'Un gorrito con pompón salta de la repisa y cae justo en tu cabeza.']],
    'aurora-taller-de-juguetes': ['juegos.html', 'el Taller de juguetes', ['juguetes', 'oficios', 'relojes'], ['Un trenecito de madera arranca solo y da una vuelta completa a la mesa.', 'Los martillitos del taller golpean a compás y arman algo que todavía no tiene nombre.']],
    'aurora-taller-de-regalos': ['diarias.html?hoja=regalo', 'el Taller de regalos', ['mochilas', 'juguetes', 'joyas'], ['Un regalo se envuelve solo, moño incluido, y trae una etiqueta con tu nombre.', 'El papel de estrellas se desenrolla por el piso y las estrellas parpadean.']],

    // ---------- Caldera de Engranes ----------
    'caldera-cafe-de-lava': ['comedor.html', 'el Café de lava', ['abrigos', 'oficios', 'mochilas'], ['La cafetera silba una melodía y el vapor dibuja un engrane en el aire.', 'Una taza se llena sola de chocolate tan caliente que brilla como brasa.']],
    'caldera-casa-del-consejo': ['noticias.html', 'la Casa del Consejo', ['defensas', 'guias', 'relojes'], ['El gran sello del Consejo se estampa solo sobre un pergamino en blanco.', 'Las sillas del Consejo crujen, como si alguien invisible tomara asiento.']],
    'caldera-estacion-de-vapor': ['mapa.html', 'la Estación de vapor', ['alas', 'mochilas', 'relojes'], ['El tren suelta un silbido largo y en el tablero aparece un destino que no estaba: «Sorpresa».', 'Un boleto perforado baja flotando del techo y trae marcado un asiento.']],
    'caldera-faroles-de-chispa': ['puesto.html', 'los Faroles de Chispa', ['luces', 'joyas'], ['Todos los faroles se encienden en fila, uno tras otro, hasta el final de la calle.', 'Una chispa salta de farol en farol y termina posándose en tu hombro.']],
    'caldera-fonda-del-fogon': ['puesto.html', 'la Fonda del Fogón', ['mochilas', 'oficios'], ['El fogón crepita y de la olla sale un olor que hace sonreír a toda la fonda.', 'Una tortilla se infla como globo y adentro trae un mensaje de vapor.']],
    'caldera-grutas-de-cuarzo': ['banco.html?hoja=caja-fuerte', 'las Grutas de cuarzo', ['joyas', 'luces', 'defensas'], ['Los cristales de la gruta vibran con la misma nota y uno se enciende por dentro.', 'En la pared de cuarzo aparece tu reflejo… con un tesoro en las manos.']],
    'caldera-observatorio-de-cristales': ['cielo.html', 'el Observatorio de cristales', ['guias', 'luces', 'alas'], ['Las lentes del observatorio giran solas y enfocan una estrella que parpadea en clave.', 'Un rayo de luz cruza los cristales y pinta el piso de colores.']],
    'caldera-sastreria-de-tuercas': ['puesto.html', 'la Sastrería de Tuercas', ['abrigos', 'alas', 'mochilas'], ['Las máquinas de coser pedalean solas y bordan una tuerca dorada.', 'Un maniquí de latón hace una reverencia y vuelve a quedarse quieto.']],
    'caldera-taller-del-hojalatero': ['puesto.html', 'el Taller del Hojalatero', ['oficios', 'defensas', 'relojes'], ['Los engranes de la pared giran en cadena y abren un cajoncito secreto.', 'Un pajarito de hojalata canta tres notas y bate las alas.']],

    // ---------- Pueblo Cempasúchil ----------
    'cempasuchil-botica-de-pociones': ['puesto.html', 'la Botica de pociones', ['oficios', 'luces', 'joyas'], ['Una poción cambia de color sola y por dentro se ve girar una flor de cempasúchil.', 'Los frascos tintinean en el estante como si brindaran.']],
    'cempasuchil-casa-chueca': ['juegos.html', 'la Casa Chueca', ['juguetes', 'abrigos', 'relojes'], ['El piso chueco se endereza un instante y deja ver una trampilla.', 'Un cuadro torcido se acomoda solo… y luego se tuerce para el otro lado.']],
    'cempasuchil-dulceria-calaverita': ['puesto.html', 'la Dulcería Calaverita', ['mochilas', 'juguetes'], ['Una calaverita de azúcar te guiña un ojo de papel brillante.', 'Los dulces del mostrador se acomodan solos y forman una flor.']],
    'cempasuchil-mariachi-del-mas-alla': ['juegos.html', 'el Mariachi del Más Allá', ['instrumentos', 'alas'], ['Una trompeta invisible toca la primera nota y todo el mariachi la sigue.', 'Las guitarras colgadas vibran solas con un acorde que pone la piel chinita.']],
    'cempasuchil-observatorio-de-la-luna': ['cielo.html', 'el Observatorio de la Luna', ['guias', 'luces', 'relojes'], ['La luna se asoma entre las nubes y su luz dibuja un camino de pétalos.', 'El telescopio apunta solo a un cráter que tiene forma de corazón.']],
    'cempasuchil-panaderia-calabaza': ['comedor.html?hoja=pan', 'la Panadería Calabaza', ['mochilas', 'oficios', 'abrigos'], ['Del horno sale un pan de muerto con los huesitos acomodados como flecha.', 'El azúcar del pan brilla como escarcha naranja.']],
    'cempasuchil-panteon-de-las-ofrendas': ['donaciones.html', 'el Panteón de las ofrendas', ['luces', 'instrumentos', 'joyas'], ['Las velas de las ofrendas se encienden solas y los pétalos forman un camino.', 'El papel picado ondea sin viento y deja pasar una mariposa naranja.']],
    'cempasuchil-tianguis-de-la-ofrenda': ['puesto.html', 'el Tianguis de la Ofrenda', ['mochilas', 'defensas', 'abrigos'], ['Un puesto que no estaba aparece al fondo; su marchante te saluda y se desvanece.', 'Las flores de un ramo giran todas hacia ti al mismo tiempo.']],

    // ---------- Ciudad Coralina ----------
    'coralina-acuario-de-perlas': ['album.html?hoja=galeria', 'el Acuario de perlas', ['joyas', 'luces', 'mochilas'], ['Una ostra se abre despacio y su perla brilla con tu color favorito.', 'Un banco de pececitos nada en fila y dibuja una espiral.']],
    'coralina-baul-de-las-mareas': ['tiendas.html?hoja=curiosidades', 'el Baúl de las mareas', ['mochilas', 'guias', 'defensas'], ['El baúl cruje, se abre un dedo y deja salir una burbuja con algo adentro.', 'La marea deja en la orilla del baúl una botella con un papelito.']],
    'coralina-biblioteca-coralina': ['biblioteca.html', 'la Biblioteca coralina', ['guias', 'oficios', 'luces'], ['Un libro de coral pasa sus páginas solo y se detiene en un mapa del fondo del mar.', 'Las letras de un pergamino mojado se vuelven a poner en su lugar.']],
    'coralina-caracoles-de-coleccion': ['album.html', 'la sala de los Caracoles de colección', ['instrumentos', 'joyas'], ['Todos los caracoles de la repisa suenan a mar al mismo tiempo.', 'Un caracol gira sobre sí mismo y por dentro brilla como aurora.']],
    'coralina-casitas-de-concha': ['tesoros.html?hoja=botellas', 'las Casitas de concha', ['abrigos', 'juguetes', 'instrumentos'], ['Las conchas de los techos se abren y cierran como si aplaudieran.', 'De una ventanita redonda sale una hilera de burbujas con forma de corazón.']],
    'coralina-fonda-de-las-algas': ['comedor.html?hoja=sopa', 'la Fonda de las algas', ['oficios', 'mochilas'], ['La sopa del día hace un remolino y en el centro flota una estrellita de mar.', 'Las algas del techo se mecen a compás, como si bailaran un vals.']],
    'coralina-refugio-del-arrecife': ['adoptar.html', 'el Refugio del arrecife', ['abrigos', 'alas', 'juguetes'], ['Un caballito de mar da tres vueltas a tu alrededor y se esconde en el coral.', 'Las anémonas se abren todas juntas, como un jardín que despierta.']],
    'coralina-taller-submarino': ['puesto.html', 'el Taller submarino', ['oficios', 'alas', 'relojes'], ['Las burbujas del taller suben en orden y revientan pintando el agua de colores.', 'Una hélice arranca sola y empuja hacia ti un cofrecito cerrado.']],

    // ---------- Isla Draco ----------
    'draco-barrio-de-las-gargolas': ['expediciones.html', 'el Barrio de las Gárgolas', ['defensas', 'alas', 'abrigos'], ['Una gárgola de piedra bosteza, se estira y vuelve a su pose como si nada.', 'Las gárgolas giran la cabeza todas hacia el mismo tejado.']],
    'draco-biblioteca-arcana': ['biblioteca.html', 'la Biblioteca arcana', ['guias', 'oficios', 'luces'], ['Un libro encadenado tira de su cadena y se abre en una página que brilla.', 'Las runas del piso se encienden una tras otra hasta tus pies.']],
    'draco-capilla-de-los-vitrales': ['album.html', 'la Sala de los Vitrales', ['luces', 'joyas', 'instrumentos'], ['El sol atraviesa un vitral y pinta en el piso un dragón que parece moverse.', 'Los colores de los vitrales cambian de lugar como piezas de rompecabezas.']],
    'draco-estudio-del-pintor': ['foto.html?hoja=colorear', 'el Estudio del Pintor', ['oficios', 'juguetes', 'abrigos'], ['Un lienzo en blanco se pinta solo: es tu pieza, con todo y brillo.', 'Los tubos de pintura aprietan una gotita cada uno y forman un arcoíris.']],
    'draco-forja-de-cristales': ['puesto.html', 'la Forja de cristales', ['defensas', 'joyas', 'relojes'], ['El yunque suena solo, clin, clin, y salta una chispa que no quema.', 'Un cristal al rojo vivo se enfría de golpe y queda con forma de escama.']],
    'draco-puerto-de-dirigibles': ['mapa.html', 'el Puerto de dirigibles', ['alas', 'mochilas', 'guias'], ['Un dirigible suelta amarras él solo y da una vuelta de saludo.', 'Las banderas del puerto cambian de dirección y señalan tierra adentro.']],

    // ---------- Villa Dulce ----------
    'dulce-casa-barquillo': ['album.html?hoja=sabores', 'la Casa Barquillo', ['abrigos', 'juguetes', 'mochilas'], ['El techo de barquillo cruje y deja caer una lluvia de chispas de colores.', 'La puerta de galleta se abre sola y huele a recién horneado.']],
    'dulce-castillo-de-azucar': ['juegos.html', 'el Castillo de Azúcar', ['defensas', 'joyas', 'alas'], ['Las torres de azúcar brillan como cristal y una bandera de regaliz ondea sola.', 'El puente levadizo de caramelo baja un poco, como invitando a pasar.']],
    'dulce-fabrica-de-caramelos': ['cocina.html', 'la Fábrica de caramelos', ['oficios', 'relojes', 'mochilas'], ['La banda de caramelos se detiene y uno solo llega hasta ti, envuelto en oro.', 'Las máquinas pitan a coro y sueltan una nube de olor a fresa.']],
    'dulce-heladeria-nube': ['comedor.html', 'la Heladería Nube', ['mochilas', 'abrigos'], ['Una bola de helado flota un momento sobre su cono, ligera como nube.', 'El letrero de sabores parpadea y anuncia: «Sabor sorpresa, solo por hoy».']],
    'dulce-montana-de-gomitas': ['diarias.html?hoja=pinata', 'la Montaña de gomitas', ['juguetes', 'alas'], ['Una gomita rueda desde la cima, rebota tres veces y cae en tu mano.', 'La montaña entera tiembla como gelatina y suelta risitas.']],
    'dulce-museo-de-gelatina': ['comedor.html?hoja=gelatina', 'el Museo de gelatina', ['joyas', 'luces', 'guias'], ['Una gelatina transparente se ilumina y deja ver algo guardado en su centro.', 'Las gelatinas de la vitrina tiemblan al mismo ritmo, como si bailaran.']],
    'dulce-torre-dona': ['records.html?hoja=torneo', 'la Torre Dona', ['relojes', 'juguetes', 'instrumentos'], ['La dona de arriba gira como rueda de la fortuna y deja caer chispitas.', 'El glaseado de la torre cambia de color de abajo hacia arriba.']],
    'dulce-villa-dulce': ['tiendas.html?hoja=pastel', 'la Pastelería de Villa Dulce', ['mochilas', 'oficios', 'luces'], ['Las velitas de la lámpara se encienden solas, una por cada deseo.', 'Un pastelito se parte apenas y deja ver un relleno que brilla.']],

    // ---------- Ciudad de los Héroes ----------
    'heroes-faro-del-puerto': ['mapa.html', 'el Faro del Puerto', ['luces', 'guias', 'alas'], ['El faro da una vuelta de más y su luz se queda un momento sobre ti.', 'Desde lo alto se ve un barco que saluda con una bandera y desaparece.']],
    'heroes-huerto-de-olivos': ['jardin.html', 'el Huerto de olivos', ['oficios', 'mochilas', 'abrigos'], ['Un olivo deja caer una rama con hojas de plata.', 'Las cigarras se callan de golpe y se oye una lira a lo lejos.']],
    'heroes-observatorio-de-las-estrellas': ['cielo.html', 'el Observatorio de las Estrellas', ['guias', 'relojes', 'joyas'], ['Una constelación nueva se enciende: tiene la forma de tu pieza.', 'Las estrellas del techo giran despacio y se detienen formando una corona.']],
    'heroes-palacio-de-los-heroes': ['records.html', 'el Palacio de los Héroes', ['defensas', 'abrigos', 'joyas'], ['Las estatuas de los héroes levantan su lanza a modo de saludo.', 'Un pedestal vacío se ilumina, como esperando a alguien.']],
    'heroes-puerto-viejo': ['puesto.html', 'el Puerto Viejo', ['mochilas', 'alas', 'defensas'], ['Una red sube sola del agua y trae enredada una moneda muy antigua.', 'Las gaviotas del puerto se forman en punta de flecha.']],
    'heroes-templo-de-las-musas': ['biblioteca.html', 'el Templo de las Musas', ['instrumentos', 'guias', 'oficios'], ['Nueve voces cantan una sola nota y las columnas la devuelven como eco.', 'Un rollo de pergamino se desenrolla solo y muestra un verso sin terminar.']],

    // ---------- Oasis Espejismo ----------
    'oasis-bazar-del-oasis': ['puesto.html', 'el Bazar del Oasis', ['mochilas', 'joyas', 'defensas', 'abrigos'], ['Una lámpara de latón echa humo de colores, aunque nadie la frotó.', 'Las telas del bazar se inflan como velas y dejan ver un puesto escondido.']],
    'oasis-caravana-errante': ['tiendas.html', 'la Caravana errante', ['mochilas', 'guias', 'alas', 'relojes'], ['Los camellos de la caravana voltean todos hacia el mismo punto del horizonte.', 'En la arena aparecen huellas que van hacia donde nadie ha caminado.']],
    'oasis-manantial-espejismo': ['fuente.html', 'el Manantial Espejismo', ['joyas', 'luces', 'oficios', 'instrumentos'], ['El agua refleja un cielo de estrellas, aunque es pleno día.', 'Un espejismo tiembla sobre el agua y por un momento se ve una ciudad entera.']],
    'oasis-puente-de-las-palmeras': ['juegos.html', 'el Puente de las Palmeras', ['alas', 'abrigos', 'juguetes', 'defensas'], ['Las palmeras se inclinan una tras otra, como haciendo la ola.', 'Un dátil dorado cae de la palmera más alta justo a tus pies.']],
  };

  // Cómo empieza la historia, según la familia de la pieza. La pieza nunca es quien hace la acción, para que el
  // renglón sirva igual con «tu brújula» que con «tus alas». {tu} y {pieza} se llenan con la que despertó.
  const ARRANQUES = {
    alas: ['Un viento que nadie más siente levanta {tu} {pieza}.', 'Algo hace temblar {tu} {pieza}, como antes de despegar.', 'El aire de aquí reconoce {tu} {pieza} y se arremolina a tu alrededor.'],
    mochilas: ['Algo se mueve dentro de {tu} {pieza}, y tú no guardaste nada ahí.', 'Un peso nuevo aparece de pronto en {tu} {pieza}.', 'Sin que nadie toque {tu} {pieza}, se oye un clic.'],
    abrigos: ['Un calorcito recorre {tu} {pieza}.', 'El aire de aquí mece {tu} {pieza}, como si saludara.', 'Algo tira suavemente de {tu} {pieza}.'],
    luces: ['Una chispa enciende {tu} {pieza} sin que nadie se acerque.', 'Un resplandor nuevo llena {tu} {pieza}.', 'Algo aviva {tu} {pieza} y las sombras se apartan.'],
    guias: ['Algo hace girar {tu} {pieza} hasta que señala un rincón.', 'Una línea brillante se dibuja sobre {tu} {pieza}.', 'Con {tu} {pieza} en la mano, ves algo que antes no estaba.'],
    juguetes: ['Algo le hace cosquillas a {tu} {pieza}.', 'Un brinco sacude {tu} {pieza}: aquí hay ganas de jugar.', 'Alguien invisible le da cuerda a {tu} {pieza}.'],
    instrumentos: ['Una nota sale de {tu} {pieza} sin que nadie toque.', 'El eco de este lugar le responde a {tu} {pieza}.', 'Algo hace sonar {tu} {pieza} muy bajito.'],
    defensas: ['Un brillo recorre {tu} {pieza} de punta a punta.', 'Algo golpea suavecito {tu} {pieza}: toc, toc.', 'El emblema de este lugar se refleja en {tu} {pieza}.'],
    relojes: ['Algo detiene {tu} {pieza} un segundo… y lo echa a andar otra vez.', 'Un tic-tac nuevo suena dentro de {tu} {pieza}.', 'Las horas de este lugar hacen latir {tu} {pieza}.'],
    joyas: ['Un destello cruza {tu} {pieza}.', 'Algo calienta {tu} {pieza} en la palma de tu mano.', 'El brillo de {tu} {pieza} cambia de color.'],
    oficios: ['Algo pone a trabajar {tu} {pieza} sin que tú hagas nada.', 'Un cosquilleo recorre {tu} {pieza}: aquí hay tarea.', 'Con {tu} {pieza} en la mano, notas algo que nadie más ve.'],
  };

  // Las piezas con rincón e historia propios: id → [lugar, lo que pasa].
  const UNICAS = {
    o24_catalejo: ['aurora-mirador-de-auroras', 'Miras por tu catalejo y, detrás de la aurora, aparece una isla que no está en ningún mapa. Saluda con una lucecita y se esconde otra vez.'],
    o24_campanilla: ['arbol', 'Tu campanilla suena sola junto al Gran Árbol y las hojas caen en espiral. Una trae una pista escrita con savia: «Busca donde el agua cuenta las horas».'],
    o24_llave_de_raiz: ['biblioteca', 'Tu llave de raíz tiembla frente a un estante de la Librería. Debajo de la alfombra hay una trampilla, y la llave entra perfecto: adentro huele a tierra mojada y a cuentos viejos.'],
    o24_regadera: ['jardin', 'Tu regadera se llena sola en la Floristería. Riegas una maceta vacía y, en un parpadeo, brota una flor que cambia de color cuando la miras.'],
    o24_paleta_de_pintor: ['pinceles', 'Los colores de tu paleta de pintor se mezclan solos en el Centro de Arte y sale uno que no existía. Pincelito lo bautiza con tu nombre.'],
    libro: ['boutique', 'Tu libro de hechizos se abre solo en la Tienda de Magia, justo en una página en blanco. Poco a poco aparece un hechizo nuevo: sirve para encontrar calcetines perdidos.'],
    o24_mortero_de_piedra: ['farmacia', 'En la Farmacia, tu mortero de piedra muele solo unas hierbas que nadie puso. El Dr. Herbita huele la mezcla y sonríe: «¡La receta de mi abuela!».'],
    o24_monedero: ['banco', 'Tu monedero pesa de pronto en el Banco. Adentro hay una moneda del primer día de Mitopía; Don Oro se quita el sombrero al verla.'],
    o24_sello_de_cera: ['jugadores', 'Tu sello de cera se calienta en el Correo y estampa una carta que nadie escribió. Va dirigida «a quien despierte un tesoro»: o sea, a ti.'],
    o24_tintero_y_pluma: ['noticias', 'En El Heraldo, tu pluma se moja sola en el tintero y escribe el titular de mañana. Don Sabio lo lee, se ríe y lo guarda en secreto.'],
    o24_tetera_de_porcelana: ['cocina', 'Tu tetera de porcelana silba en la Cafetería sin estar en la lumbre. Sirve una taza para cada quien, y todavía le queda té.'],
    o24_escoba_de_paja: ['cempasuchil-casa-chueca', 'Tu escoba de paja barre sola el piso de la Casa Chueca y lo deja derechito… durante tres segundos. Luego todo se tuerce otra vez, y la casa suelta una risita.'],
    o24_trofeo_dorado: ['heroes-palacio-de-los-heroes', 'Tu trofeo dorado brilla en el Palacio de los Héroes y las estatuas le hacen lugar en su fila. Una placa nueva dice: «A quien no se rinde».'],
    o24_bola_de_nieve: ['aurora-grutas-de-hielo', 'Agitas tu bola de nieve en las Grutas de hielo y la gruta entera se llena de copos, como si estuvieras dentro de ella. Cuando se asientan, hay huellas que antes no estaban.'],
    o24_caracola_marina: ['coralina-casitas-de-concha', 'Soplas tu caracola marina frente a las Casitas de concha y todas las ventanas se abren. Los vecinos salen a ver quién llama al mar.'],
    o24_cana_de_pescar: ['coralina-fonda-de-las-algas', 'Tu caña de pescar se dobla en la Fonda de las algas: algo picó en la sopa del día. Es una cuchara de plata, perdida hace cien años.'],
    o24_martillo_de_herrero: ['caldera-taller-del-hojalatero', 'Tu martillo de herrero golpea solo en el Taller del Hojalatero: tres golpes y un pajarito de hojalata echa a volar por la ventana.'],
    o24_mapa_del_tesoro: ['oasis-caravana-errante', 'La equis de tu mapa del tesoro se mueve sola hasta quedar justo bajo tus pies, junto a la Caravana errante. Los camellos ya lo sabían.'],
    o24_pluma_y_sello_del_juez: ['caldera-casa-del-consejo', 'Tu pluma firma sola un pergamino en la Casa del Consejo y el sello cae encima con un golpe seco. Desde hoy es ley: los domingos se desayuna postre.'],
    o24_mapa_de_corteza_que_se_revela: ['arbol', 'Acercas tu mapa de corteza al tronco del Gran Árbol y las líneas se unen con las de la madera. El mapa no enseñaba un camino: enseñaba el Árbol por dentro.'],
  };

  tesoros.ecos = () => ({ LUGARES, ARRANQUES, UNICAS });
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
