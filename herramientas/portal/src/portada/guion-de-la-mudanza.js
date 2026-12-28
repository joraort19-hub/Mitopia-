/* El guion de la mudanza de tu Mitpet: qué pasa en cada paso, qué dice y el regalo del final. */
export const MUDANZA = {
  /* El regalo del final, su primer objeto con función. Con los tesoros en el sitio (los accesorios ya sirven para
     algo) es una mochila para la maleta de su primera expedición; mientras no estén, un mueble para su Cuarto. */
  REGALOS: {
    mochila: {
      objeto: 'acc:e24_hoja_menta',
      nombre: 'Mochila con hoja color menta',
      llego: 'su primera mochila de viaje',
      uso: 'Métela en la maleta de su primera expedición: con ella vuelve con más Mitopuntos.',
      pagina: 'expediciones.html',
      lugar: 'expediciones',
      boton: 'Preparar su expedición',
    },
    mueble: {
      objeto: 'm24_baul_de_viaje',
      nombre: 'Baúl de viaje',
      llego: 'su primer mueble',
      uso: 'Está guardado en su Cuarto: sácalo de la Mueblería y elige dónde va.',
      pagina: 'cuarto.html',
      lugar: 'cuarto',
      boton: 'Ir a su Cuarto',
    },
  },
  /* Páginas donde la mudanza no se asoma: ahí se está en otra cosa. */
  SIN_TARJETA: ['entrar', 'mando', 'juego'],
  /* Los seis pasos, en orden (el mismo de siempre: adoptar, comer, visitar, jugar, girar la rueda y una misión).
     lugares: tipos de página donde el paso ocurre. gesto y festejo: la cara del Mitpet antes y después. */
  PASOS: [
    {
      titulo: 'Recoge a tu Mitpet en el Refugio',
      pagina: 'adoptar.html',
      boton: 'Ir al Refugio',
      lugares: ['adoptar'],
      cuenta: 'En el Refugio hay Mitpets que todavía no tienen casa. Elige al tuyo: hoy mismo se muda contigo.',
      pide: '',
      gesto: 'happy',
      logro: '¡Ya tengo casa! Gracias por elegirme.',
      festejo: 'love',
    },
    {
      titulo: 'Su primera comida en casa',
      pagina: 'mochila.html',
      boton: 'Abrir la mochila',
      lugares: ['mochila'],
      cuenta:
        'Abre tu mochila y dale algo de comer. Si se acaba, cada tienda de comida vende lo suyo: la fruta está en el Supermercado y el pan, en la Panadería.',
      pide: 'Vengo con hambre del viaje… ¿hay algo rico en la mochila?',
      gesto: 'eat',
      logro: '¡Qué rico! Ya me siento en casa.',
      festejo: 'happy',
    },
    {
      titulo: 'Conozcan el vecindario',
      pagina: 'mapa.html',
      boton: 'Ver el mapa',
      lugares: ['mapa', 'isla', 'ciudad'],
      cuenta: 'Desde el mapa se viaja a las 9 tierras. Cada día que visitan una, encuentran una estampa para su álbum.',
      pide: '¿Qué hay más allá del Gran Árbol? ¡Llévame a conocer una tierra!',
      gesto: 'surprised',
      logro: '¡Cuánto mundo! Ya tenemos nuestra primera estampa.',
      festejo: 'proud',
    },
    {
      titulo: 'Jueguen su primera partida',
      pagina: 'juegos.html',
      boton: 'Ir a los juegos',
      lugares: ['juegos'],
      cuenta: 'En el Salón de juegos hay 27 juegos, tres por tierra. Los puntos que hagan se vuelven Mitopuntos.',
      pide: 'Ya desempaqué. ¿Jugamos una partida?',
      gesto: 'naughty',
      logro: '¡Otra, otra! Jugar contigo es lo mejor.',
      festejo: 'happy',
    },
    {
      titulo: 'El regalo de bienvenida del Gran Árbol',
      pagina: 'rueda.html',
      boton: 'Girar la rueda',
      lugares: ['rueda'],
      cuenta: 'Cada rueda de la suerte da tres vueltas gratis al día. Gira la del Gran Árbol y vean qué les toca.',
      pide: 'Dicen que el Gran Árbol recibe a los vecinos nuevos con una vuelta de la suerte.',
      gesto: 'focus',
      logro: '¡Nos tocó premio de bienvenida!',
      festejo: 'surprised',
    },
    {
      titulo: 'Su primer encargo del día',
      pagina: 'misiones.html',
      boton: 'Ver las misiones',
      lugares: ['misiones'],
      cuenta: 'Cada día hay tres misiones nuevas. Cumplan una; con las tres se abre el cofre del día.',
      pide: 'Ya somos vecinos: nos toca nuestro primer encargo.',
      gesto: 'proud',
      logro: '¡Misión cumplida! Hacemos buen equipo.',
      festejo: 'love',
    },
  ],
};
