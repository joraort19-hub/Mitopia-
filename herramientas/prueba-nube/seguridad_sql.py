"""Prueba del blindaje de la base (v25.1) en un Postgres local con las mismas reglas.
Uso: crear la base con db.sh + v24.3, v24.4, v24.5, v25.0 y v25.1, y correr este archivo (MITOPIA_DB=nombre, por omisión m)."""
import json, os, uuid, psycopg2, psycopg2.extras
db = psycopg2.connect("host=/tmp port=5499 user=postgres dbname=" + os.environ.get('MITOPIA_DB', 'm')); db.autocommit = False
ok = fallas = 0
def como(uid, sql, args=()):
    c = db.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        c.execute("set local role %s" % ('authenticated' if uid else 'anon'))
        c.execute("select set_config('request.jwt.claim.sub', %s, true)", (uid or '',))
        c.execute(sql, args or None); r = c.fetchall() if c.description else []
        db.commit(); return r, None
    except Exception as e:
        db.rollback(); return None, str(e).split('\n')[0]
def raiz(sql, args=()):
    c = db.cursor(); c.execute(sql, args or None); r = c.fetchall() if c.description else []; db.commit(); return r
def check(nombre, cond, extra=''):
    global ok, fallas
    if cond: ok += 1; print('  ✓', nombre)
    else: fallas += 1; print('  ✗', nombre, extra)
def v(r): return r[0][list(r[0].keys())[0]] if r else None

raiz("truncate public.perfiles, public.admins cascade"); raiz("delete from auth.users")
J, A, B, C = (str(uuid.uuid4()) for _ in range(4))
for u in (J, A, B, C): raiz("insert into auth.users(id) values (%s)", (u,))
P = json.dumps({'coins': 1000, 'pets': [{'name': 'Lu', 'species': 'pelusi'}], 'inv': {'manzana': 1}, 'brushes': {}, 'owned': []})

print('1) Estructura')
r = raiz("""select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'
            and not exists (select 1 from unnest(coalesce(p.proconfig, '{}'::text[])) c where c like 'search_path=%')""")
check('todas las funciones fijan su search_path', r[0][0] == 0, r)
r = raiz("select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity")
check('todas las tablas tienen reglas por fila (RLS)', r[0][0] == 0, r)
r = raiz("""select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prorettype = 'trigger'::regtype
            and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))""")
check('ninguna función de disparador se puede llamar desde fuera', r == [], r)
r = raiz("""select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'adm\\_%'
            and has_function_privilege('anon', p.oid, 'execute')""")
check('ninguna función adm_* se puede llamar sin cuenta', r == [], r)
r = raiz("select tablename from pg_publication_tables where pubname = 'supabase_realtime' and tablename <> 'plaza'")
check('tiempo real: solo la Plaza', r == [], r)
r = raiz("""select grantee || ':' || table_name || ':' || privilege_type from information_schema.role_table_grants
            where table_schema = 'public' and grantee in ('anon', 'PUBLIC')""")
check('quien no tiene cuenta no tiene permisos sobre ninguna tabla', r == [], r)
r = raiz("""select grantee || ':' || table_name || ':' || privilege_type from information_schema.role_table_grants
            where table_schema = 'public' and grantee = 'authenticated' and privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER')""")
check('con cuenta: sin permisos sobrantes (truncate, references, trigger)', r == [], r)
raiz("create table public.zz_prueba (id int)")
r = raiz("select count(*) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'zz_prueba' and grantee in ('anon', 'authenticated')")
check('una tabla nueva nace sin permisos para el público', r[0][0] == 0, r); raiz("drop table public.zz_prueba")

print('2) Nombres de cuenta')
for nick in ('Admin', 'ADM1N', 'JR0V', 'jrov_oficial', 'Moderador7', 'Soporte Mitopia', 'Mitopía', 'M1T0PIA', 'staff', 'Equipo Mitopía', 'mod', 'Administradora'):
    e = como(A, "insert into perfiles(id, nick) values (auth.uid(), %s)", (nick,))[1]
    check('«%s» reservado' % nick, e and 'reservado' in e, e)
