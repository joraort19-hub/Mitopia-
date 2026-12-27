/* Lo que conteos.js necesita saber desde antes de que la página cargue: si es la primera vez que este dispositivo abre
   Mitopía y qué falló mientras tanto. Él llega al final, para no estorbar, aunque el resto de la página se haya roto.
   Fuente: herramientas/centro/recursos/conteos.pref.js */
(function () {
  var A = window.MITOPIA_AL_ABRIR = { fallas: [], estrena: false };
  try { A.estrena = !Object.keys(localStorage).some(function (k) { return /^mitopia/.test(k); }); } catch (e) { /* sin almacenamiento no se cuenta nada */ }
  addEventListener("error", function (e) { if (A.fallas.length < 20) A.fallas.push(e); });
  addEventListener("load", function () { var s = document.createElement("script"); s.src = "conteos.js"; document.head.appendChild(s); });
})();
