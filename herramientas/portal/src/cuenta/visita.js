/* Jugar sin cuenta. Quien llega adopta, nombra y cuida desde el primer minuto: su partida se guarda en este dispositivo
   (con la clave VISITA) y el día que crea su cuenta se la lleva completa. Si en vez de eso entra a una cuenta que ya tenía,
   puede llevarse a los Mitpets que adoptó de visita; lo demás se queda aquí, esperando.
   También está el Mitpet de muestra, para probar un juego antes de adoptar. */
import { MAXIMO_DE_MITPETS } from '../economia/surtido.js';
import { almacen } from '../nucleo/almacen.js';
import { avisoDeAccion } from '../nucleo/avisos.js';
import { busca, escapa } from '../nucleo/dom.js';
import { DATOS, PAGINA } from '../nucleo/pagina.js';
import { escribePartidaDe, leePartidaDe } from '../partida/almacen.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { enLista } from '../viajeros/retrato-de-familia.js';
import { cierraLaCuenta, cuentaId, tieneCuenta, VISITA } from './sesion.js';

const CLAVE_DE_LA_MUESTRA = 'mitopia_visita_mitpet'; /* sessionStorage: el mismo Mitpet de muestra durante la visita */

const nombres = mitpets => enLista(mitpets.map(({ name }) => name));

export function mitpetsDeLaVisita() {
  return (leePartidaDe(VISITA) || {}).pets || [];
}

/* Quita de este dispositivo la partida de visita, con todas sus partes. */
export function borraLaVisita() {
  const llave = `mitopia_v1:${VISITA}`;
  Object.keys(localStorage)
    .filter(clave => clave === llave || clave.startsWith(`${llave}:`))
    .forEach(clave => almacen.del(clave));
}

/* La acción «olvida», de Ajustes: borra la partida de visita, que solo está aquí, y la página siguiente empieza una nueva. */
export function olvidaLaVisita() {
  if (tieneCuenta()) return ['Eso solo borra una partida de visita. La tuya vive en tu cuenta.', 1];
  borraLaVisita();
  cierraLaCuenta(null); /* la página que se va ya no guarda nada */
  return ['Tu partida de visita se borró. Esta es nueva.', 0, 'index.html'];
}

/* La cuenta recién creada empieza donde iba la visita. Contesta si se pudo guardar. */
export function llevaLaVisitaA(cuenta) {
  const suya = leePartidaDe(VISITA);
  if (!suya) return true;
  delete suya.__alt;
  if (!escribePartidaDe(cuenta, suya)) return false;
  borraLaVisita();
  return true;
}

/* ---------- entrar a una cuenta que ya existía, después de adoptar de visita ---------- */

const caben = () => MAXIMO_DE_MITPETS - partida.pets.length;

/* La acción «traer»: los Mitpets que quepan pasan a la cuenta; la visita conserva lo demás. */
export function traeALosDeLaVisita() {
  const visita = leePartidaDe(VISITA);
  const vienen = ((visita && visita.pets) || []).slice(0, caben());
  if (!tieneCuenta() || !vienen.length) return ['No hay Mitpets por traer.', 1];
  partida.pets.push(...vienen);
  delete visita.__alt;
  visita.pets = visita.pets.slice(vienen.length);
  visita.active = 0;
  escribePartidaDe(VISITA, visita);
  return [`¡${nombres(vienen)} ya ${vienen.length === 1 ? 'vive' : 'viven'} en tu cuenta!`, 0, 'criaturas.html'];
}

/* La acción «dejar»: no se vuelve a preguntar por los que están ahora. */
export function dejaALosDeLaVisita() {
  const visita = leePartidaDe(VISITA);
  if (visita) {
    delete visita.__alt;
    visita.seQueda = visita.pets.length;
    escribePartidaDe(VISITA, visita);
  }
  return ['Se quedan en este dispositivo. Los encuentras al cerrar tu sesión.'];
}

