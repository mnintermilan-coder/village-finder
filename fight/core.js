// (c) 2026 the owner of github.com/mnintermilan-coder. All rights reserved.
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.random()*a.length|0];
const A=o=>`data-a='${esc(JSON.stringify(o))}'`;
const rupee=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id))}
const COL=['#3d7bff','#ff8a3d'];

/* ---------- sound ---------- */
let ac=null;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  if(!audio.sp&&window.speechSynthesis){audio.sp=1;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}}
function noise(dur,f0,f1,vol,at){if(!ac)return;const t=at||ac.currentTime,n=Math.max(1,ac.sampleRate*dur|0),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=ac.createBufferSource();s.buffer=b;const fl=ac.createBiquadFilter();fl.type=f1>f0?'highpass':'lowpass';fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const gn=ac.createGain();gn.gain.value=vol;s.connect(fl).connect(gn).connect(ac.destination);s.start(t)}
function tone(f0,f1,dur,vol,type,at){if(!ac)return;const t=at||ac.currentTime,o=ac.createOscillator(),gn=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+dur+.02)}
const SFX={whoosh:()=>noise(.13,4000,700,.13),
  hit:()=>{noise(.09,3000,400,.55);tone(120,45,.14,.7);tone(900,300,.03,.25,'square')},
  hit2:()=>{noise(.13,2600,250,.7);tone(100,35,.2,.9);tone(700,200,.04,.3,'square')},
  big:()=>{noise(.3,3200,150,.9);tone(85,28,.38,1);tone(500,120,.08,.4,'sawtooth');setTimeout(()=>noise(.25,900,200,.3),60)},
  thud:()=>{tone(70,25,.3,1);noise(.2,600,100,.5)},power:()=>{tone(200,900,.45,.25,'sawtooth');noise(.45,500,4000,.2)},
  fire:()=>{noise(.5,300,3000,.45);tone(300,90,.5,.35,'sawtooth')},crowd:()=>{noise(1.8,1200,500,.35);setTimeout(()=>noise(1.4,1500,700,.3),400)},
  block:()=>tone(900,700,.08,.2,'square'),ko:()=>{tone(120,30,.8,.8);setTimeout(()=>tone(880,870,.9,.25,'triangle'),200)},bell:()=>tone(1200,1190,.6,.25,'triangle'),
  cheer:()=>noise(.7,1800,900,.25),ding:()=>{tone(880,880,.15,.25,'triangle');setTimeout(()=>tone(1320,1320,.25,.25,'triangle'),110)},
  coin:()=>{tone(1400,1400,.08,.2,'square');setTimeout(()=>tone(2100,2100,.2,.2,'square'),80)},buzz:()=>tone(160,120,.35,.3,'sawtooth'),
  whistle:()=>tone(2600,2500,.5,.15,'sine'),kick:()=>{tone(150,40,.18,.9)},hat:()=>noise(.05,6000,9000,.15),tap:()=>tone(600,500,.04,.1,'triangle')};

/* ---------- faces ---------- */
// P[0] = the person who sent the invite (or you, against the computer); P[1] = partner or computer
const P=[{name:'',c:null,url:'',skin:'#d9a27c',hair:'#2b1d12'},{name:'',c:null,url:'',skin:'#c98d66',hair:'#1c140e'}];
let role='none',meIdx=0;
const ME=()=>meIdx,OT=()=>1-meIdx,nm=i=>esc(P[i].name||'Player');
function defaultFace(i){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  if(i===2){g.fillStyle='#9fb3c8';g.fillRect(0,0,256,256);g.fillStyle='#22313f';g.fillRect(58,92,52,34);g.fillRect(146,92,52,34);g.fillStyle='#4af';g.fillRect(70,100,28,18);g.fillRect(158,100,28,18);
    g.fillStyle='#22313f';for(let k=0;k<6;k++)g.fillRect(74+k*19,176,12,22);return c}
  g.fillStyle=i?'#f1c29a':'#e3ad86';g.fillRect(0,0,256,256);g.fillStyle='#222';g.beginPath();g.arc(92,120,13,0,7);g.arc(164,120,13,0,7);g.fill();
  g.lineWidth=9;g.strokeStyle='#222';g.lineCap='round';g.beginPath();g.arc(128,168,34,.15*Math.PI,.85*Math.PI);g.stroke();
  g.fillStyle=i?'#5b3218':'#2b1d12';g.beginPath();g.arc(128,30,118,Math.PI*.93,Math.PI*2.07);g.fill();return c}
