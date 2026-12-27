/* v25.1 · Mitopía no se deja incrustar en páginas de otros sitios (así nadie puede taparla con botones falsos) */
(function(){try{if(window.top!==window.self){var mio=!1;try{mio=window.top.location.origin===location.origin}catch(e){}if(!mio){document.documentElement.style.display="none";try{window.top.location=location.href}catch(e){}}}}catch(e){}})();
/* v24.5 · el contenido espera invisible hasta que el portal lo dibuja (sin saltos); a los 3.2 s se muestra pase lo que pase */
(function(){try{var h=document.documentElement;h.classList.add("cargando245");setTimeout(function(){h.classList.remove("cargando245")},3200)}catch(e){}})();
/* preferencias que se aplican antes de dibujar la página: letra, movimiento, modo noche y ahorro de datos */
(function(){try{var p=JSON.parse(localStorage.getItem('mitopia_pref')||'{}'),h=document.documentElement,c='',H=new Date().getHours();if(p.letra==='grande')c+=' letra-grande';if(p.letra==='enorme')c+=' letra-enorme';if(p.quieto||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&p.quieto!==false))c+=' quieto';if(p.noche==='si'||(p.noche!=='no'&&(H>=20||H<6)))c+=' noche';if(p.ahorro||(navigator.connection&&navigator.connection.saveData&&p.ahorro!==false))c+=' ahorro';if(p.dens&&p.dens!=='comoda')c+=' dens-'+p.dens;if(p.contraste||(window.matchMedia&&matchMedia('(prefers-contrast: more)').matches&&p.contraste!==false))c+=' contraste';if(p.dalton)c+=' dalton';if(p.espacio)c+=' espacio';if(p.facil)c+=' facil';if(p.unamano)c+=' unamano';if(p.luci)c+=(c.indexOf(' noche')<0?' noche':'')+' luci';if(p.acento&&/^#[0-9a-fA-F]{6}$/.test(p.acentoC||'')){h.style.setProperty('--acento-p',p.acentoC);c+=' acento-p'}c+=H<6||H>=20?' m-noche':H<9?' m-amanecer':H<18?' m-dia':' m-tarde';h.className+=c}catch(e){}})();
/* v23.0 · tema del portal antes de dibujar */
(function(){try{var p=JSON.parse(localStorage.getItem('mitopia_pref')||'{}')||{},G=null;try{var o=JSON.parse(localStorage.getItem('mitopia_tema_global')||'null');G=o&&o.g;if(G&&(!G.piel||G.hasta&&Date.parse(G.hasta)<=Date.now()))G=null}catch(e){}var v=G&&G.modo==='forzar'?G.piel:p.piel||(G?G.piel:'principal'),h=document.documentElement,L=['principal','bosque','aurora','real','nevada','nochebuena','jengibre','clasico'];if(v==='auto'){var d=new Date(),m=d.getMonth();v=m===11||(m===0&&d.getDate()<=6)?'nevada':'principal'}if(L.indexOf(v)<0)v='principal';h.setAttribute('data-piel',v);if(p.pielFondo==='tema')h.className+=' piel-fondo'}catch(e){document.documentElement.setAttribute('data-piel','principal')}})();
/* lugares */
/* Lugares de cada tierra: «?en=<lugar>» viste la página con la escena de ese lugar (lugares.js). Una acción o un
   formulario que vuelve a la misma página te deja en el mismo lugar; pescar o buscar conchas en el Centro de Mitopía trae su postal.
   Va en pref.js porque se decide antes de que la página se pinte. Fuente: herramientas/paquetes/recursos/lugares.pide.js */
(function () {
  var POSTAL_DE_LA_ACCION = {"isla.html":{"manantial":"isla-rio","playa":"isla-orilla-del-rio"}};      /* { página: { acción: lugar } } */
  var LUGAR_DE_LA_PAGINA = {"curiosidades.html":"coralina-baul-de-las-mareas"};   /* { página: el lugar donde está siempre, aunque no se pida } */
  var PAGINAS_SIN_LUGARES = ["buscar.html"];   /* ahí «en» es un filtro de la búsqueda */
  var CLAVE_VALIDA = /^[a-z0-9-]{3,48}$/;
  var MEMORIA = "mitopia_lugar";               /* la escribe lugares.js */

  /* El lugar donde estabas, solo si vienes de esta misma página (una acción o un formulario). */
  function lugarRecordado(pagina) {
    var nota = null, origen = null;
    try { nota = JSON.parse(sessionStorage.getItem(MEMORIA) || "null"); } catch (e) { /* nota ilegible */ }
    try { origen = document.referrer ? new URL(document.referrer) : null; } catch (e) { /* sin origen */ }
    var vienesDeAqui = origen && origen.origin === location.origin && origen.pathname === location.pathname;
    if (nota && nota.p === pagina && typeof nota.k === "string" && vienesDeAqui) return nota.k;
    if (nota) sessionStorage.removeItem(MEMORIA);
    return "";
  }

  try {
    var consulta = new URLSearchParams(location.search);
    var pagina = location.pathname.split("/").pop() || "index.html";
    var lugar = consulta.get("en") || "";
    if (!lugar) {
      lugar = lugarRecordado(pagina);
      if (lugar) {                             /* la dirección vuelve a decir dónde estás */
        consulta.set("en", lugar);
        history.replaceState(null, "", location.pathname + "?" + consulta.toString() + location.hash);
      }
    }
    if (!lugar && Object.prototype.hasOwnProperty.call(LUGAR_DE_LA_PAGINA, pagina)) lugar = LUGAR_DE_LA_PAGINA[pagina];
    var postales = POSTAL_DE_LA_ACCION[pagina] || {}, accion = consulta.get("accion") || "";
    if (Object.prototype.hasOwnProperty.call(postales, accion)) lugar = postales[accion];
    if (PAGINAS_SIN_LUGARES.indexOf(pagina) < 0 && CLAVE_VALIDA.test(lugar)) {
      document.documentElement.setAttribute("data-lq", lugar);
      document.write('<script src="lugares.js"><\/script>');
    }
  } catch (e) { /* sin lugares la página funciona como siempre */ }
})();
/* fin lugares */
/* instante */
/* El marco no parpadea (páginas que abren al instante). Lo que es igual en todas las páginas —la barra de la cuenta,
   el listón, la barra del jugador con tu Mitpet y tus Mitopuntos, el menú lateral y la barra de abajo— se pone como
   quedó en la página anterior antes del primer cuadro. En cuanto carga, el portal lo vuelve a dibujar con lo de
   ahora. Lo guarda el portal al salir de cada página (bloque «instante» de portal.js) en la memoria de la pestaña.
   Va en pref.js porque tiene que pasar antes de que la página se pinte.
   Fuente: herramientas/primera-pantalla/recursos/instante.pref.js */
(function () {
  var GUARDADO = "mitopia_marco";             /* { de, partes: { selector: html }, barra: { html, noVa } } */
  var SESION = "mitopia_sesion";              /* de quién es la partida abierta en este aparato */
  var PUESTA = "data-marco-puesto";           /* la parte ya está puesta: no se esconde mientras la página carga */
  var BARRA = "abajo";                        /* la barra de abajo no viene en la página: aquí se adelanta */
  var ADELANTADA = "data-adelantada";         /* así sabe el portal que la barra la puso este archivo */
  var DE_PASO = /[?&]accion=pref(&|$)/;       /* al guardar las preferencias: sale enseguida, sin leer la partida */

  function lee() {
    try {
      var marco = JSON.parse(sessionStorage.getItem(GUARDADO) || "null");
      return marco && marco.partes && marco.de === (localStorage.getItem(SESION) || "") ? marco : null;
    } catch (e) {
      return null;                            /* sin memoria la página carga como siempre */
    }
  }

  var marco = lee();
  if (!marco || DE_PASO.test(location.search)) return;
  var faltan = Object.keys(marco.partes), faltaLaBarra = !!marco.barra;

  /* La barra de abajo, con encendida la pestaña de esta página. No va en las páginas que el portal le dijo. */
  function ponLaBarra(cuerpo) {
    var tipo = cuerpo.getAttribute("data-pagina") || "", noVa = marco.barra.noVa || {};
    if (tipo === noVa.tipo || (noVa.direccion && location.pathname.indexOf(noVa.direccion) >= 0)) return;
    var barra = document.createElement("nav");
    barra.id = BARRA;
    barra.setAttribute(ADELANTADA, "");
    barra.innerHTML = marco.barra.html;
    [].forEach.call(barra.querySelectorAll("a[data-paginas]"), function (pestana) {
      if (pestana.getAttribute("data-paginas").split(" ").indexOf(tipo) >= 0) pestana.setAttribute("aria-current", "page");
    });
    cuerpo.appendChild(barra);
  }

  /* Pone cada parte en cuanto la página la trae. */
  function pon() {
    faltan = faltan.filter(function (selector) {
      var parte = document.querySelector(selector);
      if (parte) {
        parte.innerHTML = marco.partes[selector];
        parte.setAttribute(PUESTA, "");
      }
      return !parte;
    });
    if (faltaLaBarra && document.body) {
      faltaLaBarra = false;
      ponLaBarra(document.body);
    }
    if (!faltan.length && !faltaLaBarra) vigia.disconnect();
  }

  var vigia = new MutationObserver(pon);
  vigia.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { vigia.disconnect(); });
})();
/* fin instante */
/* mundo */
/* El mundo de hoy: lo que JROV decide en el Centro de mando y vale para todos (silencio, aviso, tema, mantenimiento,
   lo que está cerrado, las palancas de la economía, los destacados y los días de premio doble). en-linea.js lo trae del
   servidor cada minuto y lo deja en este dispositivo; aquí se lee, porque pref.js corre antes que todo lo demás.
   Si nunca ha llegado o ya es viejo, no hay nada cerrado ni doble y las palancas son las de fábrica (las sabe quien las usa).
   Fuente: herramientas/centro/recursos/mundo.pref.js */
(function () {
  var CLAVE = "mitopia_mundo", MINUTO = 6e4, SE_FIA = 720 * MINUTO, SE_FIA_DEL_MANTENIMIENTO = 60 * MINUTO;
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

  var MUNDO = window.MITOPIA_MUNDO = {
    guarda: function (m) { try { localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), m: m })); } catch (e) { /* sin espacio: se vuelve a preguntar */ } },
    edad: function () { return edad(nota()); },
    lee: function (que) { return lee(que); },
    cerrado: function (que) { var a = lee("apagados"); return Array.isArray(a) && a.indexOf(que) >= 0; },
    /* el mantenimiento que le toca a esta página, o null */
    mantenimiento: function () {
      var pagina = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
      try { if (sessionStorage.getItem("mitopia_adm") || SIN_MANTENIMIENTO.test(pagina)) return null; } catch (e) { return null; }
      return lee("mantenimiento", SE_FIA_DEL_MANTENIMIENTO);
    },
    /* « hasta las 9:00 p. m.», o el día y la hora si no es hoy */
    hastaCuando: function (f) {
      if (!f) return "";
      var d = new Date(f), hora = (d.getHours() % 12 === 1 ? "la " : "las ") + d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
      return d.toDateString() === new Date().toDateString() ? " hasta " + hora : " hasta el " + d.toLocaleDateString("es-MX", { day: "numeric", month: "long" }) + " a " + hora;
    },
    /* ¿hay algo para mundo.js? */
    hayQueVer: function () {
      var cerrados = lee("apagados"), destacados = lee("destacados");
      return !!(MUNDO.mantenimiento() || lee("aviso") || lee("doble") || cerrados && cerrados.length || destacados && Object.keys(destacados).length);
    }
  };
  /* si ya se sabe que hay algo que enseñar, se pinta junto con la página: así nada brinca al llegar */
  if (MUNDO.hayQueVer()) document.write('<script src="mundo.js"><\/script>');
})();
/* fin mundo */
/* conteos */
/* Lo que conteos.js necesita saber desde antes de que la página cargue: si es la primera vez que este dispositivo abre
   Mitopía y qué falló mientras tanto. Él llega al final, para no estorbar, aunque el resto de la página se haya roto.
   Fuente: herramientas/centro/recursos/conteos.pref.js */
(function () {
  var A = window.MITOPIA_AL_ABRIR = { fallas: [], estrena: false };
  try { A.estrena = !Object.keys(localStorage).some(function (k) { return /^mitopia/.test(k); }); } catch (e) { /* sin almacenamiento no se cuenta nada */ }
  addEventListener("error", function (e) { if (A.fallas.length < 20) A.fallas.push(e); });
  addEventListener("load", function () { var s = document.createElement("script"); s.src = "conteos.js"; document.head.appendChild(s); });
})();
/* fin conteos */
