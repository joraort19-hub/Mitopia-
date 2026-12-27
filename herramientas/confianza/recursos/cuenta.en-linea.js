  /* ---------- borrar mi cuenta ----------
     La pide Ajustes (borrar-cuenta.js), que ya comprobó la contraseña contra la de este dispositivo. Aquí se vuelve a
     entrar con ella, porque el servidor solo borra a quien acaba de escribirla, y se le pide que quite la cuenta.
     Responde { ok, id } (`id` falta si la cuenta no estaba en línea) o { ok: false, motivo }; el motivo es «red»,
     «espera», «clave», «falta_pin», «pin» o «servidor», este con lo que dijo el servidor en `detalle`.
     Mientras se borra no sube nada: una partida que llegara después volvería a dejar datos en la nube. */
  var NADA_MAS_SUBE = new Promise(function () {});
  function motivoDe(error) {
    var m = String(error && error.message || "");
    if (error && error.status === 429 || /rate limit|too many/i.test(m)) return { ok: false, motivo: "espera" };
    if (/fetch|network|load failed|biblioteca/i.test(m)) return { ok: false, motivo: "red" };
    return { ok: false, motivo: "servidor", detalle: texto(m, 160) };
  }
  /* ¿el perfil con el que está conectada esta página sigue en el servidor? */
  function sigueEnLinea() {
    if (estado !== "conectado" || !yo) return Promise.resolve(false);
    return cliente.from("perfiles").select("id").eq("id", yo.id).maybeSingle().then(function (r) { if (r.error) throw r.error; return !!r.data; });
  }
  function borraLaCuenta(clave, pin) {
    var L = local();
    if (!activo) return Promise.resolve({ ok: true });
    return biblioteca().then(function () {
      crea(false);
      return Promise.all([credenciales(L.nick, clave), subiendo]);
    }).then(function (x) {
      subiendo = NADA_MAS_SUBE;
      return cliente.auth.signInWithPassword(x[0]);
    }).then(function (r) {
      if (r.error) {
        if (!/invalid login|invalid credentials/i.test(r.error.message || "")) throw r.error;
        /* con esa contraseña no hay cuenta en línea: nunca se conectó o ya se había borrado desde otro dispositivo */
        return sigueEnLinea().then(function (sigue) { return sigue ? { ok: false, motivo: "clave" } : { ok: true }; });
      }
      var id = r.data.session.user.id;
      return cliente.rpc("borrar_mi_cuenta", { p_confirma: L.nick, p_pin: pin || null }).then(function (s) {
        if (s.error) throw s.error;
        if (!s.data || !s.data.ok) return { ok: false, motivo: s.data && s.data.motivo || "servidor" };
        var listo = { ok: true, id: id };
        return cliente.auth.signOut({ scope: "local" }).then(function () { return listo; }, function () { return listo; });
      });
    }).catch(motivoDe).then(function (final) { if (!final.ok) subiendo = null; return final; });
  }
