(function(){
"use strict";
var burger=document.querySelector('.burger'),links=document.querySelector('nav.links');
if(burger&&links){burger.addEventListener('click',function(){var o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o);});
links.addEventListener('click',function(e){if(e.target.tagName==='A'){links.classList.remove('open');burger.setAttribute('aria-expanded','false');}});}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.1}):null;
document.querySelectorAll('.reveal').forEach(function(el){if(io)io.observe(el);else el.classList.add('in');});
var lb=document.createElement('div');lb.className='lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Photo viewer');
lb.innerHTML='<img alt="Room photo enlarged">';document.body.appendChild(lb);
document.querySelectorAll('.gallery figure img').forEach(function(img){img.addEventListener('click',function(){lb.querySelector('img').src=img.currentSrc||img.src;lb.classList.add('open');});});
lb.addEventListener('click',function(){lb.classList.remove('open');});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){lb.classList.remove('open');closeChat();}});
/* listing filters */
var cards=[].slice.call(document.querySelectorAll('.card[data-area]'));
if(cards.length&&document.getElementById('f-area')){
 var fa=document.getElementById('f-area'),ft=document.getElementById('f-type'),fp=document.getElementById('f-price'),fs=document.getElementById('f-sort'),empty=document.querySelector('.empty'),count=document.getElementById('f-count');
 function apply(){
  var shown=0;
  cards.forEach(function(c){
   var ok=(!fa.value||c.dataset.area===fa.value)&&(!ft.value||c.dataset.type===ft.value)&&(!fp.value||+c.dataset.price<=+fp.value);
   c.style.display=ok?'':'none';if(ok)shown++;
  });
  var grid=cards[0].parentNode;
  cards.slice().sort(function(a,b){return fs.value==='high'?b.dataset.price-a.dataset.price:a.dataset.price-b.dataset.price;}).forEach(function(c){grid.appendChild(c);});
  if(empty)empty.style.display=shown?'none':'block';
  if(count)count.textContent=shown+(shown===1?' home':' homes')+' showing';
 }
 [fa,ft,fp,fs].forEach(function(el){el.addEventListener('change',apply);});apply();
}
/* multi-step forms -> WhatsApp */
document.querySelectorAll('form.booking').forEach(function(form){
 var kind=form.dataset.kind||'Viewing request';
 var roomParam=new URLSearchParams(location.search).get('room');
 if(roomParam&&form.elements.room){for(var i=0;i<form.elements.room.options.length;i++){if(form.elements.room.options[i].value===roomParam)form.elements.room.selectedIndex=i;}}
 var step=1,panels=form.querySelectorAll('[data-step]'),tabs=form.querySelectorAll('.steps span'),
 back=form.querySelector('[data-back]'),next=form.querySelector('[data-next]'),send=form.querySelector('[data-send]'),err=form.querySelector('.error');
 function val(n){var el=form.elements[n];return el?el.value.trim():'';}
 function lines(){
  var out=[];
  form.querySelectorAll('[name]').forEach(function(el){
   if(!el.value.trim())return;
   var lab=form.querySelector('label[for="'+el.id+'"]');
   var v=el.tagName==='SELECT'?el.options[el.selectedIndex].text:el.value.trim();
   out.push((lab?lab.textContent.replace(/\s+/g,' ').trim():el.name)+': '+v);
  });return out;
 }
 function show(){panels.forEach(function(p){p.style.display=(+p.dataset.step===step)?'':'none';});
  tabs.forEach(function(t,i){t.classList.toggle('on',i===step-1);});
  back.style.display=step>1?'':'none';next.style.display=step<3?'':'none';send.style.display=step===3?'':'none';
  if(step===3){var s=form.querySelector('[data-summary]');if(s)s.innerHTML=lines().map(function(l){return l.replace(/</g,'&lt;');}).join('<br>');}}
 function valid(){
  err.textContent='';
  var panel=form.querySelector('[data-step="'+step+'"]');
  var req=panel.querySelectorAll('[required]');
  for(var i=0;i<req.length;i++){
   if(!req[i].value.trim()){err.textContent='Please complete the highlighted details so we can help.';req[i].focus();return false;}
   if(req[i].type==='tel'&&req[i].value.replace(/\D/g,'').length<10){err.textContent='Please add a valid phone number.';req[i].focus();return false;}
   if(req[i].type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(req[i].value)){err.textContent='That email does not look right.';req[i].focus();return false;}
  }
  return true;}
 next.addEventListener('click',function(){if(valid()){step++;show();}});
 back.addEventListener('click',function(){step--;show();});
 form.addEventListener('submit',function(e){e.preventDefault();if(!valid())return;
  var msg='Hello City Room Lettings,\n\n'+kind+'\n\n'+lines().join('\n')+'\n\nPlease let me know the next step. Thank you.';
  var url='https://wa.me/447919913202?text='+encodeURIComponent(msg);
  var done=form.querySelector('[data-done]');
  done.innerHTML='WhatsApp should open with your request ready to send. <a href="'+url+'" target="_blank" rel="noopener">Tap here if it did not open</a>. This is a request — your viewing or application is confirmed only when the team replies. Prefer email? <a href="mailto:info@cityroomlets.co.uk">info@cityroomlets.co.uk</a> or call <a href="tel:+447919913202">07919 913202</a>.';
  window.open(url,'_blank');});
 show();
});
/* AI assistant — verified facts only */
var btn=document.createElement('button');btn.className='chat-btn';btn.type='button';btn.textContent='Ask us';btn.setAttribute('aria-expanded','false');
var chat=document.createElement('div');chat.className='chat';chat.setAttribute('role','dialog');chat.setAttribute('aria-label','City Room Lettings assistant');
chat.innerHTML='<div class="chat-head"><b>City Room assistant</b><button type="button" aria-label="Close chat">×</button></div>'+
'<div class="chat-body"><div class="msg bot">Hello, I can help with our current rooms, prices, areas, viewings, and landlord services. What are you looking for?</div></div>'+
'<div class="chips"><button type="button">Rooms under £750</button><button type="button">Book a viewing</button><button type="button">Areas you cover</button><button type="button">I am a landlord</button></div>'+
'<form class="chat-form"><input aria-label="Your question" placeholder="Ask about rooms, areas, viewings…" autocomplete="off"><button class="btn rose" type="submit">Send</button></form>';
document.body.appendChild(btn);document.body.appendChild(chat);
var body=chat.querySelector('.chat-body'),input=chat.querySelector('input');
function closeChat(){chat.classList.remove('open');btn.setAttribute('aria-expanded','false');}
btn.addEventListener('click',function(){var o=chat.classList.toggle('open');btn.setAttribute('aria-expanded',o);if(o)input.focus();});
chat.querySelector('.chat-head button').addEventListener('click',closeChat);
function add(text,who){var d=document.createElement('div');d.className='msg '+who;d.textContent=text;body.appendChild(d);body.scrollTop=body.scrollHeight;}
function answer(q){
 q=q.toLowerCase();
 if(/under|cheap|750|700|budget|lowest/.test(q))return 'Our lowest-priced current homes are £699 per month: a room in Smethwick (William) and a room in Edgbaston (Willow, with bills, Wi-Fi, cleaning and parking listed). See the Rooms page to filter by price, or WhatsApp 07919 913202 to arrange a viewing.';
 if(/selly/.test(q))return 'In Selly Oak we currently list Dawlish: an ensuite room at £805 per month and a studio at £875 per month. Viewings are available 7 days a week — send a viewing request and the team will confirm a time.';
 if(/northfield|lockwood/.test(q))return 'Lockwood in Northfield is a studio listed at £805 per month. You can book a viewing on the Book a Viewing page or WhatsApp 07919 913202.';
 if(/edgbaston|willow/.test(q))return 'Willow in Edgbaston is listed at £699 per month with bills, Wi-Fi, cleaning and parking. Our office is also in Edgbaston, at Quadrant Court, 49 Calthorpe Road, B15 1TH.';
 if(/smethwick|william/.test(q))return 'William in Smethwick is listed at £699 per month. Viewings run 7 days a week — send a viewing request and the team will confirm.';
 if(/studio/.test(q))return 'Current studios: Lockwood, Northfield at £805 per month, and Dawlish, Selly Oak at £875 per month. Filter the Rooms page by type to compare.';
 if(/ensuite|en-suite|bathroom/.test(q))return 'The Dawlish ensuite room in Selly Oak is listed at £805 per month. For bathroom details on other homes, ask the team on WhatsApp 07919 913202 so you get the exact setup.';
 if(/viewing|visit|see|tour|appointment/.test(q))return 'Viewings are available 7 days a week. Send a viewing request on the Book a Viewing page with the home and your preferred day, or WhatsApp 07919 913202. Your viewing is confirmed once the team replies.';
 if(/area|where|cover|location|bearwood|cape hill|city centre/.test(q))return 'We cover Edgbaston, Selly Oak, Northfield, Bearwood, Smethwick, Cape Hill and Birmingham City Centre. Current listings are in Northfield, Selly Oak, Smethwick and Edgbaston — register your interest for the other areas and the team will let you know what is coming up.';
 if(/landlord|guaranteed|rent my|management|tenant find|let my/.test(q))return 'For landlords we offer guaranteed rents, full management and tenant-find services. Tell us about your property on the Landlords page or WhatsApp 07919 913202, and the team will talk through the right option and figures for your property — I will not guess a rent figure here.';
 if(/bill|wifi|wi-fi|internet|clean|parking/.test(q))return 'The Willow room in Edgbaston (£699) lists bills, Wi-Fi, cleaning and parking included. For other homes, please check the individual listing or ask the team, as what is included varies by property.';
 if(/deposit|fee|reference|credit|afford|application|apply/.test(q))return 'You can start a tenant application on this site. Deposit, referencing and move-in details are confirmed by the team for the specific home, so I will not guess figures — WhatsApp 07919 913202 or email info@cityroomlets.co.uk for exact terms.';
 if(/hour|open|office|when/.test(q))return 'Office hours: Monday to Thursday 9:30am–5pm, Friday 9:30am–4:30pm, Saturday 10am–1pm. Viewings are available 7 days a week by arrangement.';
 if(/phone|call|whatsapp|email|contact|number/.test(q))return 'Call or WhatsApp 07919 913202, or email info@cityroomlets.co.uk. Office: Quadrant Court, 49 Calthorpe Road, Edgbaston, Birmingham B15 1TH.';
 if(/review|rating|google|facebook/.test(q))return 'Clients rate City Room Lettings 5.0 from 7 Google reviews, and you can follow us on Facebook at facebook.com/cityroomlettings.';
 if(/available|list|room|price|cost|much/.test(q))return 'Current listings: William, Smethwick £699; Willow, Edgbaston £699 with bills, Wi-Fi, cleaning and parking; Lockwood studio, Northfield £805; Dawlish ensuite, Selly Oak £805; Dawlish studio, Selly Oak £875. All per month. Availability changes quickly, so the team confirms before a viewing.';
 if(/hello|hi|hey/.test(q))return 'Hello! Ask me about current rooms, prices, areas, viewings or landlord services.';
 return 'I do not want to guess on that. The team can answer properly — WhatsApp 07919 913202 or email info@cityroomlets.co.uk. Or ask me about current rooms, areas, viewings or landlord services.';
}
function ask(text){if(!text.trim())return;add(text,'me');setTimeout(function(){add(answer(text),'bot');},250);}
chat.querySelector('.chat-form').addEventListener('submit',function(e){e.preventDefault();ask(input.value);input.value='';});
chat.querySelectorAll('.chips button').forEach(function(c){c.addEventListener('click',function(){ask(c.textContent);});});
})();
