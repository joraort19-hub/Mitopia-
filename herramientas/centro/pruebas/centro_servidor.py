"""Revisión del servidor · lo que el Centro de mando gobierna: ajustes, calendario, interruptores, economía,
alertas, partidas congeladas, copias, Heraldo, encuestas, buzón, salud y conteos.

Corre las reglas SQL del repositorio (``supabase/``) en un Postgres local y hace lo que hacen el sitio y el Centro.
Necesita psycopg2 y un Postgres local donde dice ``../../prueba-nube/servidor.py`` (ver LEEME.md de v256).
La base de pruebas se crea de nuevo en cada corrida.

Uso:  python3 centro_servidor.py
"""
import datetime
import json
import pathlib
import sys
import unittest

import psycopg2

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / 'v256' / 'pruebas'))

from nube_de_pruebas import REGLAS_SQL, aplica_reglas, base_nueva  # noqa: E402  (va después de poner la ruta)
from servidor_de_pruebas import Servidor  # noqa: E402

(REGLAS_DEL_CENTRO,) = (reglas.name for reglas in REGLAS_SQL.glob('v*-centro.sql'))
TABLAS = ('centro_ajustes', 'eventos', 'economia_dia', 'congelados', 'partidas_copias', 'heraldo', 'encuestas', 'buzon',
          'errores_sitio', 'conteos', 'avisos', 'tema_global')
PIEZAS_INTERNAS = ('mitopia_ajuste', 'mitopia_revisa_ajuste', 'mitopia_reparte_eventos', 'mitopia_apagado', 'mitopia_anota_libro', 'mitopia_congelado',
                   'mitopia_riqueza', 'mitopia_encuesta_votos', 'mitopia_doble', 'mitopia_torneo_tabla')
MEXICO = datetime.timezone(datetime.timedelta(hours=-6))
EN_REVISION = 'Tu partida está en revisión'
TRUEQUES_EN_PAUSA = 'Los trueques abren cuando haya más gente'
LO_SOCIAL = ['clubes', 'trueques', 'retos', 'metas']      # sale en pausa hasta que haya con quién (v32.0)


def hora_de_mexico(horas: float = 0) -> str:
    """La hora de México dentro de ``horas``, como la escribe un campo de fecha del Centro."""
    return (datetime.datetime.now(MEXICO) + datetime.timedelta(hours=horas)).strftime('%Y-%m-%dT%H:%M:%S')


class ConServidor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = Servidor()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.cierra()

    def setUp(self):
        self.servidor.vacia()
        self.servidor.raiz('truncate %s cascade' % ', '.join('public.' + tabla for tabla in TABLAS))
        self.servidor.enciende_lo_social()
        self.luna, self.sol = (self.servidor.jugador(nombre) for nombre in ('Luna', 'Sol'))
        self.jrov = self.servidor.jugador('Quien cuida')
        self.servidor.raiz('insert into admins(id) values (%s)', self.jrov)
        (self.hoy,), = self.servidor.raiz('select mitopia_hoy()')

    # ---------- lo que hace cada quien ----------

    def manda(self, funcion: str, *argumentos):
        """Una llamada del Centro de mando, con la sesión de JROV."""
        return self.servidor.como(self.jrov, 'select %s(%s)' % (funcion, ', '.join(['%s'] * len(argumentos))), *argumentos)

    def ajusta(self, clave: str, valor) -> object:
        return self.manda('adm_ajustar', clave, json.dumps(valor))

    def programa(self, tipo: str, datos: dict, empieza: float = -1, dura: float = 2, titulo: str = 'Fiesta', numero: int | None = None) -> int:
        """Un evento que empieza dentro de ``empieza`` horas y dura ``dura`` horas."""
        return self.manda('adm_evento_guardar', tipo, titulo, json.dumps(datos), hora_de_mexico(empieza), hora_de_mexico(empieza + dura), numero)['id']

    def mundo(self, jugador: str | None = None) -> dict:
        return self.servidor.como(jugador, 'select mundo_vigente()')

    def guarda(self, jugador: str, nombre: str, version: int, **datos) -> dict:
        """Guarda una partida como la guarda el sitio."""
        partida = {'coins': 0, 'pets': [], 'inv': {}, **datos}
        return self.servidor.como(jugador, 'select guardar_partida(%s, %s, %s, %s)', json.dumps(partida), json.dumps({'nick': nombre}), version, 'prueba')

    def partida(self, jugador: str) -> dict:
        (datos, version), = self.servidor.raiz('select datos, version from partidas where id = %s', jugador)
        return {**datos, 'version': version}

    def regala(self, de: str, para: str) -> dict:
        return self.servidor.como(de, "select enviar_regalo(%s, 'manzana', 1, '')", para)

    def propone(self, de: str, para: str) -> int:
        self.servidor.como(de, "select trueque_proponer(%s, '[{\"o\": \"manzana\", \"n\": 1}]', '[{\"o\": \"taco\", \"n\": 1}]', '')", para)
        (numero,), = self.servidor.raiz('select max(id) from trueques')
        return numero

    def responde(self, jugador: str, trueque: int, acepta: bool = True) -> dict:
        return self.servidor.como(jugador, 'select trueque_responder(%s, %s)', trueque, acepta)

    def lanza_una_botella(self, jugador: str, objeto: str) -> dict:
        return self.servidor.como(jugador, 'select botella_lanzar(%s, 5)', objeto)

    def en_la_plaza(self, jugador: str) -> None:
        self.servidor.como(jugador, "insert into plaza(sala, tipo, texto) values ('plaza', 'hola', '')")

    def no_deja(self, mensaje: str, accion, *argumentos, **opciones) -> None:
        with self.assertRaisesRegex(psycopg2.Error, mensaje):
            accion(*argumentos, **opciones)


