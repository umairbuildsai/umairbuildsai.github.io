try{localStorage.removeItem('claraOrders')}catch(e){}
const PRODUCTS=[
{id:'choc-babka',name:'Original Chocolate Babka',price:3,img:'assets/babka.svg',desc:'Pillowy brioche with a tahini-chocolate filling.',tag:'The Bun Trio'},
{id:'sesame-babka',name:'Black Sesame Babka',price:3,img:'assets/black-sesame-babka.svg',desc:'Rich, nutty black sesame folded through buttery brioche.',tag:'The Bun Trio'},
{id:'gochujang',name:'Gochujang Garlic Cheese Roll',price:3,img:'assets/gochujang-roll.svg',desc:'Savoury brioche with cheese, garlic and Korean chilli paste.',tag:'The Bun Trio'},
{id:'miso',name:'Miso Chocolate Cookie',price:2.5,img:'assets/cookies.svg',desc:'Dark chocolate chips with miso — sweet, salty, umami. The best seller.',tag:'Best seller'},
{id:'biscoff',name:'Biscoff Cookie',price:2.5,img:'assets/biscoff-cookie.svg',desc:'Buttery spice cookie topped with Biscoff biscuit and salted caramel.',tag:'The Cookies'},
{id:'box',name:'The Baker Box',price:12.5,img:'assets/baker-box.svg',desc:'One of each — three buns and two cookies. Usually £14.',tag:'Bundle'}];
const cart={};
const grid=document.getElementById('products');
if(grid)grid.innerHTML=PRODUCTS.filter(p=>p.id!=='box').map(p=>`<article class="card"><img src="${p.img}" alt="${p.name}" width="640" height="800" loading="lazy"><div class="pad"><span class="tag">${p.tag}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="price">£${p.price.toFixed(2)}</span><div class="qty"><button type="button" data-dec="${p.id}" aria-label="Remove one ${p.name}">−</button><strong id="q-${p.id}" aria-live="polite">0</strong><button type="button" data-inc="${p.id}" aria-label="Add one ${p.name}">+</button></div></div></article>`).join('');
function render(){let total=0,rows='';
for(const p of PRODUCTS){const q=cart[p.id]||0;const el=document.getElementById('q-'+p.id);if(el)el.textContent=q;
if(q){total+=q*p.price;rows+=`<div class="cart-row"><span>${q} × ${p.name}</span><b>£${(q*p.price).toFixed(2)}</b></div>`}}
const ci=document.getElementById('cartItems'),tt=document.getElementById('total');
if(ci)ci.innerHTML=rows||'<p class="empty">Nothing yet — add something from the menu above.</p>';
if(tt)tt.textContent='£'+total.toFixed(2);return total}
document.addEventListener('click',e=>{const inc=e.target.dataset&&e.target.dataset.inc,dec=e.target.dataset&&e.target.dataset.dec,add=e.target.dataset&&e.target.dataset.add;
if(inc)cart[inc]=Math.min(50,(cart[inc]||0)+1);if(dec)cart[dec]=Math.max(0,(cart[dec]||0)-1);if(add)cart[add]=Math.min(50,(cart[add]||0)+1);
if(inc||dec||add)render()});
const method=document.getElementById('method'),slot=document.getElementById('slot'),addr=document.getElementById('addrWrap');
function slots(){if(!method||!slot)return;const d=method.value==='Delivery';
slot.innerHTML=(d?['Thursday delivery 11am–2pm']:['Thursday pickup 8–10am','Thursday pickup 5–8pm']).map(s=>`<option>${s}</option>`).join('');
if(addr)addr.hidden=!d}
if(method){method.addEventListener('change',slots);slots()}
function phoneOk(v){return v.replace(/[^\d]/g,'').length>=7}
const orderForm=document.getElementById('orderForm');
if(orderForm)orderForm.addEventListener('submit',e=>{e.preventDefault();
const f=new FormData(e.target),err=document.getElementById('err'),total=render();
const items=PRODUCTS.filter(p=>cart[p.id]).map(p=>`${cart[p.id]} x ${p.name} (£${(cart[p.id]*p.price).toFixed(2)})`);
const fail=m=>{err.textContent=m;err.scrollIntoView({behavior:'smooth',block:'center'})};
if(!items.length)return fail('Please add at least one bake from the menu above.');
if(!String(f.get('name')||'').trim())return fail('Please add your name.');
if(!phoneOk(String(f.get('phone')||'')))return fail('Please add a valid phone / WhatsApp number.');
if(method.value==='Delivery'&&!String(f.get('address')||'').trim())return fail('Please add your delivery address.');
err.textContent='';
const lines=['Hello Clara! I would like to order:',...items,'Total: £'+total.toFixed(2),'Name: '+String(f.get('name')).trim(),'Phone: '+String(f.get('phone')).trim(),method.value+' — '+slot.value];
if(method.value==='Delivery')lines.push('Address: '+String(f.get('address')).trim());
if(String(f.get('notes')||'').trim())lines.push('Notes: '+String(f.get('notes')).trim());
window.open('https://wa.me/447356017870?text='+encodeURIComponent(lines.join('\n')),'_blank')});
const cakeForm=document.getElementById('cakeForm');
if(cakeForm){const dateEl=cakeForm.querySelector('input[name="date"]');if(dateEl)dateEl.min=new Date().toISOString().slice(0,10);
cakeForm.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),err=document.getElementById('cakeErr');
const fail=m=>{err.textContent=m;err.scrollIntoView({behavior:'smooth',block:'center'})};
if(!String(f.get('name')||'').trim())return fail('Please add your name.');
if(!phoneOk(String(f.get('phone')||'')))return fail('Please add a valid phone / WhatsApp number.');
if(!String(f.get('details')||'').trim())return fail('Please tell Clara what you would like.');
err.textContent='';
const m=['Hello Clara! Custom cake enquiry:','Name: '+String(f.get('name')).trim(),'Phone: '+String(f.get('phone')).trim(),f.get('date')?'Date: '+f.get('date'):'','Details: '+String(f.get('details')).trim(),String(f.get('notes')||'').trim()?'Notes: '+String(f.get('notes')).trim():''].filter(Boolean).join('\n');
window.open('https://wa.me/447356017870?text='+encodeURIComponent(m),'_blank')})}
const burger=document.getElementById('burger'),nav=document.getElementById('nav');
if(burger&&nav){burger.addEventListener('click',()=>{const open=nav.classList.toggle('open');burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Close menu':'Open menu')});
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');burger.setAttribute('aria-expanded','false')}})}
const chat=document.getElementById('chat'),log=document.getElementById('chatLog'),chatBtn=document.getElementById('chatBtn');
function setChat(open){if(!chat)return;chat.hidden=!open;if(chatBtn)chatBtn.setAttribute('aria-expanded',open);
if(open){const i=document.getElementById('chatInput');if(i&&innerWidth>820)i.focus()}}
if(chatBtn)chatBtn.addEventListener('click',()=>setChat(chat.hidden));
const chatClose=document.getElementById('chatClose');
if(chatClose)chatClose.addEventListener('click',()=>setChat(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setChat(false);if(nav)nav.classList.remove('open');if(burger)burger.setAttribute('aria-expanded','false')}});
function answer(q){q=q.toLowerCase();
if(/\b(hi|hello|hey)\b/.test(q))return 'Hello! Ask me about this week\u2019s menu, prices, pickup or delivery — or tap a question below.';
if(q.includes('thank'))return 'You are very welcome. Anything else about the menu, pickup or delivery?';
if(q.includes('custom')||q.includes('birthday')||q.includes('cake'))return 'Custom cakes are by enquiry — use the Custom cake enquiry page and Clara will confirm if she can take it, and the price. An enquiry is not a confirmed booking.';
if(q.includes('deliver'))return 'Free delivery Thursday 11am–2pm to Surrey Quays, Canada Water and Rotherhithe.';
if(q.includes('pickup')||q.includes('collect')||q.includes('where'))return 'Pickup is in SE16 on Thursday, 8–10am or 5–8pm. The exact pickup point is confirmed with your order.';
if(q.includes('allerg')||q.includes('ingredient')||q.includes('gluten')||q.includes('vegan'))return 'For allergens and ingredients, please message Clara directly before ordering — bakes are made in a home kitchen. A flourless chocolate cake (GF) has appeared on recent menus.';
if(q.includes('pay')||q.includes('card')||q.includes('cash'))return 'Payment details are sent when Clara confirms your order. Nothing is paid through this website.';
if(q.includes('box')||q.includes('bundle'))return 'The Baker Box is £12.50 (usually £14) — one of each: three buns and two cookies.';
if(q.includes('cookie'))return 'Cookies are £2.50 each: Miso Chocolate Cookie (the best seller) and Biscoff Cookie.';
if(q.includes('babka')||q.includes('bun')||q.includes('roll'))return 'The Bun Trio is £3 each: Original Chocolate Babka, Black Sesame Babka and Gochujang Garlic Cheese Roll.';
if(q.includes('price')||q.includes('cost')||q.includes('menu')||q.includes('much'))return 'This week: buns £3 each (chocolate babka, black sesame babka, gochujang garlic cheese roll), cookies £2.50 each (miso chocolate, Biscoff), and the Baker Box with one of each is £12.50.';
if(q.includes('order')||q.includes('when')||q.includes('close')||q.includes('deadline'))return 'Pre-orders close Tuesday at 10pm for Thursday bakes. Add your bakes on the home page and send the order — Clara confirms personally.';
if(q.includes('instagram')||q.includes('contact')||q.includes('whatsapp')||q.includes('phone'))return 'You can reach Clara on Instagram @clara.homebakes or WhatsApp +44 7356 017870.';
return 'I can help with the menu, prices, pickup, delivery and custom cakes. For anything else, message Clara on Instagram @clara.homebakes.'}
function ask(v){v=v.trim();if(!v||!log)return;
const me=document.createElement('p');me.className='me';me.textContent=v;
const bot=document.createElement('p');bot.className='bot';bot.textContent=answer(v);
log.append(me,bot);log.scrollTop=log.scrollHeight}
document.querySelectorAll('.chat-chip').forEach(chip=>chip.addEventListener('click',()=>ask(chip.dataset.question||chip.textContent)));
const chatForm=document.getElementById('chatForm');
if(chatForm)chatForm.addEventListener('submit',e=>{e.preventDefault();
const input=document.getElementById('chatInput'),v=input.value.trim();if(!v)return;
ask(v);input.value='';input.focus()});
render();
