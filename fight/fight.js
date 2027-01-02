// (c) 2026 the owner of github.com/mnintermilan-coder. All rights reserved.
'use strict';
const GW=800;
// every attack: timings in seconds (a0..a1 = the part that can hit), reach in game units, damage
const MV={
  jab:{dur:.26,a0:.07,a1:.14,rng:95,dmg:5,stun:.26,push:130},
  cross:{dur:.32,a0:.09,a1:.17,rng:100,dmg:7,stun:.32,push:170},
  upper:{dur:.5,a0:.15,a1:.25,rng:92,dmg:12,stun:.75,push:180,lift:620,big:1},
  kick:{dur:.46,a0:.15,a1:.27,rng:122,dmg:9,stun:.38,push:250},
  spin:{dur:.62,a0:.24,a1:.36,rng:132,dmg:14,stun:.6,push:460,big:1},
  throw:{dur:.8,a0:.12,a1:.18,rng:88,dmg:13,stun:1.15,push:0,grab:1,big:1},
  rush:{dur:.75,a0:.12,a1:.6,rng:95,dmg:20,stun:.85,push:560,big:1},
  cast:{dur:.6,a0:.26,a1:.27,rng:0,dmg:0}};
const CHAIN={jab:'cross',cross:'upper'};
let F=[],PR=[],phase='intro',pt=0,timer=60,shake=0,fx=[],round=1,wins=[0,0],keys={},queued=null,fLast=0,hitStop=0,slow=0,matchOver=false;
let rk={},rq=[],lastPid=0,lastSeq=0,fxN=0,evN=0,evs=[],netMsg='';
function fighter(i){return{i,x:i?510:290,y:0,vx:0,vy:0,dir:i?-1:1,hp:100,meter:i===1&&false?0:0,act:null,buf:null,chain:{k:null,at:-9},stun:0,block:false,ko:false,t:Math.random()*5,flash:0,squash:0,
  ai:{next:0,blockT:0,move:0},say:null,flip:0,win:0,combo:0,comboT:0,hitT:-9,lagHp:100,dmgTaken:0}}
function newRound(){F=[fighter(0),fighter(1)];PR=[];phase='intro';pt=0;timer=60;fx=[];slow=0;hitStop=0;sfx('bell');announce(round===3||(wins[0]===1&&wins[1]===1)?'Final round':'Round '+['one','two','three','four','five'][round-1]||'')}
function sfx(n){if(n.startsWith('ann:'))speak(n.slice(4));else SFX[n]();if(role==='host'){evs.push([++evN,n,performance.now()]);evs=evs.filter(e=>performance.now()-e[2]<1500)}}
function announce(t){if(t)sfx('ann:'+t)}
let voice=null;
function speak(t){try{const s=window.speechSynthesis;if(!s)return;if(!voice){const v=s.getVoices();voice=v.find(x=>/en-GB/i.test(x.lang)&&/male|daniel|arthur/i.test(x.name))||v.find(x=>/^en/i.test(x.lang))||null}
  s.cancel();const u=new SpeechSynthesisUtterance(t);if(voice)u.voice=voice;u.rate=.92;u.pitch=.55;u.volume=1;s.speak(u)}catch(e){}}
function spark(x,y,t,blk,big){fx.push({x,y,t,life:big?.8:.55,blk,big:big?1:0,id:++fxN,at:performance.now()})}

const Fight={on:false,gid:null,
  begin(g){if(this.on&&this.gid===g.n)return;this.on=true;this.gid=g.n;wins=[0,0];round=1;keys={};queued=null;rk={};rq=[];lastPid=0;lastSeq=0;lastSt=0;tgt=null;seenFx=0;seenEv=0;matchOver=false;
    newRound();
    if(window.R3&&R3.init($('c3')))R3.setFighters();
    fLast=performance.now();requestAnimationFrame(loop)},
  stop(){this.on=false;this.gid=null;Object.keys(keys).forEach(k=>keys[k]=false);document.querySelectorAll('.k.dn').forEach(e=>e.classList.remove('dn'));try{speechSynthesis.cancel()}catch(e){}},
  input(m){if(m.s>lastSeq){lastSeq=m.s;rk=m.k||{}}for(const [id,k] of m.p||[])if(id>lastPid){lastPid=id;rq.push(k)}},
  remote(m){if(!this.on||m.q<=lastSt)return;lastSt=m.q;applySt(m)}};

