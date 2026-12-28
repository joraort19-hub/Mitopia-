/* Centro de mando · pestaña «Arte»: lo que falta ilustrar, en el orden en que conviene, y el camino de un dibujo hasta su
   lugar: se sube al taller (nadie más lo ve), se mira en la página de verdad y, al aprobarlo, sale en menos de un minuto.
   mando-nube.js le da sus piezas en `u` (ver mando-mundo.js); los dibujos los mide y los reduce mando-arte-mesa.js; la lista
   viene en mando-arte.json. En el servidor: supabase/v28.4.2-taller.sql.
   Fuente: herramientas/taller/recursos/mando-arte.js */
(function () {
  "use strict";
  (window.MITOPIA_PANELES = window.MITOPIA_PANELES || []).push({ id: "arte", icono: "🎨", titulo: "Arte", carga: carga });

  const LISTA = "mando-arte.json", MUESTRA = "mitopia_muestra";
  const LADO_DEL_ORIGINAL = 2048, LADO_MAYOR = 4096, LADO_DE_OBJETO = 560, LADO_SUELTO = 640;
  const SIRVE_LA_FIRMA = 3600;                                   // segundos que dura la dirección de un dibujo del taller
  const ESTADOS = { falta: "Falta", espera: "Por aprobar", visible: "Ya se ve", guardado: "Para la próxima versión" };
  const PANTALLAS = { compu: ["Computadora", 1280, 800], celular: ["Celular", 390, 780] };
  const MESA = () => window.MITOPIA_MESA;

  let u, h, grupos = [], piezas = new Map(), taller = new Map(), firmas = new Map(), partes = {};
  const recientes = new Map();                                   // lo que se subió desde esta página: no hace falta volver a bajarlo
  const filtro = { texto: "", estado: "" };

  async function carga(piezasDelCentro, panel) {
    u = piezasDelCentro; h = u.h;
    u.cargando(panel);
    try {
      grupos = await (await fetch(LISTA)).json();
      piezas = new Map(grupos.flatMap(grupo => grupo.piezas.map(pieza => [pieza.id, completa(pieza, grupo)])));
      await lee();
    } catch (e) { u.fallo(panel, e); return; }
    panel.innerHTML = "";
    partes = { sube: u.caja("Sube tus dibujos"), espera: u.caja("Por aprobar"), falta: u.caja("Lo que falta ilustrar"), listos: u.caja("Los que ya aprobaste") };
    Object.keys(partes).forEach(nombre => { partes[nombre].classList.add("ta-" + nombre); panel.appendChild(partes[nombre]); });
    zonaParaSoltar(partes.sube.cuerpo);
    pinta();
  }

  /* ---------- las piezas ---------- */
  /* lo que un grupo dice (lienzo, fondo, dónde va…) vale para sus piezas, menos en lo que cada una diga por su cuenta */
  function completa(pieza, grupo) {
    const toda = { ...grupo, piezas: undefined, ...pieza, grupo: grupo.id };
    if (toda.objeto) toda.archivos = { ["img/objetos/arte/" + toda.objeto + ".webp"]: LADO_DE_OBJETO };
    toda.acomodo = toda.acomodo || "ras";
    return toda;
  }
  function piezaDeObjeto(id) {
    const suya = "obj-" + id;
    return piezas.get(suya) || completa({ id: suya, objeto: id, nombre: u.datos.acc[id][0], lienzo: [1024, 1024], fondo: "transparente", donde: "Mochila, tiendas, Biblia y Gran Colección" }, {});
  }
  /* la pieza de un renglón del taller, aunque ya no esté en la lista */
  function piezaDe(fila) {
    const id = fila.pieza.replace(/^obj-/, "");
    if (piezas.has(fila.pieza)) return piezas.get(fila.pieza);
    if (id !== fila.pieza && (u.datos.acc || {})[id]) return piezaDeObjeto(id);
    return completa({ id: fila.pieza, nombre: fila.nombre, lienzo: [fila.ancho, fila.alto], fondo: "transparente", donde: "", orillas: true, sinFicha: true }, {});
  }
  function estadoDe(id) {
    const fila = taller.get(id);
    return !fila ? "falta" : fila.por_aprobar ? "espera" : Object.keys(fila.muestras).length ? "visible" : "guardado";
  }
  const aprobada = id => { const fila = taller.get(id); return !!(fila && fila.aprobado); };

  /* «Raíz Fuerte (1).png» y «raiz-fuerte» son lo mismo */
  function llano(texto) {
    return texto.replace(/\.(png|webp|jpe?g)$/i, "").replace(/\s*\(\d+\)$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }
  /* a qué pieza le toca un archivo por su nombre; null si no se sabe o si dos se llaman igual */
  function laDelArchivo(nombre) {
    const busca = llano(nombre), halladas = [...piezas.values()].filter(pieza => [pieza.id, pieza.nombre].concat(pieza.alias || []).some(como => llano(como) === busca));
    if (halladas.length) return halladas.length === 1 ? halladas[0] : null;
    const objetos = Object.keys(u.datos.acc || {}).filter(id => llano(id) === busca || llano(u.datos.acc[id][0]) === busca);
    return objetos.length === 1 ? piezaDeObjeto(objetos[0]) : null;
  }
  function seParecen(texto, cuantas) {
    const busca = llano(texto).split(" "), va = como => busca.every(parte => como.includes(parte));
    const deLaLista = [...piezas.values()].filter(pieza => va(llano(pieza.nombre + " " + pieza.id + " " + (pieza.alias || []).join(" "))));
    const objetos = Object.keys(u.datos.acc || {}).filter(id => !piezas.has("obj-" + id) && va(llano(u.datos.acc[id][0]))).map(piezaDeObjeto);
    return deLaLista.concat(objetos).slice(0, cuantas);
  }
  const grupoDe = pieza => (grupos.find(grupo => grupo.id === pieza.grupo) || { nombre: "Objetos que ya existen" }).nombre;

  /* ---------- la nube ---------- */
  const almacen = cual => window.MitopiaNube.cliente().storage.from(cual);
  function enCristiano(error) {
    const dice = error.message || "";
    if (/security|unauthorized|jwt/i.test(dice)) return new Error("El servidor dice que esta sesión ya no es de administración. Vuelve a entrar como JROV.");
    if (/fetch|network/i.test(dice)) return new Error("No hay conexión. El dibujo sigue en tu computadora: inténtalo otra vez.");
    if (/maximum|size|large/i.test(dice)) return new Error("El dibujo pesa demasiado para el taller. Expórtalo a 2048 de lado.");
    return new Error("El taller no pudo guardarlo: " + dice);
  }
  async function pideAlAlmacen(pedido) {
    const { data, error } = await pedido;
    if (error) throw enCristiano(error);
    return data;
  }
  const pon = (cual, ruta, foto) => pideAlAlmacen(almacen(cual).upload(ruta, foto, { contentType: foto.type, cacheControl: "31536000" }));
  /* quitar lo que ya no se usa nunca detiene lo demás: si no se puede, solo ocupa lugar */
  function quita(cual, rutas) { if (rutas.length) almacen(cual).remove(rutas).then(() => {}, () => {}); }
  /* una ruta nueva cada vez: la nube guarda copias de cada dirección y una repetida seguiría enseñando el dibujo viejo */
  const rutaNueva = (pieza, foto, cual) => pieza.id + "/" + Date.now().toString(36) + (cual === undefined ? "" : "-" + cual) + (foto.type === "image/webp" ? ".webp" : ".png");

  async function lee() {
    const filas = await u.rpc("adm_dibujos");
    taller = new Map(filas.map(fila => [fila.pieza, fila]));
    const faltan = filas.map(fila => fila.original).filter(ruta => !firmas.has(ruta));
    if (!faltan.length) return;
    (await pideAlAlmacen(almacen("taller").createSignedUrls(faltan, SIRVE_LA_FIRMA))).forEach(firma => { if (firma.signedUrl) firmas.set(firma.path, firma.signedUrl); });
  }
  async function vuelve() { await lee(); pinta(); }
  async function elOriginal(fila) {
    if (!recientes.has(fila.original)) recientes.set(fila.original, await pideAlAlmacen(almacen("taller").download(fila.original)));
    return recientes.get(fila.original);
  }

  async function sube(pieza, archivo, dibujo) {
    const lado = Math.min(LADO_MAYOR, Math.max(LADO_DEL_ORIGINAL, pieza.lienzo[0], pieza.lienzo[1]));
    const foto = await MESA().original(dibujo, lado), ruta = rutaNueva(pieza, foto);
    await pon("taller", ruta, foto);
    try {
      const antes = await u.rpc("adm_dibujo_guarda", { p_pieza: pieza.id, p_nombre: pieza.nombre.slice(0, 120), p_archivo: archivo.name || "", p_original: ruta, p_ancho: dibujo.ancho, p_alto: dibujo.alto });
      quita("taller", antes.sobra ? [antes.sobra] : []);
    } catch (e) { quita("taller", [ruta]); throw e; }
    recientes.set(ruta, foto);
  }
  /* los tamaños que usa el sitio: [{ archivo, foto }] */
  async function tamanos(pieza, dibujo) {
    const fotos = [];
    for (const [archivo, lado] of Object.entries(pieza.archivos || {})) fotos.push({ archivo: archivo, foto: await MESA().saca(dibujo, pieza.acomodo, lado) });
    return fotos;
  }
  async function aprueba(pieza, fotos) {
    const muestras = {};
    try {
      for (const [cual, una] of fotos.entries()) {
        const ruta = rutaNueva(pieza, una.foto, cual);
        await pon("dibujos", ruta, una.foto);
        muestras[una.archivo] = ruta;
      }
      const antes = await u.rpc("adm_dibujo_aprueba", { p_pieza: pieza.id, p_muestras: muestras });
      quita("dibujos", antes.muestras); quita("taller", antes.original ? [antes.original] : []);
    } catch (e) { quita("dibujos", Object.values(muestras)); throw e; }
    u.avisaAlMundo();
  }

  /* ---------- subir ---------- */
  function eligeArchivo(varios, alElegir) {
    const campo = h("input", { type: "file", accept: MESA().SE_ABREN.join(","), multiple: varios, onchange: () => alElegir([...campo.files]) });
    campo.click();
  }
  function zonaParaSoltar(cuerpo) {
    const llegadas = h("ul", { class: "ta-llegadas", "aria-live": "polite" });
    const llegan = archivos => recibe(archivos, llegadas);
    const zona = h("div", { class: "ta-zona" }, [h("b", { text: matchMedia("(pointer: coarse)").matches ? "Trae tus dibujos" : "Arrastra aquí tus dibujos" }), h("p", { text: "Pueden ser varios. Si el archivo se llama como la pieza, encuentro solo su lugar; si no, te pregunto cuál es." }),
      u.boton("Elegir dibujos…", "verde-b", () => eligeArchivo(true, llegan))]);
    let dentro = 0;
    const marca = cuanto => { dentro = Math.max(0, dentro + cuanto); zona.classList.toggle("encima", dentro > 0); };
    zona.addEventListener("dragenter", () => marca(1));
    zona.addEventListener("dragleave", () => marca(-1));
    zona.addEventListener("dragover", ev => ev.preventDefault());
    zona.addEventListener("drop", ev => { ev.preventDefault(); marca(-dentro); llegan([...ev.dataTransfer.files]); });
    cuerpo.append(zona, llegadas, h("p", { class: "nota", text: "Lo que subes queda «Por aprobar» y solo lo ves tú. Sale en Mitopía cuando lo apruebas." }));
  }
  /* de uno en uno: un dibujo de 4096 ocupa mucha memoria mientras se mide */
  async function recibe(archivos, llegadas) {
    const renglones = archivos.map(archivo => { const renglon = h("li", { text: archivo.name + ": esperando su turno…" }); llegadas.prepend(renglon); return renglon; });
    for (const [cual, archivo] of archivos.entries()) await recibeUno(archivo, laDelArchivo(archivo.name), renglones[cual]);
    await vuelve();
  }
  async function recibeUno(archivo, pieza, renglon) {
    const dice = (clase, ...partesDelRenglon) => { renglon.className = clase; renglon.replaceChildren(...partesDelRenglon); };
    if (!pieza) { dice("duda", h("p", null, [h("b", { text: archivo.name }), ": ¿qué pieza es?"]), buscador(elegida => recibeUno(archivo, elegida, renglon).then(vuelve))); return; }
    dice("", h("b", { text: archivo.name }), ": lo estoy midiendo…");
    try {
      const dibujo = await MESA().abre(archivo), graves = MESA().revisa(dibujo, pieza).filter(nota => nota.grave);
      if (graves.length) { dice("mal", h("p", null, [h("b", { text: pieza.nombre }), " no se subió."]), notas(graves), u.boton("No es esa pieza", "gris", () => recibeUno(archivo, null, renglon))); return; }
      renglon.lastChild.textContent = ": subiendo…";
      const yaSeVe = aprobada(pieza.id);
      await sube(pieza, archivo, dibujo);
      dice("bien", h("b", { text: pieza.nombre }), " ya está «Por aprobar»." + (yaSeVe ? " El de ahora sigue a la vista hasta que apruebes este." : ""));
    } catch (e) { dice("mal", h("b", { text: archivo.name }), ": " + e.message); }
  }
  function notas(lista) { return h("ul", { class: "ta-notas" }, lista.map(nota => h("li", { class: nota.grave ? "grave" : "", text: nota.dice }))); }

  /* un campo que va enseñando las piezas que se parecen a lo escrito */
  function buscador(alElegir) {
    const halladas = h("div", { class: "ta-halladas" });
    const campo = h("input", { type: "search", placeholder: "Escribe su nombre", "aria-label": "Buscar la pieza", oninput: () => {
      halladas.replaceChildren(...(campo.value.trim().length < 2 ? [] : seParecen(campo.value, 8).map(pieza => h("button", { type: "button", onclick: () => alElegir(pieza) }, [h("b", { text: pieza.nombre }), h("small", { text: grupoDe(pieza) })]))));
      if (!halladas.children.length && campo.value.trim().length > 1) halladas.append("No hay ninguna con ese nombre.");
    } });
    return h("div", { class: "mn-form ta-buscador" }, [campo, halladas]);
  }

  /* ---------- lo que se ve en la pestaña ---------- */
  function pinta() {
    const filas = [...taller.values()], esperan = filas.filter(fila => fila.por_aprobar), listos = filas.filter(fila => !fila.por_aprobar);
    partes.espera.hidden = !esperan.length;
    partes.espera.querySelector("h2").textContent = "Por aprobar (" + esperan.length + ")";
    partes.espera.cuerpo.replaceChildren(h("div", { class: "ta-tarjetas" }, esperan.map(tarjeta)));
    partes.listos.hidden = !listos.length;
    partes.listos.cuerpo.replaceChildren(h("div", { class: "ta-tarjetas" }, listos.map(tarjeta)));
    pintaLoQueFalta(partes.falta.cuerpo);
  }
  function chapa(estado) { return h("span", { class: "ta-estado " + estado, text: ESTADOS[estado] }); }
  function tarjeta(fila) {
    const pieza = piezaDe(fila), publica = Object.values(fila.muestras)[0];
    const foto = fila.por_aprobar || !publica ? firmas.get(fila.original) : almacen("dibujos").getPublicUrl(publica).data.publicUrl;
    return h("button", { type: "button", class: "ta-tarjeta", onclick: () => mira(pieza, taller.get(fila.pieza)) }, [h("img", { src: foto, alt: "", loading: "lazy", decoding: "async" }), h("b", { text: pieza.nombre }),
      h("small", { text: u.cuando(fila.por_aprobar ? fila.subido : fila.aprobado) }), chapa(estadoDe(fila.pieza))]);
  }

  function pintaLoQueFalta(cuerpo) {
    const van = [...piezas.keys()].filter(aprobada).length, sigue = grupos.find(grupo => grupo.piezas.some(pieza => estadoDe(pieza.id) === "falta"));
    const lista = h("div", { class: "ta-grupos" });
    const busca = h("input", { type: "search", value: filtro.texto, placeholder: "Buscar una pieza", "aria-label": "Buscar una pieza", oninput: () => { filtro.texto = busca.value; pintaGrupos(lista); } });
    const estado = h("select", { "aria-label": "Qué piezas se ven", onchange: () => { filtro.estado = estado.value; pintaGrupos(lista); } },
      [["", "Todas"]].concat(Object.entries(ESTADOS)).map(uno => h("option", { value: uno[0], text: uno[1], selected: uno[0] === filtro.estado })));
    cuerpo.replaceChildren(h("p", { class: "ta-cuenta" }, [h("b", { text: u.num(van) }), " de " + u.num(piezas.size) + " dibujos listos"]), barra(van, piezas.size));
    if (sigue) cuerpo.append(loQueSigue(sigue));
    cuerpo.append(h("div", { class: "mn-filtros" }, [busca, estado]), lista, cambiaUnObjeto());
    pintaGrupos(lista);
  }
  function barra(van, son) { return h("div", { class: "ta-barra", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(son), "aria-valuenow": String(van), "aria-label": van + " de " + son + " listos" }, [h("i", { style: "width:" + (van / son * 100).toFixed(1) + "%" })]); }
  function botonDeSubir(pieza, clase) {
    return u.boton("Subir", clase, () => eligeArchivo(false, ([archivo]) => {
      if (!archivo) return;
      const renglon = h("li"); partes.sube.cuerpo.querySelector(".ta-llegadas").prepend(renglon);
      partes.sube.scrollIntoView({ block: "nearest" });
      recibeUno(archivo, pieza, renglon).then(vuelve);
    }));
  }
  const pedido = pieza => MESA().medida(pieza.lienzo) + " · " + (pieza.fondo === "lleno" ? "de orilla a orilla" : "fondo transparente");

  function loQueSigue(grupo) {
    const faltan = grupo.piezas.filter(pieza => estadoDe(pieza.id) === "falta").map(pieza => piezas.get(pieza.id)), primeras = faltan.slice(0, 4);
    return h("section", { class: "ta-sigue", "aria-label": "Lo que sigue" }, [h("small", { text: "Lo que sigue" }), h("h3", { text: grupo.nombre }), h("p", { text: grupo.porque }),
      h("ul", null, primeras.map(pieza => h("li", null, [h("div", null, [h("b", { text: pieza.nombre }), h("small", { text: pedido(pieza) }), h("small", { text: pieza.donde })]), botonDeSubir(pieza, "verde-b")]))),
      h("p", { class: "nota", text: (faltan.length > primeras.length ? "Y " + u.num(faltan.length - primeras.length) + " más en este grupo. " : "") + "Las medidas y la idea de cada una están en tu guía: " + grupo.guia + "." })]);
  }
  function pintaGrupos(lista) {
    const busca = llano(filtro.texto), filtrando = !!(busca || filtro.estado), abiertos = new Set([...lista.querySelectorAll("details[open]")].map(uno => uno.dataset.grupo));
    const salen = grupos.map((grupo, lugar) => {
      const suyas = grupo.piezas.map(pieza => piezas.get(pieza.id)).filter(pieza => (!filtro.estado || estadoDe(pieza.id) === filtro.estado) && llano(pieza.nombre).includes(busca));
      if (!suyas.length) return null;
      const van = grupo.piezas.filter(pieza => aprobada(pieza.id)).length;
      return h("details", { class: "ta-grupo", "data-grupo": grupo.id, open: filtrando || abiertos.has(grupo.id) }, [h("summary", null, [h("i", { text: String(lugar + 1) }), h("b", { text: grupo.nombre }), h("span", { text: van + " de " + grupo.piezas.length }), barra(van, grupo.piezas.length)]),
        h("p", { text: grupo.porque }), h("p", { class: "nota", text: "Guía: " + grupo.guia }), h("ul", null, suyas.map(renglonDePieza))]);
    }).filter(Boolean);
    lista.replaceChildren(...(salen.length ? salen : [h("p", { class: "nota", text: "Ninguna pieza queda con esa búsqueda." })]));
  }
  function renglonDePieza(pieza) {
    const estado = estadoDe(pieza.id);
    return h("li", null, [h("div", null, [h("b", { text: pieza.nombre }), h("small", { text: pedido(pieza) + " · " + pieza.donde })]), chapa(estado),
      estado === "falta" ? botonDeSubir(pieza, "") : u.boton("Ver", "gris", () => mira(pieza, taller.get(pieza.id)))]);
  }
  function cambiaUnObjeto() {
    const eleccion = h("div");
    return h("details", { class: "ta-grupo ta-otro" }, [h("summary", null, [h("b", { text: "Cambiar el dibujo de un objeto que ya existe" })]), h("p", { text: "Sirve para cualquiera de los objetos de Mitopía, aunque no esté en la lista." }),
      buscador(pieza => eleccion.replaceChildren(h("ul", null, [renglonDePieza(pieza)]))), eleccion]);
  }

  /* ---------- verlo en su lugar ---------- */
  async function mira(pieza, fila) {
    const cuerpo = h("div", { class: "ta-mira" }), direcciones = [], estado = estadoDe(fila.pieza);
    let fotos = null;
    const ventana = u.modal(pieza.nombre, [cuerpo], [["Cerrar", "gris"]].concat(botonesDe(estado, pieza, fila, () => fotos, () => ventana)));
    ventana.classList.add("ta-ventana");
    const alaVista = foto => { const direccion = URL.createObjectURL(foto); direcciones.push(direccion); return direccion; };
    alQuitarse(ventana, () => { direcciones.forEach(direccion => URL.revokeObjectURL(direccion)); quitaLaMuestra(); });
    u.cargando(cuerpo);
    try {
      const dibujo = await MESA().abre(await elOriginal(fila)), avisos = MESA().revisa(dibujo, pieza);
      fotos = await tamanos(pieza, dibujo);
      const suelto = alaVista(fotos.length ? fotos[fotos.length - 1].foto : await MESA().saca(dibujo, pieza.acomodo, LADO_SUELTO));
      const tabla = Object.fromEntries(fotos.map(una => [una.archivo, alaVista(una.foto)]));
      cuerpo.replaceChildren(h("p", { class: "nota", text: [fila.archivo, MESA().medida([fila.ancho, fila.alto]), pieza.donde].filter(Boolean).join(" · ") }), estado === "espera" ? notas(avisos) : "",
        pieza.pagina && fotos.length ? enSuPagina(pieza, tabla) : pieza.objeto ? comoObjeto(pieza, suelto) : dosFondos(h("img", { src: suelto, alt: pieza.nombre })), pieza.pagina || !fotos.length ? "" : loDeAntes(pieza));
      if (!fotos.length) cuerpo.append(h("p", { class: "nota", text: "Su lugar todavía no existe en Mitopía. Al aprobarlo queda guardado, y la versión que estrene ese lugar ya lo trae." }));
      const listo = ventana.querySelector(".ta-aprobar"); if (listo) listo.disabled = avisos.some(aviso => aviso.grave);
    } catch (e) { u.fallo(cuerpo, e); }
  }
  /* el Centro de mando cierra sus ventanas quitándolas de la página: así se sabe cuándo */
  function alQuitarse(nodo, hace) {
    const vigila = new MutationObserver(() => { if (!nodo.isConnected) { vigila.disconnect(); hace(); } });
    vigila.observe(nodo.parentNode, { childList: true });
  }
  function botonesDe(estado, pieza, fila, fotos, ventana) {
    const baja = ["Bajar el original", "", () => { bajaElOriginal(fila); return false; }];
    if (estado !== "espera") return [baja, ["Quitar…", "rosa", () => retira(pieza, fila)]];
    return [["Descartar", "rosa", () => hazlo(async () => {
      const antes = await u.rpc("adm_dibujo_descarta", { p_pieza: fila.pieza });
      quita("taller", antes.original ? [antes.original] : []);
    }, "Dibujo descartado." + (fila.aprobado ? " Se queda el de antes." : ""))], ["Aprobar", "verde-b ta-aprobar", cierra => {
      if (!fotos()) return false;
      const boton = ventana().querySelector(".ta-aprobar"); boton.disabled = true; boton.textContent = "Publicando…";
      hazlo(() => aprueba(pieza, fotos()), fotos().length ? "«" + pieza.nombre + "» ya es parte de Mitopía. Cada jugador lo ve en menos de un minuto." : "«" + pieza.nombre + "» queda guardado para la próxima versión.").then(cierra);
      return false;
    }]];
  }
  async function hazlo(orden, dicho) {
    try { await orden(); u.aviso(dicho); } catch (e) { u.aviso(e.message, true); }
    await vuelve().catch(e => u.aviso(e.message, true));
  }
  function retira(pieza, fila) {
    const seVe = Object.keys(fila.muestras).length;
    u.modal("Quitar «" + pieza.nombre + "»", [h("p", { text: (seVe ? "En menos de un minuto vuelve el dibujo de antes. " : "") + "El tuyo se borra del taller; si no lo tienes en tu computadora, bájalo primero." })], [["Cancelar", "gris"], ["Bajar el original", "", () => { bajaElOriginal(fila); return false; }],
      ["Quitar", "rosa", () => { hazlo(async () => {
        const antes = await u.rpc("adm_dibujo_retira", { p_pieza: fila.pieza });
        quita("dibujos", antes.muestras); quita("taller", antes.originales); u.avisaAlMundo();
      }, "Dibujo quitado."); }]]);
  }
  async function bajaElOriginal(fila) {
    try {
      const foto = await elOriginal(fila), direccion = URL.createObjectURL(foto), nombre = (fila.archivo || fila.nombre).replace(/\.\w+$/, "") + (foto.type === "image/png" ? ".png" : ".webp");
      h("a", { href: direccion, download: nombre }).click();
      setTimeout(() => URL.revokeObjectURL(direccion), 6e4);
    } catch (e) { u.aviso(e.message, true); }
  }

  /* La página de verdad, dentro de un marco. pref.js lee ahí la muestra y pone el dibujo en su sitio. Es solo para mirar:
     nada se puede tocar, porque adentro es tu misma partida. */
  const SOLO_PARA_MIRAR = "body *{pointer-events:none!important}.dlg,.carta237,.ra-lista,.nube-pildora{display:none!important}.sc-silueta{filter:none!important;opacity:1!important}";
  function quitaLaMuestra() { sessionStorage.removeItem(MUESTRA); }
  function enSuPagina(pieza, tabla) {
    const nota = h("p", { class: "nota", role: "status", text: "Abriendo la página…" }), marco = h("iframe", { title: pieza.nombre + " en su lugar", tabindex: "-1" }), hueco = h("div", { class: "ta-marco" }, [marco]);
    const botones = Object.entries(PANTALLAS).map(([cual, datos]) => h("button", { type: "button", class: "btn chico", "data-cual": cual, text: datos[0], onclick: () => pantalla(cual) }));
    function pantalla(cual) {
      const [, ancho, alto] = PANTALLAS[cual], escala = Math.min(1, hueco.clientWidth / ancho);
      botones.forEach(boton => boton.setAttribute("aria-pressed", String(boton.dataset.cual === cual)));
      Object.assign(marco.style, { width: ancho + "px", height: alto + "px", transform: "scale(" + escala + ")" });
      Object.assign(hueco.style, { height: alto * escala + "px" });
      hueco.style.setProperty("--ancho", ancho * escala + "px");
      requestAnimationFrame(centra);                              // al cambiar de ancho, el dibujo se va a otra altura
    }
    function centra() { if (puesto) puesto.scrollIntoView({ block: "center" }); }
    let puesto = null;
    marco.addEventListener("load", async () => {
      quitaLaMuestra();
      const adentro = marco.contentDocument;
      adentro.head.append(Object.assign(adentro.createElement("style"), { textContent: SOLO_PARA_MIRAR }));
      puesto = await espera(() => [...adentro.images].find(imagen => imagen.currentSrc.startsWith("blob:") && imagen.offsetWidth), 6000);
      centra();
      nota.textContent = puesto ? "Así se ve en Mitopía. Puedes recorrer la página." : "En tu partida esa página todavía no enseña esta pieza, pero ya quedó en su lugar. Aquí la ves sola:";
      if (!puesto) hueco.after(dosFondos(h("img", { src: Object.values(tabla)[0], alt: pieza.nombre })));
    });
    requestAnimationFrame(() => { sessionStorage.setItem(MUESTRA, JSON.stringify(tabla)); marco.src = pieza.pagina; pantalla(hueco.clientWidth < PANTALLAS.compu[1] / 2 ? "celular" : "compu"); });
    return h("div", null, [h("p", { class: "fila ta-pantallas", role: "group", "aria-label": "Tamaño de pantalla" }, botones), hueco, nota]);
  }
  async function espera(que, hasta) {
    for (let van = 0; van < hasta; van += 200) {
      const hallado = que(); if (hallado) return hallado;
      await new Promise(sigue => setTimeout(sigue, 200));
    }
    return null;
  }
  function dosFondos(...dibujos) { return h("div", { class: "ta-fondos" }, ["dia", "noche"].map(cual => h("div", { class: cual }, dibujos.map(dibujo => dibujo.cloneNode())))); }
  /* de cerca, en una tienda y en una lista */
  function comoObjeto(pieza, foto) { return dosFondos(...[220, 76, 40].map(lado => h("img", { src: foto, alt: pieza.nombre, style: "width:" + lado + "px;height:" + lado + "px" }))); }
  function loDeAntes(pieza) {
    const cuadro = h("div", { class: "ta-antes" }, [h("small", { text: "El que se ve ahora" }), h("img", { src: Object.keys(pieza.archivos)[0], alt: "", onerror: () => cuadro.remove() })]);
    return cuadro;
  }
})();