class Ajustes(ConServidor):
    def test_sin_tocar_nada_valen_los_de_fabrica(self):
        self.servidor.raiz('truncate public.centro_ajustes')
        mundo = self.mundo()
        self.assertEqual(mundo['palancas'], {'tope': 150000, 'interes': 1, 'interes_max': 50000, 'rueda': [5000, 10000, 25000, 50000, 100000]})
        self.assertEqual((mundo['apagados'], mundo['destacados'], mundo['mantenimiento'], mundo['doble']), (LO_SOCIAL, {}, None, None))

    def test_mover_una_palanca_deja_las_demas_como_estaban(self):
        self.ajusta('palancas', {'tope': 90000})
        self.assertEqual(self.mundo()['palancas'], {'tope': 90000, 'interes': 1, 'interes_max': 50000, 'rueda': [5000, 10000, 25000, 50000, 100000]})

    def test_volver_a_lo_de_fabrica(self):
        self.ajusta('palancas', {'tope': 90000})
        self.assertEqual(self.manda('adm_ajustar', 'palancas', None)['tope'], 150000)

    def test_no_acepta_medidas_absurdas(self):
        for valor in ({'tope': 5}, {'tope': 'mucho'}, {'interes': 80}, {'rueda': [1, 2]}, {'rueda': [1, 2, 3, 4, -5]}, {'otra': 1}, [1]):
            with self.subTest(valor=valor):
                self.no_deja('debe ser un número|cinco premios|forma inválida', self.ajusta, 'palancas', valor)
        self.no_deja('no existe', self.ajusta, 'inventado', {})
        self.no_deja('interruptor no existe', self.ajusta, 'apagados', ['cocina'])
        self.no_deja('destacado', self.ajusta, 'destacados', {'juego': {'id': '<script>'}})

    def test_solo_la_administracion_ajusta(self):
        self.no_deja('Solo la administración', self.servidor.como, self.luna, "select adm_ajustar('palancas', '{\"tope\": 90000}')")
        self.no_deja('permission denied', self.servidor.como, None, "select adm_ajustar('palancas', '{\"tope\": 90000}')")

    def test_las_palancas_mandan_en_la_rueda(self):
        self.guarda(self.luna, 'Luna', 0)
        self.ajusta('palancas', {'rueda': [7, 7, 7, 7, 7]})
        premios = {self.servidor.como(self.luna, 'select rueda_girar(%s)', rueda)['mp'] for rueda in ('arbol', 'dulce', 'aurora') for _ in range(3)}
        self.assertLessEqual(premios, {0, 7})

    def test_destacados_llegan_al_sitio(self):
        self.ajusta('destacados', {'juego': {'id': 'nado', 'frase': 'Esta semana se nada'}})
        self.assertEqual(self.mundo()['destacados']['juego']['id'], 'nado')


