/* Las pociones: que cada una haga lo que dice, que no se desperdicie y que la tira de cada página ofrezca las que sirven. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import AGUAS from '../src/datos/aguas.json' with { type: 'json' };
import PERSONAJES from '../src/datos/personajes.json' with { type: 'json' };
import POCIONES from '../src/datos/pociones.json' with { type: 'json' };
import { PARTES } from '../src/partida/almacen.js';
import { cajaDelFrasco, cajaDelPersonaje, loQueSeToca, loQueTapa } from './en-el-mapa.mjs';
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

ponLaPagina();
const BOTICA = await import('../src/pociones/en-el-mundo.js');

const HORA = 3600000;
const DE_LA_HERRAMIENTA = JSON.parse(
  readFileSync(new URL('../../pociones/datos/pociones.json', import.meta.url), 'utf8'),
);

/* jsdom no dibuja en lienzos: el confeti de un premio se queja de eso. */
const SIN_LIENZO = /reading 'clearRect'/;

const dia = fecha => `${fecha.getFullYear()}-${fecha.getMonth() + 1}-${fecha.getDate()}`;
const HOY = dia(new Date());
const mitpet = mas => ({
  name: 'Nube',
  species: 'pompon',
  persona: 'dulce',
  born: Date.now() - 20 * 24 * HORA,
  growth: 300,
  vin: 0,
  vinN: 0,
  needs: { h: 40, e: 40, f: 40, l: 40 },
  ...mas,
});
const guardada = ventana => {
  const parte = cual => JSON.parse(ventana.localStorage.getItem(`mitopia_v1:cuenta-de-prueba${cual}`) || '{}');
  return Object.assign(parte(''), ...Object.keys(PARTES).map(cual => parte(`:${cual}`)));
};

async function abre(t, direccion, { clasico = {}, pets = [mitpet()], dosis = {}, ...mas } = {}) {
  const pociones = { ...clasico.pociones, dosis };
  const { ventana, errores } = await abreUnaPagina(t, direccion, {
    partida: { pets, active: 0, coins: 100000, ...mas, clasico: { ...clasico, pociones } },
    vieneDe: 'https://mitopia.test/mochila.html',
  });
  assert.deepEqual(
    errores.filter(error => !SIN_LIENZO.test(error)),
    [],
  );
  const direccionFinal = new URL(ventana.location.href).searchParams;
  return {
    ventana,
    partida: guardada(ventana),
    dice: direccionFinal.get('aviso') || ventana.document.querySelector('.aviso, .avisos236')?.textContent || '',
  };
}

/* Toma una dosis de la poción y devuelve la partida que quedó y lo que se dijo. */
function toma(t, id, { con = '', pagina = 'mochila.html', ...estado } = {}) {
  return abre(t, `${pagina}?accion=pocion&poc=${id}${con}`, { dosis: { [id]: [0] }, ...estado });
}

/* La toma, y revisa que se haya gastado la dosis… */
async function hace(t, id, estado) {
  const toda = await toma(t, id, estado);
  assert.ok(!toda.partida.clasico.pociones.dosis[id], `${id} no se tomó: ${toda.dice}`);
  assert.deepEqual(toda.partida.clasico.pociones.usos.l, [id]);
  return { ...toda, clasico: toda.partida.clasico, suyo: toda.partida.pets[0] };
}

/* …o que se haya quedado en el frasco porque se iba a desperdiciar. */
async function seGuarda(t, id, estado) {
  const { partida, dice } = await toma(t, id, estado);
  assert.equal((partida.clasico.pociones.dosis[id] || []).length, 1, `${id} se desperdició: ${dice}`);
}

const activa = ({ clasico }, clase) => clasico.pociones.activas[clase].p;
const alCien = { h: 100, e: 100, f: 100, l: 100 };

test('la tabla del portal es la de la herramienta', () => {
  assert.equal(DE_LA_HERRAMIENTA.length, 50);
  for (const una of DE_LA_HERRAMIENTA)
    for (const parte in POCIONES[una.id]) assert.deepEqual(POCIONES[una.id][parte], una[parte], `${una.id}.${parte}`);
});

