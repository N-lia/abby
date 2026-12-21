/* ABBY milk-white store: routing, catalogue, cart, demo checkout. Ask ABBY lives in ask.js. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = n => "₦" + Math.round(n).toLocaleString("en-NG");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.ICONS[n] || ""}</svg>`;
const hydrate = (r = document) => $$("svg[data-i]", r).forEach(s => { s.outerHTML = icon(s.dataset.i, s.getAttribute("class") || "i"); });

const P = window.PRODUCTS, CATS = window.CATS, AREAS = window.AREAS, FREE = window.FREE_OVER;
const byId = id => P.find(p => p.id === id);
const ph = (p, extra = "", alt = "") => `<span class="ph ${p.fit} ${extra}"><img src="${p.img}" alt="${esc(alt)}" width="900" height="900" loading="lazy" decoding="async"></span>`;

/* ---------- state ---------- */
const store = { get(k, d) { try { const v = localStorage.getItem("abby-milk-" + k); return v ? JSON.parse(v) : d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem("abby-milk-" + k, JSON.stringify(v)) } catch (e) { } } };
let cart = store.get("cart", []).filter(l => byId(l.id));
let cmp = store.get("cmp", []).filter(byId);
let area = store.get("area", "Minna, Tunga"); if (!AREAS[area]) area = "Minna, Tunga";
const F = { cat: "", max: 0, inv: false, deal: false, sort: "pop", q: "" };
const UI = { tool: "parts", mo: 3, amt: 600000, apps: ["Fridge", "TV", "Two fans", "Six LED bulbs", "Wi-Fi router"] };
let lastRemoved = null;
const save = () => { store.set("cart", cart); store.set("cmp", cmp); store.set("area", area); counts(); tray(); };
const qtyAll = () => cart.reduce((a, l) => a + l.qty, 0);
function counts(bump) { const n = qtyAll(), c = $("#count"); c.textContent = n; c.classList.toggle("on", n > 0); $("#bag").setAttribute("aria-label", `Cart, ${n} ${n === 1 ? "item" : "items"}`); if (bump && !RM) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); } }
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return n === 0 ? "today" : n === 1 ? "tomorrow" : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); };
const eta = (a = area) => { const [x, y] = AREAS[a].d; return x === y ? day(x) : `${day(x)} or ${day(y)}`; };
const inMinna = a => a.startsWith("Minna");
const m3 = p => Math.ceil(p / 3), m6 = p => Math.ceil(p * 1.05 / 6);
const invOK = p => p.watts > 0 && p.watts <= 200;
const stockLine = p => p.stock <= 4 ? `<span class="low">Only ${p.stock} left in Minna</span>` : "In stock in Minna";

/* number tween */
const memo = {};
function tween(el) { const key = el.dataset.k, to = +el.dataset.v, fmt = el.dataset.f === "w" ? (v => Math.round(v).toLocaleString("en-NG") + " W") : el.dataset.f === "n" ? (v => Math.round(v).toLocaleString("en-NG")) : N; const from = memo[key]; memo[key] = to;
  if (RM || from === undefined || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), d = 360; cancelAnimationFrame(el._r); const st = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) el._r = requestAnimationFrame(st); }; el._r = requestAnimationFrame(st); }
const tw = (k, v, f = "") => `<span class="num" data-tw data-k="${k}" data-v="${v}" data-f="${f}">${f === "w" ? v.toLocaleString("en-NG") + " W" : f === "n" ? v.toLocaleString("en-NG") : N(v)}</span>`;
const runTweens = (r = document) => $$("[data-tw]", r).forEach(tween);

function seg(r = document) { $$(".seg", r).forEach(s => { const on = $("[aria-selected=true],[aria-checked=true]", s); let ind = $(".ind", s); if (!ind) { ind = document.createElement("span"); ind.className = "ind"; s.prepend(ind); } if (!on) return; ind.style.width = on.offsetWidth + "px"; ind.style.transform = `translateX(${on.offsetLeft}px)`; }); }
addEventListener("resize", () => seg());

/* ---------- parts ---------- */
const cmpBtn = p => `<button class="cmpt" data-cmp="${p.id}" aria-pressed="${cmp.includes(p.id)}" aria-label="Compare ${esc(p.n)}"><span class="bx">${icon("check")}</span><span class="cl">Compare</span></button>`;
const card = p => `<article class="card">
<div style="position:relative">${ph(p)}${p.w ? `<span class="badge num">Save ${N(p.w - p.p)}</span>` : ""}${cmpBtn(p)}</div>
<div class="cb"><span class="mono">${esc(CATS[p.c])}</span><h3><a href="#p-${p.id}">${esc(p.n)}</a></h3>
<p class="price"><b class="num">${N(p.p)}</b>${p.w ? `<s class="num">${N(p.w)}</s>` : ""}</p>
<p class="mo num">or ${N(m3(p.p))} a month for 3 months</p>
<div class="ca"><span class="mono">${esc(p.cap)}${p.watts ? ", " + p.watts.toLocaleString() + " W" : ""}</span><button class="btn sm shine" data-add="${p.id}" aria-label="Add ${esc(p.n)} to cart"><span>Add</span></button></div></div></article>`;

function toast(p, msg) { const t = $("#toast"); t.innerHTML = `${p ? ph(p) : ""}<span class="small" style="max-width:34ch">${msg}</span><a class="btn sm dark" href="#cart"><span>View cart</span></a>`; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3600); }
function fly(from) { if (RM || !from || !from.getBoundingClientRect) return Promise.resolve(); const a = from.getBoundingClientRect(), b = $("#bag").getBoundingClientRect(); if (!a.width) return Promise.resolve(); const d = document.createElement("div"); d.className = "flyer"; d.style.left = (a.left + a.width / 2 - 7) + "px"; d.style.top = (a.top + a.height / 2 - 7) + "px"; document.body.appendChild(d);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  return d.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(.9)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: .3 }], { duration: 540, easing: "cubic-bezier(.4,0,.2,1)" }).finished.then(() => d.remove()); }
function add(id, opt = {}, from) { const p = byId(id); if (!p) return null; const qty = Math.max(1, Math.min(9, Math.round(opt.qty || 1))); const l = cart.find(x => x.id === id); if (l) { l.qty = Math.min(9, l.qty + qty); if (opt.plan) l.plan = opt.plan; if (opt.inst !== undefined) l.inst = opt.inst; } else cart.push({ id, qty, inst: !!opt.inst, plan: opt.plan || "now" });
  store.set("cart", cart); fly(from).then(() => { counts(true); tray(); if (route() === "cart" || route() === "checkout") render(true); }); return p; }
function removeId(id) { const i = cart.findIndex(l => l.id === id); if (i < 0) return false; lastRemoved = { l: cart[i], i }; cart.splice(i, 1); save(); if (["cart", "checkout"].includes(route())) render(true); return true; }
async function quickAdd(btn) { const id = btn.dataset.add, p = byId(id); if (btn.disabled) return; btn.disabled = true; btn.style.minWidth = btn.offsetWidth + "px"; btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span class="sr">Adding</span>';
  await new Promise(r => setTimeout(r, 240)); btn.disabled = false; btn.classList.add("isadded"); btn.innerHTML = `<span style="display:inline-flex;gap:6px;align-items:center">${icon("check")}Added</span>`;
  add(id, {}, btn); toast(p, `<b>${esc(p.n)}</b> is in your cart.`); setTimeout(() => { btn.classList.remove("isadded"); btn.innerHTML = "<span>Add</span>"; btn.style.minWidth = ""; }, 1600); }