class Calendario(ConServidor):
    def test_un_aviso_empieza_y_termina_solo(self):
        self.programa('aviso', {'texto': 'Hoy hay fiesta', 'tono': 'fiesta'})
        self.programa('aviso', {'texto': 'Mañana'}, empieza=24)
        self.programa('aviso', {'texto': 'Dentro de un rato'}, empieza=-3, dura=3.01)
        self.servidor.raiz("update eventos set hasta = now() - interval '1 second' where datos->>'texto' = 'Dentro de un rato'")
        self.assertEqual(self.mundo()['aviso']['texto'], 'Hoy hay fiesta')
        self.servidor.raiz("update eventos set hasta = now() where datos->>'texto' = 'Hoy hay fiesta'")
        self.assertIsNone(self.mundo()['aviso'])

    def test_gana_el_que_empezo_despues(self):
        self.manda('adm_aviso', 'El de siempre', 'info', 0)
        self.servidor.raiz("update avisos set desde = now() - interval '5 hours'")
        self.programa('aviso', {'texto': 'El del calendario'}, empieza=-1)
        self.assertEqual(self.mundo()['aviso']['texto'], 'El del calendario')
        self.manda('adm_aviso', 'El urgente', 'alerta', 1)
        self.assertEqual(self.mundo()['aviso']['texto'], 'El urgente')

    def test_un_tema_programado(self):
        self.programa('tema', {'piel': 'cine', 'modo': 'forzar'})
        self.assertEqual(self.mundo()['tema']['piel'], 'cine')
        for ya_no in ('inventado', 'aurora', 'real', 'clasico', 'nochebuena', 'jengibre', 'principal'):
            self.no_deja('Tema desconocido', self.programa, 'tema', {'piel': ya_no})

    def test_el_premio_llega_una_vez_a_quien_entra(self):
        self.programa('premio', {'mitopuntos': 5000, 'tipo': 'com', 'objeto': 'taco', 'cantidad': 2}, titulo='Día del Mitpet')
        premios = self.servidor.como(self.luna, 'select mis_premios()')
        self.assertEqual([(p['mitopuntos'], p['objeto'], p['cantidad'], p['nota']) for p in premios], [(5000, 'taco', 2, 'Día del Mitpet')])
        self.assertEqual(len(self.servidor.como(self.luna, 'select mis_premios()')), 1)
        self.assertEqual([e['entregados'] for e in self.manda('adm_eventos')], [1])

    def test_el_premio_no_llega_fuera_de_su_hora(self):
        self.programa('premio', {'mitopuntos': 5000}, empieza=3)
        self.assertEqual(self.servidor.como(self.luna, 'select mis_premios()'), [])

    def test_dia_de_doble_premio(self):
        self.guarda(self.luna, 'Luna', 0)
        self.ajusta('palancas', {'rueda': [7, 7, 7, 7, 7]})
        self.programa('doble', {'en': 'ruedas'})
        self.assertEqual((self.mundo()['doble']['juegos'], self.mundo()['doble']['ruedas']), (False, True))
        premios = {self.servidor.como(self.luna, 'select rueda_girar(%s)', rueda)['mp'] for rueda in ('arbol', 'dulce', 'aurora') for _ in range(3)}
        self.assertLessEqual(premios, {0, 14})

    def test_la_hora_es_la_de_mexico(self):
        self.manda('adm_evento_guardar', 'aviso', 'Año nuevo', '{"texto": "Feliz año"}', '2030-01-01T00:00', '2030-01-02T00:00', None)
        (desde,), = self.servidor.raiz("select to_char(desde at time zone 'UTC', 'YYYY-MM-DD HH24:MI') from eventos")
        self.assertEqual(desde, '2030-01-01 06:00')

    def test_lo_que_no_cuadra_no_se_guarda(self):
        self.no_deja('terminar después', self.programa, 'aviso', {'texto': 'x'}, dura=-1)
        self.no_deja('ya habría terminado', self.programa, 'aviso', {'texto': 'x'}, empieza=-5, dura=1)
        self.no_deja('62 días', self.programa, 'aviso', {'texto': 'x'}, dura=24 * 70)
        self.no_deja('premio está vacío', self.programa, 'premio', {})
        self.no_deja('nombre', self.programa, 'aviso', {'texto': 'x'}, titulo=' ')
        self.no_deja('dónde', self.programa, 'doble', {'en': 'todo'})

    def test_cambiar_y_quitar(self):
        numero = self.programa('aviso', {'texto': 'Uno'}, empieza=2)
        self.programa('aviso', {'texto': 'Dos'}, empieza=-1, numero=numero)
        self.assertEqual(self.mundo()['aviso']['texto'], 'Dos')
        self.assertEqual(self.manda('adm_evento_quitar', numero)['como'], 'terminado')
        self.assertIsNone(self.mundo()['aviso'])
        futuro = self.programa('aviso', {'texto': 'Tres'}, empieza=5)
        self.assertEqual(self.manda('adm_evento_quitar', futuro)['como'], 'borrado')


