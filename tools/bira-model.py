"""Bira Twin Towers, Duhok, for the world map: two stepped towers on an L shaped podium, drawn after the brochure's own pictures.
Writes rasl/m3d/bira-towers.gz, the project's part of rasl/m3d/floors.json, and DIR/bira-m3.json (its line in naxsha.html).
Place: between the white warehouse and the side road, as the brochure's aerial pictures show it (site/r/06, 07); corners read off the satellite
picture. Turn: tower 1 runs along the side road, which agrees with the north arrow on the key plan within 3 degrees. Frame: x along tower 1 (key plan, left to right), z down the key plan, metres.
python3 tools/bira-model.py FLOORS.json DIR   (FLOORS.json: the storeys as drawn in rasl/bira/index.html; numpy)"""
import sys,json,gzip,struct,base64,math,numpy as np
SRC,D=sys.argv[1:3];LA,LO,ROT=36.855791,42.979211,65;K=3.4;FH=3.4
rng=np.random.default_rng(5);I=[];V=[];KEY={}
def vert(v):
    k=tuple(np.round(v,3));i=KEY.get(k)
    if i is None:i=KEY[k]=len(V);V.append(v)
    I.append(i)
def tri(a,b,c,n,col):
    if np.dot(np.cross(np.subtract(b,a),np.subtract(c,a)),n)<0:b,c=c,b
    for p in(a,b,c):vert((*p,*n,*col,0,0))