/* La tarjeta que lo pregunta, arriba de la portada y del Refugio. */
export function ofreceALosDeLaVisita() {
  if (!tieneCuenta() || caben() < 1) return;
  const visita = leePartidaDe(VISITA);
  const mitpets = (visita && visita.pets) || [];
  if (!mitpets.length || visita.seQueda === mitpets.length) return;
  const vienen = mitpets.slice(0, caben());
  const uno = vienen.length === 1;
  busca('#aviso').insertAdjacentHTML(
    'afterend',
    `<section class="caja de-visita"><h2>${escapa(nombres(vienen))} te ${uno ? 'espera' : 'esperan'}</h2><div class="in"><p>${uno ? 'Es el Mitpet que adoptaste' : 'Son los Mitpets que adoptaste'} antes de entrar a tu cuenta. ¿${uno ? 'Lo' : 'Los'} llevas contigo?</p><p class="fila"><a class="btn verde-b" href="index.html?accion=traer">Llevar a mi cuenta</a><a class="btn gris" href="index.html?accion=dejar">Dejar aquí</a></p></div></section>`,
  );
}

/* ---------- la invitación a crear la cuenta ---------- */

/* A quien ya adoptó sin tener cuenta se le ofrece guardarlo, en la portada y en la página de su Mitpet. Primero que vivan
   algo juntos: mientras la guía todavía lo lleva a darle su primera comida, no se le pide nada. */
export function ofreceGuardarlo() {
  const mitpet = mitpetActivo();
  const { guia } = partida.clasico.m236 || {};
  const recienLlega = guia && !guia.vet && !guia.fin && !guia.oculta && guia.p < 2;
  if (tieneCuenta() || !mitpet || recienLlega) return;
  const junto = busca(PAGINA === 'portada' ? '#hoy' : '.titulo-pag');
  junto.insertAdjacentHTML(
    'afterend',
    `<aside class="guarda-mitpet"><p><b>¿Quieres que ${escapa(mitpet.name)} te espere mañana?</b> Por ahora solo vive en este dispositivo. Con tu cuenta lo encuentras en cualquiera.</p><a class="btn verde-b" href="entrar.html?volver=${PAGINA === 'portada' ? 'index.html' : 'criatura.html'}#form-crear">Guardar a ${escapa(mitpet.name)}</a></aside>`,
  );
}

/* ---------- probar un juego sin haber adoptado ---------- */

function especieDeMuestra() {
  const especies = Object.keys(DATOS.esp);
  try {
    const anterior = sessionStorage.getItem(CLAVE_DE_LA_MUESTRA);
    if (especies.includes(anterior)) return anterior;
  } catch (error) {
    /* sin almacenamiento: una nueva cada vez */
  }
  const especie = especies[Math.floor(Math.random() * especies.length)];
  try {
    sessionStorage.setItem(CLAVE_DE_LA_MUESTRA, especie);
  } catch (error) {
    /* se juega igual */
  }
  return especie;
}

function mitpetDeMuestra() {
  const especie = especieDeMuestra();
  return { species: especie, name: DATOS.esp[especie][0], muestra: true };
}

/* Con quién se entra a un juego: con el Mitpet que acompaña o, si todavía no hay ninguno, con el de muestra. */
export const quienJuega = () => mitpetActivo() || mitpetDeMuestra();

/* La invitación de los juegos, arriba del contenido, para quien todavía no adopta. */
export function invitaAAdoptar() {
  const aviso = avisoDeAccion().lugar();
  if (mitpetActivo() || !aviso) return;
  aviso.insertAdjacentHTML(
    'afterend',
    '<div class="verde invita-visita"><b>Juegas con un Mitpet de muestra.</b> Lo que ganes se guarda igual. Con el tuyo entras a jugar y él también aprende. <a class="btn verde-b chico" href="adoptar.html">Adoptar un Mitpet</a></div>',
  );
}

/* ---------- la misma visita en otra pestaña ---------- */

/* Si en otra pestaña ya se creó o se abrió una cuenta, ésta deja de guardar como visita y se abre de nuevo con la cuenta. */
export function sigueALaCuenta() {
  addEventListener('storage', evento => {
    if (evento.key === 'mitopia_sesion' && evento.newValue && cuentaId === VISITA) {
      location.reload();
    }
  });
}
