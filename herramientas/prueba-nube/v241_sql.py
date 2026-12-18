"""Prueba del SQL de v24.1 (mundo vivo en el servidor, estatuas y chat de los clubes) en un Postgres local.
Uso: bash db.sh && python3 v241_sql.py"""
import json, uuid, subprocess, datetime, psycopg2, psycopg2.extras
db = psycopg2.connect("host=/tmp port=5499 user=postgres dbname=m"); db.autocommit = False
ok = fallas = 0
def como(uid, sql, args=()):
    c = db.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        c.execute("set local role %s" % ('authenticated' if uid else 'anon'))
        c.execute("select set_config('request.jwt.claim.sub', %s, true)", (uid or '',))
        c.execute(sql, args); r = c.fetchall() if c.description else []
        db.commit(); return r, None
    except Exception as e:
        db.rollback(); return None, str(e).split('\n')[0]
def raiz(sql, args=()):
    c = db.cursor(); c.execute(sql, args); r = c.fetchall() if c.description else []; db.commit(); return r
def check(nombre, cond, extra=''):
    global ok, fallas
    if cond: ok += 1; print('  ✓', nombre)
    else: fallas += 1; print('  ✗', nombre, extra)
def v(r): return r[0][list(r[0].keys())[0]] if r else None
def f1(uid, sql, args=()):
    r, e = como(uid, sql, args); return (v(r) if r is not None else None), e
def coins(u): return raiz("select (datos->>'coins')::numeric from partidas where id=%s", (u,))[0][0]
def inv(u): return raiz("select datos->'inv' from partidas where id=%s", (u,))[0][0] or {}
def acc(u, a, arg='', tz=360): return f1(u, "select mundo_accion(%s, %s, %s)", (a, arg, tz))
TZ = 360
HOY = raiz("select mitopia_local(%s)::date", (TZ,))[0][0].isoformat()

raiz("truncate public.perfiles, public.admins, public.suspensiones cascade"); raiz("delete from auth.users")
U = {n: str(uuid.uuid4()) for n in ('Luna', 'Sol', 'Nube', 'Rio', 'Mar', 'Noche', 'Jefa')}
A, B, C, D, E, N, J = (U[k] for k in ('Luna', 'Sol', 'Nube', 'Rio', 'Mar', 'Noche', 'Jefa'))
for nick, u in U.items():
    raiz("insert into auth.users(id) values (%s)", (u,))
    como(u, "insert into perfiles(id, nick) values (auth.uid(), %s)", (nick,))
    como(u, "select guardar_partida(%s, %s, 0, 'prueba')", (json.dumps({'coins': 1000, 'pets': [{'name': nick, 'species': 'tilo'}], 'inv': {'manzana': 2}, 'brushes': {}, 'owned': [], 'eco': '100'}), json.dumps({'nick': nick})))
raiz("update perfiles set criatura = %s where id = %s", (json.dumps({'species': 'tilo', 'name': 'Pipo'}), A))
raiz("update perfiles set criatura = %s where id = %s", (json.dumps({'species': 'burbu', 'name': 'Gota'}), B))
raiz("insert into admins(id) values (%s)", (J,))