class Interruptores(ConServidor):
    def setUp(self):
        super().setUp()
        self.guarda(self.luna, 'Luna', 0, inv={'manzana': 9})
        self.guarda(self.sol, 'Sol', 0, inv={'taco': 9})

    def test_la_plaza(self):
        self.ajusta('apagados', ['plaza'])
        self.no_deja('La Plaza está cerrada', self.en_la_plaza, self.luna)
        self.en_la_plaza(self.jrov)                                   # la administración sí entra
        self.ajusta('apagados', [])
        self.en_la_plaza(self.luna)

    def test_los_regalos_no_se_llevan_nada_si_estan_en_pausa(self):
        self.ajusta('apagados', ['regalos'])
        self.no_deja('regalos están en pausa', self.regala, self.luna, self.sol)
        self.assertEqual(self.partida(self.luna)['inv']['manzana'], 9)

    def test_los_trueques(self):
        abierto = self.propone(self.luna, self.sol)
        self.ajusta('apagados', ['trueques'])
        self.no_deja(TRUEQUES_EN_PAUSA, self.propone, self.luna, self.sol)
        self.no_deja(TRUEQUES_EN_PAUSA, self.responde, self.sol, abierto)
        self.assertEqual(self.partida(self.sol)['inv'], {'taco': 9})
        self.servidor.como(self.luna, 'select trueque_cancelar(%s)', abierto)      # cancelar siempre se puede

    def test_las_botellas_al_mar_son_trueques(self):
        for quien, nombre, objeto in ((self.luna, 'Luna', 'capa'), (self.sol, 'Sol', 'brujula')):
            self.guarda(quien, nombre, self.partida(quien)['version'], owned=[objeto, 'reloj_' + nombre.lower()])
            self.lanza_una_botella(quien, objeto)
        self.ajusta('apagados', ['trueques'])
        self.no_deja(TRUEQUES_EN_PAUSA, self.lanza_una_botella, self.luna, 'reloj_luna')
        self.no_deja(TRUEQUES_EN_PAUSA, self.servidor.como, self.luna, 'select botella_pescar(5)')
        self.assertEqual(self.partida(self.luna)['owned'], ['reloj_luna'])          # no perdió nada
        self.ajusta('apagados', [])
        self.assertEqual(self.servidor.como(self.luna, 'select botella_pescar(5)')['botella']['objeto'], 'brujula')

    def test_el_registro(self):
        self.ajusta('apagados', ['registro'])
        self.no_deja('no se pueden crear cuentas', self.servidor.jugador, 'Nueva')
        # quien ya tiene cuenta sigue guardando su perfil como siempre (el sitio usa «upsert»)
        self.servidor.como(self.luna, "insert into perfiles(id, nick, nivel) values (auth.uid(), 'Luna', 4) on conflict (id) do update set nivel = excluded.nivel")

    def test_un_juego(self):
        self.ajusta('apagados', ['juego:nado'])
        self.no_deja('Este juego está cerrado', self.servidor.como, self.luna, "select iniciar_juego('nado')")
        self.assertTrue(self.servidor.como(self.luna, "select iniciar_juego('lava')"))


class Mantenimiento(ConServidor):
    def test_se_prende_y_termina_solo(self):
        self.ajusta('mantenimiento', {'activo': True, 'mensaje': 'Regresamos con mapas nuevos'})
        self.assertEqual(self.mundo()['mantenimiento']['mensaje'], 'Regresamos con mapas nuevos')
        self.ajusta('mantenimiento', {'activo': True, 'hasta': '2020-01-01T00:00:00Z'})
        self.assertIsNone(self.mundo()['mantenimiento'])