function tray() { const t = $("#tray"); const r = route(); const show = cmp.length > 0 && !["compare", "checkout", "cart", "done"].includes(r) && !(r.startsWith("p-") && innerWidth < 960); t.classList.toggle("on", show); document.body.classList.toggle("tray-on", show); $("#trayt").textContent = `${cmp.length} of 3 to compare`; $("#trayth").innerHTML = cmp.map(id => ph(byId(id))).join(""); }

/* ---------- views ---------- */
function home() {
  const hero = byId("fridge-340"), fa = byId("ac-15"), fb = byId("tv-55");
  const deals = P.filter(p => p.w && p.id !== fa.id && p.id !== fb.id).concat(P.filter(p => !p.w && p.gift.length > 3)).slice(0, 8);
  const catImg = { kitchen: "blender-2", laundry: "washer-8", air: "fan-tower", living: "vacuum-robot" };
  return `<section class="hero"><div class="wrap hero-grid">
 <div><h1>Everything your home runs on.</h1>
 <p class="lead" style="margin-top:24px">Fridges, washers, air conditioning and kitchen things from our showroom in Minna. Delivered ${inMinna(area) ? "the same day or next day across town" : "across Niger State and to Abuja"}, fitted by our own team, and paid at once or over three months.</p>
 <div class="acts"><a class="btn shine" href="#shop"><span>Shop the range</span></a><button class="arrow" style="background:none;border:0;padding:0" data-ask="I need a gift. Can you help me choose?">Ask ABBY for a gift idea ${icon("arrow-right")}</button></div>
 <div class="stats"><div><b>${inMinna(area) ? "Same day" : "2 to 4 days"}</b><span>in ${inMinna(area) ? "most of Minna" : esc(area)}</span></div><div><b>3 months</b><span>to pay, no added cost</span></div><div><b>Fitted</b><span>by ABBY, not a courier</span></div></div>
 <p class="mono note">Concept for ABBY. Prices, stock and fees are samples.</p></div>
 <a class="stage" href="#p-${hero.id}" aria-label="${esc(hero.n)}, ${N(hero.p)}">${ph(hero, "", hero.n)}
 <span class="float glass"><span class="row1"><span class="mono">${esc(hero.cap)}, frost-free</span><span class="led"></span></span><b class="num">${N(hero.p)}</b><span class="small muted num">or ${N(m3(hero.p))} a month for 3 months</span></span></a>
 </div></section>

 <section class="band" style="padding-bottom:0"><div class="wrap">
 <div class="head"><h2>Shop by room</h2><a class="arrow" href="#shop">See all ${P.length} products ${icon("arrow-right")}</a></div>
 <div class="rail">${Object.entries(CATS).map(([k, v]) => { const p = byId(catImg[k]); return `<a class="tile" href="#shop-${k}">${ph(p)}<span class="t"><b>${esc(v)}</b><span class="small muted num">${P.filter(x => x.c === k).length} products, from ${N(Math.min(...P.filter(x => x.c === k).map(x => x.p)))}</span></span></a>`; }).join("")}</div>
 </div></section>

 <section class="band"><div class="wrap">
 <div class="head"><div><h2>Lower prices this week</h2><p>A few things people ask for most in December, each a little cheaper until Sunday.</p></div><a class="arrow" href="#shop-deals">See all deals ${icon("arrow-right")}</a></div>
 <div class="pair">${[fa, fb].map(p => `<a class="feature ${p.fit}" href="#p-${p.id}"><span class="txt"><span class="mono">${esc(CATS[p.c])}</span><h3>${esc(p.n)}</h3><span class="price"><b class="num">${N(p.p)}</b><s class="num">${N(p.w)}</s><span class="save num">Save ${N(p.w - p.p)}</span></span></span>${ph(p, "", p.n)}</a>`).join("")}</div>
 <div class="row" style="margin-top:28px">${deals.map(card).join("")}</div>
 </div></section>

 <section class="band" style="padding-top:0"><div class="wrap"><div class="askband">
 <div><h2>Not sure what to buy? Ask ABBY.</h2><p class="lead">Type or speak your question. ABBY knows every product on this page, checks what will run on your inverter, suggests gifts by budget and puts things in your cart for you.</p>
 <div class="acts"><button class="btn shine" data-ask=""><span>Start a chat</span></button><button class="btn ghost" data-ask-voice><span style="display:inline-flex;gap:8px;align-items:center">${icon("mic")}Speak to ABBY</span></button></div></div>
 <div class="qlist">${["A birthday gift for my mum, under ₦100,000", "What will a 1.5kVA inverter carry in a three-room flat?", "Help me set up a kitchen for newlyweds", "Which is better for a small room, a tower fan or the AC?"].map(q => `<button data-ask="${esc(q)}"><span>${esc(q)}</span>${icon("arrow-right")}</button>`).join("")}</div>
 </div></div></section>

 <section class="band milk" id="home-tools"><div class="wrap">
 <div class="head"><div><h2>Work it out before you buy</h2><p>Two quick tools for the questions people call the shop about.</p></div></div>
 <div class="tools"><div><div class="seg scrollx" role="tablist" aria-label="Tools">${[["parts", "Pay in parts"], ["power", "Will it run on my inverter?"]].map(([k, t]) => `<button role="tab" id="tab-${k}" aria-controls="tool" aria-selected="${UI.tool === k}" data-tool="${k}">${t}</button>`).join("")}</div></div>
 <div class="panel" id="tool" role="tabpanel" aria-labelledby="tab-${UI.tool}">${toolHTML()}</div></div>
 </div></section>

 <section class="band" id="home-delivery"><div class="wrap">
 <div class="head"><div><h2>Delivered, unboxed and switched on</h2><p>Big items come with two of our own people. They carry it in, test it with you and take the packaging away.</p></div></div>
 <div class="eta"><div><label class="small muted" for="areaSel" style="display:block;margin-bottom:10px">Delivering to</label><select class="select" id="areaSel">${Object.keys(AREAS).map(a => `<option${a === area ? " selected" : ""}>${a}</option>`).join("")}</select></div>
 <div aria-live="polite"><span class="small muted">Order before 2pm and it arrives</span><div class="when" id="when">${cap(eta())}</div><p class="small muted" style="margin-top:6px">${inMinna(area) ? `Delivery ${N(AREAS[area].fee)}, free on orders over ${N(FREE)}.` : `Delivery from ${N(AREAS[area].fee)} for big items.`}</p></div></div>
 <ol class="steps"><li><span class="mono">Step 1</span><b>Order online or by phone</b><span class="muted">Pay now, on delivery or in parts.</span></li><li><span class="mono">Step 2</span><b>We call to fix a time</b><span class="muted">Morning or afternoon, on a day that suits you.</span></li><li><span class="mono">Step 3</span><b>Carried in and tested</b><span class="muted">We open it in front of you and switch it on.</span></li><li><span class="mono">Step 4</span><b>Fitted the same visit</b><span class="muted">ACs, washers, ovens and wall-mounted TVs are fitted there and then.</span></li></ol>
 </div></section>`;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const APPS = [["Fridge", 130], ["TV", 110], ["Two fans", 90], ["Six LED bulbs", 60], ["Laptop", 65], ["Wi-Fi router", 15], ["Robot vacuum", 30], ["1.5 HP AC", 780], ["Washing machine", 500], ["Microwave", 900], ["Blender", 1200], ["Pressing iron", 2400]];
function toolHTML() {
  if (UI.tool === "parts") { const v = UI.amt, per = UI.mo === 3 ? m3(v) : m6(v);
    return `<div class="calc fade"><div><label for="amt" style="font-weight:500;display:flex;justify-content:space-between;gap:12px"><span>Price of what you want</span>${tw("amt", v)}</label><input class="range" id="amt" type="range" min="20000" max="1500000" step="5000" value="${v}" style="--p:${((v - 20000) / 1480000 * 100).toFixed(1)}%;margin:14px 0 22px">
    <div class="seg" role="radiogroup" aria-label="Months">${[3, 6].map(m => `<button role="radio" aria-checked="${UI.mo === m}" data-mo="${m}">${m} months</button>`).join("")}</div>
    <p class="small muted" style="margin-top:16px">Sample terms: 3 months with no added cost, 6 months with 5% added.</p></div>
    <div><span class="small muted">You pay</span><div class="figure">${tw("per", per)}</div><p class="muted" style="margin-top:8px">a month for ${UI.mo} months, ${tw("tot", per * UI.mo)} in total. You pay the first part on the day and we deliver straight away.</p></div></div>`; }
  const w = APPS.filter(a => UI.apps.includes(a[0])).reduce((s, a) => s + a[1], 0); const need = w / 0.8 * 1.25 / 1000;
  const size = !w ? "" : need <= 1.5 ? "1.5 kVA" : need <= 3.5 ? "3.5 kVA" : need <= 5 ? "5 kVA" : "";
  return `<div class="size fade"><div><p style="font-weight:500;margin-bottom:14px">What should stay on when NEPA takes the light?</p><div class="chips">${APPS.map(([n, wt]) => `<button class="chip" aria-pressed="${UI.apps.includes(n)}" data-app="${n}">${n}<span class="w">${wt.toLocaleString()} W</span></button>`).join("")}</div></div>
  <div class="sizeout" aria-live="polite"><span class="small muted">Running together</span><div class="figure" style="font-size:clamp(2.3rem,2rem + 2vw,3.3rem)">${tw("load", w, "w")}</div>
  <p>${!w ? "Pick at least one thing to see a size." : size ? `A <b>${size}</b> inverter carries this with room to spare.` : "That is more than one home inverter should carry. Leave out the iron, blender or microwave, or ask about solar."}</p>
  <p class="small muted">How long it lasts depends on the batteries. ABBY can quote an inverter and fit it.</p>
  <button class="tlink small" style="justify-self:start" data-ask="${esc("Which of your products are easy on an inverter? I want to keep: " + UI.apps.join(", ") + ".")}">Ask ABBY what fits this load</button></div></div>`;
}
function bindTool() { const t = $("#tool"); if (!t) return; t.setAttribute("aria-labelledby", "tab-" + UI.tool);
  const amt = $("#amt"); if (amt) amt.addEventListener("input", () => { UI.amt = +amt.value; amt.style.setProperty("--p", ((UI.amt - 20000) / 1480000 * 100).toFixed(1) + "%"); const per = UI.mo === 3 ? m3(UI.amt) : m6(UI.amt); [["amt", UI.amt], ["per", per], ["tot", per * UI.mo]].forEach(([k, v]) => { const el = $(`[data-k="${k}"]`); el.dataset.v = v; memo[k] = v; el.textContent = N(v); }); });
  seg(t); runTweens(t); }
function rerenderTool() { $("#tool").innerHTML = toolHTML(); bindTool(); }

function filterList() {
  let L = P.filter(p => (!F.cat || p.c === F.cat) && (!F.max || p.p <= F.max) && (!F.inv || invOK(p)) && (!F.deal || p.w));
  if (F.q) { const words = F.q.toLowerCase().split(/\s+/).filter(Boolean); L = L.filter(p => { const hay = (p.n + " " + CATS[p.c] + " " + p.spec + " " + p.keys.join(" ") + " " + p.gift.join(" ")).toLowerCase(); return words.every(w => hay.includes(w)); }); }
  if (F.sort === "low") L.sort((a, b) => a.p - b.p); else if (F.sort === "high") L.sort((a, b) => b.p - a.p); else if (F.sort === "save") L.sort((a, b) => (b.w ? b.w - b.p : 0) - (a.w ? a.w - a.p : 0));
  return L; }
const filtersHTML = () => `<div class="filters">
<div class="fgroup"><h4>Room</h4><label class="opt"><input type="radio" name="fc" value=""${!F.cat ? " checked" : ""}>Everything<small>${P.length}</small></label>${Object.entries(CATS).map(([k, v]) => `<label class="opt"><input type="radio" name="fc" value="${k}"${F.cat === k ? " checked" : ""}>${v}<small>${P.filter(p => p.c === k).length}</small></label>`).join("")}</div>
<div class="fgroup"><h4>Highest price</h4>${[[0, "Any price"], [50000, "Up to ₦50,000"], [100000, "Up to ₦100,000"], [300000, "Up to ₦300,000"], [700000, "Up to ₦700,000"]].map(([v, t]) => `<label class="opt"><input type="radio" name="fmax" value="${v}"${F.max === v ? " checked" : ""}>${t}</label>`).join("")}</div>
<div class="fgroup"><h4>Good to know</h4><label class="opt"><input type="checkbox" name="fdeal"${F.deal ? " checked" : ""}>Lower price this week</label><label class="opt"><input type="checkbox" name="finv"${F.inv ? " checked" : ""}>Easy on an inverter, 200 W or less</label></div></div>`;
const activeF = () => [F.cat && ["cat", CATS[F.cat]], F.max && ["max", "Up to " + N(F.max)], F.deal && ["deal", "Lower price this week"], F.inv && ["inv", "Easy on an inverter"], F.q && ["q", "“" + F.q + "”"]].filter(Boolean);
function shop() {
  const L = filterList(), act = activeF();
  const title = F.q ? "Search results" : F.deal && !F.cat ? "Lower prices this week" : F.cat ? CATS[F.cat] : "Everything for the house";
  return `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span>${esc(title)}</span></nav>
 <h1 class="pagetitle">${esc(title)}</h1>
 <div class="shop"><aside aria-label="Filters" id="fside">${filtersHTML()}</aside>
 <div><div class="bar"><form class="sfield-inline" id="shopq" role="search">${icon("search")}<label class="sr" for="sq2">Search products</label><input id="sq2" type="search" placeholder="Search this shop" value="${esc(F.q)}" enterkeyhint="search"></form><button class="btn sm ghost fbtn shine" id="openf"><span style="display:inline-flex;gap:8px;align-items:center">${icon("sliders-horizontal")}Filters${act.length ? ` (${act.length})` : ""}</span></button><label class="sr" for="sort">Sort by</label><select class="select" id="sort">${[["pop", "Most popular"], ["low", "Lowest price"], ["high", "Highest price"], ["save", "Biggest saving"]].map(([v, t]) => `<option value="${v}"${F.sort === v ? " selected" : ""}>${t}</option>`).join("")}</select></div>
 <p class="small muted" style="margin:-6px 0 14px">${tw("count", L.length, "n")} ${L.length === 1 ? "product" : "products"}</p>
 ${act.length ? `<div class="active">${act.map(([k, t]) => `<button data-rm="${esc(k)}" aria-label="Remove filter: ${esc(t)}">${esc(t)} ${icon("x")}</button>`).join("")}<button class="clear" data-rm="all">Clear all</button></div>` : ""}
 <div id="results">${L.length ? `<div class="grid">${L.map(card).join("")}</div>` : `<div class="empty"><h3>Nothing matches all of that</h3><p class="muted">Try a higher price or a shorter word, or ask ABBY to find it.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px"><button class="btn shine" data-rm="all"><span>Clear filters</span></button><button class="btn ghost" data-ask="${esc("I'm looking for " + (F.q || "something") + ". What do you have?")}"><span>Ask ABBY</span></button></div></div>`}</div>
 </div></div></div>`; }
function bindFilters(root) { root.addEventListener("change", e => { const t = e.target;
  if (t.name === "fc") F.cat = t.value; else if (t.name === "fmax") F.max = +t.value; else if (t.name === "fdeal") F.deal = t.checked; else if (t.name === "finv") F.inv = t.checked; else return;
  syncHash(); if (root.id === "fbody") { const n = filterList().length; $("#fshow").innerHTML = `<span>Show ${n} ${n === 1 ? "result" : "results"}</span>`; } else render(true); }); }
function syncHash() { const h = F.deal && !F.cat ? "shop-deals" : F.cat ? "shop-" + F.cat : "shop"; if (location.hash.slice(1) !== h) history.replaceState(null, "", "#" + h); }

const ASKQ = { kitchen: ["Will this run on my inverter?", "What goes well with it in a kitchen?"], laundry: ["Does it need a tap connection?", "Is it worth it for a family of five?"], air: ["How big a room is this right for?", "What inverter will carry it?"], living: ["Is this a good gift?", "How much power does it use?"] };
function pdp(p) {
  const st = pdp.st && pdp.st.id === p.id ? pdp.st : (pdp.st = { id: p.id, qty: 1, plan: "now", inst: p.inst > 0 && p.c === "air" });
  const rel = P.filter(x => x.c === p.c && x.id !== p.id).concat(P.filter(x => x.c !== p.c && x.gift.some(g => p.gift.includes(g)))).slice(0, 4);
  const due = st.plan === "now" ? p.p * st.qty : (st.plan === "3" ? m3(p.p) : m6(p.p)) * st.qty;
  return `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#shop-${p.c}">${CATS[p.c]}</a><span aria-hidden="true">/</span><span>${esc(p.cap)}</span></nav>
 <div class="pdp"><div class="gal"><div style="position:relative">${ph(p, "", p.n)}${cmpBtn(p).replace('class="cmpt"', 'class="cmpt" style="opacity:1;transform:none;top:16px;right:16px"')}</div></div>
 <div><span class="mono">${esc(CATS[p.c])}</span><h1 style="margin-top:8px">${esc(p.n)}</h1><p class="muted" style="margin-top:12px;font-size:1.05rem">${esc(p.spec)}.</p>
 <div style="margin-top:22px;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px"><span class="big" id="pbig">${tw("pdp-" + p.id, due)}</span><span class="muted" id="psub">${st.plan === "now" ? (st.qty > 1 ? `for ${st.qty}` : "today") : `a month for ${st.plan} months`}</span></div>
 ${p.w ? `<p class="small" style="margin-top:8px"><s class="muted num">${N(p.w)}</s> <span class="save num">Save ${N(p.w - p.p)} until Sunday</span></p>` : ""}
 <div class="blk"><h4>How you’ll pay</h4><div class="plans" role="radiogroup" aria-label="How you will pay">
 ${[["now", "Pay in full", N(p.p), "one payment"], ["3", "3 months", N(m3(p.p)), "a month, no added cost"], ["6", "6 months", N(m6(p.p)), "a month, 5% added"]].map(([v, t, a, s]) => `<button class="plan" role="radio" aria-checked="${st.plan === v}" data-plan="${v}"><span class="dot"></span><span>${t}</span><span class="r"><b class="num">${a}</b><br><span class="small muted">${s}</span></span></button>`).join("")}</div></div>
 ${p.inst ? `<div class="blk"><label class="switch"><span><span style="font-weight:600;display:block">Fitting by ABBY</span><span class="small muted num">${N(p.inst)}, done on the delivery visit</span></span><input type="checkbox" role="switch" id="inst"${st.inst ? " checked" : ""}></label></div>` : ""}
 <div class="buy"><div class="qty" role="group" aria-label="Quantity"><button data-q="-1" aria-label="One fewer">${icon("minus")}</button><output id="qv" class="num" aria-live="polite">${st.qty}</output><button data-q="1" aria-label="One more">${icon("plus")}</button></div><button class="btn shine" style="flex:1" id="addb"><span>Add to cart</span></button></div>
 <div class="facts">
 <div>${icon("truck")}<span>Arrives in ${esc(area)} <b>${eta()}</b>${p.big ? ", carried in by two people" : ""}. ${stockLine(p)}.</span></div>
 ${p.watts ? `<div>${icon("zap")}<span>Draws about <b class="num">${p.watts.toLocaleString()} W</b>${invOK(p) ? ", easy for a 1.5 kVA inverter." : p.watts < 1000 ? ", fine on a 3.5 kVA inverter." : ", best on grid power or a large inverter."}</span></div>` : ""}
 <div>${icon("shield-check")}<span>${p.warr}-year warranty. We collect it from your home for repairs.</span></div></div>
 <div class="blk"><h4>Ask ABBY about it</h4><div class="askbox">${ASKQ[p.c].map(q => `<button class="askchip" data-ask="${esc(q + " (about the " + p.n + ")")}">${icon("message-circle")}${esc(q)}</button>`).join("")}</div></div>
 <div class="blk"><h4>Details</h4><dl class="spec"><dt>Size</dt><dd class="num">${esc(p.cap)}</dd><dt>Power</dt><dd class="num">${p.watts.toLocaleString()} W</dd><dt>Warranty</dt><dd>${p.warr} ${p.warr > 1 ? "years" : "year"}</dd><dt>Fitting</dt><dd class="num">${p.inst ? N(p.inst) : "Not needed"}</dd><dt>In the box</dt><dd>${p.box.map(esc).join(", ")}</dd></dl></div>
 </div></div>
 <section class="band" style="padding-top:24px"><div class="head"><h2>Often looked at next</h2></div><div class="row">${rel.map(card).join("")}</div></section></div>
 <div class="stick glass" id="stick"><span><b class="num" style="font-size:1.1rem">${N(p.p)}</b><br><span class="small muted num">or ${N(m3(p.p))} a month</span></span><button class="btn shine" id="addb2"><span>Add to cart</span></button></div>`; }
function pdpAfter(p) { const st = pdp.st;
  const upd = () => { const due = st.plan === "now" ? p.p * st.qty : (st.plan === "3" ? m3(p.p) : m6(p.p)) * st.qty; const el = $("#pbig [data-tw]"); el.dataset.v = due; tween(el); $("#psub").textContent = st.plan === "now" ? (st.qty > 1 ? `for ${st.qty}` : "today") : `a month for ${st.plan} months`; };
  $$("[data-plan]").forEach(b => b.addEventListener("click", () => { st.plan = b.dataset.plan; $$("[data-plan]").forEach(x => x.setAttribute("aria-checked", x === b)); upd(); }));
  const ins = $("#inst"); if (ins) ins.addEventListener("change", () => st.inst = ins.checked);
  $$("[data-q]").forEach(b => b.addEventListener("click", () => { st.qty = Math.max(1, Math.min(9, st.qty + +b.dataset.q)); $("#qv").textContent = st.qty; upd(); }));
  const go = async b => { if (b.disabled) return; b.disabled = true; b.style.minWidth = b.offsetWidth + "px"; b.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Adding</span>'; await new Promise(r => setTimeout(r, 300)); b.disabled = false; b.classList.add("isadded"); b.innerHTML = `<span style="display:inline-flex;gap:8px;align-items:center">${icon("check")}Added to cart</span>`;
    add(p.id, { qty: st.qty, plan: st.plan, inst: st.inst }, b); toast(p, `<b>${st.qty} × ${esc(p.n)}</b> is in your cart.`); setTimeout(() => { b.classList.remove("isadded"); b.innerHTML = "<span>Add to cart</span>"; }, 1800); };
  $("#addb").addEventListener("click", e => go(e.currentTarget)); $("#addb2").addEventListener("click", e => go(e.currentTarget));
  const s = $("#stick"); if ("IntersectionObserver" in window) { const io = new IntersectionObserver(([en]) => { const on = !en.isIntersecting && en.boundingClientRect.top < 0; s.classList.toggle("on", on); document.body.classList.toggle("stick-on", on && innerWidth < 960); }); io.observe($("#addb")); render.io = io; } }

function totals() { let sub = 0, inst = 0, big = false; cart.forEach(l => { const p = byId(l.id); sub += p.p * l.qty; if (l.inst && p.inst) inst += p.inst * l.qty; if (p.big) big = true; }); const a = AREAS[area]; let del = cart.length ? (big ? a.fee : Math.round(a.fee * .5 / 100) * 100) : 0; if (inMinna(area) && sub >= FREE) del = 0; return { sub, inst, del, tot: sub + inst + del, count: qtyAll() }; }
function cartText() { if (!cart.length) return "empty"; const t = totals(); return cart.map(l => `${l.qty} × ${byId(l.id).n} (${l.id}) ${N(byId(l.id).p * l.qty)}${l.plan !== "now" ? ", paying over " + l.plan + " months" : ""}`).join("; ") + `. Items ${N(t.sub)}, fitting ${N(t.inst)}, delivery to ${area} ${t.del ? N(t.del) : "free"}, total ${N(t.tot)}.`; }
function cartView() {
  if (!cart.length) return `<div class="wrap"><div class="empty" style="margin:40px 0 96px"><h2 style="font-size:2rem">Your cart is empty</h2><p class="muted">The lower prices run until Sunday.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:10px"><a class="btn shine" href="#shop-deals"><span>See the deals</span></a><button class="btn ghost" data-ask="Help me find something for my home."><span>Ask ABBY</span></button></div>${lastRemoved ? `<button class="tlink" id="undo">Put back ${esc(byId(lastRemoved.l.id).n)}</button>` : ""}</div></div>`;
  const t = totals(), mn = inMinna(area);
  return `<div class="wrap"><h1 class="pagetitle" style="margin-top:32px">Your cart</h1>
 <div class="cartg"><div>${lastRemoved ? `<div class="undo fade"><span class="small">Removed ${esc(byId(lastRemoved.l.id).n)}.</span><button class="tlink small" id="undo">Undo</button></div>` : ""}
 ${cart.map((l, i) => { const p = byId(l.id); return `<div class="li" data-li="${i}"><a href="#p-${p.id}" tabindex="-1" aria-hidden="true">${ph(p)}</a><div>
 <span class="mono">${esc(CATS[p.c])}</span><h3><a href="#p-${p.id}">${esc(p.n)}</a></h3><p class="small muted">${l.plan === "now" ? "Paying in full" : `${l.plan} months at ${N((l.plan === "3" ? m3(p.p) : m6(p.p)) * l.qty)} a month`}</p>
 <div class="ctl"><div class="qty sm" role="group" aria-label="Quantity of ${esc(p.n)}"><button data-cq="${i}" data-d="-1" aria-label="One fewer">${icon("minus")}</button><output class="num">${l.qty}</output><button data-cq="${i}" data-d="1" aria-label="One more">${icon("plus")}</button></div>
 ${p.inst ? `<label class="switch" style="gap:10px"><input type="checkbox" role="switch" data-ci="${i}"${l.inst ? " checked" : ""}><span class="small">Fitting, ${N(p.inst)}</span></label>` : ""}<button class="tlink small" data-cr="${i}">Remove</button></div></div>
 <span class="amt">${tw("li-" + p.id, p.p * l.qty)}</span></div>`; }).join("")}</div>
 <aside class="sum" aria-label="Order summary"><h2 style="font-size:1.45rem">Summary</h2>
 ${mn && t.del ? `<p class="small" style="margin-top:14px">Add ${N(FREE - t.sub)} more for free delivery in Minna.</p><div class="prog"><b style="transform:scaleX(${Math.min(1, t.sub / FREE).toFixed(3)})"></b></div>` : mn ? `<p class="small" style="margin-top:14px;color:var(--sea-ink);font-weight:500">Free delivery in Minna is included.</p>` : ""}
 <dl><dt>Items</dt><dd>${tw("sub", t.sub)}</dd><dt>Fitting</dt><dd>${t.inst ? tw("ins", t.inst) : "None"}</dd><dt>Delivery to ${esc(area)}</dt><dd>${t.del ? tw("del", t.del) : "Free"}</dd><dt class="tot">Total</dt><dd class="tot">${tw("tot2", t.tot)}</dd></dl>
 <p class="small muted" style="margin-bottom:16px">Arrives ${eta()}.</p><a class="btn full shine" href="#checkout"><span>Go to checkout</span></a></aside></div></div>`; }
function cartAfter() {
  $$("[data-cq]").forEach(b => b.addEventListener("click", () => { const l = cart[+b.dataset.cq]; const q = Math.max(1, Math.min(9, l.qty + +b.dataset.d)); if (q === l.qty) return; l.qty = q; save(); render(true); }));
  $$("[data-ci]").forEach(c => c.addEventListener("change", () => { cart[+c.dataset.ci].inst = c.checked; save(); setTimeout(() => render(true), RM ? 0 : 240); }));
  $$("[data-cr]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.cr; const row = $(`[data-li="${i}"]`); const done = () => { lastRemoved = { l: cart[i], i }; cart.splice(i, 1); save(); render(true); }; if (RM) done(); else { row.classList.add("out"); setTimeout(done, 200); } }));
  const u = $("#undo"); if (u) u.addEventListener("click", () => { cart.splice(Math.min(lastRemoved.i, cart.length), 0, lastRemoved.l); lastRemoved = null; save(); render(true); }); }

const CO = {}; /* typed checkout values survive re-renders */
function checkout() { if (!cart.length) return cartView(); const t = totals(), anyPlan = cart.some(l => l.plan !== "now");
  const v = k => esc(CO[k] || "");
  return `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#cart">Cart</a><span aria-hidden="true">/</span><span>Checkout</span></nav><h1 class="pagetitle">Checkout</h1>
 <div class="demo" role="note">${icon("info")}<span>This is a demo checkout. Nothing is charged, no card details are asked for and no order is sent anywhere.</span></div>
 <div class="cartg"><form class="co" id="co" novalidate>
 <fieldset><legend>Who it’s for</legend>
 <div class="f"><label for="nm">Full name</label><input id="nm" name="nm" autocomplete="name" required value="${v("nm")}"><p class="err">Add the name of the person receiving it.</p></div>
 <div class="two"><div class="f"><label for="ph">Phone number</label><input id="ph" name="ph" type="tel" inputmode="tel" autocomplete="tel" required placeholder="0803 000 0000" aria-describedby="ph-h" value="${v("ph")}"><p class="hint" id="ph-h">We call this number to fix a delivery time.</p><p class="err">Use an 11-digit number starting with 0, or +234.</p></div>
 <div class="f"><label for="em">Email (optional)</label><input id="em" name="em" type="email" autocomplete="email" inputmode="email" value="${v("em")}"><p class="err">That email is missing an @ or a domain.</p></div></div></fieldset>
 <fieldset><legend>Where it’s going</legend>
 <div class="f"><label for="ad">Street address</label><input id="ad" name="ad" autocomplete="street-address" required aria-describedby="ad-h" value="${v("ad")}"><p class="hint" id="ad-h">House number, street and a landmark, like “opposite the mosque”.</p><p class="err">Add a street address so the team can find you.</p></div>
 <div class="f"><label for="ar">Area</label><select id="ar" name="ar">${Object.keys(AREAS).map(a => `<option${a === area ? " selected" : ""}>${a}</option>`).join("")}</select></div>
 <div class="f"><span class="lb" id="slotl">Delivery time</span><div class="seg" role="radiogroup" aria-labelledby="slotl" style="justify-self:start">${[["am", "Morning, 8 to 12"], ["pm", "Afternoon, 12 to 5"]].map(([k, tx]) => `<button type="button" role="radio" aria-checked="${(CO.slot || "am") === k}" data-slot="${k}">${tx}</button>`).join("")}</div></div></fieldset>
 <fieldset><legend>How you’ll pay</legend><div class="plans" role="radiogroup" aria-label="Payment method">
 ${[["card", "Card", "You would go to the payment partner’s secure page."], ["transfer", "Bank transfer", "You would get account details for this order."], ["pod", "Pay on delivery", "Card or transfer when the team arrives, Minna only."]].concat(anyPlan ? [["parts", "First part of your plan", "Your first monthly part is paid today."]] : []).map(([k, tx, h]) => `<button type="button" class="plan" role="radio" aria-checked="${(CO.pm || (anyPlan ? "parts" : "card")) === k}" data-pm="${k}"><span class="dot"></span><span><b style="font-weight:600">${tx}</b><br><span class="small muted">${h}</span></span></button>`).join("")}</div></fieldset>
 <div><button class="btn full shine" type="submit" id="place" style="min-height:56px;font-size:1.05rem"><span>Place demo order, ${N(t.tot)}</span></button><p class="small muted" style="margin-top:10px;text-align:center">Nothing is charged. This only shows the confirmation screen.</p></div>
 </form>
 <aside class="sum" aria-label="Order summary"><h2 style="font-size:1.45rem">Your order</h2>
 ${cart.map(l => { const p = byId(l.id); return `<div class="mini-line">${ph(p)}<span class="small" style="flex:1">${l.qty} × ${esc(p.n)}</span><b class="num small">${N(p.p * l.qty)}</b></div>`; }).join("")}
 <dl><dt>Fitting</dt><dd>${t.inst ? N(t.inst) : "None"}</dd><dt>Delivery</dt><dd>${t.del ? N(t.del) : "Free"}</dd><dt class="tot">Total</dt><dd class="tot num">${N(t.tot)}</dd></dl></aside></div></div>`; }
const RULES = { nm: v => v.trim().length > 1, ph: v => /^(\+234|0)\d{10}$/.test(v.replace(/[\s-]/g, "")), em: v => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), ad: v => v.trim().length > 4 };
function checkField(i) { const ok = RULES[i.name](i.value); const w = i.closest(".f"); w.classList.toggle("bad", !ok); w.classList.toggle("ok", ok && !!i.value); i.setAttribute("aria-invalid", !ok); return ok; }
function checkoutAfter() { const f = $("#co");
  Object.keys(RULES).forEach(k => { const i = f.elements[k]; i.addEventListener("blur", () => { if (i.value || i.dataset.touched) checkField(i); }); i.addEventListener("input", () => { CO[k] = i.value; i.dataset.touched = 1; if (i.closest(".f").classList.contains("bad")) checkField(i); }); });
  f.elements.ar.addEventListener("change", () => { area = f.elements.ar.value; save(); render(true); });
  $$("[data-slot]", f).forEach(b => b.addEventListener("click", () => { CO.slot = b.dataset.slot; $$("[data-slot]", f).forEach(x => x.setAttribute("aria-checked", x === b)); seg(f); }));
  $$("[data-pm]", f).forEach(b => b.addEventListener("click", () => { CO.pm = b.dataset.pm; $$("[data-pm]", f).forEach(x => x.setAttribute("aria-checked", x === b)); }));
  f.addEventListener("submit", e => { e.preventDefault(); const bad = Object.keys(RULES).map(k => f.elements[k]).filter(i => !checkField(i)); if (bad.length) { bad[0].focus(); return; }
    const b = $("#place"); b.disabled = true; b.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Placing demo order</span>';
    setTimeout(() => { const t = totals(); done.info = { name: f.elements.nm.value.trim().split(/\s+/)[0], tot: t.tot, ref: "ABBY-" + Math.floor(100000 + Math.random() * 899999), slot: (CO.slot || "am") === "am" ? "morning" : "afternoon", items: qtyAll(), area, when: eta() }; cart = []; lastRemoved = null; Object.keys(CO).forEach(k => delete CO[k]); save(); location.hash = "done"; }, 900); }); }
/* used by Ask ABBY: fill the checkout form with what the shopper said */
function fillCheckout(vals) { const map = { name: "nm", phone: "ph", email: "em", address: "ad" }; const filled = [];
  for (const [k, v] of Object.entries(vals || {})) { if (v == null || v === "") continue; const val = String(v).slice(0, 160);
    if (map[k]) { CO[map[k]] = val; filled.push(k); }
    else if (k === "area") { const a = Object.keys(AREAS).find(x => x.toLowerCase().includes(val.toLowerCase().replace(/^minna,?\s*/, "")) || val.toLowerCase().includes(x.toLowerCase().replace("minna, ", ""))); if (a) { area = a; save(); filled.push("area"); } }
    else if (k === "slot") { CO.slot = /after|pm|12|noon/i.test(val) ? "pm" : "am"; filled.push("delivery time"); }
    else if (k === "payment") { CO.pm = /transfer/i.test(val) ? "transfer" : /deliver|cash|pod/i.test(val) ? "pod" : /part|plan|month/i.test(val) ? "parts" : "card"; filled.push("payment"); } }
  if (route() !== "checkout") location.hash = "checkout"; else render(true);
  setTimeout(() => { Object.entries(map).forEach(([k, id]) => { if (filled.includes(k)) { const i = document.getElementById(id); if (i) { const w = i.closest(".f"); w.classList.add("filled"); checkField(i); setTimeout(() => w.classList.remove("filled"), 1500); } } }); }, 80);
  const missing = Object.entries(map).filter(([k, id]) => k !== "email" && !RULES[id](CO[id] || "")).map(([k]) => k);
  return { filled, missing }; }
function done() { const i = done.info; if (!i) return notFound();
  return `<div class="wrap"><div class="done"><span class="tick">${icon("check")}</span>
 <span class="mono">Order ${esc(i.ref)}</span><h1 style="font-size:clamp(2.3rem,1.6rem + 3.2vw,4rem)">Thank you, ${esc(i.name)}. Your order is in.</h1>
 <p class="lead">${i.items} ${i.items === 1 ? "item" : "items"} for ${N(i.tot)}, arriving in ${esc(i.area)} ${esc(i.when)}, in the ${i.slot}. We would call you first to confirm the time.</p>
 <div class="demo" role="note">${icon("info")}<span>Demo only. Nothing was charged and no order was sent anywhere.</span></div>
 <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn shine" href="#shop"><span>Keep shopping</span></a><a class="btn ghost" href="#home"><span>Back to home</span></a></div></div></div>`; }

function compareView() {
  const ps = cmp.map(byId).filter(Boolean);
  if (ps.length < 2) return `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span>Compare</span></nav><h1 class="pagetitle">Compare</h1><div class="empty" style="margin:28px 0 96px"><h3>Pick two or three products</h3><p class="muted">Tap Compare on any product photo, then come back here.${ps.length ? ` You have ${ps.length} so far.` : ""}</p><a class="btn shine" href="#shop" style="margin-top:8px"><span>Choose products</span></a></div></div>`;
  const low = Math.min(...ps.map(p => p.p)), lw = Math.min(...ps.map(p => p.watts)), hw = Math.max(...ps.map(p => p.warr));
  const row = (l, f, best) => `<tr><th scope="row">${l}</th>${ps.map(p => `<td>${best && best(p) ? `<span class="best">${f(p)}</span>` : f(p)}</td>`).join("")}</tr>`;
  return `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span>Compare</span></nav><h1 class="pagetitle">Side by side</h1>
 <div class="cmpwrap" style="margin-top:28px"><table class="cmp"><thead><tr><td></td>${ps.map(p => `<td><a href="#p-${p.id}">${ph(p, "", p.n)}</a><b style="font-weight:600">${esc(p.n)}</b><br><button class="tlink small" data-uncmp="${p.id}">Remove</button></td>`).join("")}</tr></thead>
 <tbody>${row("Price", p => N(p.p), p => p.p === low)}${row("Monthly, 3 months", p => N(m3(p.p)))}${row("Power draw", p => p.watts.toLocaleString() + " W", p => p.watts === lw)}${row("Size", p => esc(p.cap))}${row("Warranty", p => p.warr + (p.warr > 1 ? " years" : " year"), p => p.warr === hw)}${row("Fitting", p => p.inst ? N(p.inst) : "Not needed")}${row("Stock", p => p.stock + " in Minna")}
 <tr><th></th>${ps.map(p => `<td><button class="btn sm shine" data-add="${p.id}"><span>Add</span></button></td>`).join("")}</tr></tbody></table></div>
 <p style="margin-bottom:80px"><button class="tlink" data-ask="${esc("Help me choose between " + ps.map(p => p.n).join(" and ") + ".")}">Ask ABBY which one suits you</button></p></div>`; }
const notFound = () => `<div class="wrap"><div class="done"><span class="mono">Page not found</span><h1 style="font-size:clamp(2.3rem,1.6rem + 3.2vw,4rem)">This page isn’t on the shop floor.</h1><p class="lead">The link may be old. Everything ABBY sells is one tap away.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn shine" href="#shop"><span>Shop everything</span></a><button class="btn ghost" data-ask=""><span>Ask ABBY</span></button></div></div></div>`;

/* ---------- router ---------- */
const route = () => location.hash.slice(1) || "home";
function render(keep) {
  const r = route(); const app = $("#app"); const y = scrollY;
  if (render.io) { render.io.disconnect(); render.io = null; document.body.classList.remove("stick-on"); }
  let html, after;
  if (r === "home" || r.startsWith("home-")) html = home();
  else if (r === "shop" || r.startsWith("shop-")) { const k = r.slice(5); if (!keep) { F.cat = CATS[k] ? k : ""; F.deal = k === "deals"; } html = shop(); after = () => bindFilters($("#fside")); }
  else if (r.startsWith("p-") && byId(r.slice(2))) { const p = byId(r.slice(2)); html = pdp(p); after = () => pdpAfter(p); }
  else if (r === "cart") { html = cartView(); after = cartAfter; }
  else if (r === "checkout") { html = checkout(); after = cart.length ? checkoutAfter : cartAfter; }
  else if (r === "done") html = done();
  else if (r === "compare") html = compareView();
  else html = notFound();
  app.innerHTML = html; if (after) after();
  if (r === "home" || r.startsWith("home-")) bindTool();
  $$("img", app).forEach(im => { const w = im.parentElement; if (!im.complete) { w.classList.add("load"); im.addEventListener("load", () => w.classList.remove("load"), { once: true }); } });
  seg(app); runTweens(app);
  const nav = r.startsWith("shop") ? (F.deal ? "deals" : "shop") : r === "compare" ? "compare" : r === "home-delivery" ? "delivery" : "";
  $$("[data-nav]").forEach(a => a.toggleAttribute("aria-current", a.dataset.nav === nav)); $$("[data-nav]").forEach(a => { if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); });
  $("#mcity").textContent = area;
  const p = r.startsWith("p-") && byId(r.slice(2));
  document.title = p ? p.n + ", ABBY" : r === "cart" ? "Your cart, ABBY" : r === "checkout" ? "Checkout, ABBY" : r.startsWith("shop") ? "Shop, ABBY" : "ABBY home electronics, Minna";
  tray();
  if (keep) scrollTo(0, y);
  else if (r.startsWith("home-")) { const el = document.getElementById(r); if (el) el.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
  else scrollTo(0, 0);
}
let lastRoute = "";
addEventListener("hashchange", () => { const r = route(); const same = (r.startsWith("home") && lastRoute.startsWith("home")); if (same && r.startsWith("home-")) { const el = document.getElementById(r); if (el) { el.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); lastRoute = r; return; } } lastRoute = r; closeSheets(); render(); });

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) return; const d = t.dataset;
  if (d.add) { e.preventDefault(); quickAdd(t); }
  else if (d.cmp) { const id = d.cmp; if (cmp.includes(id)) cmp = cmp.filter(x => x !== id); else { if (cmp.length >= 3) cmp.shift(); cmp.push(id); } save(); $$(`[data-cmp="${id}"]`).forEach(b => b.setAttribute("aria-pressed", cmp.includes(id))); $$("[data-cmp]").forEach(b => b.setAttribute("aria-pressed", cmp.includes(b.dataset.cmp))); }
  else if (d.uncmp) { cmp = cmp.filter(x => x !== d.uncmp); save(); render(true); }
  else if (d.tool) { UI.tool = d.tool; $$("[data-tool]").forEach(b => b.setAttribute("aria-selected", b === t)); seg(); rerenderTool(); }
  else if (d.mo) { UI.mo = +d.mo; rerenderTool(); }
  else if (d.app) { const n = d.app; UI.apps = UI.apps.includes(n) ? UI.apps.filter(x => x !== n) : UI.apps.concat(n); rerenderTool(); }
  else if (d.rm) { if (d.rm === "all") { F.cat = ""; F.max = 0; F.deal = false; F.inv = false; F.q = ""; } else if (d.rm === "cat") F.cat = ""; else if (d.rm === "max") F.max = 0; else if (d.rm === "deal") F.deal = false; else if (d.rm === "inv") F.inv = false; else if (d.rm === "q") F.q = ""; syncHash(); render(true); }
  else if (t.id === "openf") { $("#fbody").innerHTML = filtersHTML(); const n = filterList().length; $("#fshow").innerHTML = `<span>Show ${n} ${n === 1 ? "result" : "results"}</span>`; openSheet("#fsheet"); }
  else if (t.id === "trayclear") { cmp = []; save(); $$("[data-cmp]").forEach(b => b.setAttribute("aria-pressed", "false")); }
});
document.addEventListener("change", e => { if (e.target.id === "sort") { F.sort = e.target.value; render(true); } if (e.target.id === "areaSel") { area = e.target.value; save(); const y = scrollY; render(true); scrollTo(0, y); } });
document.addEventListener("submit", e => { if (e.target.id === "shopq") { e.preventDefault(); F.q = $("#sq2").value.trim(); render(true); } });
bindFilters($("#fbody"));
let sheetOpener = null;
function openSheet(sel) { sheetOpener = document.activeElement; const s = $(sel); s.classList.add("open"); const f = $("button,a,input", $(".panelx,.box", s)); setTimeout(() => f && f.focus({ preventScroll: true }), 40); if (sel === "#msheet") $("#mbtn").setAttribute("aria-expanded", "true"); }
function closeSheets() { let any = false; $$(".sheet.open,.search-ov.open").forEach(s => { s.classList.remove("open"); any = true; }); $("#mbtn").setAttribute("aria-expanded", "false"); if (any && sheetOpener && sheetOpener.isConnected) sheetOpener.focus({ preventScroll: true }); sheetOpener = null; }
document.addEventListener("click", e => { if (e.target.closest("[data-close]")) { const fs = e.target.closest("#fsheet"); closeSheets(); if (fs) render(true); } });
$("#mbtn").addEventListener("click", () => openSheet("#msheet"));
addEventListener("keydown", e => { if (e.key === "Escape") closeSheets(); if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

/* search overlay */
function openSearch() { openSheet("#sov"); $("#sq").value = ""; sres(""); setTimeout(() => $("#sq").focus(), 50); }
$("#sbtn").addEventListener("click", openSearch);
let hl = -1;
function sres(q) { const box = $("#sres"); q = q.trim().toLowerCase(); hl = -1;
  const L = q ? P.filter(p => (p.n + " " + CATS[p.c] + " " + p.keys.join(" ") + " " + p.gift.join(" ")).toLowerCase().includes(q) || q.split(/\s+/).every(w => (p.n + " " + p.keys.join(" ")).toLowerCase().includes(w))).slice(0, 6) : P.filter(p => p.w).slice(0, 4);
  box.innerHTML = (q ? "" : '<p class="mono" style="padding:4px 10px">This week’s lower prices</p>') + L.map(p => `<a href="#p-${p.id}">${ph(p)}<span>${esc(p.n)}</span><span class="mono num">${N(p.p)}</span></a>`).join("")
    + (q ? `${L.length ? "" : '<p class="small muted" style="padding:8px 10px">Nothing on the shelf matches that word.</p>'}<button class="askrow" data-ask="${esc(q)}">${icon("message-circle")}<span>Ask ABBY: “${esc(q)}”</span></button>` : ""); }
$("#sq").addEventListener("input", e => sres(e.target.value));
$("#sq").addEventListener("keydown", e => { const a = $$("#sres a"); if (!a.length) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); hl = (hl + (e.key === "ArrowDown" ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.classList.toggle("hl", i === hl)); } });
$("#sform").addEventListener("submit", e => { e.preventDefault(); const a = $$("#sres a"); if (hl >= 0 && a[hl]) { location.hash = a[hl].getAttribute("href"); return; } F.q = $("#sq").value.trim(); F.cat = ""; F.deal = false; closeSheets(); if (route() === "shop") render(true); else location.hash = "shop"; });

/* cursor shine */
document.addEventListener("pointermove", e => { const b = e.target.closest && e.target.closest(".shine"); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); }, { passive: true });

