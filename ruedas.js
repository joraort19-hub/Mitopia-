/* Mitopía v23.2 · Ruedas de la suerte ilustradas por JROV.
   Cada rueda son dos capas: el disco (gira, con los premios encima) y el marco fijo (aro, puntero y centro).
   Rueda22.crea(elemento, tipo, etiquetas[12]) → { gira(casilla, ms) } ; la casilla k está a k·30° del puntero. */
(function () {
  "use strict";
  // proporción ancho/alto, centro x, centro y (fracción del marco), diámetro del disco (fracción del ancho), radio del centro / radio del disco
  var R = { clasica: [0.9737, 0.4992, 0.5123, 0.8331, 0.2834], neon: [0.9534, 0.4992, 0.5225, 0.8061, 0.2594], fantasia: [0.9812, 0.4992, 0.5338, 0.7712, 0.3402], vip: [0.9548, 0.4992, 0.5218, 0.8359, 0.3401], dulce: [0.9362, 0.4991, 0.5311, 0.8688, 0.3059] };
  var BASE = (document.currentScript && /juegos3d\//.test(location.pathname)) ? "../" : "";
  function crea(el, tipo, et, base) {
    var g = R[tipo] || R.clasica, b = base != null ? base : BASE, rad = g[3] * 50;
    el.classList.add("r22"); el.setAttribute("data-r", tipo);
    el.style.setProperty("--ar", g[0]); el.style.setProperty("--cx", g[1]); el.style.setProperty("--cy", g[2]); el.style.setProperty("--d", g[3]);
    el.style.setProperty("--r0", (rad * (g[4] + 0.07)).toFixed(2) + "cqi"); el.style.setProperty("--len", (rad * (0.9 - g[4] - 0.07)).toFixed(2) + "cqi");
    var img = function (n) { return b + "img/ruedas/" + n + "-" + tipo; };
    el.innerHTML = '<div class="r22-disco" style="background-image:image-set(url(' + img("disco") + '.webp) 1x,url(' + img("disco") + '-2x.webp) 2x)">' +
      (et || []).map(function (x, k) { return '<span style="--a:' + k * 30 + 'deg">' + x + "</span>"; }).join("") + "</div>" +
      '<img class="r22-marco" src="' + img("marco") + '.webp" srcset="' + img("marco") + ".webp 600w," + img("marco") + '-2x.webp 1200w" sizes="(max-width:520px) 92vw, 440px" width="600" height="' + Math.round(600 / g[0]) + '" alt="" draggable="false">';
    var d = el.firstChild, giro = 0, quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    return {
      disco: d,
      gira: function (k, ms) {
        ms = quieto ? 600 : (ms || 4200);
        var extra = (Math.random() - 0.5) * 16, fin = giro - (giro % 360) + 360 * (quieto ? 1 : 6) + ((360 - k * 30) % 360) + extra;
        d.style.transitionDuration = ms + "ms"; d.style.transform = "rotate(" + fin + "deg)"; giro = fin;
        return new Promise(function (ok) { setTimeout(ok, ms + 80); });
      }
    };
  }
  window.Rueda22 = { crea: crea, tipos: Object.keys(R) };
})();
