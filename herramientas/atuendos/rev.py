# rev.py especies cols salida [tam]  · cols = nombres separados por coma (ver COLS)
import sys,json,subprocess
COLS={
 'nada':{},
 'paja':{"cabeza":"o24_sombrero_de_paja"},'corona':{"cabeza":"o24_corona_real"},'mago':{"cabeza":"mago"},'flores':{"cabeza":"flores"},'copa':{"cabeza":"o24_sombrero_de_copa_jardin_secret"},
 'diadema':{"cabeza":"o24_diadema_de_estrellas"},'peineta':{"cabeza":"o24_peineta_floral"},'dragon':{"cabeza":"o24_corona_de_dragon_ancestral"},
 'gafas':{"cara":"o24_gafas_de_aviador"},'mascara':{"cara":"o24_mascara_festiva"},'monoc':{"cara":"o24_monoculo_de_cuarzo_rosa"},
 'medallon':{"cuello":"o24_medallon_solar"},'bufanda':{"cuello":"o24_bufanda_de_nube_con_arcoiris"},'collar':{"cuello":"o24_collar_constelacion_de_la_espe"},'corazon':{"cuello":"o24_amuleto_del_corazon_sagrado"},
 'mochila':{"espalda":"e24_corazon_cielo"},'capa':{"espalda":"r_capaaurora_coralino"},'capah':{"espalda":"capa"},'alas':{"espalda":"hada"},'concha':{"espalda":"caparazon"},
 'cetro':{"mano":"o24_cetro_del_soberano_solar"},'huevo':{"mano":"o24_huevo_de_fenix_dorado"},'espada':{"mano":"o24_espada_de_cristal_sagrado"},
 'botas':{"pies":"o24_botas_de_viajero"},'charco':{"pies":"o24_botas_de_charco_saltarin"},
 'todo':{"cabeza":"mago","cara":"o24_gafas_del_visionario_astral","cuello":"o24_collar_constelacion_de_la_espe","espalda":"hada","mano":"o24_espada_de_cristal_sagrado","pies":"o24_botas_de_charco_saltarin"},
 'todo2':{"cabeza":"o24_corona_real","cara":"o24_monoculo_de_cuarzo_rosa","cuello":"o24_medallon_solar","espalda":"e24_corazon_cielo","mano":"o24_cetro_del_soberano_solar","pies":"o24_botas_de_viajero"},
}
def junta(names):
    out=[]
    for n in names.split(','):
        acc={}; pin=None
        for part in n.split('+'):
            if part.startswith('@'): pin=part[1:]
            else: acc.update(COLS[part])
        out.append([n,acc,pin])
    return out
if __name__=='__main__':
    sps,cols,dest=sys.argv[1:4]; tam=sys.argv[4] if len(sys.argv)>4 else '330'
    subprocess.run(['python3','/root/w/atu/hoja.py',sps,json.dumps(junta(cols)),dest,tam])
