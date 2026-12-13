#!/usr/bin/env python3
"""Mitopía v22.2 · Mitopuntos ×100.
Cambia «monedas» por «Mitopuntos» y multiplica toda la economía por 100.
Se puede volver a correr: siempre parte de las copias en /root/w/eco/bak/.
"""
import os, re, shutil, sys, json, glob

WEB = '/root/w/web/mitopia-web'
BAK = '/root/w/eco/bak'
os.makedirs(BAK, exist_ok=True)


def orig(rel):
    """Lee el archivo original (lo respalda la primera vez)."""
    b = os.path.join(BAK, rel)
    src = os.path.join(WEB, rel)
    if not os.path.exists(b):
        os.makedirs(os.path.dirname(b), exist_ok=True)
        shutil.copy2(src, b)
    return open(b, encoding='utf-8').read()


def put(rel, s):
    open(os.path.join(WEB, rel), 'w', encoding='utf-8').write(s)


def fmt(n):
    return f'{n:,}'


class P:
    def __init__(self, s, name):
        self.s, self.name, self.n = s, name, 0

    def r(self, old, new, count=1):
        k = self.s.count(old)
        if count is not None and k != count:
            sys.exit(f'[{self.name}] esperaba {count} y hay {k}: {old[:90]!r}')
        if k == 0:
            sys.exit(f'[{self.name}] no aparece: {old[:90]!r}')
        self.s = self.s.replace(old, new)
        self.n += k

    def re(self, pat, rep, count=None):
        new, k = re.subn(pat, rep, self.s)
        if count is not None and k != count:
            sys.exit(f'[{self.name}] regex {pat!r}: esperaba {count} y hay {k}')
        self.s = new
        self.n += k


# ------------------------------------------------------------------ portal.js
p = P(orig('portal.js'), 'portal.js')
r = p.r

# partida nueva y migración única
r('coins:200,xp:0', 'coins:2e4,eco:100,xp:0')
r('function Ze(a){a.coins=Math.max(0,Math.floor(+a.coins||0)),',
  'function Ze(a){a.coins=Math.max(0,Math.floor(+a.coins||0)),Mp(a),')
r('function Y(){return c&&c.pets[c.active]||null}',
  'function Mp(a){if(a.eco===100)return;a.coins*=100;var b=a.banco;if(b){b.boveda=(b.boveda|0)*100;'
  '(b.libro||[]).forEach(function(l){l.n=(+l.n||0)*100;l.saldo=(+l.saldo||0)*100})}var t=a.tienda;'
  'if(t){t.caja=(t.caja|0)*100;for(var k in t.stock||{})t.stock[k]&&(t.stock[k].p=(+t.stock[k].p||0)*100);'
  '(t.ventas||[]).forEach(function(v){v.p=(+v.p||0)*100})}a.eco=100}'
  'function Y(){return c&&c.pets[c.active]||null}')

# nivel
r('var t=c.level*20;c.coins+=t,e.push("¡Subiste al nivel "+c.level+"! Ganaste "+t+" monedas.")',
  'var t=c.level*2e3;c.coins+=t,e.push("¡Subiste al nivel "+c.level+"! Ganaste "+q(t)+" Mitopuntos.")')
# rueda
r('var Ta=[["50 monedas",22],["100 monedas",18],["Algo de comer",18],["250 monedas",10],["¡Nada!",14],["Un pincel",10],["500 monedas",6],["Objeto especial",2]]',
  'var Ta=[["5,000 M",22],["10,000 M",18],["Algo de comer",18],["25,000 M",10],["¡Nada!",14],["Un pincel",10],["50,000 M",6],["Premio mayor",2]]')
r('var s=["Ganaste 50 monedas.","Ganaste 100 monedas.","","¡Ganaste 250 monedas!","La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.","","¡¡Ganaste 500 monedas!!",""][o];if([0,1,3,6].indexOf(o)>=0&&(c.coins+=[50,100,0,250,0,0,500][o]),',
  'var s=["Ganaste 5,000 Mitopuntos.","Ganaste 10,000 Mitopuntos.","","¡Ganaste 25,000 Mitopuntos!","La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.","","¡¡Ganaste 50,000 Mitopuntos!!",""][o];if([0,1,3,6].indexOf(o)>=0&&(c.coins+=[5e3,1e4,0,25e3,0,0,5e4][o]),')
