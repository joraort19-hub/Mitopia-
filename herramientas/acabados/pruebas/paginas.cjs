// Lo que se veía encimado, cortado o vacío en cada página, y que se corrigió en la v28.5, no regresa.
//   node paginas.cjs [--parte 1/3] [--solo calendario] [--capturas <carpeta>]
const { corre, esperaQuieta, mezcla } = require('./comun.cjs');

// Cada revisión corre en la página y contesta lo que encontró mal.

/** Decía «Accesorios 0 de 0»: el catálogo llegaba después de que la página ya había contado. */
const cuentaConCatalogo = () => (/(?<!\d)0 de 0(?!\d)/.test(document.querySelector('main').textContent) ? ['cuenta «0 de 0»'] : []);

const sinPedazosADescubierto = () => {
  const siluetas = [...document.querySelectorAll('.silueta .pieza>.ico')];
  if (!siluetas.length) return ['no hay siluetas'];
  return siluetas.some((una) => !getComputedStyle(una).filter.startsWith('brightness(0)')) ? ['una silueta enseña su color'] : [];
};

const postalesEnteras = () => {
  const males = [];
  for (const baldosa of document.querySelectorAll('.baldosa')) {
    const suya = baldosa.getBoundingClientRect(), letrero = baldosa.querySelector('span').getBoundingClientRect();
    if (letrero.top < suya.top + (suya.width * 4) / 7 - 4) males.push(`el letrero tapa el dibujo de «${baldosa.textContent.trim().slice(0, 20)}»`);
    if (letrero.bottom > suya.bottom + 1) males.push(`el letrero se sale en «${baldosa.textContent.trim().slice(0, 20)}»`);
  }
  return males;
};

const tresEtapas = () => {
  const etapas = [...document.querySelectorAll('.etapas li')];
  const males = etapas.filter((una) => !una.querySelector('img')?.naturalWidth).map((una) => `la etapa «${una.textContent.trim()}» no tiene dibujo`);
  if (etapas.length !== 3) males.push(`enseña ${etapas.length} etapas`);
  if (document.querySelectorAll('.etapas .aqui').length !== 1) males.push('no dice en cuál va');
  return males;
};

const cunasEnteras = () => [...document.querySelectorAll('.cuna')].flatMap((cuna) => {
  const suya = cuna.getBoundingClientRect(), bebe = cuna.querySelector('.bb').getBoundingClientRect(), nombre = cuna.querySelector('b').getBoundingClientRect();
  if (bebe.left < suya.left || bebe.right > suya.right) return [`${cuna.textContent.trim().slice(0, 15)} no cabe en su cuna`];
  return bebe.bottom > nombre.top + 1 ? [`${cuna.textContent.trim().slice(0, 15)} tapa su nombre`] : [];
});

const calendarioDelMes = () => {
  const males = [];
  if (document.querySelectorAll('.cal-hoy').length !== 1) males.push('no marca el día de hoy');
  if (!document.querySelector('.cal-agenda li')) males.push('no tiene la agenda del mes');
  for (const evento of document.querySelectorAll('.cal-c .cal-e')) if (evento.scrollWidth > evento.clientWidth + 1 && getComputedStyle(evento).fontSize !== '0px' && getComputedStyle(evento).whiteSpace === 'nowrap') males.push(`corta «${evento.textContent}»`);
  return males;
};

const constelacionesConNombre = () => {
  const males = [];
  if (!document.querySelector('.const-si .const img')) males.push('las que ya brillan no llevan su dibujo');
  if (document.querySelector('.const-no .const img')) males.push('las que faltan se dejan ver antes de tiempo');
  return males;
};

const PAGINAS = [
  { nombre: 'Gran Colección', ruta: 'album.html?hoja=coleccion', revisa: cuentaConCatalogo },
  { nombre: 'Mundo', ruta: 'mundo.html', revisa: cuentaConCatalogo },
  { nombre: 'Plaza', ruta: 'plaza.html', revisa: cuentaConCatalogo },
  { nombre: 'Omelette', ruta: 'comedor.html?hoja=omelette', revisa: sinPedazosADescubierto },
  { nombre: 'Omelette de noche', ruta: 'comedor.html?hoja=omelette', revisa: sinPedazosADescubierto, preferencias: { noche: 'si' } },
  { nombre: 'Portada', ruta: 'index.html', revisa: postalesEnteras },
  { nombre: 'Mitpet', ruta: 'criatura.html', revisa: tresEtapas },
  { nombre: 'Refugio', ruta: 'adoptar.html', revisa: cunasEnteras },
  { nombre: 'Calendario', ruta: 'mundo.html?hoja=calendario', revisa: calendarioDelMes },
  { nombre: 'Cielo', ruta: 'cielo.html', revisa: constelacionesConNombre },
  { nombre: 'Comedor en lista', ruta: 'comedor.html', revisa: () => [], preferencias: { dens: 'lista' } },
];

/** Corre en la página: lo que debe cumplirse en todas. */
function loDeTodas() {
  const males = [], dice = (elemento) => `«${elemento.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)}»`;
  if (document.documentElement.scrollWidth > innerWidth + 1) males.push('la página se arrastra de lado');
  for (const tarjeta of document.querySelectorAll('.tarjeta')) {
    const suya = tarjeta.getBoundingClientRect();
    for (const hijo of tarjeta.children) {
      const caja = hijo.getBoundingClientRect();
      if (caja.width && getComputedStyle(hijo).position !== 'absolute' && (caja.left < suya.left - 1.5 || caja.right > suya.right + 1.5 || caja.bottom > suya.bottom + 1.5)) males.push(`${dice(hijo)} se sale de su tarjeta`);
    }
  }
  for (const insignia of document.querySelectorAll('main :is(.rz,.etiq)')) if (insignia.offsetHeight > 34) males.push(`la insignia ${dice(insignia)} se parte en dos renglones`);
  const buscador = document.querySelector('.barra-piel .busca input');
  if (buscador && buscador.offsetWidth && parseFloat(getComputedStyle(buscador).borderTopWidth)) males.push('el buscador es una caja dentro de otra');
  const pie = document.querySelector('#pie');
  if (pie && document.documentElement.scrollHeight - (pie.getBoundingClientRect().bottom + scrollY) > 2) males.push('debajo del pie se asoma el fondo');
  return [...new Set(males)].slice(0, 6);
}

corre('las páginas corregidas', mezcla(PAGINAS, [{ pantalla: 'laptop' }, { pantalla: 'celular' }]), async (pagina, { revisa }) => {
  await esperaQuieta(pagina);
  return [...await pagina.evaluate(revisa), ...await pagina.evaluate(loDeTodas)];
});