/* controls */
document.querySelectorAll('.k').forEach(el=>{const k=el.dataset.k;
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys[k]=true;el.classList.add('dn');if(k==='punch'||k==='kick'||k==='super'||k==='jump')press(k)});
  const off=()=>{keys[k]=false;el.classList.remove('dn')};el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off)});
const KB={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',a:'left',d:'right',w:'jump',j:'punch',k:'kick',l:'block',i:'super',' ':'jump'};
addEventListener('keydown',e=>{if(!Fight.on)return;const k=KB[e.key];if(!k||e.repeat)return;keys[k]=true;if(k!=='left'&&k!=='right'&&k!=='block')press(k)});
addEventListener('keyup',e=>{const k=KB[e.key];if(k)keys[k]=false});
function press(k){if(role==='guest'){presses.push([++pid,k+(keys.block?'+b':''),performance.now()]);lastIn=0;return}queued=k+(keys.block?'+b':'')}
$('quit').onclick=()=>act({t:'hub'});

/* simulation: runs on the inviter's phone, or alone against the computer */
let simT=0;
function start(f,k){f.act={k,t:0,hit:false};f.block=false;f.buf=null;if(k!=='throw'&&k!=='cast')sfx('whoosh')}
function doAct(f,o,req){if(f.ko||f.win)return;let [k,b]=req.split('+');
  if(f.stun>0||f.flip)return;
  if(f.act){const m=MV[f.act.k];if(f.act.t>m.a0)f.buf=req;return}
  if(k==='jump'){if(f.y===0){f.vy=-660;sfx('whoosh')}return}
  const close=Math.abs(o.x-f.x)<MV.throw.rng&&Math.abs(o.y-f.y)<40&&!o.ko;
  if(k==='punch'){if(b&&close&&!o.flip){start(f,'throw');return}
    const nxt=simT-f.chain.at<.55&&CHAIN[f.chain.k]?CHAIN[f.chain.k]:'jab';f.chain={k:nxt,at:simT};start(f,nxt);return}
  if(k==='kick'){const sp=simT-f.chain.at<.55&&(f.chain.k==='cross'||f.chain.k==='upper');f.chain={k:null,at:-9};start(f,sp?'spin':'kick');return}
  if(k==='super'){if(f.meter<100)return;f.meter=0;const far=Math.abs(o.x-f.x)>170;f.say={t:far?'Fireball!':'Super rush!',life:1};start(f,far?'cast':'rush');sfx('power')}}
function think(f,o,dt){const a=f.ai,d=o.x-f.x,ad=Math.abs(d),L=[.55,.8,1][S.lvl||0];
  a.next-=dt;a.blockT-=dt;f.block=a.blockT>0&&!f.act;
  if(a.next>0)return;a.next=(.1+Math.random()*.2)/L;
  const inc=PR.find(p=>p.o!==f.i&&Math.sign(f.x-p.x)===p.dir&&Math.abs(f.x-p.x)<260);
  if(inc&&Math.random()<.6*L){if(Math.random()<.5)doAct(f,o,'jump');else a.blockT=.5;return}
  if(o.act&&ad<150&&Math.random()<.42*L){a.blockT=.35;a.move=0;return}
  if(f.meter>=100&&Math.random()<.5){doAct(f,o,'super');return}
  if(ad>MV.jab.rng-8){a.move=Math.sign(d);if(Math.random()<.04)doAct(f,o,'jump');return}
  a.move=Math.random()<.15?-Math.sign(d):0;
  const r=Math.random();
  if(r<.12*L)doAct(f,o,'punch+b');else if(r<.78*L){doAct(f,o,Math.random()<.65?'punch':'kick');if(Math.random()<.55*L)f.buf=Math.random()<.7?'punch':'kick'}}
function hurt(f,o,mv,proj){const facing=f.dir===Math.sign(o.x-f.x)||proj,blk=f.block&&!f.act&&facing&&!mv.grab&&mv!==MV.rush;
  const dmg=blk?Math.ceil(mv.dmg*.15):mv.dmg;f.hp=Math.max(0,f.hp-dmg);f.dmgTaken+=dmg;o.meter=Math.min(100,o.meter+(blk?4:13));f.meter=Math.min(100,f.meter+(blk?6:8));
  const dir=proj?proj.dir:(Math.sign(f.x-o.x)||1);
  if(blk){f.vx=dir*(mv.push||200)*.6;sfx('block');spark((f.x+o.x)/2,1.35,'BLOCK',1);return}
  // combo counter
  if(f.stun>0||f.flip||f.y<0){o.combo++;}else o.combo=1;o.comboT=1.4;
  f.stun=mv.stun;f.act=null;f.buf=null;f.vx=dir*mv.push;f.flash=.2;f.squash=1;f.chain={k:null,at:-9};
  if(mv.lift){f.vy=-mv.lift;f.flip=1}
  if(mv.grab){f.flip=1;f.vy=-760;f.vx=-o.dir*330;f.y=-2;hitStop=.05}
  if(mv===MV.rush)f.vy=-420;
  const big=mv.big||mv.dmg>=12;shake=big?14:mv.dmg>7?8:4;hitStop=Math.max(hitStop,big?.11:.05);
  sfx(big?'big':mv.dmg>7?'hit2':'hit');if(navigator.vibrate)navigator.vibrate(big?50:20);
  spark(f.x-dir*15,mv===MV.upper?1.7:mv===MV.kick||mv===MV.spin?1.15:1.5,mv.grab?'THROW!':proj?'BURN!':mv===MV.upper?'UPPERCUT!':pick(['POW!','BAM!','WHACK!','SMASH!']),0,big);
  if(o.combo>=3)spark(o.x,2.3,o.combo+' HIT COMBO!',2,1);
  if(Math.random()<.2)f.say={t:pick(['Ouch!','Hey!','Not the face!','Oof!']),life:.9};
  if(f.hp<=0)knockOut(f,o,dir)}
function knockOut(f,o,dir){f.ko=true;f.vy=-420;f.vx=dir*320;f.flip=0;sfx('ko');sfx('crowd');phase='ko';pt=0;wins[o.i]++;slow=1.6;hitStop=.16;shake=16;
  matchOver=wins[o.i]>=2;o.say={t:'Yes!!',life:1.6};
  setTimeout(()=>{if(phase!=='ko')return;announce(o.dmgTaken===0?'Perfect! '+P[o.i].name+' wins':matchOver?P[o.i].name+' wins':'K O!')},350);
  if(matchOver)setTimeout(()=>{o.win=1},1300)}
function step(rawDt){
  let dt=rawDt;if(hitStop>0){hitStop-=rawDt;dt=0}else if(slow>0){slow-=rawDt;dt=rawDt*.3}
  simT+=dt;
  if(phase==='intro'){pt+=rawDt;if(pt>2.2&&phase==='intro'){phase='fight';pt=0;announce('Fight!')}}
  else if(phase==='fight'){timer-=dt;if(timer<=0){timer=0;const w=F[0].hp===F[1].hp?-1:F[0].hp>F[1].hp?0:1;phase='ko';pt=0;sfx('bell');
      if(w>=0){wins[w]++;F[1-w].ko=true;F[1-w].vy=-200;matchOver=wins[w]>=2;if(matchOver)setTimeout(()=>{F[w].win=1},1000);announce('Time! '+P[w].name+' wins the round')}else announce('Time! Draw')}}
  else if(phase==='ko'){pt+=rawDt;if(pt>(matchOver?4.6:3.2)){if(matchOver){finish();return}round++;newRound()}}
  const live=phase==='fight';
  for(const f of F){const o=F[1-f.i];f.t+=dt;
    if(live&&!f.ko){
      const human=f.i===0||role==='host';
      if(!human)think(f,o,dt);
      else if(f.i===0){if(queued){doAct(f,o,queued);queued=null}f.block=!!keys.block&&!f.act&&f.stun<=0&&!f.flip}
      else{if(rq.length)doAct(f,o,rq.shift());f.block=!!rk.block&&!f.act&&f.stun<=0&&!f.flip}
      const src=f.i===0?keys:rk,mv=human?(src.left?-1:0)+(src.right?1:0):f.ai.move;
      if(!f.act&&f.stun<=0&&!f.block&&!f.flip)f.vx+=((mv*280)-f.vx)*Math.min(1,dt*14);
      if(!f.act&&f.stun<=0&&!f.flip)f.dir=Math.sign(o.x-f.x)||f.dir;
    }else if(!f.ko)f.vx*=.8;
    if(f.act){const m=MV[f.act.k];f.act.t+=dt;
      if(f.act.k==='rush'&&f.act.t>m.a0&&f.act.t<m.a1)f.vx=f.dir*840;
      if(f.act.k==='cast'&&!f.act.hit&&f.act.t>=m.a0){f.act.hit=true;PR.push({x:f.x+f.dir*60,y:1.35,dir:f.dir,o:f.i,id:++fxN});sfx('fire')}
      if(m.rng&&!f.act.hit&&f.act.t>=m.a0&&f.act.t<=m.a1){const dx=(o.x-f.x)*f.dir;if(dx>0&&dx<m.rng&&Math.abs(o.y-f.y)<(m.grab?40:90)&&!o.ko&&!(o.flip&&m.grab)){f.act.hit=true;hurt(o,f,m);if(f.act&&f.act.k==='rush')f.act.t=m.a1}}
      if(f.act&&f.act.t>=m.dur){f.act=null;if(f.buf){const b=f.buf;f.buf=null;if(live)doAct(f,o,b)}}else if(f.act&&f.act.k!=='rush')f.vx*=.85}
    if(f.stun>0){f.stun-=dt;f.vx*=.9}
    f.vy+=1750*dt;f.y=Math.min(0,f.y+f.vy*dt);
    if(f.y===0){if(f.flip&&f.vy>0){f.flip=0;shake=Math.max(shake,8);sfx('thud');if(!f.ko)f.stun=Math.max(f.stun,.35)}f.vy=0;if(f.ko)f.vx*=.85}
    f.x+=f.vx*dt;f.x=Math.max(60,Math.min(GW-60,f.x));
    f.flash=Math.max(0,f.flash-dt);f.squash=Math.max(0,f.squash-dt*4);if(f.say&&(f.say.life-=rawDt)<0)f.say=null;
    f.comboT-=rawDt;if(f.comboT<=0)f.combo=0}
  // fireballs
  for(const p of PR){p.x+=p.dir*560*dt;const o=F[1-p.o];
    if(!o.ko&&Math.abs(o.x-p.x)<45&&o.y>-110){p.dead=1;hurt(o,F[p.o],{dmg:16,stun:.6,push:300,big:1},p)}
    const q=PR.find(r=>r!==p&&r.o!==p.o&&!r.dead&&Math.abs(r.x-p.x)<40);if(q){p.dead=q.dead=1;spark(p.x,1.35,'CLASH!',0,1);sfx('big')}
    if(p.x<-50||p.x>GW+50)p.dead=1}
  PR=PR.filter(p=>!p.dead);
  const [a,b]=F,gap=72;if(!a.ko&&!b.ko&&!a.flip&&!b.flip&&Math.abs(a.y-b.y)<100&&Math.abs(a.x-b.x)<gap){const m=(a.x+b.x)/2,s=a.x<b.x?-1:1;a.x=m+s*gap/2;b.x=m-s*gap/2}
  for(const e of fx)e.life-=rawDt;fx=fx.filter(e=>e.life>0);shake=Math.max(0,shake-rawDt*40);
  $('kSup').classList.toggle('ready',F[0].meter>=100);
  if(role==='host')hostTick()}
function finish(){Fight.stop();const w=wins[0]>wins[1]?0:1;SFX.cheer();apply(0,{t:'fdone',r:{w,wins:[...wins]}})}

/* sending the fight to the partner's phone */
let lastSend=0,stN=0;
const pack=f=>[Math.round(f.x),Math.round(f.y),Math.round(f.vx),f.dir,f.hp,Math.round(f.meter),f.act?f.act.k:0,f.act?+f.act.t.toFixed(3):0,+Math.max(0,f.stun).toFixed(2),f.block?1:0,f.ko?1:0,+f.flash.toFixed(2),+f.squash.toFixed(2),f.say?f.say.t:0,f.flip,f.win,f.combo];
function hostTick(){const now=performance.now();netMsg=now-seen>6000?'Waiting for '+P[1].name+'’s phone…':'';
  if(now-lastSend<55)return;lastSend=now;
  nsend({t:'st',q:++stN,ph:phase,pt:+pt.toFixed(2),tm:+timer.toFixed(1),rd:round,w:wins,sl:+slow.toFixed(2),mo:matchOver?1:0,
    f:F.map(pack),pr:PR.map(p=>[p.id,Math.round(p.x),p.dir,p.o]),
    fx:fx.filter(e=>now-e.at<600).map(e=>[e.id,Math.round(e.x),e.y,e.t,e.blk,e.big]),ev:evs.map(e=>[e[0],e[1]])})}
let lastSt=0,tgt=null,seenFx=0,seenEv=0,pid=0,presses=[],inSeq=0,lastIn=0,lastKeys='',lastMsg=0,prT=[];
function applySt(m){lastMsg=performance.now();phase=m.ph;pt=m.pt;timer=m.tm;round=m.rd;wins=m.w;tgt=m.f;slow=m.sl||0;matchOver=!!m.mo;
  m.f.forEach((a,i)=>{const f=F[i];if(Math.abs(f.x-a[0])>200)f.x=a[0];f.vx=a[2];f.dir=a[3];f.hp=a[4];f.meter=a[5];
    const k=a[6]||null;if(!k)f.act=null;else if(!f.act||f.act.k!==k||Math.abs(f.act.t-a[7])>.12)f.act={k,t:a[7]};
    f.stun=a[8];f.block=!!a[9];f.ko=!!a[10];f.flash=Math.max(f.flash,a[11]);f.squash=Math.max(f.squash,a[12]);
    f.say=a[13]?{t:a[13],life:.5}:f.say&&f.say.life>0?f.say:null;f.flip=a[14]||0;f.win=a[15]||0;f.combo=a[16]||0});
  const old=new Map(PR.map(p=>[p.id,p]));PR=(m.pr||[]).map(([id,x,dir,o])=>{const p=old.get(id)||{id,x,y:1.35,dir,o};p.tx=x;return p});
  for(const [id,x,y,t,b,big] of m.fx)if(id>seenFx){seenFx=id;fx.push({x,y,t,blk:b,big,life:big?.8:.55})}
  for(const [id,n] of m.ev)if(id>seenEv){seenEv=id;if(n.startsWith('ann:'))speak(n.slice(4));else if(SFX[n])SFX[n]();if((n==='hit'||n==='hit2'||n==='big')&&navigator.vibrate)navigator.vibrate(n==='big'?50:20)}}
function guestTick(dt){const now=performance.now();
  if(tgt)F.forEach((f,i)=>{f.t+=dt*(slow>0?.3:1);f.x+=(tgt[i][0]-f.x)*Math.min(1,dt*14);f.y+=(tgt[i][1]-f.y)*Math.min(1,dt*18);if(f.act)f.act.t+=dt*(slow>0?.3:1);
    f.flash=Math.max(0,f.flash-dt);f.squash=Math.max(0,f.squash-dt*4);if(f.say)f.say.life-=dt});
  for(const p of PR){p.x+=p.dir*560*dt*(slow>0?.3:1);if(p.tx!=null)p.x+=(p.tx-p.x)*Math.min(1,dt*10)}
  for(const e of fx)e.life-=dt;fx=fx.filter(e=>e.life>0);
  netMsg=lastMsg&&now-lastMsg>4000?'Connection lost… reconnecting':'';
  $('kSup').classList.toggle('ready',F[1].meter>=100);
  presses=presses.filter(p=>now-p[2]<800);
  const ks=JSON.stringify({left:!!keys.left,right:!!keys.right,block:!!keys.block});
  if(ks!==lastKeys||now-lastIn>200){lastKeys=ks;lastIn=now;nsend({t:'in',s:++inSeq,k:JSON.parse(ks),p:presses.map(p=>[p[0],p[1]])})}}

/* loop and overlay */
function loop(now){if(!Fight.on)return;requestAnimationFrame(loop);const dt=Math.min(.05,(now-fLast)/1000);fLast=now;
  if(role==='guest')guestTick(dt);else step(dt);if(!Fight.on)return;
  if(window.R3&&R3.ok)R3.draw(F,dt,shake,{phase,pt,slow,matchOver,PR,fx});drawHud(dt)}
const hc=$('hud'),hg=hc.getContext('2d');
function bar(g,x,y,w,h,v,lag,col,right){g.save();g.fillStyle='rgba(0,0,0,.65)';g.beginPath();g.moveTo(x-4,y-4);g.lineTo(x+w+4,y-4);g.lineTo(x+w+4-(right?0:10),y+h+4);g.lineTo(x-4+(right?10:0),y+h+4);g.closePath();g.fill();
  const fill=(val,c)=>{const ww=w*val/100;g.fillStyle=c;g.fillRect(right?x+w-ww:x,y,ww,h)};
  fill(100,'#3a0c0c');fill(lag,'#ffe08a');const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,v>30?col[0]:'#ff6b6b');gr.addColorStop(1,v>30?col[1]:'#b01c1c');fill(v,gr);
  g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x,y,w,h*.35);g.strokeStyle='#d9b45a';g.lineWidth=1.5;g.strokeRect(x,y,w,h);g.restore()}