class Economia(ConServidor):
    def libro(self, **origenes) -> dict:
        return {'r': 0, 'dias': {str(self.hoy): origenes}}

    def test_el_libro_del_dia_no_se_suma_dos_veces(self):
        self.guarda(self.luna, 'Luna', 0, coins=500, libro=self.libro(juegos=[700, 0], tiendas=[0, 200]))
        self.guarda(self.luna, 'Luna', 1, coins=900, libro=self.libro(juegos=[1100, 0], tiendas=[0, 200]))
        self.guarda(self.sol, 'Sol', 0, coins=100, libro=self.libro(juegos=[100, 0]))
        economia = self.manda('adm_economia', 7)
        self.assertEqual(len(economia['serie']), 7)
        self.assertEqual({k: economia['serie'][-1][k] for k in ('nace', 'gasta', 'jugadores')}, {'nace': 1200, 'gasta': 200, 'jugadores': 2})
        self.assertEqual({o['origen']: (o['nace'], o['gasta']) for o in economia['origenes']}, {'juegos': (1200, 0), 'tiendas': (0, 200)})

    def test_quienes_tienen_mas(self):
        self.guarda(self.luna, 'Luna', 0, coins=500, banco={'boveda': 4000}, tienda={'caja': 1000}, libro=self.libro(juegos=[5500, 0]))
        self.guarda(self.sol, 'Sol', 0, coins=900)
        self.guarda(self.jrov, 'Quien cuida', 0, coins=99999999, libro=self.libro(juegos=[99999999, 0]))
        economia = self.manda('adm_economia', 14)
        self.assertEqual([(r['nick'], r['total'], r['gano_semana']) for r in economia['ricos']], [('Luna', 5500, 5500), ('Sol', 900, 0)])
        self.assertEqual(economia['circulando'], 6400)
        self.assertEqual(economia['serie'][-1]['nace'], 5500)          # lo de JROV no cuenta

    def test_un_libro_con_basura_no_estorba(self):
        basura = {'dias': {str(self.hoy): {'juegos': ['mucho', -5], 'inventado': [1, 1]}, '2026-02-30': {'juegos': [1, 1]}, 'ayer': 3, '1999-01-01': {'juegos': [9, 9]}}}
        self.assertTrue(self.guarda(self.luna, 'Luna', 0, libro=basura)['ok'])
        self.assertEqual(self.servidor.raiz('select origen, nace, gasta from economia_dia'), [('juegos', 0, 0)])


class Alertas(ConServidor):
    def test_jrov_decide_que_es_un_salto(self):
        self.guarda(self.luna, 'Luna', 0)
        self.guarda(self.luna, 'Luna', 1, coins=300000)
        self.assertEqual(self.manda('adm_alertas_por_jugador'), [])
        self.ajusta('alertas', {'salto_base': 100000, 'salto_minuto': 1000})
        self.guarda(self.luna, 'Luna', 2, coins=600000)
        self.guarda(self.luna, 'Luna', 3, coins=900000)
        (grupo,) = self.manda('adm_alertas_por_jugador')
        self.assertEqual((grupo['nick'], grupo['cuantas'], grupo['recientes'][0]['detalle']['monedas']), ('Luna', 2, 300000))
        self.assertEqual(self.manda('adm_revisar_alertas_de', self.luna)['revisadas'], 2)
        self.assertEqual(self.manda('adm_alertas_por_jugador'), [])

    def test_jrov_decide_que_record_es_imposible(self):
        self.assertTrue(self.servidor.juega(self.luna, 'nado', 5000)['ok'])
        self.ajusta('alertas', {'record_base': 0, 'record_segundo': 10})
        self.assertEqual(self.servidor.juega(self.luna, 'nado', 5000)['motivo'], 'imposible')


