"""Genera supabase/v23.9-en-linea.sql a partir de v239.sql.in con las listas de comida (≤4,500 MP) y pinceles (≤40,000 MP) que da la rueda."""
import json,subprocess,pathlib,glob
W='/root/w/web/mitopia-web'
d=json.loads(subprocess.check_output(['node','-e','''global.window=global;global.self=global;global.document={};require(process.argv[1]);var M=global.MDAT;
console.log(JSON.stringify({com:Object.keys(M.com).filter(k=>M.com[k][5]<=4500),pin:Object.keys(M.pin).filter(k=>M.pin[k][1]<=4e4)}))''',glob.glob(W+'/datos.*.js')[0]]))
arr=lambda l:"array["+", ".join("'%s'"%x for x in l)+"]"
s=(pathlib.Path(__file__).parent/'v239.sql.in').read_text().replace('__COMS__',arr(d['com'])).replace('__PINS__',arr(d['pin']))
for out in ['/home/user/mitop-a/supabase/v23.9-en-linea.sql']: pathlib.Path(out).write_text(s)
print('sql',len(d['com']),len(d['pin']))