function drawHud(dt){const r=hc.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(hc.width!==Math.round(r.width*dpr)||hc.height!==Math.round(r.height*dpr)){hc.width=Math.round(r.width*dpr);hc.height=Math.round(r.height*dpr)}
  const W=r.width,H=r.height,g=hg;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  if(!(window.R3&&R3.ok)){g.fillStyle='#fff';g.font='16px system-ui';g.textAlign='center';g.fillText('3D is not available on this phone',W/2,H/2)}
  const proj=(x,h)=>window.R3&&R3.ok?R3.project(x,h):{x:W*x/GW,y:H*.8-h*60};
  // pop-up words
  for(const e of fx){if(e.blk===2)continue;const p=proj(e.x,e.y+.25),L=e.big?.8:.55,s=(e.big?1.25:1)*(1+(1-e.life/L)*.4);g.save();g.translate(p.x,p.y);g.scale(s,s);g.globalAlpha=Math.min(1,e.life*3);
    g.font=`italic 900 ${e.blk?14:19}px system-ui,sans-serif`;g.textAlign='center';g.lineWidth=5;g.strokeStyle='#000';g.strokeText(e.t,0,6);g.fillStyle=e.blk?'#9cc4ff':e.big?'#ffd34d':'#ff4040';g.fillText(e.t,0,6);g.restore()}
  for(const f of F){const p=proj(f.x,2.2-f.y/100);
    if(f.say){g.font='bold 14px system-ui,sans-serif';const w=g.measureText(f.say.t).width+16;g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect?g.roundRect(p.x-w/2,p.y-32,w,24,10):g.rect(p.x-w/2,p.y-32,w,24);g.fill();g.fillStyle='#111';g.textAlign='center';g.fillText(f.say.t,p.x,p.y-15)}
    else if(f.i===ME()&&!f.ko&&phase!=='ko'){g.fillStyle=COL[f.i];g.font='900 12px system-ui,sans-serif';g.textAlign='center';g.fillText('YOU ▼',p.x,p.y-8)}
    if(f.combo>=2&&phase==='fight'){g.save();g.textAlign=f.i===0?'left':'right';g.font='italic 900 26px system-ui';g.lineWidth=5;g.strokeStyle='#000';const x=f.i===0?12:W-12;
      g.strokeText(f.combo+' HITS',x,H*.3);g.fillStyle='#ffd34d';g.fillText(f.combo+' HITS',x,H*.3);g.restore()}}
  // health bars
  const bw=Math.min(300,W*.37);for(const f of F){const L=f.i===0,x=L?12:W-12-bw;f.lagHp=f.lagHp==null?f.hp:f.lagHp>f.hp?Math.max(f.hp,f.lagHp-dt*25):f.hp;
    bar(g,x,16,bw,16,f.hp,f.lagHp,L?['#6ea0ff','#1d4fd8']:['#ffb070','#d2561a'],!L);
    g.fillStyle='rgba(0,0,0,.55)';g.fillRect(L?x:x+bw*.45,38,bw*.55,6);g.fillStyle=f.meter>=100?'#ffd34d':'#a8772a';const mw=bw*.55*f.meter/100;g.fillRect(L?x:x+bw-mw,38,mw,6);
    g.fillStyle='#fff';g.font='800 14px system-ui,sans-serif';g.textAlign=L?'left':'right';g.shadowColor='#000';g.shadowBlur=4;g.fillText(P[f.i].name.toUpperCase(),L?x:x+bw,62);g.shadowBlur=0;
    for(let k=0;k<2;k++){g.beginPath();g.arc(L?x+bw-8-k*16:x+8+k*16,56,5,0,7);g.fillStyle=k<wins[f.i]?'#ffd34d':'rgba(255,255,255,.18)';g.fill()}}
  g.textAlign='center';g.fillStyle='rgba(0,0,0,.65)';g.beginPath();const tx=W/2;g.moveTo(tx-22,10);g.lineTo(tx+22,10);g.lineTo(tx+28,28);g.lineTo(tx+22,46);g.lineTo(tx-22,46);g.lineTo(tx-28,28);g.closePath();g.fill();g.strokeStyle='#d9b45a';g.lineWidth=1.5;g.stroke();
  g.fillStyle='#fff';g.font='900 22px system-ui,sans-serif';g.fillText(Math.ceil(timer),tx,36);
  const ban=(t,sz,col,y)=>{sz=Math.min(sz,W/t.length*1.6);g.font=`italic 900 ${sz}px system-ui,sans-serif`;g.lineWidth=8;g.strokeStyle='#000';g.strokeText(t,W/2,y);const gr=g.createLinearGradient(0,y-sz,0,y);gr.addColorStop(0,'#fff6c8');gr.addColorStop(1,col);g.fillStyle=gr;g.fillText(t,W/2,y)};
  if(phase==='intro'&&pt>.5)ban(pt<1.7?'ROUND '+round:'FIGHT!',pt<1.7?50:72,pt<1.7?'#ffd34d':'#ff5a2a',H*.36);
  if(phase==='ko'&&pt>.4){const w=F[0].ko?1:F[1].ko?0:-1;ban(timer<=0&&F[0].hp>0&&F[1].hp>0?(w<0?'DRAW':'TIME!'):'K.O.',80,'#ff2a2a',H*.33);
    if(pt>1.4)ban(w<0?'Nobody wins this round':matchOver?P[w].name.toUpperCase()+' WINS':P[w].name+' wins the round',26,'#ffd34d',H*.33+46)}
  if(slow>0||phase==='ko'&&pt<1.6){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,W,22);g.fillRect(0,H-22,W,22)}
  if(netMsg){g.font='700 14px system-ui';g.fillStyle='rgba(0,0,0,.6)';g.fillRect(W/2-150,86,300,26);g.fillStyle='#ffd34d';g.fillText(netMsg,W/2,104)}
  g.textAlign='left'}

