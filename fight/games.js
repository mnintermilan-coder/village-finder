// (c) 2026 the owner of github.com/mnintermilan-coder. All rights reserved.
'use strict';
const MODES={};
const av=(i,cls)=>`<img class="av ${cls||''} ${i?'p1':''}" src="${P[i].url}" alt="">`;
const youOr=i=>i===ME()&&role!=='solo'?'You':nm(i);
const waitTxt=i=>role==='solo'?'The computer is thinking…':`Waiting for ${nm(i)}…`;

/* ================= planning games: date night and trip ================= */
const o=(n,e,c,x)=>({n,e,c:c||0,x:x||''});
const DATE={title:'💑 Date night',budgetWord:'for the evening',stages:[
  {id:'budget',kind:'shared',q:'What’s tonight’s budget?',why:'For both of you together.',opts:()=>[o('Simple evening','🪙',0,'₹1,500'),o('Nice night out','💵',0,'₹3,000'),o('Splurge!','💎',0,'₹6,000')],bud:[1500,3000,6000]},
  {id:'venue',kind:'shared',q:'Where shall we go?',why:'You both choose. If you don’t agree, a coin toss decides.',opts:()=>[o('Street food & chaat','🥟',0,'Lively, cheap, messy fun'),o('Cosy café','☕',0,'Music, coffee, long talks'),o('Highway dhaba','🛣️',0,'Big portions, charpai seats'),o('Rooftop restaurant','🌃',400,'City lights · entry ₹400 for two'),o('Fine dining','🕯️',0,'Candles, fancy plates')]},
  {id:'drink',kind:'each',q:'Something to drink?',why:'Each of you orders your own.',opts:g=>MENU[g.fin.venue].d},
  {id:'starter',kind:'shared',q:'One starter to share?',why:'Agree on one plate for the table.',opts:g=>MENU[g.fin.venue].s},
  {id:'main',kind:'each',q:'Main course?',why:'Each of you orders your own.',opts:g=>MENU[g.fin.venue].m},
  {id:'dessert',kind:'shared',q:'Dessert to share?',why:'One dessert, two spoons.',opts:g=>MENU[g.fin.venue].z.concat([o('Skip dessert','🙅',0,'Save the money')])},
  {id:'after',kind:'shared',q:'After dinner?',why:'Prices are for two.',opts:()=>[o('Movie','🎬',700),o('Walk by the lake','🌙',0),o('Ice cream stroll','🍦',200),o('Arcade games','🕹️',900),o('Long drive','🚗',300,'Petrol'),o('Karaoke','🎤',1500)]}]};
const MENU=[
  {d:[o('Masala chai','☕',30),o('Nimbu soda','🍋',40),o('Lassi','🥛',60),o('Sugarcane juice','🧃',50)],s:[o('Pani puri','🫓',60),o('Aloo tikki','🥔',80),o('Papdi chaat','🥗',90),o('Momos','🥟',100)],
   m:[o('Chole bhature','🍛',150),o('Pav bhaji','🍞',140),o('Kathi roll','🌯',120),o('Rajma chawal','🍚',110)],z:[o('Jalebi','🍥',80),o('Kulfi','🍡',100),o('Rabri','🍮',120)]},
  {d:[o('Cappuccino','☕',220),o('Cold coffee','🧋',240),o('Iced tea','🍹',180),o('Hot chocolate','🍫',260)],s:[o('Garlic bread','🥖',220),o('Nachos','🌮',280),o('Fries','🍟',180),o('Bruschetta','🍅',260)],
   m:[o('Pasta alfredo','🍝',420),o('Margherita pizza','🍕',450),o('Club sandwich','🥪',350),o('Burger','🍔',380)],z:[o('Brownie & ice cream','🍨',300),o('Cheesecake','🍰',350),o('Waffles','🧇',320)]},
  {d:[o('Lassi','🥛',90),o('Chaas','🥛',60),o('Cold drink','🥤',50),o('Chai','☕',30)],s:[o('Paneer tikka','🧀',260),o('Pakode','🍤',150),o('Chicken tikka','🍗',320),o('Papad & salad','🥗',80)],
   m:[o('Dal makhani + naan','🍛',280),o('Butter chicken + naan','🍗',420),o('Saag + makki roti','🥬',260),o('Shahi paneer + roti','🧀',300)],z:[o('Gajar halwa','🥕',150),o('Gulab jamun','🍡',100),o('Kheer','🍚',120)]},
  {d:[o('Mocktail','🍹',350),o('Fresh lime soda','🍋',180),o('Mango smoothie','🥭',300),o('Sparkling water','💧',150)],s:[o('Dahi kebab','🥙',450),o('Tandoori mushroom','🍄',480),o('Chilli chicken','🌶️',520),o('Mezze platter','🫓',600)],
   m:[o('Biryani','🍛',650),o('Grilled fish','🐟',850),o('Thai curry + rice','🍲',700),o('Veg sizzler','🔥',600)],z:[o('Chocolate fondant','🍫',450),o('Tiramisu','🍰',500),o('Phirni','🍮',300)]},
  {d:[o('Signature mocktail','🍸',550),o('Kombucha','🫖',450),o('Espresso tonic','☕',400),o('Masala chaas','🥛',250)],s:[o('Galouti kebab','🥙',900),o('Burrata salad','🥗',950),o('Truffle fries','🍟',700),o('Soup of the day','🥣',500)],
   m:[o('Lamb shank','🍖',1800),o('Lobster curry','🦞',2200),o('Mushroom risotto','🍄',1400),o('Paneer lababdar','🧀',1200)],z:[o('Dessert platter','🍨',1100),o('Crème brûlée','🍮',750),o('Rasmalai tres leches','🍰',800)]}];
