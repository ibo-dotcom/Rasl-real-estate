"""Rasan Towers for the world map: the page's own towers (rasl/rs3d/towers.js) turned into rasl/m3d/rasan-towers.gz, plus its storeys in floors.json.
Run in the repository with a server on :8102; needs playwright. Prints the M3 entry for naxsha.html."""
import json,gzip,struct,base64,math,io,subprocess,numpy as np,cv2
from PIL import Image
JS=r'''const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();await p.goto('http://localhost:8102/rasl/rs3d/index.html');
const r=await p.evaluate(async()=>{const T=await import('three'),W=await import('./towers.js'),PL=(await import('./plan.js')).PL;const w=W.towers();w.night(false);w.g.updateMatrixWorld(true);const out=[],v=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3(),IM=new T.Matrix4();let sg=0;
w.g.traverse(o=>{if(!o.isMesh)return;const mt=o.material,g=o.geometry,P=g.attributes.position,NN=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,ro=o.renderOrder||0;if(ro<=-5.45&&mt.depthWrite===false)return;if(mt.isMeshBasicMaterial&&mt.vertexColors)return;
const sign=mt.isMeshBasicMaterial&&mt.transparent,emi=!!mt.emissiveMap,step=P.count,isLat=emi&&!mt.metalness&&o.isInstancedMesh,k=sign?1:emi&&!isLat?-3:-1,dy=mt.depthWrite===false?(ro+5.6)*.16:0;const q={k,sg:sign?(sg++>>1):-1,p:[],n:[],c:[],u:[],i:[]},cnt=o.isInstancedMesh?o.count:1,ic=new T.Color();
for(let a=0;a<cnt;a++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(a,IM);M.multiply(IM)}if(o.isInstancedMesh&&M.elements[14]<-50)continue;N.getNormalMatrix(M);const s=q.p.length/3;ic.set(0xffffff);if(o.instanceColor)o.getColorAt(a,ic);
for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);n.fromBufferAttribute(NN,i).applyMatrix3(N).normalize();q.p.push(+v.x.toFixed(2),+(v.y+dy).toFixed(2),+v.z.toFixed(2));q.n.push(+n.x.toFixed(2),+n.y.toFixed(2),+n.z.toFixed(2));const c=new T.Color(C?C.getX(i):1,C?C.getY(i):1,C?C.getZ(i):1);if(isLat)c.set(0x9a7436);else if(mt.map&&mt.depthWrite===false)c.set(0xbfb8ab);else if(k!=-3)c.multiply(mt.color).multiply(ic);c.convertLinearToSRGB();q.c.push(...[c.r,c.g,c.b].map(z=>Math.round(Math.min(1,z)*255)));let u=U?[U.getX(i),U.getY(i)]:[0,0];if(k==-3)u=o.isInstancedMesh?[u[0]*27.52/3+a*1.7,u[1]]:[u[0]*7,u[1]];q.u.push(+u[0].toFixed(3),+u[1].toFixed(3))}
if(g.index)for(let i=0;i<g.index.count;i++)q.i.push(s+g.index.getX(i));else for(let i=0;i<P.count;i++)q.i.push(s+i)}
if(sign)q.img=mt.map.image.toDataURL('image/png');out.push(q)});return {out,PL}});
require('fs').writeFileSync('/tmp/rs-m.json',JSON.stringify(r));await b.close()})()'''
open('/tmp/rs-x.js','w').write(JS);subprocess.run(['node','/tmp/rs-x.js'],check=True)
D=json.load(open('/tmp/rs-m.json'));A=[];I={};off=0;sg={}
for q in D['out']:
    if not q['p']:continue
    k=q['k'];p=np.array(q['p']).reshape(-1,3);c=np.array(q['c'],float).reshape(-1,3);u=np.array(q['u'],float).reshape(-1,2)
    if k==1:c[:]=255;u[:,0]=(u[:,0]+q['sg'])/3;sg[q['sg']]=q['img']
    A.append(np.hstack([p,np.array(q['n']).reshape(-1,3),c,u]));I.setdefault(k,[]).extend((np.array(q['i'])+off).tolist());off+=len(p)
A=np.vstack(A);R=float(np.abs(A[:,:3]).max()*1.0001);vb=np.zeros(len(A),dtype=[('p','<i2',4),('n','i1',4),('c','u1',4),('u','<f2',2)]);vb['p'][:,:3]=np.round(A[:,:3]/R*32767);vb['n'][:,:3]=np.round(np.clip(A[:,3:6],-1,1)*127);vb['c'][:,:3]=np.clip(A[:,6:9],0,255);vb['c'][:,3]=255;vb['u']=A[:,9:11]
def jpg(im):b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=82);return b.getvalue()
at=Image.new('RGB',(768,128),(244,242,237))
for i,s in sg.items():m=Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGBA').resize((256,128));at.paste(m,(i*256,0),m)
T=[jpg(Image.new('RGB',(8,8),(191,184,171))),jpg(at)];G=[];idx=[]
for k in sorted(I,reverse=True):G.append({'k':k,'i':len(idx),'n':len(I[k])});idx+=I[k]
h=json.dumps({'R':R,'nv':len(A),'ni':len(idx),'g':G,'t':[[0,len(T[0])],[len(T[0]),len(T[1])]]},separators=(',',':'));h+=' '*(-len(h)%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(idx,'<u4').tobytes()+b''.join(T),9);open('rasl/m3d/rasan-towers.gz','wb').write(out)
cs=8;gx,gz,gw,gh=-16,-6,32,12;bits=bytearray(math.ceil(gw*gh/8))
for z in range(gh):
    for x in range(gw):
        if abs((gx+x+.5)*cs)<97 and abs((gz+z+.5)*cs)<37:i=z*gw+x;bits[i>>3]|=128>>(i&7)
print(json.dumps({'la':36.2701,'lo':44.085,'r':37.8,'s':1,'y':1,'a':1,'h':80,'R':round(R),'f':[44.085,36.2701],'g':[cs,gx,gz,gw,gh,base64.b64encode(bits).decode()]},separators=(',',':')))
m=lambda v:round((v-750)/36.5,2);TX={'A':-66,'B':-1,'C':63};S={};FT=[]
for t in 'ABC':
    S['t'+t]=[{'n':str(u['n']),'r':u['t'],'a':u['a'],'p':0,'c':'USD','b':[[m(x),m(y)] for x,y in u['p']]} for u in D['PL']['t'+t]['u']]
    FT.append({'i':t,'m':[1,0,0,1,TX[t],6],'y':6.4,'h':3.2,'f':[1,20],'w':[24.9,24.9],'s':[[1,20,'t'+t]]})
F=json.load(open('rasl/m3d/floors.json'));F['rasan-towers']={'T':FT,'S':S};open('rasl/m3d/floors.json','w').write(json.dumps(F,ensure_ascii=False,separators=(',',':')))
print('points',len(A),'triangles',len(idx)//3,'file',len(out),'R',R,G)
