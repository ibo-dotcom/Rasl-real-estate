"""Rasan Towers for the world map: the page's own model (rasl/rs3d/towers.js) turned into rasl/m3d/rasan-towers.gz, plus its storeys in floors.json.
Run in the repository with a server on :8102; needs playwright. Prints the M3 entry for naxsha.html."""
import json,gzip,struct,base64,math,io,subprocess,numpy as np
from PIL import Image
JS=r'''const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();await p.goto('http://localhost:8102/rasl/rs3d/index.html');
const r=await p.evaluate(async()=>{const T=await import('three'),W=await import('./towers.js?v=7'),PL=(await import('./plan.js?v=2')).PL;const w=W.towers();w.night(false);await new Promise(r=>setTimeout(r,2500));w.g.updateMatrixWorld(true);const out=[],tex=[],tid=new Map(),v=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3(),IM=new T.Matrix4(),LO=-135,HI=128;
const ros=new Set();w.g.traverse(o=>{if(o.isMesh&&o.material.depthWrite===false&&o.renderOrder<0)ros.add(o.renderOrder)});const rank=[...ros].sort((a,b)=>a-b);
const pic=mt=>{const id=mt.map.uuid;if(tid.has(id))return tid.get(id);const im=mt.map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d'),name=mt.emissiveMap&&mt.emissiveMap===mt.map;x.fillStyle=name?'#2c2e33':'#f4f2ed';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);if(mt.emissiveMap&&!name&&mt.emissiveIntensity>.3&&mt.emissive.r>0){x.globalCompositeOperation='lighter';x.globalAlpha=.3;x.drawImage(mt.emissiveMap.image,0,0)}tex.push(c.toDataURL('image/png'));tid.set(id,tex.length-1);return tex.length-1};
/* the full trees of the page have 4,060 points each; on the map a trunk and five soft balls are enough */
const TR=new Map(),light=g=>{const P=g.attributes.position;if(P.count!==4060)return g;if(TR.has(g))return TR.get(g);const C=g.attributes.color,hi=[0,0,0,0],lo=[0,0,0,0],B=new T.Box3();for(let i=0;i<P.count;i++){const l=P.getY(i)>1.9?hi:lo;if(l===hi)B.expandByPoint(new T.Vector3().fromBufferAttribute(P,i));l[0]+=C.getX(i);l[1]+=C.getY(i);l[2]+=C.getZ(i);l[3]++}const s=B.getSize(new T.Vector3()),c=B.getCenter(new T.Vector3()),p=[],n=[],q=[],put=(b,m,col)=>{b=b.index?b.toNonIndexed():b;b.applyMatrix4(m);for(let i=0;i<b.attributes.position.count;i++){for(const[a,t]of[[p,b.attributes.position],[n,b.attributes.normal]])a.push(t.getX(i),t.getY(i),t.getZ(i));q.push(...col)}},K=(l,k)=>l.slice(0,3).map(v=>v/l[3]*k),ball=(x,y,z,r,k)=>{const b=new T.SphereGeometry(1,8,6);put(b,new T.Matrix4().makeScale(s.x*r,s.y*r*.95,s.z*r).setPosition(c.x+x*s.x,c.y+y*s.y,c.z+z*s.z),K(hi,k))};put(new T.CylinderGeometry(.09,.14,B.min.y+s.y*.3,6,1,true),new T.Matrix4().makeTranslation(0,(B.min.y+s.y*.3)/2,0),[.12,.075,.045]);ball(0,.1,0,.36,1.12);ball(.2,-.1,.1,.29,.95);ball(-.2,-.08,.12,.29,1);ball(.02,-.12,-.22,.28,.88);ball(-.04,.24,.02,.25,1.2);const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(p,3));r.setAttribute('normal',new T.Float32BufferAttribute(n,3));r.setAttribute('color',new T.Float32BufferAttribute(q,3));TR.set(g,r);return r};
w.g.traverse(o=>{if(!o.isMesh)return;const mt=o.material,g=light(o.geometry),P=g.attributes.position,NN=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,ro=o.renderOrder||0;
 if(mt===w.g.none||ro==5||ro==6)return; // clear pane and halo of the office
 const flat=mt.depthWrite===false&&ro<0,road=flat&&ro<=-5.45,k=mt.map?pic(mt):-1,dy=flat?.03+rank.indexOf(ro)*.04:0,q={k,p:[],n:[],c:[],u:[],i:[]},cnt=o.isInstancedMesh?o.count:1,ic=new T.Color(),un=mt.onBeforeCompile&&mt.customProgramCacheKey?.toString().includes("'sh'")?mt.customProgramCacheKey().slice(2).split('_').map(Number):null;
 for(let a=0;a<cnt;a++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(a,IM);M.multiply(IM);if(M.elements[12]<LO||M.elements[12]>HI)continue}N.getNormalMatrix(M);const s=q.p.length/3;ic.set(0xffffff);if(o.instanceColor)o.getColorAt(a,ic);
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(road)v.x=Math.max(LO,Math.min(HI,v.x));n.fromBufferAttribute(NN,i).applyMatrix3(N).normalize();q.p.push(+v.x.toFixed(3),+(v.y+dy).toFixed(3),+v.z.toFixed(3));q.n.push(+n.x.toFixed(2),+n.y.toFixed(2),+n.z.toFixed(2));
  const c=new T.Color(C?C.getX(i):1,C?C.getY(i):1,C?C.getZ(i):1).multiply(mt.color).multiply(ic).convertLinearToSRGB();q.c.push(...[c.r,c.g,c.b].map(z=>Math.round(Math.min(1,z)*255)));
  q.u.push(U?+(U.getX(i)+(un?un[0]*a:0)).toFixed(4):0,U?+(U.getY(i)+(un?un[1]*a:0)).toFixed(4):0)}
 if(g.index)for(let i=0;i<g.index.count;i++)q.i.push(s+g.index.getX(i));else for(let i=0;i<P.count;i++)q.i.push(s+i)}
 q.nm=[mt.type,ro,cnt,P.count];out.push(q)});return {out,PL,tex}});
require('fs').writeFileSync('/tmp/rs-m.json',JSON.stringify(r));await b.close()})()'''
open('/tmp/rs-x.js','w').write(JS);subprocess.run(['node','/tmp/rs-x.js'],check=True)
D=json.load(open('/tmp/rs-m.json'));A=[];I={};off=0
for q in D['out']:
    if not q['p']:continue
    p=np.array(q['p']).reshape(-1,3);ix=np.array(q['i']).reshape(-1,3);u=np.array(q['u'],float).reshape(-1,2)
    # triangles without any area (pieces of road cut off) are left out, then equal points joined
    e=np.cross(p[ix[:,1]]-p[ix[:,0]],p[ix[:,2]]-p[ix[:,0]]);ix=ix[(e**2).sum(1)>1e-9]
    if not len(ix):continue
    r=np.hstack([p,np.array(q['n']).reshape(-1,3),np.array(q['c'],float).reshape(-1,3),u if q['k']>=0 else u*0]);r,inv=np.unique(r[ix.ravel()],axis=0,return_inverse=True)
    if len(inv)>200000:print('large',q['nm'],len(inv)//3)
    A.append(r);I.setdefault(q['k'],[]).extend((inv.ravel()+off).tolist());off+=len(r)
A=np.vstack(A);R=float(np.abs(A[:,:3]).max()*1.0001);vb=np.zeros(len(A),dtype=[('p','<i2',4),('n','i1',4),('c','u1',4),('u','<f2',2)]);vb['p'][:,:3]=np.round(A[:,:3]/R*32767);vb['n'][:,:3]=np.round(np.clip(A[:,3:6],-1,1)*127);vb['c'][:,:3]=np.clip(A[:,6:9],0,255);vb['c'][:,3]=255;vb['u']=A[:,9:11]
T=[]
for s in D['tex']:
    m=Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB');m.thumbnail((2048,1024));b=io.BytesIO();m.save(b,'JPEG',quality=84);T.append(b.getvalue())
G=[];idx=[];ts=[];o=0
for t in T:ts.append([o,len(t)]);o+=len(t)
for k in sorted(I,reverse=True):G.append({'k':k,'i':len(idx),'n':len(I[k])});idx+=I[k]
h=json.dumps({'R':R,'nv':len(A),'ni':len(idx),'g':G,'t':ts},separators=(',',':'));h+=' '*(-len(h.encode())%4)
out=gzip.compress(b'RM3D'+struct.pack('<I',len(h))+h.encode()+vb.tobytes()+np.array(idx,'<u4').tobytes()+b''.join(T),9);open('rasl/m3d/rasan-towers.gz','wb').write(out)
cs=8;gx,gz,gw,gh=-16,-6,32,12;bits=bytearray(math.ceil(gw*gh/8))
for z in range(gh):
    for x in range(gw):
        if abs((gx+x+.5)*cs)<97 and abs((gz+z+.5)*cs)<37:i=z*gw+x;bits[i>>3]|=128>>(i&7)
print(json.dumps({'la':36.2701,'lo':44.085,'r':37.8,'s':1,'y':1,'a':1,'h':86,'R':round(R),'f':[44.085,36.2701],'g':[cs,gx,gz,gw,gh,base64.b64encode(bits).decode()]},separators=(',',':')))
m=lambda v:round((v-750)/36.5,2);TX={'A':-66,'B':-1,'C':63};S={};FT=[]
for t in 'ABC':
    S['t'+t]=[{'n':str(u['n']),'r':{'2+1':'1+2','3+1':'1+3'}.get(u['t'],u['t']),'a':u['a'],'p':0,'c':'USD','b':[[m(x),m(y)] for x,y in u['p']]} for u in D['PL']['t'+t]['u']]
    FT.append({'i':t,'m':[1,0,0,1,TX[t],6],'y':6.4,'h':3.5,'f':[1,20],'w':[26,26],'o':[[round((24-x) if t=='A' else (x-24),2),round(z-24,2)] for x,z in ((0,0),(48,0),(48,47.7),(29.2,47.7),(29.2,19.5),(0,19.5))],'s':[[1,20,'t'+t]]})
RENT={74:([200],[300]),75:([200],[300]),110:([300],[350,400]),135:([325,350],[400,450]),150:([400,500],[500])}  # usual monthly rent, empty and furnished; the same as rs3d/data.js
for q in S.values():
    for u in q:
        if u['a'] in RENT:u['w']=RENT[u['a']]
F=json.load(open('rasl/m3d/floors.json'));F['rasan-towers']={'T':FT,'S':S};open('rasl/m3d/floors.json','w').write(json.dumps(F,ensure_ascii=False,separators=(',',':')))
print('points',len(A),'triangles',len(idx)//3,'file',len(out),'R',R,G,'textures',[len(t) for t in T]);print(json.dumps(S['tA'],ensure_ascii=False)[:700])
