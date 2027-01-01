// (c) 2026 the owner of github.com/mnintermilan-coder. All rights reserved.
'use strict';
const GW=800,GY=395;
const MV={punch:{dur:.32,a0:.09,a1:.18,rng:95,dmg:6,stun:.28,push:160},kick:{dur:.48,a0:.16,a1:.28,rng:120,dmg:10,stun:.38,push:260},super:{dur:.75,a0:.12,a1:.62,rng:95,dmg:22,stun:.8,push:520}};
let F=[],phase='intro',pt=0,timer=60,shake=0,fx=[],round=1,wins=[0,0],keys={},queued=null,fLast=0;
let rk={},rq=[],lastPid=0,lastSeq=0,fxN=0,evN=0,evs=[],netMsg='';
function fighter(i){return{i,x:i?520:280,y:0,vx:0,vy:0,dir:i?-1:1,hp:100,meter:0,act:null,stun:0,block:false,ko:false,t:Math.random()*5,flash:0,squash:0,ai:{next:0,blockT:0,move:0},say:null}}
function newRound(){F=[fighter(0),fighter(1)];phase='intro';pt=0;timer=60;fx=[];sfx('bell')}
function sfx(n){SFX[n]();if(role==='host'){evs.push([++evN,n,performance.now()]);evs=evs.filter(e=>performance.now()-e[2]<1200)}}
function spark(x,y,t,blk){fx.push({x,y,t,life:.55,blk,id:++fxN,at:performance.now()})}

const Fight={on:false,gid:null,
  begin(g){if(this.on&&this.gid===g.n)return;this.on=true;this.gid=g.n;wins=[0,0];round=1;keys={};queued=null;rk={};rq=[];lastPid=0;lastSeq=0;lastSt=0;tgt=null;seenFx=0;seenEv=0;
    newRound();if(role==='guest'){phase='intro'}
    const ok=window.R3&&R3.init($('c3'));if(!ok)$('hud').getContext('2d');R3&&R3.setFighters&&R3.setFighters();
    fLast=performance.now();requestAnimationFrame(loop)},
  stop(){this.on=false;this.gid=null;Object.keys(keys).forEach(k=>keys[k]=false);document.querySelectorAll('.k.dn').forEach(e=>e.classList.remove('dn'))},
  input(m){if(m.s>lastSeq){lastSeq=m.s;rk=m.k||{}}for(const [id,k] of m.p||[])if(id>lastPid){lastPid=id;rq.push(k)}},
  remote(m){if(!this.on||m.q<=lastSt)return;lastSt=m.q;applySt(m)}};

/* controls */
document.querySelectorAll('.k').forEach(el=>{const k=el.dataset.k;
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys[k]=true;el.classList.add('dn');if(k==='punch'||k==='kick'||k==='super'||k==='jump')press(k)});
  const off=()=>{keys[k]=false;el.classList.remove('dn')};el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off)});
