import { escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { DIA, estacion } from '../nucleo/tiempo.js';
import { comidaAlAzar } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

export const LO_QUE_TARDA = DIA * 2;

export function siembra(datos) {
  const numero = datos.get('n') | 0;
  const avance = partida.clasico;
  const macetas = (avance.jardin = avance.jardin || [null, null, null]);
  if (numero < 0 || numero > 2) {
    return ['Esa maceta no existe.', 1];
  } else if (macetas[numero]) {
    return ['Esa maceta ya tiene una planta.', 1];
  } else if (partida.coins < 2500) {
    return ['La semilla cuesta 2,500 Mitopuntos.', 1];
  } else {
    partida.coins -= 2500;
    macetas[numero] = {
      t: Date.now(),
      s: Math.floor(Math.random() * 1000000),
    };
    escribeEnElDiario('Sembramos una semilla.');
    return ['Sembraste una semilla. En dos días dará fruto.'];
  }
}

export function cosecha(datos) {
  const numero = datos.get('n') | 0;
  const avance = partida.clasico;
  const jardin = avance.jardin || [];
  const siembra = jardin[numero];
  if (!siembra) {
    return ['Ahí no hay nada sembrado.', 1];
  }
  if (Date.now() - siembra.t < LO_QUE_TARDA) {
    return ['Todavía no madura. Vuelve cuando tenga fruto.', 1];
  }
  const azar = azarDe(`fruto${siembra.s}`);
  const comida = comidaAlAzar(azar);
  const otroComida = comidaAlAzar(azar);
  partida.inv[comida] = (partida.inv[comida] | 0) + 1;
  partida.inv[otroComida] = (partida.inv[otroComida] | 0) + 1;
  jardin[numero] = null;
  avance.cosechas = (avance.cosechas | 0) + 1;
  escribeEnElDiario('Cosechamos en el jardín.');
  return [`¡Cosecha! Tu planta dio ${DATOS.com[comida][0]} y ${DATOS.com[otroComida][0]}.`];
}

export function pintaJardin() {
  const jardinDyn = busca('#jardin-dyn');
  if (jardinDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(jardinDyn, 'cuidar tu jardín');
      return;
    }
    const jardin = partida.clasico.jardin || [null, null, null];
    jardinDyn.innerHTML = `<div class="jardin est-j-${estacion()}">${[0, 1, 2]
      .map(clave => {
        const maceta = jardin[clave];
        const cuenta = maceta ? Date.now() - maceta.t : 0;
        const otroCuenta = maceta ? (cuenta < DIA ? 1 : cuenta < LO_QUE_TARDA ? 2 : 3) : 0;
        const tope = maceta ? Math.max(0, Math.ceil((LO_QUE_TARDA - cuenta) / 3600000)) : 0;
        return `<div class="maceta e${otroCuenta}"><div class="planta" role="img" aria-label="${['Maceta vacía', 'Brote', 'Planta creciendo', 'Planta con fruto'][otroCuenta]}"><i></i><i></i><i></i></div><b>${['Vacía', 'Brote', 'Creciendo', '¡Con fruto!'][otroCuenta]}</b>${otroCuenta === 0 ? `<a class="btn chico verde-b" href="jardin.html?accion=sembrar&n=${clave}">Sembrar (2,500 MP)</a>` : otroCuenta === 3 ? `<a class="btn chico azul" href="jardin.html?accion=cosechar&n=${clave}">Cosechar</a>` : `<small>Faltan unas ${tope} h</small>`}</div>`;
      })
      .join(
        '',
      )}</div><p class="nota centro">Cada semilla tarda dos días de verdad en dar fruto y regala dos comidas. Cosechas hasta hoy: ${partida.clasico.cosechas | 0}.</p>`;
  }
}