class Congelar(ConServidor):
    def setUp(self):
        super().setUp()
        self.guarda(self.luna, 'Luna', 0, inv={'manzana': 9, 'taco': 9})
        self.guarda(self.sol, 'Sol', 0, inv={'manzana': 9, 'taco': 9})

    def records(self, quien: str) -> set:
        filas = self.servidor.como(quien, "select coalesce(json_agg(p.nick), '[]') from records r join perfiles p on p.id = r.jugador")
        return set(filas)

    def test_sigue_jugando_pero_no_regala_ni_comercia(self):
        abierto = self.propone(self.sol, self.luna)
        suyo = self.propone(self.luna, self.sol)
        self.manda('adm_congelar', self.luna, 'salto raro')
        self.no_deja(EN_REVISION, self.regala, self.luna, self.sol)
        self.no_deja(EN_REVISION, self.propone, self.luna, self.sol)
        self.no_deja(EN_REVISION, self.responde, self.luna, abierto)
        self.no_deja('en pausa', self.responde, self.sol, suyo)
        self.assertTrue(self.guarda(self.luna, 'Luna', self.partida(self.luna)['version'], coins=5, inv={'manzana': 9}, owned=['capa'])['ok'])
        self.no_deja(EN_REVISION, self.lanza_una_botella, self.luna, 'capa')
        self.assertEqual(self.partida(self.luna)['owned'], ['capa'])
        self.assertTrue(self.servidor.juega(self.luna, 'nado', 500)['ok'])
        en_revision = [self.servidor.como(quien, 'select mi_bloqueo()')['congelado'] for quien in (self.luna, self.sol)]
        self.assertEqual(en_revision, [True, False])
        self.manda('adm_descongelar', self.luna)
        self.assertTrue(self.regala(self.luna, self.sol)['ok'])

    def test_no_sale_en_las_tablas_y_vuelve_con_su_marca(self):
        self.servidor.juega(self.luna, 'nado', 900)
        self.servidor.juega(self.sol, 'nado', 500)
        self.manda('adm_congelar', self.luna, '')
        tabla = self.servidor.como(self.sol, "select tabla_semanal('nado', false)")
        self.assertEqual([(f['nick'], f['lugar']) for f in tabla['tabla']], [('Sol', 1)])
        self.assertEqual(tabla['yo']['lugar'], 1)
        self.assertEqual(self.records(self.sol), {'Sol'})
        self.assertEqual(self.records(self.luna), {'Luna', 'Sol'})      # la suya sí la ve
        self.manda('adm_descongelar', self.luna)
        self.assertEqual(self.records(self.sol), {'Luna', 'Sol'})

    def test_no_se_congela_a_la_administracion(self):
        self.no_deja('administración', self.manda, 'adm_congelar', self.jrov, '')


class Copias(ConServidor):
    def test_una_por_dia_y_se_puede_deshacer(self):
        self.guarda(self.luna, 'Luna', 0, coins=100)
        self.guarda(self.luna, 'Luna', 1, coins=200)
        self.guarda(self.luna, 'Luna', 2, coins=5)
        (copia,) = self.manda('adm_copias', self.luna)
        self.assertEqual((copia['mitopuntos'], copia['motivo']), (100, 'diaria'))
        self.manda('adm_restaurar_copia', copia['id'])
        self.assertEqual((self.partida(self.luna)['coins'], self.partida(self.luna)['version']), (100, 4))
        deshacer = next(c for c in self.manda('adm_copias', self.luna) if c['motivo'] == 'antes_de_restaurar')
        self.assertEqual(deshacer['mitopuntos'], 5)
        self.manda('adm_restaurar_copia', deshacer['id'])
        self.assertEqual(self.partida(self.luna)['coins'], 5)

    def test_el_dispositivo_que_iba_atrasado_no_pisa_lo_restaurado(self):
        self.guarda(self.luna, 'Luna', 0, coins=100)
        self.guarda(self.luna, 'Luna', 1, coins=5)
        self.manda('adm_restaurar_copia', self.manda('adm_copias', self.luna)[0]['id'])
        self.assertEqual(self.guarda(self.luna, 'Luna', 2, coins=5)['ok'], False)

    def test_se_quedan_las_diez_mas_nuevas(self):
        self.guarda(self.luna, 'Luna', 0)
        for dia in range(14):
            self.guarda(self.luna, 'Luna', dia + 1, coins=dia + 1)
            self.servidor.raiz("update partidas_copias set dia = dia - 1")
        self.assertEqual(len(self.manda('adm_copias', self.luna)), 10)

    def test_nadie_mas_las_ve(self):
        self.no_deja('Solo la administración', self.servidor.como, self.luna, 'select adm_copias(auth.uid())')
        self.no_deja('permission denied', self.servidor.como, self.luna, 'select count(*) from partidas_copias')