e = como(A, "insert into perfiles(id, nick) values (auth.uid(), 'Luna')")[1]; check('«Luna» se crea', e is None, e)
e = como(B, "insert into perfiles(id, nick) values (auth.uid(), 'Modesto')")[1]; check('«Modesto» se crea (no es del equipo)', e is None, e)
e = como(C, "insert into perfiles(id, nick) values (auth.uid(), 'Badminton')")[1]; check('«Badminton» se crea', e is None, e)
e = como(J, "insert into perfiles(id, nick) values (auth.uid(), 'JROV')")[1]; check('JROV sin ser admin: negado', e and 'reservado' in e, e)
raiz("insert into admins(id) values (%s)", (J,))
e = como(J, "insert into perfiles(id, nick) values (auth.uid(), 'JROV')")[1]; check('JROV siendo admin: se crea', e is None, e)
e = como(A, "update perfiles set nick = 'JROV2' where id = auth.uid()")[1]
check('cambiar el nombre no da error…', e is None, e); check('…pero el nombre no cambia', v(como(A, "select nick from perfiles where id = auth.uid()")[0]) == 'Luna')
e = como(A, "update perfiles set nick = 'Sol' where id = %s", (B,))[1]; check('nadie cambia el perfil de otra persona', v(como(B, "select nick from perfiles where id = auth.uid()")[0]) == 'Modesto', e)
e = como(A, "insert into perfiles(id, nick, nivel) values (auth.uid(), 'Otra', 7) on conflict (id) do update set nick = excluded.nick, nivel = excluded.nivel")[1]
r = como(A, "select nick, nivel from perfiles where id = auth.uid()")[0]
check('la sincronización (upsert) sigue funcionando y no cambia el nombre', e is None and r and r[0]['nick'] == 'Luna' and r[0]['nivel'] == 7, (e, r))
e = como(J, "insert into perfiles(id, nick, nivel) values (auth.uid(), 'JROV', 9) on conflict (id) do update set nivel = excluded.nivel")[1]; check('upsert de JROV', e is None, e)
raiz("alter table perfiles disable trigger perfiles_reglas"); raiz("update perfiles set nick = 'AdminViejo' where id = %s", (C,)); raiz("alter table perfiles enable trigger perfiles_reglas")
e = como(C, "insert into perfiles(id, nick, nivel) values (auth.uid(), 'AdminViejo', 3) on conflict (id) do update set nivel = excluded.nivel")[1]
check('una cuenta anterior con nombre hoy reservado sigue sincronizando', e is None, e)
e = como(B, "insert into perfiles(id, nick) values (%s, 'Impostor')", (str(uuid.uuid4()),))[1]; check('no se crea un perfil a nombre de otra cuenta', e is not None, e)

print('3) Lema')
e = como(A, "update perfiles set lema = 'Me encantan los Mitpets <3' where id = auth.uid()")[1]; check('lema normal', e is None, e)
check('…sin signos de etiqueta', v(como(A, "select lema from perfiles where id = auth.uid()")[0]) == 'Me encantan los Mitpets 3', como(A, "select lema from perfiles where id = auth.uid()"))
for lema, que in (('escríbeme al 55 1234 5678', 'teléfono'), ('mi insta es @luna', 'red social'), ('entra a www.cosa.com', 'enlace'), ('pinche juego', 'grosería'), ('mi contraseña es 1234', 'contraseña')):
    e = como(A, "update perfiles set lema = %s where id = auth.uid()", (lema,))[1]; check('lema con %s: negado' % que, e and 'lema' in e, e)
e = como(A, "update perfiles set lema = '' where id = auth.uid()")[1]; check('lema vacío', e is None, e)
e = como(A, "update perfiles set nivel = 8 where id = auth.uid()")[1]; check('otros cambios del perfil siguen', e is None, e)