def quad(a,b,c,d,n,col):tri(a,b,c,n,col);tri(a,c,d,n,col)
def box(x0,x1,y0,y1,z0,z1,col,top=None,bottom=False):
    quad((x0,y0,z0),(x0,y1,z0),(x0,y1,z1),(x0,y0,z1),(-1,0,0),col);quad((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1),(1,0,0),col)
    quad((x0,y0,z0),(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(0,0,-1),col);quad((x0,y0,z1),(x0,y1,z1),(x1,y1,z1),(x1,y0,z1),(0,0,1),col)
    quad((x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1),(0,1,0),top or col)
    if bottom:quad((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(0,-1,0),col)
WHITE=(228,224,214);DARK=(62,57,52);GREEN=[(66,98,48),(78,112,54),(56,86,44)];GOLD=(226,176,104);RED=(214,52,62);LED=(250,240,218);STONE=(196,184,166);RAIL=(150,170,180)
GLASS=[(48,58,70),(58,70,84),(74,90,104),(96,112,122),(120,132,138),(176,146,104)]
TW={'1':(5.65*K,-4.31*K,1,43),'2':(-7.35*K,2.78*K,0,40)};L,W=12.2*K,8.2*K
def bx(t,u0,u1,v0,v1,y0,y1,col,**k):
    """a box in a tower's own measures: u along the long side 0..1, v across 0..1"""
    cx,cz,al,_=TW[t];a=sorted(((u0-.5)*L,(u1-.5)*L));b=sorted(((v0-.5)*W,(v1-.5)*W))
    X,Z=(a,b) if al else (b,a);box(cx+X[0],cx+X[1],y0,y1,cz+Z[0],cz+Z[1],col,**k)
def panes(t,u0,u1,v0,v1,y0,y1):
    cx,cz,al,_=TW[t]
    P=lambda u,v:(cx+(u-.5)*L,cz+(v-.5)*W) if al else (cx+(v-.5)*W,cz+(u-.5)*L)
    for a,b in(((u0,v0),(u1,v0)),((u0,v1),(u1,v1)),((u0,v0),(u0,v1)),((u1,v0),(u1,v1))):
        p,q=P(*a),P(*b);l=math.dist(p,q);n=max(2,round(l/2.6));out=np.subtract(np.add(p,q),np.multiply(2,P((u0+u1)/2,(v0+v1)/2)));nx,nz=(np.sign(out[0]),0) if abs(p[0]-q[0])<1e-6 else (0,np.sign(out[1]))
        for i in range(n):
            s=(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n);e=(p[0]+(q[0]-p[0])*(i+1)/n,p[1]+(q[1]-p[1])*(i+1)/n);c=DARK if rng.random()<.24 else GLASS[rng.choice(6,p=[.3,.25,.18,.12,.08,.07])]
            quad((s[0],y0,s[1]),(s[0],y1,s[1]),(e[0],y1,e[1]),(e[0],y0,e[1]),(nx,0,nz),c)
def bush(x,y,z,r):
    c=np.array(GREEN[rng.integers(3)])*rng.uniform(.85,1.2);n=7;lo=[(x+math.cos(i/n*6.2832)*r*.8,y+.3*r,z+math.sin(i/n*6.2832)*r*.8) for i in range(n)];hi=[(x+math.cos(i/n*6.2832+.4)*r,y+1.1*r,z+math.sin(i/n*6.2832+.4)*r) for i in range(n)];t=(x,y+1.9*r,z)
    for i in range(n):
        j=(i+1)%n;m=(math.cos((i+.5)/n*6.2832),0,math.sin((i+.5)/n*6.2832))
        tri(lo[i],lo[j],hi[j],m,c*.85);tri(lo[i],hi[j],hi[i],m,c*.92);tri(hi[i],hi[j],t,(m[0]*.6,.8,m[2]*.6),c*1.1)
def tree(x,z,s,y=0):box(x-.15*s,x+.15*s,y,y+2*s,z-.15*s,z+.15*s,(104,82,60));bush(x,y+1.5*s,z,1.7*s)
def palm(x,z,s):
    box(x-.16*s,x+.16*s,0,6*s,z-.16*s,z+.16*s,(150,118,80))
    for i in range(8):
        a=i/8*6.2832;c,q=math.cos(a),math.sin(a);w=.45*s;y=6*s
        for d in(1,-1):quad((x,y,z),(x+c*1.4*s-q*w,y+.7*s,z+q*1.4*s+c*w),(x+c*3*s,y-.6*s,z+q*3*s),(x+c*1.4*s+q*w,y+.7*s,z+q*1.4*s-c*w),(0,d,0),(70,104,52))
Y=lambda f:(f+1.2)*K
for t,(cx,cz,al,top) in TW.items():
    G=(25,26) if t=='1' else (23,24);R=(12,15) if t=='1' else (10,13)
    # podium with its light lines and roof garden
    w,d=((14.6,10.4) if al else (10.4,14.6));px,pz=(cx+.6*K,cz) if al else (cx,cz+.6*K);w*=K/2;d*=K/2
    for i in range(round(w*2/4)):
        for s in(-1,1):a=px-w+1.4+i*(2*w-2.8)/round(w*2/4);b=a+(2*w-2.8)/round(w*2/4);z=pz+s*(d-1.4);quad((a,0,z),(a,6,z),(b,6,z),(b,0,z),(0,0,s),GLASS[rng.integers(6)])
    for i in range(round(d*2/4)):
        for s in(-1,1):a=pz-d+1.4+i*(2*d-2.8)/round(d*2/4);b=a+(2*d-2.8)/round(d*2/4);x=px+s*(w-1.4);quad((x,0,a),(x,6,a),(x,6,b),(x,0,b),(s,0,0),GLASS[rng.integers(6)])
    box(px-w,px+w,6,9.3,pz-d,pz+d,(168,164,158),(86,114,58),True);box(px-w-.2,px+w+.2,5.8,6.1,pz-d-.2,pz+d+.2,LED);box(px-w-.2,px+w+.2,9.2,9.5,pz-d-.2,pz+d+.2,LED,(86,114,58))
    for i in range(34):
        a,b=rng.uniform(-w+1.5,w-1.5),rng.uniform(-d+1.5,d-1.5)
        if abs(px+a-cx)<(L if al else W)/2+.8 and abs(pz+b-cz)<(W if al else L)/2+.8:continue
        bush(px+a,9.3,pz+b,rng.uniform(1.1,1.9))
    bx(t,.02,.98,.02,.98,9,Y(2),DARK)
    for f in range(2,top+1):
        y=Y(f);e=1 if f<35 else .9 if f<38 else .82 if f<39 else .65;s=.02 if f>=35 else 0;g=f in G
        bx(t,0,e+.004,.36,.64,y,y+FH,DARK);panes(t,-.004,e+.008,.36,.64,y,y+FH);panes(t,.02,.60 if g else e-.04,.02+s,.98-s,y,y+FH)
        if f<39:
            bx(t,-.034,e+.034,-.05,1.05,y-.12,y+.24,WHITE,bottom=True)
            for v0,v1 in((-.047,-.043),(1.043,1.047)):bx(t,0,e,v0,v1,y+.24,y+1.2,RAIL)
            for i in range(5):
                a=rng.uniform(0,e-.16);b=a+rng.uniform(.07,.16);v=(1.028,1.062) if rng.random()<.5 else (-.062,-.028);bx(t,a,b,*v,y+.24,y+.85,GREEN[rng.integers(3)])
            for i in range(1,6):
                for v0,v1 in((-.03,.02),(.98,1.03)):bx(t,e*i/6,e*i/6+.008,v0,v1,y,y+FH,DARK)
        else:bx(t,-.003,e+.003,-.003,1.003,y-.1,y+.1,(84,80,76),bottom=True)
        if g and f==G[0]:
            for i in range(9):
                u,v=rng.uniform(.66,.96),rng.uniform(.06,.94);bush(*((cx+(u-.5)*L,y+.2,cz+(v-.5)*W) if al else (cx+(v-.5)*W,y+.2,cz+(u-.5)*L)),1.6)
    def ring(y,e,c):
        for a in((-.036,e+.036,-.054,-.05),(-.036,e+.036,1.05,1.054),(-.038,-.034,-.054,1.054),(e+.034,e+.038,-.054,1.054)):bx(t,*a,y-.2,y+.15,c)
    for f,c in((G[0],GOLD),(G[1]+1,GOLD),(R[0],RED),(R[1],RED),(35,LED)):ring(Y(f),1,c)
    ring(Y(38),.9,GOLD)
    for u0,u1,f,n in((.9,1,35,9),(.82,.9,38,8),(.67,.82,39,14)):
        if f>top:continue
        for i in range(n):
            u,v=rng.uniform(u0,u1),rng.uniform(.03,.97);bush(*((cx+(u-.5)*L,Y(f)+.2,cz+(v-.5)*W) if al else (cx+(v-.5)*W,Y(f)+.2,cz+(u-.5)*L)),rng.uniform(1.4,2))
    # sloped glass crown and mast
    y=Y(top+1);h=[4.4,2.0,1.6,3.6] if al else [3.0,1.4,2.6,1.2];P=lambda u,v:(cx+(u-.5)*L,cz+(v-.5)*W) if al else (cx+(v-.5)*W,cz+(u-.5)*L)
    C=[P(0,0),P(.65,0),P(.65,1),P(0,1)];hh=[q*K+1 for q in h];m=np.mean(C,0)
    for i in range(4):
        j=(i+1)%4;a,b=C[i],C[j];o=np.subtract(np.add(a,b),2*m);n=(np.sign(o[0]),0,0) if abs(a[0]-b[0])<1e-6 else (0,0,np.sign(o[1]))
        quad((a[0],y,a[1]),(a[0],y+hh[i],a[1]),(b[0],y+hh[j],b[1]),(b[0],y,b[1]),n,[(112,142,164),(126,156,176)][i%2])
    c=[(C[i][0],y+hh[i],C[i][1]) for i in range(4)];quad(*c,(0,1,0),(150,176,192));q=P(.32,.5);box(q[0]-.15,q[0]+.15,y+5,y+24,q[1]-.15,q[1]+.15,(80,82,88))
top=max(v[1] for v in V)
# paved plaza between the two arms, pools, palms
def slab(P,y,col):
    c=np.mean(P,0)
    for i,a in enumerate(P):b=P[(i+1)%len(P)];tri((c[0],y,c[1]),(a[0],y,a[1]),(b[0],y,b[1]),(0,1,0),col)
slab([(-42.2, -30.5), (44.7, -30.4), (50.2, 2.2), (-42.8, 53.0), (-51.6, 40.6)],.5,(200,190,172))
for x,z,w in((26,9,4),(14,14,4.4),(3,22,3.4)):
    n=16;slab([(x+math.cos(i/n*6.2832)*(w+.7),z+math.sin(i/n*6.2832)*(w+.7)) for i in range(n)],.75,(226,220,208));slab([(x+math.cos(i/n*6.2832)*w,z+math.sin(i/n*6.2832)*w) for i in range(n)],.85,(72,158,184))
for x,z in((20,6),(4,12),(8,20),(20,16),(0,29),(33,8),(38,4),(8,8)):palm(x,z,1)
for x,z in [(43.0, 4.6), (35.9, 8.5), (28.7, 12.4), (21.6, 16.3), (14.4, 20.2), (7.3, 24.1), (0.1, 28.1), (-7.0, 32.0), (-14.2, 35.9), (-21.3, 39.8), (-28.5, 43.7), (-35.6, 47.6)]:tree(x,z,1.1)
A=np.array(V,float);R=np.abs(A[:,:3]).max()*1.0001;vb=np.zeros(len(A),dtype=[('p','<i2',4),('n','i1',4),('c','u1',4),('u','<f2',2)]);vb['p'][:,:3]=np.round(A[:,:3]/R*32767);vb['n'][:,:3]=np.round(np.clip(A[:,3:6],-1,1)*127);vb['c'][:,:3]=np.clip(A[:,6:9],0,255);vb['c'][:,3]=255
h=json.dumps({'R':R,'nv':len(A),'ni':len(I),'g':[{'k':-1,'i':0,'n':len(I)}],'t':[]},separators=(',',':'));h+=' '*(-len(h)%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(I,'<u4').tobytes(),9);open('rasl/m3d/bira-towers.gz','wb').write(out)
cs=8;g0=-8;gw=16;bits=bytearray(gw*gw//8);r=math.radians(ROT)
for j in range(gw):
    for i in range(gw):
        e,s=(g0+i+.5)*cs,(g0+j+.5)*cs;x=math.cos(r)*e+math.sin(r)*s;z=-math.sin(r)*e+math.cos(r)*s
        if -50<x<52 and -38<z<46:k=j*gw+i;bits[k>>3]|=128>>(k&7)
json.dump({'la':LA,'lo':LO,'r':ROT,'s':1,'y':1,'a':1,'h':round(top),'R':60,'f':[LO,LA],'g':[cs,g0,g0,gw,gw,base64.b64encode(bits).decode()]},open(D+'/bira-m3.json','w'),separators=(',',':'))
# storeys and flats, as the project's own 3D page draws them
S={};FT=[]
for t,(cx,cz,al,tp) in TW.items():
    run=[];
    for f in range(2,tp+1):
        o=[]
        for q in json.load(open(SRC))[f'{t}-{f}']:
            a=((q['u']-.5)*L+.25,(q['u']+q['w']-.5)*L-.25);b=((q['v']-.5)*W+.25,(q['v']+q['h']-.5)*W-.25);X,Z=(a,b) if al else (b,a)
            u={'n':str(q['n']),'r':q['r'],'a':q['a'],'p':q['p'],'c':'USD','b':[[round(X[0],2),round(Z[0],2)],[round(X[0],2),round(Z[1],2)],[round(X[1],2),round(Z[1],2)],[round(X[1],2),round(Z[0],2)]]}
            if q.get('d'):u['d']=q['d'];u['m']=q['m']
            o.append(u)
        k=next((k for k in S if k[0]==t and S[k]==o),None)
        if k is None:k=f'{t}{f}';S[k]=o
        if run and run[-1][2]==k:run[-1][1]=f
        else:run.append([f,f,k])
    FT.append({'i':t,'m':[1,0,0,1,round(cx,2),round(cz,2)],'y':round(Y(2),2),'h':FH,'f':[2,tp],'w':[round((L if al else W)/2+1,2),round((W if al else L)/2+1,2)],'s':run})
F=json.load(open('rasl/m3d/floors.json'));F['bira-towers']={'T':FT,'S':S};open('rasl/m3d/floors.json','w').write(json.dumps(F,ensure_ascii=False,separators=(',',':')))
print('points',len(A),'triangles',len(I)//3,'file',len(out),'R',round(R),'top',round(top),'sets',len(S))