const TRIP={title:'✈️ Trip planner',budgetWord:'for the trip',stages:[
  {id:'budget',kind:'shared',q:'Trip budget for both of you?',why:'Travel, stay, activities and food.',opts:()=>[o('Backpacker','🎒',0,'₹20,000'),o('Comfortable','🧳',0,'₹45,000'),o('Luxury','💎',0,'₹1,00,000')],bud:[20000,45000,100000]},
  {id:'dest',kind:'shared',q:'Where to?',why:'Prices are return travel for two.',opts:()=>DEST.map(d=>o(d.n,d.e,d.c,d.x))},
  {id:'stay',kind:'shared',q:'Where do we stay? (3 nights)',why:'Total for 3 nights.',opts:()=>[o('Hostel','🛏️',3000,'Bunk beds, new friends'),o('Homestay','🏡',6000,'Home-cooked breakfast'),o('Hotel','🏨',12000,'Comfy, pool maybe'),o('Resort','🌅',30000,'Spa, view, room service')]},
  {id:'d1',kind:'shared',q:'Day 1: what shall we do?',why:'Prices are for two.',opts:g=>DEST[g.fin.dest].a,used:['d1']},
  {id:'d2',kind:'shared',q:'Day 2: what next?',why:'Prices are for two.',opts:g=>DEST[g.fin.dest].a,used:['d1']},
  {id:'d3',kind:'shared',q:'Day 3: last day!',why:'Prices are for two.',opts:g=>DEST[g.fin.dest].a,used:['d1','d2']},
  {id:'food',kind:'each',q:'Your food style for the trip?',why:'Each of you chooses. Price is per person for 3 days.',opts:()=>[o('Street food','🥙',1500),o('Local restaurants','🍛',3500),o('Fancy dining','🍽️',8000)]}]};
const DEST=[
  {n:'Goa',e:'🏖️',c:9000,x:'Beaches and sunsets',a:[o('Beach day','🏖️',0),o('Water sports','🚤',4000),o('Old Goa churches','⛪',500),o('Night market','🛍️',1000),o('Sunset cruise','🛥️',2500),o('Dudhsagar falls','🌊',3500)]},
  {n:'Manali',e:'🏔️',c:7000,x:'Snow and mountains',a:[o('Solang valley snow','🏂',3000),o('Paragliding','🪂',6000),o('Old Manali cafés','☕',1200),o('Hadimba temple','🛕',200),o('River rafting','🚣',2000),o('Rohtang pass','🏔️',4500)]},
  {n:'Jaipur',e:'🏰',c:6000,x:'Forts and palaces',a:[o('Amber fort','🏰',1000),o('Hot air balloon','🎈',24000),o('Bazaar shopping','🛍️',3000),o('Chokhi Dhani dinner','🍛',2500),o('Nahargarh sunset','🌇',400),o('City Palace','👑',1400)]},
  {n:'Rishikesh',e:'🛶',c:3000,x:'River and adventure',a:[o('River rafting','🚣',2000),o('Bungee jump','🪂',7000),o('Ganga aarti','🪔',0),o('Yoga class','🧘',1000),o('Beatles ashram','🎸',600),o('Café hopping','☕',1200)]},
  {n:'Kerala',e:'🌴',c:12000,x:'Backwaters and green',a:[o('Houseboat','🛶',9000),o('Tea gardens','🍃',1500),o('Kathakali show','🎭',800),o('Ayurvedic spa','💆',5000),o('Beach day','🏖️',0),o('Spice plantation','🌶️',1000)]},
  {n:'Ladakh',e:'🏍️',c:16000,x:'High passes and lakes',a:[o('Pangong lake','🏞️',6000),o('Bike ride','⛰️',5000),o('Monastery visit','🛕',300),o('Khardung La','🏍️',3500),o('Camel safari','🐫',1500),o('Stargazing','🌌',0)]}];