r('return h.pin[l][1]<=400}', 'return h.pin[l][1]<=4e4}')
r('c.coins+=1e3,s="¡¡PREMIO MAYOR!! Ganaste 1,000 monedas."', 'c.coins+=1e5,s="¡¡PREMIO MAYOR!! Ganaste 100,000 Mitopuntos."')
# umbrales de precio de comida (regalos, exploración, rueda, pastel, árbol)
p.re(r'(\]\[5\]<=)30\b', r'\g<1>3e3', 1)
p.re(r'(\]\[5\]<=)40\b', r'\g<1>4e3', 4)
p.re(r'(\]\[5\]<=)45\b', r'\g<1>4500', 1)
# día de la especie
r('(c.coins+=100,e.push("¡Es el Día de su especie! Recibiste 100 monedas de regalo."))',
  '(c.coins+=1e4,e.push("¡Es el Día de su especie! Recibiste 10,000 Mitopuntos de regalo."))')
r('Si adoptas uno hoy, recibes 100 monedas de regalo.', 'Si adoptas uno hoy, recibes 10,000 Mitopuntos de regalo.')
# jabón arcoíris
r('c.coins<150?["El jabón arcoíris cuesta 150 monedas.",1]:(c.coins-=150,',
  'c.coins<15e3?["El jabón arcoíris cuesta 15,000 Mitopuntos.",1]:(c.coins-=15e3,')
r('data-confirma="¿Usar el jabón arcoíris por 150 monedas?"', 'data-confirma="¿Usar el jabón arcoíris por 15,000 Mitopuntos?"')
r('Jabón arcoíris · 150 M<', 'Jabón arcoíris · 15,000 M<')
# banco
r('if(a.boveda<100)return["Necesitas al menos 100 monedas en la bóveda.",1];var e=Math.min(500,Math.floor(a.boveda*.01))',
  'if(a.boveda<1e4)return["Necesitas al menos 10,000 Mitopuntos en la bóveda.",1];var e=Math.min(5e4,Math.floor(a.boveda*.01))')
r('q(Math.min(500,Math.floor(e.boveda*.01)))', 'q(Math.min(5e4,Math.floor(e.boveda*.01)))')
r('s=i>=100?Math.min(500,Math.floor(i*.01)):0', 's=i>=1e4?Math.min(5e4,Math.floor(i*.01)):0')
r('Math.log10(1+(c.banco.boveda|0))*20', 'Math.log10(1+(c.banco.boveda|0)/100)*20')
r('"Guarda 1,000 monedas en el banco",(c.banco&&c.banco.boveda|0)>=1e3',
  '"Guarda 100,000 Mitopuntos en el banco",(c.banco&&c.banco.boveda|0)>=1e5')
# regalo diario
r('var n=Jt(40,140);c.coins+=n', 'var n=Jt(4e3,14e3);c.coins+=n')
r('"¡Sorpresa! Tu regalo traía "+n+" monedas y "', '"¡Sorpresa! Tu regalo traía "+q(n)+" Mitopuntos y "')
# explorar
r('var d=Jt(5,25);return c.coins+=d', 'var d=Jt(500,2500);return c.coins+=d')
r('" y encontraste "+d+" monedas brillantes."', '" y encontraste "+q(d)+" Mitopuntos brillantes."')
# adviento
r('i=100+n*10;c.coins+=i', 'i=1e4+n*1e3;c.coins+=i')
# tienda propia
r('var e=200*(1+(a.ampliaciones|0));', 'var e=2e4*(1+(a.ampliaciones|0));')
r('q(200*(1+(c.tienda.ampliaciones|0)))', 'q(2e4*(1+(c.tienda.ampliaciones|0)))')
r('de(Math.floor(+n||0),0,999999)', 'de(Math.floor(+n||0),0,99999999)')
r('min="0" max="999999" value="\'+r.p+\'"', 'min="0" max="99999999" value="\'+r.p+\'"')
r('function ft(a){var e=ue(a);return e.r?Math.max(10,e.t==="acc"?e.r[2]:e.t==="com"?e.r[5]:e.r[1]):10}',
  'function ft(a){var e=ue(a);return e.r?Math.max(1e3,e.t==="acc"?e.r[2]:e.t==="com"?e.r[5]:e.r[1]):1e3}')
# administración
r('if(!t||Math.abs(t)>1e5)return["Escribe una cantidad entre -100,000 y 100,000.",1]',
  'if(!t||Math.abs(t)>1e7)return["Escribe una cantidad entre -10,000,000 y 10,000,000.",1]')