class HeraldoYEncuestas(ConServidor):
    def test_una_noticia(self):
        numero = self.manda('adm_heraldo_guardar', 'Llegó la nieve', 'Abrígate', 'Hay nieve en la Cumbre.', 'zen', 'mapa.html', None)['id']
        (noticia,) = self.servidor.como(None, 'select heraldo_noticias()')
        self.assertEqual((noticia['titulo'], noticia['cara'], noticia['editado']), ('Llegó la nieve', 'zen', None))
        self.manda('adm_heraldo_guardar', 'Llegó más nieve', '', '', 'zen', '', numero)
        self.assertEqual(self.servidor.como(self.luna, 'select heraldo_noticias()')[0]['titulo'], 'Llegó más nieve')
        self.manda('adm_heraldo_borrar', numero)
        self.assertEqual(self.servidor.como(None, 'select heraldo_noticias()'), [])

    def test_una_noticia_mal_hecha(self):
        self.no_deja('titular', self.manda, 'adm_heraldo_guardar', ' ', '', '', 'zen', '', None)
        self.no_deja('página de Mitopía', self.manda, 'adm_heraldo_guardar', 'Título', '', '', 'zen', 'https://otro.sitio', None)

    def test_votar_y_cambiar_de_opinion(self):
        numero = self.manda('adm_encuesta_abrir', '¿Qué tierra te gusta más?', ['Costa', ' ', 'Cumbre'])['id']
        encuesta = self.servidor.como(self.luna, 'select encuesta_vigente()')
        self.assertEqual((encuesta['opciones'], encuesta['votos'], encuesta['mi_voto']), (['Costa', 'Cumbre'], None, None))
        self.servidor.como(self.sol, 'select encuesta_votar(%s, 0)', numero)
        self.servidor.como(self.luna, 'select encuesta_votar(%s, 0)', numero)
        self.assertEqual(self.servidor.como(self.luna, 'select encuesta_votar(%s, 1)', numero)['votos'], [1, 1])
        self.no_deja('no existe', self.servidor.como, self.luna, 'select encuesta_votar(%s, 2)', numero)
        self.no_deja('permission denied', self.servidor.como, None, 'select encuesta_votar(%s, 1)', numero)
        self.manda('adm_encuesta_cerrar', numero)
        self.no_deja('ya cerró', self.servidor.como, self.sol, 'select encuesta_votar(%s, 1)', numero)
        self.assertIsNone(self.servidor.como(self.luna, 'select encuesta_vigente()'))
        self.assertEqual(self.manda('adm_encuestas')[0]['votos'], [1, 1])

    def test_el_buzon_solo_recibe_opciones_fijas(self):
        for tipo, tema in (('gusta', 'juegos'), ('falla', 'juegos'), ('mejora', 'mapa'), ('gusta', 'mapa'), ('falla', 'carta')):
            self.servidor.como(self.luna, 'select buzon_enviar(%s, %s)', tipo, tema)
        self.no_deja('5 recados', self.servidor.como, self.luna, "select buzon_enviar('gusta', 'mapa')")
        self.no_deja('buzon_tema_check', self.servidor.como, self.sol, "select buzon_enviar('gusta', 'hola a todos')")
        cuentas = {fila['tema']: (fila['gusta'], fila['mejora'], fila['falla']) for fila in self.manda('adm_buzon', 30)}
        self.assertEqual(cuentas, {'juegos': (1, 0, 1), 'mapa': (1, 1, 0), 'carta': (0, 0, 1)})