const venueIdx=g=>g.fin.venue;
function planMode(def){
  const stOpts=(st,g)=>st.opts(g);
  const budget=g=>g.fin.budget==null?0:def.stages[0].bud[g.fin.budget];
  const spent=g=>{let t=0;for(const st of def.stages){const f=g.fin[st.id];if(f==null)continue;const op=stOpts(st,g);if(st.kind==='shared')t+=op[f].c;else t+=op[f[0]].c+op[f[1]].c}return t};
  const usedIn=(st,g)=>(st.used||[]).filter(id=>id!==st.id).map(id=>g.fin[id]).filter(v=>v!=null);
  return{title:def.title,
    init:()=>({si:0,cur:[null,null],fin:{},rev:false,hearts:0,toss:null,same:false,done:false}),
    act(g,who,a,S){const st=def.stages[g.si];
      if(a.t==='pick'&&!g.rev&&!g.done){g.cur[who]=a.i;
        if(g.cur[0]!=null&&g.cur[1]!=null){const [x,y]=g.cur;g.same=x===y;
          if(st.kind==='shared'){if(g.same){g.fin[st.id]=x;if(st.id!=='budget')g.hearts++}else{g.toss=Math.random()<.5?0:1;g.fin[st.id]=g.cur[g.toss]}}
          else{g.fin[st.id]=[x,y];if(g.same)g.hearts++}
          g.rev=true}}
      else if(a.t==='next'&&g.rev){g.si++;g.cur=[null,null];g.rev=false;g.toss=null;g.same=false;if(g.si>=def.stages.length)g.done=true}},
    ai(g){if(g.done||g.rev||g.cur[1]!=null)return null;const st=def.stages[g.si],ops=stOpts(st,g),left=budget(g)-spent(g),used=usedIn(st,g);
      let ch=ops.map((x,i)=>i).filter(i=>!used.includes(i)&&(st.id==='budget'||ops[i].c<=Math.max(left,0)*(st.kind==='each'?.5:.6)));if(!ch.length)ch=ops.map((x,i)=>i).filter(i=>!used.includes(i));
      if(g.cur[0]!=null&&ch.includes(g.cur[0])&&Math.random()<.35)return{t:'pick',i:g.cur[0]};return{t:'pick',i:pick(ch)}},
    render(g,S){const me=ME(),ot=OT(),B=budget(g),sp=spent(g);
      let h='';
      if(B){const pc=Math.min(100,sp/B*100);h+=`<div style="display:flex;justify-content:space-between;font-size:14px"><span>Spent <b>${rupee(sp)}</b> of ${rupee(B)}</span><span style="color:${sp>B?'var(--red)':'var(--green)'}">${sp>B?'Over by '+rupee(sp-B):rupee(B-sp)+' left'}</span></div><div class="bar"><i style="width:${pc}%;background:${sp>B?'var(--red)':'var(--green)'}"></i></div>`}
      if(g.done)return h+this.report(g,B,sp);
      const st=def.stages[g.si],ops=stOpts(st,g),used=usedIn(st,g);
      h+=`<p class="small">Step ${g.si+1} of ${def.stages.length} · <span class="heart">❤️ ${g.hearts}</span> matched so far</p><h2>${st.q}</h2><p class="small">${st.why}</p>`;
      if(g.rev){const x=g.cur[me],y=g.cur[ot];
        h+=`<div class="reveal"><div>${av(me,'s')}<div class="e">${ops[x].e}</div><b>${esc(ops[x].n)}</b><br><small>${youOr(me)}</small></div><div>${av(ot,'s')}<div class="e">${ops[y].e}</div><b>${esc(ops[y].n)}</b><br><small>${nm(ot)}</small></div></div>`;
        h+=`<div class="note c">${g.same?(st.id==='budget'?'🤝 Agreed!':'<span class="heart">❤️ Same choice! You think alike.</span>'):st.kind==='shared'?`🪙 Coin toss… <b>${youOr(g.toss)==='You'?'your':nm(g.toss)+'’s'}</b> choice wins: <b>${esc(ops[g.fin[st.id]].n)}</b>`:'Two different orders, both on the bill.'}</div>`;
        h+=`<button class="btn org" ${A({t:'next'})}>${g.si+1<def.stages.length?'Next ▸':'See how it went ▸'}</button>`;return h}
      const left=B-sp,mine=g.cur[me];
      h+=ops.map((x,i)=>{const over=st.id!=='budget'&&x.c>left,dis=used.includes(i);return`<button class="opt${mine===i?' sel':''}${over?' over':''}" ${dis?'disabled':''} ${A({t:'pick',i})}><span class="e">${x.e}</span><span class="n">${esc(x.n)}${x.x?`<small>${esc(x.x)}</small>`:''}${dis?'<small>Already planned</small>':''}</span><span class="p">${st.id==='budget'?'':x.c?rupee(x.c):'Free'}</span></button>`}).join('');
      h+=`<div class="note">${mine!=null?'✓ Your choice is locked in (you can still change it). ':''}${g.cur[ot]!=null?`✓ ${nm(ot)} has chosen.`:role==='solo'?'The computer is choosing…':`${nm(ot)} is choosing…`}</div>`;
      return h},
    report(g,B,sp){const rows=def.stages.filter(s=>s.id!=='budget').map(st=>{const f=g.fin[st.id],ops=stOpts(st,g);
        return`<div class="opt" style="margin-top:6px"><span class="e">${st.kind==='each'?ops[f[0]].e+ops[f[1]].e:ops[f].e}</span><span class="n">${st.kind==='each'?`<small>${nm(0)}</small>${esc(ops[f[0]].n)}<small>${nm(1)}</small>${esc(ops[f[1]].n)}`:esc(ops[f].n)}</span><span class="p">${rupee(st.kind==='each'?ops[f[0]].c+ops[f[1]].c:ops[f].c)}</span></div>`}).join('');
      const maxH=def.stages.length-1,over=sp-B,score=Math.max(5,Math.min(100,Math.round(55+g.hearts/maxH*35+(over<=0?10:-Math.min(40,over/B*80)))));
      const verdict=score>=85?'Perfect match! 💘':score>=70?'Lovely time together ❤️':score>=50?'Good fun, room to improve 😊':'Maybe stay home next time 😅';
      return`<h2 class="c" style="margin-top:10px">${def===DATE?'Your date':'Your trip'} score: ${score}/100</h2><p class="c" style="color:#fff;font-size:18px">${verdict}</p>
        <div class="vs">${av(0)}<div class="heart" style="font-size:22px">❤️ ${g.hearts}</div>${av(1)}</div>
        <p class="c">${over<=0?`Under budget by <b style="color:var(--green)">${rupee(-over)}</b> 👏`:`Over budget by <b style="color:var(--red)">${rupee(over)}</b> 😬`} · matched on ${g.hearts} of ${maxH} choices</p>${rows}
        <button class="btn org" ${A({t:'go',m:def===DATE?'date':'trip'})}>Plan another</button>`}}}
MODES.date=planMode(DATE);MODES.trip=planMode(TRIP);

/* ================= cook-off ================= */
const ING=[['Paneer','🧀','dairy protein'],['Chicken','🍗','protein meat'],['Fish','🐟','protein meat'],['Egg','🥚','protein'],['Potato','🥔','veg starch'],['Tomato','🍅','veg'],['Onion','🧅','veg savoury'],
  ['Garlic','🧄','savoury'],['Chilli','🌶️','hot'],['Mango','🥭','fruit sweet'],['Banana','🍌','fruit sweet'],['Chocolate','🍫','sweet'],['Rice','🍚','starch'],['Noodles','🍜','starch'],['Bread','🍞','starch'],
  ['Butter','🧈','dairy'],['Mushroom','🍄','veg'],['Spinach','🥬','veg'],['Corn','🌽','veg'],['Lemon','🍋','sour'],['Coconut','🥥','sweet'],['Honey','🍯','sweet'],['Prawn','🦐','protein meat'],['Carrot','🥕','veg']];
