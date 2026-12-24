"""Paquetes 1 a 3 de JROV (24-dic-2026): cruza cada archivo entregado con el id de su ficha.
Uso: python3 mapa.py <carpeta con p01 p02 p03> <carpeta listas/ del ZIP de fichas>  → escribe mapa.json junto a este archivo."""
import csv, json, os, sys, unicodedata, re
def nz(t):
    t = ''.join(ch for ch in unicodedata.normalize('NFD', t.lower()) if unicodedata.category(ch) != 'Mn')
    return re.sub(r'[^a-z0-9]+', ' ', t).strip()
# nombres de archivo que no son el nombre exacto de la ficha
MANUAL = {'sombrero de mago paquete 01': 'mago', 'fuente del reloj y rio': 'int-isla-fuente-del-reloj', 'muelle de pesca': 'int-isla-rio',
          'capitulo 3 las estrellas que se': 'mis-cap-3'}
def main(arte, listas):
    out = {}
    for k in ('01', '02', '03'):
        rows = list(csv.DictReader(open(os.path.join(listas, 'Mitopia-paquete-%s.csv' % k), encoding='utf-8-sig')))
        por = {nz(r['nombre']): r for r in rows}; ids = {r['id']: r for r in rows}
        usados = set()
        for f in sorted(os.listdir(os.path.join(arte, 'p' + k))):
            n = nz(os.path.splitext(f)[0])
            r = ids.get(MANUAL.get(n)) or por.get(n)
            assert r, (k, f, n)
            assert r['id'] not in usados, r['id']; usados.add(r['id'])
            out[r['id']] = dict(paq=int(k), archivo='p%s/%s' % (k, f), nombre=r['nombre'], bloque=r['bloque'], detalle=r['detalle'], desc=r['descripción'])
        falt = [r['id'] for r in rows if r['id'] not in usados]
        print('paquete', k, len(usados), 'de', len(rows), 'faltan', falt)
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mapa.json'), 'w'), ensure_ascii=False, indent=1)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
