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

print('1) Nadie es admin hasta que se agrega a la tabla')
check('JROV sin fila en admins: es_admin = false', v(como(J, "select es_admin()")[0]) is False)
r, e = como(J, "select adm_resumen()"); check('adm_resumen negado', e and 'Solo la administración' in e, e)
raiz("insert into admins(id) values (%s)", (J,))
check('JROV con fila: es_admin = true', v(como(J, "select es_admin()")[0]) is True)
check('Luna: es_admin = false', v(como(A, "select es_admin()")[0]) is False)
r, e = como(None, "select es_admin()"); check('anónimo no puede ni preguntar', e is not None, e)
check('anónimo no lee admins', como(None, "select * from admins")[1] is not None)
check('Luna no lee admins', como(A, "select * from admins")[1] is not None)
check('Luna no se agrega a admins', como(A, "insert into admins(id) values (auth.uid())")[1] is not None)

print('2) Cada función adm_* rechaza a quien no es admin')
for f in ["adm_resumen()", "adm_jugadores('', 'visto', 10)", "adm_jugador('%s')" % B, "adm_suspender('%s', 1, 'x')" % B,
          "adm_premiar('%s', 100)" % A, "adm_alertas(false)", "adm_revisar_alerta(null)", "adm_reportes(false)", "adm_atender_reporte(1)",
          "adm_mensajes()", "adm_borrar_mensaje('plaza', 1)", "adm_records('')", "adm_borrar_record('%s', 'x')" % B, "adm_aviso('hola')", "adm_avisos()"]:
    e1 = como(A, "select " + f)[1]; e2 = como(None, "select " + f)[1]
    check(f.split('(')[0] + ': Luna y anónimo negados', e1 and e2, (e1, e2))

print('3) Resumen y jugadores')
r, e = como(J, "select adm_resumen()"); res = v(r) or {}
check('resumen: 3 jugadores, 3000 MP', res.get('jugadores') == 3 and float(res.get('mitopuntos', 0)) == 3000, (e, res))
check('resumen: serie de 14 días', len(res.get('serie') or []) == 14)
r, e = como(J, "select adm_jugadores('lu')"); L = v(r) or []
check('buscar «lu» encuentra a Luna', [x['nick'] for x in L] == ['Luna'], (e, L))
r, e = como(J, "select adm_jugador(%s)", (B,)); d = v(r) or {}
check('ficha de Sol con partida', (d.get('partida') or {}).get('mitopuntos') == 1000, (e, d))

print('4) Pausar a Sol')
r, e = como(J, "select adm_suspender(%s, 2, 'groserías en la Plaza')", (B,)); check('suspensión creada', e is None and v(r)['suspendido'], e)
e = como(B, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'hola')")[1]; check('Sol no puede escribir en la Plaza', e and 'en pausa' in e, e)
e = como(B, "insert into muro(para, texto) values (%s, 'hola')", (A,))[1]; check('Sol no puede escribir en muros', e and 'en pausa' in e, e)
e = como(B, "select enviar_regalo(%s, 'manzana', 1)", (A,))[1]; check('Sol no puede mandar regalos', e and 'en pausa' in e, e)
s = como(B, "select iniciar_juego('trineo') s")[0]
e = como(A, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'hola a todos')")[1]; check('Luna sí escribe en la Plaza', e is None, e)
e = como(J, "select adm_suspender(%s, 1, '')", (J,))[1]; check('JROV no se pausa a sí mismo', e and 'propia' in e, e)
r, e = como(J, "select adm_suspender(%s, 0)", (B,)); check('levantar la pausa', e is None and not v(r)['suspendido'], e)
e = como(B, "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'ya puedo')")[1]; check('Sol ya escribe otra vez', e is None, e)