function hex(r,g,b){return'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function tones(c){try{const d=c.getContext('2d').getImageData(0,0,256,256).data;
  const avg=(x0,x1,y0,y1)=>{let r=0,g=0,b=0,n=0;for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const i=(y*256+x)*4;r+=d[i];g+=d[i+1];b+=d[i+2];n++}return[r/n,g/n,b/n]};
  const s=avg(84,172,140,185),h=avg(70,186,4,26),L=a=>.3*a[0]+.59*a[1]+.11*a[2];
  const hair=L(h)<L(s)*.8?hex(...h):'#2b1d12';return{skin:hex(...s),hair}}catch(e){return{}}}
function setFace(i,c){P[i].c=c;P[i].url=c.toDataURL('image/jpeg',.85);Object.assign(P[i],tones(c))}
function faceFromURL(url,cb){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(im,0,0,256,256);cb(c)};im.onerror=()=>cb(null);im.src=url}
function paintFace(el,c,col){const g=el.getContext('2d'),W=el.width;g.clearRect(0,0,W,W);g.save();g.beginPath();g.arc(W/2,W/2,W/2-4,0,7);g.clip();
  if(c)g.drawImage(c,0,0,W,W);else{g.fillStyle='#1a2236';g.fillRect(0,0,W,W);g.fillStyle='#8d9bc0';g.font=`${W*.34}px sans-serif`;g.textAlign='center';g.fillText('🙂',W/2,W*.62)}
  g.restore();g.lineWidth=6;g.strokeStyle=col;g.beginPath();g.arc(W/2,W/2,W/2-4,0,7);g.stroke()}
let myFace=null;
function loadMe(){try{const m=JSON.parse(localStorage.getItem('fb-me')||'null');if(m){$('myName').value=$('gName').value=m.name||'';if(m.url)faceFromURL(m.url,c=>{if(c){myFace=c;paintMine()}})}}catch(e){}paintMine()}
function saveMe(){const name=(role==='guest'?$('gName').value:$('myName').value).trim();
  try{localStorage.setItem('fb-me',JSON.stringify({name,url:myFace?myFace.toDataURL('image/jpeg',.85):''}))}catch(e){}}
function paintMine(){paintFace($('myFace'),myFace,COL[0]);paintFace($('gFace'),myFace,COL[1])}

/* ---------- photo picker and cropper ---------- */
let img=null,cz={s:1,min:1,x:0,y:0},ptrs=new Map(),pinch=null,cropBack='home';
document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{cropBack=document.querySelector('.scr.on').id;const f=b.dataset.photo==='cam'?$('fCam'):$('fGal');f.value='';f.click()});
['fCam','fGal'].forEach(id=>$(id).onchange=e=>{const f=e.target.files[0];if(!f)return;const on=document.querySelector('.scr.on').id;if(on!=='crop')cropBack=on;const im=new Image();
  im.onload=()=>{img=im;const C=600;cz.min=C/Math.min(im.width,im.height);cz.s=cz.min*1.5;cz.x=0;cz.y=0;$('zoom').value=10;drawCrop();show('crop')};
  im.onerror=()=>alert('That photo could not be opened. Please try another one.');im.src=URL.createObjectURL(f)});
function drawCrop(){const c=$('cc'),g=c.getContext('2d'),C=600;g.fillStyle='#111';g.fillRect(0,0,C,C);if(!img)return;
  g.drawImage(img,C/2+cz.x-img.width*cz.s/2,C/2+cz.y-img.height*cz.s/2,img.width*cz.s,img.height*cz.s);
  g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.rect(0,0,C,C);g.arc(C/2,C/2,230,0,7,true);g.fill('evenodd');
  g.strokeStyle='#ffd34d';g.lineWidth=6;g.beginPath();g.arc(C/2,C/2,230,0,7);g.stroke();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.setLineDash([10,10]);g.beginPath();g.ellipse(C/2,C/2+10,150,195,0,0,7);g.stroke();g.setLineDash([])}