r('w("monedas en juego",m,1e5)', 'w("Mitopuntos en juego",m,1e7)')
# premio de los juegos: los juegos nuevos mandan «mitopuntos»; los viejos, monedas ×100
r('m=de(Math.floor(+l.monedas||0),0,600)',
  'm=l.mitopuntos!=null?de(Math.floor(+l.mitopuntos||0),0,6e4):de(Math.floor(+l.monedas||0)*100,0,6e4)')
# sorpresas escondidas y vitrina
r('c.coins+=30,fe(3,e)', 'c.coins+=3e3,fe(3,e)')
r('Ganaste 30 monedas. Llevas', 'Ganaste 3,000 Mitopuntos. Llevas')
r('c.coins+=500,i[0]+=" ¡Completaste la vitrina de las 28 sorpresas! Premio: 500 monedas."',
  'c.coins+=5e4,i[0]+=" ¡Completaste la vitrina de las 28 sorpresas! Premio: 50,000 Mitopuntos."')
r('Ganaste el premio de 500 monedas.', 'Ganaste el premio de 50,000 Mitopuntos.')
r('hay un premio de 500 monedas.', 'hay un premio de 50,000 Mitopuntos.')
# cumpleaños
r('c.coins+=100,W("¡Hoy fue mi cumpleaños de adopción!")', 'c.coins+=1e4,W("¡Hoy fue mi cumpleaños de adopción!")')
r('" contigo! Regalo: 100 monedas."', '" contigo! Regalo: 10,000 Mitopuntos."')
# pesca / recolectar
r('var s=15+Math.floor(Math.random()*50);return c.coins+=s,[(t?"El anzuelo trajo una bolsita con ":"Bajo una piedra había ")+s+" monedas."]',
  'var s=1500+Math.floor(Math.random()*5e3);return c.coins+=s,[(t?"El anzuelo trajo una bolsita con ":"Bajo una piedra había ")+q(s)+" Mitopuntos."]')
# encargos, ambulante, secretos, recados
r('(c.coins+=150,["¡Gracias! Como ya tienes toda la colección, te doy 150 monedas."])',
  '(c.coins+=15e3,["¡Gracias! Como ya tienes toda la colección, te doy 15,000 Mitopuntos."])')
r('" por "+e.p+" monedas, a mitad de precio."', '" por "+q(e.p)+" Mitopuntos, a mitad de precio."')
r('a mitad de precio: <b>"+a.p+\' M</b>', 'a mitad de precio: <b>"+q(a.p)+\' M</b>')
r('c.coins+=150,W("Descubrimos un secreto."),["¡Secreto descubierto! "+e[2]+" Ganaste 150 monedas."]',
  'c.coins+=15e3,W("Descubrimos un secreto."),["¡Secreto descubierto! "+e[2]+" Ganaste 15,000 Mitopuntos."]')
r('var d=60*i.recado.n', 'var d=6e3*i.recado.n')
r('" te da "+d+" monedas."+l', '" te da "+q(d)+" Mitopuntos."+l')
# jardín y cuarto
r('c.coins<25?["La semilla cuesta 25 monedas.",1]:(c.coins-=25,', 'c.coins<2500?["La semilla cuesta 2,500 Mitopuntos.",1]:(c.coins-=2500,')
r('var et=[["cama","Camita",120],["alfombra","Alfombra",60],["lampara","Lámpara",80],["planta","Planta",40],["cuadro","Cuadro",70],["estante","Estante",110],["baul","Baúl de juguetes",90],["ventana","Cortinas",50]]',
  'var et=[["cama","Camita",12e3],["alfombra","Alfombra",6e3],["lampara","Lámpara",8e3],["planta","Planta",4e3],["cuadro","Cuadro",7e3],["estante","Estante",11e3],["baul","Baúl de juguetes",9e3],["ventana","Cortinas",5e3]]')
r('\'<span class="precio">\'+r[2]+\' M</span>', '\'<span class="precio">\'+q(r[2])+\' M</span>')
# piñata, visitas
r('r=30+Math.floor(Math.random()*40);', 'r=3e3+Math.floor(Math.random()*4e3);')
r('", "+h.com[n][0]+" y "+r+" monedas."]', '", "+h.com[n][0]+" y "+q(r)+" Mitopuntos."]')
r('i.coins+=10,Ha(e,i)?(r[o]=1,c.coins+=5,', 'i.coins+=1e3,Ha(e,i)?(r[o]=1,c.coins+=500,')
r('un regalito de 10 monedas a "+t[e].nick+". Por la visita recibes 5 monedas."',
  'un regalito de 1,000 Mitopuntos a "+t[e].nick+". Por la visita recibes 500 Mitopuntos."')
