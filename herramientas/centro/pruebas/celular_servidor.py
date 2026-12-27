"""Revisión del servidor · avisos en el celular de JROV (opción 29): quién los activa, qué dicen, cuándo salen y cómo se entregan.

La primera parte corre las reglas SQL en un Postgres local. La segunda pone a trabajar la función «avisa-celular» de verdad, en
Deno, entre esa base y un servicio de avisos de mentira que abre cada mensaje como lo abriría el celular.

Necesita lo mismo que ``centro_servidor.py`` y, para la segunda parte, ``pip install cryptography`` y Deno (``npm i deno``):
su ruta va en la variable DENO. Sin ella, la segunda parte se salta y lo dice.

Uso:  DENO=<ruta de deno> python3 celular_servidor.py
"""
import base64
import http.server
import json
import os
import pathlib
import re
import socket
import subprocess
import sys
import threading
import time
import unittest
import urllib.error
import urllib.request

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / 'v256' / 'pruebas'))

from nube_de_pruebas import REGLAS_SQL, aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

DENO = os.environ.get('DENO')
FUNCION = REGLAS_SQL / 'functions' / 'avisa-celular' / 'index.js'
CENTRO = 'https://mitopia.test/mando.html'
SERVICIO = 'https://fcm.googleapis.com/fcm/send/'
UN_PASE_CUALQUIERA = '00000000-0000-4000-8000-000000000000'
SIN_PERMISO = 'permission denied|Solo la administración'


def en_base64url(datos: bytes) -> str:
    return base64.urlsafe_b64encode(datos).decode().rstrip('=')


def de_base64url(texto: str) -> bytes:
    return base64.urlsafe_b64decode(texto + '=' * (-len(texto) % 4))


LLAVE_DE_MENTIRA = en_base64url(b'\x04' + bytes(64))
SECRETO_DE_MENTIRA = en_base64url(bytes(16))


class ConServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.servidor.raiz('truncate celulares, celular_envios, reportes, alertas, buzon, errores_sitio, net.llamadas, vault.secrets cascade')
        self.luna, self.sol = (self.servidor.jugador(nombre) for nombre in ('Luna', 'Sol'))
        self.jrov = self.servidor.jugador('Quien cuida')
        self.servidor.raiz('insert into admins(id) values (%s)', self.jrov)

    def manda(self, funcion: str, *argumentos):
        return self.servidor.como(self.jrov, 'select %s(%s)' % (funcion, ', '.join(['%s'] * len(argumentos))), *argumentos)

    def activa(self, cual: str = 'uno', centro: str = CENTRO) -> dict:
        return self.manda('adm_celular_guardar', SERVICIO + cual, LLAVE_DE_MENTIRA, SECRETO_DE_MENTIRA, 'Chrome en Android', centro)

    def reporta(self, motivo: str) -> None:
        self.servidor.como(self.luna, 'insert into reportes(sobre, motivo, texto) values (%s, %s, %s)', self.sol, motivo, 'me dijo cosas')

    def envios(self) -> list[tuple]:
        return self.servidor.raiz('select tipo, titulo, cuerpo, pestana from celular_envios order by creado')

    def llamadas(self) -> list[tuple]:
        return self.servidor.raiz('select url, body from net.llamadas order by id')


