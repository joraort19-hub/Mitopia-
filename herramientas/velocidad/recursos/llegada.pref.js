/* Quien está de visita y todavía no tiene Mitpet ve la bienvenida, que ya viene escrita en la portada: no hay que esperar al portal
   para enseñarla, ni bajar los dibujos de lo que no le toca. Se sabe antes de pintar por lo que este aparato guarda de su partida.
   La seña es la misma que después pone el portal (abreLaPagina). Fuente: herramientas/velocidad/recursos/llegada.pref.js */
(function () {
  var PARTIDA = "mitopia_v1:visita", SIN_NINGUNO = '{"pets":[]';      /* así empieza la parte donde van sus Mitpets */
  try {
    if (localStorage.getItem("mitopia_sesion") || sessionStorage.getItem("mitopia_sesion_tmp")) return;
    var suyos = localStorage.getItem(PARTIDA + ":pets");
    var ninguno = suyos ? suyos.indexOf(SIN_NINGUNO) === 0 : !localStorage.getItem(PARTIDA);
    if (ninguno) document.documentElement.classList.add("sin-mitpet", "de-visita");
  } catch (e) { /* sin memoria, lo dice el portal */ }
})();
