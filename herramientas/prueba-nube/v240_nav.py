"""Prueba en navegador de v24.0 con dos jugadores y el Supabase falso (Postgres real con las mismas reglas):
clubes del barrio (crear, unirse, misión de la semana, premio, salir).
Uso: bash db.sh && python3 v240_nav.py"""
import asyncio, sys, json, pathlib
sys.argv = [sys.argv[0]]
exec(open('/root/w/prueba-nube/escenario.py').read().split('async def main')[0])
OUT = pathlib.Path('/tmp/v240'); OUT.mkdir(exist_ok=True)
def sql(q, a=()):
    c = F.db.cursor(); c.execute(q, a); r = c.fetchall() if c.description else []; F.db.commit(); return r
ok = mal = 0
def check(n, c, x=''):
    global ok, mal
    if c: ok += 1; print('  ✓', n)
    else: mal += 1; print('  ✗', n, x)
LEE = "(()=>{const u=localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp');return MITOPIA_CLASICA.lee(u)})()"
async def ponLocal(pg, js):
    await pg.evaluate("(()=>{const u=localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp');const d=MITOPIA_CLASICA.lee(u);(" + js + ")(d);d.last=Date.now();MITOPIA_CLASICA.escribe(u,d)})()")
def nube(uid): return sql("select datos from partidas where id=%s", (uid,))[0][0]
async def limpia(pg): await pg.evaluate("document.querySelectorAll('.avisos236,.dlg,.carta237').forEach(e=>e.remove())")
async def avisos(pg): return await pg.evaluate("[...document.querySelectorAll('.avisos236 *')].map(e=>e.textContent).join(' ')")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        A = await contexto(b); a = await pagina(A, 'Luna'); B = await contexto(b, 390, 844); bb = await pagina(B, 'Sol')
        await cuenta(a, 'Luna', 'pelusi', 'Mishi'); await cuenta(bb, 'Sol', 'draco', 'Chispa')
        LU = [u['id'] for u in F.users.values() if u['nick'] == 'Luna'][0]; SO = [u['id'] for u in F.users.values() if u['nick'] == 'Sol'][0]
        await ponLocal(a, "d=>{d.inv=Object.assign(d.inv||{},{manzana:5,taco:2});d.clasico.m236=Object.assign(d.clasico.m236||{},{guia:{fin:1}})}")
        await ponLocal(bb, "d=>{d.inv=Object.assign(d.inv||{},{taco:3,pastel:1});d.clasico.m236=Object.assign(d.clasico.m236||{},{guia:{fin:1}})}")
        await a.goto(S.ORI + '/index.html'); await bb.goto(S.ORI + '/index.html'); await a.wait_for_timeout(3500)
        check('las dos partidas están en la nube', len(sql("select id from partidas")) == 2)

        print('1) Crear un club')
        await a.goto(S.ORI + '/clubes.html'); await a.wait_for_timeout(4500)
        check('sin club: formulario y lista', await a.evaluate("!!document.querySelector('.club-form')") and 'Todavía no hay clubes' in await txt(a, '#clubes-dyn'), await txt(a, '#clubes-dyn'))
        await a.select_option('.club-form select[name=n]', '3'); await a.select_option('.club-form select[name=a]', '2'); await a.select_option('.club-form select[name=c]', '5'); await a.wait_for_timeout(300)
        check('vista previa del nombre', 'Las Burbujas de Villa Dulce' in await txt(a, '.club-vista'), await txt(a, '.club-vista'))
        await limpia(a); await a.screenshot(path=str(OUT / 'clubes-crear.png'), full_page=True)
        await a.click('.club-form button'); await a.wait_for_timeout(3500)
        check('club creado en el servidor', sql("select nombre from clubes") == [('Las Burbujas de Villa Dulce',)], sql("select * from clubes"))
        check('la página muestra mi club', 'Las Burbujas de Villa Dulce' in await txt(a, '.club240 h2') and 'Misión de la semana' in await txt(a, '.club240'), await txt(a, '#clubes-dyn'))
        print('2) Unirse')
        await bb.goto(S.ORI + '/clubes.html'); await bb.wait_for_timeout(4500)
        check('Sol ve el club en la lista', 'Las Burbujas de Villa Dulce' in await txt(bb, '.clubes240'), await txt(bb, '#clubes-dyn'))
        await bb.click('.club-une'); await bb.wait_for_timeout(3500)
        check('Sol se unió', len(sql("select * from club_miembros")) == 2)
        check('el barrio muestra a los dos', 'Luna' in await txt(bb, '.club240 table') and 'Sol' in await txt(bb, '.club240 table'), await txt(bb, '.club240'))
        ov = await bb.evaluate("document.documentElement.scrollWidth-innerWidth"); check('celular sin desbordar', ov <= 1, ov)
        await limpia(bb); await bb.screenshot(path=str(OUT / 'club-cel.png'), full_page=True)
        print('3) Misión y premio')
        sql("insert into comunidad_aportes(semana,jugador,partidas) values (mitopia_semana(),%s,25),(mitopia_semana(),%s,6) on conflict (semana,jugador) do update set partidas=excluded.partidas", (LU, SO))
        await a.goto(S.ORI + '/clubes.html'); await a.wait_for_timeout(4500)
        check('misión cumplida: botón de cobrar', await a.evaluate("!!document.querySelector('.club-cobra')"), await txt(a, '.club240'))
        c0 = nube(LU)['coins']
        await a.click('.club-cobra'); await a.wait_for_timeout(4500)
        check('premio en el servidor', nube(LU)['coins'] - c0 == 10000, (c0, nube(LU)['coins']))
        check('el dispositivo tiene los mismos MP', (await a.evaluate(LEE))['coins'] == nube(LU)['coins'])
        check('ya dice cobrado', 'Ya cobraste' in await txt(a, '.club240'), await txt(a, '.club240'))
        await limpia(a); await a.screenshot(path=str(OUT / 'club.png'), full_page=True)
        print('4) Salir')
        await bb.goto(S.ORI + '/clubes.html'); await bb.wait_for_timeout(4500)
        await bb.click('.club-sale'); await bb.wait_for_timeout(400); await bb.click('.dlg .btn.rosa'); await bb.wait_for_timeout(3500)
        check('Sol salió del club', len(sql("select * from club_miembros")) == 1)
        check('vuelve a ver el formulario', await bb.evaluate("!!document.querySelector('.club-form')"))
        errs = [e for e in ERR if 'ERR_TUNNEL' not in e and 'HTTP' not in e]
        check('sin errores de JavaScript', not [e for e in errs if ' PE ' in e or ' CE ' in e], errs[:8])
        await b.close()
    print(); print('%d bien, %d mal' % (ok, mal))
asyncio.run(main())
