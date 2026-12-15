// Precision Plumbing v3
document.addEventListener('DOMContentLoaded',()=>{
 const burger=document.querySelector('.burger'),mnav=document.querySelector('.mobile-nav');
 function closeMenu(){if(!mnav)return;mnav.classList.remove('open');if(burger){burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu')}}
 if(burger&&mnav){
  burger.addEventListener('click',()=>{const o=mnav.classList.toggle('open');burger.setAttribute('aria-expanded',String(o));burger.setAttribute('aria-label',o?'Close menu':'Open menu')});
  mnav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 }
 document.querySelectorAll('.faq-item').forEach((item,i)=>{
  const q=item.querySelector('.faq-q'),a=item.querySelector('.faq-a');if(!q)return;
  if(a){if(!a.id)a.id='faq-panel-'+(i+1);a.setAttribute('role','region');q.setAttribute('aria-controls',a.id)}
  q.addEventListener('click',()=>{const o=item.classList.toggle('open');q.setAttribute('aria-expanded',String(o))});
 });
 const reveals=document.querySelectorAll('.reveal');
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  reveals.forEach(el=>io.observe(el));
 }else reveals.forEach(el=>el.classList.add('in'));
 // quote form -> WhatsApp (real delivery, no fake success)
 const form=document.getElementById('quote-form');
 if(form)form.addEventListener('submit',e=>{
  e.preventDefault();
  const msg=form.querySelector('.form-msg');msg.className='form-msg';msg.removeAttribute('role');
  const d=new FormData(form);
  const name=(d.get('name')||'').trim(),phone=(d.get('phone')||'').trim(),service=d.get('service'),desc=(d.get('description')||'').trim(),email=(d.get('email')||'').trim();
  const fields={name:form.querySelector('[name="name"]'),phone:form.querySelector('[name="phone"]'),service:form.querySelector('[name="service"]'),description:form.querySelector('[name="description"]'),email:form.querySelector('[name="email"]')};
  Object.values(fields).forEach(f=>f&&f.removeAttribute('aria-invalid'));
  function fail(text,field){msg.textContent=text;msg.classList.add('err');msg.setAttribute('role','alert');if(field){field.setAttribute('aria-invalid','true');field.focus()}}
  if(!name)return fail('Please add your name.',fields.name);
  if(!phone||phone.replace(/\D/g,'').length<10||phone.replace(/\D/g,'').length>15)return fail('Please check your phone number — it looks too short.',fields.phone);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail('Please check your email address.',fields.email);
  if(!service)return fail('Please choose the service you need.',fields.service);
  if(!desc)return fail('Please add a short description of the job.',fields.description);
  const lines=[`Hello Josh & Tom, I'm ${name}.`,`Service: ${service}`,`Phone: ${phone}`];
  if(email)lines.push(`Email: ${email}`);
  if((d.get('postcode')||'').trim())lines.push(`Postcode: ${(d.get('postcode')||'').trim()}`);
  lines.push(`About the job: ${desc}`);
  lines.push(`Preferred contact: ${d.get('contact_method')||'Phone'}`);
  lines.push('(Sent from the Precision Plumbing website — I can send photos here too.)');
  const url='https://wa.me/447956316425?text='+encodeURIComponent(lines.join('\n'));
  msg.innerHTML='Opening WhatsApp with your enquiry ready to send to Josh. Nothing is sent until you press send in WhatsApp. If it did not open, <a href="'+url+'" target="_blank" rel="noopener">tap here to open WhatsApp</a>.';
  msg.classList.add('ok');msg.setAttribute('role','status');
  window.open(url,'_blank','noopener');
 });
 // AI assistant
 const btn=document.querySelector('.chat-btn'),panel=document.querySelector('.chat-panel'),log=document.querySelector('.chat-log'),cform=document.querySelector('.chat-form');
 if(!btn||!panel||!log||!cform)return;
 const AREAS=['south gloucestershire','weston-super-mare','weston super mare','bristol','thornbury','portishead','swindon','yatton','avonmouth','chepstow','trowbridge','weston','bath','gloucester','clevedon','nailsea'];
 function findArea(q){
  for(const a of AREAS){
   const re=new RegExp('\\b'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b');
   if(re.test(q))return {'weston':'Weston-super-Mare','weston super mare':'Weston-super-Mare','weston-super-mare':'Weston-super-Mare','south gloucestershire':'South Gloucestershire'}[a]||a.replace(/\b\w/g,c=>c.toUpperCase());
  }
  return null;
 }
 function add(text,who){const div=document.createElement('div');div.className='msg '+who;div.textContent=text;log.appendChild(div);log.scrollTop=log.scrollHeight}
 function answer(raw){
  const q=raw.toLowerCase();
  const areaName=findArea(q);
  if(/emergency|leak|burst|flood|urgent|no water|no heating/.test(q))return "If water is coming through, turn off your stopcock first if you can find it safely. Then call Josh on 07956 316425 or Tom on 07946 219559 — leaks and urgent repairs are exactly the kind of job they take on. Christmas call-outs are available too.";
  if(/price|cost|how much|quote|charge/.test(q))return (areaName?`Yes, ${areaName} is covered. `:'')+"Every job is quoted individually — send a few photos and your postcode on WhatsApp (07956 316425) or use the quote form on this page and Josh or Tom will come back to you. Small jobs are welcome.";
  if(areaName||/area|cover|where|location/.test(q))return (areaName?`Yes, ${areaName} is covered. `:'')+"They're based in Thornbury and cover Bristol, South Gloucestershire, Portishead, Swindon, Yatton, Avonmouth, Chepstow, Trowbridge, Weston-super-Mare, Bath, Gloucester, Clevedon and Nailsea.";
  if(/bathroom|shower|wet room|renovation|refurb/.test(q))return "Complete bathroom renovations are a speciality — walk-in showers, wet-room style shower rooms, tiling, vanities and full transformations. See Our Work, or request a quote with photos of your current bathroom.";
  if(/boiler|heating|radiator|power flush|cylinder|hot water/.test(q))return "Heating work includes boiler servicing and repairs, radiator installation and replacement (including towel and column radiators), power flushing, heating controls and unvented cylinders.";
  if(/kitchen|sink|tap/.test(q))return "Kitchen work includes sinks, taps and renovation plumbing. One recent review mentions a kitchen sink fitted professionally, with a return visit to fit the tile backsplash.";
  if(/review|recommend|trust|insured/.test(q))return "Precision Plumbing is 100% recommended from 68 Facebook reviews and advertises as fully insured. You can read the real reviews on their Facebook page — there's a link in the Reviews section.";
  if(/book|appointment|visit|when|available|hours|open/.test(q))return "The quickest way is to call Josh on 07956 316425 or Tom on 07946 219559, or send photos and your postcode on WhatsApp for a quote.";
  if(/contact|phone|number|email|whatsapp/.test(q))return "Josh: 07956 316425 (also WhatsApp). Tom: 07946 219559. Email: precisionplumbingbristol@gmail.com.";
  if(/service|what do you do|plumb/.test(q))return "Four main areas: Plumbing (leaks, taps, toilets, showers), Heating (boilers, radiators, power flushing, cylinders), Bathrooms (complete renovations) and Kitchens (sinks, taps, renovation plumbing). Small jobs welcome.";
  return "I can help with services, areas covered, reviews and getting a quote. For anything specific, call Josh on 07956 316425 or Tom on 07946 219559.";
 }
 let greeted=false;
 function setChat(open){
  panel.classList.toggle('open',open);panel.hidden=!open;
  btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Close assistant':'Open assistant');
  if(open&&!greeted){greeted=true;add("Hello, welcome to Precision Plumbing. Ask me about our services, areas we cover, or how to get a quote.","bot")}
  if(open){const input=cform.querySelector('input');if(input)input.focus()}
 }
 btn.addEventListener('click',()=>setChat(!panel.classList.contains('open')));
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(panel.classList.contains('open')){setChat(false);btn.focus()}
  closeMenu();
 });
 document.querySelectorAll('.chat-chips button').forEach(c=>c.addEventListener('click',()=>{add(c.textContent,'me');setTimeout(()=>add(answer(c.textContent),'bot'),350)}));
 cform.addEventListener('submit',e=>{e.preventDefault();const input=cform.querySelector('input');const v=input.value.trim();if(!v)return;add(v,'me');input.value='';setTimeout(()=>add(answer(v),'bot'),350)});
});
