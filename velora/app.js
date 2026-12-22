const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const money=n=>"$"+n.toFixed(2).replace(/\.00$/,"");
const store={get(k,d){try{return JSON.parse(localStorage.getItem("vl_"+k))??d}catch(e){return d}},set(k,v){localStorage.setItem("vl_"+k,JSON.stringify(v))}};
let cart=store.get("cart",[]),wishlist=store.get("wishlist",[]),compare=store.get("compare",[]),recent=store.get("recent",[]),orders=store.get("orders",[]),bookings=store.get("bookings",[]);
let promo=store.get("promo",""),giftWrap=false,shipMethod="standard";
const byId=id=>PRODUCTS.find(p=>p.id===id);
const stars=r=>"★★★★★".slice(0,Math.round(r))+"☆☆☆☆☆".slice(0,5-Math.round(r));
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),2800)}
function save(){store.set("cart",cart);store.set("wishlist",wishlist);store.set("compare",compare);store.set("recent",recent);store.set("orders",orders);store.set("bookings",bookings);store.set("promo",promo);updateCounts()}
function updateCounts(){$("#cartCount").textContent=cart.reduce((s,l)=>s+l.qty,0);$("#wishCount").textContent=wishlist.length}
function imgTag(p,cls=""){return `<img class="${cls}" src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src=IM('img/1542291026-7eec264c27ff.jpg')">`}
function card(p,i=0){const inWish=wishlist.includes(p.id);return `<article class="card reveal" style="transition-delay:${(i%4)*70}ms">
<div class="ph">${p.badge?`<span class="badge ${p.badge==="Sale"?"sale":""}">${p.badge}</span>`:""}
<button class="wish ${inWish?"on":""}" data-wish="${p.id}" aria-label="Wishlist">${inWish?"♥":"♡"}</button>
<a href="#/product/${p.id}">${imgTag(p,"main")}<img class="alt" src="${p.img2}" alt="" loading="lazy" onerror="this.remove()"></a>
<div class="quick"><button data-quick="${p.id}">Quick Add — Choose Size</button></div></div>
<div class="info"><div class="sub">${p.cat} · ${p.line}</div><h3><a href="#/product/${p.id}">${p.name}</a></h3>
<div class="stars">${stars(p.rating)} <span style="color:#4d463d;letter-spacing:0">${p.rating} (${p.reviews})</span></div>
<div class="price" style="margin-top:6px">${p.was?`<s>${money(p.was)}</s>`:""}${money(p.price)}</div>
<div class="sub">${p.colors.join(" · ")}</div></div></article>`}
function bindCards(scope=document){scope.querySelectorAll("[data-wish]").forEach(b=>b.onclick=e=>{e.preventDefault();toggleWish(b.dataset.wish)});
scope.querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>quickAdd(b.dataset.quick))}
function toggleWish(id){if(wishlist.includes(id)){wishlist=wishlist.filter(x=>x!==id);toast("Removed from wishlist")}else{wishlist.push(id);toast("Saved to wishlist ♡")}save();render(false)}
function quickAdd(id){const p=byId(id);openModal(`<h2 class="disp" style="margin-bottom:6px">${p.name}</h2><p style="color:#4d463d">${money(p.price)} · ${p.fit}</p>
<p style="margin:18px 0 6px;font-weight:800">Select ${p.sizeLabel||"US size"}</p><div class="sizes">${p.sizes.map(s=>{const st=p.stock[s];return `<button class="size ${st==="out"?"out":""}" data-qs="${s}" ${st==="out"?"disabled":""}>${s}${st==="low"?'<span class="low">LOW</span>':""}</button>`}).join("")}</div>
<p style="color:#4d463d;font-size:13px;margin-top:10px">Colour: ${p.colors[0]} · <a href="#/product/${p.id}" data-close style="text-decoration:underline">Full details</a></p>`); 
$$("#modalBox [data-qs]").forEach(b=>b.onclick=()=>{addToCart(id,b.dataset.qs,p.colors[0],1);closeModal()})}
function addToCart(id,size,color,qty=1,flyImg=null){const key=l=>l.id===id&&String(l.size)===String(size)&&l.color===color;const ex=cart.find(key);
if(ex)ex.qty=Math.min(5,ex.qty+qty);else cart.push({id,size,color,qty});
if(cart.reduce((s,l)=>s+l.qty,0)>20){cart=cart.slice(0,20);toast("Cart limit is 20 items")}save();
const p=byId(id);toast(`Added ${p.name} (${size}) to cart`);
if(flyImg){const r=flyImg.getBoundingClientRect(),c=$("#cartBtn").getBoundingClientRect();const f=flyImg.cloneNode();f.className="fly";f.style.left=r.left+"px";f.style.top=r.top+"px";document.body.appendChild(f);
requestAnimationFrame(()=>{f.style.left=c.left+"px";f.style.top=c.top+"px";f.style.width="26px";f.style.height="20px";f.style.opacity=".3"});setTimeout(()=>f.remove(),800)}
setTimeout(openCart,flyImg?650:150)}
function openModal(html){$("#modalBox").innerHTML=`<button class="modal-x" data-close aria-label="Close">✕</button>`+html;$("#modal").classList.add("on");$("#overlay").classList.add("on");
$$("#modalBox [data-close]").forEach(b=>b.onclick=closeModal);$(".modal-x").focus()}
function closeModal(){$("#modal").classList.remove("on");$("#overlay").classList.remove("on")}
function openCart(){renderDrawer();$("#cartDrawer").classList.add("on");$("#overlay").classList.add("on")}
function closeAll(){$("#cartDrawer").classList.remove("on");$("#searchOverlay").classList.remove("on");$("#aiPanel").classList.remove("on");closeModal()}
$("#overlay").onclick=closeAll;$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});$$("[data-close]").forEach(b=>b.onclick=closeAll);
function lineItem(l,i){const p=byId(l.id);return `<div class="line-item">${imgTag(p)}<div style="flex:1"><h4><a href="#/product/${p.id}" data-close-link>${p.name}</a></h4>
<div class="meta">${l.color} · ${p.sizeLabel||"US"} ${l.size}</div><div class="price">${money(p.price*l.qty)}</div>
<div style="display:flex;gap:12px;align-items:center;margin-top:8px"><span class="qty" style="transform:scale(.82);transform-origin:left"><button data-dec="${i}">−</button><span>${l.qty}</span><button data-inc="${i}">+</button></span>
<button data-remove="${i}" style="background:none;border:0;text-decoration:underline">Remove</button>
<button data-save-later="${i}" style="background:none;border:0;text-decoration:underline">Save for later</button></div></div></div>`}
function bindLines(scope,rerender){scope.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{cart[+b.dataset.inc].qty=Math.min(5,cart[+b.dataset.inc].qty+1);save();rerender()});
scope.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dec;cart[i].qty--;if(cart[i].qty<1)cart.splice(i,1);save();rerender()});
scope.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.remove,1);save();rerender();toast("Removed from cart")});
scope.querySelectorAll("[data-save-later]").forEach(b=>b.onclick=()=>{const l=cart.splice(+b.dataset.saveLater,1)[0];if(!wishlist.includes(l.id))wishlist.push(l.id);save();rerender();toast("Saved to wishlist")});
scope.querySelectorAll("[data-close-link]").forEach(a=>a.onclick=closeAll)}
function totalsHtml(t){return `<div class="totals"><div><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
${t.discount?`<div style="color:#4d463d"><span>Discount (${promo.toUpperCase()})</span><span>−${money(t.discount)}</span></div>`:""}
<div><span>Shipping (${shipMethod})</span><span>${t.shipping===0?"FREE":money(t.shipping)}</span></div>
${t.gift?`<div><span>Gift wrap</span><span>${money(t.gift)}</span></div>`:""}
<div><span>Estimated tax (8%)</span><span>${money(t.tax)}</span></div>
<div class="grand"><span>Total</span><span>${money(t.total)}</span></div></div>`}
function renderDrawer(){const t=calcTotals(cart,promo,shipMethod,giftWrap);$("#drawerCount").textContent=cart.length?`(${cart.reduce((s,l)=>s+l.qty,0)})`:"";
if(!cart.length){$("#drawerBody").innerHTML=`<div class="empty"><div class="big">✦</div><h2 class="disp">Your cart is empty</h2><p style="color:#4d463d;margin-bottom:22px">Your next favourite pair is waiting.</p><a class="btn dark" href="#/shop" data-close-link>Shop All Shoes</a></div>`;$("#drawerFoot").innerHTML="";bindLines($("#drawerBody"),renderDrawer);return}
const away=Math.max(0,150-t.discounted);
$("#drawerBody").innerHTML=`<p style="font-weight:700;margin-bottom:8px">${away>0?`You're ${money(away)} away from FREE standard shipping`:" You've unlocked FREE standard shipping"}</p>
<div class="progress"><i style="width:${Math.min(100,t.discounted/150*100)}%"></i></div>
${cart.map(lineItem).join("")}
<h4 class="disp" style="margin:22px 0 10px">Complete your kit</h4>${PRODUCTS.filter(p=>p.cat==="Accessories"&&!cart.some(l=>l.id===p.id)).slice(0,2).map(p=>`<div class="line-item">${imgTag(p)}<div style="flex:1"><h4>${p.name}</h4><div class="price">${money(p.price)}</div></div><button class="btn" style="padding:10px 14px" data-quick="${p.id}">Add</button></div>`).join("")}`;
$("#drawerFoot").innerHTML=`${totalsHtml(t)}<a class="btn" href="#/checkout" data-close-link style="width:100%;justify-content:center;margin-top:14px">Checkout →</a>
<a href="#/cart" data-close-link style="display:block;text-align:center;margin-top:12px;text-decoration:underline;font-weight:700">View full cart</a>
<p style="text-align:center;color:#4d463d;font-size:12px;margin-top:10px">Simulated checkout · No real payment is taken</p>`;
bindLines($("#drawerBody"),renderDrawer);bindCards($("#drawerBody"));bindLines($("#drawerFoot"),renderDrawer)}
/* ---------- VIEWS ---------- */
function homeView(){const best=PRODUCTS.filter(p=>p.badge==="Bestseller").concat(PRODUCTS.filter(p=>p.rating>=4.9)).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4);
const fresh=PRODUCTS.filter(p=>p.badge==="New"||p.badge==="Limited").slice(0,4);
return `<section class="hero"><div class="hero-word" aria-hidden="true">Velora</div><div class="hero-in">
<div class="hero-copy"><div class="kicker">New Season · Stride Collection</div>
<h1><span class="line"><span>Find your</span></span><span class="line"><span><em>next</em> favourite</span></span></h1>
<p>Softly engineered sneakers for the run, the gym and every step between. Free standard shipping over $150 and 30-day returns on every pair.</p>
<div class="hero-cta"><a class="btn" href="#/shop">Shop All 22 Styles →</a><a class="btn ghost" href="#/booking">Book a Free Fitting</a></div>
<div class="hero-stats"><div><b data-count="22">0</b><span>Styles</span></div><div><b data-count="6">0</b><span>Collections</span></div><div><b>30-Day</b><span>Returns</span></div><div><b>$150+</b><span>Free Shipping</span></div></div></div>
<div class="hero-art"><div class="hero-arch"><img src="${IM('img/1595950653106-6c9ebd614d3a.jpg')}" alt="Velora white sneaker worn side profile"></div>
<a class="hero-float" href="#/product/stride-pro"><img src="${IM('img/1595950653106-6c9ebd614d3a.jpg')}" alt=""><span><small>Featured</small><b>Stride Pro</b><i>$179 · Shop now →</i></span></a>
<div class="hero-badge">Free returns · 30 days</div></div>
</div></section>
<div class="marquee"><div class="marquee-track">${"<span>Move Beyond Ordinary ✦</span><span>Free Shipping Over $150 ✦</span><span>30-Day Returns ✦</span><span>New: Stride Pro ✦</span>".repeat(4)}</div></div>
<section class="wrap"><div class="sec-head reveal"><h2>Shop by<br>Category</h2><p>Six collections, one goal: the right shoe for how you move. Every pair ships with free returns.</p></div>
<div class="cats">${[["Men","photo-1556906781-9a412961c28c"],["Women","photo-1552346154-21d32810aba3"],["Running","photo-1476480862126-209bfaa8edc8"],["Lifestyle","photo-1600185365483-26d7a4cc7519"],["Kids","photo-1460353581641-37baddab0fa2"],["Accessories","photo-1553062407-98eeb64c6a62"]].map(([c,im],i)=>`<a class="cat reveal" style="transition-delay:${i*80}ms" href="#/shop?cat=${c}"><img src="${IM('img/'+im.replace('photo-','')+'.jpg')}" alt="${c}" loading="lazy"><div><span>${PRODUCTS.filter(p=>p.cat===c).length} styles</span><h3>${c} →</h3></div></a>`).join("")}</div></section>
<section class="wrap" style="padding-top:10px"><div class="sec-head reveal"><h2>Bestsellers</h2><a class="btn dark" href="#/shop">View All →</a></div>
<div class="grid">${best.map(card).join("")}</div></section>
<section class="wrap"><div class="editorial reveal"><div class="ph"><img id="parallaxImg" src="${IM('img/1538805060514-97d9cc17730c.jpg')}" alt="Runner on track"></div>
<div class="tx"><div class="kicker">Stride Pro · Carbon Plate</div><h2>Built for<br>Personal Bests</h2>
<p>A carbon-infused propulsion plate, race-day foam and a locked-in fit. The Stride Pro is the shoe our fastest runners reach for when the clock matters.</p>
<div><a class="btn" href="#/product/stride-pro">Shop Stride Pro — $179</a></div></div></div></section>
<section class="wrap" style="padding-top:10px"><div class="sec-head reveal"><h2>New Arrivals</h2><p>Fresh colourways and limited drops. When they're gone, they're gone.</p></div>
<div class="grid">${fresh.map(card).join("")}</div></section>
<section class="wrap"><div class="sec-head reveal"><h2>Why VELORA</h2></div><div class="benefits">
${[["✦","Free Shipping $150+","Free standard shipping on orders over $150 after discounts. Express and priority available."],["↩","30-Day Returns","Run in them. If they're not right within 30 days, send them back for a full refund."],["◐","Free Fit Studio","Book a free 15-minute sizing session or 30-minute run consultation with our fit experts."],["✦","Fit Guide AI","Not sure on size or model? Our assistant answers from real product data, day or night."]].map(([i,t,d],x)=>`<div class="benefit reveal" style="transition-delay:${x*80}ms"><div class="ic">${i}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>
<section class="wrap" style="padding-top:10px"><div class="sec-head reveal"><h2>What Runners Say</h2><p>Sample reviews shown for this demonstration store.</p></div><div class="reviews">
${[["Maya R.","Marathoner · Sample review","The Pace Runner disappeared on my foot from mile one. Zero blisters through a full marathon build."],["Jordan T.","Gym + 10K · Sample review","Flux Trainers are stable for heavy squats and still comfortable for conditioning. One shoe, whole session."],["Priya S.","Daily walker · Sample review","City Walkers took me through 20,000-step days in London with no foot fatigue. Sizing was spot on."]].map(([n,s,t])=>`<div class="review reveal"><div class="stars">★★★★★</div><p>“${t}”</p><b>${n}</b><span>${s}</span></div>`).join("")}</div></section>
<section class="newsletter"><h2 class="reveal">Get 10% Off Your First Order</h2><p style="margin-top:12px">Join the list for drops, restocks and members-only offers. Use code <b>WELCOME10</b> today.</p>
<form id="newsForm"><input type="email" required placeholder="Your email address" aria-label="Email"><button class="btn dark" type="submit">Join →</button></form></section>`}

function shopView(q){const cat=q.get("cat")||"",sale=q.get("sale")==="1",search=(q.get("q")||"").toLowerCase();
return `<section class="wrap"><p style="color:#4d463d;font-size:13px;margin-bottom:14px"><a href="#/">Home</a> / Shop ${cat?"/ "+cat:""} ${sale?"/ Sale":""}</p>
<div class="sec-head"><h2>${sale?"Sale":cat||"All Shoes"}</h2><p id="resultCount"></p></div>
<div class="shop-layout"><aside class="filters"><h3 class="disp">Filters</h3>
<strong>Category</strong>${["Men","Women","Kids","Running","Lifestyle","Accessories"].map(c=>`<label><input type="checkbox" class="f-cat" value="${c}" ${cat===c?"checked":""}> ${c} (${PRODUCTS.filter(p=>p.cat===c).length})</label>`).join("")}
<hr><strong>Price</strong>${[["0-100","Under $100"],["100-140","$100 – $140"],["140-999","$140+"]].map(([v,l])=>`<label><input type="checkbox" class="f-price" value="${v}"> ${l}</label>`).join("")}
<hr><strong>Size (US)</strong><div class="sizes">${[6,7,8,9,10,11,12,13].map(s=>`<button class="size f-size" data-size="${s}" style="min-width:44px;padding:9px 6px">${s}</button>`).join("")}</div>
<hr><label><input type="checkbox" id="f-sale" ${sale?"checked":""}> On sale only</label>
<label><input type="checkbox" id="f-stock"> In stock (selected size)</label>
<hr><button class="btn dark" id="clearFilters" style="width:100%;justify-content:center">Clear All</button></aside>
<div><div class="toolbar"><input id="shopSearch" placeholder="Search within results…" value="${search}" style="flex:1;min-width:180px">
<select id="sortSel"><option value="featured">Sort: Featured</option><option value="new">Newest</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Top Rated</option><option value="reviews">Most Reviewed</option></select>
<button class="btn ghost" id="gridToggle" style="padding:11px 16px">☰ List</button></div>
<div class="chips" id="activeChips" style="margin-bottom:16px"></div>
<div class="grid" id="shopGrid" style="grid-template-columns:repeat(3,1fr)"></div>
<div id="shopEmpty"></div>
${recent.length?`<h3 class="disp" style="margin:44px 0 18px">Recently Viewed</h3><div class="grid">${recent.slice(0,4).map(id=>card(byId(id))).join("")}</div>`:""}
</div></div></section>`}
function initShop(){let sizeSel=null,listMode=false;
function apply(){const cats=$$(".f-cat:checked").map(x=>x.value),prices=$$(".f-price:checked").map(x=>x.value);
const term=$("#shopSearch").value.toLowerCase();let list=PRODUCTS.filter(p=>
(!cats.length||cats.includes(p.cat))&&(!prices.length||prices.some(v=>{const[a,b]=v.split("-").map(Number);return p.price>=a&&p.price<=b}))&&
(!$("#f-sale").checked||p.was)&&(!sizeSel||p.sizes.map(String).includes(String(sizeSel)))&&
(!$("#f-stock").checked||!sizeSel||p.stock[sizeSel]!=="out")&&
(!term||(p.name+" "+p.cat+" "+p.line+" "+p.tags.join(" ")).toLowerCase().includes(term)));
const s=$("#sortSel").value;if(s==="low")list.sort((a,b)=>a.price-b.price);if(s==="high")list.sort((a,b)=>b.price-a.price);
if(s==="rating")list.sort((a,b)=>b.rating-a.rating);if(s==="reviews")list.sort((a,b)=>b.reviews-a.reviews);
if(s==="new")list.sort((a,b)=>(b.badge==="New")-(a.badge==="New"));
$("#resultCount").textContent=list.length+" of "+PRODUCTS.length+" styles";
$("#shopGrid").style.gridTemplateColumns=listMode?"1fr":"";
$("#shopGrid").innerHTML=list.map(card).join("");bindCards($("#shopGrid"));observeReveals();
$("#shopEmpty").innerHTML=list.length?"":`<div class="empty"><div class="big">👟</div><h2 class="disp">No shoes match</h2><p style="color:#4d463d">Try removing a filter or two.</p></div>`;
const chips=[...cats,...(sizeSel?["Size "+sizeSel]:[]),...($("#f-sale").checked?["Sale"]:[])];
$("#activeChips").innerHTML=chips.map(c=>`<button class="chip" data-chip="${c}">${c} ✕</button>`).join("");
$$("#activeChips .chip").forEach(ch=>ch.onclick=()=>{const v=ch.dataset.chip;
$$(".f-cat").forEach(x=>{if(x.value===v)x.checked=false});if(v.startsWith("Size")){sizeSel=null;$$(".f-size").forEach(x=>x.classList.remove("on"))}
if(v==="Sale")$("#f-sale").checked=false;apply()})}
$$(".f-cat,.f-price").forEach(x=>x.onchange=apply);$("#f-sale").onchange=apply;$("#f-stock").onchange=apply;
$("#shopSearch").oninput=apply;$("#sortSel").onchange=apply;
$$(".f-size").forEach(b=>b.onclick=()=>{sizeSel=sizeSel===b.dataset.size?null:b.dataset.size;$$(".f-size").forEach(x=>x.classList.toggle("on",x.dataset.size===sizeSel));apply()});
$("#clearFilters").onclick=()=>{$$(".f-cat,.f-price").forEach(x=>x.checked=false);$("#f-sale").checked=false;$("#f-stock").checked=false;$("#shopSearch").value="";sizeSel=null;$$(".f-size").forEach(x=>x.classList.remove("on"));apply()};
$("#gridToggle").onclick=e=>{listMode=!listMode;e.target.textContent=listMode?"▦ Grid":"☰ List";apply()};
apply()}
function sizeGuideHtml(){return `<h2 class="disp" style="margin-bottom:16px">Size Guide</h2>
<table><tr><th>US Men</th><th>US Women</th><th>UK</th><th>EU</th><th>Foot (cm)</th></tr>
${[[7,8.5,6.5,40,25],[8,9.5,7.5,41,25.7],[9,10.5,8.5,42.5,26.5],[10,11.5,9.5,44,27.1],[11,"—",10.5,45,27.8],[12,"—",11.5,46,28.3],[13,"—",12.5,47.5,29]].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>
<p style="margin-top:16px;line-height:1.7;color:#3f3a33">Between sizes? For running shoes we recommend going half a size up. Kids sizes run 10C, 11C, 12C, 13C, 1Y, 2Y, 3Y. Still unsure — ask the Fit Guide AI or book a free fitting.</p>`}
function productView(id){const p=byId(id);if(!p)return notFound();
recent=[id,...recent.filter(x=>x!==id)].slice(0,8);save();
const related=PRODUCTS.filter(x=>x.id!==id&&(x.cat===p.cat||x.line===p.line)).slice(0,4);
const complete=PRODUCTS.filter(x=>x.cat==="Accessories").slice(0,3);
return `<section class="wrap"><p style="color:#4d463d;font-size:13px;margin-bottom:22px"><a href="#/">Home</a> / <a href="#/shop?cat=${p.cat}">${p.cat}</a> / ${p.name}</p>
<div class="pdp"><div class="gallery"><div class="main">${imgTag(p)}</div>
<div class="thumbs"><button class="on" data-thumb="${p.img}"><img src="${p.img}" alt=""></button><button data-thumb="${p.img2}"><img src="${p.img2}" alt="" onerror="this.parentElement.remove()"></button></div>
<p style="color:#4d463d;font-size:13px;margin-top:12px">Hover to zoom · SKU VL-${p.id.toUpperCase()}</p></div>
<div><div class="sub" style="color:#4d463d">${p.cat} · ${p.line} · ${p.family} family</div>
<h1 style="font-size:clamp(38px,5vw,58px);line-height:1;margin:8px 0">${p.name}</h1>
<div class="stars">${stars(p.rating)} <span style="color:#4d463d;letter-spacing:0">${p.rating} · ${p.reviews} sample reviews</span></div>
<p style="line-height:1.75;color:#3f3a33">${p.desc}</p>
<div class="price" style="font-size:30px;margin:18px 0 4px;font-family:Fraunces,serif;font-weight:500">${p.was?`<s>${money(p.was)}</s>`:""}${money(p.price)} ${p.was?`<span style="color:#4d463d;font-size:15px;font-family:Jost">Save ${money(p.was-p.price)}</span>`:""}</div>
<p style="margin:20px 0 4px;font-weight:800">Colour: <span id="colorName">${p.colors[0]}</span></p>
<div class="swatches">${p.colors.map((c,i)=>`<button class="swatch ${i===0?"on":""}" data-color="${c}">${c}</button>`).join("")}</div>
<p style="margin:14px 0 4px;font-weight:800">Select ${p.sizeLabel||"US size"} <button id="sizeGuideBtn" style="background:none;border:0;text-decoration:underline;font-weight:600;float:right">◐ Size guide</button></p>
<div class="sizes" id="pdpSizes">${p.sizes.map(s=>{const st=p.stock[s];return `<button class="size ${st==="out"?"out":""}" data-size="${s}" ${st==="out"?"disabled":""}>${s}${st==="low"?'<span class="low">LOW</span>':""}</button>`}).join("")}</div>
<p id="stockMsg" style="font-size:14px;color:#4d463d">Fit: <b>${p.fit}</b> · Select a size to check stock</p>
<p style="font-size:14px;margin:10px 0">✦ Order in the next <b>6 hrs</b> for dispatch today · Delivery estimate <b>${new Date(Date.now()+5*864e5).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}</b> (standard)</p>
<div class="pdp-actions">
<div class="qty qty-long"><button id="qDec" aria-label="Decrease quantity">−</button><span id="qVal">1</span><button id="qInc" aria-label="Increase quantity">+</button></div>
<div class="pdp-buy"><button class="btn" id="buyBtn">Buy Now</button><button class="btn" id="addBtn">Add to Cart</button></div>
<div class="pdp-icons"><button class="icon-only ${wishlist.includes(p.id)?"on":""}" id="wishBtn2" aria-label="Wishlist" title="Wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button><button class="icon-only ${compare.includes(p.id)?"on":""}" id="compareBtn" aria-label="Compare" title="Compare">⇄</button><button class="icon-only" id="shareBtn" aria-label="Share" title="Share">↗</button></div>
</div>
<div style="margin-top:30px">
${[["Shipping & Returns","Free standard shipping over $150 after discounts (otherwise $8). Express $18, Priority $28. 30-day returns for a full refund, even if worn."],
["Materials & Care","Engineered mesh upper, nitrogen-infused foam midsole, rubber outsole. Remove insoles, air dry, clean with the VELORA Care Kit."],
["Specifications",`Weight approx. 248g (US 9) · Drop 8mm · ${p.fit} · SKU VL-${p.id.toUpperCase()} · Designed by VELORA.`]].map(([t,b])=>`<div class="acc"><button>${t}<span>+</span></button><div class="body">${b}</div></div>`).join("")}
</div></div></div>
<section style="margin-top:70px"><div class="sec-head"><h2>Reviews</h2><p>Sample reviews for this demonstration store.</p></div>
<div class="reviews">${[["Alex M.","Verified sample","True to size and comfortable from the first run. Grip in the wet is excellent."],["Sam K.","Verified sample","Cushioning is soft without feeling unstable. Would buy again in another colour."],["Lee W.","Verified sample","Delivery was fast and the fit guide recommendation was spot on."]].map(([n,s,t])=>`<div class="review"><div class="stars">★★★★★</div><p>“${t}”</p><b>${n}</b><span>${s} · Size purchased: 9</span></div>`).join("")}</div>
<button class="btn dark" id="writeReview" style="margin-top:22px">Write a Review</button></section>
<section style="margin-top:70px"><div class="sec-head"><h2>Complete the Look</h2></div><div class="grid">${complete.map(card).join("")}</div></section>
<section style="margin-top:70px"><div class="sec-head"><h2>You May Also Like</h2></div><div class="grid">${related.map(card).join("")}</div></section>
</section>`}
function initProduct(id){const p=byId(id);if(!p)return;let size=null,color=p.colors[0],qty=1;
$$("[data-thumb]").forEach(b=>b.onclick=()=>{$$("[data-thumb]").forEach(x=>x.classList.remove("on"));b.classList.add("on");$(".gallery .main img").src=b.dataset.thumb});
$$("[data-color]").forEach(b=>b.onclick=()=>{color=b.dataset.color;$("#colorName").textContent=color;$$("[data-color]").forEach(x=>x.classList.toggle("on",x===b))});
$$("#pdpSizes .size").forEach(b=>b.onclick=()=>{size=b.dataset.size;$$("#pdpSizes .size").forEach(x=>x.classList.toggle("on",x===b));
$("#stockMsg").innerHTML=p.stock[size]==="low"?`<b style="color:#4d463d">Low stock</b> — only a few pairs left in ${p.sizeLabel||"US"} ${size}`:`<b style="color:#4d463d">In stock</b> — ready to dispatch in ${p.sizeLabel||"US"} ${size}`});
$("#qInc").onclick=()=>{qty=Math.min(5,qty+1);$("#qVal").textContent=qty};
$("#qDec").onclick=()=>{qty=Math.max(1,qty-1);$("#qVal").textContent=qty};
const need=()=>{if(!size){toast("Please select a size first");$("#pdpSizes").scrollIntoView({behavior:"smooth",block:"center"});return false}return true};
$("#addBtn").onclick=()=>{if(need())addToCart(id,size,color,qty,$(".gallery .main img"))};
$("#buyBtn").onclick=()=>{if(need()){addToCart(id,size,color,qty);closeAll();location.hash="#/checkout"}};
$("#wishBtn2").onclick=()=>toggleWish(id);
$("#compareBtn").onclick=()=>{if(compare.includes(id))compare=compare.filter(x=>x!==id);
else if(compare.length>=3){toast("Compare holds max 3 shoes — remove one first");return}
else compare.push(id);save();toast(compare.includes(id)?"Added to compare ⇄":"Removed from compare");render(false)};
$("#shareBtn").onclick=async()=>{const url=location.href;try{if(navigator.share)await navigator.share({title:p.name+" — VELORA",url});else{await navigator.clipboard.writeText(url);toast("Link copied to clipboard")}}catch(e){}};
$("#sizeGuideBtn").onclick=()=>openModal(sizeGuideHtml());
$("#writeReview").onclick=()=>openModal(`<h2 class="disp" style="margin-bottom:16px">Write a Review</h2><div class="field"><label>Your name</label><input id="rvName"></div><div class="field"><label>Rating</label><select id="rvStars"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div><div class="field"><label>Review</label><textarea id="rvText" rows="4"></textarea></div><button class="btn" id="rvSubmit">Submit Review</button><p style="color:#4d463d;font-size:12px;margin-top:12px">Demo store — reviews are not published to a server.</p>`);
document.addEventListener("click",e=>{if(e.target.id==="rvSubmit"){closeModal();toast("Thanks! Review received (demo)")}});
$$(".acc button").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"))}
function cartView(){const t=calcTotals(cart,promo,shipMethod,giftWrap);
if(!cart.length)return `<section class="wrap"><div class="empty"><div class="big">✦</div><h2 class="disp">Your cart is empty</h2><p style="color:#4d463d;margin-bottom:22px">Add a pair and it will show up here.</p><a class="btn" href="#/shop">Shop All Shoes →</a></div></section>`;
return `<section class="wrap"><p style="color:#4d463d;font-size:13px;margin-bottom:14px"><a href="#/">Home</a> / Cart</p>
<div class="sec-head"><h2>Your Cart</h2><p>${cart.reduce((s,l)=>s+l.qty,0)} item(s) · Free standard shipping over $150 after discounts</p></div>
<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:34px;align-items:start" class="cart-cols">
<div class="panel">${cart.map(lineItem).join("")}
<label style="display:flex;gap:10px;margin-top:18px;cursor:pointer"><input type="checkbox" id="giftWrap" ${giftWrap?"checked":""}> 🎁 Add gift wrap (+$5)</label></div>
<div class="panel"><h3 class="disp" style="margin-bottom:16px">Order Summary</h3>
<div style="display:flex;gap:0;margin-bottom:8px"><input id="promoInput" placeholder="Promo code (try WELCOME10)" value="${promo}" style="flex:1;padding:12px;border:1px solid #e8e2d8;border-radius:999px 0 0 999px;padding-left:18px;min-width:0"><button class="btn dark" id="promoApply" style="box-shadow:none">Apply</button></div>
<p id="promoMsg" style="font-size:13px;margin-bottom:14px">${promo&&PROMOS[promo.toUpperCase()]?`<span style="color:#4d463d">✓ ${promo.toUpperCase()} — ${PROMOS[promo.toUpperCase()].label}</span>`:"Codes: WELCOME10 · MOVE15 · FREESHIP · GEAR20"}</p>
<div class="field"><label>Shipping method</label><select id="shipSel">${Object.entries(SHIPPING).map(([k,v])=>`<option value="${k}" ${shipMethod===k?"selected":""}>${v.label} — ${money(v.price)}</option>`).join("")}</select></div>
${totalsHtml(t)}
<a class="btn" href="#/checkout" style="width:100%;justify-content:center;margin-top:16px">Proceed to Checkout →</a>
<a href="#/shop" style="display:block;text-align:center;margin-top:14px;text-decoration:underline;font-weight:700">Continue shopping</a></div></div></section>`}
function initCart(){bindLines(document,()=>render(false));
const gw=$("#giftWrap");if(gw)gw.onchange=()=>{giftWrap=gw.checked;render(false)};
const pa=$("#promoApply");if(pa)pa.onclick=()=>{const code=$("#promoInput").value.trim().toUpperCase();
if(PROMOS[code]){promo=code;toast("Promo applied: "+PROMOS[code].label)}else{promo="";toast("That code isn't valid — try WELCOME10")}save();render(false)};
const ss=$("#shipSel");if(ss)ss.onchange=()=>{shipMethod=ss.value;render(false)}}

let checkoutStep=1,checkoutData={};
function checkoutView(){if(!cart.length)return cartView();const t=calcTotals(cart,promo,shipMethod,giftWrap);
const steps=["Information","Delivery","Review"];
let body="";
if(checkoutStep===1)body=`<div class="two"><div class="field"><label>First name *</label><input id="co-first" value="${checkoutData.first||""}"><div class="err">Please enter your first name</div></div>
<div class="field"><label>Last name *</label><input id="co-last" value="${checkoutData.last||""}"><div class="err">Please enter your last name</div></div></div>
<div class="field"><label>Email *</label><input id="co-email" type="email" value="${checkoutData.email||""}" placeholder="you@example.com"><div class="err">Please enter a valid email</div></div>
<div class="field"><label>Phone</label><input id="co-phone" value="${checkoutData.phone||""}" placeholder="+1 555 000 1234"></div>
<button class="btn" id="coNext1" style="width:100%;justify-content:center">Continue to Delivery →</button>`;
if(checkoutStep===2)body=`<div class="field"><label>Address *</label><input id="co-addr" value="${checkoutData.addr||""}" placeholder="Street address"><div class="err">Please enter your address</div></div>
<div class="two"><div class="field"><label>City *</label><input id="co-city" value="${checkoutData.city||""}"><div class="err">Please enter your city</div></div>
<div class="field"><label>Postcode / ZIP *</label><input id="co-zip" value="${checkoutData.zip||""}"><div class="err">Please enter your postcode</div></div></div>
<div class="field"><label>Country</label><select id="co-country">${["United States","United Kingdom","Canada","Australia","Germany","UAE","Pakistan"].map(c=>`<option ${checkoutData.country===c?"selected":""}>${c}</option>`).join("")}</select></div>
<div class="field"><label>Delivery method</label><select id="co-ship">${Object.entries(SHIPPING).map(([k,v])=>`<option value="${k}" ${shipMethod===k?"selected":""}>${v.label} — ${money(v.price)}</option>`).join("")}</select></div>
<div style="display:flex;gap:12px"><button class="btn ghost" id="coBack2">← Back</button><button class="btn" id="coNext2" style="flex:1;justify-content:center">Review Order →</button></div>`;
if(checkoutStep===3)body=`<div class="panel" style="margin-bottom:18px"><b>${checkoutData.first} ${checkoutData.last}</b><br>${checkoutData.addr}, ${checkoutData.city} ${checkoutData.zip}, ${checkoutData.country}<br>${checkoutData.email}</div>
${cart.map(lineItem).join("")}
<p style="background:#faf8f4;border:1px solid #e8e2d8;border-radius:999px 0 0 999px;padding-left:18px;padding:14px;margin:18px 0;line-height:1.6">🔒 <b>Simulated checkout.</b> This is a portfolio demonstration store — no card details are collected and no payment is taken. Clicking below creates a demo order only.</p>
<div style="display:flex;gap:12px"><button class="btn ghost" id="coBack3">← Back</button><button class="btn" id="placeOrder" style="flex:1;justify-content:center">Place Demo Order — ${money(t.total)}</button></div>`;
return `<section class="wrap"><div class="sec-head"><h2>Checkout</h2><p>Simulated checkout · No real payment</p></div>
<div class="steps">${steps.map((s,i)=>`<span class="step ${checkoutStep===i+1?"on":""}">${i+1}. ${s}</span>`).join("")}</div>
<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:34px;align-items:start" class="cart-cols">
<div class="panel">${body}</div>
<div class="panel"><h3 class="disp" style="margin-bottom:14px">Summary</h3>${cart.map(l=>{const p=byId(l.id);return `<div class="line-item">${imgTag(p)}<div style="flex:1"><h4>${p.name}</h4><div class="meta">${l.color} · ${p.sizeLabel||"US"} ${l.size} × ${l.qty}</div></div><b>${money(p.price*l.qty)}</b></div>`}).join("")}${totalsHtml(t)}</div>
</div></section>`}
function validField(id,test){const el=$(id);if(!el)return true;const ok=test(el.value.trim());const err=el.parentElement.querySelector(".err");if(err)err.style.display=ok?"none":"block";el.style.borderColor=ok?"#2b2620":"#4d463d";return ok}
function initCheckout(){const n1=$("#coNext1");if(n1)n1.onclick=()=>{const ok=[validField("#co-first",v=>v.length>0),validField("#co-last",v=>v.length>0),validField("#co-email",v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))].every(Boolean);
if(!ok){toast("Please fix the highlighted fields");return}
Object.assign(checkoutData,{first:$("#co-first").value,last:$("#co-last").value,email:$("#co-email").value,phone:$("#co-phone").value});checkoutStep=2;render(false)};
const b2=$("#coBack2");if(b2)b2.onclick=()=>{checkoutStep=1;render(false)};
const n2=$("#coNext2");if(n2)n2.onclick=()=>{const ok=[validField("#co-addr",v=>v.length>3),validField("#co-city",v=>v.length>0),validField("#co-zip",v=>v.length>2)].every(Boolean);
if(!ok){toast("Please fix the highlighted fields");return}
Object.assign(checkoutData,{addr:$("#co-addr").value,city:$("#co-city").value,zip:$("#co-zip").value,country:$("#co-country").value});shipMethod=$("#co-ship").value;checkoutStep=3;render(false)};
const b3=$("#coBack3");if(b3)b3.onclick=()=>{checkoutStep=2;render(false)};
const po=$("#placeOrder");if(po)po.onclick=()=>{const t=calcTotals(cart,promo,shipMethod,giftWrap);
const order={ref:"VL-DEMO-"+new Date().getFullYear()+"-"+Math.floor(100000+Math.random()*900000),date:new Date().toISOString(),items:cart,total:t.total,ship:shipMethod,customer:checkoutData,status:1};
orders.unshift(order);cart=[];promo="";giftWrap=false;checkoutStep=1;save();location.hash="#/confirmation/"+order.ref}}
function confirmationView(ref){const o=orders.find(x=>x.ref===ref)||orders[0];
if(!o)return `<section class="wrap"><div class="empty"><h2 class="disp">No order found</h2><a class="btn" href="#/shop">Shop Shoes</a></div></section>`;
return `<section class="wrap" style="max-width:900px"><div style="text-align:center"><div style="font-size:70px"></div>
<h1 style="font-size:clamp(36px,6vw,60px)">Order Confirmed</h1>
<p style="margin:16px 0;line-height:1.7">Thank you, ${o.customer.first||"runner"}. Your demo order <b>${o.ref}</b> is confirmed.<br>
Payment status: <b>Not charged (simulated)</b> · Total ${money(o.total)} · ${new Date(o.date).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</p></div>
<div class="panel" style="margin:30px 0"><h3 class="disp" style="margin-bottom:12px">Items</h3>
${o.items.map(l=>{const p=byId(l.id);return `<div class="line-item">${imgTag(p)}<div style="flex:1"><h4>${p.name}</h4><div class="meta">${l.color} · ${p.sizeLabel||"US"} ${l.size} × ${l.qty}</div></div><b>${money(p.price*l.qty)}</b></div>`}).join("")}
<p style="margin-top:16px;color:#3f3a33;line-height:1.7">📧 Email preview: “Your VELORA order ${o.ref} is on its way…” (demo — no email was actually sent).<br>
Estimated delivery: <b>${new Date(Date.now()+5*864e5).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</b> via ${o.ship} shipping.</p></div>
<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap"><a class="btn" href="#/tracking?ref=${o.ref}">Track Order →</a><a class="btn dark" href="#/shop">Continue Shopping</a></div></section>`}
function trackingView(q){const ref=q.get("ref")||"";const o=orders.find(x=>x.ref.toLowerCase()===ref.toLowerCase());
const stages=["Placed","Processing","Packed","Shipped","Out for delivery","Delivered"];const cur=o?2:0;
return `<section class="wrap" style="max-width:900px"><div class="sec-head"><h2>Track Order</h2></div>
<div class="panel"><div style="display:flex;gap:0"><input id="trackInput" placeholder="Order reference e.g. VL-DEMO-2026-123456" value="${ref}" style="flex:1;padding:14px;border:1px solid #e8e2d8;border-radius:999px 0 0 999px;padding-left:18px;min-width:0"><button class="btn dark" id="trackBtn" style="box-shadow:none">Track</button></div>
${ref&&!o?`<p style="color:#4d463d;margin-top:16px">We couldn't find that reference. Check the number and try again${orders.length?` — your latest demo order is <b>${orders[0].ref}</b>`:""}.</p>`:""}
${o?`<h3 class="disp" style="margin:28px 0 4px">${o.ref}</h3><p style="color:#4d463d">Simulated tracking · Estimated delivery ${new Date(Date.now()+5*864e5).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</p>
<div class="timeline">${stages.map((s,i)=>`<div class="tl ${i<=cur?"done":""}"><i></i>${s}</div>`).join("")}</div>
${o.items.map(l=>{const p=byId(l.id);return `<div class="line-item">${imgTag(p)}<div style="flex:1"><h4>${p.name}</h4><div class="meta">${l.color} · ${p.sizeLabel||"US"} ${l.size} × ${l.qty}</div></div></div>`}).join("")}`:""}
</div></section>`}
function wishlistView(){return `<section class="wrap"><div class="sec-head"><h2>Wishlist</h2><p>${wishlist.length} saved item(s)</p></div>
${wishlist.length?`<div class="grid">${wishlist.map(id=>card(byId(id))).join("")}</div>`:`<div class="empty"><div class="big">♡</div><h2 class="disp">Nothing saved yet</h2><p style="color:#4d463d;margin-bottom:22px">Tap the heart on any shoe to save it here.</p><a class="btn" href="#/shop">Browse Shoes →</a></div>`}</section>`}
function compareView(){if(!compare.length)return `<section class="wrap"><div class="empty"><div class="big">⇄</div><h2 class="disp">Compare is empty</h2><p style="color:#4d463d;margin-bottom:22px">Add up to 3 shoes from their product pages.</p><a class="btn" href="#/shop">Browse Shoes →</a></div></section>`;
return `<section class="wrap"><div class="sec-head"><h2>Compare</h2><p>${compare.length} of 3</p></div><div class="compare-grid">
${compare.map(id=>{const p=byId(id);return `<div class="panel">${imgTag(p)}<h3 class="disp" style="margin:16px 0 6px">${p.name}</h3>
<table><tr><td>Price</td><td><b>${money(p.price)}</b>${p.was?` <s>${money(p.was)}</s>`:""}</td></tr>
<tr><td>Category</td><td>${p.cat} · ${p.line}</td></tr><tr><td>Rating</td><td>${stars(p.rating)} ${p.rating} (${p.reviews})</td></tr>
<tr><td>Fit</td><td>${p.fit}</td></tr><tr><td>Colours</td><td>${p.colors.join(", ")}</td></tr>
<tr><td>Sizes</td><td>${p.sizes.join(", ")}</td></tr></table>
<div style="display:flex;gap:10px;margin-top:16px"><button class="btn" data-quick="${p.id}" style="flex:1;justify-content:center">Add to Cart</button>
<button class="btn ghost" data-uncompare="${p.id}">Remove</button></div></div>`}).join("")}</div></section>`}
function accountView(){const user=store.get("user",null);
if(!user)return `<section class="wrap" style="max-width:560px"><div class="sec-head"><h2>My Account</h2></div><div class="panel">
<p style="color:#3f3a33;line-height:1.7;margin-bottom:20px">Demo account — your details stay in this browser only. No password is collected or stored.</p>
<div class="field"><label>Name</label><input id="accName" placeholder="Your name"></div>
<div class="field"><label>Email</label><input id="accEmail" type="email" placeholder="you@example.com"></div>
<button class="btn" id="accLogin" style="width:100%;justify-content:center">Sign In / Create Account</button></div></section>`;
return `<section class="wrap"><div class="sec-head"><h2>Hi, ${user.name}</h2><button class="btn ghost" id="accLogout">Sign Out</button></div>
<div class="kpis"><div class="kpi"><b>${orders.length}</b><span>Demo Orders</span></div><div class="kpi"><b>${wishlist.length}</b><span>Wishlist</span></div>
<div class="kpi"><b>${bookings.length}</b><span>Fit Bookings</span></div><div class="kpi"><b>${recent.length}</b><span>Recently Viewed</span></div></div>
<div class="panel"><h3 class="disp" style="margin-bottom:14px">Order History</h3>
${orders.length?`<table><tr><th>Reference</th><th>Date</th><th>Items</th><th>Total</th><th></th></tr>${orders.map(o=>`<tr><td><b>${o.ref}</b></td><td>${new Date(o.date).toLocaleDateString("en-GB")}</td><td>${o.items.reduce((s,l)=>s+l.qty,0)}</td><td>${money(o.total)}</td><td><a href="#/tracking?ref=${o.ref}" style="text-decoration:underline;font-weight:700">Track</a></td></tr>`).join("")}</table>`:"<p style='color:#4d463d'>No orders yet.</p>"}
<h3 class="disp" style="margin:28px 0 12px">Fit Studio Bookings</h3>
${bookings.length?bookings.map(b=>`<p style="padding:8px 0;border-bottom:1px solid #e3e0d8">📅 <b>${b.type}</b> — ${b.date} at ${b.time} (${b.ref})</p>`).join(""):"<p style='color:#4d463d'>No bookings yet. <a href='#/booking' style='text-decoration:underline'>Book a free fitting</a></p>"}
<h3 class="disp" style="margin:28px 0 12px">Account Details</h3><p>${user.name} · ${user.email}</p></div></section>`}
function bookingView(){const days=[...Array(7)].map((_,i)=>new Date(Date.now()+(i+1)*864e5));
return `<section class="wrap" style="max-width:860px"><p style="color:#4d463d;font-size:13px;margin-bottom:14px"><a href="#/">Home</a> / Fit Studio</p>
<div class="sec-head"><h2>Fit Studio</h2><p>Free sizing and run consultations with VELORA fit experts. Demo booking — saved in your browser.</p></div>
<div class="panel"><div class="field"><label>Session type</label><select id="bkType"><option>15-min Sizing Session — Free</option><option>30-min Running Consultation — Free</option><option>30-min Style Consultation — Free</option></select></div>
<div class="field"><label>Day</label><div class="sizes" id="bkDays">${days.map((d,i)=>`<button class="size ${i===0?"on":""}" data-day="${d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}" style="min-width:86px">${d.toLocaleDateString("en-GB",{weekday:"short"})}<br>${d.getDate()} ${d.toLocaleDateString("en-GB",{month:"short"})}</button>`).join("")}</div></div>
<div class="field"><label>Time</label><div class="sizes" id="bkTimes">${["10:00","11:30","13:00","14:30","16:00","17:30"].map((t,i)=>`<button class="size ${i===1?"on":""}" data-time="${t}">${t}</button>`).join("")}</div></div>
<div class="two"><div class="field"><label>Your name *</label><input id="bkName"><div class="err">Please enter your name</div></div>
<div class="field"><label>Email *</label><input id="bkEmail" type="email"><div class="err">Please enter a valid email</div></div></div>
<button class="btn" id="bkSubmit" style="width:100%;justify-content:center">Confirm Free Booking →</button>
<div id="bkDone"></div></div></section>`}
function initBooking(){let day=$("#bkDays .on").dataset.day,time=$("#bkTimes .on").dataset.time;
$$("#bkDays .size").forEach(b=>b.onclick=()=>{day=b.dataset.day;$$("#bkDays .size").forEach(x=>x.classList.toggle("on",x===b))});
$$("#bkTimes .size").forEach(b=>b.onclick=()=>{time=b.dataset.time;$$("#bkTimes .size").forEach(x=>x.classList.toggle("on",x===b))});
$("#bkSubmit").onclick=()=>{const ok=[validField("#bkName",v=>v.length>0),validField("#bkEmail",v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))].every(Boolean);if(!ok)return;
const b={ref:"FIT-"+Math.floor(10000+Math.random()*90000),type:$("#bkType").value,date:day,time,name:$("#bkName").value};
bookings.unshift(b);save();$("#bkDone").innerHTML=`<p style="background:#f3eee4;border:1px solid #e8e2d8;border-radius:999px 0 0 999px;padding-left:18px;padding:16px;margin-top:18px;line-height:1.7"> <b>Booked!</b> ${b.type} on <b>${b.date} at ${b.time}</b>. Reference <b>${b.ref}</b>. (Demo booking — no email sent.)</p>`;toast("Fit Studio booking confirmed")}}

function proseView(title,html){return `<section class="wrap"><p style="color:#4d463d;font-size:13px;margin-bottom:14px"><a href="#/">Home</a> / ${title}</p><h1 style="font-size:clamp(38px,6vw,64px);margin-bottom:26px">${title}</h1><div class="prose">${html}</div></section>`}
const PAGES={
about:()=>proseView("About VELORA",`<p><b>Move beyond ordinary.</b> VELORA designs premium sneakers for people who move — marathoners chasing personal bests, lifters who never skip leg day, and city walkers clocking 20,000 steps before lunch.</p>
<h2>Our Collections</h2><p>22 styles across Men, Women, Kids, Running, Lifestyle and Accessories. Every shoe is built around three promises: a fit that disappears on your foot, cushioning that lasts the full life of the shoe, and a look clean enough for anywhere.</p>
<h2>Fit First</h2><p>Wrong size is the number one reason shoes come back — so we built the free Fit Studio and the Fit Guide AI assistant to get your size right first time, backed by 30-day returns even if worn.</p>
<h2>About This Store</h2><p>VELORA is a fictional brand created as a portfolio e-commerce demonstration by <b>Umair Builds AI</b>. The catalogue, cart, checkout, tracking, booking, admin and AI assistant are fully working front-end experiences; checkout is simulated and no real orders or payments are processed.</p>`),
contact:()=>proseView("Contact Us",`<p>Questions about sizing, an order or a return? The Fit Guide AI (bottom right) answers instantly from real product data.</p>
<h2>Customer Care</h2><p>Email: support@velora.example<br>Hours: Mon–Fri, 9am–6pm<br>Response time: within one business day</p>
<h2>Fit Studio</h2><p>Book a free sizing or running consultation on the <a href="#/booking" style="text-decoration:underline">Fit Studio page</a>.</p>
<div class="panel" style="margin-top:26px"><div class="field"><label>Your email</label><input id="ctEmail" type="email"></div>
<div class="field"><label>Message</label><textarea id="ctMsg" rows="4"></textarea></div>
<button class="btn" onclick="toast('Message received — we reply within one business day (demo)')">Send Message</button></div>`),
faq:()=>{const faqs=[["How do VELORA sizes run?","Most styles run true to size. Stride running shoes run slightly small — if you're between sizes, go half a size up. Each product page shows its fit, and the size guide converts US/UK/EU/cm."],
["Is shipping free?","Standard shipping is free on orders over $150 after discounts, otherwise $8 (4–7 business days). Express is $18 and Priority is $28."],
["What is your returns policy?","30 days, even if worn, for a full refund. Start a return from your account or contact support with your order reference."],
["Which promo codes can I use?","WELCOME10 (10% off), MOVE15 (15% off full-price items), FREESHIP (free standard shipping) and GEAR20 (20% off accessories). One code per order."],
["How do I track my order?","Use the Track Order page with your order reference, e.g. VL-DEMO-2026-123456."],
["Can I change my size after ordering?","Contact support within 2 hours of ordering and we'll update it before dispatch. After dispatch, use the free 30-day exchange."],
["Are the shoes good for marathons?","Stride Max and Distance 01 are built for marathon training; Stride Pro is our carbon-plate race shoe."],
["Do you sell kids shoes?","Yes — the Juno range covers kids US 10C to 3Y with easy pull tabs and reinforced toes."],
["What is the Fit Studio?","Free 15-minute sizing or 30-minute running/style consultations with our fit experts, bookable online."],
["Is this a real store?","VELORA is a fictional brand built as a portfolio demonstration by Umair Builds AI. Checkout is simulated — no payment is taken."]];
return `<section class="wrap" style="max-width:900px"><div class="sec-head"><h2>FAQ</h2></div>
${faqs.map(([q,a])=>`<div class="acc"><button>${q}<span>+</span></button><div class="body">${a}</div></div>`).join("")}</section>`},
shipping:()=>proseView("Shipping",`<h2>Options & Prices</h2><p>Standard (4–7 business days): $8, <b>free over $150 after discounts</b>.<br>Express (2–3 business days): $18.<br>Priority (1–2 business days): $28.</p>
<h2>Dispatch</h2><p>Orders placed before 2pm dispatch the same business day. You'll get a tracking reference to follow your parcel on the <a href="#/tracking" style="text-decoration:underline">Track Order</a> page.</p>
<h2>Taxes</h2><p>An illustrative 8% tax is calculated at checkout on the discounted subtotal plus shipping.</p>`),
returns:()=>proseView("Returns & Exchanges",`<h2>30-Day Promise</h2><p>Run in them, train in them, live in them. If they're not right within 30 days, return them for a full refund — no questions, even if worn.</p>
<h2>How It Works</h2><p>1. Find your order reference (VL-DEMO-…). 2. Contact support or start from your account. 3. Print the prepaid label, drop the parcel, refund lands 3–5 business days after arrival.</p>
<h2>Size Exchanges</h2><p>Exchanges ship free both ways. If your size is out of stock, we'll refund instead.</p>`),
"size-guide":()=>`<section class="wrap" style="max-width:860px"><div class="sec-head"><h2>Size Guide</h2></div><div class="panel">${sizeGuideHtml()}
<h3 class="disp" style="margin:26px 0 12px">Kids (Juno)</h3><table><tr><th>Kids US</th><th>UK</th><th>EU</th><th>Foot (cm)</th></tr>
${[["10C","9.5","27.5",16.5],["12C","11.5","30",18.1],["13C","12.5","31",18.9],["1Y","13.5","32.5",19.8],["3Y","2.5","35",21.6]].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div></section>`,
privacy:()=>proseView("Privacy Policy",`<p>This demonstration store stores your cart, wishlist, compare list, demo orders and bookings only in your own browser (localStorage). Nothing is sent to a server, no analytics track you, and no payment details are ever collected.</p><h2>Your Data</h2><p>Clearing your browser storage removes everything. The demo account stores only the name and email you type, locally.</p>`),
terms:()=>proseView("Terms of Service",`<p>VELORA is a fictional brand and this website is a portfolio demonstration by Umair Builds AI. Products, prices, reviews and orders shown are illustrative. Checkout is simulated: no contract of sale is formed and no payment is taken.</p><h2>Promo Codes</h2><p>One code per order. MOVE15 applies to full-price items, GEAR20 to accessories, FREESHIP to standard shipping. Free standard shipping applies over $150 after discounts.</p>`)};
function adminView(tab="dashboard"){const revenue=orders.reduce((s,o)=>s+o.total,0);
const sampleOrders=[["VL-DEMO-2026-481920","Maya R.","Stride Pro ×1","$193.32","Shipped"],["VL-DEMO-2026-481877","Jordan T.","Pace Runner + Socks","$158.76","Packed"],["VL-DEMO-2026-481802","Priya S.","City Walker ×1","$117.72","Delivered"]];
let body="";
if(tab==="dashboard")body=`<div class="kpis"><div class="kpi"><b>${PRODUCTS.length}</b><span>Products Live</span></div>
<div class="kpi"><b>${orders.length+128}</b><span>Orders (sample + yours)</span></div>
<div class="kpi"><b>${money(revenue+18420)}</b><span>Revenue (sample)</span></div>
<div class="kpi"><b>${bookings.length+14}</b><span>Fit Bookings</span></div></div>
<div class="panel"><h3 class="disp" style="margin-bottom:16px">Sales — Last 7 Days (sample data)</h3>
<div style="display:flex;gap:10px;align-items:end;height:170px">${[42,58,51,73,66,92,84].map((v,i)=>`<div style="flex:1;text-align:center"><div style="height:${v*1.6}px;background:${i===5?"#efe9dd":"#2b2620"};border:1px solid #e8e2d8;border-radius:999px 0 0 999px;padding-left:18px;transition:height 1s"></div><small>${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small></div>`).join("")}</div></div>`;
if(tab==="products")body=`<div class="panel" style="overflow:auto"><table><tr><th>Product</th><th>Category</th><th>Price</th><th>Rating</th><th>Stock</th></tr>
${PRODUCTS.map(p=>`<tr><td><b>${p.name}</b><br><small>VL-${p.id.toUpperCase()}</small></td><td>${p.cat}</td><td>${money(p.price)}${p.was?` <s>${money(p.was)}</s>`:""}</td><td>${p.rating} (${p.reviews})</td><td>${Object.values(p.stock).includes("out")?"⚠ Some sizes out":Object.values(p.stock).includes("low")?"Low in places":"In stock"}</td></tr>`).join("")}</table></div>`;
if(tab==="orders")body=`<div class="panel" style="overflow:auto"><table><tr><th>Reference</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>
${orders.map(o=>`<tr><td><b>${o.ref}</b></td><td>${o.customer.first||""} ${o.customer.last||""}</td><td>${o.items.map(l=>byId(l.id).name+" ×"+l.qty).join(", ")}</td><td>${money(o.total)}</td><td>Processing</td></tr>`).join("")}
${sampleOrders.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>
<p style="color:#4d463d;font-size:13px;margin-top:14px">Your demo orders appear at the top. Rows below are sample data.</p></div>`;
if(tab==="bookings")body=`<div class="panel">${bookings.length?bookings.map(b=>`<p style="padding:10px 0;border-bottom:1px solid #e3e0d8">📅 <b>${b.type}</b> — ${b.name}, ${b.date} ${b.time} (${b.ref})</p>`).join(""):"<p style='color:#4d463d'>No bookings from this browser yet.</p>"}
<p style="color:#4d463d;font-size:13px;margin-top:14px">Sample: 14 upcoming Fit Studio sessions this week.</p></div>`;
if(tab==="discounts")body=`<div class="panel"><table><tr><th>Code</th><th>Offer</th><th>Status</th></tr>
${Object.entries(PROMOS).map(([k,v])=>`<tr><td><b>${k}</b></td><td>${v.label}</td><td>✅ Active</td></tr>`).join("")}</table></div>`;
if(tab==="customers")body=`<div class="panel" style="overflow:auto"><table><tr><th>Customer</th><th>Orders</th><th>Total Spent</th><th>Segment</th></tr>
${[["Maya R.",6,"$842","Marathoner"],["Jordan T.",4,"$511","Trainer"],["Priya S.",3,"$389","Walker"],["Alex M.",2,"$268","New"]].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>
<p style="color:#4d463d;font-size:13px;margin-top:14px">Sample customer data for demonstration.</p></div>`;
return `<section class="wrap"><div class="sec-head"><h2 class="admin-brand"><svg class="vmono" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#2b2620"/><path d="M8 9 L20 32 L32 9 L25.5 9 L20 20.5 L14.5 9 Z" fill="#f4f2ed"/><path d="M20 32 L32 9 L28.8 9 L20 26 Z" fill="#efe9dd"/></svg> VELORA Store Admin</h2><p>Simulated admin reading the same live catalogue. Sample data is labelled.</p></div>
<div class="tabs">${["dashboard","products","orders","bookings","customers","discounts"].map(t=>`<a class="tab ${tab===t?"on":""}" href="#/admin/${t}">${t}</a>`).join("")}</div>${body}</section>`}
function notFound(){return `<section class="wrap"><div class="empty"><div class="big">🧭</div><h1 style="font-size:clamp(40px,7vw,72px)">Lost Your Way?</h1>
<p style="color:#4d463d;margin:16px 0 26px">That page doesn't exist — but your next pair does.</p><a class="btn" href="#/shop">Shop All Shoes →</a></div></section>`}
/* ---------- ROUTER ---------- */
function observeReveals(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
$$(".reveal:not(.in)").forEach(el=>io.observe(el))}
function counters(){$$("[data-count]").forEach(el=>{const target=+el.dataset.count;let n=0;const iv=setInterval(()=>{n+=Math.ceil(target/24);if(n>=target){n=target;clearInterval(iv)}el.textContent=n},40)})}
function render(scroll=true){const hash=location.hash.replace(/^#/,"")||"/";const[path,qs]=hash.split("?");const q=new URLSearchParams(qs||"");
const seg=path.split("/").filter(Boolean);let html="",init=null;
if(!seg.length){html=homeView();init=()=>{counters();const nf=$("#newsForm");if(nf)nf.onsubmit=e=>{e.preventDefault();toast("Welcome to the list — code WELCOME10 is yours ");nf.reset()}}}
else if(seg[0]==="shop"){html=shopView(q);init=initShop}
else if(seg[0]==="product"){html=productView(seg[1]);init=()=>initProduct(seg[1])}
else if(seg[0]==="cart"){html=cartView();init=initCart}
else if(seg[0]==="checkout"){html=checkoutView();init=initCheckout}
else if(seg[0]==="confirmation")html=confirmationView(seg[1]);
else if(seg[0]==="tracking"){html=trackingView(q);init=()=>{$("#trackBtn").onclick=()=>location.hash="#/tracking?ref="+encodeURIComponent($("#trackInput").value.trim())}}
else if(seg[0]==="wishlist")html=wishlistView();
else if(seg[0]==="compare"){html=compareView();init=()=>$$("[data-uncompare]").forEach(b=>b.onclick=()=>{compare=compare.filter(x=>x!==b.dataset.uncompare);save();render(false)})}
else if(seg[0]==="account"){html=accountView();init=()=>{const l=$("#accLogin");if(l)l.onclick=()=>{const name=$("#accName").value.trim(),email=$("#accEmail").value.trim();
if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){toast("Enter your name and a valid email");return}
store.set("user",{name,email});toast("Welcome, "+name+" 👋");render(false)};
const o=$("#accLogout");if(o)o.onclick=()=>{localStorage.removeItem("vl_user");render(false)}}}
else if(seg[0]==="booking"){html=bookingView();init=initBooking}
else if(seg[0]==="admin")html=adminView(seg[1]||"dashboard");
else if(PAGES[seg[0]]){html=PAGES[seg[0]]();init=()=>$$(".acc button").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"))}
else html=notFound();
closeAll();$("#app").innerHTML=html;bindCards();if(init)init();observeReveals();updateCounts();
if(scroll)window.scrollTo({top:0,behavior:"instant"});
$("#mainNav").classList.remove("open")}
window.addEventListener("hashchange",()=>render(true));
/* header / chrome */
$("#cartBtn").onclick=openCart;$("#wishBtn").onclick=()=>location.hash="#/wishlist";
$("#accountBtn").onclick=()=>location.hash="#/account";
$("#burger").onclick=()=>$("#mainNav").classList.toggle("open");
window.addEventListener("scroll",()=>{$("#header").classList.toggle("scrolled",scrollY>10);
$("#backTop").classList.toggle("on",scrollY>700);
const pi=$("#parallaxImg");if(pi){const r=pi.parentElement.getBoundingClientRect();pi.style.transform=`scale(1.15) translateY(${Math.max(-40,Math.min(40,-r.top*.06))}px)`}});
$("#backTop").onclick=()=>scrollTo({top:0,behavior:"smooth"});
const announcements=["Free standard shipping over <b>$150</b> · 30-day easy returns","Code <b>WELCOME10</b> — 10% off your first order","New drop: <b>Stride Pro</b> carbon racer — $179","Free <b>Fit Studio</b> sizing sessions — book online"];
let annI=0;setInterval(()=>{annI=(annI+1)%announcements.length;$("#announce").innerHTML=announcements[annI]},5000);
if(!store.get("cookieOk",false))setTimeout(()=>$("#cookie").classList.add("on"),1200);
$("#cookieOk").onclick=()=>{store.set("cookieOk",true);$("#cookie").classList.remove("on")};
/* search */
$("#searchBtn").onclick=()=>{$("#searchOverlay").classList.add("on");setTimeout(()=>$("#searchInput").focus(),60);renderSearch("")};
function renderSearch(term){const pop=["running under $150","white sneakers","stride pro","kids","socks"];
$("#popularSearches").innerHTML=pop.map(p=>`<button class="pop-chip" data-pop="${p}">${p}</button>`).join("");
$$("#popularSearches [data-pop]").forEach(b=>b.onclick=()=>{$("#searchInput").value=b.dataset.pop;renderSearch(b.dataset.pop)});
let list=PRODUCTS;const t=term.toLowerCase();
if(t.includes("under")){const max=+t.replace(/\D/g,"")||150;list=list.filter(p=>p.price<=max&&p.line==="Running")}
else if(t)list=list.filter(p=>(p.name+" "+p.cat+" "+p.line+" "+p.tags.join(" ")+" "+p.colors.join(" ")).toLowerCase().includes(t));
$("#searchResults").innerHTML=list.slice(0,8).map(p=>`<a href="#/product/${p.id}" data-close-link>${imgTag(p)}<div style="flex:1"><b>${p.name}</b><div style="color:#4d463d;font-size:13px">${p.cat} · ${p.line} · ${stars(p.rating)} ${p.rating}</div></div><b>${money(p.price)}</b></a>`).join("")
||`<p style="color:#4d463d">No matches for “${term}”. Try “running” or “white”.</p>`;
$$("#searchResults [data-close-link]").forEach(a=>a.onclick=closeAll)}
$("#searchInput").addEventListener("input",e=>renderSearch(e.target.value.trim()));
$("#searchClear").onclick=()=>{$("#searchInput").value="";renderSearch("");$("#searchInput").focus()};
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll()});
/* ---------- AI FIT GUIDE ---------- */
const aiMsgs=$("#aiMsgs");let aiOpened=false;
const SUGGESTIONS=["Running shoes under $150","Help me pick a size","Compare Stride Pro vs Stride Max","White sneakers","Is size 10 in stock?","Shipping & returns","Book a fitting"];
function aiSay(html,me=false){const d=document.createElement("div");d.className="msg "+(me?"me":"bot");d.innerHTML=html;aiMsgs.appendChild(d);aiMsgs.scrollTop=aiMsgs.scrollHeight}
function miniCard(p){return `<a class="mini" href="#/product/${p.id}">${imgTag(p)}<span><b>${p.name}</b><br>${money(p.price)} · ${stars(p.rating)} ${p.rating}<br><small>${p.fit}</small></span></a>`}
function aiAnswer(raw){const t=raw.toLowerCase();
const priceMatch=t.match(/under\s*\$?(\d+)/);
if(priceMatch||(t.includes("running")&&t.includes("150"))){const max=priceMatch?+priceMatch[1]:150;
const list=PRODUCTS.filter(p=>p.line==="Running"&&p.price<=max).slice(0,3);
return list.length?`Here are my top running picks under $${max}, from the live catalogue:${list.map(miniCard).join("")}The Pace Runner ($129) is our bestseller for daily miles.`:`I don't have running shoes under $${max} right now — our entry running shoe is the Pace Runner at $129.`}
if(t.includes("compare")||(t.includes("stride pro")&&t.includes("max"))){const a=byId("stride-pro"),b=byId("stride-max");
return `<b>Stride Pro ($179)</b> — carbon plate, race-day speed, runs slightly small.<br><b>Stride Max ($199)</b> — maximum cushion for long runs and marathons, true to size.<br>Race day? Pro. Long slow miles? Max.${miniCard(a)}${miniCard(b)}`}
if(t.includes("size")||t.includes("fit"))return `Happy to help with sizing ◐ Most VELORA shoes run <b>true to size</b>; Stride racers run slightly small, so go half a size up if you're between sizes.<br><br>Tell me your usual size and what you'll use them for (running, gym, everyday), or check the <a href="#/size-guide" style="text-decoration:underline">size guide</a> for US/UK/EU conversion. Free 30-day returns cover you either way.`;
if(t.includes("white")){const list=PRODUCTS.filter(p=>p.tags.includes("white")).slice(0,3);return `Clean white options in stock right now:${list.map(miniCard).join("")}`}
if(t.includes("stock")||t.includes("size 10")){const list=PRODUCTS.filter(p=>p.sizes.map(String).includes("10")&&p.stock[10]!=="out").slice(0,3);
return `Yes — size US 10 is available in ${PRODUCTS.filter(p=>p.sizes.map(String).includes("10")&&p.stock[10]!=="out").length} styles, including:${list.map(miniCard).join("")}Tap a shoe to see live size stock.`}
if(t.includes("ship")||t.includes("deliver")||t.includes("return"))return `✦ Standard shipping is <b>$8</b>, free over <b>$150</b> after discounts (4–7 business days). Express $18, Priority $28.<br>↩ Returns are free within <b>30 days</b>, even if worn. Track any order on the <a href="#/tracking" style="text-decoration:underline">tracking page</a>.`;
if(t.includes("book")||t.includes("fitting")||t.includes("studio"))return `Our Fit Studio sessions are free: 15-min sizing or 30-min running/style consultation. <a href="#/booking" style="text-decoration:underline"><b>Book your slot here →</b></a>`;
if(t.includes("promo")||t.includes("discount")||t.includes("code"))return `Current codes: <b>WELCOME10</b> 10% off · <b>MOVE15</b> 15% off full-price · <b>FREESHIP</b> free standard shipping · <b>GEAR20</b> 20% off accessories. One per order.`;
if(t.includes("kid")){const list=PRODUCTS.filter(p=>p.cat==="Kids");return `Our Juno kids range (US 10C–3Y):${list.map(miniCard).join("")}`}
if(t.includes("gym")||t.includes("train")||t.includes("lift")){const list=PRODUCTS.filter(p=>p.line==="Training").slice(0,3);return `For training, stability matters most. My picks:${list.map(miniCard).join("")}`}
if(t.includes("hello")||t.includes("hi"))return `Hi! 👋 I'm the VELORA Fit Guide. Ask me for running shoes under a budget, size help, or a comparison between two models.`;
const found=PRODUCTS.filter(p=>t.includes(p.name.toLowerCase())||t.includes(p.family.toLowerCase()));
if(found.length)return `Here's what I found:${found.slice(0,3).map(miniCard).join("")}Tap through for sizes, colours and live stock.`;
return `I can help with product picks, sizing, stock, shipping, returns, promo codes and Fit Studio bookings. Try one of the suggestions below, or tell me: <i>what will you use the shoes for, and what's your budget?</i>`}
$("#aiBtn").onclick=()=>{const panel=$("#aiPanel");panel.classList.toggle("on");
if(panel.classList.contains("on")&&!aiOpened){aiOpened=true;
aiSay(`Hi, I'm the <b>VELORA Fit Guide</b> ✦ I answer from the live catalogue — 22 styles, real prices and stock. What are you looking for today?`);
$("#aiSugg").innerHTML=SUGGESTIONS.map(s=>`<button data-sugg="${s}">${s}</button>`).join("");
$$("#aiSugg [data-sugg]").forEach(b=>b.onclick=()=>{aiSay(b.dataset.sugg,true);setTimeout(()=>aiSay(aiAnswer(b.dataset.sugg)),450)})}};
$("#aiClose").onclick=()=>$("#aiPanel").classList.remove("on");
$("#aiForm").onsubmit=e=>{e.preventDefault();const v=$("#aiInput").value.trim();if(!v)return;$("#aiInput").value="";
aiSay(v.replace(/</g,"&lt;"),true);setTimeout(()=>aiSay(aiAnswer(v)),500)};
render(true);updateCounts();