/* ---------- welcome, once per browser session ---------- */
function welcome() {
  let seen = false; try { seen = sessionStorage.getItem("abby-milk-welcomed") === "1"; } catch (e) { }
  if (seen) return; const w = $("#welcome"); w.hidden = false;
  const h = new Date().getHours(); const open = h >= 8 && h < 19, dow = new Date().getDay();
  $("#wHa").textContent = h < 12 ? "Barka da safiya." : h < 16 ? "Barka da rana." : "Barka da yamma.";
  $("#wHa").insertAdjacentHTML("afterend", `<span class="sub">${h < 12 ? "Good morning" : h < 16 ? "Good afternoon" : "Good evening"}, and welcome to ABBY.</span>`);
  $("#wLine").textContent = "Home electronics from Minna. Fridges, washers, air conditioning and kitchen things, delivered and fitted by our own team.";
  $("#wOpen").textContent = dow === 0 ? "The showroom is closed on Sundays. The online shop is open." : open ? "The showroom is open until 7pm today." : h < 8 ? "The showroom opens at 8am. The online shop is open now." : "The showroom has closed for today. The online shop is open.";
  if (dow === 0 || !open) $("#wLed").style.background = "#9aa19e";
  requestAnimationFrame(() => requestAnimationFrame(() => { $("#wBar").style.transform = "scaleX(1)"; }));
  const go = () => { w.classList.add("gone"); try { sessionStorage.setItem("abby-milk-welcomed", "1"); } catch (e) { } setTimeout(() => { w.hidden = true; }, 400); $("#app").focus({ preventScroll: true }); };
  $("#wGo").addEventListener("click", go);
  $("#wAsk").addEventListener("click", () => { go(); if (window.ASK) window.ASK.open(); });
  w.addEventListener("keydown", e => { if (e.key === "Escape") go(); });
  setTimeout(() => $("#wGo").focus({ preventScroll: true }), 60);
}

/* ---------- start ---------- */
hydrate();
window.STORE = { P, byId, CATS, AREAS, N, esc, icon, ph, add, removeId, cartText, totals, fillCheckout, route, F, render, filterList, get area() { return area; }, get cart() { return cart; }, setCmp(ids) { cmp = ids.slice(0, 3); save(); }, invOK, m3 };
counts(); lastRoute = route(); render(); welcome();
}
