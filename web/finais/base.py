import sys,chess,chess.engine,chess.syzygy,re
TB=chess.syzygy.open_tablebase('/tmp/tb')
def pos(s):
    s=s.strip()
    if s.count('/')>3: return chess.Board(s if len(s.split())>3 else s+' - - 0 1')
    m=re.match(r'^(.*?)\s*/\s*(.*?)\s+([wb])$',s); b=chess.Board(None)
    for L,c in((m[1],1),(m[2],0)):
        for p in L.split():
            sq=chess.parse_square(p[1:]); assert not b.piece_at(sq),'casa repetida '+s; b.set_piece_at(sq,chess.Piece.from_symbol(p[0] if c else p[0].lower()))
    b.turn=m[3]=='w'; assert b.is_valid(),('ilegal',s,b.status()); return b
def eng(th=1,h=256):
    e=chess.engine.SimpleEngine.popen_uci('/tmp/sfn/sf'); e.configure({'SyzygyPath':'/tmp/tb','Hash':h,'Threads':th}); return e
def san(b,pv,n):
    b=b.copy(); o=[]
    for m in pv[:n]: o.append(b.san(m)); b.push(m)
    return ' '.join(o)
def sc(i,c): 
    s=i['score'].pov(c); return f"#{s.mate()}" if s.is_mate() else str(s.score())
if __name__=='__main__':
    T=float(sys.argv[2]) if len(sys.argv)>2 else 1.5; mp=int(sys.argv[3]) if len(sys.argv)>3 else 2; n=int(sys.argv[4]) if len(sys.argv)>4 else 14
    E=eng(2)
    for l in open(sys.argv[1]):
        l=l.strip()
        if not l: continue
        P=[x.strip() for x in l.split('|')]; 
        try: b=pos(P[1])
        except Exception as x: print('!!',P[0],x); continue
        if len(P)>2 and P[2]:
            for m in P[2].split(): b.push_san(m)
        R=E.analyse(b,chess.engine.Limit(time=T),multipv=mp); print('##',P[0],'|',P[1],'|',b.fen().split(' -')[0]); 
        for i in R: print('   ',sc(i,b.turn),'d',i['depth'],san(b,i['pv'],n))
    E.quit()