/* result */
MODES.fight={title:'⚔️ Fight',
  init(){return{n:Date.now()+Math.random(),done:null}},
  key(g){return g.n+'|'+!!g.done},
  act(g,who,a,S){if(a.t==='fdone'&&!g.done&&who===0){g.done=a.r;win(S,a.r.w)}},
  render(g){const d=g.done,w=d.w;return`<h2 class="c" style="margin-top:10px">${youOr(w)==='You'?'You win! 🏆':nm(w)+' wins! 🏆'}</h2><img class="win" src="${P[w].url}" alt=""><p class="c" style="color:#fff;font-size:18px">${nm(0)} ${d.wins[0]} – ${d.wins[1]} ${nm(1)}</p>
    <button class="btn org" ${A({t:'go',m:'fight'})}>Rematch</button><button class="btn ghost" id="bShareF">Share a picture of the result</button>
    <div class="note"><b>Moves</b><br>👊 Punch, punch, punch = jab, cross, <b>uppercut</b><br>👊 👊 then 🦵 = <b>spinning kick</b><br>Hold 🛡 and tap 👊 up close = <b>throw</b><br>⭐ when it glows: <b>fireball</b> from far, <b>super rush</b> up close<br>⤒ Jump over fireballs</div>`},
  mount(g){const b=$('bShareF');if(b)b.onclick=()=>shareResult(g.done)}};
