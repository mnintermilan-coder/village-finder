// (c) 2026 the owner of github.com/mnintermilan-coder. All rights reserved.
// 3D arena and fighters, drawn with three.js (MIT licence, see three-LICENSE.txt)
import * as THREE from './three.module.min.js';
import {EffectComposer} from './jsm/postprocessing/EffectComposer.js';
import {RenderPass} from './jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './jsm/postprocessing/OutputPass.js';
const R3={ok:false};window.R3=R3;
let ren,scene,cam,cv,comp,bloom,figs=[],camP=new THREE.Vector3(0,3,11),camT=new THREE.Vector3(0,1,0),torches=[],balls=[],parts,partData=[],rings=[],seenFx=0,clock=0;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),WX=gx=>(gx-400)/100;

function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function stoneTex(w,h,rep,tint){return canvasTex(w,h,(g,W,H)=>{g.fillStyle=tint;g.fillRect(0,0,W,H);const bw=W/4,bh=H/4;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const l=30+Math.random()*26;g.fillStyle=`hsl(${25+Math.random()*15},${10+Math.random()*8}%,${l}%)`;g.fillRect(x*bw+3,y*bh+3,bw-6,bh-6);
    for(let k=0;k<90;k++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},0,${Math.random()*.06})`;g.fillRect(x*bw+Math.random()*bw,y*bh+Math.random()*bh,3+Math.random()*8,3+Math.random()*8)}}
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let k=0;k<14;k++){g.beginPath();let px=Math.random()*W,py=Math.random()*H;g.moveTo(px,py);for(let s=0;s<5;s++){px+=(Math.random()-.5)*40;py+=(Math.random()-.5)*40;g.lineTo(px,py)}g.stroke()}},rep)}
function glowTex(){return canvasTex(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,220,150,.9)');gr.addColorStop(.6,'rgba(255,120,30,.35)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)})}
let GLOW;

R3.init=function(c){
  if(ren){resize();return true}
  try{ren=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'})}catch(e){return false}
  cv=c;const pr=Math.min(1.75,devicePixelRatio||1);ren.setPixelRatio(pr);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;
  GLOW=glowTex();
  scene=new THREE.Scene();
  scene.background=canvasTex(16,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#020208');gr.addColorStop(.45,'#0d0a24');gr.addColorStop(.8,'#2a1230');gr.addColorStop(1,'#3d1620');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  scene.fog=new THREE.FogExp2(0x160c22,.045);
  cam=new THREE.PerspectiveCamera(38,1,.1,150);
  scene.add(new THREE.HemisphereLight(0x8aa0ff,0x301820,.55));
  const moon=new THREE.DirectionalLight(0xb8c8ff,1.6);moon.position.set(-4,10,7);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);
  Object.assign(moon.shadow.camera,{left:-7,right:7,top:6,bottom:-3,near:1,far:30});moon.shadow.bias=-.0005;scene.add(moon);
  const key=new THREE.SpotLight(0xffe2c0,55,22,.55,.6,1.2);key.position.set(0,8,6);key.target.position.set(0,1,0);scene.add(key);scene.add(key.target);
  const M=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85},o));
  // stone courtyard
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,24),M({map:stoneTex(512,512,[10,6],'#3b3530'),roughness:.75,metalness:.05}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(3.2,48),M({map:canvasTex(512,512,(g,w)=>{g.fillStyle='#4a0f14';g.beginPath();g.arc(w/2,w/2,w/2,0,7);g.fill();g.strokeStyle='#d9b45a';g.lineWidth=10;
    for(const r of [240,200,120]){g.beginPath();g.arc(w/2,w/2,r,0,7);g.stroke()}g.save();g.translate(w/2,w/2);for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,120);g.lineTo(0,200);g.stroke()}g.restore()}),roughness:.95}));
  rug.rotation.x=-Math.PI/2;rug.position.y=.005;rug.scale.set(1.5,1,1);rug.receiveShadow=true;scene.add(rug);
  // back wall, pillars, steps, gate
  const wallM=M({map:stoneTex(512,512,[8,2],'#2c2a33'),roughness:.9});
  const wall=new THREE.Mesh(new THREE.BoxGeometry(40,7,1),wallM);wall.position.set(0,3.5,-7);wall.receiveShadow=true;scene.add(wall);
  for(let s=0;s<3;s++){const st=new THREE.Mesh(new THREE.BoxGeometry(14-s*2,.25,1.2),M({map:stoneTex(256,256,[4,1],'#3a3430')}));st.position.set(0,.125+s*.25,-5.9+s*.35);st.receiveShadow=true;st.castShadow=true;scene.add(st)}
  const gate=new THREE.Mesh(new THREE.PlaneGeometry(4,5),M({color:0x05030a,emissive:0x300a18,emissiveIntensity:.6}));gate.position.set(0,2.5,-6.45);scene.add(gate);
  const arch=new THREE.Mesh(new THREE.TorusGeometry(2.1,.35,10,32,Math.PI),M({map:stoneTex(256,256,[3,1],'#4a4038')}));arch.position.set(0,4.9,-6.4);scene.add(arch);
  const pilM=M({map:stoneTex(256,512,[1,3],'#3d3834')});
  for(const x of [-9,-5.2,5.2,9]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,7.5,16),pilM);p.position.set(x,3.75,-5.6);p.castShadow=true;p.receiveShadow=true;scene.add(p);
    const cap=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.5),pilM);cap.position.set(x,7.6,-5.6);scene.add(cap)}
  // statues (dark guardians) and banners
  for(const x of [-7.1,7.1]){const s=new THREE.Group(),sm=M({color:0x1c1b22,roughness:.6,metalness:.3});
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.2),M({map:stoneTex(256,256,[1,1],'#35302c')}));b.position.y=.6;s.add(b);
    const body=new THREE.Mesh(new THREE.CapsuleGeometry(.45,1.4,6,12),sm);body.position.y=2.3;s.add(body);const hd=new THREE.Mesh(new THREE.SphereGeometry(.33,16,12),sm);hd.position.y=3.5;s.add(hd);
    const eye=new THREE.Mesh(new THREE.BoxGeometry(.4,.06,.05),new THREE.MeshBasicMaterial({color:x<0?0x6aa0ff:0xff7a2a}));eye.position.set(0,3.55,.3);s.add(eye);
    s.position.set(x,0,-5.2);s.rotation.y=-x*.06;s.traverse(o=>{o.castShadow=true});scene.add(s)}
  for(const x of [-3.2,3.2]){const bn=new THREE.Mesh(new THREE.PlaneGeometry(1.3,3.6),M({map:canvasTex(128,360,(g,w,h)=>{g.fillStyle=x<0?'#173a8a':'#8a3517';g.fillRect(0,0,w,h);g.fillStyle='#d9b45a';g.fillRect(0,0,w,14);g.beginPath();g.moveTo(0,h);g.lineTo(w/2,h-40);g.lineTo(w,h);g.fill();
      g.font='bold 70px serif';g.textAlign='center';g.fillText(x<0?'☀':'☾',w/2,170)}),side:THREE.DoubleSide,roughness:1}));bn.position.set(x,4.6,-6.45);scene.add(bn)}
  // mountains and moon far behind
  const moonM=new THREE.Mesh(new THREE.CircleGeometry(3,40),new THREE.MeshBasicMaterial({color:0xffe8c8,fog:false}));moonM.position.set(-9,14,-40);scene.add(moonM);
  for(let i=0;i<7;i++){const mt=new THREE.Mesh(new THREE.ConeGeometry(6+Math.random()*5,8+Math.random()*8,5),M({color:0x120c1c,roughness:1}));mt.position.set(-30+i*10,2,-34-Math.random()*6);scene.add(mt)}
  // torches with fire and flickering light
  for(const [x,z] of [[-4.2,-3.2],[4.2,-3.2],[-6.8,1.4],[6.8,1.4]]){const gp=new THREE.Group();
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,2.2,10),M({color:0x2a1d14,metalness:.4,roughness:.5}));pole.position.y=1.1;gp.add(pole);
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.28,.12,.25,14),M({color:0x3a2a18,metalness:.7,roughness:.35}));bowl.position.y=2.25;gp.add(bowl);
    const fire=[];for(let k=0;k<3;k++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:k?0xff8a2a:0xffd080,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.position.y=2.55;sp.scale.set(.9-k*.2,1.3-k*.2,1);gp.add(sp);fire.push(sp)}
    const L=new THREE.PointLight(0xff8a3a,14,9,1.6);L.position.y=2.6;gp.add(L);gp.position.set(x,0,z);gp.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(gp);torches.push({fire,L,ph:Math.random()*9})}
  // floating embers
  const n=160,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*18;pos[i*3+1]=Math.random()*6;pos[i*3+2]=-6+Math.random()*8}
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  R3.embers=new THREE.Points(eg,new THREE.PointsMaterial({map:GLOW,size:.12,color:0xff9a4a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(R3.embers);
  // hit sparks
  const pn=240,pp=new Float32Array(pn*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  parts=new THREE.Points(pg,new THREE.PointsMaterial({map:GLOW,size:.16,color:0xfff0c0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));parts.frustumCulled=false;scene.add(parts);
  for(let i=0;i<pn;i++)partData.push({life:0,p:V(0,-10,0),v:V(0,0,0)});
  for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.2,.32,32),new THREE.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scene.add(r);rings.push({m:r,life:0})}
  // fireballs
  for(let i=0;i<4;i++){const gp=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),new THREE.MeshBasicMaterial({color:0xffffff}));gp.add(core);
    const a=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));a.scale.set(1.1,1.1,1);gp.add(a);
    const L=new THREE.PointLight(0xffffff,10,5,1.5);gp.add(L);gp.visible=false;scene.add(gp);balls.push({g:gp,a,L})}
  // glow
  try{comp=new EffectComposer(ren);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.75,.5,.82);comp.addPass(bloom);comp.addPass(new OutputPass())}catch(e){comp=null}
  R3.ok=true;resize();addEventListener('resize',resize);return true};
function resize(){if(!ren)return;const w=cv.clientWidth||1,h=cv.clientHeight||1;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(comp){comp.setPixelRatio(ren.getPixelRatio());comp.setSize(w,h);bloom.resolution.set(w/2,h/2)}}

/* ---------- fighter model ---------- */
function faceTexture(p){return canvasTex(512,512,(g,w)=>{g.fillStyle=p.skin;g.fillRect(0,0,w,w);
  const m=document.createElement('canvas');m.width=m.height=w;const x=m.getContext('2d');x.drawImage(p.c,0,0,w,w);
  x.globalCompositeOperation='destination-in';const gr=x.createRadialGradient(w/2,w*.52,w*.3,w/2,w*.52,w*.5);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,w,w);
  g.drawImage(m,0,0)})}
function faceCap(r){const geo=new THREE.SphereGeometry(r,40,32,Math.PI/2-1.05,2.1,.5,1.95),pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){uv.setXY(i,.5+pos.getX(i)/(r*1.9),.5+(pos.getY(i)+r*.08)/(r*1.9))}uv.needsUpdate=true;return geo}
function build(i){const p=P[i],g=new THREE.Group(),inner=new THREE.Group(),spinG=new THREE.Group();g.add(spinG);spinG.add(inner);
  const M=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.7},o));
  const tc=i?0xc2410c:0x1d4fd8;
  const skin=M({color:new THREE.Color(p.skin),roughness:.55}),gi=M({color:new THREE.Color(i?0x3a1206:0x0a1430),roughness:.85}),sash=M({color:new THREE.Color(tc),roughness:.6,emissive:new THREE.Color(tc),emissiveIntensity:.15}),
    wrap=M({color:new THREE.Color(0xe9e2d0),roughness:.9}),glove=M({color:new THREE.Color(i?0xff5a2a:0x3a7bff),roughness:.35,metalness:.1}),shoe=M({color:0x17120e}),hairM=M({color:new THREE.Color(p.hair),roughness:.9}),
    plate=M({color:0x8a8f9a,metalness:.85,roughness:.3});
  const mats=[skin,gi,sash];
  const mesh=(geo,m,par,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;par.add(o);return o};
  const joint=(par,x,y,z)=>{const j=new THREE.Group();j.position.set(x,y,z);par.add(j);return j};
  const hips=joint(inner,0,.98,0);
  mesh(new THREE.CylinderGeometry(.2,.18,.28,18),gi,hips,0,-.05,0).scale.set(1.15,1,.82);
  mesh(new THREE.CylinderGeometry(.205,.205,.09,18),sash,hips,0,.08,0).scale.set(1.15,1,.84);
  const tail=mesh(new THREE.BoxGeometry(.08,.34,.02),sash,hips,.12,-.1,.17);tail.rotation.z=.15;
  const spine=joint(hips,0,.1,0);
  // bare muscular torso with shoulder guard
  const torso=mesh(new THREE.CapsuleGeometry(.17,.32,8,18),skin,spine,0,.27,0);torso.scale.set(1.36,1,.8);
  for(const s of [-1,1]){const pec=mesh(new THREE.SphereGeometry(.1,14,10),skin,spine,s*.085,.42,.085);pec.scale.set(1.1,.75,.55);
    const ab=mesh(new THREE.SphereGeometry(.055,10,8),skin,spine,s*.045,.26,.11);ab.scale.set(1,1.2,.5);const ab2=mesh(new THREE.SphereGeometry(.05,10,8),skin,spine,s*.045,.16,.115);ab2.scale.set(1,1.1,.5)}
  const chest=joint(spine,0,.46,0);
  const trap=mesh(new THREE.SphereGeometry(.14,14,10),skin,chest,0,.0,-.02);trap.scale.set(1.7,.55,.9);
  const guard=mesh(new THREE.SphereGeometry(.12,14,10,0,Math.PI*2,0,Math.PI/2),plate,chest,i?-.27:.27,.0,0);guard.scale.set(1.1,.8,1.1);
  const neck=joint(chest,0,.08,0);mesh(new THREE.CylinderGeometry(.062,.07,.13,12),skin,neck,0,.02,0);
  const head=joint(neck,0,.17,0);
  mesh(new THREE.SphereGeometry(.125,32,24),skin,head).scale.set(1,1.12,1.04);
  const face=new THREE.Mesh(faceCap(.128),M({map:faceTexture(p),roughness:.6}));face.scale.set(1,1.12,1.04);head.add(face);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.134,32,16,0,Math.PI*2,0,1.25),hairM);hair.rotation.x=-.5;hair.scale.set(1.02,1.1,1.06);hair.position.set(0,.012,-.008);head.add(hair);
  const band=mesh(new THREE.TorusGeometry(.13,.014,6,28),sash,head,0,.055,0);band.rotation.x=Math.PI/2-.35;band.scale.set(1.02,1.08,1);
  for(const s of [-1,1])mesh(new THREE.SphereGeometry(.03,10,8),skin,head,s*.125,-.005,-.005).scale.set(.6,1,1);
  const arm=s=>{const sh=joint(chest,s*.27,-.02,0);mesh(new THREE.SphereGeometry(.085,14,10),skin,sh).scale.set(1.1,1,1);mesh(new THREE.CapsuleGeometry(.064,.2,4,12),skin,sh,0,-.15,0);
    const bi=mesh(new THREE.SphereGeometry(.055,10,8),skin,sh,0,-.13,.035);bi.scale.set(1,1.5,.9);
    const el=joint(sh,0,-.3,0);mesh(new THREE.CapsuleGeometry(.054,.17,4,12),skin,el,0,-.12,0);mesh(new THREE.CylinderGeometry(.06,.058,.1,12),wrap,el,0,-.22,0);
    const gl=mesh(new THREE.SphereGeometry(.085,16,12),glove,el,0,-.31,.01);gl.scale.set(.9,1,1.1);return[sh,el]};
  const [shL,elL]=arm(1),[shR,elR]=arm(-1);
  const leg=s=>{const hp=joint(hips,s*.1,-.08,0);mesh(new THREE.CapsuleGeometry(.092,.28,4,12),gi,hp,0,-.17,0);
    const kn=joint(hp,0,-.43,0);mesh(new THREE.CapsuleGeometry(.085,.22,4,12),gi,kn,0,-.13,0);mesh(new THREE.CylinderGeometry(.075,.07,.12,12),wrap,kn,0,-.33,0);
    mesh(new THREE.BoxGeometry(.11,.08,.26),shoe,kn,0,-.42,.05);return[hp,kn]};
  const [hpL,knL]=leg(1),[hpR,knR]=leg(-1);
  const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:tc,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));aura.scale.set(2.2,3,1);aura.position.y=1.1;g.add(aura);
  const J={hips,spine,chest,neck,head,shL,elL,shR,elR,hpL,knL,hpR,knR};
  const cur={};for(const k in J)cur[k]={x:0,y:0,z:0};
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);return{g,inner,spinG,J,cur,mats,aura,ry:0,ko:0,flipA:0,spinA:0}}
R3.setFighters=function(){for(const f of figs){scene.remove(f.g);f.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}figs=[build(0),build(1)];seenFx=0};

/* ---------- poses ---------- */
const lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
function target(f,now){const T={hips:{x:0,y:0,z:0},spine:{x:.1,y:0,z:0},chest:{x:0,y:-.15,z:0},neck:{x:.05,y:-.3*f.dir,z:0},head:{x:0,y:0,z:0},
    shL:{x:-1.1,y:0,z:.28},elL:{x:-2.05,y:0,z:0},shR:{x:-.75,y:0,z:-.32},elR:{x:-2.2,y:0,z:0},hpL:{x:-.42,y:0,z:.12},knL:{x:.6,y:0,z:0},hpR:{x:.25,y:0,z:-.12},knR:{x:.45,y:0,z:0}};
  const bounce=Math.sin(f.t*7);let drop=.07+bounce*.025,fast=false;T.knL.x+=bounce*.06;T.knR.x+=bounce*.06;T.shL.x+=bounce*.04;
  const m=f.act&&MV[f.act.k];let ext=0;if(m){const t=f.act.t,p=Math.min(1,t/Math.max(.01,m.a0));ext=t<m.a1?sm(p):Math.max(0,1-(t-m.a1)/(m.dur-m.a1))}
  if(Math.abs(f.vx)>40&&f.y===0&&!f.act&&f.stun<=0&&!f.ko&&!f.flip){const s=Math.sin(f.t*13);T.hpL.x+=.4*s;T.hpR.x-=.4*s;T.knL.x+=Math.max(0,-s)*.5;T.knR.x+=Math.max(0,s)*.5}
  if(f.y<-5&&!f.ko&&!f.flip){T.hpL.x=-1.1;T.knL.x=1.6;T.hpR.x=-.5;T.knR.x=1.3;drop=0}
  const k=f.act&&f.act.k;
  if(k==='jab'){fast=true;T.shL.x=lerp(-1.1,-1.62,ext);T.shL.z=lerp(.28,.05,ext);T.elL.x=lerp(-2.05,-.05,ext);T.chest.y=-.15-.35*ext}
  if(k==='cross'){fast=true;T.shR.x=lerp(-.75,-1.62,ext);T.shR.z=lerp(-.32,-.04,ext);T.elR.x=lerp(-2.2,-.05,ext);T.chest.y=-.15+.6*ext;T.spine.x=.1+.15*ext;T.hpR.y=.3*ext}
  if(k==='upper'){fast=true;const t=f.act.t;const rise=t<m.a0?0:Math.min(1,(t-m.a0)/(m.a1-m.a0));
    T.shR.x=t<m.a0?lerp(-.75,-.2,t/m.a0):lerp(-.2,-2.9,rise*ext+(1-ext)*0);T.elR.x=t<m.a0?-1.9:lerp(-1.9,-.9,rise);T.shR.z=-.15;T.chest.y=.45;T.spine.x=t<m.a0?.45:lerp(.45,-.25,rise);drop+=t<m.a0?.14:.14-rise*.2;T.knL.x+=.4;T.knR.x+=.4}
  if(k==='kick'){fast=true;T.hpR.x=lerp(.25,-1.55,ext);T.knR.x=lerp(.45,.06,ext);T.spine.x=.1-.35*ext;T.knL.x=.3;T.hpL.x=-.15;T.shL.z=.55;T.shR.z=-.55}
  if(k==='spin'){fast=true;T.hpR.x=-1.45*ext;T.hpR.z=-.5*ext;T.knR.x=.1;T.spine.x=-.3*ext;T.shL.z=1.2;T.shR.z=-1.2;T.elL.x=T.elR.x=-.4}
  if(k==='throw'){fast=true;const t=f.act.t;if(t<.25){for(const s of ['L','R']){T['sh'+s].x=-1.55;T['el'+s].x=-.5;T['sh'+s].z=s==='L'?.15:-.15}}
    else{const u=Math.min(1,(t-.25)/.3);for(const s of ['L','R']){T['sh'+s].x=lerp(-1.55,-3.0,u);T['el'+s].x=-.6;T['sh'+s].z=0}T.spine.x=lerp(.2,-.5,u)}}
  if(k==='cast'){fast=true;const t=f.act.t,c=t<m.a0?t/m.a0:1;for(const s of ['L','R']){T['sh'+s].x=t<m.a0?lerp(-1.1,-.6,c):-1.58;T['el'+s].x=t<m.a0?-2.3:-.1;T['sh'+s].z=s==='L'?(t<m.a0?.5:.08):(t<m.a0?-.5:-.08)}
    T.chest.y=t<m.a0?.7:0;T.hpL.x=-.7;T.knL.x=.9;T.hpR.x=.55;drop+=.08}
  if(k==='rush'){fast=true;for(const s of ['L','R']){T['sh'+s].x=lerp(-1,-1.62,ext);T['el'+s].x=lerp(-2,-.1,ext);T['sh'+s].z=s==='L'?.1:-.1}T.spine.x=.1+.45*ext;T.hpL.x=-.9*ext-.3;T.knL.x=.9;T.hpR.x=.7*ext;drop+=.1*ext}
  if(f.block&&!f.act){for(const s of ['L','R']){T['sh'+s].x=-1.45;T['el'+s].x=-2.4;T['sh'+s].z=s==='L'?.1:-.1}T.neck.x=.32;T.spine.x=.25;drop+=.08}
  if(f.stun>0&&!f.ko&&!f.flip){const w=Math.min(1,f.stun*3);T.spine.x=-.45*w;T.neck.x=-.5*w;T.shL.x=-.4;T.shL.z=.8;T.shR.x=-.3;T.shR.z=-.8;T.elL.x=-.5;T.elR.x=-.5;fast=true}
  if(f.flip){for(const s of ['L','R']){T['sh'+s].z=s==='L'?1.4:-1.4;T['el'+s].x=-.3}T.hpL.x=-.9;T.knL.x=1.2;T.hpR.x=-.4;T.knR.x=.8}
  if(f.ko){T.shL={x:-2.6,y:0,z:.6};T.shR={x:-2.6,y:0,z:-.6};T.elL.x=T.elR.x=-.2;T.hpL.x=T.hpR.x=-.1;T.knL.x=T.knR.x=.1;T.spine.x=0;T.neck.x=-.2;T.chest.y=0}
  if(f.win){T.shR={x:-3.0,y:0,z:-.25};T.elR.x=-.1;T.shL={x:-.3,y:0,z:.3};T.elL.x=-1.6;T.chest.y=0;T.spine.x=-.08;T.neck.x=-.15;T.neck.y=0;T.hpL.x=-.1;T.knL.x=.15;T.hpR.x=.1;T.knR.x=.1;drop=.01}
  return{T,drop,fast}}
function burst(x,y,big,col){let n=big?40:18;for(const d of partData){if(n<=0)break;if(d.life>0)continue;n--;d.life=.35+Math.random()*.35;d.p.set(x,y,.15);
    const a=Math.random()*Math.PI*2,e=(Math.random()-.3)*Math.PI,s=(big?6:3.5)*(.4+Math.random());d.v.set(Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s*.8+1,Math.sin(a)*Math.cos(e)*s*.5)}
  const r=rings.find(r=>r.life<=0);if(r){r.life=big?.35:.22;r.big=big;r.m.position.set(x,y,.2);r.m.material.color.set(col||0xffe9a8)}}
R3.draw=function(F,dt,shake,st){if(!R3.ok||!figs.length)return;clock+=dt;
  if(Math.abs(cv.width-Math.round(cv.clientWidth*ren.getPixelRatio()))>2)resize();
  const now=performance.now(),slowK=st.slow>0?.3:1;
  for(const f of F){const m=figs[f.i],{T,drop,fast}=target(f,now),k=Math.min(1,dt*slowK*(fast?30:14));
    for(const j in T){const c=m.cur[j],t=T[j];c.x=lerp(c.x,t.x,k);c.y=lerp(c.y,t.y,k);c.z=lerp(c.z,t.z,k);m.J[j].rotation.set(c.x,c.y,c.z)}
    const ry=f.win?0:f.dir*(Math.PI/2-.62);m.ry=lerp(m.ry||ry,ry,Math.min(1,dt*(f.win?3:10)));m.g.rotation.y=m.ry;
    m.g.position.set(WX(f.x),-f.y/100,0);m.inner.position.y=-drop;
    // knock-out fall, throw flips and spin kick
    m.ko=lerp(m.ko,f.ko&&f.y>-3?1:0,Math.min(1,dt*5*slowK));m.inner.rotation.x=-m.ko*1.5;m.inner.position.y+=m.ko*.13;m.inner.position.z=-m.ko*.15;
    if(f.flip)m.flipA+=dt*slowK*9;else m.flipA=lerp(m.flipA,Math.round(m.flipA/(Math.PI*2))*Math.PI*2,Math.min(1,dt*12));m.spinG.rotation.x=-m.flipA;m.spinG.position.y=f.flip?1:lerp(m.spinG.position.y,0,.3);m.inner.position.y-=m.spinG.position.y;
    if(f.act&&f.act.k==='spin'){const mv=MV.spin;m.spinA=Math.PI*2*Math.min(1,f.act.t/mv.a1)}else m.spinA=0;m.spinG.rotation.y=m.spinA;
    const sq=f.squash;m.J.head.scale.set(1+sq*.25,1-sq*.2,1+sq*.2);
    for(const mt of m.mats)mt.emissive.setRGB(f.flash>0?.6:0,f.flash>0?.08:0,f.flash>0?.02:0);
    m.mats[2].emissive.set(f.i?0xc2410c:0x1d4fd8);m.mats[2].emissiveIntensity=.15+(f.meter>=100?.9+.4*Math.sin(now/120):0);
    const ao=f.meter>=100||(f.act&&(f.act.k==='cast'||f.act.k==='rush'))?.35+.15*Math.sin(now/90):f.win?.3:0;m.aura.material.opacity=lerp(m.aura.material.opacity,ao,.15)}
  // hit sparks from the game's pop-ups
  for(const e of st.fx){if(e.seen3)continue;e.seen3=1;if(e.blk===2)continue;burst(WX(e.x),e.y,!!e.big,e.blk?0x9cc4ff:null)}
  const pos=parts.geometry.attributes.position;partData.forEach((d,i)=>{if(d.life>0){d.life-=dt*slowK;d.v.y-=9*dt*slowK;d.p.addScaledVector(d.v,dt*slowK)}pos.setXYZ(i,d.p.x,d.life>0?d.p.y:-50,d.p.z)});pos.needsUpdate=true;
  for(const r of rings){if(r.life>0){r.life-=dt*slowK;const s=(r.big?2.4:1.5)*(1-r.life/(r.big?.35:.22))+.6;r.m.scale.set(s,s,s);r.m.material.opacity=Math.max(0,r.life*2);r.m.lookAt(cam.position)}else r.m.material.opacity=0}
  // fireballs
  balls.forEach((b,i)=>{const p=st.PR[i];b.g.visible=!!p;if(!p)return;b.g.position.set(WX(p.x),p.y,0);const c=p.o?0xff6a1a:0x3a8bff;b.a.material.color.set(c);b.L.color.set(c);b.a.scale.setScalar(1+.2*Math.sin(now/40));
    if(Math.random()<.5)for(const d of partData)if(d.life<=0){d.life=.25;d.p.set(WX(p.x)-p.dir*.15,p.y+(Math.random()-.5)*.2,0);d.v.set(-p.dir*1.5,(Math.random()-.5),0);break}});
  // torches flicker, embers drift
  for(const t of torches){const fl=.8+.25*Math.sin(clock*13+t.ph)+.15*Math.sin(clock*29+t.ph*2)+.1*Math.random();t.L.intensity=14*fl;t.fire.forEach((s,i)=>{s.scale.y=(1.3-i*.2)*fl;s.position.y=2.55+.05*Math.sin(clock*8+i)})}
  const ep=R3.embers.geometry.attributes.position;for(let i=0;i<ep.count;i++){let y=ep.getY(i)+dt*.5;if(y>6)y=0;ep.setY(i,y);ep.setX(i,ep.getX(i)+Math.sin(clock+i)*.003)}ep.needsUpdate=true;
  // camera: swoop in at round start, zoom on knock-outs, circle the winner
  const mx=(WX(F[0].x)+WX(F[1].x))/2,spread=Math.abs(F[0].x-F[1].x)/100,tf=Math.tan(THREE.MathUtils.degToRad(cam.fov/2)),hf=2*Math.atan(tf*cam.aspect);
  const dist=Math.max(3.4,(spread+1.8)/2/Math.tan(hf/2),1.4/tf);
  let P2=V(mx*.9,1.3+dist*.09,dist),T2=V(mx,1.0,0),spd=3;
  if(st.phase==='intro'){const u=Math.min(1,st.pt/2.0),a=(1-sm(u))*1.2;P2=V(mx+Math.sin(a)*dist*1.3,1.3+dist*.09+(1-u)*2.5,Math.cos(a)*dist*(1+(1-u)*.4));spd=6}
  const loser=F.find(f=>f.ko),winner=F.find(f=>f.win);
  const fit=(w,h)=>Math.max(h/2/tf,w/2/Math.tan(hf/2));
  if(st.phase==='ko'&&loser&&st.pt<1.8&&!winner){const lx=WX(loser.x),d=fit(3.2,2.4),sd=F[1-loser.i].x>loser.x?-1:1;P2=V(lx+sd*d*.35,1.1,d*.95);T2=V(lx,.8,0);spd=4}
  if(winner){const wx=WX(winner.x),a=Math.sin(clock*.4)*.9,d=fit(2.4,3.0);P2=V(wx+Math.sin(a)*d,1.35,Math.cos(a)*d);T2=V(wx,1.25,0);spd=2.5}
  camP.lerp(P2,Math.min(1,dt*spd));camT.lerp(T2,Math.min(1,dt*(spd+1)));
  cam.position.copy(camP);if(shake)cam.position.add(V((Math.random()-.5)*shake*.007,(Math.random()-.5)*shake*.007,0));cam.lookAt(camT);
  if(comp)comp.render();else ren.render(scene,cam)};
R3.project=function(gx,h){const v=V(WX(gx),h,0).project(cam);return{x:(v.x+1)/2*cv.clientWidth,y:(1-v.y)/2*cv.clientHeight}};