# Gran Árbol: deseos, frutos, manantial, playa, rincones
r('["bolsa","Juntar 1,000 monedas en la bolsa",function(){return c.coins>=1e3}]',
  '["bolsa","Juntar 100,000 Mitopuntos en la bolsa",function(){return c.coins>=1e5}]')
r('t.ok=D(),c.coins+=30,', 't.ok=D(),c.coins+=3e3,')
r('te dará 30 monedas.', 'te dará 3,000 Mitopuntos.')
r('te da 30 monedas.', 'te da 3,000 Mitopuntos.')
r('var n=10+Math.floor(Math.random()*31);return c.coins+=n', 'var n=1e3+Math.floor(Math.random()*3100);return c.coins+=n')
r('"El fruto se abrió y soltó "+n+" monedas doradas."', '"El fruto se abrió y soltó "+q(n)+" Mitopuntos dorados."')
r('var r=12+Math.floor(Math.random()*40);return c.coins+=r', 'var r=1200+Math.floor(Math.random()*4e3);return c.coins+=r')
r('"Entre las raíces del manantial brillaban "+r+" monedas."', '"Entre las raíces del manantial brillaban "+q(r)+" Mitopuntos."')
r('n=5+Math.floor(Math.random()*16);', 'n=500+Math.floor(Math.random()*1600);')
r('" y "+n+" monedas que dejó la', '" y "+q(n)+" Mitopuntos que dejó la')
r('una bolsita con 40 monedas.', 'una bolsita con 4,000 Mitopuntos.')
r('con 40 monedas brillantes.', 'con 4,000 Mitopuntos brillantes.')
r('guardaba 40 monedas en su hueco y te las presta', 'guardaba 4,000 Mitopuntos en su hueco y te los presta')
r('t.rincones[e]=D(),c.coins+=40,', 't.rincones[e]=D(),c.coins+=4e3,')
# curiosidades
r('function f(m,y,j,L,E,w,k,C){v.push({id:m,n:y,f:j,p:L,', 'function f(m,y,j,L,E,w,k,C){v.push({id:m,n:y,f:j,p:L*100,')
r('f:"rec",p:80,', 'f:"rec",p:8e3,')
r('"Comprar · "+w.p+" M"', '"Comprar · "+q(w.p)+" M"')
r('["Te faltan "+(e.p-c.coins)+" monedas.",1]', '["Te faltan "+q(e.p-c.coins)+" Mitopuntos.",1]')
r('"» por "+e.p+" monedas."', '"» por "+q(e.p)+" Mitopuntos."')
r('Al pescar, el anzuelo trae 20 monedas más.', 'Al pescar, el anzuelo trae 2,000 Mitopuntos más.')
r('Tu próxima pesca trae 60 monedas extra.', 'Tu próxima pesca trae 6,000 Mitopuntos extra.')
r('var v=120+Math.floor(Math.random()*101)', 'var v=12e3+Math.floor(Math.random()*10100)')
r('"¡El cofre se abrió! Dentro había "+v+" monedas, "', '"¡El cofre se abrió! Dentro había "+q(v)+" Mitopuntos, "')
r('c.coins+=200,W("¡Desenterramos un tesoro!"),["¡Tesoro! Bajo la equis había un cofrecito con 200 monedas."]',
  'c.coins+=2e4,W("¡Desenterramos un tesoro!"),["¡Tesoro! Bajo la equis había un cofrecito con 20,000 Mitopuntos."]')
r('c.coins+=20,j+=" La caña fina trajo 20 monedas más."', 'c.coins+=2e3,j+=" La caña fina trajo 2,000 Mitopuntos más."')
r('c.coins+=60,j+=" ¡La poción de la buena pesca dio 60 monedas extra!"', 'c.coins+=6e3,j+=" ¡La poción de la buena pesca dio 6,000 Mitopuntos extra!"')
r('Las curiosidades se pagan con las monedas de tu bolsa.', 'Las curiosidades se pagan con los Mitopuntos de tu bolsa.')
# tarjeta de tienda
r('" por "+n+\' monedas"><div class="marco-obj">', '" por "+q(n)+\' Mitopuntos"><div class="marco-obj">')
# frases con género
r('"Escribe cuántas monedas quieres guardar."', '"Escribe cuántos Mitopuntos quieres guardar."')
r('"Escribe cuántas monedas quieres sacar."', '"Escribe cuántos Mitopuntos quieres sacar."')
r('"La bóveda no tiene esas monedas."', '"La bóveda no tiene esos Mitopuntos."')
r('Una moneda guardada también es una semilla.', 'Un Mitopunto guardado también es una semilla.')