const GOOD='Paneer+Spinach Paneer+Tomato Chicken+Garlic Chicken+Butter Potato+Chilli Mango+Chilli Banana+Chocolate Fish+Lemon Prawn+Coconut Prawn+Garlic Egg+Bread Mushroom+Garlic Corn+Butter Tomato+Onion Rice+Egg Noodles+Chilli Coconut+Rice Honey+Lemon Chocolate+Coconut Carrot+Honey Spinach+Garlic Potato+Onion Paneer+Butter Chicken+Chilli Fish+Coconut Mango+Honey Mushroom+Butter Egg+Onion Noodles+Egg Bread+Butter'.split(' ');
const METH=[['Curry','🍛'],['Stir-fry','🥘'],['Grill','🔥'],['Bake','🥧'],['Salad','🥗'],['Dessert','🍨']],SPICE=['Mild','Tangy','Fiery'];
function judge(d){const I=d.ing.map(i=>ING[i]),has=t=>I.some(x=>x[2].includes(t));let s=5,notes=[];
  for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){const p=I[a][0]+'+'+I[b][0],q=I[b][0]+'+'+I[a][0];if(GOOD.includes(p)||GOOD.includes(q)){s+=1.6;notes.push(`${I[a][0]} + ${I[b][0]} is a classic`)}
    const sw=x=>x[2].includes('sweet'),sv=x=>/meat|savoury/.test(x[2]);if((sw(I[a])&&sv(I[b]))||(sw(I[b])&&sv(I[a]))){s-=2;notes.push(`${I[a][0]} with ${I[b][0]}… brave`)}}
  const m=METH[d.m][0];
  if(m==='Dessert'){if(has('sweet')||has('fruit')){s+=1.5;notes.push('Sweet ingredients suit a dessert')}else{s-=2.5;notes.push('A dessert with no sweet ingredient?')}}
  if(m==='Curry'&&(has('protein')||has('dairy')))s+=1;if(m==='Grill'&&has('protein'))s+=1;if(m==='Bake'&&has('starch'))s+=1;if(m==='Salad'&&has('meat'))s-=.5;if(m==='Stir-fry'&&has('starch'))s+=1;
  if(d.sp===2&&has('sweet')&&m==='Dessert'){s-=1;notes.push('Fiery dessert!')}if(d.sp===2&&has('hot'))s+=.5;
  return{s:Math.max(1,Math.min(10,Math.round(s))),notes}}
