# Junta /tmp/fatos-*.json em src/aber/fatos.js, só com o que a tela usa.
import json,glob
O={}
for p in glob.glob('/tmp/fatos-?.json'): O.update(json.load(open(p)))
open('src/aber/fatos.js','w').write('// Gerado por aberturas/fatos.py. b: lance certo no lugar do erro. v e f: vantagem de quem castiga, na hora e no fim. p: o golpe já era ameaça. t: [ameaça, ganho, xeque]. q: trocas até a poeira baixar. s e r: depois do lance certo.\nexport const FATOS = '+json.dumps({k:{a:b for a,b in v.items() if a!='a'} for k,v in sorted(O.items())},separators=(',',':')).replace('},"','},\n"')+'\n'); print(len(O))
