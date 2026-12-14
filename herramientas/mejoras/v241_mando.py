"""v24.1: caja «Chat de los clubes» en la pestaña Moderación del Centro de mando (mando-nube.js). Idempotente."""
P='/root/w/web/mitopia-web/mando-nube.js'
s=open(P).read()
if 'chatClubes' not in s:
    a='''    P.appendChild(h("div", { class: "dos" }, [cA, cR])); P.appendChild(cM); P.appendChild(cRe);'''
    assert a in s
    s=s.replace(a,'''    var cC = caja("Chat de los clubes");
    P.appendChild(h("div", { class: "dos" }, [cA, cR])); P.appendChild(cC); P.appendChild(cM); P.appendChild(cRe);''')
    a='''    function records() {'''
    s=s.replace(a,'''    var soloRep = true;
    function chatClubes() {
      cargando(cC.cuerpo);
      rpc("adm_chat", { p_solo_reportados: soloRep }).then(function (ms) {
        cC.cuerpo.innerHTML = "";
        var sel = h("select", { "aria-label": "Qué mensajes ver" }); [["1", "Solo los reportados"], ["0", "Todos (últimos 14 días)"]].forEach(function (x) { sel.appendChild(h("option", { value: x[0], text: x[1], selected: (x[0] === "1") === soloRep })); });
        sel.addEventListener("change", function () { soloRep = sel.value === "1"; chatClubes(); });
        cC.cuerpo.appendChild(h("p", null, ["Ver: ", sel, " ", boton("Actualizar", "azul", chatClubes)]));
        if (!ms.length) { cC.cuerpo.appendChild(h("p", { class: "mn-ok", text: soloRep ? "✓ No hay mensajes reportados en el chat de los clubes." : "Nadie ha escrito en los chats de los clubes estos días." })); }
        else {
          var t = h("table", { class: "tabla" }, [h("tr", null, ["Club", "Quién", "Mensaje", "Reportes", "Cuándo", ""].map(function (x) { return h("th", { text: x }); }))]);
          ms.forEach(function (m) {
            t.appendChild(h("tr", { class: m.oculto ? "mn-oculto" : "" }, [h("td", { text: m.club || "?" }), h("td", { text: m.de_nick || "?" }), h("td", { class: "mn-msg", text: m.texto }),
              h("td", { class: "c", text: (m.reportes | 0) + (m.oculto ? " · oculto" : "") }), h("td", { text: cuando(m.creado) }),
              h("td", null, [boton("Borrar", "rosa", function () { if (!confirm("¿Borrar este mensaje del chat?")) return; rpc("adm_borrar_mensaje", { p_donde: "club", p_id: m.id }).then(function () { aviso("Mensaje borrado."); chatClubes(); }).catch(function (e) { aviso(e.message, true); }); }),
                m.reportes > 0 ? boton(m.oculto ? "Está bien, mostrarlo" : "Está bien, quitar reportes", "verde-b", function () { rpc("adm_chat_mostrar", { p_id: m.id }).then(function () { aviso("Listo."); chatClubes(); }).catch(function (e) { aviso(e.message, true); }); }) : null,
                boton("Ver jugador", "", function () { abre("jugadores", true); setTimeout(function () { var f = paneles.jugadores.querySelector(".mn-ficha"); if (f) abreFicha(m.de, f); }, 300); })])]));
          });
          cC.cuerpo.appendChild(h("div", { class: "mn-desliza" }, [t]));
        }
        cC.cuerpo.appendChild(h("p", { class: "nota", text: "El servidor no deja pasar groserías, teléfonos, correos, direcciones, enlaces, redes ni contraseñas. Si dos jugadores reportan un mensaje, se oculta solo hasta que lo revises. Para pausar una cuenta usa «Ver jugador»." }));
      }).catch(function (e) { fallo(cC.cuerpo, e); });
    }
    function records() {''',1)
    a='    alertas(); reportes(); mensajes(); records();'
    assert a in s
    s=s.replace(a,'    alertas(); reportes(); chatClubes(); mensajes(); records();')
    open(P,'w').write(s)
    print('mando: chat agregado')
else: print('mando: ya estaba')