function dishName(d){const I=d.ing.map(i=>ING[i][0]),m=METH[d.m][0];return`${SPICE[d.sp]} ${I[0]} & ${I[1]} ${m==='Dessert'?'Delight':m} with ${I[2]}`}
let cookSel={ing:[],m:null,sp:1,id:0};
MODES.cook={title:'🍳 Cook-off',
  init(){const idx=[...ING.keys()].sort(()=>Math.random()-.5).slice(0,9);return{id:Date.now(),pan:idx,dish:[null,null],rate:[null,null],done:false}},
  key(g){return g.id+'|'+(g.dish[0]?1:0)+(g.dish[1]?1:0)+'|'+g.rate.join()+'|'+cookSel.ing.join()+cookSel.m+cookSel.sp},
  local(l,g){if(cookSel.id!==g.id)cookSel={ing:[],m:null,sp:1,id:g.id};const k=l[0],v=+l.slice(1);
    if(k==='i'){const j=cookSel.ing.indexOf(v);if(j>=0)cookSel.ing.splice(j,1);else if(cookSel.ing.length<3)cookSel.ing.push(v)}else if(k==='m')cookSel.m=v;else if(k==='s')cookSel.sp=v;SFX.tap()},
  act(g,who,a,S){if(a.t==='serve'&&!g.dish[who]){g.dish[who]={ing:a.ing,m:a.m,sp:a.sp};if(g.dish[0]&&g.dish[1])SFX.ding()}
    else if(a.t==='rate'&&g.dish[0]&&g.dish[1]&&g.rate[who]==null){g.rate[who]=a.v;
      if(g.rate[0]!=null&&g.rate[1]!=null){const t=[0,1].map(i=>judge(g.dish[i]).s+g.rate[1-i]*2);g.tot=t;g.w=t[0]===t[1]?-1:t[0]>t[1]?0:1;if(g.w>=0)win(S,g.w);g.done=true;SFX.cheer()}}},
  ai(g){const d=g.dish[1];if(!d){let best=null,bs=-9;for(let k=0;k<(S.lvl+1)*4;k++){const ing=[...g.pan].sort(()=>Math.random()-.5).slice(0,3),x={ing,m:Math.random()*6|0,sp:Math.random()*3|0},s=judge(x).s;if(s>bs){bs=s;best=x}}return{t:'serve',...best}}
    if(g.dish[0]&&g.rate[1]==null)return{t:'rate',v:Math.max(2,Math.min(5,Math.round(judge(g.dish[0]).s/2+Math.random()*1.5)))};return null},
  render(g){const me=ME(),ot=OT();if(cookSel.id!==g.id)cookSel={ing:[],m:null,sp:1,id:g.id};
    const card=(i,hide)=>{const d=g.dish[i];if(!d)return'';const J=judge(d);return`<div class="note" style="text-align:left">${av(i,'s')} <b>${youOr(i)==='You'?'Your dish':nm(i)+'’s dish'}</b><div style="font-size:34px;margin:6px 0">${d.ing.map(x=>ING[x][1]).join(' ')} ${METH[d.m][1]}</div><b style="color:#fff">${esc(dishName(d))}</b>${hide?'':`<br><span class="small">👨‍🍳 Chef’s score <b style="color:var(--gold)">${J.s}/10</b>${J.notes.length?' · '+esc(J.notes.join(' · ')):''}</span>`}</div>`};
    if(g.done)return`<h2 class="c">${g.w<0?'It’s a tie! 🤝':youOr(g.w)==='You'?'You win the cook-off! 🏆':nm(g.w)+' wins the cook-off! 🏆'}</h2>
      ${card(0)}${card(1)}<div class="reveal"><div>${av(0,'s')}<b>${g.tot[0]}</b>/20<br><small>chef ${judge(g.dish[0]).s} + ${g.rate[1]}★ from ${nm(1)}</small></div><div>${av(1,'s')}<b>${g.tot[1]}</b>/20<br><small>chef ${judge(g.dish[1]).s} + ${g.rate[0]}★ from ${nm(0)}</small></div></div>
      <button class="btn org" ${A({t:'go',m:'cook'})}>Cook again</button>`;
    if(!g.dish[me]){const c=cookSel;return`<h2>Pick 3 ingredients</h2><p class="small">Same pantry for both of you. The chef rewards good combinations; your partner rates the taste.</p>
      <div>${g.pan.map(i=>`<button class="ing${c.ing.includes(i)?' sel':''}" data-l="i${i}"><span class="e">${ING[i][1]}</span>${ING[i][0]}</button>`).join('')}</div>
      <h2 style="margin-top:12px">How will you cook it?</h2><div class="chips">${METH.map((m,i)=>`<button class="chip${c.m===i?' on':''}" data-l="m${i}">${m[1]} ${m[0]}</button>`).join('')}</div>
      <h2 style="margin-top:12px">Flavour</h2><div class="chips">${SPICE.map((s,i)=>`<button class="chip${c.sp===i?' on':''}" data-l="s${i}">${['😌','🍋','🔥'][i]} ${s}</button>`).join('')}</div>
      ${c.ing.length===3&&c.m!=null?`<div class="note">Your dish: <b style="color:#fff">${esc(dishName(c))}</b></div>`:''}
      <button class="btn org" ${c.ing.length===3&&c.m!=null?'':'disabled'} ${A({t:'serve',ing:c.ing,m:c.m,sp:c.sp})}>🍽️ Serve it</button>`}
    if(!g.dish[ot])return`<h2 class="c">Dish served! 🍽️</h2>${card(me,1)}<p class="c">${role==='solo'?'The computer is cooking…':`${nm(ot)} is still cooking…`}</p>`;
    if(g.rate[me]==null)return`<h2>Taste ${nm(ot)}’s dish</h2>${card(ot,1)}<p>How many stars?</p><div class="stars c">${[1,2,3,4,5].map(v=>`<button ${A({t:'rate',v})}>⭐</button>`).join('')}</div>${card(me,1)}`;
    return`<h2 class="c">Thanks for rating!</h2>${card(ot,1)}<p class="c">${waitTxt(ot)}</p>`}};