class Salud(ConServidor):
    def cuenta(self, claves: list, llegada=None) -> None:
        self.servidor.como(None, 'select anota_conteos(%s, %s)', claves, llegada)

    def test_los_errores_se_juntan_y_no_dicen_de_quien(self):
        for _ in range(3):
            self.servidor.como(None, 'select anota_error(%s, %s, %s)', 'x is null, luna@correo.com ?clave=9 12345678', 'juegos.html', '26.9')
        salud = self.manda('adm_salud')
        self.assertEqual(salud['errores'], 3)
        self.assertEqual([(e['mensaje'], e['n'], e['pagina']) for e in salud['lista']], [('x is null, … …', 3, 'juegos.html')])
        self.assertGreater(salud['espacio'], 0)

    def test_cien_errores_distintos_al_dia(self):
        self.servidor.raiz("insert into errores_sitio(dia, huella, mensaje, pagina, version) select mitopia_hoy(), g::text, 'e', 'otra', '' from generate_series(1, 100) g")
        self.servidor.como(None, "select anota_error('uno mas', 'index.html', '')")
        self.assertEqual(self.servidor.raiz('select count(*) from errores_sitio'), [(100,)])

    def test_el_embudo_cuenta_por_dia_de_llegada(self):
        ayer = self.hoy - datetime.timedelta(days=1)
        self.cuenta(['embudo:llega'], ayer)
        self.cuenta(['embudo:llega'])
        self.cuenta(['embudo:cuenta', 'embudo:adopta'], ayer)
        self.cuenta(['embudo:mudanza1', 'embudo:mudanza7'], ayer)
        en_un_mes, hoy = ({p['paso']: p['n'] for p in self.manda('adm_embudo', dias)} for dias in (30, 1))
        self.assertEqual(list(en_un_mes), ['llega', 'cuenta', 'adopta', 'juega', 'regresa', 'semana', *('mudanza%d' % paso for paso in range(1, 7))])
        self.assertEqual({paso: n for paso, n in en_un_mes.items() if n}, {'llega': 2, 'cuenta': 1, 'adopta': 1, 'mudanza1': 1})
        self.assertEqual({paso: n for paso, n in hoy.items() if n}, {'llega': 1})

    def test_el_uso(self):
        self.cuenta(['juego:nado', 'lugar:mapa', 'juego:nado', 'nombre:luna', 'juego:<b>'])
        self.cuenta(['juego:nado'])
        self.cuenta(['termina:nado', 'repite:nado', 'pagina:juego-nado', 'pagina:../mando', 'pagina:'])
        self.assertEqual(self.manda('adm_uso', 7), {'juego': {'nado': 2}, 'lugar': {'mapa': 1}, 'termina': {'nado': 1}, 'repite': {'nado': 1}, 'pagina': {'juego-nado': 1}})

    def test_los_inventos_no_llenan_la_tabla(self):
        self.servidor.raiz("insert into conteos(dia, clave, n) select mitopia_hoy(), 'pagina:inventada-' || g, 1 from generate_series(1, 900) g")
        self.cuenta(['pagina:una-mas', 'pagina:inventada-1'])
        self.assertEqual(self.servidor.raiz("select count(*), max(n) from conteos"), [(900, 2)])

    def test_los_conteos_se_borran_a_los_400_dias(self):
        self.servidor.raiz("insert into conteos(dia, clave, n) values (mitopia_hoy() - 401, 'juego:viejo', 5), (mitopia_hoy() - 400, 'juego:nado', 5)")
        self.cuenta(['juego:nado'])
        self.assertEqual(self.servidor.raiz('select clave, n from conteos order by dia'), [('juego:nado', 5), ('juego:nado', 1)])

    def test_las_tablas_de_conteos_no_guardan_quien(self):
        columnas = self.servidor.raiz("select table_name, string_agg(column_name, ',' order by ordinal_position) from information_schema.columns "
                                      "where table_name in ('conteos', 'errores_sitio') group by 1 order by 1")
        self.assertEqual(columnas, [('conteos', 'dia,clave,n'), ('errores_sitio', 'dia,huella,mensaje,pagina,version,n,ultimo')])


class Seguridad(ConServidor):
    def test_ninguna_pieza_interna_se_llama_desde_fuera(self):
        abiertas = self.servidor.raiz("""select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
            and (p.proname like 'adm\\_%%' and has_function_privilege('anon', p.oid, 'execute')
                 or p.proname = any(%s) and has_function_privilege('authenticated', p.oid, 'execute'))""", list(PIEZAS_INTERNAS))
        self.assertEqual(abiertas, [])

    def test_ninguna_tabla_nueva_se_lee_desde_fuera(self):
        for tabla in ('centro_ajustes', 'eventos', 'eventos_premios', 'economia_dia', 'congelados', 'partidas_copias', 'heraldo', 'encuestas', 'encuestas_votos', 'buzon', 'errores_sitio', 'conteos'):
            with self.subTest(tabla=tabla):
                self.no_deja('permission denied', self.servidor.como, self.luna, 'select count(*) from ' + tabla)

    def test_repetir_las_reglas_no_pierde_datos(self):
        self.ajusta('palancas', {'tope': 90000})
        self.programa('aviso', {'texto': 'Sigo aquí'})
        aplica_reglas(REGLAS_DEL_CENTRO)
        self.assertEqual((self.mundo()['palancas']['tope'], self.mundo()['aviso']['texto']), (90000, 'Sigo aquí'))


if __name__ == '__main__':
    base_nueva()
    unittest.main(verbosity=1)