print('1) Mismas cuentas en el navegador y en el servidor (hash, hora dorada, viajeros, noches, fiestas)')
JS = r"""
var fnv=function(s){var h=2166136261;for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619)>>>0}return h};
var TIE=['isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis'];
var DIA=864e5,pad=function(n){return("0"+n).slice(-2)};
var lunaEdad=function(d){var t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),23).getTime();return((t-Date.UTC(2000,0,6,18,14))/DIA%29.530588853+29.530588853)%29.530588853};
var out={fnv:['','hola','hd2026-12-14isla','vis2027-01-01l2'].map(fnv),hd:{},vis:{},luna:{}};
for(var k=0;k<60;k++){var d=new Date(2026,11,1+k,12),f=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  out.hd[f]=TIE.map(function(t){return 9+fnv('hd'+f+t)%12});
  var lug=TIE.concat('central'),vs=[0,1,2,3,4,5,6,7],o=[];for(var i=0;i<3;i++){var a=lug.splice(fnv('vis'+f+'l'+i)%lug.length,1)[0],v=vs.splice(fnv('vis'+f+'v'+i)%vs.length,1)[0];o.push([a,v,+(12+fnv('vis'+f+'x'+i)%7200/100).toFixed(2),+(30+fnv('vis'+f+'y'+i)%4500/100).toFixed(2)])}out.vis[f]=o;
  out.luna[f]=Math.abs(lunaEdad(d)-14.765)<1}
console.log(JSON.stringify(out))"""
js = json.loads(subprocess.run(['node', '-e', JS], capture_output=True, text=True, env={'TZ': 'America/Mexico_City', 'PATH': '/usr/bin:/usr/local/bin'}).stdout)
sq = [raiz("select mitopia_fnv(%s)", (s,))[0][0] for s in ['', 'hola', 'hd2026-12-14isla', 'vis2027-01-01l2']]
check('FNV igual en los dos lados', sq == js['fnv'], (sq, js['fnv']))
mal_hd = mal_vis = mal_luna = 0
for f, hs in js['hd'].items():
    if [raiz("select mitopia_hora_dorada(%s, %s)", (f, t))[0][0] for t in ['isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis']] != hs: mal_hd += 1
    vv = raiz("select mitopia_viajeros(%s)", (f,))[0][0]
    if [[x['k'], x['v'], round(float(x['x']), 2), round(float(x['y']), 2)] for x in vv] != js['vis'][f]: mal_vis += 1
    lu = raiz("select mitopia_noche((%s::date + time '21:00'), 360)", (f,))[0][0]
    md = f[5:]
    especial = md in ('12-13', '12-14', '12-22', '12-21', '01-03')
    if not especial and (lu is not None) != js['luna'][f]: mal_luna += 1
check('hora dorada igual 60 días × 9 tierras', mal_hd == 0, mal_hd)
check('viajeros iguales 60 días', mal_vis == 0, mal_vis)
check('luna llena igual 60 días', mal_luna == 0, mal_luna)
check('hay luna llena en diciembre de 2026', any(js['luna'][f] for f in js['luna'] if f.startswith('2026-12')))
check('Gemínidas de noche', raiz("select mitopia_noche('2026-12-14 21:00', 360)")[0][0] == '2026-12-14')
check('Gemínidas de madrugada cuenta como la noche anterior', raiz("select mitopia_noche('2026-12-15 03:00', 360)")[0][0] == '2026-12-14')
check('de día no hay noche especial', raiz("select mitopia_noche('2026-12-14 12:00', 360)")[0][0] is None)
check('Posadas el 20 de diciembre', raiz("select mitopia_fiesta('2026-12-20')->>'id'")[0][0] == 'posadas')
check('Año Nuevo el 1 de enero es del año anterior', raiz("select mitopia_fiesta('2027-01-01')->>'clave'")[0][0] == 'anio2026')
check('sin fiesta el 14 de diciembre', raiz("select mitopia_fiesta('2026-12-14')")[0][0] is None)

print('2) Antes de migrar')
r, e = f1(A, "select mundo_estado()"); check('estado: sin migrar', r == {'migrado': False}, r)
r, e = acc(A, 'visita', 'isla'); check('acción antes de migrar: no', e and 'Recarga' in e, e)
r, e = f1(None, "select mundo_estado()"); check('anónimo: no', e is not None)

