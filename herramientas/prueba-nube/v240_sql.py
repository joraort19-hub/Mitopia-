"""Prueba del SQL de v24.0 (clubes) en un Postgres local con las mismas reglas.
Uso: bash db.sh && python3 v240_sql.py"""
import json, uuid, collections, psycopg2, psycopg2.extras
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
def ver(u): return raiz("select version from partidas where id=%s", (u,))[0][0]

raiz("truncate public.perfiles cascade"); raiz("delete from auth.users")
A, B, C, SINP = (str(uuid.uuid4()) for _ in range(4))
for u, nick in ((A, 'Luna'), (B, 'Sol'), (C, 'Nube'), (SINP, 'Nadie')):
    raiz("insert into auth.users(id) values (%s)", (u,))
    como(u, "insert into perfiles(id, nick) values (auth.uid(), %s)", (nick,))
    if u != SINP:
        como(u, "select guardar_partida(%s, %s, 0, 'prueba')", (json.dumps({'coins': 1000, 'pets': [{'name': nick}], 'inv': {'manzana': 6, 'taco': 2, 'pz_pizza': 1}, 'brushes': {}, 'owned': [], 'eco': '100'}), json.dumps({'nick': nick})))


W = f1(None, "select club_palabras()")[0]
print('1) Lista de palabras para anon')
check('club_palabras para anon', W and len(W['nombres']) == 16 and len(W['lemas']) == 8 and len(W['insignias']) == 12 and len(W['colores']) == 8)
print('2) Crear un club')
r, e = f1(None, "select club_crear(1,1,1,1,1)"); check('sin cuenta: no', e is not None)
r, e = f1(A, "select club_crear(0,1,1,1,1)"); check('palabra fuera de la lista: no', e and 'listas' in e, e)
r, e = f1(A, "select club_crear(17,1,1,1,1)"); check('palabra 17: no', e is not None)
r, e = f1(A, "select club_crear(1,1,2,3,4)")
check('crea «Las Estrellas del Gran Árbol»', e is None and r['club']['nombre'] == 'Las Estrellas del Gran Árbol' and r['club']['miembros'] == 1, (r, e))
K1 = r['club']['id']
r, e = f1(A, "select club_crear(2,2,1,1,1)"); check('ya en un club: no crea otro', e and 'Ya estás' in e, e)
r, e = f1(B, "select club_crear(1,1,1,1,1)"); check('nombre repetido: no', e and 'Ya existe' in e, e)
check('el intento fallido no deja a B en un club', raiz("select count(*) from club_miembros where jugador=%s", (B,))[0][0] == 0)
r, e = f1(B, "select club_crear(2,3,1,1,1)"); check('B crea otro club', e is None, e); K2 = r['club']['id']
check('clubes_lista para anon muestra 2', len(f1(None, "select clubes_lista()")[0]) == 2)
check('nadie lee las tablas directo', como(A, "select * from clubes")[1] is not None and como(None, "select * from club_miembros")[1] is not None)
print('3) Unirse y salir')
r, e = f1(C, "select club_unirse(%s)", (K1,)); check('C se une al club de A', e is None and r['club']['miembros'] == 2, e)
r, e = f1(C, "select club_unirse(%s)", (K2,)); check('C no puede estar en dos clubes', e and 'Ya estás' in e, e)
r, e = f1(SINP, "select club_unirse(999999)"); check('club inexistente: no', e and 'no existe' in e, e)
m, e = f1(C, "select mi_club()")
check('mi_club con miembros y meta', e is None and m['club']['id'] == K1 and len(m['miembros']) == 2 and m['club']['meta'] == 30, (m, e))
check('mi_club marca quién soy', [x['nick'] for x in m['miembros'] if x['yo']] == ['Nube'])
check('mi_club sin sesión: no', f1(None, "select mi_club()")[1] is not None)
check('sin club: club null', f1(SINP, "select mi_club()")[0] == {'club': None})
r, e = f1(B, "select club_salir()"); check('B sale de su club', e is None, e)
check('el club vacío se quita', raiz("select count(*) from clubes where id=%s", (K2,))[0][0] == 0)
r, e = f1(B, "select club_salir()"); check('salir sin club: no', e and 'ningún' in e, e)
r, e = f1(B, "select club_crear(2,3,1,1,1)"); check('el nombre quedó libre', e is None, e)
r, e = f1(B, "select club_salir()")
raiz("insert into suspensiones(jugador, hasta, motivo) values (%s, now() + interval '1 day', 'prueba')", (SINP,))
r, e = f1(SINP, "select club_unirse(%s)", (K1,)); check('suspendido no se une', e is not None, e)
raiz("delete from suspensiones where jugador=%s", (SINP,))
print('4) Lleno a los 20')
otros = []
for i in range(18):
    u = str(uuid.uuid4()); raiz("insert into auth.users(id) values (%s)", (u,)); como(u, "insert into perfiles(id, nick) values (auth.uid(), %s)", ('Extra%d' % i,)); otros.append(u)
    f1(u, "select club_unirse(%s)", (K1,))
