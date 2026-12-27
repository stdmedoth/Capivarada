import re,sys,chess,chess.engine
sys.path.insert(0,'/tmp'); from cf import eng,san
T=float(sys.argv[2]) if len(sys.argv)>2 else .5; so=sys.argv[1].split(',')
s=open('/home/claude/capivarada/web/src/teoria/finaisalto.js').read(); E=eng(2)
C={}
def av(b,t=None):
    if b.is_checkmate(): return 30000*(1 if b.turn==0 else -1)
    if b.is_game_over(): return 0
    k=b.fen()
    if k not in C: C[k]=E.analyse(b,chess.engine.Limit(time=t or T))
    return C[k]['score'].white().score(mate_score=30000)
def cl(v): return 'win' if v>=250 else 'loss' if v<=-250 else 'draw' if abs(v)<=60 else '?'
for k in so:
    t=re.search(r'\n'+k+r': String\.raw`(.*?)`',s,re.S)[1]; les=''; dem=None
    for l in t.split('\n'):
        if l.startswith('# '): les=l[2:].split(' | ')[0]; dem=None; print('#',les)
        elif l.startswith('= '):
            dem=None; p=l[2:].split(' | ')
            if len(p)>1 and p[1].strip():
                b=chess.Board(p[1]); 
                if not b.is_valid(): print('  ILEGAL',l)
                v=av(b,2*T); r=cl(v)
                if len(p)<3 or p[2]!='-' and p[2]!=r: print('  RES?',p[0],p[2:],v,san(b,C[b.fen()]['pv'],8))
        elif l.startswith('! '):
            p=l[2:].split(' | '); dem=chess.Board(p[1]); v0=av(dem); tit=p[0]
            if not dem.is_valid(): print('  ILEGAL',l)
        elif l.startswith('? ['):
            f=l[3:l.index(']')]; b=chess.Board(f)
            if not b.is_valid() : print('  ILEGAL',l)
        elif dem is not None and re.match(r'^[KQRBNa-hO]',l) and ' | ' in l or dem is not None and re.match(r'^[KQRBNa-hO][^ ]*( [^ ]+)?$',l):
            for m in l.split(' | ')[0].split():
                b0=dem.copy()
                try: dem.push_san(m)
                except Exception as x: print('  LANCE?',tit,m,x,dem.fen()); dem=None; break
                v1=av(dem)
                if cl(v1)!=cl(v0): print('  MUDA',tit,'|',b0.fen(),m,v0,'->',v1,'| melhor',san(b0,C[b0.fen()]['pv'],8))
                v0=v1
        elif l=='' or l[0] in '?crt': dem=None if l[:1] in('?','c','r','t') else dem
E.quit()
