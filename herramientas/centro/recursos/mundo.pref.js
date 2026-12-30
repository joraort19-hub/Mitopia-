/* El mundo de hoy: lo que JROV decide en el Centro de mando y vale para todos (silencio, aviso, tema, mantenimiento,
   lo que está cerrado, las palancas de la economía, los destacados y los días de premio doble). en-linea.js lo trae del
   servidor cada minuto y lo deja en este dispositivo; aquí se lee, porque pref.js corre antes que todo lo demás.
   Si nunca ha llegado o ya es viejo vale lo de fábrica: nada doble, las palancas de siempre (las sabe quien las usa) y en pausa lo
   que necesita gente (supabase/v32.0-social.sql).
   Fuente: herramientas/centro/recursos/mundo.pref.js */
(function () {
  var CLAVE = "mitopia_mundo", MINUTO = 6e4, SE_FIA = 720 * MINUTO, SE_FIA_DEL_MANTENIMIENTO = 60 * MINUTO;
  var EN_PAUSA_DE_FABRICA = ["clubes", "trueques", "retos", "metas"];
  var SIN_MANTENIMIENTO = /^(entrar|mando)$/;      /* por aquí entra la administración */

  function nota() {
    try { var n = JSON.parse(localStorage.getItem(CLAVE)); return n && n.m && typeof n.m === "object" ? n : null; } catch (e) { return null; }
  }
  function edad(n) { var ms = n ? Date.now() - n.t : NaN; return ms >= 0 ? ms : Infinity; }
  /* «hasta» viene con la hora del servidor: cuenta lo que faltaba al llegar menos lo que ha pasado desde entonces, sin
     fiarse del reloj del dispositivo */
  function sigue(n, hasta) { return !hasta || Date.parse(hasta) - Date.parse(n.m.hora) > edad(n); }
  function lee(que, tope) {
    var n = nota(), x = n && edad(n) < (tope || SE_FIA) ? n.m[que] : null;
    return x && sigue(n, x.hasta) ? x : null;
  }

  function apagados() { var a = lee("apagados"); return Array.isArray(a) ? a : EN_PAUSA_DE_FABRICA; }

  var MUNDO = window.MITOPIA_MUNDO = {
    /* `nube`: la dirección del servidor que lo mandó; de ahí salen también los dibujos aprobados (MITOPIA_DIBUJOS) */
    guarda: function (m, nube) { m.nube = nube; try { localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), m: m })); } catch (e) { /* sin espacio: se vuelve a preguntar */ } },
    edad: function () { return edad(nota()); },
    lee: function (que, tope) { return lee(que, tope); },
    cerrado: function (que) { return apagados().indexOf(que) >= 0; },
    /* <html data-abierto="clubes trueques">: con eso la hoja de estilo esconde los enlaces a lo que está en pausa (data-social) */
    marca: function () {
      document.documentElement.setAttribute("data-abierto", EN_PAUSA_DE_FABRICA.filter(function (que) { return !MUNDO.cerrado(que); }).join(" "));
    },
    /* el mantenimiento que le toca a esta página, o null */
    mantenimiento: function () {
      var pagina = MITOPIA_HOJA.nombre;
      try { if (sessionStorage.getItem("mitopia_adm") || SIN_MANTENIMIENTO.test(pagina)) return null; } catch (e) { return null; }
      return lee("mantenimiento", SE_FIA_DEL_MANTENIMIENTO);
    },
    /* « hasta las 9:00 p. m.», o el día y la hora si no es hoy */
    hastaCuando: function (f) {
      if (!f) return "";
      var d = new Date(f), hora = (d.getHours() % 12 === 1 ? "la " : "las ") + MITOPIA_VOZ.hora(d);
      return d.toDateString() === new Date().toDateString() ? " hasta " + hora : " hasta el " + MITOPIA_VOZ.dia(d) + " a " + hora;
    },
    /* ¿hay algo para mundo.js? */
    hayQueVer: function () {
      var hayJuegoCerrado = apagados().some(function (que) { return que.indexOf("juego:") === 0; }), destacados = lee("destacados");
      return !!(MUNDO.mantenimiento() || lee("aviso") || lee("doble") || hayJuegoCerrado || destacados && Object.keys(destacados).length);
    }
  };
  MUNDO.marca();
  /* si ya se sabe que hay algo que enseñar, se pinta junto con la página: así nada brinca al llegar */
  if (MUNDO.hayQueVer()) document.write('<script src="mundo.js"><\/script>');
})();