print('4) Plaza')
e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'hola a todos, ¿quién juega?')")[1]; check('mensaje normal', e is None, e)
e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'gané 1,500,000 MP hoy')")[1]; check('hablar de Mitopuntos se puede', e is None, e)
e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', '✿✿✿ qué bonito')")[1]; check('texto ya suavizado por el portal', e is None, e)
for t, que, pista in (('eres un p3ndejo', 'grosería', 'palabras'), ('mi cel es 5512345678', 'teléfono', 'seguridad'), ('búscame en tiktok', 'red social', 'seguridad'),
                      ('mira http://x.io/a', 'enlace', 'seguridad'), ('dame tu password', 'contraseña', 'contraseña'), ('vivo en calle Sol 12', 'dirección', 'seguridad'), ('   ', 'vacío', 'algo')):
    e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', %s)", (t,))[1]; check('mensaje con %s: negado con texto amable' % que, e and pista in e, e)
e = como(A, "insert into plaza(sala, tipo, texto, a) values ('plaza', 'gesto', 'abrazo', %s)", (B,))[1]; check('gesto conocido', e is None, e)
e = como(A, "insert into plaza(sala, tipo, texto, a) values ('plaza', 'gesto', 'constructor', %s)", (B,))[1]; check('gesto inventado: negado', e and 'gesto' in e, e)
e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza', 'hola', 'texto colado')")[1]
check('una llegada no lleva texto', e is None and raiz("select texto from plaza where tipo = 'hola' order by id desc limit 1")[0][0] == '', e)
e = como(None, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'hola')")[1]; check('sin cuenta no se escribe en la Plaza', e is not None, e)
e = como(None, "select * from plaza limit 1")[1]; check('sin cuenta no se lee la Plaza', e is not None, e)

print('5) Muro')
e = como(A, "insert into muro(para, texto) values (%s, '¡Qué linda tu página!')", (B,))[1]; check('mensaje normal en un muro', e is None, e)
e = como(A, "insert into muro(para, texto) values (%s, 'agrégame en whatsapp')", (B,))[1]; check('muro con red social: negado', e and 'seguridad' in e, e)
e = como(A, "insert into muro(para, texto) values (%s, 'idiota')", (B,))[1]; check('muro con grosería: negado', e and 'palabras' in e, e)
e = como(A, "insert into muro(para, de, texto) values (%s, %s, 'hola')", (B, C))[1]; check('no se escribe en un muro a nombre de otra persona', e is not None, e)
r, e = como(B, "select count(*) from muro where para = auth.uid()"); check('quien tiene cuenta lee su muro', e is None and v(r) == 1, (r, e))

print('6) Sin cuenta no se lee nada directamente')
for t in ('perfiles', 'muro', 'records', 'partidas', 'regalos', 'admins', 'eliminados', 'suspensiones', 'alertas', 'reportes'):
    r, e = como(None, "select * from %s limit 1" % t); check('sin cuenta: %s negada' % t, e is not None, r)
r, e = como(A, "select count(*) from perfiles"); check('con cuenta: perfiles se lee', e is None and v(r) == 4, (r, e))
r, e = como(A, "select * from partidas where id <> auth.uid()"); check('con cuenta: no se ve la partida de otra persona', e is None and r == [], (r, e))
for f in ('mitopia_texto_reglas()', 'mitopia_perfil_reglas()', "mitopia_nick_reservado('x')", "mitopia_exige_admin()"):
    e1 = como(A, "select " + f)[1]; e2 = como(None, "select " + f)[1]; check(f.split('(')[0] + ': no se llama desde fuera', e1 and e2, (e1, e2))

print('7) Partida')
r, e = como(A, "select guardar_partida(%s, %s, 0, 'prueba')", (P, json.dumps({'nick': 'Luna'}))); check('guardar partida normal', e is None, e)
r, e = como(A, "select guardar_partida(%s, %s, 1, 'prueba')", (P, json.dumps({'nick': 'Luna', 'x': 'a' * 9000 + str(uuid.uuid4()) * 200})))
check('ficha de cuenta gigante: negada', e is not None, (r, e))
r, e = como(B, "select datos from partidas where id = %s", (A,)); check('nadie lee la partida de otra persona', e is None and r == [], (r, e))

print('\nResultado: %d bien, %d mal' % (ok, fallas))
