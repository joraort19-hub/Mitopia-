"""Prueba del SQL de v23.9 (ruedas, torneo, trueques, retos, comunidad, cuenta familiar) en un Postgres local con las mismas reglas.
Uso: bash db.sh && python3 v239_sql.py"""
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

print('1) Ruedas: el servidor sortea y acredita')
c0, v0 = coins(A), ver(A)
r, e = f1(A, "select rueda_girar('arbol')")
check('primera vuelta funciona', e is None and r and r['n'] == 1 and r['quedan'] == 2, (r, e))
check('el premio ya está en la partida en la nube', coins(A) - c0 == r['mp'] and ver(A) == v0 + 1, (coins(A), c0, r))
if r['o'] in (2, 5): check('objeto acreditado', (inv(A) if r['tipo'] == 'com' else raiz("select datos->'brushes' from partidas where id=%s", (A,))[0][0]).get(r['objeto'], 0) >= 1)
f1(A, "select rueda_girar('arbol')"); f1(A, "select rueda_girar('arbol')")
r, e = f1(A, "select rueda_girar('arbol')")
check('cuarta vuelta del día: no', e and '3 vueltas' in e, e)
r, e = f1(A, "select rueda_girar('dulce')"); check('cada rueda tiene sus vueltas', e is None and r['n'] == 1, e)
check('ruedas_hoy cuenta', f1(A, "select ruedas_hoy()")[0] == {'arbol': 3, 'dulce': 1})
r, e = f1(A, "select rueda_girar('dorada')"); check('rueda inexistente: no', e is not None)
r, e = f1(None, "select rueda_girar('arbol')"); check('sin cuenta: no', e is not None)
r, e = f1(SINP, "select rueda_girar('arbol')"); check('sin partida en la nube: no', e and 'partida' in e, e)
check('sin partida no gasta vueltas', raiz("select count(*) from ruedas_giros where jugador=%s", (SINP,))[0][0] == 0)
cnt = collections.Counter(); tot = 0
for i in range(600):
    raiz("delete from ruedas_giros where jugador=%s", (C,))
    r, e = f1(C, "select rueda_girar('aurora')"); cnt[r['o']] += 1; tot += r['mp']
check('600 vueltas: salen los 8 premios', set(cnt) == set(range(8)), cnt)
check('reparto parecido a la tabla (5k ≈ 22 %%, mayor ≈ 2 %%)', 90 < cnt[0] < 175 and cnt[7] < 30, cnt)
check('promedio de MP por vuelta entre 7 y 14 mil', 7000 < tot / 600 < 14000, tot / 600)
r, e = f1(A, "select * from ruedas_giros"); check('nadie lee la tabla de vueltas directo', e is not None)
r, e = f1(A, "select mitopia_acredita(auth.uid(), 999999, null, null, 0)"); check('nadie puede llamar a acredita', e is not None, e)

print('2) Récords de la semana, torneo y tablas')
def juega(u, juego, pts):
    s = f1(u, "select iniciar_juego(%s)", (juego,))[0]
    raiz("update juegos_sesiones set inicio = now() - interval '60 seconds' where id=%s", (s,))
    return f1(u, "select registrar_record(%s, %s)", (s, pts))
r, e = juega(A, 'vuelohada', 500); check('registrar_record sigue funcionando', e is None and r['ok'] and r['nuevo'] and r['semana'], (r, e))
juega(A, 'vuelohada', 300)
check('la semana guarda la mejor marca', raiz("select puntos from records_semana where jugador=%s and juego='vuelohada'", (A,))[0][0] == 500)
T = f1(None, "select torneo_tierra(mitopia_semana())")[0]; J1, J2 = T['juegos'][0], T['juegos'][1]
OTRO = 'trineo' if T['id'] != 'aurora' else 'lava'
juega(A, J1, 500); juega(B, J1, 1000); juega(B, J2, 200); juega(A, J2, 400); juega(C, OTRO, 50)
r, e = f1(None, "select torneo_semana()")
check('torneo visible sin cuenta (esta semana: %s)' % T['nombre'], e is None and r['tierra']['id'] == T['id'] and r['jugadores'] == 2, (r, e))
t = {x['nick']: x for x in r['tabla']}
check('puntaje normalizado: Sol 1000+500, Luna 500+1000', t['Sol']['puntos'] == 1500 and t['Luna']['puntos'] == 1500, t)
check('juegos de otra tierra no cuentan', 'Nube' not in t)
check('sin cuenta no hay «yo»', r['yo'] is None)
r, e = f1(A, "select torneo_semana()"); check('con cuenta sale tu lugar', r['yo'] and r['yo']['puntos'] == 1500, r['yo'])
r, e = f1(None, "select tabla_semanal(%s)", (J1,)); check('tabla semanal por juego', [x['nick'] for x in r['tabla']] == ['Sol', 'Luna'], r)
r, e = f1(None, "select tabla_semanal('x;drop')"); check('juego inválido: no', e is not None)
check('la meta de la comunidad cuenta partidas', raiz("select partidas from comunidad_aportes where jugador=%s", (A,))[0][0] == 4)
# semana pasada: B primero, A segundo, C jugó
P = f1(None, "select torneo_tierra(mitopia_semana()-7)")[0]
raiz("insert into records_semana(jugador,juego,semana,puntos) values (%s,%s,mitopia_semana()-7,900),(%s,%s,mitopia_semana()-7,300),(%s,%s,mitopia_semana()-7,100)", (B, P['juegos'][0], A, P['juegos'][0], C, P['juegos'][0]))
check('la tierra cambia cada semana', P['id'] != T['id'])
c0 = coins(B); r, e = f1(B, "select torneo_reclamar()")
check('1er lugar: 105,000', e is None and r['mp'] == 105000 and coins(B) - c0 == 105000, (r, e))
r, e = f1(B, "select torneo_reclamar()"); check('no se cobra dos veces', r['mp'] == 0)
c0 = coins(A); r, e = f1(A, "select torneo_reclamar()"); check('2º lugar: 65,000', r['mp'] == 65000 and coins(A) - c0 == 65000, r)
r, e = f1(C, "select torneo_reclamar()"); check('3er lugar: 45,000', r['mp'] == 45000, r)
r, e = f1(A, "select * from records_semana"); check('nadie lee records_semana directo', e is not None)