const cc=$('cc');
cc.addEventListener('pointerdown',e=>{cc.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),s:cz.s}}});
cc.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const o=ptrs.get(e.pointerId),k=600/cc.clientWidth;
  if(ptrs.size===1){cz.x+=(e.clientX-o[0])*k;cz.y+=(e.clientY-o[1])*k}
  ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()];cz.s=Math.max(cz.min,Math.min(cz.min*6,pinch.s*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d));$('zoom').value=Math.round((cz.s/cz.min-1)/5*100)}
  drawCrop()});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null};cc.addEventListener('pointerup',up);cc.addEventListener('pointercancel',up);
$('zoom').oninput=e=>{cz.s=cz.min*(1+e.target.value/100*5);drawCrop()};
$('cNo').onclick=()=>show(cropBack);
$('cOk').onclick=()=>{const o=document.createElement('canvas');o.width=o.height=256;const g=o.getContext('2d'),k=256/460;
  g.translate(128,128);g.scale(k,k);g.drawImage(img,cz.x-img.width*cz.s/2,cz.y-img.height*cz.s/2,img.width*cz.s,img.height*cz.s);
  myFace=o;paintMine();saveMe();show(cropBack)};
$('myName').oninput=$('gName').oninput=()=>saveMe();

/* ---------- link between the two phones ---------- */
// moves go through a free public relay, locked with a key that exists only in the invite link
const RELAY=new URLSearchParams(location.search).get('relay')||'wss://broker.emqx.io:8084/mqtt';
let net=null,seen=0;
const rnd=n=>{const a='abcdefghjkmnpqrstuvwxyz23456789',v=crypto.getRandomValues(new Uint8Array(n));return[...v].map(x=>a[x%a.length]).join('')};
function toB64(u){let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const urlB64=u=>toB64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unUrl=s=>fromB64(s.replace(/-/g,'+').replace(/_/g,'/')+'=='.slice(0,(4-s.length%4)%4));
async function seal(o){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},net.ck,new TextEncoder().encode(JSON.stringify(o))));
  const u=new Uint8Array(12+ct.length);u.set(iv);u.set(ct,12);return toB64(u)}