check('20 miembros', raiz("select count(*) from club_miembros where club=%s", (K1,))[0][0] == 20)
r, e = f1(B, "select club_unirse(%s)", (K1,)); check('el 21 no entra', e and 'lleno' in e, e)
for u in otros[:15]: f1(u, "select club_salir()")
print('5) Misión del club y premio')
check('meta con 5 miembros = 75', f1(A, "select mi_club()")[0]['club']['meta'] == 75)
r, e = f1(A, "select club_reclamar()"); check('sin avance: 0 MP', e is None and r['mp'] == 0, (r, e))
raiz("insert into comunidad_aportes(semana, jugador, partidas) values (mitopia_semana(), %s, 60) on conflict (semana, jugador) do update set partidas = 60", (A,))
r, e = f1(A, "select club_reclamar()"); check('60 de 75: todavía no', r['mp'] == 0)
raiz("insert into comunidad_aportes(semana, jugador, partidas) values (mitopia_semana(), %s, 15) on conflict (semana, jugador) do update set partidas = 15", (C,))
check('avance = 75', f1(A, "select mi_club()")[0]['club']['avance'] == 75)
c0 = coins(A); r, e = f1(A, "select club_reclamar()")
check('A cobra 10,000 MP', e is None and r['mp'] == 10000 and coins(A) - c0 == 10000, (r, e))
r, e = f1(A, "select club_reclamar()"); check('no cobra dos veces', r['mp'] == 0)
check('mi_club dice cobrado', f1(A, "select mi_club()")[0]['cobrado'] is True)
r, e = f1(otros[16], "select club_reclamar()"); check('quien no aportó no cobra', e is None and r['mp'] == 0, (r, e))
c0 = coins(C); r, e = f1(C, "select club_reclamar()"); check('C también cobra', r['mp'] == 10000 and coins(C) - c0 == 10000)
check('funciones internas cerradas', como(A, "select mitopia_club_meta(1)")[1] is not None and como(A, "select mitopia_club_avance(1, current_date)")[1] is not None)
print('6) Cuenta familiar')
f1(B, "select familiar_guardar('1234', '{\"sin_plaza\": true}'::jsonb)")
r, e = f1(B, "select club_unirse(%s)", (K1,)); check('con la Plaza apagada no se une', e and 'familiar' in e, e)
r, e = f1(B, "select club_crear(9,9,1,1,1)"); check('ni crea clubes', e and 'familiar' in e, e)
f1(B, "select familiar_guardar('1234', '{\"sin_plaza\": false}'::jsonb)")
print('7) Límite de 2 clubes creados al día')
pass
r, e = f1(B, "select club_crear(6,6,1,1,1)"); check('tercer club del día: no', e and '2 clubes' in e, e)
print('8) Cada rueda con su tabla de premios')
cuenta = {}
for rueda in ('arbol', 'dulce', 'aurora'):
    o = collections.Counter()
    for i in range(400):
        raiz("delete from ruedas_giros where jugador=%s", (A,))
        r, e = f1(A, "select rueda_girar(%s)", (rueda,))
        if e: break
        o[r['o']] += 1
    cuenta[rueda] = o
check('400 vueltas por rueda sin errores', all(sum(v.values()) == 400 for v in cuenta.values()), {k: sum(v.values()) for k, v in cuenta.items()})
com = {k: v[2] / 4 for k, v in cuenta.items()}; pin = {k: v[5] / 4 for k, v in cuenta.items()}
check('la Torre Dona da más comida (~34 %)', com['dulce'] > 25 and com['dulce'] > com['arbol'] + 6 and com['dulce'] > com['aurora'] + 10, com)
check('el Carrito da más pinceles (~24 %)', pin['aurora'] > 16 and pin['aurora'] > pin['arbol'] + 6 and pin['aurora'] > pin['dulce'] + 8, pin)
print()
print('%d bien, %d mal' % (ok, fallas))