print('3) Migración única')
ayer = (datetime.date.fromisoformat(HOY) - datetime.timedelta(days=1)).isoformat()
loc = {'fama': {'isla': 5000, 'aurora': '70', 'nada': 50, 'draco': -4}, 'famaN': {'isla': 4},
       'visD': {'isla': HOY, 'oasis': ayer}, 'vis': {'central': HOY}, 'jueD': {'lava': HOY, 'falso': HOY},
       'hz': {'central-2': '2026-12-13', 'draco-9': 1, 'xx-1': 1, 'aurora-1': 1}, 'tierras': {'isla': 3, 'aurora': 1, 'marte': 2},
       'mis': {'0': 'a', '1': 'b', '2': 'c', 'fin': 'd'}, 'col': {'0': 'x', '7': 'y'}, 'tit': 'Guardián del Gran Árbol', 'fi': {'posadas2026': 'x', '<b>': 1}}
c0 = coins(A)
r, e = f1(A, "select mundo_migrar(%s, 360)", (json.dumps(loc),))
check('migrar: sin error', e is None, e)
check('fama con tope de 200', r and r['fama'].get('isla') == 200 and r['fama'].get('aurora') == 70 and 'nada' not in r['fama'] and 'draco' not in r['fama'], r and r['fama'])
check('niveles de fama ya cobrados, sin pagar', r['famaN'] == {'isla': 2, 'aurora': 1} and coins(A) == c0, (r['famaN'], coins(A)))
check('solo hallazgos válidos', sorted(r['hz']) == ['aurora-1', 'central-2'], r['hz'])
check('misterio: solo los capítulos con sus pistas', sorted(r['mis']) == ['0'], r['mis'])
check('colección: premios ya cobrados', sorted(r['col']) == ['0'], r['col'])
check('título que no es suyo: no pasa', r['tit'] == '', r['tit'])
check('visitas de hoy sí, de ayer no', r['visD'] == {'isla': HOY}, r['visD'])
check('juegos válidos de hoy', r['jueD'] == {'lava': HOY} and r['vis'] == {'central': HOY}, (r['jueD'], r['vis']))
check('tierras visitadas válidas', sorted(r['tierras']) == ['aurora', 'isla'], r['tierras'])
check('fiestas con clave válida', list(r['fi']) == ['posadas2026'], r['fi'])
r2, e = f1(A, "select mundo_migrar(%s, 360)", (json.dumps({'fama': {'isla': 9000, 'oasis': 199}}),))
check('segunda migración no cambia nada', r2['fama'] == r['fama'], r2['fama'])

print('4) Fama: visitas, juegos y secretos')
r, e = acc(A, 'visita', 'isla'); check('isla ya visitada hoy: sin fama', e is None and r['estado']['fama']['isla'] == 200 and r.get('fama') is None, (r, e))
hd = raiz("select mitopia_hora_dorada(%s, 'caldera'), extract(hour from mitopia_local(360))::int", (HOY,))[0]
c0 = coins(A); r, e = acc(A, 'visita', 'caldera')
esperado = 20 if hd[0] == hd[1] else 10
check('visita a la Caldera: +%d' % esperado, r and r['fama'] == esperado and r['estado']['fama']['caldera'] == esperado, (r, e))
check('propina solo en hora dorada', coins(A) == c0 + (2000 if hd[0] == hd[1] else 0), coins(A) - c0)
check('la Caldera queda como visitada', 'caldera' in r['estado']['tierras'])
r, e = acc(A, 'visita', 'caldera'); check('segunda visita del día: sin fama', r['estado']['fama']['caldera'] == esperado and not r.get('fama'), r)
r, e = acc(A, 'visita', 'marte'); check('tierra inventada: no', e and 'no existe' in e, e)
r, e = acc(A, 'juego', 'vagoneta'); check('juego de la Caldera: +6', r['fama'] == 6 and r['tierra'] == 'caldera', r)
r, e = acc(A, 'juego', 'vagoneta'); check('mismo juego dos veces: sin fama', not r.get('fama'), r)
r, e = acc(A, 'juego', 'lava'); check('juego migrado de hoy: sin fama', not r.get('fama'), r)
r, e = acc(A, 'juego', 'pacman'); check('juego inventado: no', e is not None, e)
raiz("update mundo_jugador set fama = fama || '{\"aurora\": 55}' where jugador = %s", (A,))
c0 = coins(A); r, e = acc(A, 'hallazgo', 'aurora-0')
check('secreto: +15 y sube a «Conocido» con premio', r and r['fama'] == 15 and r['estado']['famaN']['aurora'] == 1 and r['avisos'] == [] , (r, e))
raiz("update mundo_jugador set fama_n = fama_n - 'aurora' where jugador = %s", (A,))
c0 = coins(A); r, e = acc(A, 'hallazgo', 'aurora-2')
check('subir de nivel paga 3,000 MP una vez', r['avisos'] and r['avisos'][0]['nivel'] == 1 and coins(A) == c0 + 3000, (r['avisos'], coins(A) - c0))
r, e = acc(A, 'hallazgo', 'aurora-2'); check('el mismo secreto no da fama otra vez', not r.get('fama'), r)
r, e = acc(A, 'hallazgo', 'central-1'); check('secreto de Mitopía Central: se guarda sin fama', 'central-1' in r['estado']['hz'] and not r.get('fama'), r)
r, e = acc(A, 'hallazgo', 'aurora-5'); check('secreto inventado: no', e is not None)