async function unseal(s){const u=fromB64(s);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},net.ck,u.subarray(12))))}
const TP=()=>'facebrawl/v2/'+net.room;
async function nsend(o,sub,opt){if(!net||!net.cl||!net.cl.connected)return;const body=await seal(o);net.cl.publish(TP()+'/'+(sub||(role==='host'?'h':'g')),body,opt||{qos:0})}
async function netStart(room,key){
  if(net&&net.cl)try{net.cl.end(true)}catch(e){}
  net={room,ck:await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt','decrypt']),cl:null,up:false};
  if(typeof mqtt==='undefined'){netFail();return}
  const cl=mqtt.connect(RELAY,{protocolVersion:5,clientId:'da_'+rnd(10),clean:true,keepalive:20,reconnectPeriod:2000,connectTimeout:10000});net.cl=cl;
  cl.on('connect',()=>{net.up=true;cl.subscribe(role==='host'?TP()+'/g':[TP()+'/setup',TP()+'/h'],{qos:0});if(role==='host')postSetup();else if(joined)hello();netUI()});
  cl.on('close',()=>{net.up=false;netUI()});cl.on('offline',()=>{net.up=false;netUI()});cl.on('error',()=>{});
  cl.on('message',async(t,p)=>{let m;try{m=await unseal(new TextDecoder().decode(p))}catch(e){return}if(!t.endsWith('/setup'))seen=Date.now();onNet(m)})}
function netFail(){toast('');$('lobS').textContent=$('joinT').textContent='Could not reach the game relay. Check your internet and try again.'}
function netUI(){const ok=Date.now()-seen<9000,o=P[OT()].name||'your partner';
  const t=role==='solo'||role==='none'?'':!net||!net.up?'🟠 Connecting to the internet…':ok?'🟢 Connected with '+o:'🟠 Waiting for '+o+'’s phone…';
  document.querySelectorAll('.netS').forEach(e=>e.textContent=t);
  if(role==='guest'&&joined&&S&&!ok&&Date.now()-seen>12000)checkPend2();else if(role==='guest'&&ok&&!pend.length)toast('');keepAwake();
  if(role==='host'&&$('lobby').classList.contains('on'))$('lobS').textContent=net&&net.up?'Waiting for your partner to open the link…':'Connecting…'}
setInterval(netUI,2000);
function postSetup(){nsend({t:'setup',name:P[0].name,url:P[0].url,at:Date.now()},'setup',{qos:1,retain:true,properties:{messageExpiryInterval:172800}})}

/* ---------- the shared room ---------- */
// the inviter's phone keeps the official state; the partner's phone sends its moves and shows what it gets back
let S=null,actN=0,pend=[],joined=false,curKey=null,aiT=0;
function newRoom(){return{sid:rnd(6),v:0,mode:'lobby',score:[0,0],g:null,gack:0,lvl:+(localStorage.getItem('fb-lvl')||1)}}
function onNet(m){
  if(role==='host'){
    if(m.t==='hello'){P[1].name=m.name||'Partner';faceFromURL(m.url||'',c=>{setFace(1,c||defaultFace(1));if(S.mode==='lobby')S.mode='hub';nsend({t:'welcome'});SFX.ding();commit()})}
    else if(m.t==='ping'){if(!P[1].c)nsend({t:'who'});else bcast()}
    else if(m.t==='act'){if(m.id<=S.gack){bcast();return}S.gack=m.id;apply(1,m.a)}
    else if(m.t==='rt'){const M=MODES[S.mode];if(M&&M.rt)M.rt(S.g,1,m.d,S)}
    else if(m.t==='in'){Fight.input(m)}
  }else if(role==='guest'){
    if(m.t==='setup'){if(Date.now()-m.at>172800e3)return;P[0].name=m.name;faceFromURL(m.url||'',c=>{setFace(0,c||defaultFace(0));hostShown()})}
    else if(m.t==='who')hello();
    else if(m.t==='welcome'){$('joinS').textContent='Connected!'}
    else if(m.t==='S'){if(!S||m.S.sid!==S.sid||m.S.v>S.v){const was=S&&S.mode;S=m.S;pend=pend.filter(p=>p.id>S.gack);if(!pend.length)toast('');if(was!==S.mode)curKey=null;render()}}
    else if(m.t==='st')Fight.remote(m);
    else if(m.t==='bye'){alert(P[0].name+' left the game.');}
  }}
function bcast(){if(role==='host')nsend({t:'S',S})}
setInterval(()=>{if(role==='host'&&S&&S.mode!=='lobby')bcast();
  if(role==='guest'&&joined){nsend({t:'ping'});pend.forEach(p=>nsend({t:'act',id:p.id,a:p.a}))}},2500);
function act(a){audio();if(role==='guest'){const id=++actN;pend.push({id,a});nsend({t:'act',id,a});toast('Sending…');clearTimeout(act.t);act.t=setTimeout(checkPend,3500);return}apply(ME(),a)}
function toast(t){const e=$('toast');if(!t){e.hidden=true;return}e.innerHTML=t;e.hidden=false}
function checkPend2(){toast(!net||!net.up?'📶 Your internet connection dropped. Reconnecting…':`⏳ ${esc(P[0].name||'Your partner')}’s phone isn’t answering.<br><small>Ask them to open Duo Arena and keep it on screen. The game carries on as soon as it’s back.</small>`)}
function checkPend(){if(role!=='guest'||!pend.length){toast('');return}
  toast(!net||!net.up?'📶 Your internet connection dropped. Reconnecting…':`⏳ ${esc(P[0].name||'Your partner')}’s phone isn’t answering.<br><small>Ask them to open Duo Arena and keep it on screen (not locked, not in WhatsApp). Your tap will go through as soon as it’s back.</small>`)}
// keep the screen awake while playing, and reconnect straight away when the app comes back to the front
let wake=null;async function keepAwake(){try{if(navigator.wakeLock&&!wake&&document.visibilityState==='visible'&&role!=='none'&&role!=='solo'){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;keepAwake();
  if(net&&net.cl){try{if(!net.cl.connected)net.cl.reconnect()}catch(e){}setTimeout(()=>{if(role==='host'){bcast();if(S&&S.mode==='lobby')postSetup()}else if(role==='guest'&&joined){nsend({t:'ping'});pend.forEach(p=>nsend({t:'act',id:p.id,a:p.a}))}},600)}});
function rt(d){if(role==='guest')nsend({t:'rt',d});else{const M=MODES[S.mode];if(M&&M.rt)M.rt(S.g,ME(),d,S)}}
function apply(who,a){if(!S)return;
  if(a.t==='go'&&MODES[a.m]){S.mode=a.m;S.g=MODES[a.m].init(S);curKey=null}
  else if(a.t==='hub'){S.mode='hub';S.g=null}
  else if(a.t==='lvl'){S.lvl=a.l;localStorage.setItem('fb-lvl',a.l)}
  else{const M=MODES[S.mode];if(M&&M.act&&S.g)M.act(S.g,who,a,S)}
  commit()}
function commit(){S.v++;render();bcast();if(role==='solo')aiLater()}
function aiLater(){clearTimeout(aiT);const M=MODES[S.mode];if(!M||!M.ai||!S.g)return;
  aiT=setTimeout(()=>{if(role!=='solo')return;const a=M.ai(S.g,S);if(a)apply(1,a)},700+Math.random()*900)}
function win(S,w){S.score[w]++}

/* ---------- menu ---------- */
const LIST=[['fight','⚔️','Fight','3D brawl with your faces, best of 3',1],['date','💑','Date night','Pick a budget, a place and the food'],['trip','✈️','Trip planner','Plan 3 days away together'],
  ['cook','🍳','Cook-off','Cook a dish, rate each other'],['pen','⚽','Penalty shootout','Shoot, or guess the dive'],['arm','💪','Arm wrestling','Tap faster than them'],['dance','💃','Dance battle','Hit the beats in time']];
function fillTop(){for(const p of ['h','p'])for(const i of [0,1]){const a=$(p+'A'+i);if(P[i].url&&a.src!==P[i].url)a.src=P[i].url;$(p+'N'+i).textContent=(P[i].name||'Player')+(i===ME()&&role!=='solo'?' (you)':'')}
  $('hSc').innerHTML=`${S.score[0]} – ${S.score[1]}<br><small style="font-size:11px;color:var(--dim);font-weight:600">wins</small>`}
function renderHub(){
  $('modes').innerHTML=LIST.filter(x=>x[0]==='fight').map(([m,e,t,d,big])=>`<button class="card${big?' big':''}" ${A({t:'go',m})}><div class="e">${e}</div><b>${t}</b><span>${d}</span></button>`).join('');
  $('hubNote').textContent=role==='solo'?'Playing against the computer':'Either of you can choose. Both phones follow.';
  $('lvlBox').hidden=role!=='solo';
  $('lvl').innerHTML=['Easy','Normal','Tough'].map((n,i)=>`<button class="chip${S.lvl===i?' on':''}" ${A({t:'lvl',l:i})}>${n}</button>`).join('')}
function render(){if(!S)return;fillTop();const m=S.mode;
  if(m==='lobby')return;
  if(m==='hub'){if(Fight.on)Fight.stop();curKey=null;show('hub');renderHub();return}
  const M=MODES[m];if(!M||!S.g)return;
  if(m==='fight'&&!S.g.done){show('fight');Fight.begin(S.g);return}
  if(Fight.on)Fight.stop();
  show('play');$('pT').textContent=M.title;
  const k=M.key?m+'|'+M.key(S.g,S):null;
  if(!k||k!==curKey){curKey=k;const y=$('play').scrollTop;$('pb').innerHTML=M.render(S.g,S);if(M.mount)M.mount(S.g,S);if(!k)$('play').scrollTop=y;else $('play').scrollTop=0}
  if(M.update)M.update(S.g,S)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){act(JSON.parse(b.dataset.a));return}
  const l=e.target.closest('[data-l]');if(l&&S){const M=MODES[S.mode];if(M&&M.local){M.local(l.dataset.l,S.g,S);curKey=null;render()}}});
