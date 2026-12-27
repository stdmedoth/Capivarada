# Acha, para cada lição de finais de 1800 para cima, posições em que um só lance segura o resultado.
import re,sys,json,chess,chess.engine
sys.path.insert(0,'/tmp'); from cf import eng
R='/home/claude/capivarada/web/src/'
s=open(R+'teoria/finaisalto.js').read(); O=json.loads(re.search(r'Object.assign\(FINPOS, (\{.*\})\)',open(R+'finpos.js').read())[1]); E=eng(2); D={}
def unico(b,alvo):
    n=b.legal_moves.count()
    if n<4 or b.is_check() and n<4: return None
    I=E.analyse(b,chess.engine.Limit(time=.8),multipv=min(n,6)); v=[i['score'].pov(b.turn).score(mate_score=30000) for i in I]
    bom=(lambda x:x>=300) if alvo=='win' else (lambda x:abs(x)<=60); mau=(lambda x:x<=150) if alvo=='win' else (lambda x:x<=-250)
    if not bom(v[0]) or not all(mau(x) for x in v[1:]): return None
    m=I[0]['pv'][0]; er=[b.san(i['pv'][0]) for i in I[1:4]]
    return (b.san(m),er) if len(er)==3 else None
for k in('fin6','fin7','fin8','fin9'):
    t=re.search(r'\n'+k+r': String\.raw`(.*?)`',s,re.S)[1]; u=-1
    for bl in re.split(r'\n(?=## )',t.strip()):
        u+=1
        for j,les in enumerate(re.split(r'\n# ',bl)[1:]):
            L=[]; seen=set()
            def poe(b,alvo,c):
                f=b.fen()
                if f in seen: return
                seen.add(f); x=unico(b,alvo)
                if x: L.append([f,x[0],x[1],c if c and c[0]==x[0] else '',alvo])
            dem=None
            for l in les.split('\n'):
                if l.startswith('! '):
                    dem=chess.Board(l[2:].split(' | ')[1]); eu=dem.turn
                    if l.startswith('! O caminho') or 'Lasker' in l or 'recuo' in l or 'frente |' in l: pass
                elif l[:1] in '=?crt' and (len(l)<2 or l[1]==' '): dem=None
                elif dem is not None and ' | ' in l:
                    p,c=l.split(' | '); ms=p.split()
                    v=E.analyse(dem,chess.engine.Limit(time=.3))['score'].pov(eu).score(mate_score=30000); poe(dem.copy(),'win' if v>=250 else 'draw',(ms[0],c))
                    for m in ms: dem.push_san(m)
                elif l.startswith('! ')==False and l.startswith('t '): pass
            for tr in re.findall(r'^t (.+)$',les,re.M):
                for x in tr.split(' ; '):
                    tm,al,_=x.split(':')
                    for f in O[tm][al]: poe(chess.Board(f+' - 0 1'),al,None)
            D[f'{k}:{u}:{j}']=L; print(k,u,j,les.split(' | ')[0][:40],len(L),flush=True)
E.quit()
open(R+'banca/finunico.js','w').write('// Posições em que só um lance segura o resultado: [posição, lance, erros, comentário, alvo]. Gerado por finais/unico.py.\nexport const UNICO = '+json.dumps(D,separators=(',',':'),ensure_ascii=False)+'\n')