const KB={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',a:'left',d:'right',w:'jump',j:'punch',k:'kick',l:'block',i:'super',' ':'jump'};
addEventListener('keydown',e=>{if(!Fight.on)return;const k=KB[e.key];if(!k||e.repeat)return;keys[k]=true;if(k!=='left'&&k!=='right'&&k!=='block')press(k)});
addEventListener('keyup',e=>{const k=KB[e.key];if(k)keys[k]=false});
function press(k){if(role==='guest'){presses.push([++pid,k,performance.now()]);lastIn=0;return}queued=k}
$('quit').onclick=()=>act({t:'hub'});

/* simulation (runs on the inviter's phone, or alone against the computer) */
function doAct(f,k){if(f.ko||f.stun>0||f.act)return;
  if(k==='jump'){if(f.y===0){f.vy=-640;sfx('whoosh')}return}
  if(k==='super'){if(f.meter<100)return;f.meter=0;f.say={t:'SUPER!',life:.9}}
  f.act={k,t:0,hit:false};f.block=false;sfx('whoosh')}
function think(f,o,dt){const a=f.ai,d=o.x-f.x,ad=Math.abs(d),L=[.55,.8,1][S.lvl||0];
  a.next-=dt;a.blockT-=dt;f.block=a.blockT>0&&!f.act;
  if(a.next>0)return;a.next=(.12+Math.random()*.22)/L;
  if(o.act&&ad<150&&Math.random()<.42*L){a.blockT=.35;a.move=0;return}
  if(f.meter>=100&&ad<380&&Math.random()<.5){doAct(f,'super');return}
  if(ad>MV.punch.rng-10){a.move=Math.sign(d);if(Math.random()<.04)doAct(f,'jump');return}
  a.move=Math.random()<.15?-Math.sign(d):0;
  if(Math.random()<.75*L)doAct(f,Math.random()<.6?'punch':'kick')}
function hurt(f,o,mv){const blk=f.block&&!f.act&&f.dir===Math.sign(o.x-f.x)&&mv!==MV.super;
  const dmg=blk?Math.ceil(mv.dmg*.15):mv.dmg;f.hp=Math.max(0,f.hp-dmg);o.meter=Math.min(100,o.meter+(blk?4:14));f.meter=Math.min(100,f.meter+(blk?6:7));
  const dir=Math.sign(f.x-o.x)||1;
  if(blk){f.vx=dir*mv.push*.6;sfx('block');spark((f.x+o.x)/2,150,'BLOCK',1);return}
  f.stun=mv.stun;f.act=null;f.vx=dir*mv.push;f.flash=.18;f.squash=1;if(mv===MV.super)f.vy=-420;
  shake=mv===MV.super?14:mv.dmg>8?8:4;sfx(mv.dmg>8?'big':'hit');if(navigator.vibrate)navigator.vibrate(mv.dmg>8?40:20);
  spark(f.x-dir*20,150-f.y,mv===MV.super?'KA-POW!':pick(['POW!','BAM!','WHACK!','OOF!']),0);
  if(Math.random()<.25)f.say={t:pick(['Ouch!','Hey!','Not the face!','Oof!']),life:.9};
  if(f.hp<=0){f.ko=true;f.vy=-380;f.vx=dir*300;sfx('ko');phase='ko';pt=0;wins[o.i]++;o.say={t:'Yes!!',life:1.5}}}
function step(dt){
  if(phase==='intro'){pt+=dt;if(pt>1.6){phase='fight';pt=0}}
  else if(phase==='fight'){timer-=dt;if(timer<=0){timer=0;const w=F[0].hp===F[1].hp?-1:F[0].hp>F[1].hp?0:1;if(w>=0){wins[w]++;F[1-w].ko=true;F[1-w].vy=-200}phase='ko';pt=0;sfx('bell')}}
  else if(phase==='ko'){pt+=dt;if(pt>2.8){if(wins[0]>=2||wins[1]>=2){finish();return}round++;newRound()}}
  const live=phase==='fight';
  for(const f of F){const o=F[1-f.i];f.t+=dt;
    if(live&&!f.ko){
      const human=f.i===0||role==='host';
      if(!human)think(f,o,dt);
      else if(f.i===0){if(queued){doAct(f,queued);queued=null}f.block=!!keys.block&&!f.act&&f.stun<=0}
      else{if(rq.length)doAct(f,rq.shift());f.block=!!rk.block&&!f.act&&f.stun<=0}
      const src=f.i===0?keys:rk,mv=human?(src.left?-1:0)+(src.right?1:0):f.ai.move;
      if(!f.act&&f.stun<=0&&!f.block)f.vx+=((mv*270)-f.vx)*Math.min(1,dt*14);
      if(!f.act&&f.stun<=0)f.dir=Math.sign(o.x-f.x)||f.dir;
    }else if(!f.ko)f.vx*=.8;
    if(f.act){const m=MV[f.act.k];f.act.t+=dt;
      if(f.act.k==='super'&&f.act.t>m.a0&&f.act.t<m.a1)f.vx=f.dir*820;
      if(!f.act.hit&&f.act.t>=m.a0&&f.act.t<=m.a1){const dx=(o.x-f.x)*f.dir;if(dx>0&&dx<m.rng&&Math.abs(o.y-f.y)<90&&!o.ko){f.act.hit=true;hurt(o,f,m);if(f.act&&f.act.k==='super')f.act.t=m.a1}}
      if(f.act&&f.act.t>=m.dur)f.act=null;else if(f.act&&f.act.k!=='super')f.vx*=.85}
    if(f.stun>0){f.stun-=dt;f.vx*=.88}
    f.vy+=1700*dt;f.y=Math.min(0,f.y+f.vy*dt);if(f.y===0){f.vy=0;if(f.ko)f.vx*=.85}
    f.x+=f.vx*dt;f.x=Math.max(50,Math.min(GW-50,f.x));
    f.flash=Math.max(0,f.flash-dt);f.squash=Math.max(0,f.squash-dt*4);if(f.say&&(f.say.life-=dt)<0)f.say=null}
  const [a,b]=F,gap=70;if(!a.ko&&!b.ko&&Math.abs(a.y-b.y)<100&&Math.abs(a.x-b.x)<gap){const m=(a.x+b.x)/2,s=a.x<b.x?-1:1;a.x=m+s*gap/2;b.x=m-s*gap/2}
  for(const e of fx)e.life-=dt;fx=fx.filter(e=>e.life>0);shake=Math.max(0,shake-dt*40);
  $('kSup').classList.toggle('ready',F[0].meter>=100);
  if(role==='host')hostTick()}
function finish(){Fight.stop();const w=wins[0]>wins[1]?0:1;SFX.cheer();apply(0,{t:'fdone',r:{w,wins:[...wins]}})}

/* sending the fight to the partner's phone */
let lastSend=0,stN=0;
function hostTick(){const now=performance.now();netMsg=now-seen>6000?'Waiting for '+P[1].name+'’s phone…':'';
  if(now-lastSend<60)return;lastSend=now;
  nsend({t:'st',q:++stN,ph:phase,pt:+pt.toFixed(2),tm:+timer.toFixed(1),rd:round,w:wins,
    f:F.map(f=>[Math.round(f.x),Math.round(f.y),Math.round(f.vx),f.dir,f.hp,Math.round(f.meter),f.act?f.act.k:0,f.act?+f.act.t.toFixed(3):0,+Math.max(0,f.stun).toFixed(2),f.block?1:0,f.ko?1:0,+f.flash.toFixed(2),+f.squash.toFixed(2),f.say?f.say.t:0]),
    fx:fx.filter(e=>now-e.at<500).map(e=>[e.id,Math.round(e.x),Math.round(e.y),e.t,e.blk]),ev:evs.map(e=>[e[0],e[1]])})}
let lastSt=0,tgt=null,seenFx=0,seenEv=0,pid=0,presses=[],inSeq=0,lastIn=0,lastKeys='',lastMsg=0;
function applySt(m){lastMsg=performance.now();phase=m.ph;pt=m.pt;timer=m.tm;round=m.rd;wins=m.w;tgt=m.f;
  m.f.forEach((a,i)=>{const f=F[i];if(Math.abs(f.x-a[0])>200)f.x=a[0];f.vx=a[2];f.dir=a[3];f.hp=a[4];f.meter=a[5];
    const k=a[6]||null;if(!k)f.act=null;else if(!f.act||f.act.k!==k||Math.abs(f.act.t-a[7])>.12)f.act={k,t:a[7]};
    f.stun=a[8];f.block=!!a[9];f.ko=!!a[10];f.flash=Math.max(f.flash,a[11]);f.squash=Math.max(f.squash,a[12]);
    f.say=a[13]?{t:a[13],life:.5}:f.say&&f.say.life>0?f.say:null});
  for(const [id,x,y,t,b] of m.fx)if(id>seenFx){seenFx=id;fx.push({x,y,t,blk:b,life:.55})}
  for(const [id,n] of m.ev)if(id>seenEv){seenEv=id;if(SFX[n])SFX[n]();if((n==='hit'||n==='big')&&navigator.vibrate)navigator.vibrate(n==='big'?40:20)}}
function guestTick(dt){const now=performance.now();
  if(tgt)F.forEach((f,i)=>{f.t+=dt;f.x+=(tgt[i][0]-f.x)*Math.min(1,dt*14);f.y+=(tgt[i][1]-f.y)*Math.min(1,dt*18);if(f.act)f.act.t+=dt;
    f.flash=Math.max(0,f.flash-dt);f.squash=Math.max(0,f.squash-dt*4);if(f.say)f.say.life-=dt});
  for(const e of fx)e.life-=dt;fx=fx.filter(e=>e.life>0);
  netMsg=lastMsg&&now-lastMsg>4000?'Connection lost… reconnecting':'';
  $('kSup').classList.toggle('ready',F[1].meter>=100);
  presses=presses.filter(p=>now-p[2]<800);
  const ks=JSON.stringify({left:!!keys.left,right:!!keys.right,block:!!keys.block});
  if(ks!==lastKeys||now-lastIn>200){lastKeys=ks;lastIn=now;nsend({t:'in',s:++inSeq,k:JSON.parse(ks),p:presses.map(p=>[p[0],p[1]])})}}

/* loop and overlay */
function loop(now){if(!Fight.on)return;requestAnimationFrame(loop);const dt=Math.min(.05,(now-fLast)/1000);fLast=now;
  if(role==='guest')guestTick(dt);else step(dt);if(!Fight.on)return;
  if(window.R3&&R3.ok)R3.draw(F,dt,shake);drawHud()}
const hc=$('hud'),hg=hc.getContext('2d');
function drawHud(){const r=hc.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(hc.width!==Math.round(r.width*dpr)||hc.height!==Math.round(r.height*dpr)){hc.width=Math.round(r.width*dpr);hc.height=Math.round(r.height*dpr)}
  const W=r.width,H=r.height,g=hg;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  if(!(window.R3&&R3.ok)){g.fillStyle='#fff';g.font='16px system-ui';g.textAlign='center';g.fillText('3D is not available on this phone',W/2,H/2)}
  const proj=(x,h)=>window.R3&&R3.ok?R3.project(x,h):{x:W*x/GW,y:H*.8-h};
  // sparks and speech
  for(const e of fx){const p=proj(e.x,Math.max(1.2,e.y/100+.2)),s=1+(1-e.life/.55)*.5;g.save();g.translate(p.x,p.y-20);g.scale(s,s);g.globalAlpha=Math.min(1,e.life*3);
    if(!e.blk){g.fillStyle='#ffe066';g.beginPath();for(let i=0;i<16;i++){const rr=i%2?16:32,a=i*Math.PI/8;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.fill()}
    g.font=`900 ${e.blk?15:20}px system-ui,sans-serif`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(e.t,0,7);g.fillStyle=e.blk?'#9cc4ff':'#ff3b3b';g.fillText(e.t,0,7);g.restore()}
  for(const f of F){const p=proj(f.x,2.15-f.y/100);
    if(f.say){g.font='bold 15px system-ui,sans-serif';const w=g.measureText(f.say.t).width+16;g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(p.x-w/2,p.y-34,w,26,10):g.rect(p.x-w/2,p.y-34,w,26);g.fill();g.fillStyle='#111';g.textAlign='center';g.fillText(f.say.t,p.x,p.y-16)}
    else if(f.i===ME()&&!f.ko&&role!=='solo'||f.i===0&&role==='solo'&&!f.ko){g.fillStyle=COL[f.i];g.font='900 13px system-ui,sans-serif';g.textAlign='center';g.fillText('YOU ▼',p.x,p.y-8)}}
  // bars
  const bw=Math.min(300,W*.38);for(const f of F){const L=f.i===0,x=L?10:W-10-bw;
    g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x-2,12,bw+4,20);g.fillStyle='#4a1010';g.fillRect(x,14,bw,16);
    g.fillStyle=f.hp>30?COL[f.i]:'#ff3b3b';const w=bw*f.hp/100;g.fillRect(L?x:x+bw-w,14,w,16);
    g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x,36,bw*.6,7);g.fillStyle=f.meter>=100?'#ffd34d':'#b98a2e';g.fillRect(L?x:x+bw*.4,36,bw*.6*f.meter/100,7);
    g.fillStyle='#fff';g.font='bold 15px system-ui,sans-serif';g.textAlign=L?'left':'right';g.fillText(P[f.i].name+'  '+'●'.repeat(wins[f.i]),L?x:x+bw,62)}
  g.textAlign='center';g.fillStyle='#fff';g.font='bold 26px system-ui,sans-serif';g.fillText(Math.ceil(timer),W/2,34);
  const ban=(t,sz,col,y)=>{sz=Math.min(sz,W/t.length*1.6);g.font=`900 ${sz}px system-ui,sans-serif`;g.lineWidth=7;g.strokeStyle='#000';g.strokeText(t,W/2,y);g.fillStyle=col;g.fillText(t,W/2,y)};
  if(phase==='intro')ban(pt<1?'ROUND '+round:'FIGHT!',pt<1?52:66,pt<1?'#fff':'#ffd34d',H*.38);
  if(phase==='ko'){const w=F[0].ko?1:F[1].ko?0:-1;ban(timer<=0&&F[0].hp>0&&F[1].hp>0?(w<0?'DRAW':'TIME!'):'K.O.!',74,'#ff3b3b',H*.38);if(pt>1)ban(w<0?'Nobody wins this round':P[w].name+' wins the round',26,'#fff',H*.38+44)}
  if(netMsg){g.font='700 15px system-ui';g.fillStyle='rgba(0,0,0,.6)';g.fillRect(W/2-150,86,300,28);g.fillStyle='#ffd34d';g.fillText(netMsg,W/2,105)}
  g.textAlign='left'}

