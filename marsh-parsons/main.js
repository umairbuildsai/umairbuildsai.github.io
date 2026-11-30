
(function () {
  "use strict";
  var PROPS = window.MP_PROPERTIES || [];
  var AREAS = window.MP_AREAS || [];
  var OFFICES = window.MP_OFFICES || [];
  var REGIONS = window.MP_REGIONS || [];
  var PHONE_MAIN = "020 8115 4286";
  var PHONE_VAL = "020 7368 4458";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function gbp(n) { return "£" + Number(n).toLocaleString("en-GB"); }
  function pcm(pw) { return Math.round(pw * 52 / 12); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }

  /* ---------------- saved properties ---------------- */
  function savedSet() {
    try { return new Set(JSON.parse(localStorage.getItem("mp_saved") || "[]")); }
    catch (e) { return new Set(); }
  }
  function saveSet(set) {
    try { localStorage.setItem("mp_saved", JSON.stringify(Array.from(set))); } catch (e) {}
  }
  function refreshSaveButtons() {
    var saved = savedSet();
    $$("[data-save]").forEach(function (b) {
      var on = saved.has(b.getAttribute("data-save"));
      b.classList.toggle("saved", on);
      b.textContent = on ? "Saved ✓" : "Save";
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-save]") : null;
    if (!b) return;
    var saved = savedSet();
    var id = b.getAttribute("data-save");
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    saveSet(saved); refreshSaveButtons();
  });

  /* ---------------- header: burger + chat buttons ---------------- */
  var burger = $("[data-burger]"), mobileMenu = $("#mobileMenu");
  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      var open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", function () { mobileMenu.hidden = true; });
    });
  }

  /* ---------------- chat agent ---------------- */
  var chatPanel = $("#chatPanel"), chatLog = $("#chatLog"), chatChips = $("#chatChips"),
      chatForm = $("#chatForm"), chatInput = $("#chatInput");
  var chat = { stage: "greet", intent: null, budget: null, area: null, beds: null,
               name: null, phone: null, propId: null, propName: null, opened: false };
  function chatOpen() {
    if (!chatPanel) return;
    chatPanel.hidden = false;
    if (!chat.opened) {
      chat.opened = true;
      botSay("Hello, I&rsquo;m M&amp;P Assistant — the Marsh &amp; Parsons demo assistant. "
        + "I can help you buy, rent, sell or let in London, answer questions about fees and the process, "
        + "and book a viewing. What are you looking for today?");
      setChips(["I want to buy", "I want to rent", "I want to sell", "I want to let", "Landlord fees"]);
    }
    if (chatInput) chatInput.focus();
  }
  function chatClose() { if (chatPanel) chatPanel.hidden = true; }
  $$("[data-chat-open]").forEach(function (b) { b.addEventListener("click", chatOpen); });
  var chatCloseBtn = $("#chatClose");
  if (chatCloseBtn) chatCloseBtn.addEventListener("click", chatClose);
  function addMsg(who, html) {
    if (!chatLog) return;
    var d = document.createElement("div");
    d.className = "msg " + who;
    d.innerHTML = html;
    chatLog.appendChild(d);
    chatLog.scrollTop = chatLog.scrollHeight;
  }
  function botSay(html) { addMsg("bot", html); }
  function userSay(text) { addMsg("user", esc(text)); }
  function setChips(list) {
    if (!chatChips) return;
    chatChips.innerHTML = "";
    list.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip-btn"; b.textContent = c;
      b.addEventListener("click", function () { handleUser(c); });
      chatChips.appendChild(b);
    });
  }
  function propLink(p) {
    var price = p.tenure === "rent" ? gbp(p.price) + " p/w (£" + pcm(p.price).toLocaleString("en-GB") + " pcm)"
                                    : gbp(p.price);
    var beds = p.beds ? p.beds + " bed · " : "";
    return '<a href="property.html?id=' + p.id + '">' + esc(p.name) + " — " + price + " · " + beds + esc(p.type) + "</a>";
  }
  function suggestProps() {
    var tenure = chat.intent === "rent" ? "rent" : (chat.intent === "new" ? "new" : "sale");
    var list = PROPS.filter(function (p) {
      if (p.tenure !== tenure) return false;
      if (chat.area && p.area.toLowerCase() !== chat.area.toLowerCase()) return false;
      if (chat.beds && !(p.beds && p.beds >= chat.beds)) return false;
      if (chat.budget) {
        if (tenure === "rent") { if (p.price > chat.budget) return false; }
        else if (p.price > chat.budget) return false;
      }
      return true;
    });
    if (!list.length) {
      botSay("I couldn&rsquo;t find a match for that combination in our sample listings. "
        + "Try a wider budget or a different area — or call us on " + PHONE_MAIN + " and a local expert will help.");
      setChips(["Widen my budget", "Browse all properties", "Talk to a human"]);
      return;
    }
    var top = list.slice(0, 3);
    var html = "Here are " + (list.length > 3 ? "some of " : "") + "the matching properties:<br>" +
      top.map(function (p) { return "• " + propLink(p); }).join("<br>");
    if (list.length > 3) html += "<br>…and " + (list.length - 3) + " more in the results.";
    html += "<br>Would you like to book a viewing for one of these? Just tell me the property name, or say “book a viewing”.";
    botSay(html);
    setChips(top.map(function (p) { return "Book a viewing: " + p.name; }).concat(["Browse all properties"]));
  }
  function askBudget() {
    var unit = chat.intent === "rent" ? " per week" : "";
    botSay("What is your budget" + unit + "? You can type a number, for example “£" +
      (chat.intent === "rent" ? "1,000 per week" : "1,000,000") + "”.");
    setChips(chat.intent === "rent" ? ["£500 per week", "£1,000 per week", "£2,000 per week"]
                                     : ["£500,000", "£1,000,000", "£3,000,000"]);
    chat.stage = "awaitBudget";
  }
  function handleUser(rawText) {
    var text = (rawText || "").trim();
    if (!text) return;
    userSay(text);
    var t = text.toLowerCase();

    if (chat.stage === "awaitName") {
      chat.name = text.replace(/^(my name is|i am|i'm|im)\s+/i, "").trim();
      chat.stage = "awaitPhone";
      botSay("Thank you, " + esc(chat.name) + ". What is the best phone number to reach you on?");
      setChips([]);
      return;
    }
    if (chat.stage === "awaitPhone") {
      var digits = text.replace(/\D/g, "");
      if (digits.length < 7) {
        botSay("That number looks too short — could you check it and type it again?");
        return;
      }
      chat.phone = text;
      chat.stage = "awaitTime";
      botSay("Thank you. Which day and time suit you for the viewing? For example, “Saturday morning” or “Tuesday at 2pm”.");
      setChips(["Saturday morning", "Saturday afternoon", "Weekday morning", "Weekday evening"]);
      return;
    }
    if (chat.stage === "awaitTime") {
      chat.stage = "done";
      var what = chat.propName ? " for " + esc(chat.propName) : "";
      botSay("Thank you, " + esc(chat.name || "") + ". Your viewing request" + what +
        " is noted for <strong>" + esc(text) + "</strong> — our expert local team will call " +
        esc(chat.phone || "") + " to confirm. If you need anything sooner, call " + PHONE_MAIN + ".<br>" +
        "<em>This is a demonstration — no booking is actually sent.</em>");
      setChips(["Browse all properties", "Request a valuation", "Talk to a human"]);
      return;
    }

    /* intent keywords */
    if (/\bpatrick\b/.test(t) || /\bhuman\b/.test(t) || /\breal person\b/.test(t) || /\bagent\b/.test(t)) {
      botSay("I&rsquo;m a demo assistant, not a person — I can&rsquo;t connect you to a human here. "
        + "To speak to a real person, call " + PHONE_MAIN + ", or use the contact form on our Contact page.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/book a viewing|viewing/.test(t)) {
      var m = t.match(/book a viewing:\s*(.+)/);
      if (m) {
        var found = PROPS.find(function (p) { return p.name.toLowerCase().indexOf(m[1].trim()) > -1; });
        if (found) { chat.propId = found.id; chat.propName = found.name; }
      }
      if (!chat.propName) {
        botSay("Of course — which property would you like to view? Tell me its name or area, or browse the listings and come back with a name.");
        setChips(["Browse all properties"]);
        chat.stage = "awaitProp";
        return;
      }
      chat.stage = "awaitName";
      botSay("Great — let&rsquo;s book a viewing for <strong>" + esc(chat.propName) + "</strong>. What is your name?");
      setChips([]);
      return;
    }
    if (chat.stage === "awaitProp") {
      var fp = PROPS.find(function (p) { return p.name.toLowerCase().indexOf(t) > -1 || t.indexOf(p.area.toLowerCase()) > -1; });
      if (fp) {
        chat.propId = fp.id; chat.propName = fp.name; chat.stage = "awaitName";
        botSay("Great — let&rsquo;s book a viewing for <strong>" + esc(fp.name) + "</strong>. What is your name?");
      } else {
        botSay("I couldn&rsquo;t find a property by that name in our sample listings. Try the exact street name, for example “Blomfield Road”.");
      }
      return;
    }
    if (/valuat/.test(t)) {
      botSay("A valuation is free. You can request one on our <a href=\"valuation.html\">valuation page</a> — it takes three steps: property details, your details, then confirmation. Or call the valuations line on " + PHONE_VAL + ".");
      setChips(["Request a valuation", "I want to sell", "I want to let"]);
      return;
    }
    if (/fee|commission|charge/.test(t)) {
      botSay("Our landlord fees are: Premium Management 18% (21.6% including VAT), Full Management 16% (19.2% including VAT), and Rent Management 11% (13.2% including VAT). The New Tenancy Administration Fee is £480, charged to the landlord. See the full list on our <a href=\"landlords.html#fees\">Landlords page</a>. Tenants pay no administration fees under the Tenant Fees Act 2019, except £50 for a change of occupancy.");
      setChips(["I want to let", "Browse properties to rent"]);
      return;
    }
    if (/tenan|how long|28 month|2\.5 year/.test(t)) {
      botSay("Our average tenancy length is 28 months. We also place 3,000+ new tenants every month, and the average rent increase at each renewal is 3.5%.");
      setChips(["Browse properties to rent", "I want to let"]);
      return;
    }
    if (/process|how.*sell|steps/.test(t)) {
      botSay("Selling with us has six steps: 1 Property Valuation, 2 Finding Buyers, 3 Property Promotion, 4 Viewings, 5 Negotiations, 6 Finalising. See the full guide on our <a href=\"selling.html#process\">Selling page</a>.");
      setChips(["Request a valuation", "I want to sell"]);
      return;
    }
    if (/contact|phone|number|call/.test(t)) {
      botSay("You can reach us on " + PHONE_MAIN + " (main), " + PHONE_VAL + " (valuations), or 020 7368 4830 (New Homes). Our customer care email is customercare@marshandparsons.co.uk.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/widen|browse all/.test(t)) {
      chat.budget = null;
      botSay("No problem — here is everything we have for that search:");
      suggestProps();
      return;
    }
    if (/^(hi|hello|hey|good morning|good afternoon)\b/.test(t)) {
      botSay("Hello! Are you looking to buy, rent, sell or let?");
      setChips(["I want to buy", "I want to rent", "I want to sell", "I want to let"]);
      return;
    }
    if (/thank/.test(t)) {
      botSay("You&rsquo;re welcome. Anything else I can help with?");
      setChips(["I want to buy", "I want to rent", "Request a valuation"]);
      return;
    }

    /* qualifying data in the message */
    var bedM = t.match(/(\d)\s*bed/);
    if (bedM) chat.beds = parseInt(bedM[1], 10);
    var areaM = AREAS.find(function (a) { return t.indexOf(a.toLowerCase()) > -1; });
    if (areaM) chat.area = areaM;
    var allNums = [];
    var numRe = /£?\s*([\d,]+)\s*(million|thousand|k\b|m\b)?/g, mm;
    while ((mm = numRe.exec(t)) !== null) {
      var n = parseFloat(mm[1].replace(/,/g, ""));
      if (/million/.test(mm[0])) n *= 1000000;
      else if (/thousand|k\b/.test(mm[0])) n *= 1000;
      else if (/m\b/.test(mm[0]) && n < 100) n *= 1000000;
      allNums.push(n);
    }
    if (!/book|viewing/.test(t)) {
      var best = allNums.filter(function (n) { return n >= 50; })
                        .sort(function (a, b) { return b - a; })[0];
      if (best) chat.budget = best;
    }
    if (/rent/.test(t)) chat.intent = "rent";
    else if (/new home|new build/.test(t)) chat.intent = "new";
    else if (/buy|purchase|for sale/.test(t)) chat.intent = "sale";
    else if (/sell/.test(t)) chat.intent = "sell";
    else if (/\blet\b|landlord/.test(t)) chat.intent = "let";

    if (chat.intent === "sell") {
      botSay("Selling is a great place to start. We aim to get the highest price in the quickest time — with 15 qualified buyers for every property and a 4.9 customer service rating. Would you like a free valuation? It takes three steps on our <a href=\"valuation.html\">valuation page</a>, or call " + PHONE_VAL + ".");
      setChips(["Request a valuation", "How does selling work?"]);
      return;
    }
    if (chat.intent === "let") {
      botSay("As a landlord, you get a fair, achievable rental assessment within 24 hours of our visit, and an average tenancy of 28 months. Our fees are 18% Premium, 16% Full or 11% Rent Management. Would you like a free rental valuation?");
      setChips(["Request a valuation", "Landlord fees"]);
      return;
    }
    if (chat.intent === "rent" || chat.intent === "sale" || chat.intent === "new") {
      if (chat.stage !== "awaitBudget" && !chat.budget) { askBudget(); return; }
      if (chat.stage === "awaitBudget" && !chat.budget) {
        botSay("I didn&rsquo;t catch a number there — could you type your budget as a number, for example “£" +
          (chat.intent === "rent" ? "1,000 per week" : "1,000,000") + "”?");
        return;
      }
      suggestProps();
      chat.stage = "suggest";
      return;
    }
    botSay("I can help you buy, rent, sell or let in London, answer questions about fees, the selling process or tenancies, and book a viewing. What would you like to do?");
    setChips(["I want to buy", "I want to rent", "I want to sell", "I want to let"]);
  }
  if (chatForm) {
    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = chatInput.value;
      chatInput.value = "";
      handleUser(v);
    });
  }

  /* ---------------- search ---------------- */
  var PRICE_HINTS = {
    sale: { min: "Min price (£)", max: "Max price (£)", minPh: "£100,000", maxPh: "£10,000,000" },
    new: { min: "Min price (£)", max: "Max price (£)", minPh: "£100,000", maxPh: "£10,000,000" },
    rent: { min: "Min price (£ per week)", max: "Max price (£ per week)", minPh: "£100", maxPh: "£3,000" }
  };
  function setTabLabels(form, tenure) {
    var hints = PRICE_HINTS[tenure] || PRICE_HINTS.sale;
    $$(".tab", form).forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tenure") === tenure);
    });
    var minL = $("[data-min-label]", form), maxL = $("[data-max-label]", form);
    if (minL) minL.textContent = hints.min;
    if (maxL) maxL.textContent = hints.max;
    var minI = form.querySelector('[name="min"]'), maxI = form.querySelector('[name="max"]');
    if (minI) minI.placeholder = hints.minPh;
    if (maxI) maxI.placeholder = hints.maxPh;
    form.setAttribute("data-tenure", tenure);
  }
  function formValues(form) {
    var fd = new FormData(form);
    return {
      tenure: form.getAttribute("data-tenure") || "sale",
      location: (fd.get("location") || "").toString().trim(),
      min: parseFloat(fd.get("min")) || null,
      max: parseFloat(fd.get("max")) || null,
      beds: parseInt(fd.get("beds"), 10) || null,
      type: (fd.get("type") || "").toString()
    };
  }
  function filterProps(vals, tenure) {
    return PROPS.filter(function (p) {
      if (p.tenure !== tenure) return false;
      if (vals.location) {
        var q = vals.location.toLowerCase();
        if ((p.name + " " + p.area + " " + p.region).toLowerCase().indexOf(q) === -1) return false;
      }
      if (vals.min != null && p.price < vals.min) return false;
      if (vals.max != null && p.price > vals.max) return false;
      if (vals.beds && !(p.beds && p.beds >= vals.beds)) return false;
      if (vals.type && p.type !== vals.type) return false;
      return true;
    });
  }
  function cardHTML(p) {
    var price = p.tenure === "rent"
      ? gbp(p.price) + ' p/w <span class="pcm">(£' + pcm(p.price).toLocaleString("en-GB") + " pcm)</span>"
      : gbp(p.price);
    var meta = [];
    if (p.beds) meta.push(p.beds + (p.beds === 1 ? " bed" : " beds"));
    if (p.baths) meta.push(p.baths + (p.baths === 1 ? " bath" : " baths"));
    if (p.receptions) meta.push(p.receptions + (p.receptions === 1 ? " reception" : " receptions"));
    if (p.sqft) meta.push(p.sqft.toLocaleString("en-GB") + " sq ft");
    meta.push(p.type);
    var tag = p.real
      ? '<span class="tag tag-real" title="Shown as listed on marshandparsons.co.uk on 30 November 2026">Listed 30 Nov 2026</span>'
      : '<span class="tag">Sample listing</span>';
    return '<article class="card"><a class="card-link" href="property.html?id=' + p.id + '">' +
      '<span class="card-img"><img src="' + esc(p.img) + '" alt="' + esc(p.alt) + '" loading="lazy">' + tag + "</span>" +
      '<span class="card-body"><span class="card-name">' + esc(p.name) + "</span>" +
      '<span class="card-price">' + price + "</span>" +
      '<span class="card-meta">' + esc(meta.join(" · ")) + "</span>" +
      '<span class="card-area">' + esc(p.area) + " · " + esc(p.region) + "</span></span></a>" +
      '<button class="save-btn" type="button" data-save="' + p.id + '" aria-label="Save ' + esc(p.name) + '">Save</button></article>';
  }
  function sortList(list, mode) {
    var l = list.slice();
    if (mode === "price-desc") l.sort(function (a, b) { return b.price - a.price; });
    else if (mode === "beds-desc") l.sort(function (a, b) { return (b.beds || 0) - (a.beds || 0); });
    else l.sort(function (a, b) { return a.price - b.price; });
    return l;
  }
  var resultsEl = $("#results"), countEl = $("#resultCount"), emptyEl = $("#emptyState"),
      sortEl = $("#fSort"), searchSection = $("[data-tenure].search-section, .search-section[data-tenure]");
  function currentTenure() {
    var sec = $(".search-section[data-tenure]");
    return sec ? sec.getAttribute("data-tenure") : "sale";
  }
  function renderResults() {
    if (!resultsEl) return;
    var form = $("#fSearch");
    var vals = formValues(form);
    var tenure = currentTenure();
    vals.tenure = tenure;
    var list = sortList(filterProps(vals, tenure), sortEl ? sortEl.value : "price-asc");
    var noun = tenure === "rent" ? "properties to rent in London"
             : tenure === "new" ? "new homes for sale in London" : "properties for sale in London";
    countEl.textContent = list.length + " " + noun;
    var emptyTitle = $("[data-empty-title]", emptyEl);
    if (emptyTitle) {
      emptyTitle.textContent = "0 PROPERTIES " + (tenure === "rent" ? "TO RENT" : tenure === "new" ? "NEW HOMES FOR SALE" : "FOR SALE") + " IN LONDON";
    }
    if (!list.length) {
      resultsEl.innerHTML = "";
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
      resultsEl.innerHTML = list.map(cardHTML).join("");
    }
    refreshSaveButtons();
  }
  $$("[data-search-form]").forEach(function (form) {
    var isHero = form.id === "heroSearch";
    setTabLabels(form, form.getAttribute("data-tenure") || "sale");
    $$(".tab", form).forEach(function (tab) {
      tab.addEventListener("click", function () {
        var tenure = tab.getAttribute("data-tenure");
        setTabLabels(form, tenure);
        if (!isHero) {
          var target = tenure === "rent" ? "rent.html" : tenure === "new" ? "new-homes.html" : "buy.html";
          var vals = formValues(form);
          var qs = new URLSearchParams();
          if (vals.location) qs.set("area", vals.location);
          if (vals.beds) qs.set("beds", vals.beds);
          if (vals.type) qs.set("type", vals.type);
          var q = qs.toString();
          window.location.href = target + (q ? "?" + q : "");
        }
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var vals = formValues(form);
      if (isHero) {
        var target = vals.tenure === "rent" ? "rent.html" : vals.tenure === "new" ? "new-homes.html" : "buy.html";
        var qs = new URLSearchParams();
        if (vals.location) qs.set("area", vals.location);
        if (vals.min != null) qs.set("min", vals.min);
        if (vals.max != null) qs.set("max", vals.max);
        if (vals.beds) qs.set("beds", vals.beds);
        if (vals.type) qs.set("type", vals.type);
        var q = qs.toString();
        window.location.href = target + (q ? "?" + q : "");
      } else {
        renderResults();
      }
    });
  });
  /* results page: read URL params into the form, then render */
  if (resultsEl) {
    var params = new URLSearchParams(window.location.search);
    var form = $("#fSearch");
    var tenure = currentTenure();
    setTabLabels(form, tenure);
    if (params.get("area")) form.querySelector('[name="location"]').value = params.get("area");
    if (params.get("min")) form.querySelector('[name="min"]').value = params.get("min");
    if (params.get("max")) form.querySelector('[name="max"]').value = params.get("max");
    if (params.get("beds")) form.querySelector('[name="beds"]').value = params.get("beds");
    if (params.get("type")) form.querySelector('[name="type"]').value = params.get("type");
    if (sortEl) sortEl.addEventListener("change", renderResults);
    $$("[data-clear-filters]").forEach(function (b) {
      b.addEventListener("click", function () {
        form.reset();
        setTabLabels(form, tenure);
        renderResults();
      });
    });
    renderResults();
  }

  /* ---------------- property detail ---------------- */
  var detailEl = $("#propertyDetail");
  if (detailEl) {
    var id = new URLSearchParams(window.location.search).get("id");
    var p = PROPS.find(function (x) { return x.id === id; });
    if (!p) {
      detailEl.innerHTML = '<h1>Property not found</h1><p>That property is no longer in our sample listings.</p>' +
        '<p><a class="btn btn-gold" href="buy.html">Browse properties for sale</a> ' +
        '<a class="btn btn-outline" href="rent.html">Browse properties to rent</a></p>';
    } else {
      var price = p.tenure === "rent"
        ? gbp(p.price) + " p/w (£" + pcm(p.price).toLocaleString("en-GB") + " pcm)"
        : gbp(p.price);
      var meta = [];
      if (p.beds) meta.push(p.beds + (p.beds === 1 ? " bedroom" : " bedrooms"));
      if (p.baths) meta.push(p.baths + (p.baths === 1 ? " bathroom" : " bathrooms"));
      if (p.receptions) meta.push(p.receptions + (p.receptions === 1 ? " reception room" : " reception rooms"));
      if (p.sqft) meta.push("approx. " + p.sqft.toLocaleString("en-GB") + " sq ft");
      var feats = (p.feats || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
      var note = p.real
        ? "Shown as listed on marshandparsons.co.uk on 30 November 2026 — prices and availability change daily."
        : "Sample listing — an illustrative example, not live stock.";
      var photoNote = p.photo_mp
        ? "Photograph: Marsh &amp; Parsons."
        : "Photograph: a representative London home.";
      var officePhone = (p.area === "Little Venice") ? "020 7993 3050" : PHONE_MAIN;
      var crumb = p.tenure === "rent"
        ? '<a href="rent.html">Rent</a>'
        : (p.type === "New home" ? '<a href="new-homes.html">New Homes</a>' : '<a href="buy.html">Buy</a>');
      detailEl.innerHTML =
        '<p class="crumbs">' + crumb + ' / ' + esc(p.area) + "</p>" +
        "<h1>" + esc(p.name) + "</h1>" +
        '<div class="detail-grid"><div class="detail-media"><img src="' + esc(p.img) + '" alt="' + esc(p.alt) + '">' +
        '<p class="photo-note">' + photoNote + "</p></div>" +
        '<div class="detail-info">' +
        (p.real ? '<span class="tag tag-real tag-static">Listed 30 Nov 2026</span>' : '<span class="tag tag-static">Sample listing</span>') +
        '<p class="detail-price">' + price + "</p>" +
        '<p class="detail-meta">' + esc(meta.join(" · ")) + " · " + esc(p.type) + "</p>" +
        "<p>" + esc(p.desc) + "</p>" +
        (feats ? '<ul class="ticks">' + feats + "</ul>" : "") +
        '<p class="listing-note">' + note + "</p>" +
        '<button class="save-btn detail-save" type="button" data-save="' + p.id + '">Save</button>' +
        '<p>Questions? Call <a href="tel:+442081154286">' + PHONE_MAIN + "</a>.</p></div></div>" +
        '<section class="booking" id="booking"><h2>Book a viewing</h2>' +
        '<form data-form="booking" action="' + "https://formsubmit.co/YOUR-EMAIL-HERE" + '" method="post" novalidate>' +
        '<!-- Replace YOUR-EMAIL-HERE in the form action with the agency\'s email before going live. -->' +
        '<div class="form-grid">' +
        '<div><label for="bk-first">First name *</label><input id="bk-first" name="first_name" type="text" required><p class="field-error" data-error-for="first_name" hidden></p></div>' +
        '<div><label for="bk-last">Last name *</label><input id="bk-last" name="last_name" type="text" required><p class="field-error" data-error-for="last_name" hidden></p></div>' +
        '<div><label for="bk-email">Email address *</label><input id="bk-email" name="email" type="email" required><p class="field-error" data-error-for="email" hidden></p></div>' +
        '<div><label for="bk-phone">Telephone number *</label><input id="bk-phone" name="phone" type="tel" required><p class="field-error" data-error-for="phone" hidden></p></div>' +
        '<div><label for="bk-day">Preferred day *</label><input id="bk-day" name="day" type="date" required><p class="field-error" data-error-for="day" hidden></p></div>' +
        '<div><label for="bk-time">Preferred time *</label><select id="bk-time" name="time" required><option value="">– Select –</option><option>Morning (AM)</option><option>Afternoon (PM)</option></select><p class="field-error" data-error-for="time" hidden></p></div>' +
        '<div class="full"><label for="bk-msg">Message (optional)</label><textarea id="bk-msg" name="message" rows="3"></textarea></div>' +
        "</div>" +
        '<button class="btn btn-gold" type="submit">Request viewing</button>' +
        '<p class="form-note" data-form-note hidden></p>' +
        '<div data-booking-done hidden><h3>Thank you</h3><p>We received your viewing request for <strong>' + esc(p.name) + '</strong>. Our expert local team will review your details and get back to you to arrange a viewing. If you need any more information call us on <a href="tel:+44' + officePhone.replace(/ /g, "").slice(1) + '">' + officePhone + "</a>.</p></div>" +
        "</form></section>";
      document.title = p.name + " | Marsh & Parsons";
      refreshSaveButtons();
      bindForm(detailEl.querySelector('[data-form="booking"]'), {
        done: function (form) {
          var done = $("[data-booking-done]", form);
          if (done) done.hidden = false;
          $$(".form-grid, .btn", form).forEach(function (el) { el.style.display = "none"; });
        }
      });
    }
  }

  /* ---------------- generic forms ---------------- */
  function showError(form, name, msg) {
    var el = $("[data-error-for='" + name + "']", form);
    if (el) { el.textContent = msg; el.hidden = false; }
    var field = form.querySelector('[name="' + name + '"]');
    if (field) { field.setAttribute("aria-invalid", "true"); field.classList.add("invalid"); }
  }
  function clearErrors(form) {
    $$("[data-error-for]", form).forEach(function (el) { el.hidden = true; el.textContent = ""; });
    $$(".invalid", form).forEach(function (f) { f.classList.remove("invalid"); f.removeAttribute("aria-invalid"); });
  }
  function validateForm(form) {
    clearErrors(form);
    var ok = true;
    var required = $$("[required]", form);
    required.forEach(function (f) {
      var name = f.getAttribute("name");
      var v = (f.value || "").trim();
      if (!v) { showError(form, name, "Please enter your " + name.replace(/_/g, " ") + "."); ok = false; return; }
      if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        showError(form, name, "Please enter a valid email address, for example name@example.com."); ok = false;
      }
      if (f.type === "tel" && v.replace(/\D/g, "").length < 7) {
        showError(form, name, "Please enter a valid telephone number."); ok = false;
      }
      if (f.type === "date" && isNaN(Date.parse(v))) {
        showError(form, name, "Please choose a date."); ok = false;
      }
    });
    return ok;
  }
  function bindForm(form, opts) {
    if (!form) return;
    opts = opts || {};
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(form)) return;
      var note = $("[data-form-note]", form);
      var action = form.getAttribute("action") || "";
      var isPlaceholder = action.indexOf("YOUR-EMAIL-HERE") !== -1;
      function done() {
        if (note) {
          note.textContent = isPlaceholder
            ? "Thank you — your request has been noted in this demonstration. No email is sent until the agency replaces the placeholder address in the form."
            : "Thank you — your message has been sent. Our expert local team will review your details and get back to you shortly.";
          note.hidden = false;
        }
        form.reset();
        if (opts.done) opts.done(form);
      }
      if (isPlaceholder) { done(); return; }
      var email = action.split("/").pop();
      var data = new FormData(form);
      fetch("https://formsubmit.co/ajax/" + encodeURIComponent(email), { method: "POST", body: data })
        .then(function () { done(); })
        .catch(function () {
          if (note) {
            note.textContent = "Sorry — something went wrong sending your message. Please call us on " + PHONE_MAIN + " instead.";
            note.hidden = false;
          }
        });
    });
  }
  $$("[data-form]").forEach(function (form) {
    if (form.getAttribute("data-form") === "valuation") return; /* wizard handles its own submit */
    if (form.getAttribute("data-form") === "booking") return; /* bound when the detail renders */
    bindForm(form);
  });

  /* ---------------- valuation wizard ---------------- */
  var valForm = $("#valForm");
  if (valForm) {
    var stepInd = $$("[data-step-ind]", valForm);
    function showStep(n) {
      $$("[data-step]", valForm).forEach(function (fs) { fs.hidden = fs.getAttribute("data-step") !== String(n); });
      stepInd.forEach(function (li) {
        li.classList.toggle("current", parseInt(li.getAttribute("data-step-ind"), 10) === n);
        li.classList.toggle("done", parseInt(li.getAttribute("data-step-ind"), 10) < n);
      });
      var cur = $("[data-step='" + n + "']", valForm);
      if (cur) { var first = cur.querySelector("input, select"); if (first) first.focus(); }
      window.scrollTo({ top: valForm.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
    }
    $$("[data-next]", valForm).forEach(function (b) {
      b.addEventListener("click", function () {
        var fs = b.closest("[data-step]");
        clearErrors(valForm);
        var ok = true;
        $$("[required]", fs).forEach(function (f) {
          if (!(f.value || "").trim()) {
            showError(valForm, f.getAttribute("name"), "Please enter your " + f.getAttribute("name").replace(/_/g, " ") + ".");
            ok = false;
          }
        });
        if (ok) showStep(2);
      });
    });
    $$("[data-back]", valForm).forEach(function (b) {
      b.addEventListener("click", function () { showStep(1); });
    });
    valForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(valForm)) return;
      var note = $("[data-form-note]", valForm);
      var isPlaceholder = (valForm.getAttribute("action") || "").indexOf("YOUR-EMAIL-HERE") !== -1;
      function finish() {
        showStep(3);
        if (note) {
          note.textContent = isPlaceholder
            ? "Demonstration: no email is sent until the agency replaces the placeholder address in the form."
            : "";
          note.hidden = !isPlaceholder;
        }
      }
      if (isPlaceholder) { finish(); return; }
      var email = valForm.getAttribute("action").split("/").pop();
      fetch("https://formsubmit.co/ajax/" + encodeURIComponent(email), { method: "POST", body: new FormData(valForm) })
        .then(finish)
        .catch(function () {
          if (note) { note.textContent = "Sorry — something went wrong. Please call us on " + PHONE_VAL + " instead."; note.hidden = false; }
        });
    });
  }

  /* ---------------- carousel ---------------- */
  $$("[data-carousel]").forEach(function (car) {
    var track = $("[data-car-track]", car);
    var prev = $("[data-car-prev]", car), next = $("[data-car-next]", car);
    var counter = $("[data-car-counter]", car.parentElement);
    var dotsWrap = $("[data-car-dots]", car.parentElement);
    var cards = $$(".card", track);
    var pages = Math.max(1, Math.ceil(cards.length / visibleCount()));
    function visibleCount() {
      var w = track.clientWidth;
      if (w < 640) return 1;
      if (w < 1024) return 2;
      return 3;
    }
    function pageWidth() { return track.clientWidth; }
    function currentPage() { return Math.round(track.scrollLeft / pageWidth()); }
    function buildDots() {
      pages = Math.max(1, Math.ceil(cards.length / visibleCount()));
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      for (var i = 0; i < pages; i++) {
        (function (i) {
          var d = document.createElement("button");
          d.type = "button"; d.className = "car-dot"; d.setAttribute("aria-label", "Go to page " + (i + 1));
          d.addEventListener("click", function () { track.scrollTo({ left: i * pageWidth(), behavior: "smooth" }); });
          dotsWrap.appendChild(d);
        })(i);
      }
    }
    function update() {
      var page = currentPage();
      if (counter) counter.textContent = (page + 1) + " / " + pages;
      if (prev) prev.disabled = page <= 0;
      if (next) next.disabled = page >= pages - 1;
      $$(".car-dot", dotsWrap || document).forEach(function (d, i) {
        d.classList.toggle("active", i === page);
      });
    }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -pageWidth(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: pageWidth(), behavior: "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", function () { buildDots(); update(); });
    buildDots(); update();
  });

  /* ---------------- disclosures ---------------- */
  $$("[data-disclosure]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var body = btn.parentElement.querySelector(".disc-body");
      var icon = btn.querySelector(".disc-icon");
      var open = body.hidden;
      body.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (icon) icon.textContent = open ? "−" : "+";
    });
  });

  /* ---------------- offices filter ---------------- */
  var officeFilter = $("#officeFilter");
  if (officeFilter) {
    officeFilter.addEventListener("change", function () {
      var v = officeFilter.value;
      $$(".office-card").forEach(function (c) {
        c.style.display = (v === "All regions" || c.getAttribute("data-region") === v) ? "" : "none";
      });
    });
  }

  /* ---------------- maps (Leaflet) ---------------- */
  $$("[data-map]").forEach(function (el) {
    var fallback = '<p class="map-fallback">Map unavailable — our three verified offices: '
      + 'Askew Road, 120 Askew Road, London W12 9BL · Bishop&rsquo;s Park, 333 Fulham Palace Road, London SW6 6TE · '
      + 'Little Venice, 35 Maida Vale, London W9 1TP. Call ' + PHONE_MAIN + '.</p>';
    if (typeof L === "undefined") { el.innerHTML = fallback; return; }
    try {
      var map = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView([51.5074, -0.1278], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      OFFICES.forEach(function (o) {
        var marker = L.marker([o.lat, o.lng], {
          icon: L.divIcon({ className: "mp-pin", html: "<span></span>", iconSize: [18, 18], iconAnchor: [9, 9] })
        }).addTo(map);
        marker.bindPopup("<strong>" + esc(o.name) + "</strong><br>" + esc(o.addr) +
          "<br>Sales: " + esc(o.sales) + "<br>Lettings: " + esc(o.lets));
        marker._mpName = o.name;
      });
      REGIONS.forEach(function (r) {
        L.marker([r.lat, r.lng], {
          icon: L.divIcon({ className: "mp-region", html: "<span>" + esc(r.name) + "</span>", iconSize: [0, 0] }),
          interactive: false
        }).addTo(map);
      });
      el._mpMap = map;
      /* "View on map" buttons scroll to the map and open the pin */
      $$("[data-office-pin]").forEach(function (b) {
        b.addEventListener("click", function () {
          var name = b.getAttribute("data-office-pin");
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          map.eachLayer(function (layer) {
            if (layer._mpName === name) {
              map.setView(layer.getLatLng(), 14);
              layer.openPopup();
            }
          });
        });
      });
    } catch (e) { el.innerHTML = fallback; }
  });

  /* ---------------- saved page ---------------- */
  var savedGrid = $("#savedGrid");
  if (savedGrid) {
    var saved = savedSet();
    var list = PROPS.filter(function (p) { return saved.has(p.id); });
    var empty = $("#savedEmpty");
    if (!list.length) { if (empty) empty.hidden = false; }
    else {
      savedGrid.innerHTML = list.map(cardHTML).join("");
      refreshSaveButtons();
    }
  }

  refreshSaveButtons();
})();
