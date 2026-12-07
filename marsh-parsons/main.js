
(function () {
  "use strict";
  var PROPS = window.MP_PROPERTIES || [];
  var AREAS = window.MP_AREAS || [];
  var OFFICES = window.MP_OFFICES || [];
  var REGIONS = window.MP_REGIONS || [];
  var OFFICE_LIST = window.MP_OFFICE_LIST || [];
  var GUIDE_AREAS = window.MP_GUIDE_AREAS || [];
  function slugJS(s) { return String(s).toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  var PHONE_MAIN = "020 8115 4286";
  var PHONE_VAL = "020 8742 4182";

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
    if (chatFab) chatFab.hidden = true;
    if (!chat.opened) {
      chat.opened = true;
      botSay("Hello, I&rsquo;m M&amp;P Assistant. "
        + "I can help you buy, rent, sell or let in London, answer questions about fees and the process, "
        + "and book a viewing. What are you looking for today?");
      setChips(["I want to buy", "I want to rent", "I want to sell", "I want to let", "Landlord fees"]);
    }
    if (chatInput) chatInput.focus();
  }
  function chatClose() { if (chatPanel) chatPanel.hidden = true; if (chatFab) chatFab.hidden = false; }
  $$("[data-chat-open]").forEach(function (b) { b.addEventListener("click", chatOpen); });
  /* Floating chat launcher (bottom-right, all pages): injected so every page
     that loads main.js gets one; hides while the panel is open. */
  var chatFab = null;
  if (chatPanel) {
    chatFab = document.createElement("button");
    chatFab.type = "button";
    chatFab.className = "chat-fab";
    chatFab.setAttribute("data-chat-open", "");
    chatFab.setAttribute("aria-label", "Chat with M&P Assistant");
    chatFab.title = "Chat with M&P Assistant";
    chatFab.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    chatFab.addEventListener("click", chatOpen);
    document.body.appendChild(chatFab);
  }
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
      var label = (c && typeof c === "object") ? c.label : c;
      var value = (c && typeof c === "object") ? c.value : c;
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip-btn"; b.textContent = label;
      b.addEventListener("click", function () { handleUser(value, label); });
      chatChips.appendChild(b);
    });
  }
  function submitChatLead(fields) {
    var f = document.querySelector('form[action*="formsubmit.co"]');
    var action = f ? f.getAttribute("action") : "";
    if (!action || action.indexOf("YOUR-EMAIL-HERE") !== -1) return;
    var email = action.split("/").pop();
    var data = new FormData();
    data.append("name", fields.name || "");
    data.append("phone", fields.phone || "");
    data.append("preferred_time", fields.time || "");
    data.append("property", fields.property || "");
    data.append("_subject", "Viewing request via M&P Assistant");
    fetch("https://formsubmit.co/ajax/" + encodeURIComponent(email), { method: "POST", body: data }).catch(function () {});
  }
  function propPriceLabel(p) {
    return p.tenure === "rent" ? gbp(p.price) + " p/w (£" + pcm(p.price).toLocaleString("en-GB") + " pcm)"
                               : gbp(p.price);
  }
  /* Drop exact duplicates (same name + same price) so the user never sees two identical choices. */
  function dedupeProps(list) {
    var seen = {};
    return list.filter(function (p) {
      var k = p.name + "|" + propPriceLabel(p);
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }
  /* Clear the whole conversation and start fresh. */
  function resetChat() {
    chat.stage = "greet"; chat.intent = null; chat.budget = null; chat.area = null; chat.beds = null;
    chat.name = null; chat.phone = null; chat.propId = null; chat.propName = null;
    botSay("No problem — let&rsquo;s start fresh. Are you looking to buy, rent, sell or let?");
    setChips(["I want to buy", "I want to rent", "I want to sell", "I want to let"]);
  }
  function propLink(p) {
    var bits = [propPriceLabel(p)];
    if (p.beds) bits.push(p.beds + " bed");
    if (p.type && p.type !== "Property") bits.push(p.type);
    return '<a href="property.html?id=' + p.id + '">' + esc(p.name) + " — " + bits.join(" · ") + "</a>";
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
      botSay("I couldn&rsquo;t find a match for that combination in our listings. "
        + "Try a wider budget or a different area — or call us on " + PHONE_MAIN + " and a local expert will help.");
      setChips(["Widen my budget", "Browse all properties", "Talk to a human"]);
      return;
    }
    var top = dedupeProps(list).slice(0, 3);
    var html = "Here are " + (list.length > 3 ? "some of " : "") + "the matching properties:<br>" +
      top.map(function (p) { return "• " + propLink(p); }).join("<br>");
    if (list.length > 3) html += "<br>…and " + (list.length - 3) + " more in the results.";
    html += "<br>Would you like to book a viewing for one of these? Just tell me the property name, or say “book a viewing”.";
    botSay(html);
    setChips(top.map(function (p) {
      return { label: "Book a viewing: " + p.name + " — " + propPriceLabel(p), value: "book:" + p.id };
    }).concat(["Browse all properties"]));
  }
  function askBudget() {
    var unit = chat.intent === "rent" ? " per week" : "";
    botSay("What is your budget" + unit + "? You can type a number, for example “£" +
      (chat.intent === "rent" ? "1,000 per week" : "1,000,000") + "”.");
    setChips(chat.intent === "rent" ? ["£500 per week", "£1,000 per week", "£2,000 per week"]
                                     : ["£500,000", "£1,000,000", "£3,000,000"]);
    chat.stage = "awaitBudget";
  }
  function handleUser(rawText, displayText) {
    var text = (rawText || "").trim();
    if (!text) return;
    userSay(displayText || text);
    var t = text.toLowerCase();

    if (chat.stage === "awaitName") {
      if (/^(cancel|start over|restart)$/.test(t)) { resetChat(); return; }
      chat.name = text.replace(/^(my name is|i am|i'm|im)\s+/i, "").trim();
      chat.stage = "awaitPhone";
      botSay("Thank you, " + esc(chat.name) + ". What is the best phone number to reach you on?");
      setChips([]);
      return;
    }
    if (chat.stage === "awaitPhone") {
      if (/^(cancel|start over|restart)$/.test(t)) { resetChat(); return; }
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
      if (/^(cancel|start over|restart)$/.test(t)) { resetChat(); return; }
      chat.stage = "done";
      var what = chat.propName ? " for " + esc(chat.propName) : "";
      submitChatLead({ name: chat.name, phone: chat.phone, time: text, property: chat.propName || "" });
      botSay("Thank you, " + esc(chat.name || "") + ". Your viewing" + what +
        " is booked for <strong>" + esc(text) + "</strong> — our expert local team will call " +
        esc(chat.phone || "") + " to confirm the details. If you need anything sooner, call " + PHONE_MAIN + ".");
      setChips(["Browse all properties", "Request a valuation", "Talk to a human"]);
      /* The booking is finished — forget the property so a later "Book a viewing" asks which one. */
      chat.propId = null; chat.propName = null;
      return;
    }

    /* intent keywords */
    if (/\bpatrick\b/.test(t) || /\bhuman\b/.test(t) || /\breal person\b/.test(t) || /\bagent\b/.test(t)) {
      botSay("I can&rsquo;t connect you to a team member directly here. "
        + "To speak to a real person, call " + PHONE_MAIN + ", or use the contact form on our Contact page.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/^book:/.test(t)) {
      var bp = PROPS.find(function (p) { return p.id === t.slice(5); });
      if (bp) {
        chat.propId = bp.id;
        chat.propName = bp.name + " — " + propPriceLabel(bp);
        chat.stage = "awaitName";
        botSay("Great — let&rsquo;s book a viewing for <strong>" + esc(chat.propName) + "</strong>. What is your name?");
        setChips([]);
        return;
      }
    }
    if (/book a viewing|viewing/.test(t)) {
      /* A property named in this message (e.g. "book a viewing: Blomfield Road"). */
      var m = t.match(/book a viewing:\s*(.+)/);
      var named = m ? dedupeProps(PROPS.filter(function (p) { return p.name.toLowerCase().indexOf(m[1].trim()) > -1; })) : [];
      if (named.length > 1) {
        botSay("I found " + named.length + " properties matching that — which one would you like to view?");
        setChips(named.slice(0, 5).map(function (p) {
          return { label: p.name + " — " + propPriceLabel(p), value: "book:" + p.id };
        }));
        chat.stage = "awaitProp";
        return;
      }
      if (named.length === 1) {
        chat.propId = named[0].id; chat.propName = named[0].name + " — " + propPriceLabel(named[0]);
        chat.stage = "awaitName";
        botSay("Great — let&rsquo;s book a viewing for <strong>" + esc(chat.propName) + "</strong>. What is your name?");
        setChips([]);
        return;
      }
      /* No property in this message: always ask which one. Never silently reuse a
         property from an earlier search or a finished booking. */
      chat.propId = null; chat.propName = null;
      botSay("Of course — which property would you like to view? Tell me its name or area, or browse the listings and come back with a name.");
      setChips(["Browse all properties"]);
      chat.stage = "awaitProp";
      return;
    }
    if (chat.stage === "awaitProp") {
      if (/^(cancel|start over|restart)$/.test(t)) {
        resetChat();
        return;
      }
      if (/^(i want to (buy|rent|sell|let)|browse|talk to a human|hello|hi|help|valuation|fees)\b/.test(t)) {
        /* The user changed topic while we were waiting for a property name — let the
           normal intent handling below take over instead of treating it as a name. */
        chat.stage = "idle";
      } else {
        var fps = dedupeProps(PROPS.filter(function (p) { return p.name.toLowerCase().indexOf(t) > -1 || t.indexOf(p.area.toLowerCase()) > -1; }));
        if (fps.length > 1) {
          botSay("I found " + fps.length + " properties matching that — which one would you like to view?");
          setChips(fps.slice(0, 5).map(function (p) {
            return { label: p.name + " — " + propPriceLabel(p), value: "book:" + p.id };
          }));
        } else if (fps.length === 1) {
          chat.propId = fps[0].id; chat.propName = fps[0].name + " — " + propPriceLabel(fps[0]); chat.stage = "awaitName";
          botSay("Great — let&rsquo;s book a viewing for <strong>" + esc(chat.propName) + "</strong>. What is your name?");
          setChips([]);
        } else {
          botSay("I couldn&rsquo;t find a property by that name in our listings. Try the exact street name, for example “Blomfield Road” — or browse the full list.");
          setChips(["Browse all properties", "Start over"]);
        }
        return;
      }
    }
    if (/valuat/.test(t)) {
      botSay("A valuation is free. You can request one on our <a href=\"valuation.html\">valuation page</a> — a single form — or call the valuations line on " + PHONE_VAL + ".");
      setChips(["Request a valuation", "I want to sell", "I want to let"]);
      return;
    }
    if (/fee|commission|charge/.test(t)) {
      botSay("Our landlord fees are: Premium Management 18% (21.6% including VAT), Full Management 16% (19.2% including VAT), and Rent Management 11% (13.2% including VAT). The New Tenancy Administration Fee is £480, charged to the landlord. See the full list on our <a href=\"landlord-fees.html\">Landlord Fees page</a>. Tenants pay no administration fees under the Tenant Fees Act 2019, except £50 for a change of occupancy.");
      setChips(["I want to let", "Browse properties to rent"]);
      return;
    }
    if (/33 step|qualif.*tenant|tenant.*qualif/.test(t)) {
      botSay("We take 33 steps to qualify a tenant, including referencing and checks. See our <a href=\"letting-process.html\">letting process</a>.");
      setChips(["I want to let", "Landlord fees"]);
      return;
    }
    if (/^i want to let\b/.test(t)) {
      chat.intent = "let";
      botSay("As a landlord, you get a fair, achievable rental assessment within 24 hours of our visit, and an average tenancy of 28 months. Our fees are 18% Premium, 16% Full or 11% Rent Management. Would you like a free rental valuation?");
      setChips(["Request a valuation", "Landlord fees"]);
      return;
    }
    if (/^i want to rent\b/.test(t)) {
      chat.intent = "rent";
      askBudget();
      return;
    }
    if (/process|how.*sell|steps/.test(t)) {
      botSay("Selling with us has six steps: 1 Property Valuation, 2 Finding Buyers, 3 Property Promotion, 4 Viewings, 5 Negotiations, 6 Finalising. See the full guide on our <a href=\"selling-process.html\">Selling Process page</a>.");
      setChips(["Request a valuation", "I want to sell"]);
      return;
    }
    /* ---- knowledge base: history, offices, areas, services, fees ---- */
    if (/histor|1856|founded|william marsh|frederick parsons|rotary/.test(t)) {
      botSay("Marsh &amp; Parsons was founded in 1856, when William T Marsh set up the original firm, trading as William Marsh, from 197 Kensington High Street. Frederick Parsons joined as a partner in 1906, and the firm became Ernest Marsh &amp; Parsons. Today we have over 30 offices across London. Read the full story on our <a href=\"history.html\">history page</a>.");
      setChips(["Our offices", "Request a valuation"]);
      return;
    }
    if (/how many offices|number of offices/.test(t)) {
      botSay("We have over 30 offices across London. See them all on our <a href=\"offices.html\">offices page</a>, or ask me about a specific office by name.");
      setChips(["Our offices", "Browse all properties"]);
      return;
    }
    var officeHit = (!/buy|rent|sell|let/.test(t)) ? OFFICE_LIST.find(function (o) { return t.indexOf(o.name.toLowerCase()) > -1; }) : null;
    if (officeHit) {
      var oh = "<strong>" + esc(officeHit.name) + "</strong> — " + esc(officeHit.region) + ".";
      if (officeHit.addr) oh += "<br>" + esc(officeHit.addr);
      if (officeHit.sales) oh += "<br>Sales: " + esc(officeHit.sales);
      if (officeHit.lets) oh += "<br>Lettings: " + esc(officeHit.lets);
      if (!officeHit.addr) oh += "<br>For this office&rsquo;s address and phone numbers, please contact us.";
      oh += "<br><a href=\"office-" + slugJS(officeHit.name) + ".html\">View the " + esc(officeHit.name) + " office</a>";
      botSay(oh);
      setChips(["Request a valuation", "Our offices"]);
      return;
    }
    var areaHit = AREAS.find(function (a) { return t.indexOf(a.toLowerCase()) > -1; });
    if (areaHit && !/buy|rent|sell|let/.test(t)) {
      var guide = (typeof GUIDE_AREAS !== "undefined" && GUIDE_AREAS.indexOf(areaHit) > -1)
        ? "<a href=\"guide-" + slugJS(areaHit) + ".html\">" + esc(areaHit) + " area guide</a>"
        : "<a href=\"areas.html\">" + esc(areaHit) + "</a> — see our London area guides";
      botSay(esc(areaHit) + " is one of the London areas we cover. Read the " + guide + ", or ask me about properties there.");
      setChips(["Browse all properties", "Our offices"]);
      return;
    }
    if (/average tenancy|tenancy length|3000|3,000|new tenants|rent increase|99\.9|corporate tenant/.test(t)) {
      botSay("Our lettings facts: 3,000+ new tenants every month, an average tenancy of 28 months, an average rent increase of 3.5% at each renewal, 99.9% of rents collected on time, and over 5,000 corporate employees placed in London homes each year. See <a href=\"landlords.html\">Landlords</a>.");
      setChips(["I want to let", "Browse properties to rent"]);
      return;
    }
    if (/career|job|work for|vacanc/.test(t)) {
      botSay("We&rsquo;re looking for people with wonderful properties. Careers come with an uncapped salary, commission, incentives and tailored training. See <a href=\"careers.html\">Careers</a> and <a href=\"company-benefits.html\">Company benefits</a>.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/credential|accredit|rics|arla|redress|ombudsman|tds|deposit scheme|client money|cmp\b/.test(t)) {
      botSay("We&rsquo;re members of RICS, ARLA, Property Redress, The Property Ombudsman and The Tenant Deposit Scheme, with money protected under the RICS Client Money Protection Scheme. All deposits are held in respect of Assured Shorthold tenancies with The Tenant Deposit Scheme. See <a href=\"credentials.html\">Our credentials</a>.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/complain|feedback|unhappy|not happy/.test(t)) {
      botSay("I&rsquo;m sorry to hear that. Our complaint procedure is: 1) write to the Manager or Director of the office you dealt with; 2) if you&rsquo;re not satisfied, write to the Managing Director; 3) then The Property Redress Scheme. Full details and our Customer Relations team are on the <a href=\"feedback.html\">feedback page</a>.");
      setChips(["Talk to a human", "Browse all properties"]);
      return;
    }
    if (/portal|landlord portal|dashboard/.test(t)) {
      botSay("The Landlord Portal is the simple way to access all of your property and tenancy information, at dashboard.marshandparsons.co.uk. See the <a href=\"landlord-portal.html\">Landlord Portal Guide</a>.");
      setChips(["I want to let", "Landlord fees"]);
      return;
    }
    if (/blog|news|article/.test(t)) {
      botSay("Our <a href=\"blog.html\">blog</a> has the latest news and property trends — recent articles include the Renters&rsquo; Rights Act, our Landlord update winter 2026, and our new offices in London Bridge, Bloomsbury and Queen&rsquo;s Park.");
      setChips(["Browse all properties", "Request a valuation"]);
      return;
    }
    if (/stamp duty|sdlt/.test(t)) {
      botSay("Stamp duty depends on the price, whether you&rsquo;re a first-time buyer, and whether it&rsquo;s a second home. Rates change, so check the current figures on GOV.UK. Our <a href=\"stamp-duty.html\">Stamp Duty</a> guide explains who pays and who is exempt.");
      setChips(["I want to buy", "The Buying Process"]);
      return;
    }
    if (/shared ownership/.test(t)) {
      botSay("With Shared Ownership you buy a portion of a property — typically between 25% and 75% of its total value — and pay rent on the remaining share. In London the maximum household income is £90,000. See <a href=\"shared-ownership.html\">Shared Ownership</a>.");
      setChips(["I want to buy", "First-Time Buyers"]);
      return;
    }
    if (/lifetime isa|\blisa\b/.test(t)) {
      botSay("With a Lifetime ISA, the government contributes 25% of the yearly paid-in total, up to £1,000 per year. See <a href=\"lifetime-isa.html\">Lifetime ISA</a>.");
      setChips(["I want to buy", "First-Time Buyers"]);
      return;
    }
    if (/new home|new build|development/.test(t)) {
      botSay("We work with some of the best local and national property developers. See our <a href=\"new-homes.html\">new homes</a>, <a href=\"why-buy-a-new-build.html\">why buy a new build?</a>, and <a href=\"developments.html\">developments</a>.");
      setChips(["Browse all properties", "Request a valuation"]);
      return;
    }
    if (/land\b|investment|affordable housing|disposal|acquisition/.test(t)) {
      botSay("Our Land &amp; Investment team provides consultancy and agency services across the development lifecycle — see <a href=\"land-investment.html\">Land &amp; Investment</a>, <a href=\"affordable-housing.html\">Affordable Housing Consultancy</a>, <a href=\"disposal-acquisition.html\">Land Disposal and Acquisition</a> and <a href=\"development-consultancy.html\">Development Consultancy</a>.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/prime/.test(t)) {
      botSay("Our Prime Sales department handles the sale and acquisition of some of Prime London&rsquo;s most exclusive properties. See <a href=\"prime-sales.html\">Prime Sales</a>.");
      setChips(["Request a valuation", "I want to sell"]);
      return;
    }
    if (/\bepc\b|energy performance|gas safety|\bgsc\b/.test(t)) {
      botSay("Every property we list has full energy performance details. See our guide to <a href=\"improve-epc-rating.html\">improving your EPC rating</a>, or ask your local office for a property&rsquo;s EPC.");
      setChips(["Browse all properties", "I want to let"]);
      return;
    }
    if (/deposit/.test(t)) {
      botSay("The deposit is equal to 5 or 6 weeks&rsquo; rent. All deposits are held by a government-backed Tenancy Deposit Protection Scheme (TDS), and the landlord or letting agent must give you the TDS details within 30 days. See our <a href=\"renting-faqs.html\">Renting FAQs</a>.");
      setChips(["Browse properties to rent", "I want to let"]);
      return;
    }
    if (/referenc|right to rent/.test(t)) {
      botSay("Referencing checks your credit history, affordability and previous landlord history. The rule of thumb is a total monthly income of at least 2.5x the monthly rent, or savings equal to 2.5x the annual rent. You&rsquo;ll also need to pass Right to Rent checks. See our <a href=\"renting-faqs.html\">Renting FAQs</a>.");
      setChips(["Browse properties to rent", "I want to let"]);
      return;
    }
    if (/tenant fee/.test(t)) {
      botSay("In line with the Tenant Fees Act 2019, we do not charge administration fees to our tenants, except for a change of occupancy where the cost is £50 (£41+VAT). See <a href=\"tenant-fees.html\">Tenant Fees</a>.");
      setChips(["Browse properties to rent", "Renting FAQs"]);
      return;
    }
    if (/virtual/.test(t)) {
      botSay("You can book a free virtual valuation — AM or PM, at a time that suits you — on our <a href=\"virtual-valuation.html\">virtual valuation page</a>, or call the valuations line on " + PHONE_VAL + ".");
      setChips(["Request a valuation", "I want to sell"]);
      return;
    }
    if (/head office/.test(t)) {
      botSay("Our head office is Marsh &amp; Parsons, 80 Hammersmith Road, London W14 8UD — call 020 8846 2320. See the <a href=\"head-office.html\">head office page</a>.");
      setChips(["Our offices", "Request a valuation"]);
      return;
    }
    if (/relocat/.test(t)) {
      botSay("We operate one of London&rsquo;s largest Corporate &amp; Relocation Services departments, placing over 5,000 corporate employees in London homes each year — including people from Google, Microsoft and Amazon. See <a href=\"relocation.html\">Relocation</a>.");
      setChips(["I want to let", "Browse properties to rent"]);
      return;
    }
    if (/moving home|moving house/.test(t)) {
      botSay("See our <a href=\"moving-home.html\">Moving Home</a> tips, or ask me about buying, selling or renting.");
      setChips(["I want to buy", "I want to sell"]);
      return;
    }
    if (/mortgage/.test(t)) {
      botSay("Our <a href=\"mortgage-jargon-buster.html\">Mortgage wording explained</a> guide covers the terms you&rsquo;ll meet when buying. For advice on your own mortgage, speak to a mortgage adviser.");
      setChips(["I want to buy", "The Buying Process"]);
      return;
    }
    if (/award/.test(t)) {
      botSay("We&rsquo;re house proud — over 50 awards since 2009, including The Times &amp; The Sunday Times Estate Agency of the Year 2016. See <a href=\"awards.html\">Our awards</a>.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/open|hours|when.*close|when.*open/.test(t)) {
      botSay("I don&rsquo;t have office opening hours to share here — call us on " + PHONE_MAIN + " and the team will help, or use the contact form on our Contact page.");
      setChips(["Talk to a human", "Browse all properties"]);
      return;
    }
    if (/service|what.*do you do|what.*offer/.test(t)) {
      botSay("We help you buy, sell, rent and let in London, plus new homes, land &amp; investment, valuations and property management — with over 30 offices across the city. What would you like to do?");
      setChips(["I want to buy", "I want to rent", "I want to sell", "I want to let"]);
      return;
    }
    if (/contact|phone|number|call/.test(t)) {
      botSay("You can reach us on " + PHONE_MAIN + " (main), " + PHONE_VAL + " (valuations), or 020 7368 4830 (New Homes). Our customer care email is customercare@marshandparsons.co.uk.");
      setChips(["Request a valuation", "Browse all properties"]);
      return;
    }
    if (/browse all/.test(t)) {
      var bTenure = chat.intent === "rent" ? "rent" : (chat.intent === "new" ? "new" : "sale");
      var bTarget = bTenure === "rent" ? "rent.html" : bTenure === "new" ? "new-homes.html" : "buy.html";
      var bQs = new URLSearchParams();
      if (chat.area) bQs.set("area", chat.area);
      if (chat.budget) bQs.set("max", chat.budget);
      if (chat.beds) bQs.set("beds", chat.beds);
      var bQ = bQs.toString();
      botSay("Opening the full list of matching properties for you…");
      setChips([]);
      setTimeout(function () { window.location.href = bTarget + (bQ ? "?" + bQ : ""); }, 900);
      return;
    }
    if (/widen/.test(t)) {
      chat.budget = null;
      botSay("No problem — here are the results without a budget limit:");
      suggestProps();
      return;
    }
    if (/^(start over|restart|cancel)\b/.test(t)) {
      resetChat();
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
      var sellArea = chat.area ? " in " + esc(chat.area) : "";
      botSay("Selling" + sellArea + " is a great place to start. We aim to get the highest price in the quickest time — with 15 qualified buyers for every property and a 4.9 customer service rating. Would you like a free valuation? It&rsquo;s a single form on our <a href=\"valuation.html\">valuation page</a>, or call the valuations line on " + PHONE_VAL + ".");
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
    botSay("I don&rsquo;t know the answer to that — I can help with buying, renting, selling, letting, fees, offices and areas, and I can book a viewing. For anything else, call " + PHONE_MAIN + " or use the contact form. What would you like to do?");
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
    var tag = p.status === "sold"
      ? '<span class="tag tag--sold">SOLD</span>'
      : (p.status === "let" ? '<span class="tag tag--sold">LET</span>' : "");
    var imgHtml = p.img
      ? '<span class="card-img"><img src="' + esc(p.img) + '" alt="' + esc(p.alt) + '" loading="lazy">' + tag + "</span>"
      : '<span class="card-img card-img--nophoto">' + tag + '<span class="nophoto"><span class="nophoto-area">' + esc(p.area) + '</span><span class="nophoto-text">Photographs available on request</span></span></span>';
    return '<article class="card"><a class="card-link" href="property.html?id=' + p.id + '">' +
      imgHtml +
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
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", window.location.pathname);
        }
        renderResults();
      });
    });
    renderResults();
  }

  function regionCenter(p) {
    var r = REGIONS.find(function (x) { return x.name === p.region; });
    return r ? (r.lat + "," + r.lng) : "51.5074,-0.1278";
  }

  /* ---------------- results map toggle ---------------- */
  $$("[data-map-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var wrap = $("#resultsMapWrap");
      if (!wrap) return;
      wrap.hidden = !wrap.hidden;
      b.textContent = wrap.hidden ? "Map view" : "Hide map";
      var mapEl = $("#resultsMap");
      if (!wrap.hidden && mapEl && mapEl._mpMap) mapEl._mpMap.invalidateSize();
    });
  });

  /* ---------------- property detail ---------------- */
  var detailEl = $("#propertyDetail");
  if (detailEl) {
    var id = new URLSearchParams(window.location.search).get("id");
    var p = PROPS.find(function (x) { return x.id === id; });
    if (!p) {
      detailEl.innerHTML = '<h1>Property not found</h1><p>That property is no longer listed.</p>' +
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
      var officePhone = (p.area === "Little Venice") ? "020 7993 3050" : PHONE_MAIN;
      var crumb = p.tenure === "rent"
        ? '<a href="rent.html">Rent</a>'
        : (p.type === "New home" ? '<a href="new-homes.html">New Homes</a>' : '<a href="buy.html">Buy</a>');
      var photos = [];
      if (p.img) photos.push(p.img);
      (p.gallery || []).forEach(function (g) { if (photos.indexOf(g) === -1) photos.push(g); });
      var mediaHtml;
      if (!photos.length) {
        mediaHtml = '<div class="detail-media detail-media--nophoto"><p class="nophoto-area">' + esc(p.area) + '</p>' +
          '<p>Photographs of this home are available on request. Call us on <a href="tel:+442081154286">' + PHONE_MAIN + '</a> and our expert local team will help you.</p></div>';
      } else {
        mediaHtml = '<div class="detail-media"><img id="propMainImg" src="' + esc(photos[0]) + '" alt="' + esc(p.alt) + '">';
        if (photos.length > 1) {
          mediaHtml += '<div class="gallery-thumbs">' + photos.map(function (src, i) {
            return '<button type="button" class="gthumb' + (i === 0 ? " active" : "") + '" data-src="' + esc(src) + '" aria-label="View photo ' + (i + 1) + ' of ' + photos.length + '"><img src="' + esc(src) + '" alt=""></button>';
          }).join("") + "</div>";
        }
        mediaHtml += "</div>";
      }
      detailEl.innerHTML =
        '<p class="crumbs">' + crumb + ' / ' + esc(p.area) + "</p>" +
        "<h1>" + esc(p.name) + "</h1>" +
        (p.status === "sold" ? '<p><span class="tag tag--sold tag-static">SOLD</span></p>'
          : (p.status === "let" ? '<p><span class="tag tag--sold tag-static">LET</span></p>' : "")) +
        '<div class="detail-grid">' + mediaHtml +
        '<div class="detail-info">' +
        '<p class="detail-price">' + price + "</p>" +
        '<p class="detail-meta">' + esc(meta.join(" · ")) + " · " + esc(p.type) + "</p>" +
        "<p>" + esc(p.desc) + "</p>" +
        (feats ? '<ul class="ticks">' + feats + "</ul>" : "") +
        '<button class="save-btn detail-save" type="button" data-save="' + p.id + '">Save</button>' +
        '<section class="detail-sections"><h2>Energy Performance Certificate (EPC)</h2><p>EPC available on request — ask your local office.</p>' +
        '<h2>Floorplan</h2><p>Floorplan available on request — ask your local office.</p>' +
        '<h2>Map</h2><div class="map" id="propMap" data-map="property" data-map-center="' + regionCenter(p) + '" data-map-label="' + esc(p.area) + '" data-map-zoom="13" role="application" aria-label="Area map"></div>' +
        '<p class="map-note">Area map — the exact location of this property is available on request.</p></section>' +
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
      $$(".gthumb", detailEl).forEach(function (b) {
        b.addEventListener("click", function () {
          var m = $("#propMainImg");
          if (m) m.src = b.getAttribute("data-src");
          $$(".gthumb", detailEl).forEach(function (x) { x.classList.toggle("active", x === b); });
        });
      });
      bindForm(detailEl.querySelector('[data-form="booking"]'), {
        done: function (form, wasSent) {
          $$(".form-grid, .btn", form).forEach(function (el) { el.style.display = "none"; });
          if (wasSent) {
            var done = $("[data-booking-done]", form);
            if (done) done.hidden = false;
          }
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
      function done(wasSent) {
        if (note) {
          var confirmText = form.getAttribute("data-confirm");
          note.textContent = !wasSent
            ? "Thank you for getting in touch — please call us on " + PHONE_MAIN + " and our expert local team will help you straight away."
            : (confirmText || "Thank you — your message has been sent. Our expert local team will review your details and get back to you shortly.");
          note.hidden = false;
        }
        form.reset();
        if (opts.done) opts.done(form, wasSent);
      }
      if (isPlaceholder) { done(false); return; }
      var email = action.split("/").pop();
      var data = new FormData(form);
      fetch("https://formsubmit.co/ajax/" + encodeURIComponent(email), { method: "POST", body: data })
        .then(function () { done(true); })
        .catch(function () {
          if (note) {
            note.textContent = "Sorry — something went wrong sending your message. Please call us on " + PHONE_MAIN + " instead.";
            note.hidden = false;
          }
        });
    });
  }
  $$("[data-form]").forEach(function (form) {
    if (form.getAttribute("data-form") === "booking") return; /* bound when the detail renders */
    bindForm(form);
  });

  /* ---------------- address find (valuation forms) ---------------- */
  $$("[data-address-find]").forEach(function (b) {
    b.addEventListener("click", function () {
      var form = b.closest("form");
      if (!form) return;
      var search = form.querySelector('[name="address_search"]');
      var line1 = form.querySelector('[name="address_line1"]');
      if (search && line1 && search.value.trim()) { line1.value = search.value.trim(); }
      if (line1) line1.focus();
    });
  });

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
  var officeSearch = $("#officeSearch");
  function applyOfficeFilter() {
    var v = officeFilter ? officeFilter.value : "All regions";
    var q = officeSearch ? officeSearch.value.trim().toLowerCase() : "";
    $$(".office-card").forEach(function (c) {
      var okRegion = (v === "All regions" || c.getAttribute("data-region") === v);
      var okQ = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      c.style.display = (okRegion && okQ) ? "" : "none";
    });
  }
  if (officeFilter) officeFilter.addEventListener("change", applyOfficeFilter);
  if (officeSearch) officeSearch.addEventListener("input", applyOfficeFilter);

  /* ---------------- maps (Leaflet, self-hosted) ---------------- */
  var MAP_FALLBACK = '<p class="map-fallback">Map unavailable — our offices: '
    + 'Askew Road, 120 Askew Road, London W12 9BL · Bishop&rsquo;s Park, 333 Fulham Palace Road, London SW6 6TE · '
    + 'Little Venice, 35 Maida Vale, London W9 1TP. Call ' + PHONE_MAIN + '.</p>';
  function initMap(el) {
    if (typeof L === "undefined") { el.innerHTML = MAP_FALLBACK; return; }
    try {
      var centerAttr = el.getAttribute("data-map-center");
      var zoomAttr = parseInt(el.getAttribute("data-map-zoom"), 10) || 11;
      var view = centerAttr ? centerAttr.split(",").map(Number) : [51.5074, -0.1278];
      var map = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView(view, zoomAttr);
      var tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      });
      var tileErrors = 0, tilesNoteShown = false;
      tiles.on("tileerror", function () {
        tileErrors++;
        if (!tilesNoteShown && tileErrors >= 2) {
          tilesNoteShown = true;
          el.classList.add("tiles-off");
          var note = document.createElement("div");
          note.className = "map-tiles-note";
          note.textContent = "Map tiles unavailable — pins still show our office locations.";
          el.appendChild(note);
        }
      });
      tiles.addTo(map);
      if (el.getAttribute("data-map") === "property") {
        var label = el.getAttribute("data-map-label") || "This area";
        L.marker(view, {
          icon: L.divIcon({ className: "mp-pin", html: "<span></span>", iconSize: [18, 18], iconAnchor: [9, 9] })
        }).addTo(map).bindPopup("<strong>" + esc(label) + "</strong><br>Area map — the exact location of this property is available on request.");
        el._mpMap = map; return;
      }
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
    } catch (e) { if (window.console && console.error) { console.error("M&P map failed: " + (e && e.message ? e.message : e)); } el.innerHTML = MAP_FALLBACK; }
  }
  $$("[data-map]").forEach(function (el) {
    if (typeof L !== "undefined") { initMap(el); return; }
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (typeof L !== "undefined") { clearInterval(timer); initMap(el); }
      else if (tries >= 8) { clearInterval(timer); el.innerHTML = MAP_FALLBACK; }
    }, 250);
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