$('bMenu').onclick=()=>act({t:'hub'});
$('bLeave').onclick=()=>{if(role!=='solo'&&!confirm('Leave the game? You can come back with the same link.'))return;
  if(role==='host'){nsend({t:'bye'});try{const h=JSON.parse(localStorage.getItem('fb-host'));h.on=0;localStorage.setItem('fb-host',JSON.stringify(h))}catch(e){}}if(net&&net.cl)try{net.cl.end(true)}catch(e){}net=null;
  if(role==='guest'){history.replaceState(null,'',location.pathname+location.search);localStorage.removeItem('fb-joined')}
  role='none';S=null;show('home');homeResume()};

/* ---------- start: against the computer ---------- */
function myName(){return $('myName').value.trim()}
$('bSolo').onclick=()=>{audio();role='solo';meIdx=0;P[0].name=myName()||'You';setFace(0,myFace||defaultFace(0));
  P[1]={name:'Computer',c:null,url:'',skin:'#b8c4d0',hair:'#22313f'};setFace(1,defaultFace(2));P[1].skin='#b8c4d0';P[1].hair='#22313f';
  S=newRoom();S.mode='hub';commit()};

/* ---------- start: invite a partner ---------- */
$('bInvite').onclick=async()=>{audio();if(!myName()){$('myName').focus();$('myName').placeholder='Type your name first';return}
  if(!window.crypto||!crypto.subtle){alert('Please open the game from its https link.');return}
  const room=rnd(12),key=crypto.getRandomValues(new Uint8Array(16)),kS=urlB64(key);
  localStorage.setItem('fb-host',JSON.stringify({room,k:kS,at:Date.now(),on:1}));openLobby(room,key,kS)};
