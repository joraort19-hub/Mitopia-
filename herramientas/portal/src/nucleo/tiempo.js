import { dosCifras } from './numeros.js';

export function claveDelDia(fecha) {
  fecha = fecha || new Date();
  return `${fecha.getFullYear()}-${`0${fecha.getMonth() + 1}`.slice(-2)}-${`0${fecha.getDate()}`.slice(-2)}`;
}

export function claveDeTurno(fecha) {
  fecha = fecha || new Date();
  return `${claveDelDia(fecha)}-${Math.floor(fecha.getHours() / 6)}`;
}

export function faltaParaElTurno() {
  const fecha = new Date();
  const otroFecha = new Date(fecha);
  otroFecha.setHours((Math.floor(fecha.getHours() / 6) + 1) * 6, 0, 0, 0);
  return otroFecha - fecha;
}

export function enHorasYMinutos(milisegundos) {
  const minutos = Math.ceil(milisegundos / 60000);
  const entero = Math.floor(minutos / 60);
  return `${(entero ? `${entero} h ` : '') + (minutos % 60)} min`;
}

export const HOY = new Date();
export const MES = HOY.getMonth();

export function estacion() {
  if (MES < 2 || MES === 11) {
    return 'invierno';
  } else if (MES < 5) {
    return 'primavera';
  } else if (MES < 8) {
    return 'verano';
  } else {
    return 'otono';
  }
}

export const DIA = 86400000;

/* v23.7 · Tu criatura: expediciones, encargos en cadena de los tenderos, personalidad y vínculo,
   cartas de la criatura al volver y secretos en los mapas (libro de hallazgos).6. */
export const HORA = 3600000;

export const MINUTO = 60000;

export function cuantoFalta(milisegundos) {
  milisegundos = Math.max(0, milisegundos);
  const minutos = Math.ceil(milisegundos / MINUTO);
  if (minutos < 60) {
    return `${minutos} min`;
  } else {
    return `${Math.floor(minutos / 60)} h${minutos % 60 ? ` ${minutos % 60} min` : ''}`;
  }
}

export function fechaConDias(fecha, mas) {
  try {
    const otroFecha = new Date(String(fecha).length === 10 ? `${fecha}T12:00:00` : fecha);
    if (mas) {
      otroFecha.setDate(otroFecha.getDate() + mas);
    }
    return otroFecha.toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'long',
    });
  } catch (error) {
    return fecha;
  }
}

export function horasQueQuedan(fecha) {
  const tope = Math.max(0, (new Date(fecha) - Date.now()) / 3600000);
  if (tope >= 1) {
    return `quedan ${Math.round(tope)} h`;
  } else {
    return 'queda menos de 1 h';
  }
}

export const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export function mesYDia(fecha) {
  fecha = fecha || new Date();
  return `${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
}

export function fechaEnFrase(fecha) {
  const partes = String(fecha).split('-');
  if (partes.length === 3) {
    return `${+partes[2]} de ${MESES[+partes[1] - 1]} de ${partes[0]}`;
  } else {
    return fecha;
  }
}

export function mesYDiaEnFrase(texto) {
  const partes = texto.split('-');
  return `${+partes[1]} de ${MESES[+partes[0] - 1]}`;
}

/* ---------- clubes del barrio (en línea) ---------- */
export function haceCuanto(fecha) {
  if (!fecha) {
    return '';
  }
  const minutos = (Date.now() - new Date(fecha)) / 60000;
  if (minutos < 10) {
    return 'en línea';
  } else if (minutos < 60) {
    return `hace ${Math.round(minutos)} min`;
  } else if (minutos < 1440) {
    return `hace ${Math.round(minutos / 60)} h`;
  } else {
    return `hace ${Math.round(minutos / 1440)} días`;
  }
}

/* v24.1 · El mundo vivo en el servidor (fama, viajeros, noches especiales, fiestas, misterio y Gran Colección),
   estatuas de la Plaza para todos y chat de texto libre en los clubes (con filtro en el servidor).
   Con cuenta del Mundo en línea, el servidor decide cada premio; sin cuenta, todo sigue en el dispositivo.js. */
export function zonaHoraria() {
  return new Date().getTimezoneOffset();
}

export function horaEnFrase(fecha) {
  return MITOPIA_VOZ.hora(fecha);
}

const DIAS_DE_LA_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export function sumaDiasHabiles(desde, dias) {
  const fecha = new Date(desde);
  let cuenta = 0;
  while (cuenta < dias) {
    fecha.setDate(fecha.getDate() + 1);
    const dia = fecha.getDay();
    if (dia !== 0 && dia !== 6) {
      cuenta++;
    }
  }
  return fecha.getTime();
}

export function diaDeLaSemanaEnFrase(fecha) {
  const otroFecha = new Date(fecha);
  return `${DIAS_DE_LA_SEMANA[otroFecha.getDay()]} ${otroFecha.getDate()} de ${MESES[otroFecha.getMonth()]}`;
}
