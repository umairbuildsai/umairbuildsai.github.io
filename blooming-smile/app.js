const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const burger=$('.burger'),links=$('nav.links');
if(burger)burger.onclick=()=>{const o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
$$('nav.links a').forEach(a=>a.onclick=()=>links.classList.remove('open'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
$$('.reveal').forEach(el=>io.observe(el));
// gallery lightbox
$$('.gallery img').forEach(im=>im.onclick=()=>{
 let lb=$('.lightbox');
 if(!lb){lb=document.createElement('div');lb.className='lightbox';lb.innerHTML='<img alt="">';document.body.appendChild(lb);lb.onclick=()=>lb.classList.remove('open')}
 lb.querySelector('img').src=im.currentSrc||im.src;lb.querySelector('img').alt=im.alt;lb.classList.add('open');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const lb=$('.lightbox');if(lb)lb.classList.remove('open')}});
// booking form -> WhatsApp (multi-step on booking page, simple on contact page)
const form=$('#bookForm');
if(form){
 const v=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
 const err=$('#formErr'),ok=$('#formOk');
 const panels=$$('.step-panel');let step=1;
 const labels=['Step 1 of 3 — What do you need?','Step 2 of 3 — Your details','Step 3 of 3 — Check and send'];
 function show(n){
  step=n;
  panels.forEach(pn=>pn.hidden=+pn.dataset.step!==n);
  $$('.progress span').forEach((s,i)=>s.classList.toggle('on',i<n));
  const sl=$('#stepLabel');if(sl)sl.textContent=labels[n-1];
  $('#backBtn').hidden=n===1;$('#nextBtn').hidden=n===3;$('#sendBtn').hidden=n!==3;
  err.textContent='';
  if(n===3){
   const rows=[['I need help with',v('need')],['Appointment for',v('who')],['Preferred time',v('when')||'Flexible'],
    ['Name',v('name')],['Phone / WhatsApp',v('phone')],['Insurance',v('insurance')]];
   if(v('note'))rows.push(['Note',v('note')]);
   const dl=document.createElement('dl');dl.style.margin='0';
   rows.forEach(([k,val])=>{const d=document.createElement('div');const dt=document.createElement('dt');dt.textContent=k;const dd=document.createElement('dd');dd.textContent=val;d.append(dt,dd);dl.appendChild(d)});
   $('#summary').replaceChildren(dl);
  }
 }
 function validStep(n){
  if(n===1&&!v('need')){err.textContent='Please choose what you need help with.';$('#need').focus();return false}
  if(n===2){
   if(v('name').length<2){err.textContent='Please enter your name.';$('#name').focus();return false}
   if(!/^[+\d][\d\s-]{6,}$/.test(v('phone'))){err.textContent='Please enter a valid phone number.';$('#phone').focus();return false}
  }
  return true;
 }
 if(panels.length){
  $('#nextBtn').onclick=()=>{if(validStep(step))show(step+1)};
  $('#backBtn').onclick=()=>show(step-1);
  show(1);
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();err.textContent='';ok.textContent='';
  if(panels.length&&step!==3){if(validStep(step))show(step+1);return}
  if(!validStep(1)||!validStep(2))return;
  const lines=[`Hello Blooming Smile Dental Clinic, I would like to request an appointment.`,'',
   `Name: ${v('name')}`,`Phone: ${v('phone')}`,`I need help with: ${v('need')}`];
  if(v('who'))lines.push(`Appointment for: ${v('who')}`);
  lines.push(`Preferred time: ${v('when')||'Flexible'}`);
  if(v('insurance'))lines.push(`Insurance: ${v('insurance')}`);
  if(v('note'))lines.push(`Note: ${v('note')}`);
  ok.textContent='Opening WhatsApp with your request ready to send. The clinic will confirm your appointment time.';
  window.open('https://wa.me/971524620562?text='+encodeURIComponent(lines.join('\n')),'_blank');
 });
}
// AI assistant - verified facts only, never diagnoses or invents prices/services
const chat=$('#chat'),body=$('#chatBody');
function add(t,who){const d=document.createElement('div');d.className='msg '+who;d.textContent=t;body.appendChild(d);body.scrollTop=body.scrollHeight}
const WA='WhatsApp +971 52 462 0562',CALL='call +971 4 451 9922';
function answer(q){
 q=q.toLowerCase();
 if(/swell|fever|breath|bleed|knocked|broken tooth|emergency|urgent/.test(q))return `That can be serious. If you have severe swelling, fever, difficulty opening your mouth or trouble breathing, seek urgent medical care now. For dental help, message the clinic on ${WA} or ${CALL}.`;
 if(/pain|hurt|ache|sensitive|sensitivity/.test(q))return `I'm sorry you're in discomfort. I can't diagnose, but please message the clinic on ${WA} or ${CALL} so the team can help you promptly. Our dental pain guidance page explains what to do while you wait.`;
 if(/reschedule|cancel|change.*appointment|move.*appointment/.test(q))return `No problem — message the clinic on ${WA} as early as you can and the team will help you move your appointment.`;
 if(/first visit|new patient|what.*bring|bring/.test(q))return `Welcome! Bring insurance details if you have cover, previous dental records or X-rays if available, and your questions. Our first-visit page explains exactly what happens.`;
 if(/price|cost|charge|fee|how much/.test(q))return `Prices depend on your treatment after the dentist examines you, so I won't guess. ${WA} and the team will guide you honestly — cost is agreed before treatment begins.`;
 if(/book|appointment|visit|slot|reserve/.test(q))return `You can request an appointment on our booking page in three short steps, or message ${WA} with your name and preferred time. The clinic confirms the exact time with you directly.`;
 if(/nervous|anxious|scared|afraid|embarrass/.test(q))return `You are not alone, and you will not be judged. Tell the clinic you are nervous when you book — the visit will be paced for you, and you can pause at any moment.`;
 if(/child|kid|family|parent|mother|father|son|daughter/.test(q))return `You can enquire for a family member: send their name, age and the concern on ${WA}, and the team will confirm the right appointment and how the clinic can help.`;
 if(/smile|whiten|veneer|gap|straight|braces|align|colour|color|yellow/.test(q))return `The clinic shares veneers, teeth whitening, smile makeovers and clear aligners. Honest options are explained after an examination — I won't promise a result online. Describe what bothers you on ${WA} and the dentist will explain your options and cost.`;
 if(/where|location|address|direction|majan|dubai|parking|map/.test(q))return `Blooming Smile Dental Clinic is at Al Rabia Tower, Majan, Al Barari, Dubai. Message ${WA} for directions before your visit.`;
 if(/hour|open|close|timing|when.*open/.test(q))return `Opening hours are confirmed by the clinic directly. Please ${WA} or ${CALL} and the team will tell you today's hours.`;
 if(/insurance|cover|policy|provider/.test(q))return `Insurance cover is not listed online, so I can't confirm a provider here. Send your provider name on ${WA} and ask the team what applies — please don't send full card numbers or passwords.`;
 if(/review|rating|google|star/.test(q))return `Patients rate Blooming Smile 5.0 on Google from 60 reviews. We don't invent testimonials here — the reviews live on Google where patients wrote them.`;
 if(/gallery|photo|picture|inside|look like/.test(q))return `Our gallery page shows the calm feeling of the clinic, and real everyday moments are on Instagram @bloomingsmiledentalclinic.`;
 if(/journey|what happens|process|step/.test(q))return `Simple: send one message, the clinic confirms your time and answers insurance questions, the dentist examines you and explains options and cost, and treatment begins only when you are comfortable. The patient journey page has the full picture.`;
 if(/service|treatment|clean|implant|root|filling|crown|check/.test(q))return `Clinic services include General & cosmetic dentistry, veneers, teeth whitening, smile makeovers, consultation, scaling & polishing, root canal treatment, extraction, crowns, fillings, clear aligners, kids dentistry, dental care in pregnancy, gum care and sterilisation protocols. Suitability and cost are confirmed after examination.`;
 if(/doctor|dentist|team|who/.test(q))return `Dr Kennan is the dentist named in the clinic's Instagram posts. Message ${WA} to request an appointment.`;
 if(/second opinion|records|x-?ray/.test(q))return `Bring your previous findings or X-rays if you have them, and the dentist will examine you and explain your options honestly. Book on the booking page or ${WA}.`;
 if(/instagram|social/.test(q))return `Follow the clinic on Instagram: @bloomingsmiledentalclinic.`;
 if(/hello|hi|salam|hey/.test(q))return `Hello, welcome to Blooming Smile Dental Clinic in Majan, Dubai. Ask me about booking, pain, insurance, your first visit, or reviews.`;
 if(/thank/.test(q))return `You are very welcome. We look forward to looking after your smile.`;
 return `I can help with booking, location, insurance, first visits, smile concerns and reviews. For anything clinical, the clinic team will guide you on ${WA} or ${CALL}.`;
}
if(chat){
 $('#chatBtn').onclick=()=>{chat.classList.toggle('open');if(chat.classList.contains('open')&&!body.children.length)add("Hello, I'm the Blooming Smile assistant. How can I help — booking, pain, insurance, your first visit, or reviews?",'bot')};
 $('#chatClose').onclick=()=>chat.classList.remove('open');
 document.addEventListener('keydown',e=>{if(e.key==='Escape')chat.classList.remove('open')});
 $('#chatForm').addEventListener('submit',e=>{e.preventDefault();const i=$('#chatInput');if(!i.value.trim())return;add(i.value,'me');const q=i.value;i.value='';setTimeout(()=>add(answer(q),'bot'),350)});
 $$('.chips button').forEach(b=>b.onclick=()=>{add(b.textContent,'me');setTimeout(()=>add(answer(b.textContent),'bot'),350)});
}