test('remedios: suben sus barras al momento y las cuidan mientras duran', async t => {
  const con = '&i=0';
  assert.deepEqual((await hace(t, 'raiz', { con })).suyo.needs, { h: 80, e: 80, f: 80, l: 80 });
  await seGuarda(t, 'raiz', { con, pets: [mitpet({ needs: alCien })] });
  for (const [id, barra] of [
    ['abrigo', 'e'],
    ['bano', 'l'],
    ['risa', 'f'],
    ['copa', 'h'],
  ]) {
    const { suyo } = await hace(t, id, { con });
    assert.equal(suyo.needs[barra], 100, id);
    assert.equal(suyo.pocion.remedio.p, id);
    assert.equal(suyo.pocion.remedio.hasta - suyo.pocion.remedio.desde, POCIONES[id].dura * HORA, id);
  }
  assert.deepEqual((await hace(t, 'escama', { con })).suyo.needs, { h: 50, e: 50, f: 50, l: 50 });
  assert.equal((await hace(t, 'cuerda', { con })).suyo.pocion.remedio.p, 'cuerda');
  assert.equal((await hace(t, 'arena', { con })).suyo.pocion.remedio.p, 'arena');
  const { partida } = await hace(t, 'ofrenda', { pets: [mitpet(), mitpet({ name: 'Pico' })] });
  assert.deepEqual(
    partida.pets.map(({ needs }) => needs.h),
    [80, 80],
  );
});

test('una dosis bien medida dura más, y se usa primero la mejor', async t => {
  const { suyo, partida } = await toma(t, 'bano', { con: '&i=0', dosis: { bano: [0, 35, 20] } }).then(toda => ({
    ...toda,
    suyo: toda.partida.pets[0],
  }));
  assert.deepEqual(partida.clasico.pociones.dosis.bano, [0, 20]);
  assert.equal(suyo.pocion.remedio.hasta - suyo.pocion.remedio.desde, Math.round(24 * HORA * 1.35));
});

test('Cuerda Nueva dobla los cuidados', async t => {
  const conCuerda = mitpet({ pocion: { remedio: { p: 'cuerda', desde: Date.now(), hasta: Date.now() + HORA } } });
  const cuida = async pets =>
    (await abre(t, 'criatura.html?accion=cuidar&tipo=acariciar&i=0', { pets })).partida.pets[0];
  const [solo, doble] = [await cuida([mitpet()]), await cuida([conCuerda])];
  assert.equal(doble.needs.f - 40, 2 * (solo.needs.f - 40));
});

test('filtros de amistad', async t => {
  const con = '&i=0';
  const carta = await hace(t, 'carta');
  assert.equal(carta.clasico.m237.cartas.length > 0, true);
  const norte = await hace(t, 'norte', { con });
  assert.match(norte.dice, /favorita/);
  await seGuarda(t, 'norte', { con, pets: [mitpet({ vin: 5000, vinN: 5 })] });
  assert.equal((await hace(t, 'chispa', { con })).suyo.pocion.filtro.p, 'chispa');
  await seGuarda(t, 'chispa', { con, pets: [mitpet({ vin: 5000, vinN: 5 })] });
  await seGuarda(t, 'brazo', { con });
  const perla = await hace(t, 'perla', { con: '&i=0&j=1', pets: [mitpet(), mitpet({ name: 'Pico' })] });
  assert.deepEqual(
    perla.partida.pets.map(({ vin }) => vin),
    [10, 10],
  );
  await seGuarda(t, 'perla', { con: '&i=0&j=0', pets: [mitpet(), mitpet({ name: 'Pico' })] });
  assert.equal((await hace(t, 'serenata', { con })).suyo.pocion.filtro.p, 'serenata');
  assert.equal((await hace(t, 'sabor', { con })).suyo.pocion.filtro.p, 'sabor');
  await seGuarda(t, 'sueno', { con, owned: [] });
  const suenos = await hace(t, 'sueno', { con, owned: ['o24_pocion_magica'] });
  assert.equal(suenos.suyo.sueno.id, 'o24_pocion_magica');
  await seGuarda(t, 'genio', { con: '&i=0&t=inventado' });
});

