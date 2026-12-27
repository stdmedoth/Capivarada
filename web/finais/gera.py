import random,sys,chess,chess.engine,json,time
sys.path.insert(0,'/tmp'); from cf import eng,san,sc,TB
import chess.syzygy
F='abcdefgh'
def S(files='abcdefgh',ranks='12345678'): return [f+r for f in files for r in ranks]
A=S(); P=S(ranks='234567')
def near(sq,d,lo=1): 
    k=chess.parse_square(sq); return [chess.square_name(x) for x in chess.SQUARES if lo<=chess.square_distance(x,k)<=d]
def up(p,n=1): return p[0]+str(int(p[1])+n)
r=random.choice
# cada tema devolve lista de (letra,casa)
def corr():
    a,b=random.sample(F,2)
    if abs(F.index(a)-F.index(b))<2: return None
    return [('K',r(A)),('P',a+r('23456')),('k',r(A)),('p',b+r('34567'))]
def kpkp():
    f=r('bcdefg'); k=int(r('3456')); p=f+str(k); return [('K',r(near(p,4))),('P',p),('k',r(near(up(p),4))),('p',up(p))]
def luct():
    k=r(['a8']); return [('K','a8'),('P','a7'),('R',r(S('cdefgh','12345'))),('k',r(S('cdefg','678'))),('r','b'+r('12'))]
def t7():
    p=r(['a7','a7','a6']); return [('K',r(S('bcdefgh','23456'))),('R','a8'),('P',p),('k',r(S('fgh','67'))),('r',r(['a1','a2','a3']) if random.random()<.6 else r(S('bcdefg','6')))]
def t45():
    p=r('bcdefg')+r('45'); return [('K',r(near(p,1))),('P',p),('R',r(S(F,'12'))),('k',r(near(p,4,2))),('r',r(S(F,'8')))]
