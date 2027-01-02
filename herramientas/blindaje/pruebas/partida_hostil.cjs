// Una partida llena de HTML ajeno: cada texto que el portal guarda o lee trae una etiqueta que, si se vuelve parte de la página, se nota.
// Así se ve lo que escribiría alguien que edita su propia partida o manda datos raros a la de otra persona.
const { cuentaDePrueba } = require('../../juegos3d/prueba/arnes.cjs');

/** Cierra comillas de los dos tipos y deja una imagen marcada. */
const AJENO = `"'><img data-ajeno src="x">`;
const VIEJO = ['mitopia_inp', 'mitopia_vit', 'mitopia_perf', 'mitopia_arte_idx3'];     // memorias que solo estorban aquí

const conAjeno = (texto) => texto + AJENO;
const claveAjena = (valor) => ({ [conAjeno('x')]: valor });

const criaturaHostil = (mitpet, lugar) => ({
  ...mitpet, name: conAjeno(`P${lugar}`), persona: lugar ? mitpet.persona : conAjeno('x'), mision: conAjeno('m'), amuleto: conAjeno('a'),
  sueno: { t: AJENO, o: AJENO }, favVista: AJENO, gustosVistos: [AJENO], pin: AJENO, tinte: AJENO,
});

const tiendaHostil = () => ({
  nombre: conAjeno('T'), desc: conAjeno('D'), lema: conAjeno('L'), saludo: conAjeno('S'), tendero: conAjeno('x'), tierra: 'isla',
  diseno: conAjeno('x'), forma: AJENO, escena: AJENO, pagina: AJENO, ampliaciones: 1, caja: 500, ultima: Date.now() - 9e6,
  stock: [{ t: 'com', id: 'manzana', n: 2, p: 100 }, { t: 'com', id: conAjeno('z'), n: 2, p: 100 }],
  ventas: [{ t: Date.now(), q: AJENO, id: 'manzana', p: 5, n: AJENO, quien: AJENO }, [Date.now(), AJENO, 5, AJENO]],
});

const avanceHostil = (avance) => ({
  ...avance, avatar: conAjeno('x'), marco: conAjeno('x'), emblema: conAjeno('x'), marcos: claveAjena(1), listones: [AJENO],
  diario: [['2027-01-01', [conAjeno('Frase ')]], [conAjeno('x'), [AJENO]]], records: { dados: { p: 5, t: 1 }, ...claveAjena({ p: 9, t: 1 }) },
  recordsTalento: claveAjena({ p: 9, t: 1, x: AJENO }), logros: { primera: 1797122236718, ...claveAjena(1) }, megusta: claveAjena(1),
  recetas: claveAjena(1), estampas: claveAjena(1), personajes: claveAjena(1), discos: [AJENO], amigos: [AJENO, { nick: AJENO, n: AJENO }],
  ult: { k: 'adoptar', t: Date.now(), txt: AJENO }, ultPincel: AJENO, conoce: claveAjena(1), secretos: claveAjena(1), lugares: claveAjena(1),
  jardin: [], compras: claveAjena(1), copa: { t: AJENO }, tesoros: claveAjena({ nombre: AJENO }), mapa: AJENO, cosas: [AJENO], log: [AJENO],
  rincones: { x: AJENO }, vitrina: [AJENO, 'o24_sombrero_de_paja'], encargos: { t: AJENO },
});

/** El estado guardado del navegador de alguien con esa partida, su nombre y sus preferencias. */
function partidaHostil() {
  const estado = cuentaDePrueba();
  const guardado = new Map(estado.origins[0].localStorage.map(({ name, value }) => [name, value]));
  const lee = (clave) => JSON.parse(guardado.get(clave));
  const cuentas = lee('mitopia_cuentas'), [cuenta] = Object.keys(cuentas), clave = `mitopia_v1:${cuenta}`;
  const { _f: firma, partes, ...nucleo } = lee(clave), { _f: otra, ...suyos } = lee(`${clave}:pets`);
  const partida = {
    ...nucleo, ...suyos, coins: 900000, level: 30, xp: 50, companera: 0, pets: suyos.pets.map(criaturaHostil),
    owned: ['o24_sombrero_de_paja', 'o24_cetro_del_soberano_solar', conAjeno('z')], galeria: ['o24_sombrero_de_paja', conAjeno('z')],
    inv: { manzana: 3, taco: 1, ...claveAjena(2) }, brushes: { marmol: 1, ...claveAjena(1) }, cajaFuerte: { manzana: 2, ...claveAjena(2) },
    tienda: tiendaHostil(), banco: { boveda: 1000, libro: [[Date.now(), conAjeno('x'), 100], { t: Date.now(), q: AJENO, n: 5, txt: AJENO }] },
    tierras: { draco: 1, ...claveAjena(2) }, fiesta: AJENO, ultimaAventura: AJENO, clasico: avanceHostil(nucleo.clasico),
  };
  cuentas[cuenta].nick = conAjeno('N');
  for (const nombre of guardado.keys()) if (VIEJO.includes(nombre) || nombre.startsWith('mitopia_v1')) guardado.delete(nombre);
  guardado.set(clave, JSON.stringify(partida));
  guardado.set('mitopia_cuentas', JSON.stringify(cuentas));
  guardado.set('mitopia_pref', JSON.stringify({ letra: conAjeno('x'), piel: conAjeno('x'), noche: AJENO, cursor: AJENO }));
  guardado.set('mitopia_ajustes', JSON.stringify({ aviso: AJENO }));
  estado.origins[0].localStorage = [...guardado].map(([name, value]) => ({ name, value }));
  return estado;
}

module.exports = { AJENO, partidaHostil };