test('Genio Prestado cambia el talento por un día, pero no por el que ya tiene', async t => {
  const { ventana } = await abre(t, 'criatura.html');
  const suyo = ventana.document.querySelector('.tal-ficha').textContent;
  assert.ok(suyo);
  const TALENTOS = JSON.parse(readFileSync(new URL('../../juegos3d/src/datos/talentos.json', import.meta.url), 'utf8'));
  const propio = TALENTOS.especies.pompon;
  const otro = Object.keys(TALENTOS.talentos).find(clave => clave !== propio);
  await seGuarda(t, 'genio', { con: `&i=0&t=${propio}` });
  const { suyo: conGenio } = await hace(t, 'genio', { con: `&i=0&t=${otro}` });
  assert.equal(conGenio.pocion.filtro.t, otro);
  const pagina = await abre(t, 'criatura.html', { pets: [conGenio] });
  assert.match(pagina.ventana.document.querySelector('.tal-ficha').textContent, /gracias a Genio Prestado/);
});

test('tónicos de viaje', async t => {
  assert.equal(activa(await hace(t, 'bolsillo'), 'tonico'), 'bolsillo');
  assert.equal(activa(await hace(t, 'petalos'), 'tonico'), 'petalos');
  assert.equal(activa(await hace(t, 'rumbo'), 'tonico'), 'rumbo');
  assert.equal(activa(await hace(t, 'capa'), 'tonico'), 'capa');
  await seGuarda(t, 'vuelta');
  const vuelta = await hace(t, 'vuelta', { clasico: { m237: { hz: {}, expD: { d: HOY, n: 3 } } } });
  assert.equal(vuelta.clasico.m237.expD.n, 2);
  await seGuarda(t, 'vapor', { con: '&i=0' });
  const deViaje = mitpet({
    exp: {
      tie: 'aurora',
      dur: 'paseo',
      ini: Date.now(),
      fin: Date.now() + HORA,
      mp: 500,
      com: [],
      est: false,
      acc: false,
    },
  });
  const vapor = await hace(t, 'vapor', { con: '&i=0', pets: [deViaje] });
  assert.ok(!vapor.suyo.exp || vapor.suyo.exp.fin <= Date.now());
  const caracola = await hace(t, 'caracola', { con: '&t=draco' });
  assert.match(caracola.dice, /Draco/);
  const eclipse = await hace(t, 'eclipse', { con: '&t=dulce' });
  assert.equal(eclipse.clasico.pociones.activas.tonico.t, 'dulce');
  await seGuarda(t, 'siesta');
  const siesta = await hace(t, 'siesta', {
    clasico: { tesoros: { descanso: { o24_pocion_magica: Date.now() + HORA } } },
    owned: ['o24_pocion_magica'],
  });
  assert.deepEqual(siesta.clasico.tesoros.descanso, {});
});

test('brebajes de oficio', async t => {
  const pagina = await hace(t, 'pagina');
  assert.equal(Object.keys(pagina.clasico.recetas).length, 1);
  await seGuarda(t, 'reparto', { con: '&t=inventada' });
  await hace(t, 'reparto', { con: '&t=farmacia' });
  const kiko = await hace(t, 'kiko');
  assert.ok(kiko.clasico.pociones.kiko.l.length > 0);
  assert.equal(activa(await hace(t, 'trueque'), 'brebaje'), 'trueque');
  assert.equal(activa(await hace(t, 'marchante'), 'brebaje'), 'marchante');
  await seGuarda(t, 'nido');
  const banco = { boveda: 200000, interesClasico: HOY };
  const nido = await hace(t, 'nido', { banco });
  assert.ok(nido.partida.banco.boveda > banco.boveda, nido.dice);
  await seGuarda(t, 'rebanada', { con: '&t=omelette' });
  const rebanada = await hace(t, 'rebanada', {
    con: '&t=omelette',
    clasico: { platosDia: { [HOY]: { omelette: 1 } } },
  });
  assert.ok(!rebanada.clasico.platosDia[HOY].omelette);
  await seGuarda(t, 'huerto');
  const huerto = await hace(t, 'huerto', { clasico: { jardin: [{ t: Date.now(), s: 1 }, null, null] } });
  assert.ok(huerto.clasico.jardin[0].t <= Date.now() - 48 * HORA);
  await seGuarda(t, 'caravana');
});