r('["banquero","Banquero (1,000 en la bóveda)","zarpon",function(a){return a.banco.boveda>=1e3}]',
  '["banquero","Banquero (100,000 en la bóveda)","zarpon",function(a){return a.banco.boveda>=1e5}]')
r('c.banco.interesClasico!==t&&c.banco.boveda>=100&&e++', 'c.banco.interesClasico!==t&&c.banco.boveda>=1e4&&e++')
r('c.banco.boveda<100?"necesitas 100 M en la bóveda":""', 'c.banco.boveda<1e4?"necesitas 10,000 M en la bóveda":""')

# pasada general: el resto de «monedas» en textos (se protegen los nombres internos)
keep = {'adm_monedas': '\x00A', 'l.monedas': '\x00B', 'monedas:c.coins': '\x00C'}
for k, v in keep.items():
    p.s = p.s.replace(k, v)
p.re(r'Monedas', 'Mitopuntos')
p.re(r'monedas', 'Mitopuntos')
for k, v in keep.items():
    p.s = p.s.replace(v, k)
p.s = p.s.replace('/ganaste|Mitopuntos/i', '/ganaste|mitopuntos/i')
left = [m.start() for m in re.finditer(r'[Mm]oneda', p.s)]
put('portal.js', p.s)
print('portal.js', p.n, 'cambios; «moneda» restante:', [p.s[i - 30:i + 25] for i in left])

# ------------------------------------------------------------------ datos (comida y pinceles ×100, accesorios en mete)
d = orig('datos.089e5746.js')
pre = 'window.MDAT='
i0 = d.index(pre) + len(pre)
dec = json.JSONDecoder()
M, end = dec.raw_decode(d, i0)
for k, v in M['com'].items():
    v[5] = int(v[5]) * 100
for k, v in M['pin'].items():
    v[1] = int(v[1]) * 100
M['ver'] = '22.2'
d2 = d[:i0] + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + d[end:]
old_mete = "this.acc[x[0]]=[x[1],r,x[2],this.rz[x[3]]"
assert d2.count(old_mete) == 1
d2 = d2.replace(old_mete, "this.acc[x[0]]=[x[1],r,x[2]*100,this.rz[x[3]]")
put('datos.089e5746.js', d2)
print('datos: com', len(M['com']), 'pin', len(M['pin']))

# ------------------------------------------------------------------ páginas HTML
def x100(m):
    return str(int(m.group(1)) * 100)

TXT = {
    'ayuda.html': [('¿Cómo gano monedas?', '¿Cómo gano Mitopuntos?')],
    'guia.html': [('para ganar monedas.', 'para ganar Mitopuntos.')],
    'calculadora.html': [('Monedas en la bóveda:', 'Mitopuntos en la bóveda:'), ('value="1000"', 'value="100000"'),
                         ('hasta 500 monedas por día', 'hasta 50,000 Mitopuntos por día')],
    'pinata.html': [('caen dulces y monedas', 'caen dulces y Mitopuntos')],
    'isla.html': [('las bolsas de monedas', 'los regalos colgados')],
    'noticias.html': [('nube: monedas, mochila', 'nube: Mitopuntos, mochila'), ('bajo tus monedas', 'bajo tus Mitopuntos'),
                      ('Tus monedas quedan apartadas y seguras.', 'Tus Mitopuntos quedan apartados y seguros.'),
                      ('Las monedas se ganan', 'Los Mitopuntos se ganan')],
}
tot = 0
for f in sorted(glob.glob(WEB + '/*.html')):
    rel = os.path.basename(f)
    s0 = open(f, encoding='utf-8').read() if not os.path.exists(os.path.join(BAK, rel)) else None
    s = orig(rel)
    t = s
    t = re.sub(r'data-p="(\d+)"', lambda m: f'data-p="{int(m.group(1)) * 100}"', t)
    t = re.sub(r'por (\d+) monedas"', lambda m: f'por {fmt(int(m.group(1)) * 100)} Mitopuntos"', t)
    t = re.sub(r'class="precio">(\d[\d,]*) M<', lambda m: f'class="precio">{fmt(int(m.group(1).replace(",", "")) * 100)} M<', t)
    for a, b in TXT.get(rel, []):
        assert a in t, (rel, a)
        t = t.replace(a, b)
    if t != s:
        put(rel, t)
        tot += 1
print('HTML con precios:', tot)

e = P(orig('en-linea.js'), 'en-linea.js')
e.r('" monedas y "', '" Mitopuntos y "')
put('en-linea.js', e.s)
print('en-linea.js listo')
