"""v25.1 · Blindaje del portal (se corre sobre el sitio ya construido, después de v250.py).
 1) Política de contenido de todas las páginas: las conexiones solo van a Mitopía y a Supabase; los formularios solo
    envían a Mitopía; las demás páginas no reciben la dirección de la que vienes (referrer same-origin).
 2) Mitopía no se deja incrustar en páginas de otros sitios (pref.js) y los motores de dibujo y de juegos solo
    obedecen al portal (motor/*.html): política de contenido propia, no arrancan incrustados fuera y no atienden
    mensajes de otras páginas.
 3) Nube (en-linea.js): la contraseña ya no se guarda escrita ni un momento (va derivada), «volver» no acepta
    acciones, la presencia no difunde los parámetros de la página y los nombres salen del perfil del servidor.
 4) Vestidor: el parámetro de ranura solo acepta ranuras reales. Plaza: gestos solo de la lista.
 5) Se retira el «servidor de copias» antiguo del Centro de mando (las copias en línea viajan por la nube).
 6) Los enlaces internos que hacen algo sin pasar por un botón dejan su pase (megusta, piñata, rueda)."""
import pathlib,re,sys
R=pathlib.Path('/root/w/web/mitopia-web'); n=0
def cambia(p,pares,veces=1):
    global n
    s=p.read_text(encoding='utf8'); o=s
    for a,b in pares:
        if b in s and a not in s: continue           # ya aplicado
        k=s.count(a)
        if k!=veces and not (veces==0 and k>0): sys.exit('NO (%d) %s · %s'%(k,p.name,a[:80]))
        s=s.replace(a,b)
    if s!=o: p.write_text(s,encoding='utf8'); n+=1

# 1) política de contenido y referrer en todas las páginas del portal
CON_A="connect-src 'self' https: wss: http://127.0.0.1:* http://localhost:*"
CON_B="connect-src 'self' https://*.supabase.co wss://*.supabase.co http://127.0.0.1:* http://localhost:*"
pags=sorted(R.glob('*.html')); k1=0
for p in pags:
    s=p.read_text(encoding='utf8'); o=s
    m=re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">',s)
    if not m: sys.exit('sin política: '+p.name)
    c=m.group(1)
    if CON_A in c: c=c.replace(CON_A,CON_B)
    if CON_B not in c: sys.exit('connect-src inesperado: '+p.name)
    if 'form-action' not in c: c+="; form-action 'self'"
    s=s[:m.start()]+'<meta http-equiv="Content-Security-Policy" content="'+c+'">'+('' if '<meta name="referrer"' in s else '<meta name="referrer" content="same-origin">')+s[m.end():]
    if s!=o: p.write_text(s,encoding='utf8'); k1+=1
print('política de contenido:',k1,'de',len(pags),'páginas')

# 2) no incrustar: portal (pref.js) y motores
GUARDA=('/* v25.1 · Mitopía no se deja incrustar en páginas de otros sitios (así nadie puede taparla con botones falsos) */\n'
        '(function(){try{if(window.top!==window.self){var mio=!1;try{mio=window.top.location.origin===location.origin}catch(e){}if(!mio){document.documentElement.style.display="none";try{window.top.location=location.href}catch(e){}}}}catch(e){}})();\n')
p=R/'pref.js'; s=p.read_text(encoding='utf8')
if 'v25.1 · Mitopía no se deja incrustar' not in s: p.write_text(GUARDA+s,encoding='utf8'); n+=1
CSP_M=("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; "
       "connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'\">")
GUARDA_M=('/* v25.1 · el motor solo trabaja dentro de Mitopía: incrustado en otro sitio no arranca, y solo atiende los mensajes del portal */\n'
          '(function(){var fuera=!1;try{fuera=window.top!==window.self&&window.top.location.origin!==location.origin}catch(e){fuera=!0}if(fuera){try{window.stop&&window.stop()}catch(e){}location.replace("about:blank");throw new Error("Mitopía: motor incrustado fuera del portal")}})();\n')
