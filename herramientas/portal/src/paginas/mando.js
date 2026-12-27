import { bloqueados, cuentas } from '../cuenta/cuentas.js';
import { cuentaId, soyAdmin, tieneLlaveDeMando } from '../cuenta/sesion.js';
import { ajustesDelSitio } from '../economia/surtido.js';
import { almacen, almacenDePestana } from '../nucleo/almacen.js';
import { busca, escapa } from '../nucleo/dom.js';
import { acota, miles } from '../nucleo/numeros.js';
import { escribePartidaAjena } from '../partida/almacen.js';
import { llaveDePartida, partida } from '../partida/partida.js';

export function mandaMonedas(datos) {
  const uid = datos.get('uid');
  const entero = Math.floor(+datos.get('n') || 0);
  if (!cuentas()[uid] && uid !== 'admin-jrov') {
    return ['Esa cuenta no existe en este dispositivo.', 1];
  }
  if (!entero || Math.abs(entero) > 10000000) {
    return ['Escribe una cantidad entre -10,000,000 y 10,000,000.', 1];
  }
  const suPartida = uid === cuentaId ? partida : almacen.get(llaveDePartida(uid), null);
  if (suPartida) {
    suPartida.coins = Math.max(0, (suPartida.coins | 0) + entero);
    if (uid !== cuentaId) {
      escribePartidaAjena(uid, suPartida);
    }
    return [
      `Listo: ${entero > 0 ? 'se dieron ' : 'se quitaron '}${miles(Math.abs(entero))} Mitopuntos a ${
        (
          cuentas()[uid] || {
            nick: 'JROV',
          }
        ).nick
      }.`,
    ];
  } else {
    return ['Esa cuenta todavía no tiene partida.', 1];
  }
}

export function mandaBloquear(datos) {
  const uid = datos.get('uid');
  if (!cuentas()[uid]) {
    return ['Esa cuenta no existe.', 1];
  }
  const losBloqueados = bloqueados();
  const lugar = losBloqueados.indexOf(uid);
  if (lugar < 0) {
    losBloqueados.push(uid);
  } else {
    losBloqueados.splice(lugar, 1);
  }
  almacen.set('mitopia_bloqueados', losBloqueados);
  return [(lugar < 0 ? 'Cuenta bloqueada: ' : 'Cuenta desbloqueada: ') + cuentas()[uid].nick];
}

export function mandaDesbloqueo(datos) {
  almacen.del(`mitopia_lock:${String(datos.get('nick') || '').toLowerCase()}`);
  return ['Se borraron los intentos fallidos.'];
}

export function mandaPerdona(datos) {
  const uid = datos.get('uid');
  const suPartida = almacen.get(llaveDePartida(uid), null);
  if (suPartida) {
    if (suPartida.clasico) {
      delete suPartida.clasico.alterada;
      delete suPartida.clasico.alteradaT;
    }
    escribePartidaAjena(uid, suPartida);
    return ['Se quitó la marca de partida editada.'];
  } else {
    return ['Esa cuenta no tiene partida.', 1];
  }
}

export function mandaBazar(datos) {
  const lista = datos
    .getAll('d')
    .map(Number)
    .filter(cada => cada >= 0 && cada < 7);
  const cfgClasico = almacen.get('mitopia_cfg_clasico', {}) || {};
  cfgClasico.bazarDias = lista.length ? lista : [2, 4, 6];
  almacen.set('mitopia_cfg_clasico', cfgClasico);
  return ['Días del Bazar guardados.'];
}

export function mandaRegalo(datos) {
  const cfgClasico = almacen.get('mitopia_cfg_clasico', {}) || {};
  cfgClasico.regalo = datos.get('v') === '1';
  almacen.set('mitopia_cfg_clasico', cfgClasico);
  return [cfgClasico.regalo ? 'Regalo diario activado.' : 'Regalo diario en pausa.'];
}

export function mandaAviso(datos) {
  const cfgClasico = almacen.get('mitopia_cfg_clasico', {}) || {};
  cfgClasico.aviso = String(datos.get('texto') || '').slice(0, 160);
  almacen.set('mitopia_cfg_clasico', cfgClasico);
  return [cfgClasico.aviso ? 'Aviso general publicado.' : 'Aviso general retirado.'];
}