print('5) Viajeros')
vj = raiz("select mitopia_viajeros(%s)", (HOY,))[0][0]
lug = vj[0]['k']; no = [k for k in ['isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis','central'] if k not in [x['k'] for x in vj]][0]
r, e = acc(B, 'visita', 'isla'); check('B sin migrar: no', e is not None)
f1(B, "select mundo_migrar('{}', 360)")
c0, i0 = coins(B), sum(inv(B).values())
r, e = acc(B, 'viajero', lug)
check('saludar al viajero: comida y 1,500 MP', r and coins(B) == c0 + 1500 and sum(inv(B).values()) == i0 + 1 and r['viajero'] == vj[0]['v'], (r, e))
check('fama +10 si es una tierra', (lug == 'central' and not r.get('fama')) or r.get('fama') in (10, 20), r.get('fama'))
r, e = acc(B, 'viajero', lug); check('saludar dos veces: no', e and 'Ya saludaste' in e, e)
r, e = acc(B, 'viajero', no); check('donde no hay viajero: no', e and 'no hay visitas' in e, e)

print('6) Estrella fugaz y fiesta (según la fecha de hoy)')
noche = raiz("select mitopia_noche(mitopia_local(360), 360)")[0][0]
c0 = coins(B); r, e = acc(B, 'estrella')
if noche: check('estrella en noche especial: 3,000 MP', coins(B) == c0 + 3000, (r, e)); r, e = acc(B, 'estrella'); check('segundo deseo: no', e and 'Ya pediste' in e, e)
else: check('sin noche especial ahora: no hay estrella', e and 'ya se fue' in e, e)
fi = raiz("select mitopia_fiesta(mitopia_local(360)::date)")[0][0]
c0 = coins(B); r, e = acc(B, 'fiesta')
if fi: check('regalo de la fiesta', coins(B) == c0 + 5000 and r['n'] == 2, r); r, e = acc(B, 'fiesta'); check('dos veces: no', e is not None)
else: check('sin fiesta hoy: no hay regalo', e and 'no hay fiesta' in e, e)