MSG_A='addEventListener("message",e=>{const a=e.data||{};if(!(!a||!a.tipo))try{'
MSG_B='addEventListener("message",e=>{if(e.source!==window.parent||e.origin!==location.origin)return;const a=e.data||{};if(!(!a||!a.tipo))try{'
for f in ['arte.html','juegos.html','motor.html']:
    p=R/'motor'/f; s=p.read_text(encoding='utf8'); o=s
    if 'v25.1 · el motor solo trabaja dentro de Mitopía' not in s:
        a='<head><script>/* Mitopía clásica'
        if s.count(a)!=1: sys.exit('cabecera del motor inesperada: '+f)
        s=s.replace(a,'<head>'+CSP_M+'<script>'+GUARDA_M+'/* Mitopía clásica')
    if MSG_B not in s:
        if s.count(MSG_A)!=1: sys.exit('mensajes del motor: '+f)
        s=s.replace(MSG_A,MSG_B)
    if s!=o: p.write_text(s,encoding='utf8'); n+=1

# 3) nube
SHA=('  /* v25.1: SHA-256 síncrono. Sirve para que la contraseña no quede escrita en la pestaña mientras se conecta la nube:\n'
     '     se guarda ya derivada (la misma derivación de credenciales()), nunca la contraseña tal cual. */\n'
     '  function sha256s(s){var K=[],H=[],i,j,p=2,n=0,b=new TextEncoder().encode(s),l=b.length,w=new Uint8Array(((l+72)>>6)<<6),v=new DataView(w.buffer),W=new Int32Array(64),a,c,d,e,f,g,h,k,t1,t2,r=function(x,y){return x>>>y|x<<32-y},o="";\n'
     '    for(;n<64;p++){for(i=2;i*i<=p&&p%i;i++);if(i*i>p){n<8&&(H[n]=Math.pow(p,.5)*4294967296|0);K[n++]=Math.pow(p,1/3)*4294967296|0}}\n'
     '    w.set(b);w[l]=128;v.setUint32(w.length-8,l/536870912|0);v.setUint32(w.length-4,l<<3);\n'
     '    for(j=0;j<w.length;j+=64){for(i=0;i<16;i++)W[i]=v.getInt32(j+i*4);for(;i<64;i++){a=W[i-15];c=W[i-2];W[i]=W[i-16]+(r(a,7)^r(a,18)^a>>>3)+W[i-7]+(r(c,17)^r(c,19)^c>>>10)|0}\n'
     '      a=H[0];c=H[1];d=H[2];e=H[3];f=H[4];g=H[5];h=H[6];k=H[7];\n'
     '      for(i=0;i<64;i++){t1=k+(r(f,6)^r(f,11)^r(f,25))+(f&g^~f&h)+K[i]+W[i]|0;t2=(r(a,2)^r(a,13)^r(a,22))+(a&c^a&d^c&d)|0;k=h;h=g;g=f;f=e+t1|0;e=d;d=c;c=a;a=t1+t2|0}\n'
     '      H[0]=H[0]+a|0;H[1]=H[1]+c|0;H[2]=H[2]+d|0;H[3]=H[3]+e|0;H[4]=H[4]+f|0;H[5]=H[5]+g|0;H[6]=H[6]+h|0;H[7]=H[7]+k|0}\n'
     '    for(i=0;i<8;i++)o+=("0000000"+(H[i]>>>0).toString(16)).slice(-8);return o}\n')
