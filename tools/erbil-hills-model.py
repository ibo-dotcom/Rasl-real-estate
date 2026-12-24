"""Erbil Hills for the world map, step 2: bends the brochure's plan onto the real roads and writes rasl/m3d/erbil-hills.gz
The brochure plan is slanted, so points known on both (junctions, cul-de-sacs, lakes) pull it onto OpenStreetMap.
Pairs: x,y in the 900 wide plan picture -> x,y in a 900 wide zoom 16 map picture centred on 36.232, 44.023 (2.355 m a pixel)."""
import sys,json,gzip,struct,base64,math,numpy as np,cv2
D=sys.argv[1];m=json.load(open(D+'/eh.json'));PX=2.355
P=[(577,469,458,547),(481,309,375,410),(539,369,420,474),(577,322,450,420),(499,680,412,655),(170,405,137,497),(210,440,175,544),(313,440,255,541),(420,450,345,543),(312,235,206,380),(297,197,165,300),(330,140,162,195),(680,117,553,128),(107,405,93,531),(245,205,150,312),
 (277,367,214,479),(425,265,306,378),(500,167,363,219),(420,211,281,287),(421,125,266,157),(588,147,452,193),(768,65,699,3),(795,100,712,82),(745,197,650,214),(703,242,569,356),(673,353,540,475),(410,466,315,554),(460,540,439,594),(262,562,249,620)]
P=np.array(P,float);A=P[:,:2];B=(P[:,2:]-[450,409])*PX
def tps(a,b,lam):
    U=lambda d:np.where(d>0,d*d*np.log(np.maximum(d,1e-9)),0);c=a.mean(0);s=a.std();a=(a-c)/s;n=len(a)
    K=U(np.linalg.norm(a[:,None]-a[None],axis=2))+lam*np.eye(n);Q=np.c_[np.ones(n),a];L=np.r_[np.c_[K,Q],np.c_[Q.T,np.zeros((3,3))]];w=np.linalg.solve(L,np.r_[b,np.zeros((3,2))])
    def f(q):
        q=(np.asarray(q,float)-c)/s;o=np.zeros_like(q)
        for i in range(0,len(q),200000):
            z=q[i:i+200000];o[i:i+200000]=U(np.linalg.norm(z[:,None]-a[None],axis=2))@w[:n]+np.c_[np.ones(len(z)),z]@w[n:]
        return o
    return f