print('7) Misterio del Gran Árbol')
f1(C, "select mundo_migrar('{}', 360)")
r, e = acc(C, 'misterio', '0:0'); check('capítulo 1 sin la semilla: no', e and 'faltan pistas' in e, e)
acc(C, 'hallazgo', 'central-2')
r, e = acc(C, 'misterio', '0:1'); check('respuesta equivocada: pista amable', e and 'no es eso' in e, e)
c0 = coins(C); r, e = acc(C, 'misterio', '0:0'); check('capítulo 1 resuelto: 10,000 MP', r and coins(C) == c0 + 10000, (r, e))
r, e = acc(C, 'misterio', '2:1'); check('saltarse capítulos: no', e and 'anterior' in e, e)
r, e = acc(C, 'misterio', '1:1'); check('capítulo 2 sin pistas: no', e and 'faltan' in e, e)
for k in ('draco-2', 'heroes-1', 'aurora-1', 'oasis-2', 'cempasuchil-2', 'central-0'): acc(C, 'hallazgo', k)
check('capítulos 2 y 3', acc(C, 'misterio', '1:1')[0] and acc(C, 'misterio', '2:1')[0])
r, e = acc(C, 'misterio', '3:1'); check('capítulo 4 sin visitar las 9 tierras: no', e and 'faltan' in e, e)
for k in ('isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis'): acc(C, 'visita', k)
r, e = acc(C, 'misterio', '3:1'); check('capítulo 4 tras visitar las 9 tierras', r and '3' in r['estado']['mis'], (r, e))
c0, am = coins(C), inv(C).get('ambrosia', 0); r, e = acc(C, 'plantar')
check('plantar la semilla: 50,000 MP y 1 ambrosía (v24.5)', r and coins(C) == c0 + 50000 and inv(C).get('ambrosia', 0) == am + 1, (r, e))
r, e = acc(C, 'plantar'); check('plantar dos veces: no', e and 'ya está plantada' in e, e)
r, e = acc(C, 'titulo', 'Guardián del Gran Árbol'); check('ponerse el título ganado', r and r['estado']['tit'] == 'Guardián del Gran Árbol', (r, e))
r, e = acc(C, 'titulo', 'Leyenda de Isla Draco'); check('título no ganado: no', e and 'no es tuyo' in e, e)
r, e = acc(D, 'plantar'); check('plantar sin migrar ni capítulos: no', e is not None)

print('8) Gran Colección calculada en el servidor')
pc = raiz("select mitopia_coleccion_pc(%s)", (C,))[0][0]
check('porcentaje de C con misterio y 8 secretos (≈18 %%)', 17 < float(pc) < 19, pc)
r, e = acc(B, 'coleccion', '0'); check('bronce sin llegar al 15 %: no', e and 'Te falta' in e, e)
pins = json.load(open('/tmp/listas241.json'))['pin'] if False else None
datos = raiz("select datos from partidas where id = %s", (C,))[0][0]
datos['brushes'] = {k: 1 for k in raiz("select unnest(%s::text[])", (raiz("select regexp_replace(substring(prosrc from 'pins text\\[\\] := (array\\[[^]]*\\])'), '^array', 'ARRAY') from pg_proc where proname = 'mitopia_coleccion_pc'")[0][0].replace('ARRAY[', '{').replace(']', '}').replace("'", ''),))[0:0]}
lista_pins = raiz("select substring(prosrc from 'pins text\\[\\] := array\\[([^]]*)\\]') from pg_proc where proname = 'mitopia_coleccion_pc'")[0][0].replace("'", '').split(',')
datos['brushes'] = {k: 1 for k in lista_pins}; datos['brushes']['falso'] = 9
datos.setdefault('clasico', {})['m236'] = {'sab': {'manzana': 2, 'taco': 1, 'inventada': 5}}
raiz("update partidas set datos = %s where id = %s", (json.dumps(datos), C))
pc2 = float(raiz("select mitopia_coleccion_pc(%s)", (C,))[0][0])
check('31 pinceles y 2 sabores suman (los inventados no)', abs(pc2 - float(pc) - (100/7 + 100/7*2/92)) < 0.05, (pc, pc2))
c0 = coins(C); r, e = acc(C, 'coleccion', '0'); check('cobrar bronce: 5,000 MP', r and coins(C) == c0 + 5000, (r, e))
r, e = acc(C, 'coleccion', '0'); check('cobrar dos veces: no', e and 'Ya cobraste' in e, e)
r, e = acc(C, 'coleccion', '3'); check('diamante sin llegar: no', e and 'Te falta' in e, e)
r, e = acc(C, 'coleccion', '9'); check('nivel inventado: no', e is not None)
r, e = acc(C, 'titulo', 'Coleccionista de bronce'); check('título de coleccionista', r and r['estado']['tit'] == 'Coleccionista de bronce', (r, e))