export function mandaCopia(datos) {
  const cfgClasico = almacen.get('mitopia_cfg_clasico', {}) || {};
  const texto = String(datos.get('url') || '').trim();
  if (texto && !/^https?:\/\/[^\s]+$/.test(texto)) {
    return ['Escribe una dirección que empiece con https://', 1];
  } else {
    cfgClasico.copia = texto.replace(/\/+$/, '');
    almacen.set('mitopia_cfg_clasico', cfgClasico);
    return [texto ? 'Servidor de copias guardado.' : 'Servidor de copias quitado.'];
  }
}

export function mandaBorraVisita(datos) {
  const tipo = +datos.get('t');
  almacen.set(
    'mitopia_visitas',
    (almacen.get('mitopia_visitas', []) || []).filter(cada => cada.t !== tipo),
  );
  return ['Mensaje borrado del libro de visitas.'];
}

export function pintaMando() {
  const mandoDyn = busca('#mando-dyn');
  if (mandoDyn) {
    if (!tieneLlaveDeMando()) {
      mandoDyn.innerHTML = '';
      location.replace('index.html');
      return;
    }
    almacenDePestana.set('mitopia_adm_llave', String(Date.now()));
    const lasCuentas = cuentas();
    const claves = Object.keys(lasCuentas);
    const losBloqueados = bloqueados();
    const ajustes = ajustesDelSitio();
    const lista = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    mandoDyn.innerHTML = `<div class="caja"><h2>Cuentas de este dispositivo</h2><div class="in">${
      claves.length
        ? `<table class="tabla"><tr><th>Jugador</th><th>Mitopuntos</th><th>Ajustar</th><th>Estado</th></tr>${claves
            .map(clave => {
              const tabla = almacen.get(llaveDePartida(clave), null) || {};
              const alterada = tabla.clasico && tabla.clasico.alterada;
              return `<tr><td><b>${escapa(lasCuentas[clave].nick)}</b><br><small>${escapa(clave)}</small>${alterada ? `<br><span class="etiq rosa">⚠ partida editada fuera del juego (${alterada})</span> <a class="btn chico gris" href="mando.html?accion=adm_perdona&uid=${encodeURIComponent(clave)}">Quitar marca</a>` : ''}</td><td class="n">${miles(tabla.coins || 0)}</td><td><form action="mando.html" method="get" class="fila"><input type="hidden" name="accion" value="adm_monedas"><input type="hidden" name="uid" value="${escapa(clave)}"><input type="number" name="n" style="width:100px" required aria-label="Mitopuntos para ${escapa(lasCuentas[clave].nick)}"><button class="chico">Aplicar</button></form></td><td>${losBloqueados.indexOf(clave) >= 0 ? '<span class="etiq rosa">Bloqueada</span> ' : ''}<a class="btn chico gris" href="mando.html?accion=adm_bloquear&uid=${encodeURIComponent(clave)}">${losBloqueados.indexOf(clave) >= 0 ? 'Desbloquear' : 'Bloquear'}</a> <a class="btn chico azul" href="mando.html?accion=adm_desbloqueo&nick=${encodeURIComponent(lasCuentas[clave].nick)}">Borrar intentos</a></td></tr>`;
            })
            .join('')}</table>`
        : '<p>No hay cuentas.</p>'
    }</div></div><div class="dos"><div class="caja"><h2>Bazar de Kiko</h2><div class="in"><form action="mando.html" method="get"><input type="hidden" name="accion" value="adm_bazar"><p class="fila">${lista.map((uno, indice) => `<label><input type="checkbox" name="d" value="${indice}"${ajustes.bazarDias.indexOf(indice) >= 0 ? ' checked' : ''}> ${uno}</label>`).join(' ')}</p><button class="chico">Guardar días</button></form></div></div><div class="caja"><h2>Regalo diario y aviso</h2><div class="in"><p>Regalo diario: <b>${ajustes.regalo ? 'activo' : 'en pausa'}</b> <a class="btn chico" href="mando.html?accion=adm_regalo&v=${ajustes.regalo ? '0' : '1'}">${ajustes.regalo ? 'Pausar' : 'Activar'}</a></p><form action="mando.html" method="get"><input type="hidden" name="accion" value="adm_aviso"><input type="text" name="texto" maxlength="160" style="width:100%" value="${escapa(ajustes.aviso)}" aria-label="Aviso general"><button class="chico">Publicar aviso</button></form></div></div></div><p class="fila"><a class="btn gris" href="ajustes.html?accion=salir">Salir del Centro de mando</a> <a class="btn azul" href="visitas.html">Moderar el libro de visitas</a></p>`;
  }
}

