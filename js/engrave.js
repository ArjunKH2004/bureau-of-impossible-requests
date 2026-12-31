// ENGRAVED DIMENSIONALITY - the plate renderer.
// Pass 0: a shadow map per light setup (static world, redrawn only on demand).
// Pass 1: geometry writes wash+tone, normal+object id, and three hatch fields measured in SURFACE space.
// Pass 2: "printing": ambient occlusion and light decide how wide each engraved line is cut; contours are inked last.
import * as THREE from '../vendor/three.module.min.js';
THREE.ColorManagement.enabled = false;
export const MAXL = 10;

export const U = { // shared by every surface
  uKeyDir: { value: new THREE.Vector3(.4, .8, .45) }, uKey: { value: .6 }, uAmb: { value: .42 }, uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() },
  uL: { value: Array.from({ length: MAXL }, () => new THREE.Vector4(0, -99, 0, 0)) }, uTime: { value: 0 }, uPx: { value: 6.5 }, uOp: { value: 1 }, // uOp: an obstacle's opacity
};
const VERT = `
in vec3 color; in vec3 aux; out vec3 vN, vW, vC, vA; out vec2 vU;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vC=color; vA=aux; vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
const COMMON = `
precision highp float;
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1; layout(location=2) out vec4 g2; layout(location=3) out vec4 g3; uniform float uOp;
in vec3 vN, vW, vC, vA; in vec2 vU;
uniform vec3 uKeyDir; uniform float uKey,uAmb,uTime,uPx; uniform sampler2D uShadow; uniform mat4 uShadowM; uniform vec4 uL[${MAXL}];
float h1(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
// One set of parallel cuts. Period is a power of two chosen from the pixel footprint; alternate lines
// retire as the next octave approaches, so density on the page never changes and nothing pops.
float cuts(float c){ float fw=max(length(vec2(dFdx(c),dFdy(c))),1e-6), o=log2(fw*uPx), k=ceil(o), g=1.-(k-o), p=exp2(k), q=c/p, t=abs(fract(q)-.5)*2.; return mod(floor(q),2.)>.5 ? min(1.,t+g) : min(1.,t/(1.+g)); }
float dots(vec2 u){ u=mat2(.8,.6,-.6,.8)*u; float a=cuts(u.x), b=cuts(u.y); return clamp(sqrt(a*a+b*b)*.92,0.,1.); }
float lit(vec3 n){
  float t=uAmb*(.72+.28*n.y);
  float d=dot(n,uKeyDir); vec4 s=uShadowM*vec4(vW+n*.07,1.); vec3 q=s.xyz/s.w*.5+.5; float sh=1.;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){ sh=0.; for(int i=0;i<4;i++){ vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*1.3/2048.; sh+=step(q.z-.0012,texture(uShadow,q.xy+o).r)*.25; } }
  t+=uKey*max(d,0.)*sh;
  for(int i=0;i<${MAXL};i++){ vec3 v=uL[i].xyz-vW; float r=dot(v,v); t+=uL[i].w*(.25+.75*max(dot(n,v)/sqrt(r+.01),0.))/(1.+r*.35); }
  return t; }