print('9) Estatuas de la Plaza')
raiz("update perfiles set criatura = %s where id = %s", (json.dumps({'species': 'pompon', 'name': 'Canela'}), C))
r, e = f1(B, "select estatuas_plaza()"); check('B ve la estatua de C (y la de A, que migró con bronce)', r and len(r) == 2 and r[0]['nick'] == 'Nube' and r[0]['titulo'] == 'Coleccionista de bronce' and r[0]['criatura']['name'] == 'Canela' and r[0]['nivel_col'] == 0, r)
r, e = f1(A, "select estatuas_plaza()"); nicks = sorted(x['nick'] for x in r); check('estatuas de A y C', nicks == ['Luna', 'Nube'], nicks)
acc(C, 'estatua', '0'); r, e = f1(B, "select estatuas_plaza()"); check('C esconde su estatua', [x['nick'] for x in r] == ['Luna'], r)
acc(C, 'estatua', '1')
raiz("insert into suspensiones(jugador, hasta) values (%s, now() + interval '1 day')", (A,))
r, e = f1(B, "select estatuas_plaza()"); check('cuenta en pausa: sin estatua', [x['nick'] for x in r] == ['Nube'], r)
raiz("delete from suspensiones")
r, e = f1(None, "select estatuas_plaza()"); check('anónimo no las pide', e is not None)
r, e = f1(B, "select mundo_perfil(%s)", (C,)); check('perfil de C: título, estatua y guardián', r and r['titulo'] == 'Coleccionista de bronce' and r['estatua'] and r['guardian'], r)
r, e = f1(B, "select mundo_perfil(%s)", (D,)); check('perfil de quien no migró: vacío', r == {}, r)
r, e = f1(B, "select mitopia_coleccion_pc(%s)", (C,)); check('el porcentaje no se pide desde fuera', e is not None)
r, e = f1(B, "select mitopia_acredita(%s, 999, null, null, 0)", (B,)); check('acreditar desde fuera: no', e is not None)

print('10) Filtro del chat')
BIEN = ['¡Hola, barrio!', 'Vamos por la misión de la semana', 'Gané 25,000 MP en la rueda', 'Tengo 100000 mitopuntos', 'Mi criatura se llama Canela',
        'Me encanta el cono de helado', 'La calle de los dulces es bonita', 'Quién juega Gol de héroe?', 'computadora', 'disputa amistosa',
        'Maricela es mi amiga', 'Vergara ganó', 'manzana dorada x2', 'el correo de la isla', '¡Felices posadas!', 'Nos vemos en el torneo']
MAL = {'groserias': ['eres un pendejo', 'P U T O', 'put0', 'pinche juego', 'vete a la v3rga', 'qué mierdaaa', 'fuck', 'ptm', 'est.u.pido', 'idiotaaaa'],
       'datos': ['mi cel es 55 1234 5678', 'escríbeme a luna@mail.com', 'sígueme en instagram', 'pásame tu whatsapp', 'vivo en la colonia roma 23', 'mi escuela se llama Benito', 'nos vemos en persona', '@lunita_99'],
       'enlace': ['entra a www.juegos.com', 'https://x.io', 'mira miweb.mx'],
       'clave': ['mi contraseña es gato', 'pásame tu password']}
mal_b = [t for t in BIEN if raiz("select mitopia_texto_problema(%s)", (t,))[0][0] is not None]
check('mensajes amables pasan (%d)' % len(BIEN), not mal_b, [(t, raiz("select mitopia_texto_problema(%s)", (t,))[0][0]) for t in mal_b])
for mot, ts in MAL.items():
    res = [(t, raiz("select mitopia_texto_problema(%s)", (t,))[0][0]) for t in ts]
    falla = [x for x in res if x[1] is None or (mot in ('datos', 'enlace') and x[1] not in ('datos', 'enlace')) or (mot not in ('datos', 'enlace') and x[1] != mot)]
    check('se detectan: %s (%d)' % (mot, len(ts)), not falla, falla)