class QuienLosActiva(ConServidor):
    def test_solo_la_administracion(self):
        for quien in (self.luna, None):
            for llamada in ('adm_celular()', "adm_celular_llave('x', '{}')", "adm_celular_guardar('x', 'x', 'x', 'x', 'x')", 'adm_celular_quitar(1)', 'adm_celular_prueba()'):
                with self.subTest(llamada, quien=quien), self.assertRaisesRegex(psycopg2.Error, SIN_PERMISO):
                    self.servidor.como(quien, 'select ' + llamada)

    def test_lo_de_adentro_no_se_llama_ni_se_lee_desde_el_navegador(self):
        self.activa()
        for quien in (self.luna, self.jrov, None):
            for consulta in ('select mitopia_llave_de_avisos()', 'select mitopia_avisa_el_resumen()', "select mitopia_avisa_al_celular('grave', 'a', 'b', 'c')", 'select * from celulares', 'select * from celular_envios'):
                with self.subTest(consulta, quien=quien), self.assertRaisesRegex(psycopg2.Error, 'permission denied'):
                    self.servidor.como(quien, consulta)

    def test_la_llave_se_crea_una_vez_y_la_privada_no_sale(self):
        self.assertIsNone(self.manda('adm_celular')['llave'])
        self.manda('adm_celular_llave', LLAVE_DE_MENTIRA, json.dumps({'crv': 'P-256', 'd': 'secreta'}))
        otra = en_base64url(b'\x04' + b'\x01' * 64)
        estado = self.manda('adm_celular_llave', otra, json.dumps({'crv': 'P-256', 'd': 'otra'}))
        self.assertEqual(estado['llave'], LLAVE_DE_MENTIRA)
        self.assertNotIn('secreta', json.dumps(estado))

    def test_una_llave_incompleta_no_se_guarda(self):
        for publica, privada in (('corta', {'crv': 'P-256', 'd': 'x'}), (LLAVE_DE_MENTIRA, {'crv': 'P-256'}), (LLAVE_DE_MENTIRA, {'crv': 'P-384', 'd': 'x'})):
            with self.subTest(publica=publica, privada=privada), self.assertRaisesRegex(psycopg2.Error, 'llegó incompleta'):
                self.manda('adm_celular_llave', publica, json.dumps(privada))

    def test_activar_dos_veces_el_mismo_deja_uno_y_se_puede_quitar(self):
        self.activa()
        (aparato,) = self.activa()['aparatos']
        self.assertEqual(aparato['nombre'], 'Chrome en Android')
        self.assertEqual(self.manda('adm_celular_quitar', aparato['id'])['aparatos'], [])

    def test_no_se_avisa_a_direcciones_que_no_son_de_un_navegador(self):
        for direccion in ('https://ejemplo.com/x', 'http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.ejemplo.net/x', 'https://ejemplo.net/fcm.googleapis.com/'):
            with self.subTest(direccion), self.assertRaisesRegex(psycopg2.Error, 'no conoce'):
                self.manda('adm_celular_guardar', direccion, LLAVE_DE_MENTIRA, SECRETO_DE_MENTIRA, 'x', CENTRO)
        for direccion in ('https://updates.push.services.mozilla.com/wpush/v2/x', 'https://web.push.apple.com/x', 'https://sg2p.notify.windows.com/w/?token=x'):
            with self.subTest(direccion):
                self.manda('adm_celular_guardar', direccion, LLAVE_DE_MENTIRA, SECRETO_DE_MENTIRA, 'x', CENTRO)

    def test_el_aviso_solo_puede_abrir_el_centro_de_mando(self):
        with self.assertRaisesRegex(psycopg2.Error, 'no dio todo'):
            self.activa(centro='https://ejemplo.com/otra.html')

    def test_diez_dispositivos_como_mucho(self):
        for i in range(10):
            self.activa('d%d' % i)
        self.activa('d3')
        with self.assertRaisesRegex(psycopg2.Error, 'Quita uno'):
            self.activa('uno más')


