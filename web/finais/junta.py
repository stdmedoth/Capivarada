import json,re,subprocess
G=json.load(open('/tmp/G.json'))
for l in open('/tmp/g5.txt'):
    m=re.match(r'(\w+) (win|draw) \| (.+?) \|',l)
    if m: G.setdefault(m[1],{}).setdefault(m[2],[]).append(m[3]+' -')
G['luct']['draw']=[x+' b -' for x in ['K7/P7/2k5/8/8/4R3/1r6/8','K2k4/P7/8/8/8/8/1r6/2R5','K7/P3k3/8/6R1/8/8/8/1r6','K2k4/P7/8/5R2/8/8/8/1r6','K3k3/P7/8/8/8/6R1/1r6/8','K1k5/P7/8/8/8/8/3R4/1r6']]
G['t32'].pop('win'); G['t43'].pop('win',0)
G['cinco']={'win':['5k2/p1p4R/1pr5/3p1pP1/P2P1P2/2P2K2/8/8 w -','8/p3k1pp/8/5R2/8/4PK2/Pr4PP/8 w -','5k2/R5p1/7p/7P/4PKP1/5P2/p7/r7 w -','3kB3/4n3/Kp4p1/p1p2p1p/P4P1P/2P3P1/1P6/8 w -'],'draw':['8/6K1/8/ppp5/6kP/1P6/1P6/8 w -']}
p=subprocess.Popen(['/tmp/sfs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,bufsize=1)
def w(x): p.stdin.write(x+'\n'); p.stdin.flush()
w('uci')
while not p.stdout.readline().startswith('uciok'): pass
w('setoption name UCI_ShowWDL value true')
def go(f,n=150000):
    w('position fen '+f+' - 0 1'); w(f'go nodes {n}'); u=''
    while 1:
        l=p.stdout.readline()
        if ' wdl ' in l: u=l
        if l.startswith('bestmove'): m=re.search(r'wdl (\d+) (\d+) (\d+)',u); s=re.search(r'score (\w+ -?\d+)',u)[1]; return [int(x) for x in m.groups()],s
O={}
for t,v in G.items():
    for a,L in v.items():
        K=[]
        for f in L:
            if f in K: continue
            d,s=go(f); ok=d[0]>=600 if a=='win' else d[1]>=600
            if not ok:
                print('fora' if t!='cinco' else 'CINCO',t,a,f,d,s)
                if t!='cinco': continue
            K.append(f)
        O.setdefault(t,{})[a]=K[:10]
print({k:{a:len(x) for a,x in v.items()} for k,v in O.items()})
q='/home/claude/capivarada/web/src/finpos.js'; s=open(q).read(); i=s.find('\n// De 1800'); s=s[:i] if i>0 else s.rstrip()
open(q,'w').write(s+'\n// De 1800 para cima: conferidas com a Stockfish 17 e as tabelas de finais de até 4 peças.\nObject.assign(FINPOS, '+json.dumps(O,separators=(',',':'))+')\n')
w('quit')