print('3) Trueques con depósito')
iA, iB = inv(A), inv(B)
r, e = f1(A, "select trueque_proponer(%s, %s, %s, 'hola')", (B, json.dumps([{'o': 'manzana', 'n': 2}]), json.dumps([{'o': 'taco', 'n': 1}])))
check('proponer un trueque', e is None and r['ok'], e)
check('lo ofrecido sale de la partida (depósito)', inv(A)['manzana'] == iA['manzana'] - 2, inv(A))
tid = raiz("select id from trueques order by id desc limit 1")[0][0]
for mal, txt in (([], 'lista vacía'), ([{'o': 'manzana', 'n': 9}], 'más de 5'), ([{'o': 'a', 'n': 1}] * 4, 'más de 3'), ([{'o': 'manzana', 'n': 1}, {'o': 'manzana', 'n': 1}], 'repetidos'), ([{'o': '<x>', 'n': 1}], 'id raro')):
    r, e = f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps(mal), json.dumps([{'o': 'taco', 'n': 1}])))
    check('rechaza: ' + txt, e is not None, e)
r, e = f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps([{'o': 'taco', 'n': 5}]), json.dumps([{'o': 'taco', 'n': 1}])))
check('no puedes ofrecer lo que no tienes', e and 'suficientes' in e, e)
r, e = f1(A, "select trueque_proponer(%s, %s, %s)", (A, json.dumps([{'o': 'taco', 'n': 1}]), json.dumps([{'o': 'taco', 'n': 1}]))); check('contigo: no', e is not None)
r, e = f1(C, "select trueque_responder(%s, true)", (tid,)); check('un tercero no puede responder', e and 'no existe' in e, e)
r, e = f1(B, "select mis_trueques()"); check('Sol ve el trueque que le llegó', any(x['id'] == tid and not x['yo_propuse'] and x['otro'] == 'Luna' for x in r), r)
r, e = f1(B, "select trueque_responder(%s, true)", (tid,))
check('aceptar', e is None and r['estado'] == 'aceptado', e)
check('Sol da el taco y recibe 2 manzanas', inv(B)['manzana'] == iB['manzana'] + 2 and inv(B)['taco'] == iB['taco'] - 1, inv(B))
r, e = f1(B, "select trueque_responder(%s, true)", (tid,)); check('no se acepta dos veces', e and 'cerró' in e, e)
r, e = f1(A, "select trueque_cobrar()"); check('Luna recibe el taco al cobrar', inv(A)['taco'] == iA['taco'] + 1, inv(A))
r, e = f1(A, "select trueque_cobrar()"); check('no se cobra dos veces', inv(A)['taco'] == iA['taco'] + 1)
check('trueque cuenta para la comunidad (los dos)', raiz("select trueques from comunidad_aportes where jugador=%s", (B,))[0][0] == 1)
# rechazado → regresa
m0 = inv(A)['manzana']; f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps([{'o': 'manzana', 'n': 1}]), json.dumps([{'o': 'pz_pizza', 'n': 1}])))
tid = raiz("select id from trueques order by id desc limit 1")[0][0]
f1(B, "select trueque_responder(%s, false)", (tid,)); f1(A, "select trueque_cobrar()")
check('rechazado: lo ofrecido regresa', inv(A)['manzana'] == m0, (inv(A), m0))
# cancelado → regresa
f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps([{'o': 'manzana', 'n': 1}]), json.dumps([{'o': 'pz_pizza', 'n': 1}])))
tid = raiz("select id from trueques order by id desc limit 1")[0][0]
r, e = f1(A, "select trueque_cancelar(%s)", (tid,)); check('cancelar regresa lo ofrecido', e is None and inv(A)['manzana'] == m0, (e, inv(A)))
r, e = f1(B, "select trueque_responder(%s, true)", (tid,)); check('cancelado ya no se acepta', e is not None)
# vencido → regresa
f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps([{'o': 'manzana', 'n': 1}]), json.dumps([{'o': 'pz_pizza', 'n': 1}])))
tid = raiz("select id from trueques order by id desc limit 1")[0][0]; raiz("update trueques set creado = now() - interval '49 hours' where id=%s", (tid,))
r, e = f1(B, "select trueque_responder(%s, true)", (tid,)); check('después de 48 h vence', e and 'cerró' in e, e)
f1(A, "select trueque_cobrar()"); check('vencido: lo ofrecido regresa', inv(A)['manzana'] == m0)
# B sin lo pedido
f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps([{'o': 'manzana', 'n': 1}]), json.dumps([{'o': 'taco', 'n': 5}])))
tid = raiz("select id from trueques order by id desc limit 1")[0][0]
r, e = f1(B, "select trueque_responder(%s, true)", (tid,)); check('si no tienes lo que piden, no se acepta', e and 'suficientes' in e, e)
check('…y el trueque sigue abierto', raiz("select estado from trueques where id=%s", (tid,))[0][0] == 'abierto')
f1(A, "select trueque_cancelar(%s)", (tid,))
raiz("update partidas set datos = jsonb_set(datos, '{inv,manzana}', '20') where id=%s", (A,))
for i in range(5): f1(A, "select trueque_proponer(%s, %s, %s)", (B, json.dumps([{'o': 'manzana', 'n': 1}]), json.dumps([{'o': 'taco', 'n': 1}])))
r, e = f1(A, "select trueque_proponer(%s, %s, %s)", (C, json.dumps([{'o': 'pz_pizza', 'n': 1}]), json.dumps([{'o': 'taco', 'n': 1}])))
check('máximo 5 trueques esperando', e and '5 trueques' in e, e)
raiz("update trueques set estado='cancelado', cerrado=now() where estado='abierto'"); f1(A, "select trueque_cobrar()")
r, e = f1(A, "select * from trueques"); check('nadie lee la tabla de trueques directo', e is not None)

