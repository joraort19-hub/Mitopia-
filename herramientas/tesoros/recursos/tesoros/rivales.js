// Mitopía · tesoros: las ligas y los rivales del Duelo de tesoros.
//
// Doce tenderos de Mitopía, cuatro por liga (los de la Liga Nacional, que son diez, están en copa/diez.js). De cada uno: su local (la clave es la de su retrato en
// img/tenderos22/), qué tan bien juega (astucia 1 a 3), su tierra y sus familias preferidas, los niveles de las seis
// cartas de su mazo y lo que dice. Sus cartas no están escritas aquí: duelo.js las saca del catálogo con esas
// preferencias, así que un objeto nuevo puede entrar a un mazo sin tocar este archivo.
//
// `peso` es lo más que pueden sumar los niveles de un mazo en esa liga (el tuyo y el del rival); `premio`, los
// Mitopuntos por vencer a cada rival la primera vez; `diario`, los de las demás victorias (las primeras del día); `mazo`,
// cuál de tus mazos se juega ahí: las ligas del mismo peso comparten el suyo.
//
// La dificultad sale de dos cosas: lo que pesa el mazo del rival (en las dos primeras ligas pesan menos que el
// tope, para que quien llena su mazo lleve ventaja) y su astucia. Los niveles de cada mazo se ajustaron jugando
// miles de duelos de prueba: ver «Cómo se midió la dificultad del duelo» en el LEEME de la herramienta.
(function (tesoros) {
  'use strict';

  const LIGAS = [
    { clave: 1, mazo: 1, nombre: 'Liga de la Plaza', peso: 18, premio: 2000, diario: 500 },
    { clave: 2, mazo: 2, nombre: 'Liga de los Talleres', peso: 33, premio: 5000, diario: 1000 },
    { clave: 3, mazo: 3, nombre: 'Liga del Gran Árbol', peso: 48, premio: 10000, diario: 1500 },
  ];

  // Donde juegan Los Diez de la Copa. Está abierta desde el principio y no cuenta para abrir las otras.
  const NACIONAL = { clave: 4, mazo: 2, nombre: 'Liga Nacional', peso: 33, premio: 8000, diario: 1500, ronda: 'semifinal' };

  const RIVALES = [
    {
      clave: 'floristeria', nombre: 'Pétalo', local: 'la Floristería', liga: 1, astucia: 1, tierra: 'isla', familias: ['oficios', 'joyas'],
      niveles: [1, 1, 2, 2, 3, 4],
      saluda: 'Mis cartas huelen a flores recién cortadas. ¿Jugamos?', gana: '¡Florecí! Vuelve cuando quieras, te espero entre las macetas.', pierde: 'Qué bonito juegas. Llévate esto, te lo ganaste.',
    },
    {
      clave: 'panaderia', nombre: 'Pompón Dulce', local: 'la Panadería', liga: 1, astucia: 1, tierra: 'dulce', familias: ['alas', 'mochilas'],
      niveles: [1, 2, 2, 3, 3, 4],
      saluda: 'Entre hornada y hornada me da tiempo para un duelo.', gana: '¡Salió doradito! Otra partida y te invito un pan.', pierde: 'Me ganaste con harina y todo. ¡Bien jugado!',
    },
    {
      clave: 'supermercado', nombre: 'Nutro', local: 'el Supermercado', liga: 1, astucia: 1, tierra: 'oasis', familias: ['mochilas', 'oficios'],
      niveles: [1, 1, 2, 3, 3, 5],
      saluda: 'Tengo de todo en los estantes, hasta un mazo.', gana: '¡Oferta del día: gané yo!', pierde: 'Ni con descuento te gano. Toma tu premio.',
    },
    {
      clave: 'jugueteria', nombre: 'Pogu Peluche', local: 'la Juguetería', liga: 1, astucia: 2, tierra: 'dulce', familias: ['juguetes', 'instrumentos'],
      niveles: [2, 2, 3, 3, 3, 3],
      saluda: '¡Un juego nuevo! Los juguetes y yo te estábamos esperando.', gana: '¡Otra, otra! Jugar contigo es lo mejor del día.', pierde: '¡Qué partidaza! Mis peluches te aplauden.',
    },
    {
      clave: 'arte', nombre: 'Pincelito', local: 'el Centro de Arte', liga: 2, astucia: 2, tierra: 'cempasuchil', familias: ['oficios', 'luces'],
      niveles: [3, 4, 5, 5, 6, 7],
      saluda: 'Cada carta es un color. A ver qué cuadro pintamos.', gana: 'Me quedó una obra maestra. ¿Otro lienzo?', pierde: 'Tu jugada fue puro arte. La voy a pintar.',
    },
    {
      clave: 'farmacia', nombre: 'Dr. Herbita', local: 'la Farmacia', liga: 2, astucia: 2, tierra: 'isla', familias: ['oficios', 'abrigos'],
      niveles: [4, 4, 5, 5, 6, 7],
      saluda: 'Te receto un duelo: una carta cada ronda.', gana: 'Diagnóstico: te falta práctica. Vuelve mañana.', pierde: 'Estás en plena forma. No hay remedio contra tu mazo.',
    },
    {
      clave: 'cafeteria', nombre: 'Misha', local: 'la Cafetería', liga: 2, astucia: 2, tierra: 'aurora', familias: ['instrumentos', 'abrigos'],
      niveles: [4, 5, 5, 6, 6, 6],
      saluda: 'Siéntate, el chocolate está caliente y las cartas barajadas.', gana: 'Gané antes de que se enfriara la taza.', pierde: 'Bien jugado. La casa invita.',
    },
    {
      clave: 'piscina', nombre: 'Aria', local: 'la Poza de los Tintes', liga: 2, astucia: 3, tierra: 'coralina', familias: ['alas', 'joyas'],
      niveles: [2, 3, 5, 6, 6, 8],
      saluda: 'El agua me dice qué carta vas a jugar. Casi siempre.', gana: 'Te llevó la corriente. Inténtalo otra vez.', pierde: 'Nadaste contra la corriente y llegaste. ¡Bravo!',
    },
    {
      clave: 'bazar', nombre: 'Kiko', local: 'el Bazar', liga: 3, astucia: 2, tierra: 'oasis', familias: ['guias', 'mochilas'],
      niveles: [6, 7, 8, 8, 9, 10],
      saluda: 'Traigo cartas de los nueve rincones. Ninguna se parece a otra.', gana: 'Otro tesoro para mi colección de victorias.', pierde: '¡Qué hallazgo de jugada! Esa no la tenía en el Bazar.',
    },
    {
      clave: 'subastas', nombre: 'Barnaby', local: 'la Casa de Subastas', liga: 3, astucia: 3, tierra: 'caldera', familias: ['relojes', 'joyas', 'defensas'],
      niveles: [6, 7, 7, 8, 9, 9],
      saluda: '¿Quién da más? Abro el duelo con mi mejor pieza.', gana: 'A la una, a las dos… ¡adjudicado para mí!', pierde: 'Vendido a quien mejor jugó. Felicidades.',
    },
    {
      clave: 'banco', nombre: 'Don Oro', local: 'el Banco', liga: 3, astucia: 3, tierra: 'heroes', familias: ['defensas', 'mochilas'],
      niveles: [4, 6, 8, 9, 10, 11],
      saluda: 'Mis cartas están bien guardadas. A ver si abres la bóveda.', gana: 'Cuentas claras: esta ronda es mía.', pierde: 'Abriste la bóveda. Lo que hay dentro es tuyo.',
    },
    {
      clave: 'centro', nombre: 'Don Sabio', local: 'el Gran Árbol', liga: 3, astucia: 3, tierra: 'draco', familias: ['guias', 'luces', 'oficios'],
      niveles: [6, 7, 8, 8, 9, 10],
      saluda: 'He leído todos los duelos que se han jugado. Este todavía no.', gana: 'Así está escrito. Pero los libros también se reescriben.', pierde: 'Hoy aprendí algo nuevo. Eso no me pasa seguido.',
      pista: '¿Que quién jugó el primer duelo? Mira nada más qué tarde se hizo. ¿Ya probaste el pan de la plaza?',
    },
  ];

  tesoros.rivales = () => ({ LIGAS, NACIONAL, RIVALES });
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
