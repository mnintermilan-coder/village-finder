// (c) 2026 the owner of github.com/mnintermilan-coder. All rights reserved.
// 3D arena and fighters, drawn with three.js (MIT licence, see three-LICENSE.txt)
import * as THREE from './three.module.min.js';
const R3={ok:false};window.R3=R3;
let ren,scene,cam,cv,figs=[],camP=new THREE.Vector3(0,1.6,8),camT=new THREE.Vector3(0,1,0);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
R3.init=function(c){
  if(ren){resize();return true}
  try{ren=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'})}catch(e){return false}
  cv=c;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
  scene=new THREE.Scene();
  scene.background=canvasTex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#05060f');gr.addColorStop(.55,'#1b1640');gr.addColorStop(1,'#3a1d3c');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  scene.fog=new THREE.Fog(0x1b1434,16,42);
  cam=new THREE.PerspectiveCamera(38,1,.1,120);
  scene.add(new THREE.HemisphereLight(0xc8d8ff,0x40283a,1.1));
  const sun=new THREE.DirectionalLight(0xfff1e0,2.6);sun.position.set(2.5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-3,near:1,far:25});sun.shadow.bias=-.0005;scene.add(sun);
  const rimB=new THREE.PointLight(0x4f7dff,30,14);rimB.position.set(-5,3.5,-3);scene.add(rimB);
  const rimO=new THREE.PointLight(0xff8a3d,30,14);rimO.position.set(5,3.5,-3);scene.add(rimO);
  // ring
  const mat=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8},o));
  const canvasTop=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#1d3c8f';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.03})`;g.fillRect(Math.random()*w,Math.random()*h,80,80)}
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=10;g.strokeRect(20,20,w-40,h-40);g.beginPath();g.arc(w/2,h/2,120,0,7);g.stroke();
    g.fillStyle='rgba(255,211,77,.55)';g.font='900 86px system-ui,sans-serif';g.textAlign='center';g.fillText('DUO ARENA',w/2,h/2+30)});
  const top=new THREE.Mesh(new THREE.BoxGeometry(9.2,.5,5.4),[mat({color:0x16244f}),mat({color:0x16244f}),mat({map:canvasTop,roughness:.9}),mat({color:0x0d1530}),mat({color:0x16244f}),mat({color:0x16244f})]);
  top.position.y=-.25;top.receiveShadow=true;scene.add(top);
  const apron=new THREE.Mesh(new THREE.BoxGeometry(9.6,1,5.8),mat({map:canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#0c0f1e';g.fillRect(0,0,w,h);g.fillStyle='#ffd34d';g.font='900 64px system-ui';g.textAlign='center';g.fillText('★  DUO ARENA  ★',w/2,88)})}));
  apron.position.y=-.9;scene.add(apron);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),mat({color:0x0b0a16,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.4;floor.receiveShadow=true;scene.add(floor);
  const postM=mat({color:0xdadde8,metalness:.6,roughness:.35}),padM=[mat({color:0x3d7bff}),mat({color:0xff8a3d})];
  for(const sx of [-1,1])for(const sz of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.7,12),postM);p.position.set(sx*4.5,.85,sz*2.6);p.castShadow=true;scene.add(p);
    const pad=new THREE.Mesh(new THREE.BoxGeometry(.22,1.15,.22),padM[sx<0?0:1]);pad.position.set(sx*4.5,.9,sz*2.6);scene.add(pad)}
  const ropeM=[mat({color:0xff3b3b,roughness:.5}),mat({color:0xf2f2f2,roughness:.5}),mat({color:0x3d7bff,roughness:.5})];
  const rope=(a,b,m)=>{const d=b.clone().sub(a),r=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,d.length(),8),m);r.position.copy(a).add(b).multiplyScalar(.5);r.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());r.castShadow=true;scene.add(r)};
  [.5,.9,1.3].forEach((h,i)=>{rope(V(-4.5,h,-2.6),V(4.5,h,-2.6),ropeM[i]);rope(V(-4.5,h,-2.6),V(-4.5,h,2.6),ropeM[i]);rope(V(4.5,h,-2.6),V(4.5,h,2.6),ropeM[i])});
  // crowd
  const n=420,crowd=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.22,.45,4,8),mat({roughness:1}),n),heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,10,8),mat({roughness:.9}),n),m4=new THREE.Matrix4(),col=new THREE.Color();
  for(let i=0;i<n;i++){const row=i%7,a=(Math.random()-.5)*2.6,r=10+row*1.4,x=Math.sin(a)*r*1.6,z=-Math.cos(a)*r*.9-1,y=-1+row*.55;
    m4.makeTranslation(x,y,z);crowd.setMatrixAt(i,m4);col.setHSL(Math.random(),.5,.25+Math.random()*.15);crowd.setColorAt(i,col);
    m4.makeTranslation(x,y+.55,z);heads.setMatrixAt(i,m4);col.setHSL(.07,.4,.25+Math.random()*.25);heads.setColorAt(i,col)}
  scene.add(crowd);scene.add(heads);R3.crowd=crowd;
  // light beams
  for(const x of [-6,0,6]){const b=new THREE.Mesh(new THREE.ConeGeometry(1.6,14,24,1,true),new THREE.MeshBasicMaterial({color:0x9fb8ff,transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide}));b.position.set(x,7,-3);scene.add(b)}
  R3.ok=true;resize();addEventListener('resize',resize);return true};
