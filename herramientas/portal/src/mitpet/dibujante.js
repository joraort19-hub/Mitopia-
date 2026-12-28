/* El dibujante de Mitpets corre aparte (en motor/), para que la página no se detenga: aquí se le pide cada retrato, uno
   por uno, y se recibe como imagen. */
import { pendientes } from './almacen-de-retratos.js';
import { sinNadaPuesto } from './retrato.js';
import { almacen } from '../nucleo/almacen.js';
import { cuerpo, DATOS } from '../nucleo/pagina.js';

let dibujante = null;

function motoresQueFaltan() {
  let motorFalta = almacen.get('mitopia_motor_falta', {}) || {};
  if (motorFalta.v !== DATOS.ver) {
    motorFalta = {
      v: DATOS.ver,
    };
  }
  return motorFalta;
}

function motorDe(tipo, juego) {
  if (tipo === 'arte') {
    return 'arte';
  } else if (DATOS.motores && DATOS.motores.juegos) {
    return 'juegos';
  } else {
    return `j-${juego}`;
  }
}

function paginaDelMotor(tipo, juego) {
  const motor = motorDe(tipo, juego);
  const si = DATOS.motores && DATOS.motores[motor] && !motoresQueFaltan()[motor];
  return `motor/${si ? motor : 'motor'}.html?modo=${tipo === 'arte' ? 'arte' : `juego&j=${encodeURIComponent(juego)}`}`;
}

function faltaElMotor(clave) {
  const faltan = motoresQueFaltan();
  faltan[clave] = 1;
  almacen.set('mitopia_motor_falta', faltan);
}

export const enEspera = {};

export function traeAlDibujante() {
  return (dibujante ||=
    sinHilo || !window.Worker || location.protocol === 'file:' || !(DATOS.motores || {}).hilo
      ? dibujanteEnMarco()
      : dibujanteEnHilo());
}

const pedidos = {};
let sinHilo = false;
let turno = 0;

export function pideDibujo(pedido) {
  pedido.pet &&= sinNadaPuesto(pedido.pet);
  return traeAlDibujante().then(
    respuesta =>
      new Promise(listo => {
        const texto = `x${++turno}`;
        pedido.id = texto;
        if (respuesta.hilo) {
          pedidos[texto] = listo;
          respuesta.contentWindow.postMessage(pedido);
          setTimeout(() => {
            if (pedidos[texto]) {
              delete pedidos[texto];
              listo('');
            }
          }, 9000);
          return;
        }
        function responde(svg) {
          if (svg.source === respuesta.contentWindow) {
            const datos = svg.data || {};
            if (datos.id === texto) {
              removeEventListener('message', responde);
              listo(datos.svg || '');
            }
          }
        }
        addEventListener('message', responde);
        respuesta.contentWindow.postMessage(pedido, '*');
        setTimeout(() => {
          removeEventListener('message', responde);
          listo('');
        }, 9000);
      }),
  );
}

export function svgADireccion(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function dibujanteEnMarco() {
  return new Promise(listo => {
    const marco = document.createElement('iframe');
    marco.src = paginaDelMotor('arte');
    marco.title = 'Dibujante de Mitpets';
    marco.setAttribute('aria-hidden', 'true');
    marco.tabIndex = -1;
    marco.style.cssText = 'position:absolute;left:-9999px;top:0;width:300px;height:300px;border:0;visibility:hidden';
    addEventListener('message', evento => {
      if (evento.source !== marco.contentWindow) {
        return;
      }
      const mensaje = evento.data || {};
      if (mensaje.tipo === 'falta') {
        faltaElMotor('arte');
        marco.dataset.completo = '1';
        marco.src = paginaDelMotor('arte');
        return;
      }
      if (mensaje.tipo === 'listo') {
        listo(marco);
        if (marco.dataset.completo) {
          vuelveAPedir(marco);
        }
      }
      if (mensaje.tipo === 'criatura') {
        entregaElRetrato(mensaje);
      }
    });
    cuerpo.appendChild(marco);
  });
}

function vuelveAPedir(dibujante) {
  for (const clave in enEspera) {
    dibujante.contentWindow.postMessage(enEspera[clave], '*');
  }
}

function entregaElRetrato(mensaje) {
  if (!pendientes[mensaje.id]) {
    return false;
  }
  pendientes[mensaje.id](mensaje.svg || '');
  delete pendientes[mensaje.id];
  delete enEspera[mensaje.id];
  return true;
}

function entregaElDibujo(mensaje) {
  if (mensaje.id && pedidos[mensaje.id]) {
    pedidos[mensaje.id](mensaje.svg || '');
    delete pedidos[mensaje.id];
  }
}

function dibujanteEnHilo() {
  return new Promise(listo => {
    let trabajador;
    let suListo = false;
    function seRinde() {
      if (sinHilo) {
        return;
      }
      sinHilo = true;
      if (trabajador) {
        trabajador.terminate();
      }
      dibujante = dibujanteEnMarco();
      dibujante.then(dibujante => {
        try {
          vuelveAPedir(dibujante);
        } catch (error) {}
        for (const pedido in pedidos) {
          entregaElDibujo({
            id: pedido,
          });
        }
        listo(dibujante);
      });
    }
    try {
      trabajador = new Worker('motor/arte-w.js?modo=arte');
    } catch (error) {
      seRinde();
      return;
    }
    trabajador.onerror = evento => {
      if (!suListo) {
        seRinde();
      } else if (evento && evento.preventDefault) {
        evento.preventDefault();
      }
    };
    setTimeout(() => {
      if (!suListo) {
        seRinde();
      }
    }, 6000);
    trabajador.onmessage = svg => {
      const mensaje = svg.data || {};
      if (mensaje.tipo === 'listo') {
        suListo = true;
        window.__hilo = 1;
        listo({
          contentWindow: {
            postMessage: function (pedido) {
              trabajador.postMessage(pedido);
              if (pedido && pedido.id && pedido.tipo === 'criatura') {
                setTimeout(() => {
                  if (pendientes[pedido.id]) {
                    seRinde();
                  }
                }, 7000);
              }
            },
          },
          dataset: {},
          hilo: 1,
        });
      } else if ((mensaje.tipo === 'falta' || mensaje.tipo === 'error') && !suListo) {
        seRinde();
      } else if (mensaje.tipo !== 'criatura' || !entregaElRetrato(mensaje)) {
        entregaElDibujo(mensaje);
      }
    };
  });
}