function openLobby(room,key,kS){role='host';meIdx=0;P[0].name=myName()||'Player';setFace(0,myFace||defaultFace(0));P[1]={name:'',c:null,url:'',skin:'#c98d66',hair:'#1c140e'};
  S=newRoom();$('lMe').src=P[0].url;
  const L=location.origin+location.pathname+(location.search||'')+'#r='+room+'&k='+kS,msg=`${P[0].name} challenged you to a fight in Duo Arena, with our own faces! 👊 Open this: ${L}`;
  $('bWa').onclick=()=>location.href='https://wa.me/?text='+encodeURIComponent(msg);
  $('bShareL').onclick=()=>{if(navigator.share)navigator.share({text:msg}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(L);alert('Link copied')}};
  show('lobby');$('lobS').textContent='Connecting…';netStart(room,key)}
$('bLobX').onclick=()=>{try{const h=JSON.parse(localStorage.getItem('fb-host'));h.on=0;localStorage.setItem('fb-host',JSON.stringify(h))}catch(e){}if(net&&net.cl)try{net.cl.end(true)}catch(e){}net=null;role='none';S=null;show('home');homeResume()};
function homeResume(){let h=null;try{h=JSON.parse(localStorage.getItem('fb-host')||'null')}catch(e){}
  const b=$('bResume');if(h&&Date.now()-h.at<172800e3){b.hidden=false;b.textContent='↩ Back to my last invite';b.onclick=()=>{audio();if(!myName()){$('myName').focus();return}h.on=1;localStorage.setItem('fb-host',JSON.stringify(h));openLobby(h.room,unUrl(h.k),h.k)}}else b.hidden=true}

/* ---------- start: open an invite ---------- */
function hostShown(){$('jHost').src=P[0].url;$('jHostN').textContent=P[0].name;$('joinT').textContent='Add your face and name, then tap Join.';$('joinForm').hidden=false;
  if(localStorage.getItem('fb-joined')===net.room&&$('gName').value.trim())doJoin()}
function hello(){nsend({t:'hello',name:P[1].name,url:P[1].url})}
function doJoin(){audio();const n=$('gName').value.trim();if(!n){$('gName').focus();$('gName').placeholder='Type your name first';return}
  P[1].name=n;setFace(1,myFace||defaultFace(1));joined=true;localStorage.setItem('fb-joined',net.room);saveMe();
  $('joinForm').hidden=true;$('joinT').textContent='';$('joinS').textContent='Joining…';hello();setTimeout(()=>{if(!S&&$('join').classList.contains('on'))$('joinS').innerHTML=`Still waiting for ${esc(P[0].name)}’s phone…<br><small style="font-weight:400;color:var(--dim)">Ask them to open Duo Arena and keep it on screen.</small>`},6000)}
$('bJoin').onclick=doJoin;
$('bJoinX').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);if(net&&net.cl)net.cl.end(true);net=null;role='none';joined=false;localStorage.removeItem('fb-joined');show('home');homeResume()};

addEventListener('DOMContentLoaded',()=>{loadMe();
  const h=new URLSearchParams(location.hash.slice(1));
  if(h.get('r')&&h.get('k')){role='guest';meIdx=1;show('join');
    try{netStart(h.get('r'),unUrl(h.get('k')))}catch(e){netFail()}
    setTimeout(()=>{if($('join').classList.contains('on')&&$('joinForm').hidden&&!joined)$('joinT').textContent='Could not find this invite. It may have expired (links last 2 days), or the internet is slow.'},12000)}
  else{homeResume();try{const h=JSON.parse(localStorage.getItem('fb-host')||'null');if(h&&h.on&&Date.now()-h.at<172800e3&&myName())setTimeout(()=>{if(role==='none')openLobby(h.room,unUrl(h.k),h.k)},500)}catch(e){}}});