print('11) Chat del club')
cl, e = f1(A, "select club_crear(1, 1, 1, 1, 1)"); check('A crea un club', e is None, e)
for u in (B, D, E): f1(u, "select club_unirse(%s)", (cl['club']['id'],))
r, e = f1(C, "select club_chat(0)"); check('sin club: no hay chat', r == {'ok': False, 'motivo': 'sin_club'}, r)
r, e = f1(C, "select club_chat_enviar('hola')"); check('sin club no se puede escribir', e and 'únete' in e, e)
r, e = f1(A, "select club_chat_enviar('  ¡Hola,   barrio! <b>  ')"); check('A escribe (limpia espacios y < >)', r and r['texto'] == '¡Hola, barrio! b', (r, e))
m1 = r['id']
r, e = f1(B, "select club_chat(0)"); check('B lo lee', r['ok'] and len(r['mensajes']) == 1 and r['mensajes'][0]['nick'] == 'Luna' and not r['mensajes'][0]['mio'], r)
r, e = f1(B, "select club_chat(%s)", (m1,)); check('pedir solo lo nuevo', r['mensajes'] == [], r)
r, e = f1(B, "select club_chat_enviar('eres un pendejo')"); check('grosería: no se envía', e and 'palabras que no se permiten' in e, e)
r, e = f1(B, "select club_chat_enviar('mi tel 7441234567')"); check('teléfono: no se envía', e and 'seguridad' in e, e)
r, e = f1(B, "select club_chat_enviar('mi contraseña es 1234')"); check('contraseña: no se envía', e and 'contraseña' in e, e)
r, e = f1(B, "select club_chat_enviar(%s)", ('a' * 201,)); check('más de 200 letras: no', e and 'largo' in e, e)
r, e = f1(B, "select club_chat_enviar('')"); check('vacío: no', e and 'Escribe' in e, e)
r, e = f1(A, "select club_chat_enviar('¡hola, barrio! B')"); check('el mismo mensaje dos veces: no', e and 'Ya enviaste' in e, e)
for i in range(4): f1(D, "select club_chat_enviar(%s)", ('mensaje %d' % i,))
r, e = f1(D, "select club_chat_enviar('quinto')"); check('5 mensajes en un minuto sí', e is None, e)
r, e = f1(D, "select club_chat_enviar('sexto')"); check('el sexto en un minuto: espera', e and 'rápido' in e, e)
r, e = f1(A, "select club_chat_reportar(%s, 'acoso')", (m1,)); check('reportar lo propio: no', e and 'propio' in e, e)
n0 = raiz("select count(*) from reportes")[0][0]
r, e = f1(B, "select club_chat_reportar(%s, 'groserias')", (m1,)); check('B reporta: llega al Centro de mando', r and r['oculto'] is False and raiz("select count(*) from reportes")[0][0] == n0 + 1, (r, e))
check('el reporte dice de qué club y qué mensaje', 'Chat del club' in raiz("select texto from reportes order by id desc limit 1")[0][0])
r, e = f1(B, "select club_chat_reportar(%s, 'groserias')", (m1,)); check('reportar dos veces: no cuenta doble', r and r.get('repetido'), r)
r, e = f1(D, "select club_chat_reportar(%s, 'otro')", (m1,)); check('dos personas reportan: se oculta solo', r and r['oculto'], r)
r, e = f1(B, "select club_chat(0)"); check('B ya no lo ve', all(x['id'] != m1 for x in r['mensajes']), r)
r, e = f1(A, "select club_chat(0)"); check('A sí lo ve, marcado como oculto', any(x['id'] == m1 and x['oculto'] for x in r['mensajes']), r)
r, e = f1(C, "select club_chat_reportar(%s, 'otro')", (m1,)); check('reportar desde otro club: no', e is not None, e)
r, e = f1(E, "select familiar_guardar('1234', '{}')"); check('E pone cuenta familiar', r and r['ok'] and r['estado']['sin_chat'] is True, r)
r, e = f1(E, "select club_chat(0)"); check('cuenta familiar: chat apagado de entrada', r == {'ok': False, 'motivo': 'familiar'}, r)
r, e = f1(E, "select club_chat_enviar('hola')"); check('cuenta familiar: no puede escribir', e and 'familiar' in e, e)
r, e = f1(E, "select familiar_guardar('1234', '{\"sin_chat\": false}')"); r, e = f1(E, "select club_chat_enviar('¡hola a todos!')"); check('el adulto lo prende: ya puede', e is None, e)
f1(E, "select familiar_guardar('1234', '{\"sin_plaza\": true}')"); r, e = f1(E, "select club_chat(0)"); check('apagar la Plaza también apaga el chat', r == {'ok': False, 'motivo': 'familiar'}, r)
raiz("insert into suspensiones(jugador, hasta, motivo) values (%s, now() + interval '1 day', 'prueba')", (B,))
r, e = f1(B, "select club_chat_enviar('hola de nuevo')"); check('cuenta en pausa: no escribe', e and 'pausa' in e, e)
r, e = f1(B, "select club_chat(0)"); check('cuenta en pausa: lo sabe', r['ok'] and r['pausa'], r)
raiz("delete from suspensiones")
mB, e = f1(B, "select (club_chat_enviar('me voy a dormir'))->>'id'")
r, e = f1(A, "select club_chat_borrar(%s)", (int(mB),)); check('borrar lo de otro: no', r == {'ok': False}, r)
r, e = f1(B, "select club_chat_borrar(%s)", (int(mB),)); check('borrar lo propio: sí', r == {'ok': True}, r)

