# Fatos que só a engine sabe sobre cada golpe: o que era certo, a ameaça escondida, como acabam as trocas.
# Uso: python3 fatos.py parte partes  (lê /tmp/linhas.json, grava /tmp/fatos-N.json)
import sys,json,chess,chess.engine
P,N=int(sys.argv[1]),int(sys.argv[2]); L=json.load(open('/tmp/linhas.json'))[P::N]
E=chess.engine.SimpleEngine.popen_uci('/tmp/sfn/sf'); E.configure({'Hash':96}); M={}
def ev(b,n=45000):
    k=b.epd()+str(n)
    if k not in M:
        if b.is_checkmate(): M[k]=(-30000,None,[])
        elif b.is_game_over(): M[k]=(0,None,[])
        else:
            I=E.analyse(b,chess.engine.Limit(nodes=n)); M[k]=(I['score'].pov(b.turn).score(mate_score=30000),I['pv'][0],I['pv'])
    return M[k]
def nulo(b):
    if b.is_check(): return None
    x=b.copy(); x.push(chess.Move.null()); 
    return x if x.is_valid() else None
O={}
for l in L:
    M.clear(); b=chess.Board(); [b.push_san(s) for s in l['m'][:l['i']]]
    erro=l['m'][l['i']] if l['t']=='x' else l['e']; R=l['m'][l['i']+1:] if l['t']=='x' else l['c']; f={}
    v0,m0,_=ev(b); f['a']=v0                                   # quem erra, antes do erro
    f['b']=b.san(m0)
    d=b.copy(); d.push_san(erro); v1=-ev(d)[0]; f['v']=-v1     # vantagem de quem castiga
    try: gm=d.parse_san(R[0])
    except Exception as x: print('RUIM',l['id'],x); continue
    n=nulo(b)                                                   # o golpe já estava ameaçado?
    if n and gm in n.legal_moves:
        y=n.copy(); y.push(gm); w=-ev(y)[0]
        if w>=150 and w-(-v0)>=130: f['p']=1
    g=d.copy(); g.push(gm); vg=-ev(g)[0]; n=nulo(g)
    if n:
        w,t,pv=ev(n)
        if t and (w>=29000 or w-vg>=130): f['t']=[n.san(t),'mate' if w>=29000 else w-vg,1 if n.gives_check(t) else 0]
    z=d.copy(); [z.push_san(s) for s in R]; q=[]
    for _ in range(8):                                          # até a poeira baixar
        if z.is_game_over(): break
        v,m,_p=ev(z,30000); c=z.is_capture(m)
        if not c and not z.is_check(): break
        q.append(z.san(m)); z.push(m)
    if q: f['q']=q
    f['f']=0 if z.is_game_over() else ev(z)[0]*(1 if z.turn==d.turn else -1)
    if l['t']=='e':
        s=b.copy(); s.push_san(l['m'][l['i']]); f['s']=ev(s)[0]*-1
        try: sm=s.parse_san(R[0])
        except Exception: sm=None
        if sm: y=s.copy(); y.push(sm); w,r,_p=ev(y); f['r']=[w,y.san(r) if r else '']
    O[l['id']]=f
    if len(O)%50==0: print(len(O),flush=True)
json.dump(O,open(f'/tmp/fatos-{P}.json','w')); E.quit(); print('fim')