print('5) Premios')
e = como(A, "insert into premios(para, mitopuntos) values (auth.uid(), 999999)")[1]; check('Luna no se da premios directo', e is not None)
r, e = como(J, "select adm_premiar(%s, 50000, 'pin', 'arcoiris', 2, '¡Gracias por jugar!')", (A,)); check('premio a Luna', e is None and v(r)['enviados'] == 1, e)
r, e = como(J, "select adm_premiar(null, 1000, 'com', 'manzana', 3, 'Para todos', true)"); check('premio para todos (3)', e is None and v(r)['enviados'] == 3, e)
r, e = como(J, "select adm_premiar(%s, 0, 'acc', 'gorro_fiesta', 1, '')", (A,)); check('accesorio a Luna', e is None, e)
r, e = como(J, "select adm_premiar(%s, 0, null, null, 0, 'vacío')", (A,)); check('premio vacío rechazado', e is not None, e)
check('Sol ve solo su premio', len(v(como(B, "select mis_premios()")[0])) == 1)
r, e = como(A, "select reclamar_premios()"); x = v(r) or {}
check('Luna recibe: 51,000 MP más', float(x.get('coins', 0)) == 52000, (e, x))
check('Luna recibe: pincel ×2, manzanas +3, accesorio', x.get('brushes', {}).get('arcoiris') == 2 and x.get('inv', {}).get('manzana') == 4 and 'gorro_fiesta' in x.get('owned', []), x)
check('la partida en la nube cambió de versión', raiz("select datos->'coins', version from partidas where id=%s", (A,))[0] == (52000, 2))
check('reclamar otra vez no duplica', len(v(como(A, "select reclamar_premios()")[0])['premios']) == 0)
check('Luna no puede ver premios ajenos', como(A, "select * from premios")[1] is not None)

print('6) Aviso para todo el mundo')
check('sin aviso al inicio', v(como(None, "select aviso_vigente()")[0]) is None)
r, e = como(J, "select adm_aviso('¡Hoy hay doble premio en el Gran Tablero!', 'fiesta', 24)"); check('aviso publicado', e is None, e)
a = v(como(None, "select aviso_vigente()")[0]); check('anónimo lee el aviso vigente', a and a['tono'] == 'fiesta', a)
como(J, "select adm_aviso('Segundo aviso', 'info', 0)")
check('solo queda el último aviso', v(como(None, "select aviso_vigente()")[0])['texto'] == 'Segundo aviso')
como(J, "select adm_aviso('', 'info', 0)"); check('aviso retirado', v(como(None, "select aviso_vigente()")[0]) is None)
check('anónimo no lee la tabla avisos', como(None, "select * from avisos")[1] is not None)

print('7) Moderación')
r, e = como(J, "select adm_mensajes()"); M = v(r) or []
check('JROV ve los mensajes de la Plaza', any(m['texto'] == 'hola a todos' for m in M), (e, M))
mid = [m for m in M if m['texto'] == 'hola a todos'][0]['id']
r, e = como(J, "select adm_borrar_mensaje('plaza', %s)", (mid,)); check('borrar mensaje', e is None and v(r)['ok'], e)
raiz("insert into alertas(jugador, tipo, detalle) values (%s, 'salto', '{\"monedas\": 99999999}')", (B,))
check('alerta visible', len(v(como(J, "select adm_alertas(false)")[0])) == 1)
como(J, "select adm_revisar_alerta(null)"); check('alertas marcadas como revisadas', len(v(como(J, "select adm_alertas(false)")[0])) == 0)
como(A, "insert into reportes(sobre, motivo, texto) values (%s, 'spam', 'manda mucho')", (B,))
R = v(como(J, "select adm_reportes(false)")[0]); check('reporte visible con nombres', R and R[0]['sobre_nick'] == 'Sol' and R[0]['de_nick'] == 'Luna', R)
como(J, "select adm_atender_reporte(%s)", (R[0]['id'],)); check('reporte atendido', len(v(como(J, "select adm_reportes(false)")[0])) == 0)
raiz("insert into records(jugador, juego, puntos) values (%s, 'trineo', 999999)", (B,))
check('récords: top por juego', v(como(J, "select adm_records('')")[0])[0]['nick'] == 'Sol')
como(J, "select adm_borrar_record(%s, 'trineo')", (B,)); check('récord borrado', len(v(como(J, "select adm_records('')")[0])) == 0)

print('\nResultado: %d bien, %d mal' % (ok, fallas))
