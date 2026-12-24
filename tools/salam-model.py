"""Salam Residences for the world map: four 32 storey towers round a garden, drawn after the developer's own aerial picture
(B and A face the butterfly park, C stands behind B, D behind A). Writes rasl/m3d/salam-residences.gz and the project's part of rasl/m3d/floors.json.
Plot corners read off the satellite picture. The place of each flat inside its storey is not published: flats are laid out by area, in number order.
Run from the top of the repository: python3 tools/salam-model.py DIR   (numpy, pillow)"""
import sys,json,gzip,struct,base64,math,io,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=sys.argv[1];LA,LO,ROT=36.216311,43.991419,-27.5;Y0,FH,NF=6.0,3.2,32;HALF=66
rng=np.random.default_rng(7);I1=[];V=[];KEY={}
def vert(L,v):
    k=tuple(np.round(v,3));i=KEY.get(k)
    if i is None:i=KEY[k]=len(V);V.append(v)
    L.append(i)
def tri(a,b,c,n,col):
    N=np.cross(np.subtract(b,a),np.subtract(c,a))
    if np.dot(N,n)<0:b,c=c,b
    for p in(a,b,c):vert(I1,(*p,*n,*col,0,0))
def quad(a,b,c,d,n,col):tri(a,b,c,n,col);tri(a,c,d,n,col)
def box(x0,x1,y0,y1,z0,z1,col,top=None,bottom=False):
    quad((x0,y0,z0),(x0,y1,z0),(x0,y1,z1),(x0,y0,z1),(-1,0,0),col);quad((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1),(1,0,0),col)
    quad((x0,y0,z0),(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(0,0,-1),col);quad((x0,y0,z1),(x0,y1,z1),(x1,y1,z1),(x1,y0,z1),(0,0,1),col)
    quad((x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1),(0,1,0),top or col)
    if bottom:quad((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(0,-1,0),col)
def rr(x0,x1,z0,z1,r,k=4):
    o=[]
    for cx,cz,a in((x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)):
        for i in range(k+1):t=math.radians(a+90*i/k);o.append((cx+r*math.cos(t),cz+r*math.sin(t)))
    return o
def wall(P,y0,y1,col):
    for i,a in enumerate(P):
        b=P[(i+1)%len(P)];dx,dz=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dz)
        if l<1e-6:continue
        quad((a[0],y0,a[1]),(a[0],y1,a[1]),(b[0],y1,b[1]),(b[0],y0,b[1]),(dz/l,0,-dx/l),col)
def cap(P,y,col,up=1):
    c=np.mean(P,0)
    for i,a in enumerate(P):b=P[(i+1)%len(P)];tri((c[0],y,c[1]),(a[0],y,a[1]),(b[0],y,b[1]),(0,up,0),col)
WHITE=(236,234,229);SHADE=(196,196,194);GLASS=[(52,64,78),(44,55,69),(62,77,92),(70,88,104),(96,112,122),(150,132,104)];STONE=(190,164,128);DARK=(70,72,76)
TOP=Y0+FH*NF
def tower(x0,x1,z0,z1,west,gap):
    """west: the long front looks at the park; gap: +1/-1, the end where the two fronts meet"""
    # ground floor: shops behind stone piers
    wall([(x0-.6,z0-.6),(x0-.6,z1+.6),(x1+.6,z1+.6),(x1+.6,z0-.6)][::-1],0,Y0-1,(64,74,84));box(x0-1.6,x1+1.6,Y0-1.1,Y0,z0-1.6,z1+1.6,STONE)
    for z in np.arange(z0,z1+.1,(z1-z0)/round((z1-z0)/5.5)):
        for x in(x0-1.4,x1+.6):box(x,x+.8,0,Y0-1,z-.5,z+.5,STONE)
    for x in np.arange(x0,x1+.1,(x1-x0)/round((x1-x0)/5.5)):
        for z in(z0-1.4,z1+.6):box(x-.5,x+.5,0,Y0-1,z,z+.8,STONE)
    slab=rr(x0-1.7,x1+1.7,z0-1.7,z1+1.7,2.6);per=[((x0,z0),(x0,z1),(-1,0,0)),((x1,z0),(x1,z1),(1,0,0)),((x0,z0),(x1,z0),(0,0,-1)),((x0,z1),(x1,z1),(0,0,1))]
    for f in range(NF):
        y=Y0+f*FH
        for a,b,n in per:
            L=math.dist(a,b);k=round(L/3.7)
            for i in range(k):
                p=[a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k];q=[a[0]+(b[0]-a[0])*(i+1)/k,a[1]+(b[1]-a[1])*(i+1)/k];c=GLASS[rng.choice(6,p=[.27,.25,.2,.14,.09,.05])]
                quad((p[0],y,p[1]),(p[0],y+FH,p[1]),(q[0],y+FH,q[1]),(q[0],y,q[1]),n,c)
        # the white band of the balconies, darker inside the slanted part of the front
        wall(slab,y-.25,y+.95,WHITE);cap(slab,y+.02,(150,146,140));cap(slab,y-.25,(170,168,164),-1)
        if west:
            L=z1-z0;w=L*(.16+.34*f/NF);e=z1-9 if gap>0 else z0+9;s=-1 if gap>0 else 1;x=x0-1.74
            quad((x,y+.12,e),(x,y+.9,e),(x,y+.9,e+s*w),(x,y+.12,e+s*w),(-1,0,0),(92,98,106))
    # party walls between the balconies, full height
    for a,b,n in per:
        L=math.dist(a,b);k=max(2,round(L/11))
        for i in range(1,k):
            p=(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k);ex=(p[0]+n[0]*1.45,p[1]+n[2]*1.45)
            box(min(p[0],ex[0])-(.12 if n[0]==0 else 0),max(p[0],ex[0])+(.12 if n[0]==0 else 0),Y0,TOP,min(p[1],ex[1])-(.12 if n[2]==0 else 0),max(p[1],ex[1])+(.12 if n[2]==0 else 0),SHADE)
    # roof: a white screen round the end corner, plant room, louvres
    cap(slab,TOP,(206,203,197));wall(slab,TOP-.3,TOP+1.3,WHITE);inn=rr(x0-1.3,x1+1.3,z0-1.3,z1+1.3,2.3);wall(inn[::-1],TOP,TOP+1.3,SHADE)
    mx,mz=(x0+x1)/2,(z0+z1)/2;box(mx-5,mx+5,TOP,TOP+5.5,mz-7,mz+7,(226,223,217),(190,188,184))
    if west:
        far=z0-1.7 if gap>0 else z1+1.7;s=1 if gap>0 else -1;a,b=sorted((far,far+s*17));box(x0-1.9,x0-1.3,TOP-.4,TOP+5.2,a,b,WHITE);a2,b2=sorted((far,far+s*.6));box(x0-1.9,x1+1.7,TOP-.4,TOP+5.2,a2,b2,WHITE)
        for z in np.arange(min(far+s*18,far+s*44),max(far+s*18,far+s*44),2.2):box(x0-1.5,x0+7,TOP+3.4,TOP+3.8,z,z+.5,WHITE)
        # the tall white blade and the strip of glass beside the gap
        e=z1 if gap>0 else z0;a,b=sorted((e+gap*.6,e-gap*2.2));box(x0-4,x0+9,0,TOP+6.5,a,b,WHITE);a,b=sorted((e-gap*2.2,e-gap*6));box(x0-2.4,x0,Y0,TOP+3,a,b,(120,146,166),WHITE)
    else:
        for x in np.arange(x0,x1-6,2.2):box(x,x+.5,TOP+3.4,TOP+3.8,z0-1.5,z0+7,WHITE)
        e=z0 if gap<0 else z1;a,b=sorted((e,e+gap*2.2));box(x0-1.9,x0+2.4,0,TOP+5,a,b,WHITE)
T={'A':(-57,-32,5.5,59,1,-1),'B':(-57,-32,-59,-5.5,1,1),'C':(-26,14,-59,-35,0,-1),'D':(-26,14,35,59,0,1)}
for q in T.values():tower(*q)
top=max(v[1] for v in V)
# trees of the garden and along the front
def ring(k,r,y):return [(math.cos(i/k*6.2832)*r,y,math.sin(i/k*6.2832)*r) for i in range(k)]
def tree(x,z,s):
    g=np.array((74,104,52))*rng.uniform(.8,1.25);lo,mid=ring(7,2.1*s,2.4*s),ring(7,2.7*s,4*s);t=(0,6.6*s,0)
    for i in range(7):
        j=(i+1)%7
        for a,b,c in((lo[i],lo[j],mid[j]),(lo[i],mid[j],mid[i]),(mid[i],mid[j],t)):
            m=np.mean((a,b,c),0)-(0,3.6*s,0);n=np.cross(np.subtract(b,a),np.subtract(c,a));n=n/np.linalg.norm(n);n=n if np.dot(n,m)>0 else -n
            tri(*[(p[0]+x,p[1],p[2]+z) for p in(a,b,c)],n,np.clip(g*(1.12 if c is t else .92),0,255))
    box(x-.18*s,x+.18*s,0,2.8*s,z-.18*s,z+.18*s,(104,82,60))
inT=lambda x,z,m=4:any(a-m<x<b+m and c-m<z<d+m for a,b,c,d,*_ in T.values())
pts=[(-63.5,z) for z in np.arange(-60,61,8) if abs(z)>5]+[(x,s*63.5) for s in(-1,1) for x in np.arange(-20,62,8)]+[(62.5,z) for z in np.arange(-58,60,7)]
while len(pts)<150:
    x,z=rng.uniform(-24,58),rng.uniform(-56,56);r=math.hypot((x-20)/1.25,z)
    if inT(x,z,5) or r<9 or 17<r<22 or abs(z)<3 or min(math.hypot(x-a,z-b) for a,b in pts)<4.2:continue
    pts.append((x,z))
for x,z in pts:tree(x,z,rng.uniform(.75,1.15))
# picture of the ground
W=1536;k=W/(2*HALF)*2;im=Image.new('RGB',(W*2,W*2),(196,190,180));d=ImageDraw.Draw(im);X=lambda x,z:((x+HALF)*k,(z+HALF)*k)
def el(cx,cz,rx,rz,c):d.ellipse((*X(cx-rx,cz-rz),*X(cx+rx,cz+rz)),fill=c)
def rc(a,b,c_,e,c,r=2):d.rounded_rectangle((*X(a,c_),*X(b,e)),r*k,fill=c)
for i in range(0,2*HALF,3):d.line((*X(-HALF,i-HALF),*X(HALF,i-HALF)),fill=(186,180,170),width=2);d.line((*X(i-HALF,-HALF),*X(i-HALF,HALF)),fill=(186,180,170),width=2)
G=(98,130,66);P_=(222,214,200)
rc(-25,58,-31,31,G,8);rc(20,58,-58,-29,G,8);rc(20,58,29,58,G,8)
for a,b in((-66,-61.6),(61.4,66)):rc(a,b,-65,-4,G,1);rc(a,b,4,65,G,1)
for a,b in((-66,-61.8),(61.8,66)):rc(-28,60,a,b,G,1)
el(20,0,27.5,22,P_);el(20,0,21.5,17,G);el(20,0,12,9.6,P_);el(20,0,8.6,6.8,(236,232,224));el(20,0,7.8,6,(66,142,168))
d.line((*X(-61,0),*X(9,0)),fill=P_,width=int(4*k));d.line((*X(31,0),*X(62,0)),fill=P_,width=int(4*k));d.line((*X(20,-60),*X(20,-9)),fill=P_,width=int(3*k));d.line((*X(20,9),*X(20,60)),fill=P_,width=int(3*k))
rc(36,54,-52,-38,(214,150,104),2);rc(38,52,-50,-40,(72,128,112),1);rc(36,54,38,52,(230,196,120),4);el(45,45,4,4,(92,150,170))
for a,b,c,e,*_ in T.values():rc(a-3,b+3,c-3,e+3,(172,166,156),1)
im=im.resize((W,W),Image.LANCZOS);n=np.asarray(im).astype(float);nz=np.asarray(Image.fromarray((rng.random((W//6,W//6))*255).astype('uint8')).resize((W,W),Image.BICUBIC)).astype(float)/255;im=Image.fromarray(np.clip(n*(.93+.14*nz[...,None]),0,255).astype('uint8'))
B=io.BytesIO();im.save(B,'JPEG',quality=84);jpg=B.getvalue();im.resize((700,700)).save(D+'/sl-ground.png')
I0=[];st=2*HALF/6
for i in range(6):
    for j in range(6):
        c=[(-HALF+(i+a)*st,-HALF+(j+b)*st) for a,b in((0,0),(0,1),(1,1),(1,0))]
        for t in((0,1,2),(0,2,3)):
            for q in t:x,z=c[q];vert(I0,(x,.12,z,0,1,0,235,235,232,(x+HALF)/(2*HALF),1-(z+HALF)/(2*HALF)))
A=np.array(V,float);R=np.abs(A[:,:3]).max()*1.0001;vb=np.zeros(len(A),dtype=[('p','<i2',4),('n','i1',4),('c','u1',4),('u','<f2',2)]);vb['p'][:,:3]=np.round(A[:,:3]/R*32767);vb['n'][:,:3]=np.round(A[:,3:6]*127);vb['c'][:,:3]=A[:,6:9];vb['c'][:,3]=255;vb['u']=A[:,9:]
h=json.dumps({'R':R,'nv':len(A),'ni':len(I0)+len(I1),'g':[{'k':0,'i':0,'n':len(I0)},{'k':-1,'i':len(I0),'n':len(I1)}],'t':[[0,len(jpg)]]},separators=(',',':'));h+=' '*(-len(h)%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(I0+I1,'<u4').tobytes()+jpg,9);open('rasl/m3d/salam-residences.gz','wb').write(out)
cs=8;g0=-10;gw=20;bits=bytearray(math.ceil(gw*gw/8))
for z in range(gw):
    for x in range(gw):
        if abs((g0+x+.5)*cs)<HALF+11 and abs((g0+z+.5)*cs)<HALF+11:i=z*gw+x;bits[i>>3]|=128>>(i&7)
json.dump({'la':LA,'lo':LO,'r':ROT,'s':1,'y':1,'a':1,'h':round(top),'R':round(R),'f':[LO,LA],'g':[cs,g0,g0,gw,gw,base64.b64encode(bits).decode()]},open(D+'/sl-m3.json','w'),separators=(',',':'))
# storeys and flats: area, price, first payment and monthly payment from the project's own record in the app
U={'1B':('1+1',93.18,88000,20000,500),'1B1':('1+1',92.86,86000,0,0),'1A':('1+1',96.74,99000,20000,800),'2F':('2+1',121.96,119000,23000,1000),'2E':('2+1',136.25,125000,25000,1000),'2D':('2+1',137.89,129000,25000,1000),'2B':('2+1',144.4,135000,0,0),'2C':('2+1',141.1,145000,32000,1100),'2A':('2+1',154.55,145000,0,0),
 '3Da':('3+1',157.58,168000,0,0),'3Db':('3+1',157.58,159000,0,0),'3A':('3+1',184.77,179000,0,0),'3Ba':('3+1',178.14,189000,0,0),'3Bb':('3+1',178.14,179000,0,0),'3C':('3+1',179.49,189000,0,0)}
def lay(ks,long,first,L,Wd):
    """two rows along a corridor, each flat as wide as its share of the row; long axis x or z"""
    n=[(str(i+1),*U[k]) for i,k in enumerate(ks)];r1,r2=n[:first],n[first:];a1,a2=sum(u[2] for u in r1),sum(u[2] for u in r2);w=Wd-1.8;d1=w*a1/(a1+a2);o=[]
    for row,q0,q1 in((r1,-Wd/2,-Wd/2+d1),(r2,-Wd/2+d1+1.8,Wd/2)):
        t=-L/2;s=sum(u[2] for u in row)
        for nm,r,a,p,dn,m in row:
            e=t+L*a/s;c=[(t+.2,q0+.2),(e-.2,q0+.2),(e-.2,q1-.2),(t+.2,q1-.2)];t=e
            b=[[round(y,2),round(x,2)] if long=='z' else [round(x,2),round(y,2)] for x,y in c];u={'n':nm,'r':r,'a':a,'p':p,'c':'USD','b':b}
            if dn:u['d']=dn;u['m']=m
            o.append(u)
    return o
ab=lambda t:['3D'+t,'3B'+t,'1A','2C','2C','3C','3A','2F','2E'];cd=['2B','2A','1B','1B','2D','2D','1B']
FT=[];
for k,(a,b,c,e,*_) in T.items():FT.append({'i':k,'m':[1,0,0,1,(a+b)/2,(c+e)/2],'y':Y0,'h':FH,'f':[1,NF],'w':[(b-a)/2,(e-c)/2],'s':[[1,1,'C1'],[2,NF,'CD']] if k=='C' else [[1,NF,'CD' if k=='D' else k]]})
F=json.load(open('rasl/m3d/floors.json'));F['salam-residences']={'T':FT,'S':{'A':lay(ab('a'),'z',5,53.5,25),'B':lay(ab('b'),'z',5,53.5,25),'CD':lay(cd,'x',4,40,24),'C1':lay(cd[:6]+['1B1'],'x',4,40,24)}}
open('rasl/m3d/floors.json','w').write(json.dumps(F,ensure_ascii=False,separators=(',',':')))
print('points',len(A),'triangles',(len(I0)+len(I1))//3,'file',len(out),'R',R,'top',top)