class CuandoSalen(ConServidor):
    def test_un_reporte_grave_avisa_al_momento_y_sin_nombres(self):
        self.activa()
        for motivo in ('acoso', 'datos_personales'):
            self.reporta(motivo)
        self.assertEqual([(tipo, pestana) for tipo, _, _, pestana in self.envios()], [('grave', 'moderacion')] * 2)
        for _, titulo, cuerpo, _ in self.envios():
            self.assertNotRegex(titulo + cuerpo, 'Luna|Sol|me dijo cosas')
        (url, cuerpo), _ = self.llamadas()
        self.assertTrue(url.endswith('/functions/v1/avisa-celular'))
        self.assertEqual(list(cuerpo), ['pase'])

    def test_los_demas_motivos_esperan_en_la_cola(self):
        self.activa()
        for motivo in ('groserias', 'spam', 'otro'):
            self.reporta(motivo)
        self.assertEqual(self.envios(), [])

    def test_sin_dispositivos_no_se_llama_a_nadie(self):
        self.reporta('acoso')
        self.servidor.raiz('select mitopia_avisa_el_resumen()')
        self.assertEqual((self.envios(), self.llamadas()), ([], []))
        with self.assertRaisesRegex(psycopg2.Error, 'ningún dispositivo'):
            self.manda('adm_celular_prueba')

    def test_no_suena_sin_parar(self):
        self.activa()
        self.servidor.raiz("insert into celular_envios(tipo, titulo, cuerpo, pestana) select 'grave', 'a', 'b', 'c' from generate_series(1, 6)")
        self.reporta('acoso')
        self.assertEqual(len(self.envios()), 6)
        self.servidor.raiz("update celular_envios set creado = now() - interval '61 minutes'")
        self.reporta('acoso')
        self.assertEqual(len(self.envios()), 7)

    def test_si_el_aviso_falla_el_reporte_entra_igual(self):
        self.activa()
        self.servidor.raiz('alter function net.http_post(text, jsonb, jsonb, jsonb, int) rename to descompuesta')
        try:
            self.reporta('acoso')
        finally:
            self.servidor.raiz('alter function net.descompuesta(text, jsonb, jsonb, jsonb, int) rename to http_post')
        self.assertEqual(self.servidor.raiz('select count(*)::int from reportes'), [(1,)])
        self.assertEqual(self.envios(), [])

    def test_el_resumen_cuenta_lo_que_paso_y_lo_que_espera(self):
        self.activa()
        self.reporta('spam')
        self.servidor.raiz("insert into alertas(jugador, tipo) select %s, 'mitopuntos' from generate_series(1, 2)", self.luna)
        self.servidor.raiz("insert into buzon(jugador, tipo, tema) values (%s, 'gusta', 'juegos')", self.luna)
        self.servidor.raiz("insert into errores_sitio(dia, huella, mensaje, pagina, version, n) values (mitopia_hoy() - 1, 'h', 'x', 'isla.html', '', 4), (mitopia_hoy(), 'h', 'x', 'isla.html', '', 9)")
        self.servidor.raiz('select mitopia_avisa_el_resumen()')
        ((tipo, titulo, cuerpo, pestana),) = self.envios()
        self.assertEqual((tipo, titulo, pestana), ('resumen', 'Mitopía esta mañana', 'moderacion'))
        self.assertEqual(cuerpo.split('\n'), ['En 24 horas: 2 jugadores y 2 cuentas nuevas.', 'Por revisar: 1 reporte y 2 alertas.',
                                              'En el buzón: 1 recado nuevo.', 'Ayer: 4 errores en las páginas.'])

    def test_una_manana_tranquila_se_dice_en_dos_renglones(self):
        self.activa()
        # sin los disparadores, que no dejan cambiar estas fechas
        self.servidor.raiz("set local session_replication_role = replica; update perfiles set creado = now() - interval '3 days', visto = case when id = %s then now() else now() - interval '2 days' end", self.luna)
        self.servidor.raiz('select mitopia_avisa_el_resumen()')
        ((_, _, cuerpo, pestana),) = self.envios()
        self.assertEqual((cuerpo, pestana), ('En 24 horas: 1 jugador y 0 cuentas nuevas.\nPor revisar: nada.', 'resumen'))

    def test_la_tarea_de_cada_manana_queda_programada_a_las_ocho_de_mexico(self):
        self.assertEqual(self.servidor.raiz("select schedule, command, (timestamp '2027-07-01 14:00' at time zone 'UTC' at time zone 'America/Mexico_City')::time::text from cron.job where jobname = 'mitopia-resumen'"),
                         [('0 14 * * *', 'select public.mitopia_avisa_el_resumen()', '08:00:00')])

    def test_los_envios_viejos_se_borran(self):
        self.activa()
        self.servidor.raiz("insert into celular_envios(tipo, titulo, cuerpo, pestana, creado) values ('resumen', 'viejo', 'b', 'c', now() - interval '31 days')")
        self.manda('adm_celular_prueba')
        self.assertEqual([titulo for _, titulo, _, _ in self.envios()], ['Aviso de prueba'])