def boc3():
    f=r('bcdef'); g=chr(ord(f)+1); k=r('56'); c=random.random()<.5
    lig=[x for x in A if (chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2]; esc=[x for x in A if x not in lig]
    if c: lig,esc=esc,lig
    return [('K',r(near(f+k,2))),('P',f+k),('P',g+k),('B',r(lig)),('k',r(near(f+str(int(k)+1),2))),('b',r(esc))]
FORT=[[('K',0),('P','g5'),('P','h6'),('B',1),('k','h8'),('p','h7')],[('K',0),('P','g6'),('B',1),('k','g8'),('p','g7')],[('K',0),('P','b6'),('B',1),('k','b8'),('p','b7')],[('K',0),('P','h6'),('B',1),('k','g8'),('p','h7')],[('K',0),('P','a6'),('B',1),('k','b8'),('p','a7')],[('K',0),('P','g5'),('P','h4'),('B',1),('k','g7'),('p','g6'),('p','h5')]]
def fort():
    return [(a,b if isinstance(b,str) and b not in(0,1) else r(S('bcdefg','3456')) if b==0 else r(A)) for a,b in r(FORT)]
def dt7(): return [('K',r(S('bcdefg','2345'))),('Q',r(A)),('k',r(['b2','b1','b3','a1'])),('p','a2')]
def db7(): return [('K',r(S('abcdefg','12345'))),('Q',r(A)),('k',r(['b2','b1','d2','d1','a1','b3'])),('p','c2')]
def bca():
    c=r([1,0]); lig=lambda x:(chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2
    return [('K','b6'),('B',r([x for x in A if lig(x)])),('N',r(S('abcdef','34567'))),('k',r(['b8','a8','c8']))]
def bcw():
    lig=lambda x:(chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2
    return [('K',r(S('ef','6'))),('B',r([x for x in A if lig(x)])),('N',r(S('defg','567'))),('k',r(['f8','g8','e8','h8']))]
def bcc():
    lig=lambda x:(chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2
    return [('K',r(S('cdef','345'))),('B',r([x for x in A if lig(x)])),('N',r(S('cdef','345'))),('k',r(S('cdef','567')))]
def flux():
    p=r('bcdefg')+r('34567'); return [('K',r(near(p,2))),('P',p),('R',r(A)),('k',r(near(p[0]+'8',4))),('r',r(A))]
def t2pp():
    f=r('defg'); g=chr(ord(f)+1); k=r('45'); a=r('ab'); q=r('234'); return [('K',r(near(f+k,1))),('P',f+k),('P',g+k),('R',r(S(F,'7123'))),('k',r(S('efgh','78'))),('r',r(S('abcdefgh','12345'))),('p',a+q)]
def phix():
    f=r('cdef'); k=r('56'); p=f+k; return [('K',r(near(p,1))),('P',p),('R',r(S(F,'78'))),('k',r(near(f+'8',1,0))),('r',r(A))]
def t21():
    f=r('efg'); g=chr(ord(f)+1); return [('K',r(S('efgh','3456'))),('P',f+r('45')),('P',g+r('45')),('R',r(S('abcd','67')+S(F,'7'))),('k',r(S('efgh','678'))),('r',r(S('abcd','12345'))),('p',r([g,f])+r('67'))]
def t32(): return [('K',r(S('efg','234'))),('P','f'+r('345')),('P','g'+r('345')),('P','h'+r('234')),('R',r(S('abcd','567'))),('k',r(S('fgh','678'))),('r',r(S('abcd','1234'))),('p','g'+r('67')),('p',r(['h5','h6','h7','f7']))]
def t43(): return [('K',r(S('efg','234'))),('P','e'+r('45')),('P','f'+r('34')),('P','g'+r('34')),('P','h'+r('34')),('R',r(S('abcd','567'))),('k',r(S('fg','78'))),('r',r(S('abcd','1234'))),('p','f7'),('p','g'+r('67')),('p','h'+r('567'))]
def bbp():
    f=r('bcdefg'); p=f+r('567'); kc=lambda x:(chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2; c=r([0,1]); L=[x for x in A if kc(x)==c]
    return [('K',r(near(p,2))),('P',p),('B',r(L)),('k',r(near(p,2))),('b',r(L))]
def bbpp():
    f=r('cdef'); kc=lambda x:(chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2; c=r([0,1]); L=[x for x in A if kc(x)==c]; g=r([x for x in F if abs(F.index(x)-F.index(f))>=2]); p=f+r('456')
    return [('K',r(near(p,1))),('P',p),('P',g+r('456')),('B',r(L)),('k',r(near(p,2))),('b',r(L))]
def dxt():
    f=r('bcdefg'); k=r('7765'); p=f+k; o=[]
    for d in(-1,1):
        i=F.index(f)+d
        if 0<=i<8: o.append(F[i]+str(int(k)-1))
    return [('K',r(S('bcdefg','23456'))),('Q',r(A)),('k',r(near(p,1))),('p',p),('r',r(o))]
def dpt(): return [('K',r(S('defgh','2345'))),('Q',r(A)),('P',r('fgh')+r('345')),('k',r(['g7','g8','h7'])),('p','f7'),('p','g'+r('67')),('r',r(['e6','f5','h5','h6','f6']))]
def pawnset(w,b): return [('P',x) for x in w]+[('p',x) for x in b]
KP=[(['f2','g3','h2'],['f7','g6','h7']),(['f4','g3','h4'],['f5','g6','h5']),(['f3','g4','h4'],['f6','g7','h6']),(['f2','g2','h2'],['f7','g7','h7'])]
def duasf():
    w,b=r(KP); o=r('ab'); return pawnset(w+[o+r('345')],b+([r('ab')+r('67')] if random.random()<.3 else []))+[('K',r(S('cdefg','2345'))),('k',r(S('cdefg','567')))]
def reipe():
    fs=random.sample('abcdefgh',r([3,4])); w=[];b=[]
    for f in fs:
        if random.random()<.85: w.append(f+r('2345'))
        if random.random()<.85: b.append(f+r('4567'))
    if not 5<=len(w)+len(b)<=8 or abs(len(w)-len(b))>0: return None
    return pawnset(w,b)+[('K',r(S('cdef','3456'))),('k',r(S('cdef','4567')))]
def gato():
    w,b=r(KP); x=r([(['a5'],['a6']),(['b5'],['b6']),(['a4','b5'],['a5','b6']),(['a5','b4'],['a6'])]); return pawnset(w+x[0],b+x[1])+[('K',r(S('cdef','345'))),('k',r(S('defg','678'))),('R',r(S('abcd','67'))),('r',r(S('abcdefgh','78')))]
def cava():
    w,b=r([(['b4','d4','f4','g3','h4'],['a6','b5','d5','f5','g6','h5']),(['a4','d4','f4','h4'],['a5','d5','f5','h5']),(['b4','d4','e5','g4'],['b5','d5','e6','g5']),(['a3','b4','d4','e5','h4'],['a6','b5','d5','e6','h5']),(['a4','f3','g4'],['a5','f6','g5'])])
    L=[x for x in A if (chess.square_file(chess.parse_square(x))+chess.square_rank(chess.parse_square(x)))%2]
    return pawnset(w,b)+[('K',r(S('bcdefg','3456'))),('N',r(S('bcdef','3456'))),('k',r(S('cdefg','678'))),('b',r(L))]
def reifo():
    w,b=r(KP); x=r([(['a4','b3'],['a5','b6']),(['a4','c4'],['a5','c5']),(['b4'],['b5']),(['a4'],['a5']),(['c4'],['c5'])]); return pawnset(w+x[0],b+x[1])+[('K',r(S('bcdefg','3456'))),('k',r(S('cdefgh','678')))]+r([[],[],[('R',r(A)),('r',r(A))]])
def damap():
    w,b=r([(['f2','g3','h4'],['f7','g6','h5']),(['f2','g2','h3'],['f7','g7','h6']),(['g3','h4'],['f7','g6','h5'])]); return pawnset(w+[r('abc')+r('567')],b)+[('K',r(['g2','h2','g1'])),('Q',r(A)),('k',r(['g7','h7','g8'])),('q',r(A))]
def domin():
    t=r([('B','n'),('B','n'),('N','b'),('B','b'),('N','n')]); e=S('ah')+S('bcdefg','18'); return [('K',r(S('bcdefg','3456'))),(t[0],r(S('bcdefg','234567'))),('P',r(P)),('k',r(S('cdefg','34567'))),(t[1],r(e))]+([('p',r(P))] if random.random()<.5 else [])
def tatf():
    t=r([['R','P'],['Q','q'],['N','P'],['R','P','P'],['B','P','P'],['Q','P']]); m=[(x,r(S('abcdefgh','567') if x=='P' else A)) for x in t]; o=r([['r'],['b'],['p','p'],['r','p'],['q'],['n','p']]); return m+[(x,r(S(F,'234') if x=='p' else A)) for x in o]+[('K',r(A)),('k',r(A))]
G={k:v for k,v in globals().items() if callable(v) and k not in('S','near','up','r','eng','san','sc')}
def monta(L,turn):
    if not L or len({s for _,s in L})<len(L): return None
    b=chess.Board(None)
    for p,s in L:
        if p in'Pp' and s[1] in'18': return None
        b.set_piece_at(chess.parse_square(s),chess.Piece.from_symbol(p))
    b.turn=turn
    return b if b.is_valid() and not b.is_check() and b.legal_moves.count()>2 else None
def quieto(b,pv,tema):
    b=b.copy(); eu=b.turn
    for i,m in enumerate(pv[:6]):
        c=b.piece_at(m.to_square)
        if c and (i==0 or c.piece_type!=chess.PAWN): return False
        b.push(m)
    return True
def acha(tema,alvo,n,T=600,rel=3,seed=1,mates=False,lim=.12,conf=1.2,wmin=500):
    random.seed(seed+hash(tema+alvo)%1000 if False else f'{seed}{tema}{alvo}'); E=eng(1,128); t0=time.time(); O=[]; vis=0
    while time.time()-t0<T and len(O)<n:
        b=monta(G[tema](),alvo=='win')
        if not b: continue
        vis+=1; I=E.analyse(b,chess.engine.Limit(time=lim),multipv=rel+1)
        v=[i['score'].pov(b.turn).score(mate_score=30000) for i in I]
        def ok(v): return v[0]>=wmin and (len(v)<=rel or v[rel]<wmin/2) if alvo=='win' else abs(v[0])<=25 and (len(v)<=rel or v[rel]<=-250)
        if not ok(v): continue
        m=I[0]['pv'][0]; c=b.piece_at(m.to_square)
        if c and c.piece_type!=chess.PAWN: continue
        if alvo=='win' and tema not in('tatf',) and (m.promotion): continue
        if tema not in('tatf','domin','corr') and not quieto(b,I[0]['pv'],tema): continue
        if v[0]>=30000-(3 if tema in('bca','dt7','db7') else 7): continue
        I=E.analyse(b,chess.engine.Limit(time=conf),multipv=rel+1); v=[i['score'].pov(b.turn).score(mate_score=30000) for i in I]
        if not ok(v): continue
        if any(sum(a!=z for a,z in zip(b.piece_map().items(),x.piece_map().items()))<2 for x in O): continue
        O.append(b); print(tema,alvo,'|',b.fen().split(' -')[0],'|',v,san(b,I[0]['pv'],12),flush=True)
    E.quit(); print('--',tema,alvo,len(O),'de',vis,round(time.time()-t0),flush=True)
if __name__=='__main__':
    for j in sys.argv[1].split(','):
        t,a,n,*x=j.split(':'); acha(t,a,int(n),T=float(x[0]) if x else 90,rel=int(x[1]) if len(x)>1 else 3,seed=int(x[2]) if len(x)>2 else 1)
