'use strict';
const CFG=JSON.parse(document.getElementById('cfg').textContent);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const stamp=()=>new Date().toTimeString().slice(0,8);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={scenario:CFG.scenarios[0],volume:CFG.volume.def,running:false,records:[...CFG.records],done:0,score:CFG.scoreStart,fields:{}};
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3400)}
function feed(msg,ok){const f=$('#feed');if(!f)return;const d=document.createElement('div');d.innerHTML=`<span class="t">${stamp()}</span>${ok?'<span class="ok">✓</span> ':''}${esc(msg)}`;f.prepend(d);while(f.children.length>14)f.lastChild.remove()}
function setField(k,v){state.fields[k]=v;const el=$('#fields');if(!el)return;el.innerHTML=Object.entries(state.fields).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')||'<dt>Status</dt><dd>Waiting</dd>'}
function bumpScore(n,label){state.score=Math.max(0,Math.min(100,state.score+n));const m=$('#scoreMeter');if(m)m.style.width=state.score+'%';const v=$('#scoreVal');if(v)v.textContent=state.score+'/100';if(label)setField(label,state.score+'/100')}
function addRecord(row){state.records.unshift(row);renderRecords(true);state.done++;const d=$('#doneCount');if(d)d.textContent=state.done}
function renderRecords(flash){const tb=$('#recordsBody');if(!tb)return;tb.innerHTML=state.records.slice(0,8).map((r,i)=>`<tr class="${flash&&i===0?'newrow':''}">${r.map((c,j)=>`<td>${j===r.length-1?`<span class="badge ${/paid|booked|done|won|live|confirmed|qualified/i.test(c)?'green':/due|pending|waiting|review/i.test(c)?'amber':'cyan'}">${esc(c)}</span>`:esc(c)}</td>`).join('')}</tr>`).join('')}
function renderChart(vals){const c=$('#chart');if(!c)return;const max=Math.max(...vals.map(v=>v[1]),1);c.innerHTML=vals.map(([l,v])=>`<div class="barwrap"><div class="bar" style="height:${Math.max(5,v/max*118)}px" title="${esc(l)}: ${v}"></div><span>${esc(l)}</span></div>`).join('')}
function animateCounters(){$$('[data-count]').forEach(el=>{const target=parseFloat(el.dataset.count)||0,dec=+(el.dataset.dec||0),pre=el.dataset.pre||'',suf=el.dataset.suf||'';const t0=performance.now();function tick(t){const p=Math.min(1,(t-t0)/1300),e=1-Math.pow(1-p,3);el.textContent=pre+(target*e).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g,',')+suf;if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)})}
/* ---------- workflow canvas ---------- */
let wfRunning=false;
async function runWorkflow(fast){
  if(wfRunning)return false;wfRunning=true;
  const btn=$('#exec'),log=$('#log');
  if(!btn||!log){wfRunning=false;return false}
  btn.disabled=true;btn.textContent='Executing…';
  $$('.node').forEach(n=>n.classList.remove('done','run'));log.innerHTML='';
  const nodes=$$('.node');
  for(let i=0;i<nodes.length;i++){
    nodes[i].classList.add('run');nodes[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
    log.innerHTML+=`<div><span class="t">${stamp()}</span> ▶ ${esc(CFG.logs[i])}</div>`;log.scrollTop=1e6;
    await wait(fast?260:560);
    nodes[i].classList.remove('run');nodes[i].classList.add('done');
    const it=nodes[i].querySelector('.items');if(it)it.textContent=CFG.nodeItems[i];
    feed(CFG.logs[i],true);
    if(i===3)bumpScore(9,'System health');
    if(i===7)bumpScore(7,'System health');
  }
  log.innerHTML+=`<div class="ok">✓ Execution finished in ${(nodes.length*(fast?0.26:0.56)).toFixed(1)}s — ${esc(CFG.resultTitle.toLowerCase())} ready. 0 errors.</div>`;
  log.scrollTop=1e6;btn.disabled=false;btn.textContent='▶ Execute workflow again';wfRunning=false;
  toast('Workflow executed — every step completed, 0 errors');return true;
}
function inspectNode(i){
  $$('.node').forEach((n,j)=>n.classList.toggle('sel',i===j));
  const n=CFG.nodes[i],el=$('#nodeDetail');if(!el)return;
  el.innerHTML=`<h3>${esc(n[0])}</h3><p class="sub">${esc(n[1])}</p>
  <dl class="kv"><dt>Node type</dt><dd>${esc(n[2])}</dd><dt>Input</dt><dd>${esc(n[3])}</dd><dt>Output</dt><dd>${esc(n[4])}</dd><dt>On failure</dt><dd>Retry ×3, then alert owner</dd><dt>Avg run time</dt><dd>${(0.2+i*0.13).toFixed(2)}s</dd></dl>
  <div class="note" style="margin:16px 0 0">In your live build this node is configured with your real ${esc(CFG.configNoun)} — nothing is hard-coded to the demo.</div>`;
}
/* ---------- shared chat engine ---------- */
function chatEngine(opts){
  const sim=$('#simBody');
  sim.innerHTML=`<div class="seg" id="chanSeg" style="margin-bottom:14px">${opts.channels.map((c,i)=>`<button class="${i===0?'on':''}" aria-pressed="${i===0}">${esc(c)}</button>`).join('')}</div>
  <div class="chatlog" id="cl" aria-live="polite" aria-label="Conversation"></div><div class="chips" id="chips"></div>
  <div class="inrow"><input id="ci" placeholder="Type like a customer…" aria-label="Customer message"><button class="btn" id="cs">Send</button></div>`;
  const cl=$('#cl');let channel=opts.channels[0],stage=0,slot=null;
  const add=(t,c)=>{const d=document.createElement('div');d.className='msg '+c;d.textContent=t;cl.appendChild(d);cl.scrollTop=1e6;return d};
  function chips(list){$('#chips').innerHTML=list.map(p=>`<button>${esc(p)}</button>`).join('');$$('#chips button').forEach(b=>b.onclick=()=>send(b.textContent))}
  add(`Connected on ${channel} · replies in under 5 seconds`,'sys');
  add(opts.greet(state.scenario),'bot');
  chips(opts.prompts);
  $$('#chanSeg button').forEach(b=>b.onclick=()=>{$$('#chanSeg button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');channel=b.textContent;add(`Switched to ${channel} — same brain, same booking calendar.`,'sys');feed(`Channel switched to ${channel}`);setField('Channel',channel)});
  function reply(qRaw){
    const q=qRaw.toLowerCase();let a='',next=null;
    const slotMatch=qRaw.match(/(tomorrow|today|saturday|friday|monday)[^a-z0-9]*(1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)?/i);
    if(/price|cost|much|quote|charge/.test(q)){a=`For ${state.scenario.job} our price is ${state.scenario.price} — fixed before we start, no surprises. Want me to check the next free slot?`;next=['Yes, check slots','Do you cover my area?','What is included?'];setField('Intent','Price enquiry');setField('Quoted',state.scenario.price);bumpScore(6,'Lead score')}
    else if(/included|include|what do i get/.test(q)){a=`Included: ${state.scenario.includes}. Anything outside that, I will tell you before booking — never after.`;next=['Book me in','What are your prices?']}
    else if(/area|cover|based|where|postcode|near/.test(q)){a=`Yes — we cover ${state.scenario.area}. Share your postcode and I will confirm the exact arrival window.`;next=['Book me in please','How much is it?'];setField('Area',state.scenario.area);bumpScore(5,'Lead score')}
    else if(/human|person|call me|phone/.test(q)){a=`Of course — I have flagged this for the owner with our full chat attached, so you will not repeat yourself. Meanwhile, shall I hold a slot for you?`;next=['Yes, hold a slot','No, just the callback'];setField('Handoff','Owner notified');feed('Human handoff created with full transcript',true)}
    else if(slotMatch||/^(yes|ok|sure|that one|first|second)/.test(q)&&stage===1){
      slot=slotMatch?slotMatch[0].replace(/\s+/g,' '):'Tomorrow 10:00';stage=2;
      a=`Booked ✓ ${slot} for ${state.scenario.job}. Confirmation sent, calendar blocked so nobody else can take it, and a reminder will follow. The owner already has your details.`;
      next=['Can I reschedule?','What are your prices?','Thank you'];
      setField('Booking',slot);setField('Status','Confirmed');bumpScore(14,'Lead score');
      addRecord([state.scenario.customer,state.scenario.job,slot,'Booked']);
      feed(`Booking confirmed — ${slot}`,true);toast('Booking confirmed and logged');
    }
    else if(/book|appointment|slot|schedule|visit|come/.test(q)){stage=1;a=`I can book that now. Free slots: Tomorrow 10:00, Tomorrow 14:30, Saturday 11:00. Which suits you?`;next=['Tomorrow 10:00','Tomorrow 14:30','Saturday 11:00'];setField('Intent','Booking');bumpScore(8,'Lead score')}
    else if(/reschedule|change|cancel/.test(q)){a=`No problem — your slot is released and the calendar is open again. Pick a new time: Tomorrow 14:30 or Saturday 11:00?`;stage=1;next=['Tomorrow 14:30','Saturday 11:00'];setField('Status','Rescheduling')}
    else if(/open|sunday|hours|when/.test(q)){a=`The team works ${state.scenario.hours}, and I answer here 24/7 — nights, Sundays, holidays. Booking now still works.`;next=['Book me in','What are your prices?']}
    else if(/thank|great|perfect/.test(q)){a=`You are welcome. If anything changes, message here any time — I will sort it in seconds.`;next=['Book another','What are your prices?']}
    else if(/hello|hi|hey/.test(q)){a=`Hello! Ask me about prices, availability or booking for ${state.scenario.job} — I reply in seconds, day or night.`;next=opts.prompts}
    else{a=`Got it — noted and sent to the owner with your details attached. While you wait: want a price for ${state.scenario.job}, or shall I check free slots?`;next=['What are your prices?','Check free slots'];setField('Intent','General enquiry')}
    const ty=add('','bot typing');ty.innerHTML='<i></i><i></i><i></i>';
    setTimeout(()=>{ty.remove();add(a,'bot');if(next)chips(next);feed('AI replied in '+(1.2+Math.random()*2).toFixed(1)+'s on '+channel,true)},750);
  }
  function send(v){if(!v.trim())return;add(v,'me');reply(v)}
  $('#cs').onclick=()=>{send($('#ci').value);$('#ci').value=''};
  $('#ci').addEventListener('keydown',e=>{if(e.key==='Enter')$('#cs').click()});
  return{send};
}
/* ---------- call console ---------- */
function callEngine(outbound){
  const sim=$('#simBody');
  const lines=outbound?CFG.callLinesOut:CFG.callLinesIn;
  sim.innerHTML=`<div style="text-align:center"><div class="kicker">${outbound?'Outbound AI calling agent':'AI receptionist · live call'}</div>
  <div style="font-family:Anton,sans-serif;font-size:34px;margin:8px 0" id="callTimer">00:00</div>
  <div class="wave" id="wave">${'<i></i>'.repeat(36)}</div>
  <div class="cta-row" style="justify-content:center"><button class="btn orange" id="playCall">▶ ${outbound?'Start confirmation calls':'Answer the call'}</button>
  <a class="btn ghost" href="tel:+17754900541">Call Sophie live +1 775 490 0541</a></div></div>
  <div class="transcript" id="tr">${lines.map(l=>`<div><b>${esc(l[0])}:</b> ${esc(l[1])}</div>`).join('')}</div>
  <div id="callOutcome"></div>`;
  $$('#wave i').forEach((b,i)=>b.style.animationDelay=(i*0.055)+'s');
  let playing=false;
  $('#playCall').onclick=async()=>{
    if(playing)return;playing=true;const btn=$('#playCall');btn.disabled=true;btn.textContent='Call in progress…';
    $('#wave').classList.add('playing');
    const ds=$$('#tr div');ds.forEach(d=>d.classList.remove('on'));
    let sec=0;const timer=setInterval(()=>{sec++;const ct=$('#callTimer');if(!ct){clearInterval(timer);return}ct.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')},1000);
    setField('Call status','Live');feed(outbound?'Dialling 6 calls in parallel':'Incoming call answered in 1 ring',true);
    for(let i=0;i<ds.length;i++){ds[i].classList.add('on');ds[i].scrollIntoView({behavior:'smooth',block:'nearest'});
      if(i===2)setField('Intent',outbound?'Confirm appointment':'Book appointment');
      if(i===4){setField('Outcome','Booked / confirmed');bumpScore(12,'Call score')}
      await wait(1150)}
    clearInterval(timer);const wv=$('#wave');if(!wv){playing=false;return}wv.classList.remove('playing');
    const co=$('#callOutcome');if(!co){playing=false;return}co.innerHTML=`<div class="note" style="border-color:rgba(34,197,94,.5)">✓ Call complete — ${outbound?'18 confirmed, 3 rebooked, 2 questions answered, full report sent to owner.':'Appointment booked, confirmation text sent, caller added to the owner daily list.'}</div>`;
    addRecord(outbound?['Call batch #24','24 appointments','18 confirmed','Done']:[state.scenario.customer,state.scenario.job,'Fri 14:30','Booked']);
    feed('Call logged with transcript + outcome',true);toast('Call complete — booked and logged');
    btn.disabled=false;btn.textContent='▶ Play it again';playing=false;
  };
}
/* ---------- automation day simulator ---------- */
function automationEngine(){
  const sim=$('#simBody');
  const jobs=[['07:30','Morning brief','Owner gets today: 9 bookings, 2 dues, 1 review to reply'],
  ['08:00','Reminders ×9','WhatsApp + SMS sent for today appointments'],
  ['09:12','Reply handled','Customer confirmed — calendar updated, no human needed'],
  ['11:40','No-show rescue','Missed slot offered to waitlist — filled in 6 minutes'],
  ['14:05','Lead follow-up','Quote from yesterday chased — customer replied “yes”'],
  ['17:30','Review requests ×6','Sent only to happy completed jobs'],
  ['19:00','Payment chase','2 due invoices reminded politely with payment link'],
  ['21:00','Daily report','Revenue, bookings, dues and tomorrow plan to owner']];
  sim.innerHTML=`<div class="cta-row" style="margin-top:0"><button class="btn orange" id="runDay">▶ Run a full business day</button><span class="muted" id="dayClock" style="color:var(--muted);font-family:'JetBrains Mono',monospace">Day not started</span></div>
  <div class="transcript" id="dayRows">${jobs.map(j=>`<div><b>${j[0]} · ${esc(j[1])}</b><br><span style="color:var(--muted)">${esc(j[2])}</span></div>`).join('')}</div>`;
  let running=false;
  $('#runDay').onclick=async()=>{
    if(running)return;running=true;const btn=$('#runDay');btn.disabled=true;
    const ds=$$('#dayRows div');ds.forEach(d=>d.classList.remove('on'));
    for(let i=0;i<ds.length;i++){ds[i].classList.add('on');const dc=$('#dayClock');if(!dc){running=false;return}dc.textContent='Simulated time '+jobs[i][0];
      feed(jobs[i][1]+' — done automatically',true);setField('Last automation',jobs[i][1]);bumpScore(3,'Automation health');
      if(i===4)addRecord(['Quote follow-up','Yesterday lead','Replied yes','Won']);
      await wait(780)}
    const dc2=$('#dayClock');if(dc2)dc2.textContent='Day complete — 0 manual chases';
    toast('Full day ran itself — owner only read the report');
    btn.disabled=false;btn.textContent='▶ Run the day again';running=false;
  };
}
/* ---------- mobile app ---------- */
function phoneEngine(){
  const sim=$('#simBody');
  sim.innerHTML=`<div class="phone"><div class="scr"><div class="notch"></div><div id="appBody" style="flex:1"></div>
  <nav class="phonenav">${['Home','Book','Offers','Profile'].map((t,i)=>`<button class="${i===0?'on':''}" data-tab="${t}" aria-pressed="${i===0}">${t}</button>`).join('')}</nav></div></div>
  <p class="sub" style="text-align:center;margin-top:16px">Tap through the app like a customer — booking, offers and push reminders all work.</p>`;
  const body=$('#appBody');let booked=null;
  const screens={
    Home:()=>`<div class="kicker">Your Business App</div><h3 style="font-family:Anton,sans-serif;font-weight:400;font-size:29px;margin:8px 0 4px">Hello, ${esc(state.scenario.customer.split(' ')[0])}</h3>
      <p style="color:var(--muted);font-size:13.5px;margin-bottom:16px">${esc(state.scenario.job)} · ${esc(state.scenario.price)}</p>
      <div class="appcard"><b>Next appointment</b><br><span style="color:var(--muted);font-size:13px">${booked?esc(booked)+' · confirmed ✓':'Nothing booked yet'}</span></div>
      <div class="appcard"><b>20% weekend offer</b><br><span style="color:var(--muted);font-size:13px">Push sent to 1,240 customers</span></div>
      <button class="btn" style="width:100%;justify-content:center" onclick="document.querySelector('[data-tab=Book]').click()">Book in seconds</button>`,
    Book:()=>`<div class="kicker">Book</div><h3 style="font-family:Anton,sans-serif;font-weight:400;font-size:27px;margin:8px 0 14px">Pick a time</h3>
      <div class="slots" id="appSlots">${['Today 16:00','Today 17:30','Tomorrow 09:00','Tomorrow 11:00','Sat 10:00','Sat 12:30'].map(t=>`<button>${t}</button>`).join('')}</div>
      <p id="appMsg" style="color:var(--muted);font-size:13.5px;margin-top:16px">Only free times are shown. Booked times never appear.</p>`,
    Offers:()=>`<div class="kicker">Offers</div><h3 style="font-family:Anton,sans-serif;font-weight:400;font-size:27px;margin:8px 0 14px">Bring them back</h3>
      ${[['Weekend 20% off','Sent Friday 17:00 · 312 opens'],['We miss you','Auto-sent after 30 quiet days'],['Birthday treat','Personal, automatic, remembered']].map(o=>`<div class="appcard"><b>${o[0]}</b><br><span style="color:var(--muted);font-size:13px">${o[1]}</span></div>`).join('')}
      <button class="btn orange" id="pushBtn" style="width:100%;justify-content:center">Send a push now</button>`,
    Profile:()=>`<div class="kicker">Profile</div><h3 style="font-family:Anton,sans-serif;font-weight:400;font-size:27px;margin:8px 0 14px">${esc(state.scenario.customer)}</h3>
      <dl class="kv"><dt>Visits</dt><dd>6</dd><dt>Total spent</dt><dd>$640</dd><dt>Loyalty points</dt><dd>320</dd><dt>Next reward</dt><dd>Free add-on</dd></dl>
      <div class="meter"><i style="width:64%"></i></div><p style="color:var(--muted);font-size:13px">64% to next reward — repeat customers on autopilot.</p>`
  };
  function show(tab){$$('.phonenav button').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});body.innerHTML=screens[tab]();
    if(tab==='Book')$$('#appSlots button').forEach(b=>b.onclick=()=>{$$('#appSlots button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');booked=b.textContent;
      $('#appMsg').innerHTML=`✓ Booked for <b style="color:#fff">${esc(booked)}</b>. Push reminder set, owner panel updated.`;
      setField('App booking',booked);addRecord([state.scenario.customer,'App booking',booked,'Booked']);feed('App booking confirmed — '+booked,true);toast('Booked inside the app')});
    if(tab==='Offers'){const p=$('#pushBtn');if(p)p.onclick=()=>{p.textContent='✓ Push sent to 1,240 customers';feed('Push notification sent — 312 opens in 1 hour',true);bumpScore(8,'Engagement');toast('Push sent — customers coming back')}}
  }
  $$('.phonenav button').forEach(b=>b.onclick=()=>show(b.dataset.tab));show('Home');
}
/* ---------- backend API ---------- */
function apiEngine(){
  const sim=$('#simBody');
  const eps={
   'GET /services':{s:200,ms:42,body:{data:[{id:1,name:'Consultation',price:50,duration_min:30},{id:2,name:'Full service',price:120,duration_min:60}],count:2}},
   'POST /bookings':{s:201,ms:84,body:{booking_id:'BK-1042',slot:'Fri 14:30',confirmed:true,confirmation_sent:true,calendar_blocked:true}},
   'GET /customers/7':{s:200,ms:38,body:{id:7,name:'Sample Customer',visits:6,total_spent:640,last_visit:'2026-12-10'}},
   'POST /payments':{s:200,ms:121,body:{payment:'paid',amount:120,currency:'USD',receipt_sent:true}},
   'GET /reports/daily':{s:200,ms:67,body:{date:'today',bookings:9,revenue:1080,due:170,no_shows:0}},
   'POST /auth/login':{s:200,ms:95,body:{token:'eyJhbGciOi…(secure)',expires_in:'7d',role:'owner'}}};
  sim.innerHTML=`<div class="ep">${Object.keys(eps).map((k,i)=>`<button class="${i===1?'on':''}">${k}</button>`).join('')}</div>
  <pre id="apiOut">Pick an endpoint — real JSON comes back, with status and timing.</pre>
  <div class="grid3" style="margin-top:16px">
    <div class="appcard"><b id="apiMs">—</b><br><span style="color:var(--muted);font-size:13px">response time</span></div>
    <div class="appcard"><b>99.9%</b><br><span style="color:var(--muted);font-size:13px">uptime target</span></div>
    <div class="appcard"><b id="apiReq">0</b><br><span style="color:var(--muted);font-size:13px">requests this session</span></div></div>`;
  let req=0;
  $$('.ep button').forEach(b=>b.onclick=async()=>{
    $$('.ep button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    const e=eps[b.textContent];const out=$('#apiOut');if(!out)return;out.textContent=b.textContent+'\n→ sending…';
    await wait(320);if(!document.body.contains(out))return;req++;
    out.textContent=b.textContent+'\n→ '+e.s+(e.s<300?' OK':'')+' · '+e.ms+'ms · auth verified · rate limit 100/min\n\n'+JSON.stringify(e.body,null,2);
    $('#apiMs').textContent=e.ms+'ms';$('#apiReq').textContent=req;
    setField('Last endpoint',b.textContent);setField('Status',e.s+' · '+e.ms+'ms');feed(b.textContent+' → '+e.s+' in '+e.ms+'ms',true);
    if(b.textContent.startsWith('POST /bookings'))addRecord(['BK-1042','API booking','Fri 14:30','Confirmed']);
  });
}
/* ---------- website builder ---------- */
function siteEngine(withAI){
  const sim=$('#simBody');
  const secs=['Hero + offer','Services + prices','Reviews','Gallery','Online booking','FAQ','Map + contact'];
  const themes=[['Midnight Red','#0d0d12','#e10600'],['Clean Light','#f6f4ef','#b45309'],['Deep Teal','#0a1514','#14b8a6'],['Royal Violet','#120d1f','#8b5cf6']];
  sim.innerHTML=`<div class="builder"><div>
    <div style="font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--muted)">THEME</div>
    <div class="seg" id="themeSeg" style="margin:9px 0 18px">${themes.map((t,i)=>`<button class="${i===0?'on':''}">${t[0]}</button>`).join('')}</div>
    <div style="font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--muted)">SECTIONS — TAP TO TOGGLE</div>
    <div class="chips" id="secTg">${secs.map(s=>`<button style="border-color:var(--orange)">${s} ✓</button>`).join('')}</div>
    <div style="font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--muted)">DEVICE</div>
    <div class="seg" id="devSeg" style="margin-top:9px"><button class="on">Desktop</button><button>Mobile</button></div>
    <div class="gauge" style="margin-top:22px">
      ${[['Performance',97],['SEO',100],['Accessibility',96]].map(g=>`<div class="g"><div class="ring" style="--p:${g[1]}"><b>${g[1]}</b></div><span>${g[0]}</span></div>`).join('')}
    </div></div>
    <div class="siteprev" id="sitePrev"><div class="bar2"><i></i><i></i><i></i><span>yourbusiness.com</span></div><div class="body" id="siteBody"></div></div></div>`;
  const on=secs.map(()=>true);let theme=themes[0];
  function draw(){
    const body=$('#siteBody');body.parentElement.style.background=theme[1];
    const dark=theme[0]!=='Clean Light';const ink=dark?'#f5f5f7':'#1c1917',mut=dark?'#b8b8c4':'#57534e';
    body.innerHTML=secs.filter((s,i)=>on[i]).map(s=>{
      if(s.startsWith('Hero'))return `<div style="padding:14px 0 20px"><div style="color:${theme[2]};font-weight:700;font-size:11.5px;letter-spacing:.12em">${esc(state.scenario.area.toUpperCase())}</div>
        <div style="font-family:Anton,sans-serif;font-size:34px;line-height:1.08;color:${ink};margin:8px 0">${esc(state.scenario.headline)}</div>
        <p style="color:${mut};font-size:14px">${esc(state.scenario.job)} · ${esc(state.scenario.price)} · booked online in seconds.</p>
        <button class="btn small" style="background:${theme[2]};margin-top:14px" id="siteBook">Book now</button>
        ${withAI?`<button class="btn small ghost" style="margin-top:14px;margin-left:8px;color:${ink};border-color:${dark?'#343444':'#d6d0c2'}" id="siteAsk">Ask the AI assistant</button>`:''}</div>`;
      if(s.startsWith('Services'))return `<div style="padding:15px 0;border-top:1px solid ${dark?'#262633':'#e7e2d9'}"><b style="color:${ink}">Services + prices</b><p style="color:${mut};font-size:13.5px">${esc(state.scenario.includes)} — prices shown, no guessing, no “call for quote”.</p></div>`;
      if(s.startsWith('Reviews'))return `<div style="padding:15px 0;border-top:1px solid ${dark?'#262633':'#e7e2d9'}"><b style="color:${ink}">★★★★★ 4.9 from real customers</b><p style="color:${mut};font-size:13.5px">“Booked at 11pm, confirmed in seconds.” — sample review layout</p></div>`;
      if(s.startsWith('Online'))return `<div style="padding:15px 0;border-top:1px solid ${dark?'#262633':'#e7e2d9'}"><b style="color:${ink}">Online booking</b><div class="slots" style="margin-top:10px">${['Tomorrow 10:00','Tomorrow 14:30','Sat 11:00'].map(t=>`<button class="siteSlot">${t}</button>`).join('')}</div></div>`;
      return `<div style="padding:15px 0;border-top:1px solid ${dark?'#262633':'#e7e2d9'}"><b style="color:${ink}">${esc(s)}</b><p style="color:${mut};font-size:13.5px">Built to build trust and bring enquiries — fast on every phone.</p></div>`;
    }).join('')||`<p style="color:${mut}">Empty page — turn sections back on.</p>`;
    const bk=$('#siteBook');if(bk)bk.onclick=()=>{feed('Visitor tapped Book now',true);toast('Booking flow opens — one tap from enquiry')};
    const ask=$('#siteAsk');if(ask)ask.onclick=()=>{feed('AI assistant opened on the website',true);toast('AI assistant answers in seconds, 24/7')};
    $$('.siteSlot').forEach(b=>b.onclick=()=>{b.classList.add('sel');setField('Website booking',b.textContent);addRecord(['Website visitor',state.scenario.job,b.textContent,'Booked']);feed('Website booking confirmed — '+b.textContent,true);toast('Booked from the website')});
  }
  $$('#themeSeg button').forEach((b,i)=>b.onclick=()=>{$$('#themeSeg button').forEach(x=>x.classList.remove('on'));b.classList.add('on');theme=themes[i];draw();feed('Theme changed to '+theme[0])});
  $$('#secTg button').forEach((b,i)=>b.onclick=()=>{on[i]=!on[i];b.textContent=secs[i]+(on[i]?' ✓':'');b.style.borderColor=on[i]?'var(--orange)':'var(--line2)';draw()});
  $$('#devSeg button').forEach(b=>b.onclick=()=>{$$('#devSeg button').forEach(x=>x.classList.remove('on'));b.classList.add('on');$('#sitePrev').classList.toggle('mobile',b.textContent==='Mobile');feed('Previewing on '+b.textContent.toLowerCase())});
  draw();
}
/* ---------- admin panel ---------- */
function adminEngine(){
  const sim=$('#simBody');
  let rows=[['A. Khan','Haircut + beard',45,'Paid'],['S. Lee','Full service',120,'Paid'],['M. Ahmed','Consultation',50,'Due'],['J. Smith','Repair job',180,'Paid'],['R. Patel','New booking',95,'Due']];
  sim.innerHTML=`<div class="inrow" style="margin-bottom:15px"><input id="admSearch" placeholder="Search customer or job…" aria-label="Search customer or job"><button class="btn orange" id="admAdd">+ Add job</button></div>
  <div style="overflow-x:auto"><table><thead><tr><th>Customer</th><th>Job</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody id="admBody"></tbody></table></div>
  <div class="grid3" style="margin-top:18px">
    <div class="appcard"><b id="admPaid" style="font-family:Anton,sans-serif;font-size:26px">—</b><br><span style="color:var(--muted);font-size:13px">collected</span></div>
    <div class="appcard"><b id="admDue" style="font-family:Anton,sans-serif;font-size:26px">—</b><br><span style="color:var(--muted);font-size:13px">still due</span></div>
    <div class="appcard"><b id="admProfit" style="font-family:Anton,sans-serif;font-size:26px">—</b><br><span style="color:var(--muted);font-size:13px">profit after expenses</span></div></div>`;
  function draw(){
    const q=($('#admSearch').value||'').toLowerCase();
    $('#admBody').innerHTML=rows.map((r,i)=>({r,i})).filter(({r})=>!q||(r[0]+r[1]).toLowerCase().includes(q))
      .map(({r,i})=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>$${r[2]}</td>
      <td><span class="badge ${r[3]==='Paid'?'green':'amber'}">${r[3]}</span></td>
      <td>${r[3]==='Due'?`<button class="btn small ghost" data-pay="${i}">Mark paid</button>`:''}</td></tr>`).join('')
      ||'<tr><td colspan="5" style="color:var(--muted)">No matches.</td></tr>';
    const paid=rows.filter(r=>r[3]==='Paid').reduce((a,r)=>a+r[2],0),due=rows.filter(r=>r[3]!=='Paid').reduce((a,r)=>a+r[2],0);
    $('#admPaid').textContent='$'+paid;$('#admDue').textContent='$'+due;$('#admProfit').textContent='$'+Math.round(paid*0.72);
    setField('Collected','$'+paid);setField('Due','$'+due);
    $$('[data-pay]').forEach(b=>b.onclick=()=>{rows[+b.dataset.pay][3]='Paid';draw();feed(rows[+b.dataset.pay][0]+' marked paid — receipt sent',true);toast('Payment recorded, receipt sent')});
    renderChart(rows.slice(-7).map(r=>[r[0].split(' ')[0],r[2]]));
  }
  $('#admSearch').oninput=draw;
  $('#admAdd').onclick=()=>{const names=['T. Brown','N. Ali','K. Jones','D. Evans','P. Wright'];
    const row=[names[rows.length%names.length],state.scenario.job,60+((rows.length*37)%150),rows.length%3?'Paid':'Due'];
    rows.unshift(row);draw();addRecord([row[0],row[1],'$'+row[2],row[3]]);feed('New job added to panel',true)};
  draw();
}
/* ---------- booking system ---------- */
function bookingEngine(){
  const sim=$('#simBody');
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  sim.innerHTML=`<div class="seg" id="staffSeg" style="margin-bottom:16px">${['Any staff','Staff A','Staff B'].map((s,i)=>`<button class="${i===0?'on':''}">${s}</button>`).join('')}</div>
  <div class="cal" id="weekCal"></div>
  <h3 style="margin:22px 0 10px">Choose a time — only free slots exist here</h3>
  <div class="slots" id="bkSlots"></div>
  <div class="inrow" style="margin-top:18px"><input id="bkName" aria-label="Customer name" placeholder="Customer name" value="${esc(state.scenario.customer)}"><input id="bkPhone" aria-label="Phone or WhatsApp" placeholder="Phone / WhatsApp"></div>
  <div class="cta-row"><button class="btn orange" id="bkConfirm" disabled>Confirm booking</button><span id="bkMsg" style="color:var(--muted);font-size:14px"></span></div>`;
  let selDay=2,selSlot=null;
  function drawCal(){
    $('#weekCal').innerHTML=days.map((d,i)=>`<div class="day ${i===6?'off':''} ${i===selDay?'today':''}" data-day="${i}" style="cursor:pointer" tabindex="0" role="button" aria-label="${d}${i===6?' — day off':''}" aria-pressed="${i===selDay}">
      <b>${d}</b>${i===6?'<span class="bk" style="background:rgba(225,6,0,.15);color:#fca5a5">Day off</span>':
      `<span class="bk">${2+(i*3)%5} booked</span><span class="bk" style="background:rgba(255,109,58,.14);color:#fdba74">${3+(i*2)%4} free</span>`}</div>`).join('');
    $$('#weekCal .day').forEach(el=>{el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}};el.onclick=()=>{if(+el.dataset.day===6){toast('Sunday is a day off — customers never see it');return}selDay=+el.dataset.day;selSlot=null;const c0=$('#bkConfirm');if(c0)c0.disabled=true;const m0=$('#bkMsg');if(m0)m0.textContent='';drawCal();drawSlots()}});
  }
  function drawSlots(){
    const times=['09:00','09:45','10:30','11:15','12:00','13:00','13:45','14:30','15:15','16:00','16:45','17:30'];
    $('#bkSlots').innerHTML=times.map((t,i)=>`<button ${((i+selDay)%4===1)?'disabled title="Already booked"':''}>${t}</button>`).join('');
    $$('#bkSlots button:not(:disabled)').forEach(b=>b.onclick=()=>{$$('#bkSlots button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');selSlot=b.textContent;
      const c=$('#bkConfirm');c.disabled=false;$('#bkMsg').textContent=days[selDay]+' '+selSlot+' selected'});
  }
  $$('#staffSeg button').forEach(b=>b.onclick=()=>{$$('#staffSeg button').forEach(x=>x.classList.remove('on'));b.classList.add('on');selSlot=null;$('#bkConfirm').disabled=true;$('#bkMsg').textContent='';drawSlots();feed('Showing availability for '+b.textContent)});
  $('#bkConfirm').onclick=()=>{
    if(!selSlot){toast('Pick a time first');return}
    const name=$('#bkName').value.trim()||state.scenario.customer;
    $('#bkMsg').innerHTML=`✓ Booked <b style="color:#fff">${esc(name)} · ${days[selDay]} ${esc(selSlot)}</b> — confirmation + reminder scheduled, slot blocked everywhere.`;
    setField('Booking',days[selDay]+' '+selSlot);addRecord([name,state.scenario.job,days[selDay]+' '+selSlot,'Booked']);
    feed('Booking confirmed, no double-booking possible',true);toast('Booking confirmed');
    $('#bkConfirm').disabled=true;drawCal();
  };
  drawCal();drawSlots();
}
/* ---------- lead generation pipeline ---------- */
function pipelineEngine(){
  const sim=$('#simBody');
  const cols=['Researched','Qualified','Contacted','Replied'];
  let leads=[['Bright Dental — London','No website · 84 reviews',92,1],['City Cuts Salon','DM bookings only',88,1],
  ['ProFix Plumbing','Weak site · hiring',85,2],['GreenLeaf Landscaping','Ads running · no CRM',81,2],
  ['Old Town Bakery','Instagram only',64,0],['Harbor Fitness','No booking system',90,3],['Metro Cleaners','Missed-call problem',87,3]];
  sim.innerHTML=`<div class="cta-row" style="margin-top:0"><button class="btn orange" id="runPipe">▶ Research + qualify 120 businesses</button>
  <span style="color:var(--muted);font-size:14px" id="pipeMsg">Sample pipeline — your real list is researched for your market.</span></div>
  <div class="kanban" id="kanban"></div>`;
  function draw(){
    $('#kanban').innerHTML=cols.map((c,ci)=>`<div class="kcol"><h4>${c} · ${leads.filter(l=>l[3]===ci).length}</h4>
      ${leads.filter(l=>l[3]===ci).map(l=>`<div class="kcard"><b>${esc(l[0])}</b><span>${esc(l[1])}</span><br>
      <span class="badge ${l[2]>=85?'green':l[2]>=75?'amber':'grey'}" style="margin-top:7px">Score ${l[2]}/100</span>
      ${ci<3?`<br><button data-move="${esc(l[0])}">Move to ${cols[ci+1]} →</button>`:''}</div>`).join('')||'<span style="color:var(--faint);font-size:13px">Empty</span>'}</div>`).join('');
    $$('[data-move]').forEach(b=>b.onclick=()=>{const l=leads.find(x=>x[0]===b.dataset.move);l[3]++;draw();
      feed(l[0]+' moved to '+cols[l[3]],true);
      if(l[3]===3){addRecord([l[0],'Score '+l[2],'Replied','Qualified']);toast('Qualified reply — straight to the owner')}});
  }
  let running=false;
  $('#runPipe').onclick=async()=>{
    if(running)return;running=true;const btn=$('#runPipe');btn.disabled=true;
    const steps=['Defining ideal customer profile…','Researching 120 real businesses…','Checking websites, reviews, ads…','Scoring fit + intent…','Top 23 qualified — outreach queued','Follow-ups scheduled automatically'];
    for(const s of steps){const pm=$('#pipeMsg');if(!pm){running=false;return}pm.textContent=s;feed(s,true);await wait(720)}
    const pm2=$('#pipeMsg');if(pm2)pm2.textContent='Done — 23 qualified, outreach + follow-ups running. Replies come straight to you.';
    bumpScore(15,'Pipeline health');toast('Pipeline built — qualified leads, not a raw list');
    btn.disabled=false;btn.textContent='▶ Run research again';running=false;
  };
  draw();
}
/* ---------- marketing / ads funnel ---------- */
function funnelEngine(kind){
  const sim=$('#simBody');
  const isMeta=kind==='meta',isTg=kind==='telegram';
  sim.innerHTML=`
  <label for="fB" style="font-weight:600;font-size:14.5px">Monthly budget: <span class="rangeval" id="fBv">$600</span></label>
  <input type="range" id="fB" min="150" max="3000" step="50" value="600">
  <label for="fJ" style="font-weight:600;font-size:14.5px;display:block;margin-top:14px">Average job value: <span class="rangeval" id="fJv">$250</span></label>
  <input type="range" id="fJ" min="40" max="1500" step="10" value="250">
  <label for="fR" style="font-weight:600;font-size:14.5px;display:block;margin-top:14px">Area radius: <span class="rangeval" id="fRv">10 km</span></label>
  <input type="range" id="fR" min="3" max="40" step="1" value="10">
  <div class="grid3" style="margin-top:20px">
    <div class="appcard"><b id="fReach" style="font-family:Anton,sans-serif;font-size:28px">—</b><br><span style="color:var(--muted);font-size:13px">people reached / mo</span></div>
    <div class="appcard"><b id="fLeads" style="font-family:Anton,sans-serif;font-size:28px">—</b><br><span style="color:var(--muted);font-size:13px">estimated leads / mo</span></div>
    <div class="appcard"><b id="fRev" style="font-family:Anton,sans-serif;font-size:28px">—</b><br><span style="color:var(--muted);font-size:13px">potential revenue</span></div></div>
  <div id="fCreatives" style="margin-top:18px"></div>
  <div class="cta-row"><button class="btn orange" id="fLaunch">▶ Launch test campaign</button><span style="color:var(--muted);font-size:13.5px">Demo estimate only — real numbers depend on your market and offer.</span></div>`;
  const creatives=isTg?[['Channel fit','Right niche channels, daily posting'],['Ad copy','Clear offer, one tap to join'],['Tracking','Views · clicks · joins reported']]
    :isMeta?[['Angle A — Problem','“Missed calls = missed jobs”'],['Angle B — Offer','“Book online in 30 seconds”'],['Angle C — Proof','“4.9★ from local customers”'],['Angle D — Urgency','“3 slots left this week”']]
    :[['Strategy','Offer + audience defined first'],['Content batch','Posts, reels and ads created'],['Daily publishing','Every platform, best times'],['Scale winners','Budget moves to what works']];
  $('#fCreatives').innerHTML=creatives.map((c,i)=>`<div class="switchrow"><span><b>${esc(c[0])}</b> <span style="color:var(--muted)">— ${esc(c[1])}</span></span><span class="badge ${i===1?'green':'grey'}" data-creative="${i}">${i===1?'Winner':'Testing'}</span></div>`).join('');
  function calc(){
    const b=+$('#fB').value,j=+$('#fJ').value,r=+$('#fR').value;
    $('#fBv').textContent='$'+b;$('#fJv').textContent='$'+j;$('#fRv').textContent=r+' km';
    const reach=Math.round(b*(isTg?95:62)*(0.7+r/40)),leads=Math.max(3,Math.round(b/(isTg?34:28)));
    $('#fReach').textContent=reach.toLocaleString();$('#fLeads').textContent=leads;$('#fRev').textContent='$'+(leads*j).toLocaleString();
    setField('Est. leads/mo',leads);setField('Cost per lead','$'+Math.round(b/leads));
    renderChart([['Reach',reach/100],['Clicks',reach/9],['Leads',leads*8],['Booked',leads*5]]);
  }
  ['fB','fJ','fR'].forEach(id=>$('#'+id).oninput=calc);calc();
  let running=false;
  $('#fLaunch').onclick=async()=>{
    if(running)return;running=true;const btn=$('#fLaunch');btn.disabled=true;btn.textContent='Campaign running…';
    const steps=['Audience built for your area','Creatives launched — testing every angle','First leads within hours','Instant AI reply sent to every lead','Weak ads switched off automatically','Winner scaled — cost per lead reported'];
    for(const s of steps){feed(s,true);await wait(760)}
    $$('[data-creative]').forEach((el,i)=>{el.textContent=i===1?'Winner · scaled':'Paused';el.className='badge '+(i===1?'green':'red')});
    if(!$('#fB')){running=false;return}
    addRecord(['Test campaign','$'+$('#fB').value+' budget',$('#fLeads').textContent+' leads','Live']);
    toast('Campaign live — leads answered instantly by AI');
    btn.disabled=false;btn.textContent='▶ Launch again';running=false;
  };
}
/* ---------- social media ---------- */
function socialEngine(){
  const sim=$('#simBody');
  sim.innerHTML=`<div class="inrow"><textarea id="sp" rows="2" aria-label="Post idea" placeholder="Write one post idea…">Weekend offer: 20% off all services, this Saturday only</textarea></div>
  <div class="cta-row"><button class="btn orange" id="gen8">Make 8 platform versions</button>
  <button class="btn ghost" id="sched8" disabled>Schedule all 8</button></div>
  <div id="outs"></div>`;
  $('#gen8').onclick=()=>{
    const t=$('#sp').value.trim()||'Your offer here';
    const v=[['Instagram','Hook first line + save-worthy caption',t+' — save this post, slots go fast.'],
    ['Facebook','Local, friendly, message CTA',t+'. Message us to book your slot.'],
    ['Reel script','3-second hook + captions','Stop scrolling. '+t+'. Link in bio.'],
    ['Story','Tap-to-book sticker','Today only: '+t+' → tap to book'],
    ['Google post','Search-visible update',t+'. Book online in seconds.'],
    ['WhatsApp broadcast','Reply YES to reserve',t+' — reply YES and we hold your slot.'],
    ['TikTok','Native caption + hashtags',t+' #localbusiness #booknow'],
    ['Email','Subject + one clear button','Subject: This weekend only — '+t]];
    $('#outs').innerHTML=v.map((x,i)=>`<div class="appcard" style="animation:slidein .4s ${i*0.07}s both"><b style="color:var(--orange)">${x[0]}</b>
      <span class="badge grey" style="margin-left:8px">${esc(x[1])}</span><br><span style="color:#d8d8e0;font-size:14px">${esc(x[2])}</span></div>`).join('');
    $('#sched8').disabled=false;setField('Versions made','8');feed('1 post → 8 platform versions generated',true);bumpScore(10,'Content health');
  };
  $('#sched8').onclick=async()=>{
    const btn=$('#sched8');btn.disabled=true;btn.textContent='Scheduling…';
    const times=['Today 18:00','Today 19:30','Tomorrow 08:00','Tomorrow 12:15','Tomorrow 17:45','Sat 09:00','Sat 11:30','Sat 16:00'];
    for(let i=0;i<times.length;i++){feed('Scheduled — '+times[i],true);await wait(300)}
    addRecord(['Weekend offer','8 versions','8 platforms','Live']);
    toast('All 8 scheduled at peak times');btn.textContent='✓ All 8 scheduled';
  };
}
/* ---------- telegram channels ---------- */
function telegramEngine(){
  const sim=$('#simBody');
  const ch=[['Crypto Signals Daily','182K members',94,'55,036 views · 3,387 clicks'],['Trading Community EN','96K members',89,'50,722 views · 3,120 clicks'],
  ['Business Growth Hub','54K members',82,'27,989 views · 1,031 clicks'],['Local Deals Channel','31K members',74,'New — testing']];
  sim.innerHTML=`<div style="overflow-x:auto"><table><thead><tr><th>Channel</th><th>Audience</th><th>Fit score</th><th>Tracked results</th><th></th></tr></thead>
  <tbody>${ch.map((c,i)=>`<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td>
    <td><span class="badge ${c[2]>=85?'green':'amber'}">${c[2]}/100</span></td><td style="color:var(--muted)">${esc(c[3])}</td>
    <td><button class="btn small ghost" data-post="${i}">Post ad</button></td></tr>`).join('')}</tbody></table></div>
  <div class="note">Sample channels for the demo. Your real channels are matched to your niche, posted daily, and views, clicks and joins are reported with numbers you can verify.</div>
  <div class="grid3"><div class="appcard"><b style="font-family:Anton,sans-serif;font-size:27px" id="tgViews">133,747</b><br><span style="color:var(--muted);font-size:13px">views tracked</span></div>
  <div class="appcard"><b style="font-family:Anton,sans-serif;font-size:27px" id="tgClicks">7,538</b><br><span style="color:var(--muted);font-size:13px">clicks tracked</span></div>
  <div class="appcard"><b style="font-family:Anton,sans-serif;font-size:27px" id="tgJoins">380</b><br><span style="color:var(--muted);font-size:13px">joins reported</span></div></div>`;
  $$('[data-post]').forEach(b=>b.onclick=()=>{const c=ch[+b.dataset.post];b.textContent='✓ Posted';b.disabled=true;
    feed('Ad posted in '+c[0]+' — tracking live',true);setField('Last channel',c[0]);
    addRecord([c[0],'Daily ad','Tracking','Live']);toast('Ad live — views and clicks tracked')});
}
/* ---------- ROI calculator ---------- */
function initROI(){
  const vol=$('#roiVol'),val=$('#roiVal'),hrs=$('#roiHrs');if(!vol)return;
  function calc(){
    const v=+vol.value,j=+val.value,h=+hrs.value;
    $('#roiVolV').textContent=v;$('#roiValV').textContent='$'+j;$('#roiHrsV').textContent=h+'h';
    const saved=Math.round(v*CFG.roi.capture*j),timeSaved=Math.round(h*4.33),payback=saved>0?Math.max(1,Math.round(CFG.roi.cost/Math.max(1,saved)*30)):0;
    $('#roiSaved').textContent='$'+saved.toLocaleString();
    $('#roiTime').textContent=timeSaved+'h';
    $('#roiPayback').textContent=payback+' days';
    $('#roiYear').textContent='$'+(saved*12).toLocaleString();
  }
  [vol,val,hrs].forEach(el=>el.oninput=calc);calc();
}
/* ---------- controls + init ---------- */
function initControls(){
  const seg=$('#scenarioSeg');
  if(seg){seg.innerHTML=CFG.scenarios.map((s,i)=>`<button class="${i===0?'on':''}" aria-pressed="${i===0}">${esc(s.name)}</button>`).join('');
    $$('#scenarioSeg button').forEach((b,i)=>b.onclick=()=>{$$('#scenarioSeg button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');
      state.scenario=CFG.scenarios[i];setField('Business type',state.scenario.name);feed('Scenario switched to '+state.scenario.name+' — simulator updated');initSimulator()})}
  const vol=$('#volRange');
  if(vol){vol.value=state.volume;const show=()=>{$('#volVal').textContent=vol.value+' '+CFG.volume.unit;state.volume=+vol.value;
    setField('Volume',vol.value+' '+CFG.volume.unit)};vol.oninput=show;show()}
  $$('.switch').forEach(sw=>{sw.setAttribute('role','switch');sw.setAttribute('aria-checked',sw.classList.contains('on'));sw.onclick=()=>{sw.classList.toggle('on');sw.setAttribute('aria-checked',sw.classList.contains('on'));feed(sw.dataset.label+' '+(sw.classList.contains('on')?'enabled':'paused'))}});
  const runAll=$('#runAll');
  if(runAll)runAll.onclick=async()=>{runAll.disabled=true;runAll.textContent='Running full simulation…';
    document.getElementById('canvasBox').scrollIntoView({behavior:'smooth'});
    const ran=await runWorkflow(false);
    if(!ran){runAll.disabled=false;runAll.textContent='▶ Run full simulation';return}
    document.getElementById('commandCenter').scrollIntoView({behavior:'smooth'});
    toast('Full simulation complete — check the live data below');
    runAll.disabled=false;runAll.textContent='▶ Run full simulation again'};
}
function initSimulator(){
  const w=CFG.widget;
  if(w==='chat')chatEngine({channels:CFG.channels,prompts:CFG.prompts,greet:s=>`Hello! I am the AI assistant for this ${s.name.toLowerCase()} business. Ask me about prices, availability or booking — I reply in seconds, 24/7.`});
  else if(w==='call-in')callEngine(false);
  else if(w==='call-out')callEngine(true);
  else if(w==='automation')automationEngine();
  else if(w==='phone')phoneEngine();
  else if(w==='api')apiEngine();
  else if(w==='site')siteEngine(false);
  else if(w==='site-ai')siteEngine(true);
  else if(w==='admin')adminEngine();
  else if(w==='booking')bookingEngine();
  else if(w==='pipeline')pipelineEngine();
  else if(w==='funnel')funnelEngine('marketing');
  else if(w==='meta')funnelEngine('meta');
  else if(w==='social')socialEngine();
  else if(w==='telegram')telegramEngine();
}
document.addEventListener('DOMContentLoaded',()=>{
  animateCounters();initControls();initSimulator();initROI();renderRecords(false);renderChart(CFG.chart);
  setField('Business type',state.scenario.name);setField('Status','Demo live');
  const m=$('#scoreMeter');if(m)m.style.width=state.score+'%';
  const exec=$('#exec');if(exec)exec.onclick=()=>runWorkflow(false);
  $$('.node').forEach((n,i)=>{n.onclick=()=>inspectNode(i);n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspectNode(i)}}});
  if($$('.node').length)inspectNode(0);
  feed('Demo loaded — pick a scenario, then run the simulation',true);
});
