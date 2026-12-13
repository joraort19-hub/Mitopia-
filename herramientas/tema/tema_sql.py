"""Prueba del SQL del tema global (v23.1) en Postgres local.
Base m preparada con db.sh y luego supabase/v23.1-tema.sql."""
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
def check(n, cond, extra=''):
    global ok, fallas
    if cond: ok += 1; print('  ✓', n)
    else: fallas += 1; print('  ✗', n, extra)
def v(r): return r[0][list(r[0].keys())[0]] if r else None
raiz("truncate public.perfiles, public.admins, public.tema_global cascade"); raiz("delete from auth.users")
J, A = str(uuid.uuid4()), str(uuid.uuid4())
for u, nick in ((J, 'JROV'), (A, 'Luna')):
    raiz("insert into auth.users(id) values (%s)", (u,)); como(u, "insert into perfiles(id, nick) values (auth.uid(), %s)", (nick,))
raiz("insert into admins(id) values (%s)", (J,))
check('sin tema: tema_vigente = null (anónimo)', v(como(None, "select tema_vigente()")[0]) is None)
r, e = como(A, "select adm_tema('nevada','forzar',0)"); check('Luna no puede poner tema', e and 'Solo la administración' in e, e)
r, e = como(None, "select adm_tema('nevada','forzar',0)"); check('anónimo no puede poner tema', e is not None, e)
check('anónimo no lee la tabla', como(None, "select * from tema_global")[1] is not None)
check('Luna no escribe la tabla', como(A, "insert into tema_global(piel) values ('real')")[1] is not None)
r, e = como(J, "select adm_tema('nochebuena','forzar',24)"); t = v(r) if r else None
check('JROV pone Nochebuena 24 h', t and t['tema']['piel'] == 'nochebuena' and t['tema']['modo'] == 'forzar' and t['tema']['hasta'], (r, e))
g = v(como(None, "select tema_vigente()")[0]); check('anónimo lo ve', g and g['piel'] == 'nochebuena', g)
g = v(como(A, "select tema_vigente()")[0]); check('Luna lo ve', g and g['piel'] == 'nochebuena', g)
r, e = como(J, "select adm_tema('real','omision',0)"); g = v(como(None, "select tema_vigente()")[0])
check('nuevo tema reemplaza al anterior (omisión, sin fin)', g and g['piel'] == 'real' and g['modo'] == 'omision' and g['hasta'] is None, g)
check('solo uno vigente', raiz("select count(*) from tema_global where hasta is null or hasta > now()")[0][0] == 1)
r, e = como(J, "select adm_tema('verde-neon','forzar',0)"); check('tema desconocido rechazado', e and 'Tema desconocido' in e, e)
g = v(como(None, "select tema_vigente()")[0]); check('el rechazo no quitó el vigente', g and g['piel'] == 'real', g)
r, e = como(J, "select adm_tema('auto','raro',99999)"); g = v(como(None, "select tema_vigente()")[0])
check('auto permitido; modo raro = forzar; horas topadas a 60 días', g and g['piel'] == 'auto' and g['modo'] == 'forzar', g)
d = raiz("select extract(epoch from hasta - desde)/86400 from tema_global where hasta > now() order by creado desc limit 1")[0][0]
check('tope 60 días', 59.9 < float(d) <= 60.01, d)
r, e = como(J, "select adm_tema('',null,0)"); check('JROV lo quita', v(como(None, "select tema_vigente()")[0]) is None, (r, e))
raiz("insert into tema_global(piel, modo, desde, hasta) values ('bosque','forzar', now()-interval '2 h', now()-interval '1 h')")
check('tema vencido no cuenta', v(como(None, "select tema_vigente()")[0]) is None)
h = v(como(J, "select adm_temas()")[0]); check('historial para JROV', isinstance(h, list) and len(h) >= 4, h)
check('historial negado a Luna', como(A, "select adm_temas()")[1] is not None)
print(f'{ok} bien, {fallas} mal')
