"""Prueba del SQL del Centro de mando (v22.4) en un Postgres local con las mismas reglas.
Uso: crear la base m con stub.sql + supabase/mitopia.sql + supabase/v22.4-mando.sql y correr este archivo."""
import json, uuid, psycopg2, psycopg2.extras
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

raiz("truncate public.perfiles, public.admins, public.avisos, public.premios, public.suspensiones, public.alertas cascade")
raiz("delete from auth.users")
J, A, B = (str(uuid.uuid4()) for _ in range(3))
for u, nick in ((J, 'JROV'), (A, 'Luna'), (B, 'Sol')):
    raiz("insert into auth.users(id) values (%s)", (u,))
    if nick == 'JROV': raiz("insert into admins(id) values (%s)", (u,))   # desde v25.1 el nombre JROV solo lo puede crear la administración
    como(u, "insert into perfiles(id, nick) values (auth.uid(), %s)", (nick,))
    if nick == 'JROV': raiz("delete from admins where id = %s", (u,))
    como(u, "select guardar_partida(%s, %s, 0, 'prueba')", (json.dumps({'coins': 1000, 'pets': [{'name': nick, 'species': 'pelusi'}], 'inv': {'manzana': 1}, 'brushes': {}, 'owned': []}), json.dumps({'nick': nick})))

raiz("insert into admins(id) values (%s)", (J,))
print('1) Bloquear')
r,e=como(A,"select adm_bloquear(%s,3,'x')",(B,)); check('un jugador no puede bloquear', e and 'Solo la administración' in e, e)
r,e=como(J,"select adm_bloquear(%s,3,'Lenguaje')",(A,)); check('JROV bloquea a Luna 3 días', e is None, e)
check('Luna ve su bloqueo', (v(como(A,"select mi_bloqueo()")[0]) or {}).get('bloqueado') is True)
check('Sol no está bloqueado', (v(como(B,"select mi_bloqueo()")[0]) or {}).get('bloqueado') is False)
js=v(como(J,"select adm_jugadores('',  'visto', 60)")[0]); L=[x for x in js if x['nick']=='Luna'][0]
check('la lista dice bloqueado', L['bloqueado'] is True and L['suspendido'] is not None, L)
como(J,"select adm_suspender(%s,7,'pausa')",(A,)); L=[x for x in v(como(J,"select adm_jugadores()")[0]) if x['nick']=='Luna'][0]
check('una pausa normal ya no es bloqueo', L['bloqueado'] is False and L['suspendido'] is not None, L)
como(J,"select adm_bloquear(%s,0,'')",(A,)); L=[x for x in v(como(J,"select adm_jugadores()")[0]) if x['nick']=='Luna'][0]
check('desbloquear quita todo', L['suspendido'] is None and L['bloqueado'] is False, L)
r,e=como(J,"select adm_bloquear(%s,3,'')",(J,)); check('no puede bloquearse a sí mismo', e is not None, e)
check('anónimo no consulta bloqueos', como(None,"select mi_bloqueo()")[1] is not None)
print('2) Eliminar')
r,e=como(A,"select adm_eliminar_jugador(%s,'Sol','')",(B,)); check('un jugador no puede eliminar', e is not None, e)
r,e=como(J,"select adm_eliminar_jugador(%s,'sol','')",(B,)); check('el nombre debe coincidir exacto', e and 'nombre exacto' in e, e)
r,e=como(J,"select adm_eliminar_jugador(%s,'JROV','')",(J,)); check('no se elimina a sí mismo', e is not None, e)
r,e=como(J,"select adm_eliminar_jugador(%s,'Sol','prueba')",(B,)); check('JROV elimina a Sol', e is None, e)
check('Sol ya no existe en auth.users', not raiz("select 1 from auth.users where id=%s",(B,)))
check('ni su perfil ni su partida', not raiz("select 1 from perfiles where id=%s",(B,)) and not raiz("select 1 from partidas where id=%s",(B,)))
check('queda en el registro de eliminados', raiz("select nick from eliminados where id=%s",(B,))==[('Sol',)])
check('nadie lee eliminados desde la app', como(J,"select * from eliminados")[1] is not None or como(J,"select count(*) from eliminados")[0][0]['count']==0)
print('3) Comidas especiales fuera de ruedas y viajeros')
for f in ('rueda_girar','mundo_accion'):
  d=raiz("select pg_get_functiondef(%s::regproc)",('public.'+f,))[0][0]
  check(f+' ya no reparte ambrosía ni néctar', "'ambrosia'," not in d and "'nectar'," not in d and "'ambrosia', " not in d and "'ambrosiauvas'" in d)
print('\n%d bien, %d mal' % (ok, fallas)); raise SystemExit(1 if fallas else 0)