test('esencias de sorpresa', async t => {
  await seGuarda(t, 'savia');
  const savia = await hace(t, 'savia', { clasico: { explora: { [HOY]: { 'isla:fruto': 1 } } } });
  assert.ok(!savia.clasico.explora[HOY]['isla:fruto']);
  await seGuarda(t, 'mono');
  assert.equal((await hace(t, 'mono', { clasico: { regalo: HOY } })).clasico.regalo, '');
  assert.equal((await hace(t, 'ficha')).clasico.pociones.activas.esencia.quedan, 3);
  assert.equal(activa(await hace(t, 'anzuelo'), 'esencia'), 'anzuelo');
  const antifaz = await hace(t, 'antifaz').then(({ clasico }) => clasico.pociones.activas.esencia);
  assert.ok(Math.abs(antifaz.hasta - antifaz.desde - 10 * 60000) < 1000);
  const { ventana } = await abre(t, 'misiones.html');
  const [mision] = [...ventana.document.querySelectorAll('#misiones-dyn li, .mision')];
  assert.ok(mision);
  await hace(t, 'vuelo', { con: '&t=0' });
  await seGuarda(t, 'vuelo', { con: '&t=9' });
  await seGuarda(t, 'palo');
  assert.ok(!(await hace(t, 'palo', { clasico: { premios: { [HOY]: { pinata: 1 } } } })).clasico.premios[HOY].pinata);
  await seGuarda(t, 'fanfarria');
  const duelo = { dia: HOY, pagados: 3, vencidos: {} };
  assert.equal((await hace(t, 'fanfarria', { clasico: { tesoros: { duelo } } })).clasico.tesoros.duelo.pagados, 2);
  await seGuarda(t, 'reflejo');
});

test('grandes elixires', async t => {
  const jardin = [{ t: Date.now(), s: 1 }, null, null];
  const semilla = await hace(t, 'semilla', { clasico: { jardin } });
  assert.ok(semilla.clasico.jardin[0].t <= Date.now() - 23 * HORA);
  assert.equal(activa(await hace(t, 'estrella'), 'elixir'), 'estrella');
  assert.equal(activa(await hace(t, 'estandarte'), 'elixir'), 'estandarte');
  const reloj = await hace(t, 'reloj');
  assert.deepEqual(reloj.suyo.needs, { h: 70, e: 70, f: 70, l: 70 });
  const corazon = await hace(t, 'corazon', { con: '&i=0' });
  assert.equal(corazon.suyo.vinN, 1);
  await seGuarda(t, 'corazon', {
    con: '&i=0',
    pets: [corazon.suyo],
    clasico: { pociones: { corazones: [corazon.suyo.born] } },
  });
});

test('una dosis de cada una al día y, si otra de su clase hace efecto, pide confirmar el cambio', async t => {
  await seGuarda(t, 'raiz', { con: '&i=0', clasico: { pociones: { usos: { d: HOY, l: ['raiz'] } } } });
  const conCapa = { pociones: { activas: { tonico: { p: 'capa', desde: Date.now(), hasta: Date.now() + 5 * HORA } } } };
  await seGuarda(t, 'eclipse', { con: '&t=dulce', clasico: conCapa });
  assert.equal(activa(await hace(t, 'eclipse', { con: '&t=dulce&cambia=1', clasico: conCapa }), 'tonico'), 'eclipse');
  const inventada = await toma(t, 'inventada');
  assert.match(inventada.dice, /no existe/);
  const sinDosis = await toma(t, 'raiz', { con: '&i=0', dosis: {} });
  assert.match(sinDosis.dice, /No te queda/);
});

const mapaDe = tierra => (tierra === 'isla' ? 'isla.html' : `ciudad-${tierra}.html`);

test('el agua brota donde no tapa un letrero, ni casi todo un edificio, ni a un personaje', () => {
  Object.entries(AGUAS).forEach(([tierra, lugar]) => {
    const { zonas, ...medidas } = loQueSeToca(mapaDe(tierra));
    const frasco = cajaDelFrasco(lugar, medidas);
    const personajes = PERSONAJES[tierra].map(quien => ({ alt: quien.id, caja: cajaDelPersonaje(quien, medidas) }));
    [...zonas, ...personajes].forEach(({ alt, letrero, caja }) => {
      const tapa = loQueTapa(frasco, caja);
      assert.ok(tapa <= (letrero === false ? 0.2 : 0), `${tierra}: tapa ${Math.round(tapa * 100)} % de ${alt}`);
    });
  });
});

