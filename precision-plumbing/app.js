// Precision Plumbing v3
document.addEventListener('DOMContentLoaded',()=>{
 const burger=document.querySelector('.burger'),mnav=document.querySelector('.mobile-nav');
 if(burger&&mnav)burger.addEventListener('click',()=>{const o=mnav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
 document.querySelectorAll('.faq-q').forEach(q=>q.addEventListener('click',()=>{const o=q.parentElement.classList.toggle('open');q.setAttribute('aria-expanded',o)}));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
 document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
 // quote form -> WhatsApp (real delivery, no fake success)
 const form=document.getElementById('quote-form');
 if(form)form.addEventListener('submit',e=>{
  e.preventDefault();
  const msg=form.querySelector('.form-msg');msg.className='form-msg';
  const d=new FormData(form);
  const name=(d.get('name')||'').trim(),phone=(d.get('phone')||'').trim(),service=d.get('service'),desc=(d.get('description')||'').trim();
  if(!name||!phone||!service||!desc){msg.textContent='Please add your name, phone number, the service you need and a short description.';msg.classList.add('err');return}
  if(phone.replace(/\D/g,'').length<10){msg.textContent='Please check your phone number — it looks too short.';msg.classList.add('err');return}
  const lines=[`Hello Josh & Tom, I'm ${name}.`,`Service: ${service}`,`Phone: ${phone}`];
  if(d.get('email'))lines.push(`Email: ${d.get('email')}`);
  if(d.get('postcode'))lines.push(`Postcode: ${d.get('postcode')}`);
  lines.push(`About the job: ${desc}`);
  lines.push(`Preferred contact: ${d.get('contact_method')||'Phone'}`);
  lines.push('(Sent from the Precision Plumbing website — I can send photos here too.)');
  const url='https://wa.me/447956316425?text='+encodeURIComponent(lines.join('\n'));
  msg.textContent='Opening WhatsApp with your enquiry ready to send to Josh. Nothing is sent until you press send in WhatsApp.';
  msg.classList.add('ok');
  window.open(url,'_blank');
 });
 // AI assistant
 const btn=document.querySelector('.chat-btn'),panel=document.querySelector('.chat-panel'),log=document.querySelector('.chat-log'),cform=document.querySelector('.chat-form');
 if(!btn||!panel)return;
 const AREAS=['bristol','thornbury','portishead','swindon','yatton','avonmouth','chepstow','trowbridge','weston','bath','gloucester','clevedon','nailsea','south gloucestershire'];
 function add(text,who){const div=document.createElement('div');div.className='msg '+who;div.textContent=text;log.appendChild(div);log.scrollTop=log.scrollHeight}
 function answer(q){
  q=q.toLowerCase();
  if(/emergency|leak|burst|flood|urgent|no water|no heating/.test(q))return "If water is coming through, turn off your stopcock first if you can find it safely. Then call Josh on 07956 316425 or Tom on 07946 219559 — leaks and urgent repairs are exactly the kind of job they take on. Christmas call-outs are available too.";
  if(/price|cost|how much|quote|charge/.test(q))return "Every job is quoted individually — send a few photos and your postcode on WhatsApp (07956 316425) or use the quote form on this page and Josh or Tom will come back to you. Small jobs are welcome.";
  if(/bathroom|shower|wet room|renovation|refurb/.test(q))return "Complete bathroom renovations are a speciality — walk-in showers, wet-room style shower rooms, tiling, vanities and full transformations. See Our Work, or request a quote with photos of your current bathroom.";
  if(/boiler|heating|radiator|power flush|cylinder|hot water/.test(q))return "Heating work includes boiler servicing and repairs, radiator installation and replacement (including towel and column radiators), power flushing, heating controls and unvented cylinders.";
  if(/kitchen|sink|tap/.test(q))return "Kitchen work includes sinks, taps and renovation plumbing. One recent review mentions a kitchen sink fitted professionally, with a return visit to fit the tile backsplash.";
  if(/review|recommend|trust|insured/.test(q))return "Precision Plumbing is 100% recommended from 68 Facebook reviews and advertises as fully insured. You can read the real reviews on their Facebook page — there's a link in the Reviews section.";
  if(AREAS.some(a=>q.includes(a))||/area|cover|where|location/.test(q))return "They're based in Thornbury and cover Bristol, South Gloucestershire, Portishead, Swindon, Yatton, Avonmouth, Chepstow, Trowbridge, Weston-super-Mare, Bath, Gloucester, Clevedon and Nailsea.";
  if(/book|appointment|visit|when|available|hours|open/.test(q))return "The quickest way is to call Josh on 07956 316425 or Tom on 07946 219559, or send photos and your postcode on WhatsApp for a quote.";
  if(/contact|phone|number|email|whatsapp/.test(q))return "Josh: 07956 316425 (also WhatsApp). Tom: 07946 219559. Email: precisionplumbingbristol@gmail.com.";
  if(/service|what do you do|plumb/.test(q))return "Four main areas: Plumbing (leaks, taps, toilets, showers), Heating (boilers, radiators, power flushing, cylinders), Bathrooms (complete renovations) and Kitchens (sinks, taps, renovation plumbing). Small jobs welcome.";
  return "I can help with services, areas covered, reviews and getting a quote. For anything specific, call Josh on 07956 316425 or Tom on 07946 219559.";
 }
 let greeted=false;
 btn.addEventListener('click',()=>{panel.classList.toggle('open');if(panel.classList.contains('open')&&!greeted){greeted=true;add("Hello, welcome to Precision Plumbing. Ask me about our services, areas we cover, or how to get a quote.","bot")}});
 document.querySelectorAll('.chat-chips button').forEach(c=>c.addEventListener('click',()=>{add(c.textContent,'me');setTimeout(()=>add(answer(c.textContent),'bot'),350)}));
 cform.addEventListener('submit',e=>{e.preventDefault();const input=cform.querySelector('input');const v=input.value.trim();if(!v)return;add(v,'me');input.value='';setTimeout(()=>add(answer(v),'bot'),350)});
});
