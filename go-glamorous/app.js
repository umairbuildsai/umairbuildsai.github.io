(function(){
"use strict";
var burger=document.querySelector('.burger'),links=document.querySelector('nav.links');
if(burger&&links){burger.addEventListener('click',function(){var o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o);});
links.addEventListener('click',function(e){if(e.target.tagName==='A'){links.classList.remove('open');burger.setAttribute('aria-expanded','false');}});}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12}):null;
document.querySelectorAll('.reveal').forEach(function(el){if(io)io.observe(el);else el.classList.add('in');});
/* lightbox */
var lb=document.createElement('div');lb.className='lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Photo viewer');
lb.innerHTML='<img alt="Salon photo enlarged">';document.body.appendChild(lb);
document.querySelectorAll('.gallery figure img').forEach(function(img){img.addEventListener('click',function(){lb.querySelector('img').src=img.currentSrc||img.src;lb.classList.add('open');});});
lb.addEventListener('click',function(){lb.classList.remove('open');});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){lb.classList.remove('open');closeChat();}});
/* booking form: request only, email compose, no fake confirmation */
var form=document.querySelector('form.booking');
if(form){
 var step=1,panels=form.querySelectorAll('[data-step]'),tabs=form.querySelectorAll('.steps span'),
 back=form.querySelector('[data-back]'),next=form.querySelector('[data-next]'),send=form.querySelector('[data-send]'),err=form.querySelector('.error');
 function show(){panels.forEach(function(p){p.style.display=(+p.dataset.step===step)?'':'none';});
  tabs.forEach(function(t,i){t.classList.toggle('on',i===step-1);});
  back.style.display=step>1?'':'none';next.style.display=step<3?'':'none';send.style.display=step===3?'':'none';
  if(step===3){var s=form.querySelector('[data-summary]');if(s)s.textContent=summary();}}
 function val(n){var el=form.elements[n];return el?el.value.trim():'';}
 function summary(){return val('service')+' for '+val('name')+', preferred '+val('day')+' '+val('time')+'. Phone: '+val('phone')+(val('notes')?'. Notes: '+val('notes'):'');}
 function valid(){
  err.textContent='';
  if(step===1&&!val('service')){err.textContent='Please choose a treatment.';return false;}
  if(step===2){
   if(!val('name')){err.textContent='Please add your name.';return false;}
   if(val('phone').replace(/\D/g,'').length<10){err.textContent='Please add a valid phone number so the salon can confirm.';return false;}
   if(val('email')&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email'))){err.textContent='That email does not look right.';return false;}
  }
  return true;}
 next.addEventListener('click',function(){if(valid()){step++;show();}});
 back.addEventListener('click',function(){step--;show();});
 form.addEventListener('submit',function(e){e.preventDefault();if(!valid())return;
  var subject='Booking request — '+val('service')+' — '+val('name');
  var body='Hello Go Glamorous,\n\nI would like to request an appointment.\n\nTreatment: '+val('service')+'\nPreferred day: '+val('day')+'\nPreferred time: '+val('time')+'\nName: '+val('name')+'\nPhone: '+val('phone')+'\nEmail: '+(val('email')||'—')+'\nNotes: '+(val('notes')||'—')+'\n\nPlease confirm if this time is available. Thank you.';
  var url='mailto:Goglamorousbygemma@outlook.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  var done=form.querySelector('[data-done]');
  done.innerHTML='Your email app should open with the request ready to send. <a href="'+url+'">Tap here if it did not open</a>. This is a request — your appointment is confirmed only when the salon replies. Prefer to talk? Call <a href="tel:+442045686233">020 4568 6233</a> or DM <a href="https://www.instagram.com/goglamourousbygemma/" target="_blank" rel="noopener">Instagram</a>.';
  window.location.href=url;});
 show();
}
/* AI assistant — verified facts only */
var btn=document.createElement('button');btn.className='chat-btn';btn.type='button';btn.textContent='Ask us';btn.setAttribute('aria-expanded','false');
var chat=document.createElement('div');chat.className='chat';chat.setAttribute('role','dialog');chat.setAttribute('aria-label','Go Glamorous assistant');
chat.innerHTML='<div class="chat-head"><b>Go Glamorous assistant</b><button type="button" aria-label="Close chat">×</button></div>'+
'<div class="chat-body"><div class="msg bot">Hello, I can help with treatments, prices we publish, opening hours, finding us in Charlton, and booking a request. What would you like to know?</div></div>'+
'<div class="chips"><button type="button">Opening hours</button><button type="button">Brow prices</button><button type="button">Where are you?</button><button type="button">Book appointment</button></div>'+
'<form class="chat-form"><input aria-label="Your question" placeholder="Ask about hair, brows, nails…" autocomplete="off"><button class="btn rose" type="submit">Send</button></form>';
document.body.appendChild(btn);document.body.appendChild(chat);
var body=chat.querySelector('.chat-body'),input=chat.querySelector('input');
function closeChat(){chat.classList.remove('open');btn.setAttribute('aria-expanded','false');}
btn.addEventListener('click',function(){var o=chat.classList.toggle('open');btn.setAttribute('aria-expanded',o);if(o)input.focus();});
chat.querySelector('.chat-head button').addEventListener('click',closeChat);
function add(text,who){var d=document.createElement('div');d.className='msg '+who;d.textContent=text;body.appendChild(d);body.scrollTop=body.scrollHeight;}
function answer(q){
 q=q.toLowerCase();
 if(/hour|open|close|sunday|when/.test(q))return 'We are open Monday to Wednesday 9:30am–5:30pm, Thursday and Friday 9:30am–7pm, Saturday 9:30am–6pm, and closed on Sunday.';
 if(/where|address|find|charlton|village|park|direction|near/.test(q))return 'We are at 15 The Village, Charlton, London SE7 8UG. Call 020 4568 6233 if you need help finding us.';
 if(/brow/.test(q)&&/price|cost|much|£/.test(q))return 'Published guide prices: Definition Brows £18, brow tint £10, threading £10. Please confirm the current price when you book, as prices can change.';
 if(/fringe/.test(q))return 'A fringe trim is listed at £5 as a guide price — please confirm when booking.';
 if(/sunbed|tan/.test(q))return 'Sunbed sessions are listed from £9.35 as a guide price. The team will talk you through session times and suitability in salon — please confirm current pricing when you book.';
 if(/price|cost|much/.test(q))return 'A few guide prices are published on our price list page — for example Definition Brows £18 and threading £10. For everything else I will not guess: tell me the treatment and the salon will confirm the price before your appointment. Call 020 4568 6233 or send a booking request.';
 if(/gemma|owner/.test(q))return 'Gemma is the owner and a beauty therapist with 15+ years of experience, with 735 reviews to her name.';
 if(/merita|stylist|hairdresser/.test(q))return 'Merita is our senior hair stylist. For hair appointments, mention her name in your booking request and the salon will confirm availability.';
 if(/review|rating|treatwell|google/.test(q))return 'Clients rate us 4.9 from 961 reviews on Treatwell, where we are Top Rated, and 4.8 from 110 reviews on Google.';
 if(/book|appointment|slot|available/.test(q))return 'You can send a booking request on our booking page, call 020 4568 6233, email Goglamorousbygemma@outlook.com, or DM us on Instagram @goglamourousbygemma. Booking direct helps a small salon avoid platform fees. Your appointment is confirmed once the salon replies.';
 if(/lash/.test(q))return 'Yes, lash treatments are part of our brows and lashes menu. Tell me what you are thinking of and send a booking request, and the salon will confirm the right treatment and price.';
 if(/nail|manicure|pedicure/.test(q))return 'Yes, nails are on the menu. Send a booking request with what you would like and your preferred day, and the salon will confirm treatment, time and price.';
 if(/facial|skin/.test(q))return 'Yes, we offer skin and facial treatments. If you tell me your main concern, I can point you to the skin page — the therapist will confirm the right facial for you in salon.';
 if(/massage|wax|thread/.test(q))return 'Yes — massage, waxing and threading are all offered. Threading is listed at £10 as a guide price. Send a booking request and the salon will confirm.';
 if(/makeup|make-up|occasion|wedding|party/.test(q))return 'Yes, makeup is offered for occasions. Tell us the date in your booking request so the salon can check availability early.';
 if(/aesthetic/.test(q))return 'Aesthetics treatments are listed on our services menu. Because suitability matters, the salon will discuss options with you directly before confirming — call 020 4568 6233.';
 if(/patch test|allerg/.test(q))return 'For tinting and some treatments a patch test may be needed before your appointment. Please ask the salon when you book so they can advise for your specific treatment.';
 if(/cancel|reschedule|late/.test(q))return 'Please call the salon on 020 4568 6233 as soon as you can if you need to move or cancel, so they can offer the time to someone else.';
 if(/phone|call|email|contact|instagram|dm/.test(q))return 'Call 020 4568 6233, email Goglamorousbygemma@outlook.com, or DM @goglamourousbygemma on Instagram.';
 if(/hello|hi|hey/.test(q))return 'Hello! Ask me about treatments, opening hours, prices we publish, or booking.';
 return 'I do not want to guess on that. The salon can answer properly — call 020 4568 6233, email Goglamorousbygemma@outlook.com, or DM @goglamourousbygemma on Instagram. Or ask me about hours, location, brows, hair, nails or booking.';
}
function ask(text){if(!text.trim())return;add(text,'me');setTimeout(function(){add(answer(text),'bot');},250);}
chat.querySelector('.chat-form').addEventListener('submit',function(e){e.preventDefault();ask(input.value);input.value='';});
chat.querySelectorAll('.chips button').forEach(function(c){c.addEventListener('click',function(){ask(c.textContent);});});
})();