export function pintaElResumenDelMando() {
  if (tieneLlaveDeMando()) {
    const mandoDyn = busca('#mando-dyn');
    const lasCuentas = cuentas();
    const claves = Object.keys(lasCuentas);
    let cuenta = 0;
    let otroCuenta = 0;
    let esteCuenta = 0;
    claves.forEach(clave => {
      const tabla = almacen.get(llaveDePartida(clave), null) || {};
      cuenta += tabla.coins | 0;
      if (tabla.tienda) {
        otroCuenta++;
      }
      esteCuenta += (tabla.clasico && tabla.clasico.visitas) | 0;
    });
    const perf = almacen.get('mitopia_perf', {}) || {};
    const otroClaves = Object.keys(perf)
      .sort((una, otra) => perf[otra][1] / perf[otra][0] - perf[una][1] / perf[una][0])
      .slice(0, 12);
    function campo(clave, numero, rotulo) {
      return `<div class="medidor"><i style="--v:${Math.round(acota(numero / rotulo, 0, 1) * 100)}"></i><b>${miles(numero)}</b>${clave}</div>`;
    }
    mandoDyn.insertAdjacentHTML(
      'afterbegin',
      `<div class="cabina"><div class="relojes">${campo('cuentas', claves.length, 20)}${campo('Mitopuntos en juego', cuenta, 10000000)}${campo('tiendas abiertas', otroCuenta, Math.max(1, claves.length))}${campo('páginas vistas', esteCuenta, 5000)}</div><div class="caja" style="margin-top:16px"><h2>Tiempos de carga medidos en este dispositivo</h2><div class="in">${otroClaves.length ? `<table class="tabla" id="tiempos"><tr><th>Página</th><th>Visitas</th><th>Promedio</th><th>Más lenta</th></tr>${otroClaves.map(clave => `<tr><td>${escapa(clave)}</td><td class="n">${perf[clave][0]}</td><td class="n">${Math.round(perf[clave][1] / perf[clave][0])} ms</td><td class="n">${Math.round(perf[clave][2])} ms</td></tr>`).join('')}</table>` : '<p>Aún no hay mediciones.</p>'}</div></div></div>`,
    );
  }
}

export function pintaLasVitales() {
  if (soyAdmin) {
    const cabina = busca('.cabina');
    if (cabina) {
      const vit = almacen.get('mitopia_vit', {}) || {};
      const claves = Object.keys(vit)
        .sort((una, otra) => vit[otra][1] / vit[otra][0] - vit[una][1] / vit[una][0])
        .slice(0, 12);
      cabina.insertAdjacentHTML(
        'beforeend',
        `<div class="caja" style="margin-top:16px"><h2>Lo que siente quien juega (medido en este dispositivo)</h2><div class="in">${claves.length ? `<table class="tabla" id="vitales"><tr><th>Página</th><th>Visitas</th><th>Pintado principal</th><th>Saltos de diseño</th></tr>${claves.map(clave => `<tr><td>${escapa(clave)}</td><td class="n">${vit[clave][0]}</td><td class="n">${Math.round(vit[clave][1] / vit[clave][0])} ms</td><td class="n">${(vit[clave][2] / vit[clave][0]).toFixed(3)}</td></tr>`).join('')}</table><p class="nota">Pintado principal: cuándo aparece lo más grande de la página (bueno: menos de 2,500 ms). Saltos: cuánto se mueve el contenido solo (bueno: menos de 0.1).</p>` : '<p>Aún no hay mediciones.</p>'}</div></div>`,
      );
    }
  }
}

export function pintaLaRespuestaAlToque() {
  if (soyAdmin) {
    const vitales = busca('#vitales');
    const inp = almacen.get('mitopia_inp', {}) || {};
    const claves = Object.keys(inp);
    if (vitales && claves.length) {
      vitales.insertAdjacentHTML(
        'afterend',
        `<table class="tabla" id="toques"><tr><th>Página</th><th>Respuesta al toque (media)</th><th>La más lenta</th></tr>${claves
          .slice(0, 12)
          .map(
            clave =>
              `<tr><td>${escapa(clave)}</td><td class="n">${Math.round(inp[clave][1] / inp[clave][0])} ms</td><td class="n">${Math.round(inp[clave][2])} ms</td></tr>`,
          )
          .join('')}</table><p class="nota">Bueno: menos de 200 ms.</p>`,
      );
    }
  }
}
