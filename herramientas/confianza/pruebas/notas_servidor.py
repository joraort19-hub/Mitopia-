"""Revisión del servidor · la nota de un regalo o de un trueque pasa por el mismo filtro que los muros y la Plaza.

Necesita lo mismo que ``borrar_servidor.py``.

Uso:  python3 notas_servidor.py
"""
import json
import unittest

from borrar_servidor import MANZANA, PAN, ConServidor, aplica_reglas, base_nueva

ESTAS_REGLAS = 'v27.5.2-notas.sql'
NO_PASAN = {'eres una idiota': 'palabras que no se permiten', 'marcame al 5512345678': 'Por tu seguridad',
            'mi correo es luna@correo.com': 'Por tu seguridad', 'mira www.pagina.com': 'Por tu seguridad'}


class LasNotas(ConServidor):
    def regala(self, nota: str | None) -> dict:
        return self.servidor.como(self.luna, 'select enviar_regalo(%s, %s, 1, %s)', self.sol, 'manzana', nota)

    def propone(self, nota: str | None) -> dict:
        return self.servidor.como(self.luna, 'select trueque_proponer(%s, %s, %s, %s)', self.sol, json.dumps(MANZANA), json.dumps(PAN), nota)

    def test_lo_que_no_se_permite_no_sale_ni_descuenta(self):
        for manda in (self.regala, self.propone):
            for nota, aviso in NO_PASAN.items():
                with self.subTest(manda=manda.__name__, nota=nota):
                    self.no_deja(aviso, manda, nota)
        self.assertEqual(self.tiene(self.luna, 'manzana'), 5)
        self.assertEqual(self.servidor.raiz('select nota from regalos union all select nota from trueques'), [])

    def test_una_nota_amable_llega_tal_cual(self):
        self.regala('¡Feliz cumpleaños, Sol!')
        self.propone('  Te   cambio <mi> manzana ')
        self.assertEqual(self.servidor.raiz('select nota from regalos'), [('¡Feliz cumpleaños, Sol!',)])
        self.assertEqual(self.servidor.raiz('select nota from trueques'), [('Te cambio mi manzana',)])

    def test_sin_nota_tambien_sale(self):
        for nota in ('', None, '   '):
            self.regala(nota)
        self.propone('')
        self.assertEqual(self.servidor.raiz('select count(*) from regalos'), [(3,)])


if __name__ == '__main__':
    base_nueva()
    aplica_reglas(ESTAS_REGLAS)             # se puede correr dos veces
    unittest.main(verbosity=1)
