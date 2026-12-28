"""London Towers for the world map: the page's own towers (rasl/ln3d/towers.js) turned into rasl/m3d/london-towers.gz, plus its storeys in floors.json.
Needs a local server on :8102 and playwright (see TL_NODE)."""
import json,gzip,struct,base64,math,io,subprocess,os,numpy as np,cv2
from PIL import Image
P=json.load(open('rasl/ln3d/plates.json'));PX=36.5;m=lambda v:round((v-1212)/PX,2);mx=lambda b:[[2424-x,y] for x,y in b][::-1]
simp=lambda p,e:cv2.approxPolyDP(np.array(p,np.int32).reshape(-1,1,2),e,True)[:,0].tolist()
JS=r'''const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();await p.goto('http://localhost:8102/rasl/ln3d/index.html');
const r=await p.evaluate(async D=>{const T=await import('three'),W=await import('./towers.js');const w=W.towers(D);w.g.updateMatrixWorld(true);const out=[];const v=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3(),IM=new T.Matrix4();
w.g.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,NN=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,mt=o.material;const isT=!!mt.map&&!mt.emissiveMap&&P.count<400&&P.getY(0)>9&&P.getY(0)<9.1;const sign=mt.isMeshBasicMaterial&&mt.transparent;const k=mt.emissiveMap?-3:isT?0:-1;const n1=o.isInstancedMesh?o.count:1,step=o.isInstancedMesh&&n1>250?9:o.isInstancedMesh&&n1>30&&n1<60&&C?2:1;const q={k,sign,p:[],n:[],c:[],u:[],i:[]};for(let a=0;a<n1;a+=step){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(a,IM);M.multiply(IM)}N.getNormalMatrix(M);const s=q.p.length/3;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);n.fromBufferAttribute(NN,i).applyMatrix3(N).normalize();q.p.push(+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2));q.n.push(+n.x.toFixed(2),+n.y.toFixed(2),+n.z.toFixed(2));const c=new T.Color(C?C.getX(i):1,C?C.getY(i):1,C?C.getZ(i):1);if(k!=0)c.multiply(mt.alphaTest?new T.Color('#c3ced1'):mt.color);c.convertLinearToSRGB();q.c.push(...[c.r,c.g,c.b].map(z=>Math.round(z*255)));const u=U?[U.getX(i),U.getY(i)]:[0,0];q.u.push(+u[0].toFixed(3),+u[1].toFixed(3))}if(g.index)for(let i=0;i<g.index.count;i++)q.i.push(s+g.index.getX(i));else for(let i=0;i<P.count;i++)q.i.push(s+i)}q.led=mt===undefined;q.name=mt.type;q.y=v.y;if(isT){q.img=mt.map.image.toDataURL('image/jpeg',.85)}if(sign)q.img=mt.map.image.toDataURL('image/png');out.push(q)});return out},JSON.parse(require('fs').readFileSync('/tmp/ln-d.json')));
require('fs').writeFileSync('/tmp/ln-m.json',JSON.stringify(r));await b.close()})()'''
D={l+t:{'o':simp(P[l+t]['o'],5)} for l in 'tdu' for t in 'AB'};D.update({l+'C':{'o':mx(D[l+'A']['o'])} for l in 'tdu'});json.dump(D,open('/tmp/ln-d.json','w'));open('/tmp/ln-x.js','w').write(JS);subprocess.run(['node','/tmp/ln-x.js'],check=True)
Q=json.load(open('/tmp/ln-m.json'));A=[];I={};off=0;tx={};BM=[]
for q in Q:
    k=q['k'];p=np.array(q['p']).reshape(-1,3)
    if q.get('sign'):k=1;tx[1]=q['img']
    if k==0:tx[0]=q['img']
    c=np.array(q['c']).reshape(-1,3);u=np.array(q['u']).reshape(-1,2)
    if k==1:c[:]=255
    if k==-3:u=u*np.array([2.2,1.0])
    A.append(np.hstack([p,np.array(q['n']).reshape(-1,3),c,u]));I.setdefault(k,[]).extend((np.array(q['i'])+off).tolist());off+=len(p)