F=tps(A,B,.12);G=tps(F(A),A,0)
print('misfit m',np.round(np.linalg.norm(F(A)-B,axis=1)).astype(int).tolist())
S=m['S'];K=900/1190
def site(q):q=np.asarray(q,float);return np.c_[(q[:,0]/S+595)*K,(q[:,1]/S+480-15)*K]   # metres in the 3D page -> plan picture
EDGE=np.array([(150,150),(200,128),(560,98),(596,40),(622,-32),(735,-45),(768,40),(752,105),(690,165),(655,235),(612,320),(596,410),(545,540),(490,548),(480,565),(470,592),(436,622),(432,652),(400,654),(402,618),(250,645),(243,622),(335,560),(170,557),(82,545),(84,470),(128,290)],float)
EDGE=(EDGE-[450,409])*PX
x0,z0=EDGE.min(0);x1,z1=EDGE.max(0);C=np.array([(x0+x1)/2,(z0+z1)/2])
# picture of the ground
W=2048;H=round(W*(z1-z0)/(x1-x0)/2)*2;src=cv2.imread(D+'/eh-ground.png');gx,gz=np.meshgrid(np.linspace(x0,x1,W//8+1),np.linspace(z0,z1,H//8+1));q=G(np.c_[gx.ravel(),gz.ravel()]).reshape(*gx.shape,2).astype('f4')*(4096/900)
q=cv2.resize(q,(W,H));q=q[...,:2];src=cv2.GaussianBlur(src,(0,0),.8);pic=cv2.remap(src,q[...,0],q[...,1],cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
ok,jpg=cv2.imencode('.jpg',pic,[1,84]);jpg=jpg.tobytes();cv2.imwrite(D+'/eh-warped.jpg',pic)
def inside(p):
    p=np.atleast_2d(p);c=np.zeros(len(p),bool);n=len(EDGE)
    for i in range(n):
        (a,b),(e,f)=EDGE[i],EDGE[i-1];s=(b>p[:,1])!=(f>p[:,1]);c^=s&(p[:,0]<(e-a)*(p[:,1]-b)/(f-b+1e-12)+a)
    return c
def clip(Q,ax,v,s):
    O=[]
    for i in range(len(Q)):
        a,d=Q[i],Q[(i+1)%len(Q)];A1=(a[ax]-v)*s>=0;D1=(d[ax]-v)*s>=0
        if A1:O.append(a)
        if A1!=D1:
            t=(v-a[ax])/(d[ax]-a[ax]);O.append((a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t))
    return O
def ears(Q):
    Q=[tuple(q) for q in Q if 1];Q=[q for i,q in enumerate(Q) if math.dist(q,Q[i-1])>1e-6];ar=sum(Q[i-1][0]*Q[i][1]-Q[i][0]*Q[i-1][1] for i in range(len(Q)))
    if ar<0:Q=Q[::-1]
    T=[];cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);g=0
    while len(Q)>3 and g<500:
        g+=1
        for i in range(len(Q)):
            a,b,c=Q[i-1],Q[i],Q[(i+1)%len(Q)]
            if cr(a,b,c)<1e-6 and abs(cr(a,b,c))>1e-6:continue
            if any(cr(a,b,p)>1e-9 and cr(b,c,p)>1e-9 and cr(c,a,p)>1e-9 for p in Q if p not in(a,b,c)):continue
            if cr(a,b,c)>1e-6:T.append((a,b,c))
            Q.pop(i);break
        else:break
    if len(Q)==3:T.append(tuple(Q))
    return T
V=[];Kk={};I0=[];I1=[]
def add(L,v):
    k=tuple(np.round(v,2));i=Kk.get(k)
    if i is None:i=Kk[k]=len(V);V.append(v)
    L.append(i)
for x in np.arange(math.floor(x0/60)*60,x1,60):
    s=clip(clip([tuple(e) for e in EDGE],0,x,1),0,x+60,-1)
    if len(s)<3:continue
    for z in np.arange(math.floor(z0/60)*60,z1,60):
        c=clip(clip(s,1,z,1),1,z+60,-1)
        if len(c)<3:continue
        for t in ears(c):
            for p in t[::-1]:add(I0,(p[0]-C[0],.1,p[1]-C[1],0,1,0,215,215,210,(p[0]-x0)/(x1-x0),1-(p[1]-z0)/(z1-z0)))
# houses and trees
top=0;cnt={}
def put(tri,nrm,col):
    global top
    top=max(top,tri[...,1].max())
    for t,n,c in zip(tri,nrm,col):
        for p in t:add(I1,(p[0]-C[0],max(0,p[1]),p[2]-C[1],*n,*c,0,0))
rgb=lambda c:np.minimum(255,np.round(np.clip(c,0,1)**(1/1.6)*200))
MESH={}
for k,v in m['T'].items():
    v=np.array(v).reshape(-1,3,10);p=v[:,:,:3];n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);L=np.linalg.norm(n,axis=1);mat=v[:,0,9].astype(int);hi=p[:,:,1].max(1)
    ok=(L>1.1)&(hi>.35)&(mat!=14)&~((n[:,1]<-.9*L)&(hi<9));cv=v[:,0,6:9].copy();cv[mat==2]=[.12,.17,.22];cv[mat==6]=[.10,.50,.62]
    MESH[k]=(p[ok],(n/np.maximum(L,1e-9)[:,None])[ok],cv[ok]);print(k,len(v),'->',ok.sum())
bad=0
for k,x,z,r,s,*t in m['N']:
    e=4.;f=F(site([(x,z),(x+e*math.sin(r),z+e*math.cos(r)),(x+e,z),(x,z+e)]))
    if not inside(f[0])[0]:bad+=1;continue
    d=f[1]-f[0];a=math.atan2(d[0],d[1]);u,w=f[2]-f[0],f[3]-f[0];ls=math.sqrt(abs(u[0]*w[1]-u[1]*w[0]))/e;s=s*min(1.15,max(.85,ls*.95));c,q=math.cos(a),math.sin(a)
    p,n,cv=MESH[k];o=np.stack([(p[...,0]*c+p[...,2]*q)*s+f[0][0],p[...,1]*s,(-p[...,0]*q+p[...,2]*c)*s+f[0][1]],-1);nn=np.stack([n[:,0]*c+n[:,2]*q,n[:,1],-n[:,0]*q+n[:,2]*c],-1)
    put(o,nn,rgb(cv*np.array(t)));cnt[k]=cnt.get(k,0)+1
def ring(k,r,y,ph=0):return [(math.cos(i/k*6.2832+ph)*r,y,math.sin(i/k*6.2832+ph)*r) for i in range(k)]
def cone(R,y,h):return [(R[(i+1)%len(R)],R[i],(0,h,0)) for i in range(len(R))]
def tree():
    a=ring(5,2.7,3.6);return cone(a,0,7.2)+[(a[i],a[(i+1)%5],(0,.8,0)) for i in range(5)]
def cyp():return cone(ring(4,1.1,.2),0,8)
def palm():
    o=[]
    for i in range(6):
        a=i/6*6.2832;b=.32;o.append(((0,7.2,0),(math.cos(a+b)*3.1,6.3,math.sin(a+b)*3.1),(math.cos(a-b)*3.1,6.3,math.sin(a-b)*3.1)))
    return o+[((.25,0,0),(-.2,0,.2),(0,7.1,0)),((-.2,0,-.2),(.25,0,0),(0,7.1,0))]
rng=np.random.default_rng(3)
for nm,mk,base in(('trees',tree,(.15,.30,.09)),('cyps',cyp,(.08,.20,.08)),('palms',palm,(.20,.33,.10))):
    M=np.array(mk(),float);L=m[nm];pos=F(site([(q[0],q[1]) for q in L]));ins=inside(pos);n=np.cross(M[:,1]-M[:,0],M[:,2]-M[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]
    if nm!='palms':cen=M.mean(1)-[0,3.6,0];fl=(n*cen).sum(1)<0;M[fl]=M[fl][:,::-1];n[fl]*=-1
    else:n[n[:,1]<0]*=-1
    for q,p,i in zip(L,pos,ins):
        if not i:continue
        s=(q[2] if len(q)>2 else 1)*1.05;v=rng.uniform(.8,1.25);col=np.tile(base,(len(M),1))*v*np.array([rng.uniform(.9,1.2),1,1])
        if nm=='palms':col[6:]=(.25,.18,.11)
        put(M*s+[p[0],0,p[1]],n,rgb(col));cnt[nm]=cnt.get(nm,0)+1
print(cnt,'outside',bad)
V=np.array(V);R=np.abs(V[:,:3]).max()*1.0001;vb=np.zeros(len(V),dtype=[('p','<i2',4),('n','i1',4),('c','u1',4),('u','<f2',2)]);vb['p'][:,:3]=np.round(V[:,:3]/R*32767);vb['n'][:,:3]=np.round(V[:,3:6]*127);vb['c'][:,:3]=V[:,6:9];vb['c'][:,3]=255;vb['u']=V[:,9:]
g=[{'k':0,'i':0,'n':len(I0)},{'k':-1,'i':len(I0),'n':len(I1)}];h=json.dumps({'R':R,'nv':len(V),'ni':len(I0)+len(I1),'g':g,'t':[[0,len(jpg)]]},separators=(',',':'));h+=' '*(-len(h)%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(I0+I1,'<u4').tobytes()+jpg,9);open('rasl/m3d/erbil-hills.gz','wb').write(out)
cs=20;gx=math.floor((x0-C[0])/cs);gz_=math.floor((z0-C[1])/cs);gw=math.ceil((x1-C[0])/cs)-gx;gh=math.ceil((z1-C[1])/cs)-gz_;bits=bytearray(math.ceil(gw*gh/8))
for z in range(gh):
    for x in range(gw):
        if inside(((gx+x+.5)*cs+C[0],(gz_+z+.5)*cs+C[1]))[0]:i=z*gw+x;bits[i>>3]|=128>>(i&7)
la=36.232-C[1]/110940;lo=44.023+C[0]/(111320*math.cos(math.radians(36.232)))
json.dump({'la':round(la,6),'lo':round(lo,6),'r':0,'s':1,'y':1,'a':1,'h':round(float(top)),'R':round(float(R)),'f':[44.022915,36.231979],'g':[cs,gx,gz_,gw,gh,base64.b64encode(bits).decode()]},open(D+'/eh-m3.json','w'),separators=(',',':'))
print('points',len(V),'triangles',(len(I0)+len(I1))//3,'file',len(out),'R',round(R),'height',top,'centre',la,lo,'picture',W,H,len(jpg))