test('cada tierra da un frasco de agua al día, hasta cinco', async t => {
  for (const tierra in AGUAS) {
    const pagina = mapaDe(tierra);
    const antes = await abre(t, pagina);
    assert.equal(antes.ventana.document.querySelectorAll('.agua-mapa').length, 1, tierra);
    const { partida, ventana } = await abre(t, `${pagina}?accion=agua`);
    assert.deepEqual(partida.clasico.pociones.aguas, { [tierra]: { n: 1, d: HOY } });
    assert.equal(ventana.document.querySelectorAll('.agua-mapa').length, 0, tierra);
  }
  const lleno = { pociones: { aguas: { isla: { n: 5, d: 'ayer' } } } };
  assert.equal((await abre(t, 'isla.html?accion=agua', { clasico: lleno })).partida.clasico.pociones.aguas.isla.n, 5);
  assert.deepEqual((await abre(t, 'banco.html?accion=agua')).partida.clasico.pociones.aguas, undefined);
});

test('abrir una página no escribe nada de las pociones', async t => {
  for (const pagina of ['isla.html', 'criatura.html', 'jardin.html', 'index.html']) {
    const { partida } = await abre(t, pagina, { dosis: { raiz: [0], huerto: [0] } });
    assert.deepEqual(partida.clasico.pociones, { dosis: { raiz: [0], huerto: [0] } }, pagina);
  }
});

test('la tira ofrece las que ahora sirven aquí, y solo esas', async t => {
  const enLaTira = async (pagina, estado) => {
    const { ventana } = await abre(t, pagina, estado);
    return [...ventana.document.querySelectorAll('.poc-tira .poc-ficha')].map(ficha => ficha.getAttribute('href'));
  };
  const dosis = { raiz: [0], bano: [0], capa: [0], huerto: [0] };
  const deCriatura = await enLaTira('criatura.html', { dosis });
  assert.equal(deCriatura.length, 2);
  assert.match(deCriatura[0], /^criatura\.html\?accion=pocion&poc=raiz&i=0$/);
  assert.equal((await enLaTira('ciudad-draco.html', { dosis })).length, 1);
  assert.equal((await enLaTira('jardin.html', { dosis })).length, 0);
  assert.equal((await enLaTira('banco.html', { dosis })).length, 0);
  const pets = [mitpet({ pocion: { remedio: { p: 'bano', desde: Date.now(), hasta: Date.now() + HORA } } })];
  const conBano = await enLaTira('criatura.html', { dosis, pets });
  assert.equal(conBano[0], 'botiquin.html?ver=bano');
});

/* ------------------------------------------------------------ mientras hacen efecto */

const encendida = (clase, p, mas) => ({
  pociones: { activas: { [clase]: { p, desde: Date.now(), hasta: Date.now() + 5 * HORA, ...mas } } },
});

test('la próxima expedición sale con lo que le toca, y el tónico de un viaje se gasta', async t => {
  const sale = async clasico =>
    (await abre(t, 'expediciones.html?accion=expedicion&i=0&tierra=aurora&dur=paseo', { clasico })).partida;
  const conBolsillo = await sale(encendida('tonico', 'bolsillo'));
  const { com } = conBolsillo.pets[0].exp;
  assert.ok(com.length > 1 && com.length % 2 === 0);
  assert.deepEqual(com.slice(0, com.length / 2), com.slice(com.length / 2));
  assert.ok(!conBolsillo.clasico.pociones.activas.tonico);
  assert.equal((await sale(encendida('tonico', 'petalos'))).pets[0].exp.est, true);
  assert.equal((await sale(encendida('tonico', 'rumbo'))).pets[0].exp.acc, true);
  const conEstrella = await sale(encendida('elixir', 'estrella'));
  assert.equal(conEstrella.pets[0].exp.est, true);
  assert.equal(conEstrella.clasico.pociones.activas.elixir.p, 'estrella');
  const albumDeAurora = { estampas: { aurora: [0, 1, 2, 3] } };
  const sinEstampas = await sale({ ...encendida('tonico', 'petalos'), ...albumDeAurora });
  assert.equal(sinEstampas.clasico.pociones.activas.tonico.p, 'petalos', 'espera a una tierra donde falte');
});