/* result */
MODES.fight={title:'⚔️ Fight',
  init(){return{n:Date.now()+Math.random(),done:null}},
  key(g){return g.n+'|'+!!g.done},
  act(g,who,a,S){if(a.t==='fdone'&&!g.done&&who===0){g.done=a.r;win(S,a.r.w)}},
  render(g){const d=g.done,w=d.w;return`<h2 class="c" style="margin-top:10px">${youOr(w)==='You'?'You win! 🏆':nm(w)+' wins! 🏆'}</h2><img class="win" src="${P[w].url}" alt=""><p class="c" style="color:#fff;font-size:18px">${nm(0)} ${d.wins[0]} – ${d.wins[1]} ${nm(1)}</p>
    <button class="btn org" ${A({t:'go',m:'fight'})}>Rematch</button><button class="btn ghost" id="bShareF">Share a picture of the result</button>`},
  mount(g){const b=$('bShareF');if(b)b.onclick=()=>shareResult(g.done)}};
function shareResult(d){const w=d.w,c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,1080);gr.addColorStop(0,'#1a1f4a');gr.addColorStop(1,'#c0507a');x.fillStyle=gr;x.fillRect(0,0,1080,1080);
  x.textAlign='center';x.fillStyle='#ffd34d';x.font='900 90px system-ui,sans-serif';x.fillText('DUO ARENA',540,130);
  const pos=[[300,470],[780,470]];for(const i of [0,1]){const r=i===w?200:150;x.save();x.beginPath();x.arc(pos[i][0],pos[i][1],r,0,7);x.clip();x.drawImage(P[i].c,pos[i][0]-r,pos[i][1]-r,2*r,2*r);x.restore();
    x.lineWidth=14;x.strokeStyle=i===w?'#ffd34d':'#555';x.beginPath();x.arc(pos[i][0],pos[i][1],r,0,7);x.stroke();
    if(i===w){x.font='120px serif';x.fillText('👑',pos[i][0],pos[i][1]-200)}else{x.font='900 70px system-ui,sans-serif';x.fillStyle='#ff3b3b';x.fillText('K.O.',pos[i][0],pos[i][1]+20);x.fillStyle='#ffd34d'}}
  x.fillStyle='#fff';x.font='900 80px system-ui,sans-serif';x.fillText(P[w].name.toUpperCase()+' WINS!',540,820);
  x.font='600 48px system-ui,sans-serif';x.fillText(`${P[0].name} ${d.wins[0]} – ${d.wins[1]} ${P[1].name}`,540,900);
  c.toBlob(b=>{const f=new File([b],'duo-arena.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='duo-arena.png';a.click()}},'image/png')}