/* ================= penalty shootout ================= */
MODES.pen={title:'⚽ Penalty shootout',
  init(){return{k:0,sh:null,dv:null,res:[[],[]],show:false,last:null,done:false,w:-1}},
  key(g){return g.k+'|'+g.show+'|'+(g.sh!=null)+(g.dv!=null)+'|'+g.done},
  act(g,who,a,S){const kicker=g.k%2;
    if(a.t==='shoot'&&!g.show&&who===kicker&&g.sh==null)g.sh=a.z;
    else if(a.t==='dive'&&!g.show&&who!==kicker&&g.dv==null)g.dv=a.c;
    else if(a.t==='next'&&g.show){g.k++;g.sh=g.dv=null;g.show=false;
      const [a0,a1]=g.res.map(r=>r.filter(Boolean).length),n0=g.res[0].length,n1=g.res[1].length;
      if(n0<=5&&n1<=5){if(a0+(5-n0)<a1||a1+(5-n1)<a0||(n0===5&&n1===5&&a0!==a1))g.done=true}else if(n0===n1&&a0!==a1)g.done=true;
      if(!g.done&&n0>=12&&n1>=12)g.done=true;
      if(g.done){g.w=a0===a1?-1:a0>a1?0:1;if(g.w>=0)win(S,g.w)}}
    if(!g.show&&g.sh!=null&&g.dv!=null){const r=g.sh/3|0,c=g.sh%3;let out;
      if(r===0&&c!==1&&Math.random()<.12)out='miss';else if(c===g.dv)out=(r===0&&c!==1&&Math.random()<.45)?'goal':'save';else out='goal';
      g.last={z:g.sh,c:g.dv,out};g.res[kicker].push(out==='goal');g.show=true}},
  ai(g){if(g.done||g.show)return null;const kicker=g.k%2;if(kicker===1&&g.sh==null)return{t:'shoot',z:Math.random()*6|0};if(kicker===0&&g.dv==null)return{t:'dive',c:Math.random()*3|0};return null},
  render(g){const me=ME(),ot=OT(),kicker=g.k%2,dots=i=>{const r=g.res[i];let s='';for(let k=0;k<Math.max(5,r.length);k++)s+=k<r.length?(r[k]?'🟢':'🔴'):'⚪';return s};
    let h=`<div class="reveal"><div>${av(0,'s')}<b>${nm(0)}</b><br>${dots(0)}</div><div>${av(1,'s')}<b>${nm(1)}</b><br>${dots(1)}</div></div>`;
    if(g.done)return h+`<h2 class="c" style="margin-top:14px">${g.w<0?'A draw!':youOr(g.w)==='You'?'You win the shootout! 🏆':nm(g.w)+' wins the shootout! 🏆'}</h2><canvas class="gc" id="penC" width="700" height="420"></canvas><button class="btn org" ${A({t:'go',m:'pen'})}>Play again</button>`;
    h+=`<canvas class="gc" id="penC" width="700" height="420" style="margin-top:10px"></canvas>`;
    if(g.show){const L=g.last;h+=`<h2 class="c">${L.out==='goal'?'⚽ GOAL!':L.out==='save'?'🧤 SAVED!':'😱 Missed!'}</h2><button class="btn org" ${A({t:'next'})}>Next kick ▸</button>`;return h}
    if(me===kicker){h+=g.sh==null?`<h2>You’re shooting! Tap where to aim</h2><p class="small">Top corners are hard to save, but you might miss.</p><div id="penZ" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${[0,1,2,3,4,5].map(z=>`<button class="opt" style="justify-content:center;margin:0" ${A({t:'shoot',z})}>${['↖ Top left','⬆ Top middle','↗ Top right','↙ Low left','⬇ Low middle','↘ Low right'][z]}</button>`).join('')}</div>`:`<p class="c note">Aimed. ${role==='solo'?'The keeper is getting ready…':`Waiting for ${nm(ot)} to choose a dive…`}</p>`}
    else h+=g.dv==null?`<h2>You’re in goal! Where will you dive?</h2><p class="small">Guess where ${nm(ot)} will shoot.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${['⬅ Dive left','⏺ Stay middle','➡ Dive right'].map((t,c)=>`<button class="opt" style="justify-content:center;margin:0" ${A({t:'dive',c})}>${t}</button>`).join('')}</div>`:`<p class="c note">Ready to dive. ${role==='solo'?'The computer is lining up the shot…':`Waiting for ${nm(ot)} to shoot…`}</p>`;
    return h},
  mount(g){const c=$('penC');if(!c)return;const x=c.getContext('2d'),kicker=g.k%2,keeper=g.done?-1:1-kicker,L=g.show||g.done?g.last:null,t0=performance.now();
    if(g.show&&L){SFX.whistle();setTimeout(()=>L.out==='goal'?SFX.cheer():SFX.buzz(),650)}
    const fimg=i=>{const im=new Image();im.src=P[i].url;return im},kImg=fimg(keeper<0?0:keeper),sImg=fimg(keeper<0?0:kicker);
    const zx=z=>[190,350,510][z%3],zy=z=>z<3?120:215,cx=c=>[200,350,500][c];
    function fr(now){if(!c.isConnected)return;const t=Math.min(1,(now-t0)/700);x.clearRect(0,0,700,420);
      x.fillStyle='#2d8a3e';x.fillRect(0,260,700,160);x.fillStyle='#1c2b4a';x.fillRect(0,0,700,260);
      x.strokeStyle='#fff';x.lineWidth=10;x.strokeRect(100,60,500,210);x.lineWidth=1;x.strokeStyle='rgba(255,255,255,.25)';for(let i=110;i<600;i+=20){x.beginPath();x.moveTo(i,60);x.lineTo(i,270);x.stroke()}for(let j=70;j<270;j+=20){x.beginPath();x.moveTo(100,j);x.lineTo(600,j);x.stroke()}
      if(keeper>=0||g.done){const kc=L?cx(L.c):350,kx=L?350+(kc-350)*t:350,ky=L&&L.c!==1?200-40*Math.sin(t*Math.PI):200,ang=L?(L.c-1)*t*1.1:0;
        x.save();x.translate(kx,ky);x.rotate(ang);x.fillStyle=COL[keeper<0?1:keeper];x.fillRect(-28,-20,56,70);x.fillStyle='#ffd34d';x.fillRect(-60,-18,32,14);x.fillRect(28,-18,32,14);
        x.save();x.beginPath();x.arc(0,-48,30,0,7);x.clip();if(kImg.complete)x.drawImage(kImg,-30,-78,60,60);x.restore();x.restore()}
      const bz=L?L.z:4,bx=L?350+(zx(bz)+(L.out==='miss'?(bz%3===0?-120:120):0)-350)*t:350,by=L?380+(zy(bz)-(L.out==='miss'?60:0)-380)*t:380,br=L?22-8*t:22;
      x.fillStyle='#fff';x.beginPath();x.arc(bx,by,br,0,7);x.fill();x.fillStyle='#222';x.beginPath();x.arc(bx,by,br*.35,0,7);x.fill();
      if(!g.show&&!g.done){x.save();x.beginPath();x.arc(350,372,0,0,7);x.restore()}
      if(t<1)requestAnimationFrame(fr)}
    requestAnimationFrame(fr)}};