function shareResult(d){const w=d.w,c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,1080);gr.addColorStop(0,'#120a1e');gr.addColorStop(1,'#5a1a1a');x.fillStyle=gr;x.fillRect(0,0,1080,1080);
  x.textAlign='center';x.fillStyle='#ffd34d';x.font='italic 900 90px system-ui,sans-serif';x.fillText('DUO ARENA',540,130);
  const pos=[[300,470],[780,470]];for(const i of [0,1]){const r=i===w?200:150;x.save();x.beginPath();x.arc(pos[i][0],pos[i][1],r,0,7);x.clip();x.drawImage(P[i].c,pos[i][0]-r,pos[i][1]-r,2*r,2*r);x.restore();
    x.lineWidth=14;x.strokeStyle=i===w?'#ffd34d':'#555';x.beginPath();x.arc(pos[i][0],pos[i][1],r,0,7);x.stroke();
    if(i===w){x.font='120px serif';x.fillText('👑',pos[i][0],pos[i][1]-200)}else{x.font='italic 900 70px system-ui,sans-serif';x.fillStyle='#ff3b3b';x.fillText('K.O.',pos[i][0],pos[i][1]+20);x.fillStyle='#ffd34d'}}
  x.fillStyle='#fff';x.font='italic 900 80px system-ui,sans-serif';x.fillText(P[w].name.toUpperCase()+' WINS!',540,820);
  x.font='600 48px system-ui,sans-serif';x.fillText(`${P[0].name} ${d.wins[0]} – ${d.wins[1]} ${P[1].name}`,540,900);
  c.toBlob(b=>{const f=new File([b],'duo-arena.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='duo-arena.png';a.click()}},'image/png')}
