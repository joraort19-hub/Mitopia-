/* v25.4 · Lugares de cada tierra (ilustraciones de JROV, paquetes 2 y 3).
   Cada letrero de un mapa abre su página de siempre con «?en=<tierra>-<lugar>»: la página se viste de ese lugar
   (su escena, su tierra en las migas y en la flecha de volver, y quien atiende ahí). Sin «?en=» todo queda como antes.
   Este archivo solo se carga cuando hace falta (lo pide pref.js) y corre antes de que se pinte la página: no hay saltos.
   Tabla generada por herramientas/paquetes123/lugares.py: no se edita a mano. */
(function () {
  "use strict";
  var d = document, H = d.documentElement, q = H.getAttribute("data-lq") || "";
  H.removeAttribute("data-lq");
  var T = /*TIERRAS*/, L = /*LUGARES*/, ALIAS = /*ALIAS*/, POSTAL = /*POSTAL*/;
  var f = location.pathname.split("/").pop() || "index.html";
  var k = ALIAS[f] && ALIAS[f][q] || q, g = Object.prototype.hasOwnProperty.call(L, k) ? L[k] : null;
  var S = null; try { S = sessionStorage; } catch (e) {}
  if (!g || g[0] !== f) { try { S && S.removeItem("mitopia_lugar"); } catch (e) {} return; }
  var t = k.split("-")[0], ti = T[t], postal = !!POSTAL[k];
  var el = function (n, c, x) { var e = d.createElement(n); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var imagen = function (alt, prio) {
    var b = "img/interiores/int-" + k + "-", z = "(max-width:700px) 96vw, (max-width:1100px) 80vw, 900px", p = el("picture", "esc"), s, i;
    s = el("source"); s.type = "image/avif"; s.setAttribute("srcset", [640, 1280, 1920, 2688].map(function (w) { return b + w + ".avif " + w + "w"; }).join(", ")); s.setAttribute("sizes", z); p.appendChild(s);
    s = el("source"); s.type = "image/webp"; s.setAttribute("srcset", [640, 1280, 1920].map(function (w) { return b + w + ".webp " + w + "w"; }).join(", ")); s.setAttribute("sizes", z); p.appendChild(s);
    i = el("img"); i.width = 2688; i.height = 1512; i.alt = alt; i.decoding = "async"; if (prio) i.setAttribute("fetchpriority", "high"); i.src = b + "1280.webp"; p.appendChild(i);
    return p;
  };

  /* ---- postal: el Río y la Orilla de la Isla son un toque en el mapa; su ilustración sale con lo que encontraste ---- */
  if (postal) {
    var abre = function () {
      var a = d.getElementById("aviso"), u = new URLSearchParams(location.search);
      if (!a || a.hidden || !u.has("aviso") || !a.textContent || d.querySelector(".postal254") || !window.HTMLDialogElement) return;
      var D = el("dialog", "postal254"), fig = el("figure", "escena22 lug254"), c = el("div", "postal254-c"), b = el("button", "btn verde-b", "Seguir paseando");
      D.setAttribute("aria-label", g[1]); fig.appendChild(imagen(g[2], 0));
      c.appendChild(el("p", "lugar254", g[1] + " · " + ti[0])); c.appendChild(el("p", "postal254-t" + (a.classList.contains("mal") ? " mal" : ""), a.textContent));
      b.type = "button"; c.appendChild(b); D.appendChild(fig); D.appendChild(c); d.body.appendChild(D);
      var cierra = function () { try { D.close(); } catch (e) {} D.remove(); };
      b.addEventListener("click", cierra); D.addEventListener("click", function (e) { e.target === D && cierra(); }); D.addEventListener("close", function () { D.remove(); });
      a.hidden = !0;
      try { D.showModal(); b.focus({ preventScroll: !0 }); } catch (e) { a.hidden = !1; D.remove(); }
    };
    d.addEventListener("DOMContentLoaded", function () { setTimeout(abre, 0); });
    return;
  }

  /* ---- lugar: la página se viste antes de pintarse ---- */
  H.setAttribute("data-lugar", k); H.setAttribute("data-lugar-t", t);
  try { S && S.setItem("mitopia_lugar", JSON.stringify({ p: f, k: q })); } catch (e) {}
  var hecho = {}, obs = null;
  var paso = function (fin) {
    var m = d.getElementById("contenido"); if (!m) return;
    var mig = m.querySelector("nav.migas"), tit = m.querySelector(".titulo-pag"), ir = m.querySelector("nav.ir-a"), x, a, n;
    if (d.body && !hecho.b) { hecho.b = 1; if (f !== "mapa.html") d.body.setAttribute("data-tierra", t); d.body.style.setProperty("--t238", ti[2]); }
    if (!hecho.mig && mig && (tit || fin)) {
      hecho.mig = 1; x = mig.querySelector("[aria-current]");
      if (x && f !== "mapa.html") {
        while (mig.firstChild && mig.firstChild !== x) mig.removeChild(mig.firstChild);
        [["index.html", "Inicio"], ["mapa.html", "Mapa del mundo"], [ti[1], ti[0]]].forEach(function (c) { a = el("a", "", c[1]); a.href = c[0]; mig.insertBefore(a, x); mig.insertBefore(el("i"), x); });
      }
    }
    if (!hecho.tit && tit && (ir || fin)) {
      hecho.tit = 1; a = tit.querySelector("a.volver");
      if (a) { a.setAttribute("href", ti[1]); a.setAttribute("data-padre", ti[1]); a.setAttribute("aria-label", "Volver a " + ti[0]); }
      x = tit.querySelector("h1");
      if (x) { n = el("div", "lugar254"); n.appendChild(el("i", "ic ic-mapa")).setAttribute("aria-hidden", "true"); n.appendChild(d.createTextNode(g[1] + " · ")); a = el("a", "", ti[0]); a.href = ti[1]; n.appendChild(a); x.parentNode.insertBefore(n, x); }
    }
    if (!hecho.esc && (ir || tit) && ((ir || tit).nextSibling || fin)) {
      hecho.esc = 1; var ancla = ir || tit, fig = el("figure", "escena22 lug254" + (g[4] ? " " + g[4] : ""));
      fig.appendChild(imagen(g[2], 1)); ancla.parentNode.insertBefore(fig, ancla.nextSibling);
      if (g[3]) {
        n = el("div", "anf254"); x = el("img"); x.src = "img/especies/" + g[3][1] + ".svg"; x.width = 64; x.height = 64; x.alt = ""; n.appendChild(x);
        a = el("p"); a.appendChild(el("b", "", g[3][0])); a.appendChild(d.createTextNode(" te recibe: «" + g[3][2] + "»")); n.appendChild(a);
        fig.parentNode.insertBefore(n, fig.nextSibling);
      }
    }
    /* la escena y el tendero de la Isla que traía la página no se descargan (quedan ocultos por la hoja de estilo) */
    [].forEach.call(m.querySelectorAll(".escena22:not(.lug254) picture" + (t === "isla" ? "" : ", .interior.tendero picture")), function (p) {
      [].forEach.call(p.querySelectorAll("source"), function (s) { s.remove(); }); var i = p.querySelector("img[src]"); if (i) { i.removeAttribute("srcset"); i.removeAttribute("src"); }
    });
    if (fin && obs) { obs.disconnect(); obs = null; }
  };
  try { obs = new MutationObserver(function () { paso(0); }); obs.observe(H, { childList: !0, subtree: !0 }); } catch (e) {}
  d.addEventListener("DOMContentLoaded", function () { paso(1); });
})();