/* ================= arm wrestling ================= */
let armTaps=0,armId=0,armSent=0,armLoop=0;
MODES.arm={title:'💪 Arm wrestling',
  init(){return{id:Date.now(),ph:'ready',rd:[0,0],p:0,taps:[0,0],w:-1,t0:0}},
  key(g){return g.id+'|'+g.ph+'|'+g.rd.join()},
  act(g,who,a,S){if(a.t==='ready'&&g.ph==='ready'){g.rd[who]=1;if(role==='solo')g.rd[1]=1;
      if(g.rd[0]&&g.rd[1]){g.ph='count';g.t0=Date.now()+3000;clearInterval(armLoop);let last=[0,0],ai=0;
        armLoop=setInterval(()=>{if(S.mode!=='arm'||S.g!==g){clearInterval(armLoop);return}const now=Date.now();
          if(g.ph==='count'){if(now>=g.t0){g.ph='go';g.start=now;last=[...g.taps];commit()}return}
          if(g.ph!=='go'){clearInterval(armLoop);return}
          if(role==='solo'){ai+=[4.6,6.2,7.8][S.lvl]*(.75+Math.random()*.5)*.1;g.taps[1]=Math.floor(ai)}
          const d0=g.taps[0]-last[0],d1=g.taps[1]-last[1];last=[...g.taps];g.p=Math.max(-1,Math.min(1,g.p+(d1-d0)*.028));
          if(Math.abs(g.p)>=1||now-g.start>25000){g.ph='done';g.w=g.p===0?-1:g.p<0?0:1;if(g.w>=0)win(S,g.w);SFX.cheer();clearInterval(armLoop)}commit()},100)}}},
  rt(g,who,d){if(g&&d.id===g.id&&d.n>g.taps[who])g.taps[who]=d.n},
  render(g){const me=ME(),ot=OT();if(armId!==g.id){armId=g.id;armTaps=0;armSent=0}
    let h=`<canvas class="gc" id="armC" width="700" height="460"></canvas>`;
    if(g.ph==='ready')return h+(g.rd[me]?`<p class="c note">Ready! ${waitTxt(ot)}</p>`:`<h2 class="c">Tap the big button as fast as you can!</h2><p class="c small">Push ${nm(ot)}’s hand down to the table to win.</p><button class="btn org" ${A({t:'ready'})}>I’m ready</button>`);
    if(g.ph==='done')return h+`<h2 class="c">${g.w<0?'A draw!':youOr(g.w)==='You'?'You win! 💪':nm(g.w)+' wins! 💪'}</h2><button class="btn org" ${A({t:'go',m:'arm'})}>Rematch</button>`;
    return h+`<button class="tapbig" id="armTap">TAP! TAP! TAP!</button>`},
  mount(g){const b=$('armTap');if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();if(S.g.ph!=='go')return;armTaps++;SFX.tap();
      if(role==='guest'){const n=performance.now();if(n-armSent>110){armSent=n;rt({id:g.id,n:armTaps})}setTimeout(()=>rt({id:g.id,n:armTaps}),130)}else S.g.taps[ME()]=armTaps});
    const c=$('armC'),x=c.getContext('2d'),fim=[0,1].map(i=>{const m=new Image();m.src=P[i].url;return m});let shown=g.p;
    function fr(){if(!c.isConnected)return;requestAnimationFrame(fr);const G=S.g;if(!G||G.id!==g.id)return;shown+=(G.p-shown)*.2;
      x.clearRect(0,0,700,460);x.fillStyle='#3a2618';x.fillRect(60,330,580,40);x.fillStyle='#5a3d27';x.fillRect(40,300,620,40);
      const ang=shown*1.0,px=350,py=300;
      for(const i of [0,1]){const s=i?1:-1;x.save();x.translate(px+s*150,py);x.strokeStyle=P[i].skin;x.lineCap='round';x.lineWidth=46;x.beginPath();x.moveTo(0,0);
        const ex=px+Math.sin(ang)*130-(px+s*150),ey=-Math.cos(ang)*130;x.lineTo(ex*.5,ey*.5-20);x.lineTo(ex,ey);x.stroke();x.restore();
        x.save();x.beginPath();x.arc(i?620:80,150,62,0,7);x.closePath();x.lineWidth=6;x.strokeStyle=COL[i];x.stroke();x.clip();if(fim[i].complete)x.drawImage(fim[i],(i?620:80)-62,88,124,124);x.restore();
        x.fillStyle=COL[i];x.fillRect(i?560:20,220,120,80)}
      x.fillStyle='#ffd34d';x.beginPath();x.arc(px+Math.sin(ang)*130,py-Math.cos(ang)*130,30,0,7);x.fill();
      x.fillStyle='#fff';x.font='900 44px system-ui';x.textAlign='center';
      if(G.ph==='count')x.fillText(Math.max(1,Math.ceil((G.t0-Date.now())/1000)),350,80);else if(G.ph==='go')x.fillText('GO!',350,70);
      x.font='700 22px system-ui';x.fillText(`${G.taps[0]}  taps  ${G.taps[1]}`,350,430)}
    requestAnimationFrame(fr)}};

