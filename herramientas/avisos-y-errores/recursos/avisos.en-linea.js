  /* ---------- un regalo que espera ----------
     La cuenta va en la pastilla (en el celular, en el menú); la primera vez en cada visita también sale una tarjeta en
     el rincón de avisos. Fuente: herramientas/avisos-y-errores/recursos/avisos.en-linea.js */
  function avisaDeLosRegalos() {
    var YA_LO_DIJE = "mitopia_regalos_dichos", DURA = 9000, dichos = 0;
    try { dichos = +sessionStorage.getItem(YA_LO_DIJE) || 0; } catch (e) { /* sin memoria: se vuelve a decir */ }
    if (pendientes <= dichos || !window.MITOPIA_AVISOS || pagina().p === "jugadores") return;
    try { sessionStorage.setItem(YA_LO_DIJE, pendientes); } catch (e) { /* sin memoria: se vuelve a decir */ }
    var tarjeta = el("a", "ra-tarjeta aviso236");
    tarjeta.href = "plaza.html?hoja=jugadores#buzon";
    tarjeta.setAttribute("role", "status");
    tarjeta.appendChild(el("span", "a236-ic", "🎁"));
    tarjeta.appendChild(el("b", null, pendientes === 1 ? "Tienes un regalo esperando" : "Tienes " + pendientes + " regalos esperando"));
    tarjeta.appendChild(el("small", null, "Ábrelos en tu buzón del Mundo en línea."));
    window.MITOPIA_AVISOS.mensaje(tarjeta, { dura: DURA });
  }