class ElPase(ConServidor):
    def setUp(self):
        super().setUp()
        self.activa('uno')
        self.activa('dos')
        self.manda('adm_celular_prueba')
        ((_, self.cuerpo),) = self.llamadas()

    def recoge(self, pase: str):
        return self.servidor.como(None, 'select celular_recoge(%s)', pase)

    def test_se_canjea_una_sola_vez(self):
        self.assertEqual(len(self.recoge(self.cuerpo['pase'])['aparatos']), 2)
        self.assertIsNone(self.recoge(self.cuerpo['pase']))
        self.assertIsNone(self.recoge(UN_PASE_CUALQUIERA))

    def test_vence_en_diez_minutos(self):
        self.servidor.raiz("update celular_envios set creado = now() - interval '11 minutes'")
        self.assertIsNone(self.recoge(self.cuerpo['pase']))

    def test_quien_ya_no_existe_se_quita_y_quien_falla_queda_anotado(self):
        uno, dos = (aparato['id'] for aparato in self.recoge(self.cuerpo['pase'])['aparatos'])
        resultados = json.dumps([{'id': uno, 'estado': 410}, {'id': dos, 'estado': 403}])
        self.servidor.como(None, 'select celular_entrega(%s, %s)', self.cuerpo['pase'], resultados)
        estado = self.manda('adm_celular')
        self.assertEqual([(aparato['id'], aparato['fallo'], aparato['entregado']) for aparato in estado['aparatos']], [(dos, 403, None)])
        self.assertIsNotNone(estado['ultimo']['entregado'])

    def test_sin_pase_canjeado_nadie_puede_borrar_dispositivos(self):
        ids = json.dumps([{'id': aparato['id'], 'estado': 410} for aparato in self.manda('adm_celular')['aparatos']])
        for pase in (self.cuerpo['pase'], UN_PASE_CUALQUIERA):
            self.servidor.como(None, 'select celular_entrega(%s, %s)', pase, ids)
        self.assertEqual(len(self.manda('adm_celular')['aparatos']), 2)


class Celular:
    """Un celular con avisos: sus llaves, y cómo abre lo que le llega (RFC 8291 y RFC 8188, con otra biblioteca que la función)."""

    def __init__(self):
        from cryptography.hazmat.primitives import serialization
        from cryptography.hazmat.primitives.asymmetric import ec
        self.privada = ec.generate_private_key(ec.SECP256R1())
        self.publica = self.privada.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
        self.auth = os.urandom(16)

    def abre(self, cuerpo: bytes) -> dict:
        from cryptography.hazmat.primitives import hashes
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        from cryptography.hazmat.primitives.kdf.hkdf import HKDF

        def deriva(sal: bytes, secreto: bytes, para: bytes, largo: int) -> bytes:
            return HKDF(hashes.SHA256(), largo, sal, para).derive(secreto)
        sal, largo = cuerpo[:16], cuerpo[20]
        suya, cifrado = cuerpo[21:21 + largo], cuerpo[21 + largo:]
        compartido = self.privada.exchange(ec.ECDH(), ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), suya))
        secreto = deriva(self.auth, compartido, b'WebPush: info\0' + self.publica + suya, 32)
        claro = AESGCM(deriva(sal, secreto, b'Content-Encoding: aes128gcm\0', 16)).decrypt(deriva(sal, secreto, b'Content-Encoding: nonce\0', 12), cifrado, None)
        assert claro.endswith(b'\x02'), 'falta la marca del último renglón'
        return json.loads(claro[:-1])