/* ================= dance battle ================= */
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const BPM=112,BEAT=60/BPM,ARW=['⬅','⬇','⬆','➡'];
function pattern(seed){const r=rng(seed),n=[];for(let b=0;b<64;b++){n.push({t:b*BEAT,l:r()*4|0});if(b>=16&&b<48&&r()<.45)n.push({t:(b+.5)*BEAT,l:r()*4|0})}return n}
let dz=null;
MODES.dance={title:'💃 Dance battle',
  init(){return{id:Date.now(),seed:Math.random()*1e9|0,ph:'ready',rd:[0,0],sc:[null,null],live:[0,0],w:-1}},
  key(g){return g.id+'|'+g.ph+'|'+g.rd.join()+'|'+(g.sc[ME()]!=null)},
  act(g,who,a,S){if(a.t==='ready'&&g.ph==='ready'){g.rd[who]=1;if(role==='solo')g.rd[1]=1;if(g.rd[0]&&g.rd[1]){g.ph='play';g.t=Date.now()}}
    else if(a.t==='live')g.live[who]=a.s;
    else if(a.t==='score'&&g.ph==='play'&&g.sc[who]==null){g.sc[who]=a.s;g.live[who]=a.s;if(g.sc[0]!=null&&g.sc[1]!=null){g.ph='done';g.w=g.sc[0]===g.sc[1]?-1:g.sc[0]>g.sc[1]?0:1;if(g.w>=0)win(S,g.w);SFX.cheer()}}},
  rt(g,who,d,S){if(g&&d.id===g.id){g.live[who]=d.s;commit()}},
  ai(g){if(g.ph!=='play'||g.sc[1]!=null)return null;const max=pattern(g.seed).length*100,f=[.55,.7,.84][S.lvl]+(Math.random()-.5)*.12,el=(Date.now()-g.t)/1000-3,tot=64*BEAT+1.5;
    if(el>=tot)return{t:'score',s:Math.round(max*f)};return{t:'live',s:Math.round(max*f*Math.max(0,el)/tot)}},
  render(g){const me=ME(),ot=OT();
    let h=`<canvas class="gc" id="dC" width="600" height="620"></canvas>`;
    if(g.ph==='ready')return`<h2 class="c">Hit the arrows as they reach the line</h2><p class="c small">Same song and steps for both of you. Perfect timing scores more. Sound on! 🔊</p>`+(g.rd[me]?`<p class="c note">Ready! ${waitTxt(ot)}</p>`:`<button class="btn org" ${A({t:'ready'})}>I’m ready</button>`);
    if(g.ph==='done')return`<h2 class="c">${g.w<0?'A draw!':youOr(g.w)==='You'?'You win the dance battle! 🕺':nm(g.w)+' wins the dance battle! 💃'}</h2><div class="reveal"><div>${av(0)}<b>${g.sc[0]}</b></div><div>${av(1)}<b>${g.sc[1]}</b></div></div><button class="btn org" ${A({t:'go',m:'dance'})}>Dance again</button>`;
    if(g.sc[me]!=null)return`<h2 class="c">You scored ${g.sc[me]}!</h2><p class="c">${waitTxt(ot)}</p>`;
    return h+`<div class="lanes">${ARW.map((a,i)=>`<button data-lane="${i}">${a}</button>`).join('')}</div>`},
  mount(g){const c=$('dC');if(!c||g.ph!=='play'||g.sc[ME()]!=null)return;audio();const x=c.getContext('2d'),N=pattern(g.seed),start=performance.now()/1000+3,me=ME(),ot=OT();
    const fim=[0,1].map(i=>{const m=new Image();m.src=P[i].url;return m});
    dz={score:0,combo:0,msg:'',mt:0,sent:0,done:false};N.forEach(n=>{n.hit=0});
    if(ac){const a0=ac.currentTime+3;for(let b=0;b<64;b++){tone(150,40,.18,.8,'sine',a0+b*BEAT);noise(.05,6000,9000,.12,a0+(b+.5)*BEAT)}
      const sc=[262,294,330,392,440];N.forEach((n,i)=>tone(sc[(n.l+i)%5]*2,sc[(n.l+i)%5]*2,.12,.08,'triangle',a0+n.t))}
    const hit=l=>{const t=performance.now()/1000-start;let best=null,bd=9;for(const n of N)if(!n.hit&&n.l===l){const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n}}
      if(best&&bd<.2){best.hit=1;const p=bd<.07?100:bd<.13?60:30;dz.combo++;dz.score+=p+Math.min(dz.combo,20)*2;dz.msg=p===100?'Perfect!':p===60?'Good':'OK';dz.mt=performance.now()}else{dz.combo=0}};
    document.querySelectorAll('[data-lane]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('dn');hit(+b.dataset.lane)});const up=()=>b.classList.remove('dn');b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
    const HY=540,SP=300;
    function fr(){if(!c.isConnected||dz.done)return;requestAnimationFrame(fr);const t=performance.now()/1000-start,G=S.g;
      x.clearRect(0,0,600,620);const beat=t>0?(t/BEAT)%1:0,bob=Math.sin(Math.max(0,t)/BEAT*Math.PI*2)*6;
      for(const i of [0,1]){const cx=i?470:130;x.save();x.beginPath();x.arc(cx,70+(i?-bob:bob),46,0,7);x.lineWidth=5;x.strokeStyle=COL[i];x.stroke();x.clip();if(fim[i].complete)x.drawImage(fim[i],cx-46,24+(i?-bob:bob),92,92);x.restore();
        x.fillStyle='#fff';x.font='800 22px system-ui';x.textAlign='center';x.fillText(i===me?dz.score:(G&&G.live[i])||0,cx,150)}
      for(let l=0;l<4;l++){const lx=75+l*150;x.fillStyle='rgba(255,255,255,.05)';x.fillRect(lx-60,170,120,440);x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=3;x.beginPath();x.arc(lx,HY,40,0,7);x.stroke();x.fillStyle='rgba(255,255,255,.35)';x.font='40px system-ui';x.fillText(ARW[l],lx,HY+14)}
      x.font='44px system-ui';for(const n of N){if(n.hit)continue;const y=HY-(n.t-t)*SP;if(y<150||y>640)continue;if(t-n.t>.2&&!n.miss){n.miss=1;dz.combo=0;dz.msg='Miss';dz.mt=performance.now()}
        x.fillStyle=['#ff5c8a','#34d27b','#3d7bff','#ffd34d'][n.l];x.beginPath();x.arc(75+n.l*150,y,34,0,7);x.fill();x.fillStyle='#fff';x.fillText(ARW[n.l],75+n.l*150,y+15)}
      if(t<0){x.fillStyle='#fff';x.font='900 80px system-ui';x.fillText(Math.ceil(-t),300,380)}
      if(performance.now()-dz.mt<500){x.fillStyle='#ffd34d';x.font='900 40px system-ui';x.fillText(dz.msg+(dz.combo>2?' ×'+dz.combo:''),300,330)}
      if(performance.now()-dz.sent>1000){dz.sent=performance.now();if(role==='guest')rt({id:g.id,s:dz.score});else{G.live[me]=dz.score}}
      if(t>N[N.length-1].t+1.2){dz.done=true;act({t:'score',s:dz.score})}}
    requestAnimationFrame(fr)}};