print('4) Retos')
r, e = f1(C, "select reto_lanzar(%s, %s)", (A, J2)); check('sin marca no se puede retar', e and 'Primero juega' in e, e)
r, e = f1(A, "select reto_lanzar(%s, %s)", (B, J2)); check('Luna reta a Sol (meta 400)', e is None and r['meta'] == 400, (r, e))
r, e = f1(A, "select reto_lanzar(%s, %s)", (B, J2)); check('no se repite el mismo reto abierto', e is not None)
r, e = juega(B, J2, 350); check('350 no supera la meta', r['retos'] == 0, r)
r, e = juega(B, J2, 450); check('450 sí: reto ganado', r['retos'] == 1, r)
c0 = coins(B); r, e = f1(B, "select retos_cobrar()"); check('Sol cobra 5,000', r['mp'] == 5000 and coins(B) - c0 == 5000, r)
r, e = f1(B, "select retos_cobrar()"); check('no se cobra dos veces', r['mp'] == 0)
f1(A, "select reto_lanzar(%s, 'vuelohada')", (C,)); raiz("update retos set vence = now() - interval '1 minute' where de=%s and juego='vuelohada'", (A,))
c0 = coins(A); r, e = f1(A, "select retos_cobrar()"); check('nadie lo superó: Luna cobra 2,000', r['mp'] == 2000 and coins(A) - c0 == 2000, r)
r, e = f1(B, "select mis_retos()"); check('mis_retos lista', any(x['estado'] == 'ganado' and x['otro'] == 'Luna' for x in r), r)
r, e = f1(A, "select reto_lanzar(%s, 'tablero')", (B,)); check('el tablero no se reta', e is not None)