function resize(){if(!ren)return;const w=cv.clientWidth||1,h=cv.clientHeight||1;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}

/* ---------- fighter model ---------- */
function faceTexture(p){return canvasTex(512,512,(g,w)=>{g.fillStyle=p.skin;g.fillRect(0,0,w,w);
  const m=document.createElement('canvas');m.width=m.height=w;const x=m.getContext('2d');x.drawImage(p.c,0,0,w,w);
  x.globalCompositeOperation='destination-in';const gr=x.createRadialGradient(w/2,w*.52,w*.3,w/2,w*.52,w*.5);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,w,w);
  g.drawImage(m,0,0)})}
function faceCap(r){const geo=new THREE.SphereGeometry(r,40,32,Math.PI/2-1.05,2.1,.5,1.95),pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){uv.setXY(i,.5+pos.getX(i)/(r*1.9),.5+(pos.getY(i)+r*.08)/(r*1.9))}uv.needsUpdate=true;return geo}
function build(i){const p=P[i],g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
  const M=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.7},o));
  const skin=M({color:new THREE.Color(p.skin),roughness:.62}),shirt=M({color:new THREE.Color(COL[i]),roughness:.75}),shorts=M({color:new THREE.Color(i?0x3a1a08:0x0c1c4a)}),
    glove=M({color:new THREE.Color(i?0xff5a2a:0x2a62ff),roughness:.35,metalness:.05}),shoe=M({color:0x1a1a1f}),hairM=M({color:new THREE.Color(p.hair),roughness:.9}),belt=M({color:0xffd34d,metalness:.4,roughness:.4});
  const mats=[skin,shirt,shorts];
  const mesh=(geo,m,par,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;par.add(o);return o};
  const joint=(par,x,y,z)=>{const j=new THREE.Group();j.position.set(x,y,z);par.add(j);return j};
  const hips=joint(inner,0,.98,0);
  mesh(new THREE.CylinderGeometry(.19,.17,.26,16),shorts,hips,0,-.05,0).scale.set(1.15,1,.8);
  mesh(new THREE.CylinderGeometry(.195,.195,.07,16),belt,hips,0,.08,0).scale.set(1.15,1,.82);
  const spine=joint(hips,0,.1,0);
  mesh(new THREE.CapsuleGeometry(.17,.34,6,16),shirt,spine,0,.27,0).scale.set(1.3,1,.78);
  const chest=joint(spine,0,.46,0);
  const neck=joint(chest,0,.08,0);mesh(new THREE.CylinderGeometry(.055,.065,.12,12),skin,neck,0,.02,0);
  const head=joint(neck,0,.17,0);
  mesh(new THREE.SphereGeometry(.125,32,24),skin,head).scale.set(1,1.12,1.04);
  const face=new THREE.Mesh(faceCap(.128),M({map:faceTexture(p),roughness:.65}));face.scale.set(1,1.12,1.04);head.add(face);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.134,32,16,0,Math.PI*2,0,1.25),hairM);hair.rotation.x=-.5;hair.scale.set(1.02,1.1,1.06);hair.position.set(0,.012,-.008);head.add(hair);
  for(const s of [-1,1])mesh(new THREE.SphereGeometry(.03,10,8),skin,head,s*.125,-.005,-.005).scale.set(.6,1,1);
  const arm=s=>{const sh=joint(chest,s*.25,-.02,0);mesh(new THREE.SphereGeometry(.075,12,10),shirt,sh);mesh(new THREE.CapsuleGeometry(.058,.2,4,12),skin,sh,0,-.15,0);
    const el=joint(sh,0,-.3,0);mesh(new THREE.CapsuleGeometry(.05,.18,4,12),skin,el,0,-.13,0);const gl=mesh(new THREE.SphereGeometry(.095,16,12),glove,el,0,-.31,.01);gl.scale.set(.9,1,1.15);return[sh,el]};
  const [shL,elL]=arm(1),[shR,elR]=arm(-1);
  const leg=s=>{const hp=joint(hips,s*.1,-.08,0);mesh(new THREE.CapsuleGeometry(.085,.26,4,12),shorts,hp,0,-.16,0);mesh(new THREE.CapsuleGeometry(.075,.14,4,12),skin,hp,0,-.33,0);
    const kn=joint(hp,0,-.43,0);mesh(new THREE.CapsuleGeometry(.065,.3,4,12),skin,kn,0,-.2,0);const ft=mesh(new THREE.BoxGeometry(.11,.08,.26),shoe,kn,0,-.42,.05);return[hp,kn]};
  const [hpL,knL]=leg(1),[hpR,knR]=leg(-1);
  const J={hips,spine,chest,neck,head,shL,elL,shR,elR,hpL,knL,hpR,knR};
  const cur={};for(const k in J)cur[k]={x:0,y:0,z:0};
  scene.add(g);return{g,inner,J,cur,mats,ry:0,ko:0}}