cambia(R/'en-linea.js',[
 ('if (!/^[a-z0-9_-]+\\.html(\\?[a-z0-9=&_.-]*)?$/i.test(v)) v = "index.html";',
  'if (!/^[a-z0-9_-]+\\.html(\\?[a-z0-9=&_.-]*)?$/i.test(v) || /[?&](accion|aviso|mal|volver)=/i.test(v)) v = "index.html";'),
 ('  function credenciales(nick, clave) {\n    var n = nick.toLowerCase();\n    return Promise.all([sha("mitopia-correo|" + n), sha("mitopia-nube|" + n + "|" + clave)]).then(function (h) {',
  SHA+'  function credenciales(nick, clave) {\n    var n = nick.toLowerCase(), der = clave && typeof clave === "object" && /^[0-9a-f]{64}$/.test(clave.d || "") ? clave.d : null;\n    return Promise.all([sha("mitopia-correo|" + n), der ? Promise.resolve(der) : sha("mitopia-nube|" + n + "|" + clave)]).then(function (h) {'),
 ('    try { sessionStorage.setItem("mitopia_nube_pend", JSON.stringify({ n: String(f.nick.value || "").trim(), c: String(f.clave.value || "") })); } catch (x) {}',
  '    if (!activo) return;\n    try { var n0 = String(f.nick.value || "").trim(); sessionStorage.setItem("mitopia_nube_pend", JSON.stringify({ n: n0, d: sha256s("mitopia-nube|" + n0.toLowerCase() + "|" + String(f.clave.value || "")) })); } catch (x) {}'),
 ('u: texto((location.pathname.split("/").pop() || "index.html") + location.search, 60) };',
  'u: texto(location.pathname.split("/").pop() || "index.html", 60) };'),
 ('u: /^[a-z0-9_-]+\\.html(\\?[a-z0-9=&_-]*)?$/i.test(m.u || "") ? m.u : "index.html", yo: k === yo.id };',
  'u: /^[a-z0-9_-]+\\.html$/i.test(String(m.u || "").split("?")[0]) ? String(m.u).split("?")[0] : "index.html", yo: k === yo.id };'),
 ('    mundo.on("presence", { event: "sync" }, function () {\n      var st = mundo.presenceState(), n = {};\n      Object.keys(st).forEach(function (k) {\n        var m = st[k] && st[k][st[k].length - 1]; if (!m || typeof m !== "object") return;\n        n[k] = { id: k, nick: texto(m.nick, 20) || "Jugador",',
  '    /* v25.1: el nombre de cada quien sale de su perfil en el servidor, no de lo que anuncia su navegador */\n    var alSync = function () {\n      var st = mundo.presenceState(), n = {}, faltan = [];\n      Object.keys(st).forEach(function (k) {\n        var m = st[k] && st[k][st[k].length - 1]; if (!m || typeof m !== "object") return;\n        if (k !== yo.id) { if (!/^[0-9a-f-]{36}$/i.test(k)) return; if (!conocidos251[k]) { if (!(k in conocidos251)) faltan.push(k); return; } }\n        n[k] = { id: k, nick: texto(k === yo.id ? m.nick : conocidos251[k].nick, 20) || "Jugador",'),
 ('      gente = n; emite("gente", gente); pinta();\n    });\n    mundo.subscribe(function (s) {',
  '      gente = n; emite("gente", gente); pinta();\n      if (faltan.length) conoce251(faltan, alSync);\n    };\n    mundo.on("presence", { event: "sync" }, alSync);\n    mundo.subscribe(function (s) {'),
 ('  function presencia(L, perfil) {\n',
  '  var conocidos251 = {};\n  function conoce251(ids, luego) {\n    ids = ids.slice(0, 100); ids.forEach(function (k) { conocidos251[k] = 0; });\n    var suelta = function () { ids.forEach(function (k) { if (!conocidos251[k]) setTimeout(function () { if (!conocidos251[k]) delete conocidos251[k]; }, 6e4); }); };\n    try {\n      cliente.from("perfiles").select("id,nick").in("id", ids).then(function (r) {\n        (r && r.data || []).forEach(function (p) { if (p && p.id) conocidos251[p.id] = { nick: p.nick }; });\n        suelta(); luego();\n      }, suelta);\n    } catch (e) { suelta(); }\n  }\n  function presencia(L, perfil) {\n'),
])
s=(R/'en-linea.js').read_text(encoding='utf8')
if 'conectarCon(L, pend.c)' in s:
    assert s.count('conectarCon(L, pend.c)')==2
    (R/'en-linea.js').write_text(s.replace('conectarCon(L, pend.c)','conectarCon(L, pend.d ? { d: pend.d } : pend.c)'),encoding='utf8')