print('5) Meta de la comunidad')
r, e = f1(None, "select meta_comunidad()"); check('visible sin cuenta', e is None and r['meta'] > 0 and r['tipo'] in ('partidas', 'regalos', 'trueques'), (r, e))
tipo = r['tipo']; raiz("update comunidad_metas set meta = 3 where semana = mitopia_semana()")
raiz("update comunidad_aportes set partidas=5, regalos=5, trueques=5 where jugador in (%s, %s)", (A, B))
c0 = coins(A); r, e = f1(A, "select meta_reclamar()"); check('meta lograda: quien aportó cobra 20,000', r['mp'] == 20000 and coins(A) - c0 == 20000, r)
r, e = f1(A, "select meta_reclamar()"); check('una sola vez', r['mp'] == 0)
raiz("delete from comunidad_aportes where jugador=%s", (C,)); r, e = f1(C, "select meta_reclamar()"); check('quien no aportó no cobra', r['mp'] == 0)
r, e = f1(A, "select meta_comunidad()"); check('dice que ya cobraste', r['cobrado'] is True and r['mio'] == 5, r)

print('6) Regalos siguen igual (y cuentan para la comunidad)')
r, e = f1(A, "select enviar_regalo(%s, 'manzana', 1, 'para ti')", (B,)); check('enviar regalo', e is None and r['ok'], e)
check('regalo contado', raiz("select regalos from comunidad_aportes where jugador=%s", (A,))[0][0] == 6)

print('7) Cuenta familiar')
check('sin cuenta familiar', f1(C, "select familiar_estado()")[0] == {'activo': False})
r, e = f1(C, "select familiar_guardar('12', '{}')"); check('PIN corto: no', e and 'PIN' in e, e)
r, e = f1(C, "select familiar_guardar('4321', %s)", (json.dumps({'sin_muro': True, 'sin_plaza': True, 'sin_retos': True, 'minutos': 45}),))
check('crear con PIN', e is None and r['ok'] and r['estado']['minutos'] == 45 and r['estado']['sin_trueques'] is True, (r, e))
check('el PIN no se guarda tal cual', raiz("select pin from familiar where jugador=%s", (C,))[0][0] != '4321')
r, e = f1(C, "select familiar_guardar('0000', %s)", (json.dumps({'sin_muro': False}),)); check('PIN equivocado: no cambia', r['ok'] is False and f1(C, "select familiar_estado()")[0]['sin_muro'] is True, r)
r, e = f1(A, "select trueque_proponer(%s, %s, %s)", (C, json.dumps([{'o': 'manzana', 'n': 1}]), json.dumps([{'o': 'taco', 'n': 1}]))); check('no recibe trueques', e and 'no recibe' in e, e)
r, e = f1(A, "select reto_lanzar(%s, 'vuelohada')", (C,)); check('no recibe retos', e and 'no recibe' in e, e)
r, e = como(A, "insert into muro(para, texto) values (%s, 'hola')", (C,)); check('nadie le escribe en el muro', e and 'cerrado' in e, e)
r, e = como(C, "insert into muro(para, texto) values (%s, 'hola')", (A,)); check('…ni escribe en muros ajenos', e and 'cerrado' in e, e)
r, e = como(C, "insert into plaza(sala, tipo, texto) values ('plaza','msg','hola')"); check('Plaza apagada', e and 'Plaza' in e, e)
r, e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza','msg','hola')"); check('los demás sí usan la Plaza', e is None, e)
r, e = como(A, "insert into muro(para, texto) values (%s, 'hola')", (B,)); check('los demás sí usan el muro', e is None, e)
r, e = f1(C, "select familiar_pin('4321')"); check('revisar PIN correcto', r['ok'] is True)
for i in range(5): f1(C, "select familiar_pin('1111')")
r, e = f1(C, "select familiar_pin('4321')"); check('5 intentos fallidos: espera', e and 'intentos' in e, e)
raiz("update familiar set bloqueado = null, intentos = 0 where jugador=%s", (C,))
r, e = f1(C, "select familiar_guardar('4321', %s, '9876')", (json.dumps({'sin_plaza': False}),)); check('cambiar PIN y ajustes', r['ok'] and r['estado']['sin_plaza'] is False, r)
r, e = f1(C, "select familiar_quitar('4321')"); check('el PIN viejo ya no sirve', r['ok'] is False)
r, e = f1(C, "select familiar_quitar('9876')"); check('quitar con el PIN nuevo', r['ok'] is True and f1(C, "select familiar_estado()")[0] == {'activo': False})
r, e = f1(A, "select * from familiar"); check('nadie lee la tabla familiar', e is not None)
r, e = f1(None, "select familiar_estado()"); check('sin sesión no hay estado', e is not None)

print('8) Centro de mando: PIN olvidado')
raiz("insert into familiar(jugador,pin) values (%s,'x')", (C,))
r, e = f1(A, "select adm_familiar_quitar(%s)", (C,)); check('un jugador no puede quitar la cuenta familiar de otro', e and 'administración' in e, e)
raiz("insert into admins(id) values (%s)", (B,))
r, e = f1(B, "select adm_familiar_quitar(%s)", (C,)); check('la administración sí', r == {'ok': True, 'habia': True}, (r, e))

print('\n%d bien, %d mal' % (ok, fallas))