R3.setFighters=function(){for(const f of figs){scene.remove(f.g);f.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}figs=[build(0),build(1)]};

/* ---------- poses ---------- */
const lerp=(a,b,t)=>a+(b-a)*t;
function target(f){const T={hips:{x:0,y:0,z:0},spine:{x:.08,y:0,z:0},chest:{x:0,y:0,z:0},neck:{x:.05,y:-.35*f.dir,z:0},head:{x:0,y:0,z:0},
    shL:{x:-1.05,y:0,z:.3},elL:{x:-2.0,y:0,z:0},shR:{x:-.8,y:0,z:-.3},elR:{x:-2.1,y:0,z:0},hpL:{x:-.35,y:0,z:.1},knL:{x:.5,y:0,z:0},hpR:{x:.2,y:0,z:-.1},knR:{x:.35,y:0,z:0}};
  let drop=.04+Math.sin(f.t*6)*.015,fast=false;
  const mv=f.act&&MV[f.act.k];let ext=0;if(mv){const t=f.act.t,p=Math.min(1,t/mv.a0);ext=t<mv.a1?p:Math.max(0,1-(t-mv.a1)/(mv.dur-mv.a1))}
  if(Math.abs(f.vx)>40&&f.y===0&&!f.act&&f.stun<=0&&!f.ko){const s=Math.sin(f.t*13);T.hpL.x+=.45*s;T.hpR.x-=.45*s;T.knL.x+=Math.max(0,-s)*.6;T.knR.x+=Math.max(0,s)*.6}
  if(f.y<-5&&!f.ko){T.hpL.x=-1;T.knL.x=1.5;T.hpR.x=-.6;T.knR.x=1.3;drop=0}
  if(f.act&&f.act.k==='punch'){fast=true;T.shR.x=lerp(-.8,-1.6,ext);T.shR.z=lerp(-.3,-.05,ext);T.elR.x=lerp(-2.1,-.05,ext);T.chest.y=.5*ext;T.spine.x=.08+.12*ext;T.shL.x=-1.2;T.elL.x=-2.2}
  if(f.act&&f.act.k==='kick'){fast=true;T.hpR.x=lerp(.2,-1.55,ext);T.knR.x=lerp(.35,.08,ext);T.spine.x=.08-.3*ext;T.knL.x=.3;T.hpL.x=-.15;T.shL.z=.5;T.shR.z=-.5}
  if(f.act&&f.act.k==='super'){fast=true;for(const s of ['L','R']){T['sh'+s].x=lerp(-1,-1.6,ext);T['el'+s].x=lerp(-2,-.1,ext);T['sh'+s].z=s==='L'?.12:-.12}T.spine.x=.08+.4*ext;T.hpL.x=-.8*ext-.3;T.knL.x=.9;T.hpR.x=.6*ext;drop+=.08*ext}
  if(f.block&&!f.act){for(const s of ['L','R']){T['sh'+s].x=-1.45;T['el'+s].x=-2.35;T['sh'+s].z=s==='L'?.12:-.12}T.neck.x=.3;T.spine.x=.2;drop+=.06}
  if(f.stun>0&&!f.ko){T.spine.x=-.4;T.neck.x=-.45;T.shL.x=-.4;T.shL.z=.8;T.shR.x=-.3;T.shR.z=-.8;T.elL.x=-.5;T.elR.x=-.5;fast=true}
  if(f.ko){T.shL={x:-2.6,y:0,z:.6};T.shR={x:-2.6,y:0,z:-.6};T.elL.x=T.elR.x=-.2;T.hpL.x=T.hpR.x=-.1;T.knL.x=T.knR.x=.1;T.spine.x=0;T.neck.x=-.2}
  return{T,drop,fast}}