print('12) Centro de mando')
r, e = f1(A, "select adm_chat(false)"); check('no administradora: no', e is not None)
r, e = f1(J, "select adm_chat(true)"); check('solo reportados', r and [x['id'] for x in r] == [m1] and r[0]['reportes'] == 2 and r[0]['club'], r)
r, e = f1(J, "select adm_chat(false)"); check('todos los mensajes del chat', r and len(r) >= 7 and r[0]['id'] == m1, len(r or []))
r, e = f1(J, "select adm_chat_mostrar(%s)", (m1,)); r, e = f1(B, "select club_chat(0)"); check('mostrar otra vez el mensaje', any(x['id'] == m1 for x in r['mensajes']), r)
r, e = f1(J, "select adm_borrar_mensaje('club', %s)", (m1,)); check('borrar desde el Centro de mando', r == {'ok': True}, r)
r, e = f1(J, "select adm_borrar_mensaje('nada', 1)"); check('lugar inválido: no', e is not None)
r, e = f1(A, "select adm_chat_mostrar(1)"); check('no administradora no muestra', e is not None)

print('13) Permisos')
for fn in ("mundo_accion('visita','isla',360)", "mundo_migrar('{}',360)", "club_chat(0)", "club_chat_enviar('x')", "estatuas_plaza()", "mundo_perfil(gen_random_uuid())"):
    r, e = f1(None, "select " + fn); check('anónimo no puede: ' + fn.split('(')[0], e is not None, e)
r, e = como(A, "select * from mundo_jugador"); check('mundo_jugador no se lee directo', e is not None)
r, e = como(A, "select * from club_mensajes"); check('club_mensajes no se lee directo', e is not None)
r, e = como(A, "insert into club_mensajes(club, de, texto) values (1, auth.uid(), 'x')"); check('club_mensajes no se escribe directo', e is not None)

print('\n%d bien, %d mal' % (ok, fallas))
