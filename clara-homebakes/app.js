const PRODUCTS=[
{id:'choc-babka',name:'Original Chocolate Babka',price:3,img:'assets/babka.svg',desc:'Pillowy brioche with a tahini-chocolate filling.',tag:'The Bun Trio'},
{id:'sesame-babka',name:'Black Sesame Babka',price:3,img:'assets/black-sesame-babka.svg',desc:'Rich, nutty black sesame folded through buttery brioche.',tag:'The Bun Trio'},
{id:'gochujang',name:'Gochujang Garlic Cheese Roll',price:3,img:'assets/gochujang-roll.svg',desc:'Savoury brioche with cheese, garlic and Korean chilli paste.',tag:'The Bun Trio'},
{id:'miso',name:'Miso Chocolate Cookie',price:2.5,img:'assets/cookies.svg',desc:'Dark chocolate chips with miso — sweet, salty, umami. The best seller.',tag:'Best seller'},
{id:'biscoff',name:'Biscoff Cookie',price:2.5,img:'assets/biscoff-cookie.svg',desc:'Buttery spice cookie topped with Biscoff biscuit and salted caramel.',tag:'The Cookies'},
{id:'box',name:'The Baker Box',price:12.5,img:'assets/baker-box.svg',desc:'One of each — three buns and two cookies. Usually £14.',tag:'Bundle'}];
const cart={};
const grid=document.getElementById('products');
grid.innerHTML=PRODUCTS.filter(p=>p.id!=='box').map(p=>`<article class="card"><img src="${p.img}" alt="${p.name}" loading="lazy"><div class="pad"><span class="tag">${p.tag}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="price">£${p.price.toFixed(2)}</span><div class="qty"><button data-dec="${p.id}" aria-label="Remove one ${p.name}">−</button><strong id="q-${p.id}">0</strong><button data-inc="${p.id}" aria-label="Add one ${p.name}">+</button></div></div></article>`).join('');
function render(){let total=0,rows='';
for(const p of PRODUCTS){const q=cart[p.id]||0;const el=document.getElementById('q-'+p.id);if(el)el.textContent=q;
if(q){total+=q*p.price;rows+=`<div class="cart-row"><span>${q} × ${p.name}</span><b>£${(q*p.price).toFixed(2)}</b></div>`}}
document.getElementById('cartItems').innerHTML=rows||'<p class="empty">Nothing yet — add something from the menu above.</p>';
document.getElementById('total').textContent='£'+total.toFixed(2);return total}
document.addEventListener('click',e=>{const inc=e.target.dataset.inc,dec=e.target.dataset.dec,add=e.target.dataset.add;
if(inc)cart[inc]=(cart[inc]||0)+1;if(dec)cart[dec]=Math.max(0,(cart[dec]||0)-1);if(add)cart[add]=(cart[add]||0)+1;
if(inc||dec||add)render()});
const method=document.getElementById('method'),slot=document.getElementById('slot'),addr=document.getElementById('addrWrap');
function slots(){const d=method.value==='Delivery';
slot.innerHTML=(d?['Thursday delivery 11am–2pm']:['Thursday pickup 8–10am','Thursday pickup 5–8pm']).map(s=>`<option>${s}</option>`).join('');
addr.hidden=!d}
method.addEventListener('change',slots);slots();
document.getElementById('orderForm').addEventListener('submit',e=>{e.preventDefault();
const f=new FormData(e.target),err=document.getElementById('err'),total=render();
const items=PRODUCTS.filter(p=>cart[p.id]).map(p=>`${cart[p.id]} x ${p.name} (£${(cart[p.id]*p.price).toFixed(2)})`);
if(!items.length){err.textContent='Please add at least one bake from the menu.';return}
if(!f.get('name').trim()||!f.get('phone').trim()){err.textContent='Please add your name and phone number.';return}
if(method.value==='Delivery'&&!f.get('address').trim()){err.textContent='Please add your delivery address.';return}
err.textContent='';
const order={name:f.get('name'),phone:f.get('phone'),method:method.value,slot:slot.value,address:f.get('address')||'',notes:f.get('notes')||'',items,total:total.toFixed(2),at:new Date().toISOString()};
const list=JSON.parse(localStorage.getItem('claraOrders')||'[]');list.push(order);localStorage.setItem('claraOrders',JSON.stringify(list));
const msg=`Hello Clara! I'd like to order:%0A${items.map(encodeURIComponent).join('%0A')}%0ATotal: £${total.toFixed(2)}%0AName: ${encodeURIComponent(order.name)}%0APhone: ${encodeURIComponent(order.phone)}%0A${encodeURIComponent(order.method)} — ${encodeURIComponent(order.slot)}${order.address?'%0AAddress: '+encodeURIComponent(order.address):''}${order.notes?'%0ANotes: '+encodeURIComponent(order.notes):''}`;
window.open('https://wa.me/447356017870?text='+msg,'_blank')});
const burger=document.getElementById('burger'),nav=document.getElementById('nav');
burger.addEventListener('click',()=>{const open=nav.classList.toggle('open');burger.setAttribute('aria-expanded',open)});
const chat=document.getElementById('chat'),log=document.getElementById('chatLog');
document.getElementById('chatBtn').addEventListener('click',()=>chat.hidden=!chat.hidden);
document.getElementById('chatClose').addEventListener('click',()=>chat.hidden=true);
function answer(q){q=q.toLowerCase();
if(q.includes('price')||q.includes('cost')||q.includes('menu'))return 'This week: buns £3 each (chocolate babka, black sesame babka, gochujang garlic cheese roll), cookies £2.50 each (miso chocolate, Biscoff), and the Baker Box with one of each is £12.50.';
if(q.includes('deliver'))return 'Free delivery Thursday 11am–2pm to Surrey Quays, Canada Water and Rotherhithe.';
if(q.includes('pickup')||q.includes('collect')||q.includes('where'))return 'Pickup is in SE16 on Thursday, 8–10am or 5–8pm. The exact pickup point is confirmed with your order.';
if(q.includes('order')||q.includes('when'))return 'Pre-orders close Tuesday at 10pm for Thursday bakes. Add your bakes on this page and send the order — Clara confirms personally.';
if(q.includes('allerg')||q.includes('ingredient')||q.includes('gluten')||q.includes('vegan'))return 'For allergens and ingredients, please message Clara directly before ordering — bakes are made in a home kitchen. A flourless chocolate cake (GF) has appeared on recent menus.';
if(q.includes('pay'))return 'Payment details are sent when Clara confirms your order. Nothing is paid through this website.';
return 'I can help with the menu, prices, pickup and delivery. For anything else, message Clara on Instagram @clara.homebakes.'}
function ask(v){v=v.trim();if(!v)return;
const me=document.createElement('p');me.className='me';me.textContent=v;
const bot=document.createElement('p');bot.className='bot';bot.textContent=answer(v);
log.append(me,bot);log.scrollTop=log.scrollHeight}
document.querySelectorAll('.chat-chip').forEach(chip=>chip.addEventListener('click',()=>ask(chip.dataset.question||chip.textContent)));
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();
const input=document.getElementById('chatInput'),v=input.value.trim();if(!v)return;
ask(v);input.value='';input.focus()});
render();