A=np.vstack(A);R=float(np.abs(A[:,:3]).max()*1.0001);vb=np.zeros(len(A),dtype=[('p','<i2',4),('n','i1',4),('c','u1',4),('u','<f2',2)]);vb['p'][:,:3]=np.round(A[:,:3]/R*32767);vb['n'][:,:3]=np.round(np.clip(A[:,3:6],-1,1)*127);vb['c'][:,:3]=np.clip(A[:,6:9],0,255);vb['c'][:,3]=255;vb['u']=A[:,9:11]
def jpg(s,sz):
    im=Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGBA');bg=Image.new('RGBA',im.size,(244,240,232,255));bg.alpha_composite(im);b=io.BytesIO();bg.convert('RGB').resize(sz).save(b,'JPEG',quality=82);return b.getvalue()
T=[jpg(tx[0],(1024,560)),jpg(tx[1],(1024,128))];G=[];idx=[]
for k in sorted(I,reverse=True):G.append({'k':k,'i':len(idx),'n':len(I[k])});idx+=I[k]
h=json.dumps({'R':R,'nv':len(A),'ni':len(idx),'g':G,'t':[[0,len(T[0])],[len(T[0]),len(T[1])]]},separators=(',',':'));h+=' '*(-len(h)%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(idx,'<u4').tobytes()+b''.join(T),9);open('rasl/m3d/london-towers.gz','wb').write(out)
# cells of 8 m that the project covers: the map's own old houses there are hidden
cs=8;gx,gz=-16,-6;gw,gh=32,12;bits=bytearray(math.ceil(gw*gh/8))
for z in range(gh):
    for x in range(gw):
        if abs((gx+x+.5)*cs)<64 and abs((gz+z+.5)*cs)<44:i=z*gw+x;bits[i>>3]|=128>>(i&7)
LA,LO=36.203837,43.983287
M3={'la':round(LA,6),'lo':round(LO,6),'r':114.5,'s':1,'y':1,'a':1,'h':176,'R':round(R),'f':[round(LO,6),round(LA,6)],'g':[cs,gx,gz,gw,gh,base64.b64encode(bits).decode()]};json.dump(M3,open('/tmp/ln-m3.json','w'),separators=(',',':'))
# storeys
TY=['3+1','3+1','3+1','3+1','1+1','3+1','3+1','1+1','3+1','1+1'];AR=[266,245,171,194,118,216,259,128,223,118];PA=[980,980,920,920,1050,990,990,1050,990,1090];PC=[880,980,920,920,1050,990,920,890,840,890]
DT=['2+1','1+1','2+1','1+1','3+1','1+1','2+1','1+1','2+1','3+1','3+1','1+1','3+1','2+1','3+1','3+1','2+1','3+1'];DA=[220,125,195,135,270,135,155,115,195,240,245,135,215,235,225,215,175,270]
BT=['3+1']*5+['4+1']*2+['3+1'];BA=[290,235,235,290,300,295,295,300]
def flats(key,ty,ar,pr,mir=False):return [{'n':str(i+1),'r':ty[i],'a':ar[i],'p':ar[i]*pr[i],'c':'USD','b':[[m(x),m(y)] for x,y in (mx(b) if mir else b)]} for i,u in enumerate(P[key]['u']) for b in [simp(u['p'],8)]]
S={'tA':flats('tA',TY,AR,PA),'tC':flats('tA',TY,AR,PA,True),'tCl':flats('tA',TY,AR,PC,True),'tB':flats('tB',['4+1']*4,[293,293,315,315],[940,940,970,970]),'dA':flats('dA',DT,DA,[1100]*18),'dC':flats('dA',DT,DA,[1100]*18,True),'dB':flats('dB',BT,BA,[1100]*8)}
TX={'C':(-40,-3.5),'B':(0,-14.6),'A':(40,-3.5)};FT=[]
for t in 'CBA':
    s=[[1,17,'tCl'],[18,48,'tC']] if t=='C' else [[1,48,'t'+t]]
    FT.append({'i':t,'m':[1,0,0,1,*TX[t]],'y':9.6,'h':3.05,'f':[1,50],'w':[17.8,19 if t=='B' else 31],'s':s+[[49,50,'d'+t]]})
F=json.load(open('rasl/m3d/floors.json'));F['london-towers']={'T':FT,'S':S};open('rasl/m3d/floors.json','w').write(json.dumps(F,ensure_ascii=False,separators=(',',':')))
print('points',len(A),'triangles',len(idx)//3,'file',len(out),'R',R,G,M3)
