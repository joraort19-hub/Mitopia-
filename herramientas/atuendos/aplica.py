import json,subprocess,genera
E_,I_,NO,P=genera.todo('/root/w/mejoras/v249_arte')
json.dump({'N25':E_,'N25I':I_,'N25NO':NO,'N25P':P,'portal':genera.portal(E_,NO)},open('/root/w/mejoras/v249_datos.json','w'),ensure_ascii=False)
print(subprocess.run(['python3','/root/w/mejoras/v249.py'],capture_output=True,text=True))
