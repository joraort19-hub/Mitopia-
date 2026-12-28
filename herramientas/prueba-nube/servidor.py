"""Backend falso de Supabase para Playwright: Postgres real (mismas reglas) + tiempo real en memoria."""
import os, json, uuid, asyncio, re, base64, psycopg2, psycopg2.extras
DSN = "host=/tmp port=5499 user=postgres dbname=" + os.environ.get("MITOPIA_BASE", "m")   # cada prueba en su base: así corren varias a la vez
EMB = {('regalos','perfiles'):'de', ('records','perfiles'):'jugador', ('regalos','perfiles!regalos_de_fkey'):'de', ('muro','perfiles!muro_de_fkey'):'de'}
class Falso:
    def __init__(s):
        s.db = psycopg2.connect(DSN); s.db.autocommit = False
        s.users = {}; s.subs = {}; s.pres = {}; s.log = []; s.pgsubs = {}; s.guardados = {}
    def tx(s, uid, sql, args=()):
        c = s.db.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        try:
            c.execute("set local role %s" % ('authenticated' if uid else 'anon'))
            c.execute("select set_config('request.jwt.claim.sub', %s, true)", (uid or '',))
            c.execute(sql, args); rows = c.fetchall() if c.description else []
            s.db.commit(); return rows, None
        except Exception as e:
            s.db.rollback(); return None, {'message': str(e).split('\n')[0], 'code': getattr(e, 'pgcode', None)}
    def q(s, a):
        t, uid = a['t'], a.get('uid'); assert re.match(r'^[a-z]+$', t)
        w, args = [], []
        for k, col, v in a['f']:
            assert re.match(r'^[a-z_]+$', col)
            if k == 'eq': w.append(f'{col} = %s'); args.append(v)
            elif k == 'neq': w.append(f'{col} <> %s'); args.append(v)
            elif k == 'is': w.append(f'{col} is null')
            elif k == 'ilike': w.append(f'{col} ilike %s'); args.append(v)
            elif k == 'in': w.append(f'{col}::text = any(%s)'); args.append([str(x) for x in (v or [])])
        W = (' where ' + ' and '.join(w)) if w else ''
        op = a['op']
        if op == 'select':
            cols, embeds = [], []
            for p in re.split(r',(?![^(]*\))', a['cols']):
                m = re.match(r'^([a-z!_]+)\(([a-z_,]+)\)$', p.strip())
                if m: embeds.append((m.group(1), m.group(2)))
                else: cols.append(p.strip())
            if a.get('head'):
                r, e = s.tx(uid, f'select count(*) n from {t}{W}', args)
                return {'data': None, 'count': r[0]['n'] if r else None, 'error': e}
            sel = ','.join(cols + [EMB[(t, n)] for n, _ in embeds if EMB[(t, n)] not in cols])
            o = f" order by {a['order'][0]} {'asc' if a['order'][1] else 'desc'}" if a.get('order') else ''
            l = f" limit {int(a['limit'])}" if a.get('limit') else ''
            r, e = s.tx(uid, f'select {sel} from {t}{W}{o}{l}', args)
            if e: return {'data': None, 'error': e}
            for n, ec in embeds:
                fk = EMB[(t, n)]
                for row in r:
                    x, _ = s.tx(uid, f'select {ec} from perfiles where id = %s', (str(row[fk]),))
                    row[n.split('!')[0]] = x[0] if x else None
            r = json.loads(json.dumps(r, default=str))
            if a.get('single'): r = r[0] if r else None
            return {'data': r, 'error': None}
        if op in ('insert', 'upsert'):
            for b in a['body']:
                ks = list(b.keys()); vals = [b[k] for k in ks]
                sql = f"insert into {t}({','.join(ks)}) values ({','.join(['%s']*len(ks))})"
                if op == 'upsert': sql += f" on conflict ({a['onConflict']}) do update set " + ','.join(f'{k}=excluded.{k}' for k in ks)
                # como Supabase, no lee la fila que escribe (quien reporta no puede leer «reportes»), salvo que alguien la espere en vivo
                en_vivo = any(f['table'] == t for fs in s.pgsubs.values() for f in fs)
                r, e = s.tx(uid, sql + (' returning *' if en_vivo else ''), [psycopg2.extras.Json(v) if isinstance(v,(dict,list)) else v for v in vals])
                if e: return {'data': None, 'error': e}
                if r: s.notifica(t, json.loads(json.dumps(r[0], default=str)))
            return {'data': None, 'error': None}
        if op == 'update':
            ks = list(a['body'].keys())
            _, e = s.tx(uid, f"update {t} set {','.join(k+'=%s' for k in ks)}{W}", [a['body'][k] for k in ks] + args)
            return {'data': None, 'error': e}
        if op == 'delete':
            _, e = s.tx(uid, f'delete from {t}{W}', args); return {'data': None, 'error': e}
    def rpc(s, a):
        n = a['name']; assert re.match(r'^[a-z_]+$', n)
        ks = [k for k in (a.get('args') or {}) if re.match(r'^p_[a-z_]+$', k)]
        json_ = s.recibe_json(n)                                        # una lista va tal cual a un text[] y como JSON a un jsonb
        vals = [psycopg2.extras.Json(v) if isinstance(v, dict) or isinstance(v, list) and k in json_ else v for k, v in ((k, a['args'][k]) for k in ks)]
        r, e = s.tx(a.get('uid'), f"select public.{n}(" + ','.join(f'{k} := %s' for k in ks) + ") as r", vals)
        if e: return {'data': None, 'error': e}
        return {'data': json.loads(json.dumps(r[0]['r'], default=str)) if r else None, 'error': None}
    def archivos(s, a):
        """Los almacenes de Supabase: storage.objects decide con sus reglas quién guarda, lee y quita; los bytes viven en memoria."""
        op, uid, cubo = a['op'], a.get('uid'), a['cubo']
        if op == 'pon':
            c = s.db.cursor(); c.execute('select file_size_limit, allowed_mime_types from storage.buckets where id = %s', (cubo,)); tope, tipos = c.fetchone(); s.db.commit()
            foto = base64.b64decode(a['b64'])
            if a['tipo'] not in tipos: return {'data': None, 'error': {'message': 'mime type %s is not supported' % a['tipo']}}
            if len(foto) > tope: return {'data': None, 'error': {'message': 'The object exceeded the maximum allowed size'}}
            _, e = s.tx(uid, 'insert into storage.objects(bucket_id, name) values (%s, %s)', (cubo, a['ruta']))
            if e: return {'data': None, 'error': e}
            s.guardados[(cubo, a['ruta'])] = (a['tipo'], foto); return {'data': {'path': a['ruta']}, 'error': None}
        rutas = a.get('rutas') or [a['ruta']]
        if op == 'quita':
            r, e = s.tx(uid, 'delete from storage.objects where bucket_id = %s and name = any(%s) returning name', (cubo, rutas))
            for f in r or []: s.guardados.pop((cubo, f['name']), None)
            return {'data': r, 'error': e}
        r, e = s.tx(uid, 'select name from storage.objects where bucket_id = %s and name = any(%s)', (cubo, rutas))
        ve = {f['name'] for f in r or []}
        if op == 'firma': return {'data': [{'path': x, 'signedUrl': '/storage/v1/object/sign/%s/%s' % (cubo, x) if x in ve else ''} for x in rutas], 'error': e}
        if a['ruta'] not in ve: return {'data': None, 'error': {'message': 'Object not found'}}
        tipo, foto = s.guardados[(cubo, a['ruta'])]
        return {'data': {'tipo': tipo, 'b64': base64.b64encode(foto).decode()}, 'error': None}
    def recibe_json(s, funcion):
        c = s.db.cursor(); c.execute("select a.nombre from pg_proc p, unnest(p.proargnames, p.proargtypes::oid[]) as a(nombre, tipo) where p.proname = %s and a.tipo in ('jsonb'::regtype, 'json'::regtype)", (funcion,))
        nombres = {f[0] for f in c.fetchall()}; s.db.commit(); return nombres
    def notifica(s, tabla, row):
        for cid, (page, ch) in list(s.subs.items()):
            for f in s.pgsubs.get(cid, []):
                if f['table'] != tabla: continue
                m = re.match(r'^([a-z_]+)=eq\.(.+)$', f.get('filter') or '')
                if m and str(row.get(m.group(1))) != m.group(2): continue
                asyncio.ensure_future(s.manda(page, cid, 'pg', {'table': tabla, 'row': row}))
    def signup(s, a):
        if a['email'] in s.users: return {'error': {'message': 'User already registered'}}
        uid = str(uuid.uuid4()); s.users[a['email']] = {'id': uid, 'pw': a['password'], 'nick': (a.get('data') or {}).get('nick')}
        c = s.db.cursor(); c.execute('insert into auth.users(id, last_sign_in_at) values (%s, now())', (uid,)); s.db.commit()
        return s.sesion(a['email'])
    def signin(s, a):
        u = s.users.get(a['email'])
        if not u or u['pw'] != a['password']: return {'error': {'message': 'Invalid login credentials'}}
        c = s.db.cursor(); c.execute('update auth.users set last_sign_in_at = now() where id = %s', (u['id'],)); esta = c.rowcount; s.db.commit()
        if not esta: del s.users[a['email']]; return {'error': {'message': 'Invalid login credentials'}}      # la cuenta se borró
        return s.sesion(a['email'])
    def sesion(s, em):
        u = s.users[em]; return {'session': {'access_token': 'x', 'user': {'id': u['id'], 'email': em, 'user_metadata': {'nick': u['nick']}}}, 'error': None}
    async def manda(s, page, cid, tipo, x):
        try: await page.evaluate('([c,t,x])=>window.__sbev&&window.__sbev(c,t,x)', [cid, tipo, x])
        except Exception: pass
    def sync(s, chan):
        st = {}
        for cid, (page, ch) in s.subs.items():
            if ch == chan and cid in s.pres: k, m = s.pres[cid]; st.setdefault(k, []).append(m)
        for cid, (page, ch) in list(s.subs.items()):
            if ch == chan: asyncio.ensure_future(s.manda(page, cid, 'sync', st))
    async def binding(s, source, op, a):
        s.log.append(op)
        if op == 'q': return s.q(a)
        if op == 'rpc': return s.rpc(a)
        if op == 'archivos': return s.archivos(a)
        if op == 'signup': return s.signup(a)
        if op == 'signin': return s.signin(a)
        page = source['page']
        if op == 'sub': s.subs[a['cid']] = (page, a['chan']); s.pgsubs[a['cid']] = a.get('pg') or []; s.sync(a['chan']); return True
        if op == 'track': s.pres[a['cid']] = (a['key'], a['meta']); s.sync(a['chan']); return True
        if op == 'unsub':
            ch = s.subs.pop(a['cid'], (None, None))[1]; s.pres.pop(a['cid'], None)
            if ch: s.sync(ch)
            return True
        if op == 'send':
            for cid, (pg, ch) in list(s.subs.items()):
                if ch == a['chan'] and cid != a['cid']: asyncio.ensure_future(s.manda(pg, cid, 'broadcast', a['payload']))
            return True
    def limpia_pagina(s, page):
        for cid, (pg, ch) in list(s.subs.items()):
            if pg == page: s.subs.pop(cid); s.pres.pop(cid, None); s.sync(ch)
