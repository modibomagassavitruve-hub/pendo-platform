// Logo PENDO en 3D : des objets de l'économie africaine tournent, s'assemblent en logo, puis repartent (boucle de 10 s).
// Adapté de l'animation des réels (claude/outils-reel/collage/sig.js).
import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const C={or:0xE8AA0B,terre:0xB03F10,vert:0x1E4D3A,creme:0xFAF3E8,sable:0xF2DDB4,encre:0x1A1410,bordeaux:0x7E2B2B};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),IO=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},E=x=>1-Math.pow(1-cl(x),4),mix=(a,b,p)=>a+(b-a)*p,H=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};

export function mountLogo3D(canvas,opt={}){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.setClearColor(0x000000,0);
  const S=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);cam.position.set(0,0,15);
  const st=new T.Scene();st.background=new T.Color(0x0b0705);
  const pan=(x,y,z,w,h,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
  pan(0,9,3,9,3,0xfff4df,9);pan(-9,2,2,2.2,10,0xfff1d8,7);pan(9,0,2,2,11,0xff7a3c,7);pan(-5,-6,5,6,1.6,0x3fae83,6);pan(6,6,-6,5,2,C.sable,6);pan(0,-9,0,7,3,C.terre,4);pan(-7,6,-7,2,7,0x59d0a4,4);pan(3,2,10,1.2,5,0xffffff,5);
  const pm=new T.PMREMGenerator(r);S.environment=pm.fromScene(st,.015).texture;
  const k=new T.DirectionalLight(0xfff1d8,2.6);k.position.set(4,8,7);S.add(k);const k2=new T.DirectionalLight(0xff9a5c,1.1);k2.position.set(-6,-3,4);S.add(k2);

  const laque=new T.MeshPhysicalMaterial({color:0x2c8a66,roughness:.2,metalness:.88,clearcoat:.6,clearcoatRoughness:.08,envMapIntensity:1.15});
  const L=new T.Group(),u=.0285,tb=.155,g=(x,y)=>{const m=new T.Mesh(new T.TorusGeometry(32*u,tb,48,160),laque);m.position.set((x-92)*u,(75-y)*u,0);return m};
  const b1=g(60,48),b2=g(124,48),ti=new T.Mesh(new T.CapsuleGeometry(tb,118*u,24,48),laque);L.add(b1,b2,ti);S.add(L);const P0=[b1,b2,ti].map(m=>m.position.clone());

  const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.38,metalness:0,clearcoat:.55,clearcoatRoughness:.25,envMapIntensity:.55,...o}),me=(g,m,p=[0,0,0],q=[0,0,0])=>{const x=new T.Mesh(g,m);x.position.set(...p);x.rotation.set(...q);return x},G=(...a)=>{const x=new T.Group();x.add(...a);return x};
  const orM=M(C.sable),relief=M(0x2c8a66,{metalness:.85,roughness:.22,envMapIntensity:1.1}),F={
  piece:()=>G(me(new T.CylinderGeometry(.5,.5,.11,64),orM),me(new T.TorusGeometry(.42,.035,16,64),relief,[0,.06,0],[Math.PI/2,0,0]),me(new T.TorusGeometry(.42,.035,16,64),relief,[0,-.06,0],[Math.PI/2,0,0]),me(new T.TorusGeometry(.13,.035,12,40),relief,[-.13,.07,-.08],[Math.PI/2,0,0]),me(new T.TorusGeometry(.13,.035,12,40),relief,[.13,.07,-.08],[Math.PI/2,0,0]),me(new T.CapsuleGeometry(.032,.42,6,12),relief,[0,.07,.02],[Math.PI/2,0,0])),
  barres:()=>G(...[.4,.62,.86,1.15].map((h,i)=>me(new RB(.2,h,.2,4,.04),M([C.vert,C.terre,C.sable,C.bordeaux][i]),[(i-1.5)*.26,h/2-.5,0]))),
  conteneur:()=>G(me(new RB(1.3,.55,.55,3,.02),M(C.terre)),...Array.from({length:11},(_,i)=>me(new T.BoxGeometry(.045,.48,.6),M(0x8f330c),[-.55+i*.11,0,0]))),
  baril:()=>G(me(new T.CylinderGeometry(.33,.33,.92,48),M(C.vert)),...[-.42,-.14,.14,.42].map(y=>me(new T.TorusGeometry(.335,.028,12,48),M(0x2f6b52),[0,y,0],[Math.PI/2,0,0])),me(new T.CylinderGeometry(.06,.06,.04,20),orM,[.15,.47,0])),
  cafe:()=>{const a=me(new T.SphereGeometry(.36,40,28),M(0x6b3f27));a.scale.set(1,.62,.74);const c=new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>{const q=i/39*Math.PI;return new T.Vector3(Math.cos(q)*.352,Math.sin(q)*.216,.022*Math.sin(q*3.2))}));return G(a,me(new T.TubeGeometry(c,60,.022,8),M(0x24130a)))},
  maison:()=>G(me(new RB(.72,.52,.6,3,.03),M(C.creme),[0,-.14,0]),me(new T.ConeGeometry(.66,.46,4),M(C.terre),[0,.34,0],[0,Math.PI/4,0]),me(new T.BoxGeometry(.17,.3,.03),M(C.vert),[0,-.25,.31])),
  solaire:()=>G(me(new RB(1.05,.05,.7,3,.02),M(C.creme)),...Array.from({length:12},(_,i)=>me(new T.BoxGeometry(.22,.02,.18),M(0x16382b,{roughness:.12,envMapIntensity:1.4}),[-.36+(i%4)*.24,.035,-.21+Math.floor(i/4)*.21]))),
  tel:()=>G(me(new RB(.52,1,.075,5,.07),M(C.encre,{roughness:.15})),me(new RB(.45,.88,.01,3,.03),M(C.creme,{emissive:C.sable,emissiveIntensity:.25}),[0,0,.042]),...[.16,.27,.42].map((h,i)=>me(new T.BoxGeometry(.08,h,.012),M([C.terre,C.vert,C.bordeaux][i]),[-.12+i*.12,-.22+h/2,.052]))),
  gemme:()=>me(new T.OctahedronGeometry(.38,0),M(0x9fe0c4,{roughness:.05,metalness:.1,envMapIntensity:1.8,iridescence:1,flatShading:true})),
  feuille:()=>{const s=new T.Shape();s.moveTo(0,-.5);s.bezierCurveTo(.42,-.25,.36,.3,0,.55);s.bezierCurveTo(-.36,.3,-.42,-.25,0,-.5);return G(me(new T.ExtrudeGeometry(s,{depth:.03,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:24}),M(0x2f7a58)),me(new T.CapsuleGeometry(.018,.95,6,10),M(C.sable),[0,0,.055]))}};
  const noms=['piece','conteneur','cafe','barres','gemme','baril','piece','tel','feuille','maison','piece','solaire','cafe','gemme','piece','barres','conteneur','feuille'];
  const O=noms.map((n,i)=>{const m=F[n](),R=1.35+1.65*Math.sqrt((i+.7)/noms.length);S.add(m);return{m,a:i*2.39996,R,z:(H(i)-.5)*2.4,v:.55+H(i+3)*.5,r:[H(i+5)*6,H(i+6)*6,H(i+7)*6],w:[(H(i+11)-.5)*3,(H(i+12)-.5)*3,(H(i+13)-.5)*2]}});
  const pg=new T.BufferGeometry(),np=150,pp=new Float32Array(np*3);pg.setAttribute('position',new T.BufferAttribute(pp,3));const pts=new T.Points(pg,new T.PointsMaterial({color:C.or,size:.05,transparent:true,opacity:.9}));S.add(pts);
  const lum=new T.PointLight(0xfff1d8,0,14);lum.position.set(0,0,2.5);S.add(lum);

  let ax=1.25,ay=1.0; // étirement de l'orbite selon le format
  const objets=(t,ray,ech)=>O.forEach((o,i)=>{const a=o.a+t*o.v*1.1,R=o.R*ray;o.m.position.set(Math.cos(a)*R*ax,Math.sin(a)*R*ay,o.z*ray+Math.sin(a*1.3+i)*.4*ray);o.m.rotation.set(o.r[0]+t*o.w[0],o.r[1]+t*o.w[1],o.r[2]+t*o.w[2]);const s=.8*(1+(H(i+9)-.5)*.35)*ech;o.m.visible=s>.01;o.m.scale.setScalar(Math.max(s,.001))});
  const d=[[-2.1,2.0,1.2],[2.3,1.4,1.6],[.2,-3.0,.8]],ro=[[1.6,-2.2,.9],[-1.8,1.9,-1.1],[.8,2.4,1.5]];
  const morceaux=q=>[b1,b2,ti].forEach((m,i)=>{m.position.set(P0[i].x+d[i][0]*q,P0[i].y+d[i][1]*q,d[i][2]*q);m.rotation.set(ro[i][0]*q,ro[i][1]*q,ro[i][2]*q)});
  const dust=(e,op)=>{for(let i=0;i<np;i++){const a=i*2.4,b=(H(i)*2-1),s=(1.2+H(i+50)*4.2)*E(e);pp[i*3]=Math.cos(a)*Math.sqrt(1-b*b)*s*ax;pp[i*3+1]=b*s*ay;pp[i*3+2]=Math.sin(a)*Math.sqrt(1-b*b)*s*.6}pg.attributes.position.needsUpdate=true;pts.visible=op>0.01;pts.material.opacity=op};

  const CY=10, sc=opt.scale||1.45;
  // t dans [0,CY) : 0-3 orbite, 3-4.6 assemblage, 4.6-8.8 pause, 8.8-10 éclatement
  function frame(T0){
    const t=T0%CY; let q,imp,ray,ech,ls,rotY,fl=0;
    if(t<3){ // orbite large, logo éclaté invisible
      objets(T0,mix(.82,.74,t/3),1);L.visible=false;dust(0,0);
    }else if(t<4.6){ // les objets s'engouffrent, le logo se forme
      const u2=t-3;imp=IO(u2/.7);objets(T0+imp*2,mix(.74,.04,imp),1-IO((u2-.45)/.3));
      q=1-E((u2-.35)/.9);L.visible=u2>.3;morceaux(q);ls=mix(.4,1,E((u2-.3)/.5));L.scale.setScalar(ls*sc);
      L.rotation.set(0,mix(-2.4,0,E((u2-.3)/1.3)),0);fl=u2>.4?Math.exp(-(u2-.4)*4.2):0;dust(cl((u2-.4)/.9),.95*(1-cl((u2-.6)/1.0)));
    }else if(t<8.8){ // pause : le logo respire
      const u2=t-4.6;objets(T0,.04,0);L.visible=true;morceaux(0);L.scale.setScalar(sc*(1+.015*Math.sin(u2*1.6)));
      L.rotation.set(.12*Math.sin(u2*1.1),.42*Math.sin(u2*1.05)*cl(u2/.6),0);dust(1,0);
    }else{ // éclatement vers les objets
      const u2=(t-8.8)/1.2,p=E(u2);objets(T0,mix(.05,.82,p),cl(u2*4));L.visible=p<.85;morceaux(p*2.2);L.scale.setScalar(sc*mix(1,1.15,p));
      L.rotation.set(0,mix(0,.6,p),0);fl=u2<.4?Math.exp(-u2*8)*.7:0;dust(0,0);
    }
    lum.intensity=30*fl;r.render(S,cam);
  }
  function resize(){const w=canvas.clientWidth||600,h=canvas.clientHeight||600;r.setSize(w,h,false);cam.aspect=w/h;const asp=w/h;ax=asp>1?1.1*Math.min(asp,1.5):1.0;ay=asp>1?.95:1.25;cam.position.z=asp<1?17:15;cam.updateProjectionMatrix()}
  resize();
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,visible=true,t0=performance.now()-3000;
  let stopped=false;const loop=now=>{raf=0;if(stopped)return;if(reduce&&reduce.matches){frame(6);return}frame((now-t0)/1000);if(visible)raf=requestAnimationFrame(loop)};
  const start=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  let io=null,rsz=null;
  if('IntersectionObserver'in window){io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start()}).observe(canvas)}
  if('ResizeObserver'in window){rsz=new ResizeObserver(()=>{resize();if(reduce&&reduce.matches)frame(6)}).observe(canvas)}
  if(reduce)reduce.addEventListener&&reduce.addEventListener('change',()=>start());
  start();
  return {stop(){stopped=true;visible=false;io&&io.disconnect();rsz&&rsz.disconnect();if(raf)cancelAnimationFrame(raf);r.dispose();pm.dispose()}};
}
