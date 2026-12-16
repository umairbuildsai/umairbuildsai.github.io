const burger=document.querySelector('.burger'),menu=document.querySelector('.mobile-menu');
burger?.addEventListener('click',()=>{const o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
const courses=[
['COURSE 01','The opening','A precise first plate. French technique, Canadian ingredients, nothing on the plate without a reason.','assets/dish-1.svg'],
['COURSE 02','From the season','The menu follows what is best now, not what is easiest to store. Exact dishes are revealed at the table.','assets/table.svg'],
['COURSE 03','The centre','The heart of the menu, cooked for twenty people — not two hundred.','assets/dish-2.svg'],
['COURSE 04','Wine, if you wish','French wines, pairings and thoughtful alcohol-free options. Ask what is pouring tonight.','assets/wine.svg'],
['COURSE 05','The sweet finish','Dessert, low light, no rush. The Junction can wait outside a little longer.','assets/dessert.svg']];
const tabs=document.querySelector('.course-tabs');
if(tabs){courses.forEach((c,i)=>{const b=document.createElement('button');b.textContent='0'+(i+1);b.setAttribute('role','tab');if(i===0)b.classList.add('active');
b.onclick=()=>{tabs.querySelectorAll('button').forEach(x=>x.classList.remove('active'));b.classList.add('active');
document.getElementById('courseNo').textContent=c[0];document.getElementById('courseTitle').textContent=c[1];
document.getElementById('courseText').textContent=c[2];document.getElementById('courseImg').src=c[3]};tabs.appendChild(b)})}
document.querySelectorAll('.enquiry').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();
if(!f.reportValidity())return;const d=new FormData(f);let body='';
d.forEach((v,k)=>{if(v)body+=k+': '+v+'\n'});
location.href='mailto:info@thefrenchkitchen.ca?subject='+encodeURIComponent(f.dataset.subject)+'&body='+encodeURIComponent(body);
f.querySelector('.form-msg').textContent='Your email app should open. Nothing is confirmed until the restaurant replies.'}));
const panel=document.querySelector('.maison');
document.querySelector('.maison-btn')?.addEventListener('click',()=>panel.classList.toggle('open'));
document.querySelector('.maison-close')?.addEventListener('click',()=>panel.classList.remove('open'));
function answer(q){q=q.toLowerCase();
if(q.includes('much')||q.includes('price')||q.includes('cost'))return 'The five-course experience is $148 per person. Wine pairings and drinks are additional.';
if(q.includes('where')||q.includes('address')||q.includes('location'))return '3054 Dundas St W, Toronto M6P 1Z7, in the Junction. Look for the green door.';
if(q.includes('private')||q.includes('event')||q.includes('cater'))return 'Yes — private dinners, celebrations, catering and at-home dinners with Master Chef Didier. Use the Private page to enquire by email.';
if(q.includes('hour')||q.includes('open')||q.includes('when'))return 'Published hours differ between listings, so I will not guess. Check current availability on OpenTable or call 647-969-3054.';
if(q.includes('allerg'))return 'Please contact the restaurant before booking so the kitchen can confirm what it can do. I cannot give allergy advice.';
if(q.includes('menu')||q.includes('dish')||q.includes('tonight'))return 'Five seasonal courses, revealed at the table. I will not invent tonight’s dishes.';
if(q.includes('book')||q.includes('reserve')||q.includes('table'))return 'Live availability is on OpenTable — use the Reserve button. I cannot confirm a table here.';
if(q.includes('chef')||q.includes('didier'))return 'Master Chef Didier Leroy leads the kitchen: classic French technique, seasonal Canadian ingredients, twenty seats.';
return 'I can help with price, location, private dining, the menu shape and reservations. For anything else, email info@thefrenchkitchen.ca or call 647-969-3054.'}
function ask(q){const log=document.querySelector('.maison-log');const u=document.createElement('p');u.textContent=q;log.appendChild(u);
const a=document.createElement('p');a.textContent=answer(q);log.appendChild(a);log.scrollTop=log.scrollHeight}
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>ask(b.textContent));
document.querySelector('.maison-form')?.addEventListener('submit',e=>{e.preventDefault();const i=e.target.querySelector('input');if(i.value.trim()){ask(i.value.trim());i.value=''}});