R3.draw=function(F,dt,shake){if(!R3.ok||!figs.length)return;
  if(cv.width!==Math.round(cv.clientWidth*ren.getPixelRatio()))resize();
  for(const f of F){const m=figs[f.i],{T,drop,fast}=target(f),k=Math.min(1,dt*(fast?28:14));
    for(const j in T){const c=m.cur[j],t=T[j];c.x=lerp(c.x,t.x,k);c.y=lerp(c.y,t.y,k);c.z=lerp(c.z,t.z,k);m.J[j].rotation.set(c.x,c.y,c.z)}
    const ry=f.dir*(Math.PI/2-.62);m.ry=lerp(m.ry||ry,ry,Math.min(1,dt*10));m.g.rotation.y=m.ry;
    m.g.position.set((f.x-400)/100,-f.y/100,0);m.inner.position.y=-drop;
    m.ko=lerp(m.ko,f.ko&&f.y>-3?1:0,Math.min(1,dt*5));m.inner.rotation.x=-m.ko*1.5;m.inner.position.y+=m.ko*.13;m.inner.position.z=-m.ko*.15;
    const sq=f.squash;m.J.head.scale.set(1+sq*.25,1-sq*.2,1+sq*.2);
    for(const mt of m.mats)mt.emissive.setRGB(f.flash>0?.55:0,f.flash>0?.05:0,0)}
  const mx=(F[0].x+F[1].x)/200-4,spread=Math.abs(F[0].x-F[1].x)/100,hf=2*Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*cam.aspect);
  const dist=Math.max(3.6,(spread+1.9)/2/Math.tan(hf/2),1.45/Math.tan(THREE.MathUtils.degToRad(cam.fov/2)));
  camP.lerp(V(mx*.92,1.35+dist*.09,dist),Math.min(1,dt*3));camT.lerp(V(mx,1.0,0),Math.min(1,dt*4));
  cam.position.copy(camP);if(shake)cam.position.add(V((Math.random()-.5)*shake*.006,(Math.random()-.5)*shake*.006,0));cam.lookAt(camT);
  if(R3.crowd){R3.crowd.position.y=Math.abs(Math.sin(performance.now()/260))*.05}
  ren.render(scene,cam)};
R3.project=function(gx,h){const v=V((gx-400)/100,h,0).project(cam);return{x:(v.x+1)/2*cv.clientWidth,y:(1-v.y)/2*cv.clientHeight}};
