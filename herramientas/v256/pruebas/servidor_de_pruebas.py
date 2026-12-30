"""La base de pruebas vista como la ve el sitio: cada consulta se hace con la sesión de un jugador.

La usan las revisiones del servidor de cada versión (``v259_servidor.py``, ``v260_servidor.py``). La base la arma
``base_nueva()`` de ``nube_de_pruebas`` con las reglas SQL del repositorio.
"""
import psycopg2

from nube_de_pruebas import supabase_falso

UN_MINUTO_JUGADO = "interval '60 seconds'"      # con un minuto el servidor acepta hasta 11,000 puntos
SIN_TALENTO = ''


class Servidor:
    """La base de pruebas: quién pregunta (su ``auth.uid()``) y con qué permisos."""

    def __init__(self):
        self.db = psycopg2.connect(supabase_falso.DSN)

    def cierra(self) -> None:
        self.db.close()

    def raiz(self, sql: str, *argumentos) -> list:
        """Como dueño de la base, sin las reglas de seguridad: para preparar el escenario y para mirar el resultado."""
        with self.db.cursor() as cursor:
            cursor.execute(sql, argumentos)
            filas = cursor.fetchall() if cursor.description else []
        self.db.commit()
        return filas

    def como(self, jugador: str | None, sql: str, *argumentos):
        """Como lo pide el sitio: con la sesión de ``jugador`` (o sin sesión, si es ``None``). Devuelve el primer valor."""
        try:
            with self.db.cursor() as cursor:
                cursor.execute('set local role %s' % ('authenticated' if jugador else 'anon'))
                cursor.execute("select set_config('request.jwt.claim.sub', %s, true)", (jugador or '',))
                cursor.execute(sql, argumentos)
                fila = cursor.fetchone() if cursor.description else None
            self.db.commit()
            return fila[0] if fila else None
        except psycopg2.Error:
            self.db.rollback()
            raise

    def jugador(self, nombre: str) -> str:
        """Crea una cuenta con su perfil y devuelve su id."""
        (quien,), = self.raiz('insert into auth.users(id) values (gen_random_uuid()) returning id::text')
        self.como(quien, 'insert into perfiles(id, nick) values (auth.uid(), %s)', nombre)
        return quien

    def juega(self, jugador: str, juego: str, puntos: int, talento: str | None = SIN_TALENTO) -> dict:
        """Una partida completa. Con ``talento=None`` registra como las páginas de antes, sin decir el talento."""
        sesion = self.como(jugador, 'select iniciar_juego(%s)', juego)
        self.raiz('update juegos_sesiones set inicio = now() - %s where id = %%s' % UN_MINUTO_JUGADO, sesion)
        if talento is None:
            return self.como(jugador, 'select registrar_record(%s, %s)', sesion, puntos)
        return self.como(jugador, 'select registrar_record(%s, %s, %s)', sesion, puntos, talento)

    def marcas(self, tabla: str, jugador: str, juego: str) -> dict:
        """Las marcas de un jugador en un juego: {talento: puntos}."""
        return dict(self.raiz('select talento, puntos from %s where jugador = %%s and juego = %%s' % tabla, jugador, juego))

    def vacia(self) -> None:
        """Quita cuentas, marcas y retos: cada prueba arma su propio escenario, con lo social encendido."""
        self.raiz('truncate public.perfiles, public.admins cascade')
        self.raiz('delete from auth.users')
        self.enciende_lo_social()

    def enciende_lo_social(self) -> None:
        """Clubes, trueques, retos y metas salen en pausa de fábrica (v32.0): aquí, como si JROV ya los hubiera encendido."""
        (hay_centro,), = self.raiz("select to_regclass('public.centro_ajustes') is not null")
        if hay_centro:                          # una base de antes de la v27.1.2 no tiene Centro de mando
            self.raiz("""insert into centro_ajustes(clave, valor) values ('apagados', '[]')
                         on conflict (clave) do update set valor = excluded.valor""")