# 4) vestidor, plaza
cambia(R/'portal.js',[
 ('n=R.get("r")||"",r=ka("vestidor.html",e)',
  'n=function(v){return h.ran.some(function(i){return i[0]===v})?v:""}(R.get("r")||""),r=ka("vestidor.html",e)'),
 # 5) fuera el servidor de copias antiguo
 ('copia:String(a.copia||h.copia||"")','copia:String(h.copia||"")'),
 ('JROV todavía no configura un servidor de copias para este dispositivo (Centro de mando).',
  'Las copias en línea ahora viajan por la nube de Mitopía: con tu cuenta conectada, tu partida se guarda sola mientras juegas.'),
 # 6) pases de los enlaces que no pasan por un botón
 ('location.href=location.pathname.split("/").pop()+"?accion=megusta&post="+encodeURIComponent(e)',
  'marca251(location.pathname,"megusta"),location.href=location.pathname.split("/").pop()+"?accion=megusta&post="+encodeURIComponent(e)'),
 ('location.href="pinata.html?accion=pinata&g="+n',
  'marca251(base251()+"pinata.html","pinata"),location.href="pinata.html?accion=pinata&g="+n'),
 ('location.href="rueda.html?accion=rueda"+(rk==="arbol"?"":"&en="+rk)',
  'marca251(base251()+"rueda.html","rueda"),location.href="rueda.html?accion=rueda"+(rk==="arbol"?"":"&en="+rk)'),
 # avisos de bienvenida al entrar o crear cuenta: dejan su pase
 ('location.href="index.html?aviso="+','avisa251(),location.href="index.html?aviso="+'),
 ('location.href=a+(a.indexOf("?")<0?"?":"&")+"aviso="+','avisa251(),location.href=a+(a.indexOf("?")<0?"?":"&")+"aviso="+'),
 ('location.href="adoptar.html?aviso="+','avisa251(),location.href="adoptar.html?aviso="+'),
])
PASE_AV='try { sessionStorage.setItem("mitopia_paso251a", JSON.stringify({ t: Date.now() })); } catch (e) {} '
cambia(R/'en-linea.js',[
 ('location.href = v + (v.indexOf("?") < 0 ? "?" : "&") + "aviso=" + ',PASE_AV+'location.href = v + (v.indexOf("?") < 0 ? "?" : "&") + "aviso=" + '),
 ('location.replace(u + "?aviso=" + ',PASE_AV+'location.replace(u + "?aviso=" + '),
])
p=R/'portal.js'; s=p.read_text(encoding='utf8')
a='<div class="caja"><h2>Servidor de copias (dominio propio)</h2>'
if a in s:
    i=s.index(a); j=s.index('<p class="fila"><a class="btn gris" href="ajustes.html?accion=salir">Salir del Centro de mando</a>',i)
    assert 0<j-i<700 and s[i:j].endswith('</div></div>'),(j-i)
    p.write_text(s[:i]+s[j:],encoding='utf8'); n+=1
cambia(R/'plaza.js',[('m.t === "gesto" && GESTOS[m.g]','m.t === "gesto" && Object.prototype.hasOwnProperty.call(GESTOS, m.g)')])

# versión de los datos
for p in R.glob('datos.*.js'):
    s=p.read_text(encoding='utf8'); s2=re.sub(r'"ver":"[0-9.]+"','"ver":"25.1"',s,count=1)
    if s2!=s: p.write_text(s2,encoding='utf8'); n+=1

# comprobaciones
s=(R/'portal.js').read_text(encoding='utf8')
for k in ['puerta251','reservado251(i)','marca251(base251()+"rueda.html"']: assert k in s,k
assert 'Servidor de copias (dominio propio)' not in s
assert all("form-action 'self'" in q.read_text(encoding='utf8') and 'https: wss:' not in q.read_text(encoding='utf8') for q in pags)
print('v25.1 aplicada ·',n,'archivos')
