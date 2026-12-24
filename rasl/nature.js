/* Natural look shared by the 3D pages that run on three.js r128 (Mirvanos, Zagros, Aram).
   NAT.colours(THREE) : the same classes, but written colours are true sRGB, as in a photo
   NAT.surface(mat, kind) : soil, grass, paving, water, leaves, plaster and city houses drawn from the position in the world
   NAT.crown / palm / hills / city : organic trees, date palms, far hills and simple houses around a project */
window.NAT = (() => {
  const T = window.THREE; if (!T) return null;
  let gl2 = false; try { gl2 = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { }
  const uNight = { value: 0 };

  class Col extends T.Color {
    setStyle(s) { const d = this._d; this._d = 1; super.setStyle(s); this._d = d; if (!d) this.convertSRGBToLinear(); return this; }
    setHex(h) { const d = this._d; this._d = 1; super.setHex(h); this._d = d; if (!d) this.convertSRGBToLinear(); return this; }
  }
  Object.defineProperty(Col.prototype, '_d', { value: 0, writable: true, enumerable: false });
  function colours() {
    const N = Object.assign({}, T);
    N.Color = Col;
    for (const k of ['MeshBasicMaterial', 'MeshLambertMaterial', 'MeshPhongMaterial', 'MeshStandardMaterial', 'LineBasicMaterial']) N[k] = class extends T[k] {
      constructor(p = {}) { const q = Object.assign({}, p), c = {}; for (const n of ['color', 'emissive', 'specular']) if (q[n] !== undefined) { c[n] = q[n]; delete q[n]; }
        super(q); for (const n of ['color', 'emissive']) if (this[n]) { const v = new Col(); v.copy(this[n]); if (c[n] !== undefined) v.set(c[n]); this[n] = v; } if (c.specular !== undefined && this.specular) this.specular = new Col(c.specular); } };
    N.CanvasTexture = class extends T.CanvasTexture { constructor(...a) { super(...a); this.encoding = T.sRGBEncoding; } };
    return N;
  }

  const LIB = `
varying vec3 vNP; varying vec3 vNT; uniform float uNight;
float nH(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float nN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(nH(i),nH(i+vec2(1,0)),f.x),mix(nH(i+vec2(0,1)),nH(i+vec2(1,1)),f.x),f.y); }
float nF(vec2 p){ return nN(p)*.62+nN(p*2.7+7.)*.38; }
vec3 nG(){ return normalize(cross(dFdx(vNP),dFdy(vNP))); }
float nLit;`;
  const KIND = {
    grass: `float px=max(length(dFdx(vNP.xz)),length(dFdy(vNP.xz))); float a=nF(vNP.xz*.012),b=nF(vNP.xz*.07+3.),c=mix(nN(vNP.xz*1.7),.5,smoothstep(.25,1.2,px));
      diffuseColor.rgb*=.74+.34*b+.22*c; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.32,1.08,.72),smoothstep(.45,.72,a)*.75);`,
    soil: `float px=max(length(dFdx(vNP.xz)),length(dFdy(vNP.xz))); float a=nF(vNP.xz*.006),b=nF(vNP.xz*.045+3.),c=mix(nN(vNP.xz*1.1),.5,smoothstep(.4,1.6,px));
      diffuseColor.rgb*=.78+.3*b+.16*c; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.155,.055)*(.7+.6*b),smoothstep(.36,.6,a)*.85);`,
    road: `diffuseColor.rgb*=.86+.24*nF(vNP.xz*.11)+.06*nN(vNP.xz*.9);`,
    paving: `float px=max(length(dFdx(vNP.xz)),length(dFdy(vNP.xz))); vec2 g=abs(fract(vNP.xz/2.4)-.5); float j=smoothstep(.47,.49,max(g.x,g.y))*(1.-smoothstep(.12,.5,px));
      diffuseColor.rgb*=(.86+.2*nF(vNP.xz*.06)+.1*(nH(floor(vNP.xz/2.4))-.5)*(1.-smoothstep(.3,1.2,px)))*(1.-.28*j);`,
    water: `float w=nN(vNP.xz*.55+vec2(nN(vNP.xz*.3)*3.,0.)),d=nF(vNP.xz*.03); diffuseColor.rgb*=.72+.3*w+.35*d;`,
    leaf: `float px=length(fwidth(vNP)); float l=mix(nN(vNP.xz*1.6+vNP.y*1.3),.5,smoothstep(.3,1.3,px)); diffuseColor.rgb*=.66+.68*l;`,
    plaster: `diffuseColor.rgb*=.9+.16*nF(vec2(vNP.x+vNP.z,vNP.y)*.16);`,
    hill: `vec3 g=nG(); float s=nF(vNP.xz*.008); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.18,.95),s)*(.8+.4*nF(vNP.xz*.03));`,
    city: `vec3 g=nG(); vec2 cell=floor(vNT.xz*.31); float hs=nH(cell+.5);
      if(abs(g.y)>.6){ diffuseColor.rgb*=.8+.25*nN(vNP.xz*.5); }
      else { vec2 t=normalize(vec2(-g.z,g.x)); float u=dot(vNP.xz-vNT.xz,t)/3.1+hs*3.,v=vNP.y/3.3; vec2 c=vec2(floor(u),floor(v)),f=vec2(fract(u),fract(v));
        float px=max(fwidth(u),fwidth(v)); float win=step(.24,f.x)*step(f.x,.76)*step(.3,f.y)*step(f.y,.78); float r=nH(c+cell*7.3);
        win*=step(.16,r); float fade=1.-smoothstep(.35,.9,px); win=mix(.24,win,fade);
        diffuseColor.rgb*=.9+.14*nF(vec2(u,v)*.7); diffuseColor.rgb*=1.-.1*step(.93,f.y)*fade; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.075,.095)*(1.+r),win*.86); nLit=win*step(.6,r)*uNight; } diffuseColor.rgb*=1.-.55*uNight;`
  };
  function surface(m, kind, metres = 1) {   // metres: how many metres one unit of the scene is
    if (!gl2 || !KIND[kind]) return m;
    m.onBeforeCompile = s => { s.uniforms.uNight = uNight;
      s.vertexShader = 'varying vec3 vNP; varying vec3 vNT;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q=vec4(transformed,1.),o=vec4(0.,0.,0.,1.);
        #ifdef USE_INSTANCING
        q=instanceMatrix*q; o=instanceMatrix*o;
        #endif
        vNP=(modelMatrix*q).xyz*${metres.toFixed(3)}; vNT=(modelMatrix*o).xyz*${metres.toFixed(3)}; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LIB).replace('#include <color_fragment>', '#include <color_fragment>\n nLit=0.; {' + KIND[kind] + '}')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.62,.27)*nLit*.9;'); };
    m.customProgramCacheKey = () => 'nat-' + kind + metres; return m;
  }

  /* one buffer from [geometry, colour(y0..1) => brightness] parts, for instancing */
  function join(parts) {
    const P = [], N = [], C = [];
    for (const [g0, shade] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const c = shade(p.getY(i)); C.push(c, c, c); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
  }
  /* a tree crown of radius r with its middle at height y: soft lumps, darker underneath */
  function crown(r, y) {
    const lump = (R, x, h, z, k) => { const g = new T.IcosahedronGeometry(R, 1), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const s = 1 + .16 * Math.sin(v.x * 5.1 + k) * Math.sin(v.y * 4.3 + k * 2) + .1 * Math.sin(v.z * 7.7 + k * 3); p.setXYZ(i, v.x * R * s + x, v.y * R * s * .86 + h, v.z * R * s + z); n.setXYZ(i, v.x, v.y, v.z); } return g; };
    const sh = h => .5 + .6 * Math.min(1, Math.max(0, (h - (y - r)) / (2 * r)));
    return join([[lump(r * .84, 0, y, 0, 1), sh], [lump(r * .6, r * .52, y - r * .22, r * .2, 2), sh], [lump(r * .56, -r * .4, y - r * .12, -r * .42, 5), sh]]);
  }
  /* a date palm head: arching fronds */
  function palm(len, y) {
    const P = [], idx = 11, w = len * .17; const tri = (a, b, c) => P.push(...a, ...b, ...c);
    for (let i = 0; i < idx; i++) { const a = i * 2.4, up = .35 + (i % 3) * .3, ca = Math.cos(a), sa = Math.sin(a); let q = null;
      for (let k = 0; k <= 3; k++) { const t = k / 3, d = len * t * (1 - .12 * t), h = y + len * (up * t - (.75 + .12 * (i % 3)) * t * t), W = w * Math.sin(Math.PI * Math.min(1, .16 + t * .84)); const L = [ca * d - sa * W, h - W * .5, sa * d + ca * W], M = [ca * d, h, sa * d], R = [ca * d + sa * W, h - W * .5, sa * d - ca * W];
        if (q) { tri(q[0], q[1], M); tri(q[0], M, L); tri(q[1], q[2], R); tri(q[1], R, M); } q = [L, M, R]; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const N = []; for (let i = 0; i < P.length; i += 3) { const v = new T.Vector3(P[i], len * .8, P[i + 2]).normalize(); N.push(v.x, v.y, v.z); }
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
  }
  /* a ring of far hills */
  function hills(mat, r0, r1, h) {
    const A = 110, B = 9, P = [], I = []; const n = (a, k) => .5 + .5 * Math.sin(a * 3 + k) * .5 + .25 * Math.sin(a * 7.3 + k * 2.1) + .13 * Math.sin(a * 17.1 + k * 3.7) + .07 * Math.sin(a * 41 + k * 5);
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, t = j / B, r = r0 + (r1 - r0) * t, aa = i === A ? 0 : a; P.push(Math.cos(a) * r, j ? h * Math.pow(t, 1.25) * (.25 + .75 * n(aa, t * 2.2)) : -4, Math.sin(a) * r); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; return m;
  }
  /* the scene hardly moves, so its shadows are redrawn twice a second instead of on every picture */
  function shadows(R) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; setInterval(() => { if (!document.hidden) R.shadowMap.needsUpdate = true; }, 500); }
  return { shadows, colours, surface, crown, palm, hills, night: v => { uNight.value = v ? 1 : 0; }, on: gl2 };
})();