test('Pásele, Marchante cobra la mitad una vez, y con una rebaja que tiene tope', async t => {
  const { ventana } = await abre(t, 'mercado.html');
  const { reglas } = ventana.MITOPIA_SURTIDO;
  const id = Object.keys(ventana.MDAT.com).find(cual => !reglas.impide('mercado', 'com', cual));
  const precio = reglas.precio('com', id);
  const compra = await abre(t, `mercado.html?accion=comprar&t=com&id=${id}&tienda=mercado`, {
    clasico: encendida('brebaje', 'marchante'),
  });
  assert.equal(compra.partida.inv[id], 1);
  assert.match(compra.dice, /te ahorró/);
  assert.ok(!compra.partida.clasico.pociones.activas.brebaje);
  assert.ok(compra.partida.coins >= 100000 - Math.ceil(precio / 2));
});

test('la capa dobla la fama y el eclipse pone la hora dorada en su tierra', async t => {
  const fama = async clasico => (await abre(t, 'ciudad-draco.html', { clasico })).partida.clasico.m240.fama.draco;
  const sola = await fama({});
  assert.equal(await fama(encendida('tonico', 'capa')), 2 * sola);
  const hora = new Date().getHours();
  const eclipse = await abre(t, 'ciudad-draco.html', { clasico: encendida('tonico', 'eclipse', { t: 'draco' }) });
  const { fama: conEclipse, propD } = eclipse.partida.clasico.m240;
  assert.ok(conEclipse.draco >= sola && propD.draco === HOY, `a las ${hora}`);
});

test('con la Semilla Dorada las plantas nacen adelantadas y dan una comida más', async t => {
  const siembra = async clasico =>
    (await abre(t, 'jardin.html?accion=sembrar&n=0', { clasico })).partida.clasico.jardin[0].t;
  const deSiempre = await siembra({});
  const conElixir = await siembra(encendida('elixir', 'semilla'));
  assert.ok(Math.abs(deSiempre - conElixir - 24 * HORA) < 60000);
});

test('los posos del caldero abonan el Jardín', async t => {
  const jardin = [{ t: Date.now() - HORA, s: 1 }, null, null];
  const con = { clasico: { jardin, pociones: { posos: 2 } } };
  const pagina = await abre(t, 'jardin.html', con);
  assert.ok(pagina.ventana.document.querySelector('a[href*="jardin_posos"]'));
  const { clasico } = (await abre(t, 'jardin.html?accion=jardin_posos', con)).partida;
  assert.equal(clasico.pociones.posos, 1);
  assert.equal(clasico.jardin[0].t, jardin[0].t - 2 * HORA);
  const sinNada = await abre(t, 'jardin.html?accion=jardin_posos', { clasico: { pociones: { posos: 2 } } });
  assert.equal(sinNada.partida.clasico.pociones.posos, 2);
});

test('la segunda rebanada se puede tomar', async t => {
  const pide = async estado =>
    Object.values((await abre(t, 'omelette.html?accion=platillo&p=omelette', estado)).partida.inv || {}).length;
  const comido = { platosDia: { [HOY]: { omelette: 1 } } };
  assert.equal(await pide({ clasico: comido }), 0);
  const { clasico } = await hace(t, 'rebanada', { con: '&t=omelette', clasico: comido });
  assert.ok((await pide({ clasico })) > 0);
});

test('el Reflejo abre el cofre de hoy otra vez, con todo su premio', async t => {
  const { clasico } = (await abre(t, 'misiones.html')).partida;
  Object.values(clasico).find(parte => parte && parte.mis).mis.cofre = 1;
  const { partida, dice } = await hace(t, 'reflejo', { clasico });
  assert.ok(partida.coins >= 110000, dice);
  assert.ok(Object.keys(partida.inv).length > 0);
});