`;
const SURF = `
float gI, gT; vec3 gC; // ink, tone offset, wash
float aw(vec2 p){ return max(fwidth(p.x),fwidth(p.y)); }
void ln(float d,float w,float a){ gI=max(gI,(1.-smoothstep(w,w+a*1.3,abs(d)))*smoothstep(.34,.1,a)); } // d in cell units, a = pixel in cell units
float edge(vec2 f){ vec2 q=min(f,1.-f); return min(q.x,q.y); }
bool bit(int r,int x){ return ((r>>x)&1)==1; }
const vec3 PAR=vec3(.878,.82,.7), PAP=vec3(.92,.875,.79), GRN=vec3(.25,.385,.335), BRS=vec3(.74,.57,.33), RED=vec3(.6,.24,.25), SGE=vec3(.65,.65,.55), INK=vec3(.15,.11,.1);
void pattern(int p, vec2 u){
  float n=ns(u*3.1);
  if(p==1){ // ashlar masonry
    vec2 s=vec2(1.3,.62), q=u/s; q.x+=.5*mod(floor(q.y),2.); vec2 c=floor(q), f=fract(q); float a=aw(u/s); f.x+=(ns(u*5.)-.5)*.012;
    vec2 e=min(f,1.-f)*s; float d=min(e.x,e.y); ln(d,.008,a*.8); if(d>.05) ln(d-.055,.001,a*.5); gT+=(h1(c)-.5)*.2+(f.y>.86?.12:0.)-(f.y<.12||f.x>.95?.16:0.); 
    if(h1(c+7.)>.8) gT-=.12*smoothstep(.45,.7,ns(u*vec2(4.,9.)));
  } else if(p==2){ // glazed scale tiles
    vec2 s=vec2(.34,.3); vec2 q=u/s; float a=aw(q), row=floor(q.y); 
    for(int j=1;j>=-1;j--){ float r=row+float(j), o=.5*mod(r,2.); vec2 c=vec2(floor(q.x-o)+.5+o, r+1.); vec2 d=q-c; float in1=length(d*vec2(1.,.62));
      if(d.y<=0. && d.y>-1. || true){ if(in1<.5&&d.y<0.12){ float hh=h1(vec2(floor(q.x-o),r)); gT+=(hh-.5)*.34+.22*smoothstep(-.1,-.62,d.y)*step(in1,.4); gC*=.88+.28*hh; ln(in1-.485,.022,a); ln(in1-.4,.004,a*.8); break; } } }
  } else if(p==3||p==13){ // wood: grain is an iso-contour drawing, not a filter
    vec2 g=p==13?u.yx:u; float w=g.x*15.+ns(vec2(g.x*2.2,g.y*.5))*7.+ns(vec2(g.x*9.,g.y*1.4))*1.1; float a=fwidth(w); float f=abs(fract(w)-.5); ln(f,.05+.09*n,a*.8); gT+=(ns(vec2(g.x*1.3,g.y*.3))-.5)*.2;
  } else if(p==4){ // inlaid floor
    vec2 q=mat2(.7071,.7071,-.7071,.7071)*u/1.25; float a=aw(q); vec2 f=fract(q), c=floor(q); float k=mod(c.x+c.y,2.); 
    gC=k>.5?mix(GRN,PAR,.18):gC; float d=edge(f); ln(d,.012,a); ln(d-.07,.004,a); float v=ns(q*2.3+h1(c)*9.)+.5*ns(q*6.); ln((v-.72)*.6,.004,a*1.5); gT+=(h1(c)-.5)*.16;
    vec2 m=abs(fract(q+.5)-.5); if(max(m.x,m.y)<.13){ gC=mod(floor(q.x+.5),2.)<.5?RED*1.05:BRS; ln(max(m.x,m.y)-.12,.012,a); }
  } else if(p==6){ // files on shelves, u.y measured from the shelf
    float a=fwidth(u.x)/.075; float col=floor(u.x/.075+.35*sin(floor(u.x/.6)*7.)); float h=h1(vec2(col,floor(u.y/.52))), fx=fract(u.x/.075+.35*sin(floor(u.x/.6)*7.)), y=fract(u.y/.52);
    float top=.7+.22*h1(vec2(col*3.1,floor(u.y/.52)+2.)); 
    if(y>.93){ gC=vec3(.42,.3,.22); ln(y-.935,.008,fwidth(u.y)/.52); } else if(y>top||h>.96){ gC=INK*1.2; gT-=.6; }
    else { gC=h<.34?PAR:h<.55?PAP*.95:h<.7?SGE:h<.8?GRN*1.25:h<.87?RED:h<.94?vec3(.55,.42,.3):vec3(.4,.36,.34); ln(min(fx,1.-fx),.05,a); float ay=fwidth(u.y)/.52; 
      if(h>.2){ float lb=step(.42,y)*step(y,.62); if(lb>.5&&a<.4){ gC=PAP; ln(min(y-.42,.62-y),.004,ay); if(fx>.25&&fx<.75) ln(abs(fract(y*22.)-.5),.12,fwidth(y*22.)*.6);} } else ln(abs(fract(y*5.)-.5),.03,ay*5.); gT+=(fx<.3?.12:fx>.75?-.22:0.); }
  } else if(p==7){ // card-index drawers
    vec2 s=vec2(.46,.3), q=u/s, f=fract(q), c=floor(q); float a=aw(q); vec2 e=min(f,1.-f)*s; float d=min(e.x,e.y); ln(d,.009,a*.4); ln(d-.03,.003,a*.35); gT+=(h1(c)-.5)*.14-(d<.03?.14:0.);
    vec2 l=(f-vec2(.5,.63))*s; if(abs(l.x)<.12&&abs(l.y)<.045){ gC=PAP; gT+=.15; ln(min(.12-abs(l.x),.045-abs(l.y)),.004,a*.3); if(abs(l.x)<.08) ln(l.y+.012*sin(l.x*260.+c.x*9.),.003,a*.3); }
    vec2 k=(f-vec2(.5,.27))*s; float r=length(k); if(r<.032){ gC=BRS; gT+=.3*step(k.x+k.y*-1.,0.); } ln(r-.032,.004,a*.3); 
  } else if(p==8){ gT+=.28*sin(u.x*7.+u.y*3.)*.5+(n-.5)*.25; } // brass
  else if(p==9){ // key-fret frieze with bead lines; cell 0.36
    vec2 q=u/.36; float a=aw(q)*1.; float y=fract(q.y); float yy=(y-.16)/.68; int x=int(floor(fract(q.x)*8.)), r=int(floor(yy*6.)); 
    int R[6]=int[6](255,1,61,37,37,231); if(yy>0.&&yy<1.){ int rr=R[5-clamp(r,0,5)]; float in1=bit(rr,x)?1.:0.; gI=max(gI,in1*.85*smoothstep(.12,.05,a)); } ln(min(y,1.-y)-.05,.014,a); ln(min(y,1.-y)-.1,.004,a);
  } else if(p==10){ // leaded window: bare paper, the brightest thing on the plate
    vec2 s=vec2(.42,.6), q=u/s; q=vec2(q.x+q.y,q.x-q.y)*.5+.5; float a=aw(q); vec2 f=fract(q); ln(edge(f),.03,a); float h=h1(floor(q)); gC=mix(PAP,h>.9?RED*1.5:h>.8?SGE*1.25:PAP*1.04,.35); gT=2.+h*.3;
  } else if(p==12){ // runner carpet: u.x across 0..w (metres), u.y along
    float x=abs(u.x), a=fwidth(u.x); vec2 q=vec2(u.x/.7,u.y/.7); vec2 m=abs(fract(q+.5)-.5); float d=m.x+m.y, b=aw(q); ln(d-.36,.02,b); ln(d-.24,.01,b); if(d<.24) gC=mix(gC,PAR,.55); if(d<.1){ gC=BRS; } ln(d-.1,.01,b); gT+=(n-.5)*.1;
  } else if(p==14){ // coffers with rosettes
    vec2 q=u/1.55, f=fract(q); float a=aw(q), d=edge(f); ln(d-.02,.008,a); ln(d-.09,.006,a); ln(d-.16,.01,a); ln(d-.2,.004,a); gT+=d<.02?.1:d<.09?.0:d<.16?-.22:-.34; vec2 c=f-.5; float r=length(c), th=atan(c.y,c.x); float pet=.12+.045*cos(th*8.); if(r<.19){ gT+=.4; gC=mix(gC,BRS,.75);} ln(r-pet,.007,a); ln(r-.045,.01,a); ln(r-.19,.008,a);
  } else if(p==15){ // running leaf moulding, cell .3
    vec2 q=u/.3; float a=aw(q); vec2 f=fract(q)-vec2(.5,.5); float d=length(f*vec2(1.,.72))-.36; ln(d,.03,a); ln(length(f*vec2(1.3,.72))-.22,.012,a); ln(abs(f.x),.012,a+step(.1,f.y)*9.); ln(abs(abs(f.x)-.5)-.0,.02,a+step(.05,f.y)*9.); gT+=d<0.?.16-.5*max(0.,f.x):-.3;
  } else if(p==16){ // square glazed wall tile with fine crackle
    vec2 s=vec2(.32,.16), q=u/s; q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q), c=floor(q); float a=aw(q), h=h1(c); ln(edge(f),.03,a*.8); gC*=.84+.34*h; gT+=(h-.5)*.36+(f.y>.7&&f.x<.6?.2:0.);
  } else if(p==17){ // cobbles
    vec2 q=u/.34; q.x+=.5*mod(floor(q.y),2.); vec2 c=floor(q), f=fract(q)-.5; float a=aw(q), r=length(pow(abs(f),vec2(2.6))); r=pow(r,1./2.6); ln(r-.44,.03,a); gT+=(h1(c)-.5)*.3+(r>.44?-.5:.3*(f.y-f.x)); 
  } else if(p==18){ // ruled plaster panel ghosting a door that is not there
    gT+=(n-.5)*.12; 
  } else { gT+=(n-.5)*.08; }
}
void main(){
  vec3 n=normalize(vN); int p=int(vA.x+.5); gI=0.; gT=0.; gC=vC; vec2 u=vU;
  pattern(p,u);
  float t=lit(n); 
  if(p==8){ vec3 v=normalize(cameraPosition-vW), h=normalize(v+uKeyDir); t+=pow(max(dot(n,h),0.),18.)*.6; }
  t+=gT*clamp(t*1.2,.25,1.); if(p==10) t=1.8;
  t+=(ns(u*vec2(7.,2.3)+vA.y*17.)-.5)*.1; // the burin's pressure
  vec2 w=u+vec2(ns(u*1.7)-.5,ns(u*1.7+9.)-.5)*.035; float s=mod(vA.y*7.,1.)*.12-.06;
  float a,b,c; bool flr=abs(n.y)>.8;
  a=(p==0||p==5||p==18)?dots(w):cuts(flr?w.y+w.x*.05:w.y+w.x*(.02+s)); b=cuts(w.x*.76+w.y*.65); c=cuts(w.x*.8-w.y*.6);
  g0=vec4(gC*(1.-gI)+INK*gI,clamp(t*.5,0.,1.)); g1=vec4(n*.5+.5,(vA.y*.9+.02)); g3=vec4(1.-uOp); g2=vec4(a,b,c,vA.z);
}`;
export const surfaceMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: VERT, fragmentShader: COMMON + SURF });
export const surfaceMat2 = surfaceMat.clone(); surfaceMat2.uniforms = U; surfaceMat2.side = THREE.DoubleSide;

// hand-drawn plates (signs, clock faces, charts, documents) printed on geometry
export function plateMat(map, { ink = .28, glow = .12, cut = .5, side = THREE.FrontSide } = {}) {
  map.colorSpace = THREE.NoColorSpace; map.anisotropy = 8;
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side, uniforms: { ...U, map: { value: map }, uInk: { value: ink }, uGlow: { value: glow }, uFade: { value: 1 } },
    vertexShader: `out vec3 vN,vW,vC,vA; out vec2 vU; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vC=vec3(1); vA=vec3(0); vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + `uniform sampler2D map; uniform float uInk,uGlow,uFade; void main(){ vec4 m=texture(map,vU); if(m.a<${cut.toFixed(2)}) discard; if(uFade<1.&&h1(floor(gl_FragCoord.xy/2.))>uFade) discard; vec3 n=normalize(vN); float t=lit(n)*(1.-uGlow)+uGlow*1.8; vec2 w=vW.xy+vW.zy*.7; g0=vec4(m.rgb,clamp(t*.5,0.,1.)); g1=vec4(n*.5+.5,.5); g3=vec4(1.-uOp); g2=vec4(cuts(w.y),cuts(w.x*.76+w.y*.65),1.,uInk); if(uFade<1.){ g1=vec4(.5,.5,1.,1.); g2=vec4(1.,1.,1.,0.); } /* no line round every speck */ }` });
}
// the way out of a room: a ring of light turning on the floor, an arrow to the door, and strokes of light rising from it
export function wayMat(up, dir = 1) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, polygonOffset: !up, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...U, uDir: { value: dir }, uGo: { value: 1 }, uNear: { value: 0 } },
    vertexShader: `out vec3 vN,vW,vC,vA; out vec2 vU; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=vec3(0,1,0); vC=vec3(1); vA=vec3(0); vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + `uniform float uDir,uGo,uNear; void main(){ float T=uTime*uGo; vec3 c=vec3(1.,.8,.36);
      ${up ? `float n=30., i=floor(vU.x*n), f=fract(vU.x*n)-.5, h=h1(vec2(i,3.)), y=fract(vU.y*.8-T*(.1+h*.12)+h1(vec2(i,7.))); float top=.5+h*.4+uNear*.2; if(h<.25||vU.y>top||abs(f)>.17*(1.-vU.y/top)+.03||y>.42) discard;`
      : `vec2 p=(vU-.5)*2.; float r=length(p), a=atan(p.y,p.x)/6.28318; bool on=r>.9&&r<.99; on=on||(r>.7&&r<.82&&fract(a*16.+T*.35)<.6); on=on||(r>.6&&r<.63); vec2 q=vec2(p.x,p.y*uDir+sin(T*2.6)*.05); on=on||(q.y>-.34&&q.y<.04&&abs(q.x)<.1)||(q.y>=.04&&q.y<.38&&abs(q.x)<(.38-q.y)*.85); if(r>1.) discard; if(!on) c=vec3(.13,.24,.2);`}
      g0=vec4(c,1.); g1=vec4(.5,1.,.5,.5); g3=vec4(0.); g2=vec4(1.,1.,1.,0.); }` });
}
// paper figures: art carries its own line, so the plate only darkens them a little in shade
export function spriteMat(map) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...U, map: { value: map }, uCell: { value: new THREE.Vector4(0, 0, 1, 1) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFlip: { value: 0 }, uFade: { value: 1 } },
    vertexShader: `uniform vec4 uCell; uniform float uFlip; out vec3 vN,vW,vC,vA; out vec2 vU; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=vec3(0,0,1); vC=vec3(uv,0.); vA=vec3(0); vec2 q=vec2(mix(uv.x,1.-uv.x,uFlip),uv.y); vU=uCell.xy+q*uCell.zw; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + `uniform sampler2D map; uniform vec3 uTint; uniform float uFade; void main(){ vec4 m=texture(map,vU,-.7); /* keep the pen lines crisp */ if(m.a<.55) discard; if(uFade<1.&&h1(floor(gl_FragCoord.xy/2.))>uFade) discard; float t=clamp(lit(normalize(vec3(.25,.35,1.))),.55,1.25)*(.86+.14*smoothstep(0.,.35,vC.y)); g0=vec4(m.rgb*uTint,clamp(t*.5,0.,1.)); g1=vec4(.5,.5,1.,1.); g3=vec4(1.-uOp); g2=vec4(1.,1.,1.,.0); }` });
}
// the figure's own silhouette, hatched onto the floor
export function shadeMat(map, cell, flip) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, map: { value: map }, uCell: cell, uFlip: flip },
    vertexShader: `uniform vec4 uCell; uniform float uFlip; out vec3 vN,vW,vC,vA; out vec2 vU; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=vec3(0,1,0); vC=vec3(uv,0.); vA=vec3(0); vec2 q=vec2(mix(uv.x,1.-uv.x,uFlip),uv.y); vU=uCell.xy+q*uCell.zw; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + `uniform sampler2D map; void main(){ float a=textureLod(map,vU,2.).a; float foot=1.-smoothstep(.6,1.,length((vC.xy-vec2(.5,.035))*vec2(3.4,26.))); if(max(a*(1.-vC.y*.8),foot)<.34) discard; vec2 w=vW.xz; float l=cuts(w.y+w.x*.35); if(l>.62-vC.y*.3) discard; g0=vec4(.17,.13,.115,.6); g1=vec4(.5,1.,.5,1.); g3=vec4(1.-uOp); g2=vec4(1.,1.,1.,0.); }` });
}

const V4 = new THREE.Vector4(), V4M = new THREE.Matrix4(), AO = matchMedia('(pointer:coarse)').matches ? 6 : 10; // samples of the shading in corners
const DEPTHMAT = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
export class Press {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = true; r.setClearColor(0, 1);
    this.sh = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    U.uShadow.value = this.sh.depthTexture; this.lc = new THREE.OrthographicCamera(-20, 20, 20, -20, 1, 90);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { count: 4, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.out = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    this.bare = this.out.clone(); // the same view with the obstacles lifted away
    this.uni = { t0: { value: this.rt.textures[0] }, t1: { value: this.rt.textures[1] }, t2: { value: this.rt.textures[2] }, tD: { value: this.rt.depthTexture }, uRes: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2(.3, 120) }, uPI: { value: new THREE.Matrix4() }, uV: { value: new THREE.Matrix4() }, uPaper: { value: new THREE.Color(.9, .85, .745) }, uFog: { value: new THREE.Vector2(24, 60) }, uS: { value: 1 }, uWipe: { value: 0 }, uRain: { value: 0 }, uTime: U.uTime, uWarm: { value: 0 }, uFocus: { value: 0 } };
    const quad = new THREE.PlaneGeometry(2, 2), vs = `out vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
    this.pm = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: this.uni, vertexShader: vs, fragmentShader: `
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t0,t1,t2,tD; uniform vec2 uRes,uNF,uFog; uniform mat4 uPI,uV; uniform vec3 uPaper; uniform float uS,uWipe,uRain,uTime,uWarm,uFocus;
float h1(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float dep(vec2 u){ float z=texture(tD,u).r*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
vec3 vp(vec2 u,float d){ vec4 q=uPI*vec4(u*2.-1.,.5,1.); vec3 r=q.xyz/q.w; return r/-r.z*d; }
const vec3 INK=vec3(.135,.098,.088);
void main(){
  vec2 px=1./uRes, u=v; vec4 a=texture(t0,u), g=texture(t1,u), w=texture(t2,u); float d=dep(u); bool sky=texture(tD,u).r>=.99999; bool spr=g.a>.99;
  vec2 sp=gl_FragCoord.xy/uS;
  vec3 col;
  float grain=ns(sp*.9)*.5+ns(sp*.23+40.)*.5;
  if(sky){ float k=smoothstep(.2,1.05,v.y)*.55; float l=abs(fract((sp.y+ns(sp*.012)*14.)/6.)-.5)*2.; col=mix(uPaper,INK,.75*smoothstep(k+.12,k-.12,l)*step(.04,k)); }
  else {
    float ao=0.; 
    if(!spr){ vec3 P=vp(u,d), N=normalize(mat3(uV)*(g.xyz*2.-1.)); float rad=.75/d; for(int i=0;i<${AO};i++){ float an=float(i)*2.399+.6, rr=rad*sqrt((float(i)+.6)/${AO}.); vec2 q=u+vec2(cos(an)*uRes.y/uRes.x,sin(an))*rr; if(texture(t1,q).a>.99) continue; vec3 D=vp(q,dep(q))-P; float l=length(D); ao+=max(0.,dot(N,D)/(l+.02)-.12)*smoothstep(1.3,.35,l); } ao=min(1.,ao/${(AO * .46).toFixed(2)}); }
    float L=a.a*2.*(1.-.62*ao); float fog=clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.); fog=1.-(1.-fog)*(1.-fog*.4);
    L=mix(L,1.05,fog*.62);
    float s1=.47*smoothstep(.98,.36,L), s2=.46*smoothstep(.56,.14,L), s3=.46*smoothstep(.32,.04,L), aa=.2;
    float ink=max(max((1.-smoothstep(s1-aa,s1+aa*.6,w.x))*step(.03,s1),(1.-smoothstep(s2-aa,s2+aa*.6,w.y))*step(.03,s2)),(1.-smoothstep(s3-aa,s3+aa*.6,w.z))*step(.03,s3))*w.a;
    float lum=dot(a.rgb,vec3(.3,.6,.1));
    col=a.rgb*mix(vec3(.66,.63,.64),mix(vec3(1.04,1.02,.98),vec3(1.12,1.03,.86),uWarm),smoothstep(.12,.95,L));
    float hi=smoothstep(.62,1.15,L)*(1.-smoothstep(.3,.6,lum))*w.a; col=mix(col,col*1.55+.06,hi*smoothstep(.55,.9,w.x)*.55); // white-line work on dark ground
    col=mix(col,INK,ink*.86*(1.-fog*.55));
    col=mix(col,uPaper,fog*.7);
    // contour: depth creases, folds of the surface, and object boundaries
    if(!spr){ vec2 wob=(vec2(ns(sp*.045),ns(sp*.045+30.))-.5)*1.7*px*uS; float t=(1.05+.5*ns(sp*.02+9.))*uS*clamp(9./d,.62,1.25); vec2 e=px*t; vec2 c=u+wob; float dc=dep(c); vec4 gc=texture(t1,c); float E=0.; bool near=false;
      for(int i=0;i<2;i++){ vec2 o1=i==0?vec2(e.x,0.):vec2(0.,e.y); vec4 p=texture(t1,c+o1), q=texture(t1,c-o1); if(p.a>.99||q.a>.99){ near=true; continue; } float da=dep(c+o1), db=dep(c-o1); E=max(E,smoothstep(.012,.035,abs(da+db-2.*dc)/dc)); E=max(E,smoothstep(.28,.7,length(p.xyz-gc.xyz)+length(q.xyz-gc.xyz))); if(abs(p.a-gc.a)>.004||abs(q.a-gc.a)>.004) E=max(E,.9); }
      if(near) E=0.; col=mix(col,INK,E*.93*(1.-fog*.72)); }
  }
  if(uRain>0.){ float T=floor(uTime*14.); for(int i=0;i<3;i++){ float f=float(i), sc=26.+f*13.; vec2 q=vec2((sp.x+sp.y*.16)/sc,sp.y/(230.+f*90.)+T*(.37+f*.09)); q.y+=h1(vec2(floor(q.x),f))*9.; float h=h1(floor(q)+f*3.); if(h>.62){ float x=fract(q.x)-h1(floor(q)+5.)*.9; float l=smoothstep(1.3/sc,.35/sc,abs(x))*step(fract(q.y),.42); col=mix(col,mod(f,2.)<.5?uPaper*1.05:INK,l*.5*uRain); } } }
  vec2 c=v-.5; float vg=smoothstep(.42,.86,length(c*vec2(1.02,1.12))); float vl=abs(fract((sp.x*.7+sp.y*.72)/5.)-.5)*2.; col=mix(col,INK,.7*(1.-smoothstep(vg*.8-.15,vg*.8+.12,vl))*step(.05,vg));
  col*=.955+.09*grain; 
  if(uWipe>0.){ float k=uWipe*1.7-.7*(length(c)*1.5); float x1=abs(fract((sp.x*.7+sp.y*.7)/9.)-.5)*2., x2=abs(fract((sp.x*.7-sp.y*.7)/9.)-.5)*2.; float q=min(smoothstep(k-.12,k+.05,x1),smoothstep(k*1.0-.4,k-.25,x2)); if(k>0.) col=mix(INK,col,uWipe>.995?0.:q); }
  o=vec4(col,1.);
}` });
    this.fm = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { t: { value: this.out.texture }, tB: { value: this.bare.texture }, tV: { value: this.rt.textures[3] }, uVeil: { value: 0 }, p: { value: new THREE.Vector2() } }, vertexShader: vs, fragmentShader: `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t,tB,tV; uniform vec2 p; uniform float uVeil; // resolve + gentle edge smoothing
vec3 soft(sampler2D t){ vec3 m=texture(t,v).rgb; vec3 a=texture(t,v+p*vec2(.5,.25)).rgb,b=texture(t,v+p*vec2(-.5,-.25)).rgb,c=texture(t,v+p*vec2(-.25,.5)).rgb,d=texture(t,v+p*vec2(.25,-.5)).rgb; return m*.2+(a+b+c+d)*.2; }
void main(){ vec3 c=soft(t); if(uVeil>0.){ float k=texture(tV,v).r; for(int i=0;i<8;i++){ float a=float(i)*.785; k=max(k,texture(tV,v+p*2.*vec2(cos(a),sin(a))).r); } if(k>0.) c=mix(c,soft(tB),k); } o=vec4(c,1.); }` });
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(quad, this.pm); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.Camera();
    this.scale = 1;
  }
  size(w, h, dpr) { this.w = w; this.h = h; const s = Math.max(1, dpr) * this.scale, W = Math.round(w * s), H = Math.round(h * s); this.r.setPixelRatio(1); this.r.setSize(Math.round(w * dpr), Math.round(h * dpr), false); this.rt.setSize(W, H); this.out.setSize(W, H); this.bare.setSize(W, H); this.uni.uRes.value.set(W, H); this.uni.uS.value = H / h; this.fm.uniforms.p.value.set(1 / W, 1 / H); U.uPx.value = 3.3 * Math.max(1, H / h); }
  shadows(scene, c, R, dir) {
    U.uKeyDir.value.copy(dir).normalize(); const l = this.lc; l.position.copy(c).addScaledVector(U.uKeyDir.value, 45); l.lookAt(c); l.left = l.bottom = -R; l.right = l.top = R; l.updateProjectionMatrix(); l.updateMatrixWorld(); U.uShadowM.value.multiplyMatrices(l.projectionMatrix, l.matrixWorldInverse);
    const hid = []; scene.traverse(o => { if (o.userData.noShade && o.visible) { hid.push(o); o.visible = false; } }); const sm = this.sh.depthTexture; U.uShadow.value = null; scene.overrideMaterial = DEPTHMAT; this.r.setRenderTarget(this.sh); this.r.clear(); this.r.render(scene, l); scene.overrideMaterial = null; U.uShadow.value = sm; hid.forEach(o => o.visible = true); this.r.setRenderTarget(null);
  }
  // the part of the page the obstacles cover, in pixels: only that much has to be printed a second time
  patch(cam, L) { const { x: W, y: H } = this.uni.uRes.value, m = V4M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); let a = 1, b = 1, c = -1, d = -1; for (const o of L) { const p0 = o.n?.fig.group.position, B = p0 ? [p0.x - .75, p0.y, p0.z, p0.x + .75, p0.y + 2.2, p0.z] : o.b; if (!B || !(B[0] <= B[3])) return [0, 0, W, H]; for (let i = 0; i < 8; i++) { const p = V4.set(B[i & 1 ? 3 : 0], B[i & 2 ? 4 : 1], B[i & 4 ? 5 : 2], 1).applyMatrix4(m); if (p.w < .05) return [0, 0, W, H]; const x = p.x / p.w, y = p.y / p.w; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } }
    const g = 14, X = Math.max(0, Math.floor((a * .5 + .5) * W) - g), Y = Math.max(0, Math.floor((b * .5 + .5) * H) - g); return [X, Y, Math.max(1, Math.min(W, Math.ceil((c * .5 + .5) * W) + g) - X), Math.max(1, Math.min(H, Math.ceil((d * .5 + .5) * H) + g) - Y)]; }
  // veiled: obstacles ({meshes}) less than solid. The view is printed once without them and once with, then blended.
  render(scene, cam, veiled = []) {
    const u = this.uni, r = this.r; u.uNF.value.set(cam.near, cam.far); u.uPI.value.copy(cam.projectionMatrixInverse); u.uV.value.copy(cam.matrixWorldInverse);
    const print = to => { r.setRenderTarget(this.rt); r.render(scene, cam); this.qm.material = this.pm; r.setRenderTarget(to); r.render(this.qs, this.qc); };
    if (veiled.length) { const M = veiled.flatMap(o => o.meshes).filter(m => m.visible); for (const m of M) m.visible = false; const q = this.patch(cam, veiled); for (const t of [this.rt, this.bare]) { t.scissor.set(...q); t.scissorTest = true; } print(this.bare); this.rt.scissorTest = this.bare.scissorTest = false; for (const m of M) m.visible = true; }
    print(this.out); this.fm.uniforms.uVeil.value = veiled.length ? 1 : 0; this.qm.material = this.fm; r.setRenderTarget(null); r.render(this.qs, this.qc);
  }
}
