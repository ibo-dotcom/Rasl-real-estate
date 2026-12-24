"""Tulip Towers for the world map: the page's own towers (rasl/tl3d/towers.js) turned into rasl/m3d/tulip-towers.gz, plus its storeys in floors.json.
Needs a local server on :8102 and playwright (see TL_NODE)."""
import json,gzip,struct,base64,math,io,subprocess,os,numpy as np,cv2
from PIL import Image
P=json.load(open('rasl/tl3d/plates.json'));PX=36.5;m=lambda v:round((v-750)/PX,2)
simp=lambda p,e:cv2.approxPolyDP(np.array(p,np.int32).reshape(-1,1,2),e,True)[:,0].tolist()
JS=r'''const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();await p.goto('http://localhost:8102/rasl/tl3d/index.html');
const r=await p.evaluate(async D=>{const T=await import('three'),W=await import('./towers.js');const w=W.towers(D);w.g.updateMatrixWorld(true);const out=[];const v=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3(),IM=new T.Matrix4();
w.g.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,NN=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,mt=o.material;const isT=!!mt.map&&!mt.emissiveMap&&P.count<400&&P.getY(0)>11&&P.getY(0)<12;const sign=mt.isMeshBasicMaterial&&mt.transparent;const k=mt.emissiveMap?-3:isT?0:-1;const n1=o.isInstancedMesh?o.count:1,step=o.isInstancedMesh&&n1>250?9:o.isInstancedMesh&&n1>30&&n1<60&&C?2:1;const q={k,sign,p:[],n:[],c:[],u:[],i:[]};for(let a=0;a<n1;a+=step){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(a,IM);M.multiply(IM)}N.getNormalMatrix(M);const s=q.p.length/3;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);n.fromBufferAttribute(NN,i).applyMatrix3(N).normalize();q.p.push(+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2));q.n.push(+n.x.toFixed(2),+n.y.toFixed(2),+n.z.toFixed(2));const c=new T.Color(C?C.getX(i):1,C?C.getY(i):1,C?C.getZ(i):1);if(k!=0)c.multiply(mt.color);c.convertLinearToSRGB();q.c.push(...[c.r,c.g,c.b].map(z=>Math.round(z*255)));const u=U?[U.getX(i),U.getY(i)]:[0,0];q.u.push(+u[0].toFixed(3),+u[1].toFixed(3))}if(g.index)for(let i=0;i<g.index.count;i++)q.i.push(s+g.index.getX(i));else for(let i=0;i<P.count;i++)q.i.push(s+i)}q.led=mt===undefined;q.name=mt.type;q.y=v.y;if(isT){q.img=mt.map.image.toDataURL('image/jpeg',.85)}if(sign)q.img=mt.map.image.toDataURL('image/png');out.push(q)});return out},JSON.parse(require('fs').readFileSync('/tmp/tl-d.json')));
require('fs').writeFileSync('/tmp/tl-m.json',JSON.stringify(r));await b.close()})()'''
D={'t'+t:{'o':simp(P['t'+t]['o'],7)} for t in 'ABCD'};json.dump(D,open('/tmp/tl-d.json','w'));open('/tmp/tl-x.js','w').write(JS);subprocess.run(['node','/tmp/tl-x.js'],check=True)
Q=json.load(open('/tmp/tl-m.json'));A=[];I={};off=0;tx={};BM=[]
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
T=[jpg(tx[0],(1024,256)),jpg(tx[1],(256,256))];G=[];idx=[]
for k in sorted(I,reverse=True):G.append({'k':k,'i':len(idx),'n':len(I[k])});idx+=I[k]
h=json.dumps({'R':R,'nv':len(A),'ni':len(idx),'g':G,'t':[[0,len(T[0])],[len(T[0]),len(T[1])]]},separators=(',',':'));h+=' '*(-len(h)%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(idx,'<u4').tobytes()+b''.join(T),9);open('rasl/m3d/tulip-towers.gz','wb').write(out)
# cells of 8 m that the project covers: the map's own old houses there are hidden
cs=8;gx,gz=-16,-6;gw,gh=32,12;bits=bytearray(math.ceil(gw*gh/8))
for z in range(gh):
    for x in range(gw):
        if abs((gx+x+.5)*cs)<119 and abs((gz+z+.5)*cs)<39:i=z*gw+x;bits[i>>3]|=128>>(i&7)
LA=36.200813+13.4/110950;LO=43.981437+16/(111320*math.cos(math.radians(36.200813)))
M3={'la':round(LA,6),'lo':round(LO,6),'r':114.5,'s':1,'y':1,'a':1,'h':165,'R':round(R),'f':[round(LO,6),round(LA,6)],'g':[cs,gx,gz,gw,gh,base64.b64encode(bits).decode()]};json.dump(M3,open('/tmp/tl-m3.json','w'),separators=(',',':'))
# storeys
AR={'A':[255.19,245.55,230.27,254.63,237.7,240.31],'B':[254.01,244.41,239.19,253.45,236.59,239.19],'C':[154.33,112.69,103.62,153.54,104.16,104.16,153.74,112.69,103.55,145.62,104.16,104.16],'D':[155.19,113.32,104.2,154.41,104.74,95.02,154.6,113.32,104.13,146.43,104.74,104.74]}
DA={'3+1':228.58,'2+1A':226.78,'2+1B':187.73,'2+1C':191.73,'1+1B':96.04,'1+1C':95.17};PR={'A':1220,'B':1050,'C':1050,'D':1050};PD={'A':1220,'B':1180,'C':1180,'D':1180};DU={'A':[8,22,34],'D':[8,22,34],'B':[4,16,27,34],'C':[4,16,27,34]}
TX={'D':-83.2,'C':-30,'B':22.7,'A':75.8};S={};FT=[]
for t in 'DCBA':
    for l in 'td':
        o=[]
        for i,u in enumerate(P[l+t]['u']):
            a=AR[t][i] if l=='t' else (158.7 if t=='A' else 159.33) if u['t']=='1+1A' else DA[u['t']];r='0+1' if u['t']=='ST' else u['t'][:3]
            o.append({'n':str(i+1),'r':r,'a':round(a),'p':round(a*(PR if l=='t' else PD)[t]),'c':'USD','b':[[m(x),m(y)] for x,y in simp(u['p'],9)]})
        S[l+t]=o
    s=[];f=1
    for d in DU[t]+[99]:
        if f<min(d,37):s.append([f,min(d,37)-1,'t'+t])
        if d<37:s.append([d,d+1,'d'+t]);f=d+2
    FT.append({'i':t,'m':[.70711,-.70711,.70711,.70711,TX[t],-3.8],'y':12,'h':3.3,'f':[1,36],'w':[18.9,18.6],'s':s})
F=json.load(open('rasl/m3d/floors.json'));F['tulip-towers']={'T':FT,'S':S};open('rasl/m3d/floors.json','w').write(json.dumps(F,ensure_ascii=False,separators=(',',':')))
print('points',len(A),'triangles',len(idx)//3,'file',len(out),'R',R,G,M3)