test('lo que el portal repite de la Botica es lo mismo que dicen sus reglas', () => {
  const ventana = {};
  runInNewContext(readFileSync(new URL('../../pociones/recursos/pociones/recetario.js', import.meta.url), 'utf8'), {
    window: ventana,
  });
  const { PARA_CONSULTAR, PACIENTES, RANGOS, ALQUIMISTA } = ventana.MITOPIA_TESOROS.recetario();
  assert.equal(BOTICA.PARA_CONSULTAR, PARA_CONSULTAR);
  assert.equal(BOTICA.PACIENTES_AL_DIA, PACIENTES);
  const conTitulo = RANGOS.slice(ALQUIMISTA);
  assert.deepEqual(
    BOTICA.TITULOS_DE_LA_BOTICA.map(([desde]) => desde),
    Array.from(conTitulo, ({ desde }) => desde),
  );
  BOTICA.TITULOS_DE_LA_BOTICA.forEach(([, titulo], lugar) => assert.ok(titulo.startsWith(conTitulo[lugar].nombre)));
});

const AYER = dia(new Date(Date.now() - 24 * HORA));
const TRES = { raiz: AYER, cuerda: AYER, bano: AYER };
const cuentaDe = ({ document }) =>
  +/(\d+) de/.exec(document.querySelector('.titulo-pag p, .medidor')?.textContent)?.[1];

test('las Diarias piden descubrir una poción y, con tres recetas de ayer, atender la consulta', async t => {
  const renglon = ({ document }, cual) =>
    [...document.querySelectorAll(`a[href="${cual}"]`)].map(enlace => enlace.closest('li, tr, .fila, div').textContent);
  const nueva = await abre(t, 'diarias.html', { clasico: { pociones: { recetas: { raiz: AYER } } } });
  assert.match(renglon(nueva.ventana, 'pociones.html').join(), /Descubrir una poción.*sabes hacer 1; con 3/s);
  const abierta = { recetas: TRES, consulta: { d: HOY, l: [{ f: 'a', p: [], ok: 1 }] } };
  const conFila = await abre(t, 'diarias.html', { clasico: { pociones: abierta } });
  assert.match(renglon(conFila.ventana, 'consulta.html').join(), /Consulta de Doña Ruda.*1\/3 vecinos atendidos/s);
  assert.equal(cuentaDe(nueva.ventana), cuentaDe(conFila.ventana));
});

test('la mochila enseña los frascos que se llevan encima, y sin ninguno dice dónde se hacen', async t => {
  const { ventana } = await abre(t, 'mochila.html', { dosis: { raiz: [0, 0], cuerda: [20] } });
  const frascos = [...ventana.document.querySelectorAll('a.tarjeta[href^="botiquin.html?ver="]')];
  assert.deepEqual(
    frascos.map(frasco => frasco.textContent.replace(/\s+/g, ' ').trim()),
    ['Raíz Fuerte× 2', 'Cuerda Nueva× 1'],
  );
  const vacia = await abre(t, 'mochila.html');
  assert.match(vacia.ventana.document.body.textContent, /Todavía no llevas pociones/);
});

test('la portada avisa el día en que se enfría el caldero, y ya no al siguiente', async t => {
  const avisa = async hasta => {
    const { ventana } = await abre(t, 'index.html', { clasico: { pociones: { recetas: TRES, ollas: [hasta] } } });
    return ventana.document.body.textContent.includes('Tu caldero ya se enfrió');
  };
  const ahora = Date.now();
  assert.equal(await avisa(ahora - HORA), true);
  assert.equal(await avisa(ahora + HORA), false);
  assert.equal(await avisa(ahora - 25 * HORA), false);
});

test('el logro y los títulos de la Botica salen de lo que se sabe hacer y de la reputación', async t => {
  const pociones = { recetas: { ...TRES, sabor: AYER, brazo: AYER }, rep: 95 };
  const logros = await abre(t, 'logros.html', { clasico: { pociones } });
  assert.ok(logros.ventana.document.body.textContent.includes('Mano de botica'));
  assert.ok(logros.ventana.document.querySelector('img[src="img/ui/log-pociones.webp"]'));
  const perfil = await abre(t, 'mundo.html', { clasico: { pociones } });
  const titulos = [...perfil.ventana.document.querySelectorAll('a[href*="accion=titulo240&t="]')];
  assert.deepEqual(
    titulos.map(titulo => titulo.textContent),
    ['Alquimista de la Botica', 'Gran alquimista de la Botica'],
  );
});