def atiende(responde) -> http.server.ThreadingHTTPServer:
    """Un servidor local que contesta cada POST con ``responde(ruta, cabeceras, cuerpo) -> (código, json o None)``."""
    class Ventanilla(http.server.BaseHTTPRequestHandler):
        def do_POST(self):
            codigo, datos = responde(self.path, self.headers, self.rfile.read(int(self.headers['content-length'])))
            contenido = b'' if codigo == 204 else json.dumps(datos).encode()
            self.send_response(codigo)
            self.send_header('content-length', str(len(contenido)))
            self.send_header('content-type', 'application/json')
            self.end_headers()
            self.wfile.write(contenido)

        def log_message(self, *_):
            pass
    servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Ventanilla)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    return servidor


@unittest.skipUnless(DENO, 'falta DENO: no se probó la función «avisa-celular» de verdad')
class LaFuncion(ConServidor):
    def setUp(self):
        super().setUp()
        self.llegaron = {}
        self.contesta = {}
        self.avisos = atiende(self.recibe_un_aviso)
        self.base = atiende(self.consulta_la_base)
        with socket.socket() as libre:
            libre.bind(('127.0.0.1', 0))
            puerto = libre.getsockname()[1]
        self.direccion = 'http://127.0.0.1:%d' % puerto
        entorno = {**os.environ, 'SUPABASE_URL': 'http://127.0.0.1:%d' % self.base.server_port, 'SUPABASE_PUBLISHABLE_KEYS': '{"default":"sb_publishable_prueba"}', 'NO_COLOR': '1'}
        for sobra in ('HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy'):
            entorno.pop(sobra, None)
        entorno['DENO_SERVE_ADDRESS'] = 'tcp:127.0.0.1:%d' % puerto
        self.funcion = subprocess.Popen([DENO, 'run', '--allow-net', '--allow-env', '--no-config', str(FUNCION)], env=entorno, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.espera_a_que_despierte(puerto)
        self.pon_la_llave()

    def tearDown(self):
        self.funcion.terminate()
        self.funcion.wait()
        for servidor in (self.avisos, self.base):
            servidor.shutdown()
            servidor.server_close()

    def espera_a_que_despierte(self, puerto: int) -> None:
        for _ in range(100):
            try:
                socket.create_connection(('127.0.0.1', puerto), 1).close()
                return
            except OSError:
                time.sleep(.1)
        self.fail('la función no despertó')

    def pon_la_llave(self) -> None:
        from cryptography.hazmat.primitives import serialization
        from cryptography.hazmat.primitives.asymmetric import ec
        self.llave = ec.generate_private_key(ec.SECP256R1())
        numeros = self.llave.private_numbers()
        punto = self.llave.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
        jwk = {'kty': 'EC', 'crv': 'P-256', 'x': en_base64url(punto[1:33]), 'y': en_base64url(punto[33:]), 'd': en_base64url(numeros.private_value.to_bytes(32, 'big'))}
        self.publica = en_base64url(punto)
        self.manda('adm_celular_llave', self.publica, json.dumps(jwk))

    def consulta_la_base(self, ruta: str, cabeceras, cuerpo: bytes):
        """Lo que hace el Supabase de verdad con ``/rest/v1/rpc/<función>``, con la sesión de nadie."""
        funcion = re.fullmatch(r'/rest/v1/rpc/(\w+)', ruta).group(1)
        self.assertEqual(cabeceras['apikey'], 'sb_publishable_prueba')
        datos = json.loads(cuerpo)
        valores = [json.dumps(valor) if isinstance(valor, list) else valor for valor in datos.values()]
        respuesta = self.servidor.como(None, 'select %s(%s)' % (funcion, ', '.join('%s := %%s' % nombre for nombre in datos)), *valores)
        return (204, None) if funcion == 'celular_entrega' else (200, respuesta)

    def recibe_un_aviso(self, ruta: str, cabeceras, cuerpo: bytes):
        self.llegaron[ruta] = (cabeceras, cuerpo)
        return self.contesta.get(ruta, 201), {}

    def un_celular(self, nombre: str) -> Celular:
        celular = Celular()
        self.servidor.raiz('insert into celulares(endpoint, p256dh, auth, nombre, centro) values (%s, %s, %s, %s, %s)', 'http://127.0.0.1:%d/%s' % (self.avisos.server_port, nombre),
                           en_base64url(celular.publica), en_base64url(celular.auth), nombre, CENTRO)
        return celular

    def despierta(self, cuerpo: dict) -> tuple[int, dict | None]:
        """Lo que hace pg_net: llama a la función con el pase."""
        pedido = urllib.request.Request(self.direccion, json.dumps(cuerpo).encode(), {'content-type': 'application/json'})
        try:
            with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(pedido, timeout=20) as respuesta:
                return respuesta.status, json.load(respuesta)
        except urllib.error.HTTPError as error:
            return error.code, None

    def comprueba_la_firma(self, autorizacion: str) -> dict:
        from cryptography.hazmat.primitives import hashes
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.asymmetric.utils import encode_dss_signature
        ficha, publica = re.fullmatch(r'vapid t=(\S+), k=(\S+)', autorizacion).groups()
        firmado, rubrica = ficha.rsplit('.', 1)
        r, s = (int.from_bytes(mitad, 'big') for mitad in (de_base64url(rubrica)[:32], de_base64url(rubrica)[32:]))
        self.llave.public_key().verify(encode_dss_signature(r, s), firmado.encode(), ec.ECDSA(hashes.SHA256()))
        self.assertEqual(publica, self.publica)
        return json.loads(de_base64url(firmado.split('.')[1]))

    def test_del_reporte_al_celular(self):
        celular = self.un_celular('jrov')
        self.un_celular('viejo')
        self.un_celular('descompuesto')
        self.contesta = {'/viejo': 410, '/descompuesto': 500}
        self.reporta('acoso')
        ((_, pase),) = self.llamadas()
        self.assertEqual(self.despierta(pase), (200, {'entregados': 1, 'de': 3}))
        cabeceras, cuerpo = self.llegaron['/jrov']
        aviso = celular.abre(cuerpo)
        self.assertEqual(aviso['notification'], {'title': 'Reporte grave en Mitopía', 'body': 'Alguien avisó de acoso o burlas. Te espera en Moderación.', 'lang': 'es-MX', 'dir': 'ltr',
                                                 'tag': 'mando-grave', 'renotify': True, 'navigate': CENTRO + '#moderacion'})
        self.assertEqual((cabeceras['content-encoding'], cabeceras['urgency'], cabeceras['topic'], cabeceras['ttl']), ('aes128gcm', 'high', 'mando-grave', '172800'))
        datos = self.comprueba_la_firma(cabeceras['authorization'])
        self.assertEqual((datos['aud'], datos['sub']), ('http://127.0.0.1:%d' % self.avisos.server_port, CENTRO))
        self.assertTrue(time.time() < datos['exp'] < time.time() + 24 * 3600)
        quedan = {aparato['nombre']: (aparato['fallo'], bool(aparato['entregado'])) for aparato in self.manda('adm_celular')['aparatos']}
        self.assertEqual(quedan, {'jrov': (None, True), 'descompuesto': (500, False)})

    def test_sin_un_pase_no_manda_nada(self):
        self.un_celular('jrov')
        self.manda('adm_celular_prueba')
        ((_, pase),) = self.llamadas()
        self.assertEqual([self.despierta(cuerpo)[0] for cuerpo in ({}, {'pase': 'x'}, {'pase': UN_PASE_CUALQUIERA})], [400, 400, 404])
        self.assertEqual(self.llegaron, {})
        self.assertEqual([self.despierta(pase)[0] for _ in range(2)], [200, 404])
        self.assertEqual(len(self.llegaron), 1)


if __name__ == '__main__':
    base_nueva()
    aplica_reglas(next(REGLAS_SQL.glob('v*-celular.sql')).name)          # correrlas dos veces no rompe nada
    unittest.main()
