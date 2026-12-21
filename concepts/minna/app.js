/* ABBY demo store. Plain script, no build step. */
{
const P = window.PRODUCTS;
const IC = window.ICONS;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (n, cls) => '<svg class="i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || "") + "</svg>";
const naira = n => "₦" + Math.round(n).toLocaleString("en-NG");
const byId = id => P.find(p => p.id === id);

const CATS = [
  { id: "kitchen", label: "Kitchen", icon: "chef-hat", tint: "var(--sage)" },
  { id: "laundry", label: "Laundry", icon: "washing-machine", tint: "var(--sky)" },
  { id: "cooling", label: "Cooling and heating", short: "Cooling", icon: "snowflake", tint: "var(--lilac)" },
  { id: "home", label: "Home and living", short: "Home", icon: "sofa", tint: "var(--pink)" }
];
const catById = id => CATS.find(c => c.id === id);
const MINNA = ["Tunga", "Bosso", "Chanchaga", "Maitumbi", "Kpakungu", "Dutsen Kura", "Sauka Kahuta", "Barkin Sale", "Tudun Fulani", "Shango", "Maikunkele", "Gidan Kwano", "Minna city centre"];
const OUTSIDE = ["Suleja", "Bida", "Kontagora", "Lapai", "Mokwa", "New Bussa"];
const FREE_OVER = 150000, STD = 3500, EXPRESS = 7500, INSTALL = 15000, FAR = 9500;
const PROMO = { code: "ABBY10", rate: 0.10 };
const BIG = ["fridge", "washer", "dryer", "ac", "oven", "tv"];

/* ---------- saved state ---------- */
const KEY = "abby-store-v1";
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
const S = Object.assign({ cart: {}, wish: [], orders: [], account: null, promo: false, area: "Tunga", reviews: {}, draft: {} }, saved);
const F = { cat: "all", q: "", min: "", max: "", energy: [], inStock: false, onSale: false, sort: "featured" };
let checkoutStep = 1, detailQty = 1, lastRemoved = null, accountTab = "orders";
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage off: the store still works for this visit */ }
}
window.claude?.hot?.snapshot?.(() => ({ S, F, checkoutStep, route: location.hash }));

/* ---------- money ---------- */
const cartLines = () => Object.keys(S.cart).filter(id => byId(id) && S.cart[id] > 0).map(id => ({ p: byId(id), q: S.cart[id] }));
const cartCount = () => cartLines().reduce((n, l) => n + l.q, 0);
const subtotal = () => cartLines().reduce((n, l) => n + l.p.price * l.q, 0);
const inMinna = a => MINNA.includes(a);
function shipCost(speed, area, sub) {
  if (!inMinna(area)) return FAR;
  if (speed === "express") return EXPRESS;
  if (speed === "install") return INSTALL;
  return sub >= FREE_OVER ? 0 : STD;
}
function totals(speed, area) {
  const sub = subtotal();
  const disc = S.promo ? Math.round(sub * PROMO.rate) : 0;
  const ship = cartCount() ? shipCost(speed || "standard", area || S.area, sub) : 0;
  return { sub, disc, ship, total: sub - disc + ship };
}
function addWorkingDays(n) {
  const d = new Date(); let added = 0;
  while (added < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) added++; }
  return d;
}
const dayName = d => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
function etaText(area, speed) {
  if (!inMinna(area)) return "between " + dayName(addWorkingDays(2)) + " and " + dayName(addWorkingDays(4));
  if (speed === "express") return new Date().getHours() < 14 ? "today, before 8pm" : "tomorrow, before 1pm";
  return dayName(addWorkingDays(1));
}

/* ---------- shared bits ---------- */
function card(p) {
  const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
  const wished = S.wish.includes(p.id);
  const out = p.stock === 0;
  return '<article class="card">'
    + '<a class="cover" href="#product-' + p.id + '" aria-label="' + esc(p.name) + ', ' + naira(p.price) + '"></a>'
    + '<div class="ph" style="background:' + p.tint + '"><img src="' + p.img + '" alt="" loading="lazy" width="300" height="300">'
    + (out ? '<span class="badge out">Out of stock</span>' : off ? '<span class="badge">Save ' + off + '%</span>' : "")
    + '</div><button class="wish" data-wish="' + p.id + '" aria-pressed="' + wished + '" aria-label="Save ' + esc(p.name) + '">' + icon("heart") + '</button>'
    + '<div class="body"><span class="line">' + esc(p.line) + '</span><h3>' + esc(p.name) + '</h3>'
    + '<span class="meta">' + esc(p.warranty) + ' warranty, energy ' + esc(p.energy) + '</span>'
    + '<div class="foot"><span class="price">' + naira(p.price) + (p.was ? '<s>' + naira(p.was) + '</s>' : "") + '</span>'
    + '<button class="add" data-add="' + p.id + '"' + (out ? " disabled" : "") + ' aria-label="Add ' + esc(p.name) + ' to basket">' + icon("plus") + '<span>' + (out ? "Sold out" : "Add") + '</span></button></div></div></article>';
}
const grid = list => '<div class="grid">' + list.map(card).join("") + "</div>";
const deptPills = (active, asLinks) => CATS.map(c => asLinks
  ? '<a class="cat" href="#shop-' + c.id + '"><span class="dot" style="background:' + c.tint + '">' + icon(c.icon) + '</span>' + esc(c.short || c.label) + '</a>'
  : '<button class="cat" data-cat="' + c.id + '" aria-pressed="' + (active === c.id) + '"><span class="dot" style="background:' + c.tint + '">' + icon(c.icon) + '</span>' + esc(c.short || c.label) + '</button>').join("");
function summaryHTML(t, speed) {
  return '<div class="summary-row"><span>Items (' + cartCount() + ')</span><b>' + naira(t.sub) + '</b></div>'
    + (t.disc ? '<div class="summary-row"><span>Code ' + PROMO.code + '</span><b class="good">−' + naira(t.disc) + '</b></div>' : "")
    + '<div class="summary-row"><span>Delivery to ' + esc(S.area) + '</span><b' + (t.ship ? "" : ' class="good"') + '>' + (t.ship ? naira(t.ship) : "Free") + '</b></div>'
    + '<div class="summary-row total"><span>Total</span><b>' + naira(t.total) + '</b></div>';
}
const mini = l => '<div class="mini"><div class="th" style="background:' + l.p.tint + '"><img src="' + l.p.img + '" alt="" width="52" height="52"></div><span class="t">' + esc(l.p.name) + '<span>' + l.q + ' × ' + naira(l.p.price) + '</span></span><b>' + naira(l.p.price * l.q) + '</b></div>';
const areaOptions = sel => '<optgroup label="Minna">' + MINNA.map(a => '<option' + (a === sel ? " selected" : "") + '>' + a + '</option>').join("") + '</optgroup><optgroup label="Elsewhere in Niger State">' + OUTSIDE.map(a => '<option' + (a === sel ? " selected" : "") + '>' + a + '</option>').join("") + "</optgroup>";

/* ---------- views ---------- */
const SLIDES = [
  { id: "ac", bg: "var(--yellow)", hand: "Minna, stay cool", title: "Big chill energy", sub: "Air cons, fridges, washers and everything that plugs in, delivered across Minna and installed by our own team.", cta: "Shop all electricals", href: "#shop", alt: "White split air conditioner" },
  { id: "fridge", bg: "var(--sage)", hand: "Market day, sorted", title: "Keep it fresh", sub: "A 640 litre no-frost fridge that holds a full week of shopping and keeps going on a generator or inverter.", cta: "Shop kitchen", href: "#shop-kitchen", alt: "Silver two-door fridge freezer" },
  { id: "washer", bg: "var(--sky)", hand: "Saturday back", title: "Lighter wash day", sub: "A 10kg washer with a 15-minute quick wash. Choose delivery and install, and we fit it and take the old one away.", cta: "Shop laundry", href: "#shop-laundry", alt: "White front-loading washing machine" },
  { id: "airfryer", bg: "var(--pink)", hand: "Crunch, less oil", title: "Chips in twelve", sub: "Chips, plantain and wings crisped with hot air in minutes, with a window so you can check without opening.", cta: "See the air fryer", href: "#product-airfryer", alt: "Black air fryer on a wooden table" }
];
function heroCarousel() {
  const n = SLIDES.length;
  return '<section class="carousel" aria-roledescription="carousel" aria-label="Featured electricals">'
    + '<div class="slides" id="slides" tabindex="0">'
    + SLIDES.map((sl, i) => {
      const p = byId(sl.id);
      const Tag = i === 0 ? "h1" : "h2";
      return '<div class="hero slide" style="background:' + sl.bg + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + n + '"' + (i ? ' aria-hidden="true" inert' : "") + '><div class="hero-grid"><div>'
        + '<' + Tag + ' class="hero-title"><span class="hand">' + esc(sl.hand) + '</span>' + esc(sl.title) + '</' + Tag + '>'
        + '<p class="sub">' + esc(sl.sub) + '</p>'
        + '<a class="btn btn-dark hero-cta" href="' + sl.href + '">' + esc(sl.cta) + ' ' + icon("arrow-right") + '</a></div>'
        + '<div><div class="hero-img"><img src="' + p.img + '" alt="' + esc(sl.alt) + '" width="520" height="520"' + (i ? ' loading="lazy"' : "") + '></div>'
        + '<div class="hero-pill"><a class="tag" href="#product-' + p.id + '"><span>' + esc(p.name) + '</span><b>' + naira(p.price) + '</b></a>'
        + '<button class="plus-btn" data-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to basket">' + icon("plus") + '</button></div></div></div></div>';
    }).join("")
    + '</div><div class="car-ctrl"><button class="car-btn" data-slide="-1" aria-label="Previous slide">' + icon("chevron-left") + '</button>'
    + '<div class="car-dots">' + SLIDES.map((sl, i) => '<button class="car-dot" data-goto="' + i + '" aria-label="Show slide ' + (i + 1) + ', ' + esc(sl.title) + '"' + (i ? "" : ' aria-current="true"') + '><i></i></button>').join("") + '</div>'
    + '<button class="car-btn" data-slide="1" aria-label="Next slide">' + icon("chevron-right") + '</button>'
    + '<p class="sr" aria-live="polite" id="slideLive"></p></div></section>';
}
let slideIdx = 0;
function bindCarousel() {
  const box = $("slides"); if (!box) return;
  slideIdx = 0;
  const slides = [...box.children];
  const mark = i => {
    if (i === slideIdx && box.dataset.ready) return;
    slideIdx = i; box.dataset.ready = "1";
    slides.forEach((s, k) => { const on = k === i; s.toggleAttribute("inert", !on); if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true"); });
    document.querySelectorAll(".car-dot").forEach((d, k) => { if (k === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    const prev = document.querySelector('[data-slide="-1"]'), next = document.querySelector('[data-slide="1"]');
    prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    $("slideLive").textContent = "Slide " + (i + 1) + " of " + slides.length + ": " + SLIDES[i].title;
  };
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) mark(slides.indexOf(e.target)); }), { root: box, threshold: [.6] });
  slides.forEach(s => obs.observe(s));
  box.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); goSlide(slideIdx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goSlide(slideIdx - 1); }
  });
  mark(0);
}
function goSlide(i) {
  const box = $("slides"); if (!box) return;
  i = Math.max(0, Math.min(SLIDES.length - 1, i));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.scrollTo({ left: box.children[i].offsetLeft - box.offsetLeft, behavior: reduce ? "auto" : "smooth" });
}

function vHome() {
  const fresh = ["airfryer", "fridge", "washer", "blender"].map(byId);
  const deals = P.filter(p => p.was && p.stock).sort((a, b) => (b.was - b.price) - (a.was - a.price)).slice(0, 4);
  return heroCarousel()
    + '<div class="cats" aria-label="Departments">' + deptPills(null, true) + '</div>'
    + '<div class="sec-head"><h2>Fresh in</h2><a class="link" href="#shop">See all ' + icon("arrow-right") + '</a></div>' + grid(fresh)
    + '<div class="promo"><div class="ghost" aria-hidden="true">Trade in</div><h2>Trade in.<br>Level up.</h2>'
    + '<p>Bring your old fridge, freezer or AC to the showroom and we take its value off the new one. Our team collects it when we deliver yours.</p>'
    + '<a class="btn btn-dark" href="#help-contact">Ask about trade-in</a></div>'
    + '<div class="sec-head"><h2>Biggest savings</h2><a class="link" href="#deals">All deals ' + icon("arrow-right") + '</a></div>' + grid(deals)
    + '<div class="perks">'
    + '<div class="perk"><div class="ic" style="background:var(--sage)">' + icon("truck") + '</div><h3>Delivered by our own team</h3><p>Next working day anywhere in Minna, or same day if you order by 2pm. Free on orders over ₦150,000.</p></div>'
    + '<div class="perk"><div class="ic" style="background:var(--pink)">' + icon("shield-check") + '</div><h3>Warranty you can use</h3><p>Every appliance carries the warranty shown on its page, and repairs are booked through the Minna showroom.</p></div>'
    + '<div class="perk"><div class="ic" style="background:var(--sky)">' + icon("wrench") + '</div><h3>Installed and hauled away</h3><p>Add installation at checkout and we fit your AC or washer, test it, and take the old one with us.</p></div></div>'
    + '<div class="ask-band"><div><h2>Not sure which one?</h2><p>Ask ABBY, our shopping helper, by typing or speaking. Tell it who the gift is for and your budget, or ask it to compare two products, and it can add your pick to the basket.</p></div>'
    + '<div class="ask-starts">' + ["A birthday gift for my mum under ₦100,000", "Which is better for a small flat, the fan or the air con?", "I'm moving into a new place. What do I need first?"].map(q => '<button data-ask="' + esc(q) + '">' + icon("message-circle") + '<span>' + esc(q) + '</span></button>').join("") + '</div></div>'
    + '<div class="areas"><div><h2>We deliver all over Minna</h2><p>Our vans run every day except Sunday. Towns further out in Niger State get a flat fee and two to four working days.</p>'
    + '<a class="link" href="#help" style="margin-top:12px">Delivery fees ' + icon("arrow-right") + '</a></div>'
    + '<div class="area-list">' + MINNA.map(a => '<span>' + a + '</span>').join("") + OUTSIDE.map(a => '<span class="far">' + a + '</span>').join("") + '</div></div>';
}

function filtered(base) {
  const q = F.q.trim().toLowerCase();
  const min = parseInt(F.min, 10), max = parseInt(F.max, 10);
  let list = (base || P).filter(p => {
    if (F.cat !== "all" && p.cat !== F.cat) return false;
    if (q && (p.name + " " + p.line + " " + p.cat + " " + p.tags + " " + p.short).toLowerCase().indexOf(q) < 0) return false;
    if (!isNaN(min) && p.price < min) return false;
    if (!isNaN(max) && p.price > max) return false;
    if (F.energy.length && !F.energy.includes(p.energy)) return false;
    if (F.inStock && !p.stock) return false;
    if (F.onSale && !p.was) return false;
    return true;
  });
  const s = F.sort;
  if (s === "price-asc") list.sort((a, b) => a.price - b.price);
  if (s === "price-desc") list.sort((a, b) => b.price - a.price);
  if (s === "saving") list.sort((a, b) => ((b.was || b.price) - b.price) - ((a.was || a.price) - a.price));
  if (s === "newest") list.sort((a, b) => b.added - a.added);
  return list;
}
function filtersHTML(sfx) {
  const energies = [...new Set(P.map(p => p.energy))].sort().reverse();
  return '<div class="fgroup"><h3>Department</h3>'
    + '<label class="check"><input type="radio" name="fcat' + sfx + '" value="all" data-f="cat"' + (F.cat === "all" ? " checked" : "") + '>All departments<span class="n">' + P.length + '</span></label>'
    + CATS.map(c => '<label class="check"><input type="radio" name="fcat' + sfx + '" value="' + c.id + '" data-f="cat"' + (F.cat === c.id ? " checked" : "") + '>' + esc(c.label) + '<span class="n">' + P.filter(p => p.cat === c.id).length + '</span></label>').join("") + '</div>'
    + '<div class="fgroup"><h3>Price</h3><div class="price-in">'
    + '<label>Lowest (₦)<input inputmode="numeric" data-f="min" id="fmin' + sfx + '" value="' + esc(F.min) + '" placeholder="0"></label>'
    + '<label>Highest (₦)<input inputmode="numeric" data-f="max" id="fmax' + sfx + '" value="' + esc(F.max) + '" placeholder="Any"></label></div></div>'
    + '<div class="fgroup"><h3>Energy rating</h3>' + energies.map(e => '<label class="check"><input type="checkbox" value="' + e + '" data-f="energy"' + (F.energy.includes(e) ? " checked" : "") + '>' + e + '<span class="n">' + P.filter(p => p.energy === e).length + '</span></label>').join("") + '</div>'
    + '<div class="fgroup"><h3>Show only</h3>'
    + '<label class="check"><input type="checkbox" data-f="inStock"' + (F.inStock ? " checked" : "") + '>In stock</label>'
    + '<label class="check"><input type="checkbox" data-f="onSale"' + (F.onSale ? " checked" : "") + '>On sale</label></div>';
}
function chipsHTML() {
  const c = [];
  if (F.cat !== "all") c.push(["cat", catById(F.cat).label]);
  if (F.q) c.push(["q", "“" + F.q + "”"]);
  if (F.min) c.push(["min", "From " + naira(+F.min)]);
  if (F.max) c.push(["max", "Up to " + naira(+F.max)]);
  F.energy.forEach(e => c.push(["energy:" + e, "Energy " + e]));
  if (F.inStock) c.push(["inStock", "In stock"]);
  if (F.onSale) c.push(["onSale", "On sale"]);
  if (!c.length) return "";
  return '<div class="active-filters">' + c.map(x => '<button data-clear="' + esc(x[0]) + '" aria-label="Remove filter ' + esc(x[1]) + '">' + esc(x[1]) + icon("x") + '</button>').join("") + (c.length > 1 ? '<button data-clear="all">Clear all</button>' : "") + '</div>';
}
function vShop(dealsOnly) {
  const title = dealsOnly ? "This week's deals" : F.cat !== "all" ? catById(F.cat).label : "Find your spark";
  const CSUB = { kitchen: "Fridges, ovens, kettles and the small things that make cooking easier.", laundry: "Washers, dryers and irons for a lighter wash day.", cooling: "Air cons and fans for hot afternoons, and a heater for harmattan mornings.", home: "Screens, lamps and a robot that sweeps while you are out." };
  const sub = dealsOnly
    ? "Every sale price here holds while stock lasts. Add code ABBY10 in your basket for a further 10% off."
    : F.cat !== "all" ? CSUB[F.cat] : "Search " + P.length + " plug-in favourites across kitchen, laundry, cooling and home.";
  return '<h1 class="page-title">' + esc(title) + '</h1><p class="page-sub">' + esc(sub) + '</p>'
    + '<form class="searchbar" id="shopSearch" role="search">' + icon("search")
    + '<label class="sr" for="shopQ">Search products</label><input id="shopQ" type="search" placeholder="Try air fryer or washer" value="' + esc(F.q) + '" autocomplete="off">'
    + '<button class="go">Search</button></form>'
    + '<div class="shop-layout"><aside class="filters" aria-label="Filters">' + filtersHTML("d") + '</aside><div>'
    + '<div class="shop-tools"><button class="filter-btn" id="openFilters" aria-controls="filterDrawer" aria-expanded="false">' + icon("sliders-horizontal") + 'Filters</button>'
    + '<label class="sort">Sort by <select id="sortSel">'
    + [["featured", "Featured"], ["price-asc", "Price, low to high"], ["price-desc", "Price, high to low"], ["saving", "Biggest saving"], ["newest", "Newest"]].map(o => '<option value="' + o[0] + '"' + (F.sort === o[0] ? " selected" : "") + '>' + o[1] + '</option>').join("")
    + '</select></label></div><div id="chips">' + chipsHTML() + '</div>'
    + '<p class="count" id="resultCount" aria-live="polite"></p><div id="shopGrid"></div>'
    + '<div class="empty" id="shopEmpty" hidden><h3>Nothing matches yet</h3><p>Try a wider price range or a different word, or clear the filters to see everything.</p><button class="btn btn-green" data-clear="all">Clear filters</button></div>'
    + '</div></div>';
}
function refreshShop() {
  const dealsOnly = route.name === "deals";
  const base = dealsOnly ? P.filter(p => p.was) : P;
  const list = filtered(base);
  const g = $("shopGrid"); if (!g) return;
  g.innerHTML = list.length ? grid(list) : "";
  $("shopEmpty").hidden = list.length > 0;
  $("resultCount").textContent = list.length + (list.length === 1 ? " product" : " products");
  $("chips").innerHTML = chipsHTML();
  $("filtersMobile").innerHTML = filtersHTML("m");
}

function vProduct(p) {
  if (!p) return vMissing();
  const off = p.was ? p.was - p.price : 0;
  const wished = S.wish.includes(p.id);
  const stock = p.stock === 0 ? '<p class="stock no">' + icon("info") + 'Out of stock. New stock is on the way to the showroom.</p>'
    : p.stock <= 5 ? '<p class="stock low">' + icon("clock") + 'Only ' + p.stock + ' left in Minna</p>'
    : '<p class="stock ok">' + icon("circle-check") + 'In stock in Minna</p>';
  const revs = S.reviews[p.id] || [];
  const cat = catById(p.cat);
  const specs = [["Department", cat.label], ["Range", p.line], ["Size and capacity", p.size], ["Energy rating", p.energy], ["Warranty", p.warranty], ["Installation", BIG.includes(p.id) ? "Available in Minna, ₦15,000" : "Not needed, plug and go"]];
  return '<nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>' + icon("chevron-right") + '<a href="#shop-' + cat.id + '">' + esc(cat.label) + '</a>' + icon("chevron-right") + '<span aria-current="page">' + esc(p.name) + '</span></nav>'
    + '<div class="pd"><div class="pd-media" style="background:' + p.tint + '"><div class="ghost" aria-hidden="true">' + esc(p.short) + '</div>'
    + '<img src="' + p.img + '" alt="' + esc(p.name) + '" width="560" height="560">'
    + '<button class="wish" data-wish="' + p.id + '" aria-pressed="' + wished + '" aria-label="Save ' + esc(p.name) + '">' + icon("heart") + '</button></div>'
    + '<div><p class="line">' + esc(p.line) + '</p><h1>' + esc(p.name) + '</h1>'
    + '<div class="pd-price"><span class="now">' + naira(p.price) + '</span>' + (p.was ? '<span class="was">' + naira(p.was) + '</span><span class="save">You save ' + naira(off) + '</span>' : "") + '</div>'
    + stock + '<p class="desc">' + esc(p.desc) + '</p>'
    + '<ul class="feats">' + p.feats.map(f => '<li>' + icon("check") + esc(f) + '</li>').join("") + '</ul>'
    + '<div class="buy-row"><div class="qty" role="group" aria-label="Quantity"><button data-dq="-1" aria-label="One fewer"' + (detailQty <= 1 ? " disabled" : "") + '>' + icon("minus") + '</button><output id="dQty">' + detailQty + '</output><button data-dq="1" aria-label="One more"' + (p.stock && detailQty >= p.stock ? " disabled" : "") + '>' + icon("plus") + '</button></div>'
    + (p.stock ? '<button class="btn btn-green" data-add="' + p.id + '" data-withqty>Add to basket</button>' : '<button class="btn btn-ghost" id="notifyBtn" data-notify="' + p.id + '">' + icon("bell") + 'Tell me when it is back</button>') + '</div>'
    + '<div class="deliver-box"><label for="pdArea">Delivering to</label><select id="pdArea">' + areaOptions(S.area) + '</select>'
    + '<p class="est" id="pdEta">' + etaHTML(p) + '</p></div>'
    + '<div class="pd-sec"><h2>Specifications</h2><table class="spec-table"><tbody>' + specs.map(r => '<tr><th scope="row">' + r[0] + '</th><td>' + esc(r[1]) + '</td></tr>').join("") + '</tbody></table></div>'
    + '<div class="pd-sec"><h2>Reviews</h2><div id="revList">' + reviewsHTML(revs) + '</div>'
    + '<form class="panel" id="revForm" novalidate style="margin-top:12px"><div class="frow"><div class="field"><label for="rvName">Your name</label><input id="rvName" autocomplete="given-name"><p class="err-text">Add your first name.</p></div>'
    + '<div class="field"><label for="rvScore">Your verdict</label><select id="rvScore"><option value="5">Love it</option><option value="4">Happy with it</option><option value="3">It is fine</option><option value="2">Not great</option><option value="1">Would not buy again</option></select></div></div>'
    + '<div class="field"><label for="rvText">What should other buyers know?</label><textarea id="rvText"></textarea><p class="err-text">Write a sentence or two.</p></div>'
    + '<button class="btn btn-ghost">Post review</button><p class="hint" style="color:var(--faint);font-size:13px;margin-top:10px">In this demo, reviews stay in your browser.</p></form></div>'
    + '</div></div>'
    + '<div class="sec-head"><h2>Goes well with</h2></div>' + grid(p.pairs.map(byId));
}
function etaHTML(p) {
  const far = !inMinna(S.area);
  const fee = far ? naira(FAR) : p.price >= FREE_OVER ? "free" : naira(STD) + ", or free over ₦150,000";
  return icon("truck") + '<span>Arrives <b>' + etaText(S.area, "standard") + '</b> to ' + esc(S.area) + '. Delivery ' + fee + '.' + (far ? "" : " Same-day is ₦7,500 if you order by 2pm.") + '</span>';
}
const VERDICT = { 5: "Loves it", 4: "Happy with it", 3: "Finds it fine", 2: "Not great", 1: "Would not buy again" };
function reviewsHTML(revs) {
  if (!revs.length) return '<div class="reviews-empty"><b>No reviews yet</b>Reviews appear here once customers have it at home. If you own one, tell other buyers how it is going.</div>';
  return revs.map(r => '<div class="review"><b>' + esc(r.name) + '</b><span>' + esc(VERDICT[r.score]) + ', ' + esc(r.date) + '</span><p>' + esc(r.text) + '</p></div>').join("");
}

function vSaved() {
  const list = S.wish.map(byId).filter(Boolean);
  return '<h1 class="page-title">Saved for later</h1><p class="page-sub">' + (list.length ? list.length + (list.length === 1 ? " item" : " items") + " you're keeping an eye on." : "Tap the heart on any product to keep it here.") + '</p>'
    + (list.length ? grid(list) : '<div class="empty"><h3>Nothing saved yet</h3><p>Saved items wait here, with their latest price, until you are ready.</p><a class="btn btn-green" href="#shop">Browse the shop</a></div>');
}

function vBasket() {
  const lines = cartLines();
  if (!lines.length) return '<h1 class="page-title">Your basket</h1><div class="empty"><h3>Nothing plugged in yet</h3><p>Your basket is empty. Start with the deals, or browse by department.</p><a class="btn btn-green" href="#deals">See deals</a></div>';
  const t = totals("standard");
  const left = Math.max(0, FREE_OVER - t.sub);
  const shipMsg = !inMinna(S.area) ? "Delivery to " + S.area + " is a flat " + naira(FAR) + "."
    : left ? "Add " + naira(left) + " more for free delivery in Minna." : "Free delivery in Minna is unlocked.";
  return '<h1 class="page-title">Your basket</h1><p class="page-sub">' + cartCount() + (cartCount() === 1 ? " item" : " items") + ', ready when you are.</p>'
    + '<div class="two-col"><div class="panel">'
    + lines.map(l => '<div class="basket-item"><div class="thumb" style="background:' + l.p.tint + '"><img src="' + l.p.img + '" alt="" width="84" height="84"></div>'
      + '<div><h3><a href="#product-' + l.p.id + '">' + esc(l.p.name) + '</a></h3><p class="unit">' + naira(l.p.price) + ' each</p></div>'
      + '<div class="ctrl"><div class="qty small" role="group" aria-label="Quantity of ' + esc(l.p.name) + '"><button data-q="' + l.p.id + '" data-d="-1" aria-label="One fewer"' + (l.q <= 1 ? " disabled" : "") + '>' + icon("minus") + '</button><output>' + l.q + '</output><button data-q="' + l.p.id + '" data-d="1" aria-label="One more"' + (l.q >= l.p.stock ? " disabled" : "") + '>' + icon("plus") + '</button></div>'
      + '<button class="remove" data-remove="' + l.p.id + '">' + icon("trash-2") + 'Remove</button><span class="line-price">' + naira(l.p.price * l.q) + '</span></div></div>').join("")
    + '<form class="promo-row" id="promoForm"><label class="sr" for="promoIn">Promo code</label><input id="promoIn" placeholder="Promo code, try ABBY10" value="' + (S.promo ? PROMO.code : "") + '" autocomplete="off"><button>' + (S.promo ? "Applied" : "Apply") + '</button></form>'
    + '<p class="msg ' + (S.promo ? "ok" : "") + '" id="promoMsg">' + (S.promo ? "ABBY10 is on: 10% off your items." : "") + '</p></div>'
    + '<div class="panel sticky"><h2>Summary</h2>'
    + '<div class="field" style="margin-bottom:12px"><label for="bkArea">Delivering to</label><select id="bkArea">' + areaOptions(S.area) + '</select></div>'
    + '<p style="font-weight:700">' + shipMsg + '</p><div class="progress" aria-hidden="true"><i style="width:' + (inMinna(S.area) ? Math.min(100, t.sub / FREE_OVER * 100) : 0) + '%"></i></div>'
    + summaryHTML(t) + '<a class="btn btn-green block" href="#checkout" style="margin-top:18px">Go to checkout ' + icon("arrow-right") + '</a>'
    + '<a class="btn btn-ghost block" href="#shop" style="margin-top:10px">Keep shopping</a></div></div>';
}

function stepsHTML(n) {
  const s = ["Delivery", "Payment", "Done"];
  return '<ol class="steps">' + s.map((x, i) => '<li class="step' + (i + 1 < n ? " done" : "") + '"' + (i + 1 === n ? ' aria-current="step"' : "") + '><span class="n">' + (i + 1 < n ? icon("check") : i + 1) + '</span>' + x + '</li>').join("") + '</ol>';
}
function vCheckout() {
  if (!cartLines().length) return '<h1 class="page-title">Checkout</h1><div class="empty"><h3>Your basket is empty</h3><p>Add something first, then come back here to choose delivery.</p><a class="btn btn-green" href="#shop">Browse the shop</a></div>';
  const d = S.draft, a = S.account || {};
  const speed = d.speed || "standard";
  const far = !inMinna(S.area);
  const t = totals(speed);
  const side = '<div class="panel sticky"><h2>Your order</h2><div class="mini-items">' + cartLines().map(mini).join("") + '</div>' + summaryHTML(t, speed)
    + '<a class="btn btn-ghost block" href="#basket" style="margin-top:16px">' + icon("arrow-left") + 'Back to basket</a></div>';
  const banner = '<p class="demo-banner">' + icon("info") + '<span>This is a demo checkout for ABBY. Nothing is charged, and no card details are asked for.</span></p>';
  if (checkoutStep === 1) {
    const v = k => esc(d[k] != null ? d[k] : (a[k] || ""));
    const opt = (val, title, sub, price, off) => '<label class="radio-card' + (off ? " off" : "") + '"><input type="radio" name="speed" value="' + val + '"' + (speed === val ? " checked" : "") + (off ? " disabled" : "") + '><span class="rt"><b>' + title + '</b><span>' + sub + '</span></span><span class="rp">' + price + '</span></label>';
    return '<h1 class="page-title">Checkout</h1>' + stepsHTML(1) + banner + '<div class="two-col"><form class="panel" id="shipForm" novalidate><h2>Where is it going?</h2>'
      + '<div class="frow"><div class="field"><label for="name">Full name</label><input id="name" autocomplete="name" value="' + v("name") + '"><p class="err-text">Add the name of the person receiving it.</p></div>'
      + '<div class="field"><label for="phone">Phone number</label><input id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000" value="' + v("phone") + '"><p class="err-text">Add an 11-digit Nigerian number so the driver can call.</p></div></div>'
      + '<div class="field"><label for="email">Email for your receipt</label><input id="email" type="email" autocomplete="email" value="' + v("email") + '"><p class="err-text">That email address is missing an @ or a domain.</p></div>'
      + '<div class="frow"><div class="field"><label for="area">Area</label><select id="area">' + areaOptions(S.area) + '</select></div>'
      + '<div class="field"><label for="landmark">Nearest landmark</label><input id="landmark" placeholder="Opposite the mosque, near the junction" value="' + v("landmark") + '"><p class="hint">Helps the driver find you.</p></div></div>'
      + '<div class="field"><label for="street">House number and street</label><input id="street" autocomplete="street-address" value="' + v("street") + '"><p class="err-text">Add your house number and street.</p></div>'
      + '<h2 style="margin-top:28px">How fast?</h2><fieldset class="radio-cards"><legend class="sr">Delivery speed</legend>'
      + opt("standard", "Standard", far ? "2 to 4 working days to " + esc(S.area) : "Next working day, " + etaText(S.area, "standard"), naira(shipCost("standard", S.area, subtotal())) || "Free", false).replace(">₦0<", ">Free<")
      + opt("express", "Same day", far ? "Only inside Minna" : "Order by 2pm, arrives " + etaText(S.area, "express"), naira(EXPRESS), far)
      + opt("install", "Deliver and install", far ? "Only inside Minna" : "We fit it, test it and take the old one away", naira(INSTALL), far)
      + '</fieldset><button class="btn btn-green block" style="margin-top:24px">Continue to payment ' + icon("arrow-right") + '</button></form>' + side + '</div>';
  }
  const pay = d.pay || "delivery";
  const notes = {
    delivery: "Pay the driver when your order arrives in " + esc(S.area) + ", by POS card terminal or bank transfer. In the live store, ABBY confirms the order by phone first.",
    transfer: "In the live store you'd see ABBY's bank account details here and the order would be held for 24 hours. This demo shows no real account number.",
    card: "In the live store, card payment opens a secure page from ABBY's payment provider, so card details never touch this site. This demo opens nothing."
  };
  const popt = (val, title, ic) => '<label class="radio-card"><input type="radio" name="pay" value="' + val + '"' + (pay === val ? " checked" : "") + '><span class="rt"><b>' + icon(ic) + title + '</b></span></label>';
  return '<h1 class="page-title">Payment</h1>' + stepsHTML(2) + banner + '<div class="two-col"><form class="panel" id="payForm" novalidate><h2>How would you like to pay?</h2>'
    + '<fieldset class="radio-cards"><legend class="sr">Payment method</legend>' + popt("delivery", "Pay on delivery", "banknote") + popt("transfer", "Bank transfer", "landmark") + popt("card", "Card", "credit-card") + '</fieldset>'
    + '<p class="pay-note" id="payNote">' + notes[pay] + '</p>'
    + '<p class="pay-note"><b>Delivering to</b><br>' + esc(d.name) + ', ' + esc(d.street) + ', ' + esc(S.area) + (d.landmark ? " (" + esc(d.landmark) + ")" : "") + '<br>' + esc(d.phone) + '</p>'
    + '<button class="btn btn-green block" id="placeBtn" style="margin-top:22px">Place demo order, ' + naira(t.total) + '</button>'
    + '<button type="button" class="btn btn-ghost block" id="backToShip" style="margin-top:10px">' + icon("arrow-left") + 'Change delivery details</button></form>' + side + '</div>';
}
function orderTimeline(o) {
  const placed = new Date(o.at);
  const steps = [["Order placed", placed.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })], ["Confirmed by phone", "Our team calls the number you gave"], ["Packed at the Minna showroom", "Checked and sealed"], ["Out for delivery", "Driver calls 30 minutes ahead"], ["Delivered", o.eta]];
  const mins = (Date.now() - o.at) / 60000;
  const now = mins < 2 ? 1 : mins < 10 ? 2 : 2; // demo: progresses no further than packing
  return '<ol class="timeline">' + steps.map((s, i) => '<li class="' + (i < now ? "done" : i === now ? "now" : "") + '"><span class="d">' + (i < now ? icon("check") : i === now ? icon("clock") : "") + '</span><span><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span></span></li>').join("") + '</ol>';
}
function vDone() {
  const o = S.orders[0];
  if (!o) return vMissing();
  return '<div class="confirm"><div class="tick">' + icon("check") + '</div><h1>You\'re plugged in</h1>'
    + '<p>Thank you, ' + esc(o.name.split(" ")[0]) + '. We\'ll call ' + esc(o.phone) + ' to confirm, then deliver to ' + esc(o.area) + (/^[A-Z]/.test(o.eta) ? " on " : " ") + esc(o.eta) + '. This was a demo order, so nothing was charged and nothing will arrive.</p>'
    + '<div><span class="order-no">Order <b>' + o.no + '</b></span></div>'
    + '<div class="panel"><h2>What you ordered</h2><div class="mini-items">' + o.lines.map(l => mini({ p: byId(l.id), q: l.q })).join("") + '</div>'
    + '<div class="summary-row total"><span>Total, ' + esc(o.payLabel) + '</span><b>' + naira(o.total) + '</b></div>' + orderTimeline(o) + '</div>'
    + '<div class="actions"><a class="btn btn-green" href="#account">See your orders</a><a class="btn btn-ghost" href="#shop">Keep shopping</a></div></div>';
}
function orderCard(o, open) {
  return '<div class="order-card"><div class="top"><b>Order ' + o.no + '</b><span>' + new Date(o.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + ', ' + naira(o.total) + '</span></div>'
    + '<div class="thumbs">' + o.lines.map(l => { const p = byId(l.id); return p ? '<div style="background:' + p.tint + '"><img src="' + p.img + '" alt="' + esc(p.name) + '" width="48" height="48"></div>' : ""; }).join("") + '</div>'
    + (open ? orderTimeline(o) : '<a class="link" href="#track" data-track="' + o.no + '">Track this order ' + icon("arrow-right") + '</a>') + '</div>';
}
function vAccount() {
  const a = S.account;
  if (!a) return '<h1 class="page-title">Your account</h1><p class="page-sub">Sign in to see your orders, saved items and delivery details. In this demo your account lives only in this browser, and there is no password.</p>'
    + '<div class="two-col"><form class="panel" id="signForm" novalidate><h2>Sign in or join</h2>'
    + '<div class="field"><label for="sName">Full name</label><input id="sName" autocomplete="name"><p class="err-text">Add your name.</p></div>'
    + '<div class="field"><label for="sEmail">Email</label><input id="sEmail" type="email" autocomplete="email"><p class="err-text">That email address is missing an @ or a domain.</p></div>'
    + '<div class="field"><label for="sPhone">Phone number</label><input id="sPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000"><p class="err-text">Add an 11-digit Nigerian number.</p></div>'
    + '<button class="btn btn-green block">Continue</button></form>'
    + '<div class="panel"><h2>Ordered as a guest?</h2><p style="color:var(--muted)">Your orders from this browser are kept either way.</p>' + (S.orders.length ? S.orders.map(o => orderCard(o)).join("") : '<p style="margin-top:12px">No orders yet.</p>') + '</div></div>';
  const tabs = [["orders", "Orders"], ["details", "Details"], ["saved", "Saved"]];
  let body = "";
  if (accountTab === "orders") body = S.orders.length ? S.orders.map(o => orderCard(o)).join("") : '<div class="empty"><h3>No orders yet</h3><p>When you place an order it shows here with its delivery progress.</p><a class="btn btn-green" href="#shop">Start shopping</a></div>';
  if (accountTab === "details") body = '<div class="panel"><h2>Your details</h2><table class="spec-table"><tbody><tr><th scope="row">Name</th><td>' + esc(a.name) + '</td></tr><tr><th scope="row">Email</th><td>' + esc(a.email) + '</td></tr><tr><th scope="row">Phone</th><td>' + esc(a.phone) + '</td></tr><tr><th scope="row">Usual area</th><td>' + esc(S.area) + '</td></tr></tbody></table><button class="btn btn-ghost" id="signOut" style="margin-top:20px">' + icon("log-out") + 'Sign out</button></div>';
  if (accountTab === "saved") body = vSavedInner();
  return '<h1 class="page-title">Hi, ' + esc(a.name.split(" ")[0]) + '</h1><p class="page-sub">Everything you have ordered from ABBY, and where it is now.</p>'
    + '<div class="acct-nav" role="tablist">' + tabs.map(t => '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (accountTab === t[0]) + '">' + t[1] + '</button>').join("") + '</div>' + body;
}
function vSavedInner() { const list = S.wish.map(byId).filter(Boolean); return list.length ? grid(list) : '<div class="empty"><h3>Nothing saved yet</h3><p>Tap the heart on any product to keep it here.</p><a class="btn btn-green" href="#shop">Browse the shop</a></div>'; }
let trackNo = "";
function vTrack() {
  const o = S.orders.find(x => x.no === trackNo.trim().toUpperCase());
  return '<h1 class="page-title">Track an order</h1><p class="page-sub">Your order number starts with AB and is on your confirmation screen and receipt email.</p>'
    + '<form class="searchbar" id="trackForm" style="max-width:560px">' + icon("package") + '<label class="sr" for="trackIn">Order number</label><input id="trackIn" placeholder="AB-000000" value="' + esc(trackNo) + '" autocomplete="off"><button class="go">Track</button></form>'
    + '<div style="max-width:560px;margin-top:18px">' + (trackNo ? (o ? orderCard(o, true) : '<p class="msg err">We can\'t find ' + esc(trackNo) + '. Check the number on your receipt, or call the showroom.</p>') : (S.orders.length ? '<p style="color:var(--muted);font-weight:600">Recent orders from this browser</p>' + S.orders.slice(0, 3).map(o => orderCard(o)).join("") : "")) + '</div>';
}
function vHelp(focus) {
  const fees = [["Standard, anywhere in Minna", "Next working day", "₦3,500, free over ₦150,000"], ["Same day, Minna", "Order by 2pm", "₦7,500"], ["Deliver and install, Minna", "Next working day", "₦15,000"], ["Elsewhere in Niger State", "2 to 4 working days", "₦9,500"]];
  const faq = [
    ["Can I pay when it arrives?", "Yes. Pay the driver by POS card terminal or bank transfer when your order reaches you anywhere in Minna. Orders outside Minna are paid before dispatch."],
    ["Do you install air conditioners?", "Yes. Choose Deliver and install at checkout and our technicians fit split units, washers and built-in ovens, then test them with you before they leave."],
    ["Will it work on my generator or inverter?", "The air cons, fridges and washers marked inverter run happily on a generator or a home inverter. Ask the showroom about sizing a stabiliser for your fridge."],
    ["How do I return something?", "You have 14 days to return an item that is unused and in its box. Bring it to the showroom or ask for a pickup, and we refund the way you paid."],
    ["What if it breaks under warranty?", "Call or visit the showroom with your order number. We book a technician visit in Minna, or collect it, and repair or replace it at no cost within the warranty."]
  ];
  return '<h1 class="page-title">Help</h1><p class="page-sub">Delivery, returns, warranty and how to reach the Minna showroom.</p>'
    + '<div class="help-grid"><div class="panel" id="help-delivery"><h2>Delivery fees</h2><table class="fee-table"><thead><tr><th>Where and how</th><th>When</th><th>Fee</th></tr></thead><tbody>' + fees.map(f => '<tr><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + f[2] + '</td></tr>').join("") + '</tbody></table></div>'
    + '<div class="panel" id="help-contact"><h2>Visit or call</h2><div class="contact-list">'
    + '<div>' + icon("store") + '<span><b>Showroom in Minna</b><span>Street address to be added by ABBY</span></span></div>'
    + '<div>' + icon("clock") + '<span><b>Open Monday to Saturday</b><span>9am to 6pm. Closed on Sundays and public holidays.</span></span></div>'
    + '<div>' + icon("phone") + '<span><b>Phone and WhatsApp</b><span>Number to be added by ABBY</span></span></div>'
    + '<div>' + icon("mail") + '<span><b>Email</b><span>Address to be added by ABBY</span></span></div></div></div>'
    + '<div class="panel" id="help-returns"><h2>Returns</h2><p style="color:var(--muted);line-height:1.6">Changed your mind? Return unused items in their box within 14 days for a full refund. Faulty on arrival? Tell us within 48 hours and we swap it at your door in Minna.</p></div>'
    + '<div class="panel" id="help-warranty"><h2>Warranty and repairs</h2><p style="color:var(--muted);line-height:1.6">Each product page shows its warranty. Keep your order number: it is all you need to book a repair through the showroom.</p></div></div>'
    + '<div class="sec-head"><h2>Common questions</h2></div><div class="faq">' + faq.map(q => '<details><summary>' + q[0] + icon("chevron-down") + '</summary><p>' + q[1] + '</p></details>').join("") + '</div>';
}
function vMissing() {
  return '<div class="empty" style="margin-top:32px"><h3>That page has wandered off</h3><p>The link may be old, or the product may have sold out for good. The shop has everything we stock today.</p><a class="btn btn-green" href="#shop">Go to the shop</a></div>';
}

/* ---------- router ---------- */
const route = { name: "home", arg: "" };
function parse() {
  const h = location.hash.replace(/^#/, "");
  if (!h || h === "home") return ["home", ""];
  if (h === "main") return [route.name, route.arg];
  const m = h.match(/^(shop|product|help)-([a-z0-9-]+)$/);
  if (m) return [m[1], m[2]];
  return [h, ""];
}
const VIEWS = ["home", "shop", "deals", "product", "saved", "basket", "checkout", "done", "account", "track", "help"];
function render(keepScroll) {
  const [name, arg] = parse();
  const known = VIEWS.includes(name);
  route.name = known ? name : "missing"; route.arg = arg;
  if (name === "shop") { if (arg && catById(arg)) F.cat = arg; else if (!arg) { /* keep filters */ } }
  if (name === "product" && route.lastProduct !== arg) { detailQty = 1; route.lastProduct = arg; }
  const html = {
    home: vHome, shop: () => vShop(false), deals: () => vShop(true), product: () => vProduct(byId(arg)), saved: vSaved,
    basket: vBasket, checkout: vCheckout, done: vDone, account: vAccount, track: vTrack, help: () => vHelp(arg), missing: vMissing
  }[route.name]();
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const el = $("view-" + route.name); el.innerHTML = html; el.classList.add("active");
  if (route.name === "shop" || route.name === "deals") refreshShop();
  if (route.name === "home") bindCarousel();
  const navName = { product: "shop", checkout: "basket", done: "basket", track: "account", saved: "home" }[route.name] || route.name;
  document.querySelectorAll(".top-links a, .dock a").forEach(a => {
    if (a.getAttribute("href") === "#" + navName) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  const titles = { home: "ABBY electricals, Minna", shop: "Shop", deals: "Deals", product: (byId(arg) || {}).name || "Product", saved: "Saved", basket: "Basket", checkout: "Checkout", done: "Order placed", account: "Account", track: "Track an order", help: "Help", missing: "Page not found" };
  document.title = route.name === "home" ? titles.home : titles[route.name] + ", ABBY Minna";
  if (!keepScroll) {
    if (route.name === "help" && arg) { const t = $("help-" + arg); if (t) { t.scrollIntoView(); return; } }
    window.scrollTo(0, 0);
  }
  badges();
}
function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; }
addEventListener("hashchange", () => render());

/* ---------- badges & toast ---------- */
function badges() {
  const n = cartCount(), w = S.wish.length;
  [["bagPip", n], ["dockPip", n], ["wishPip", w]].forEach(([id, v]) => { const e = $(id); e.hidden = !v; e.textContent = v; });
}
let toastT;
function toast(msg, actionLabel, action) {
  $("toastText").textContent = msg;
  const b = $("toastAction");
  b.hidden = !actionLabel; b.textContent = actionLabel || ""; b.onclick = action ? () => { action(); $("toast").classList.remove("show"); } : null;
  $("toast").classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.remove("show"), actionLabel ? 5000 : 2600);
}

/* ---------- actions ---------- */
function addToCart(id, q) {
  const p = byId(id); if (!p || !p.stock) return;
  const now = S.cart[id] || 0;
  const next = Math.min(p.stock, now + q);
  if (next === now) { toast("That's all the " + p.name + " stock in Minna"); return; }
  S.cart[id] = next; persist(); badges();
  toast("Added to your basket", "View basket", () => go("basket"));
}
function toggleWish(id, btn) {
  const i = S.wish.indexOf(id);
  if (i > -1) S.wish.splice(i, 1); else S.wish.unshift(id);
  persist(); badges();
  document.querySelectorAll('[data-wish="' + id + '"]').forEach(b => b.setAttribute("aria-pressed", String(i < 0)));
  toast(i < 0 ? "Saved for later" : "Removed from saved");
  if (route.name === "saved" || (route.name === "account" && accountTab === "saved")) render(true);
}
function clearFilter(k) {
  if (k === "all") Object.assign(F, { cat: "all", q: "", min: "", max: "", energy: [], inStock: false, onSale: false });
  else if (k.startsWith("energy:")) F.energy = F.energy.filter(e => e !== k.slice(7));
  else if (k === "cat") F.cat = "all";
  else if (k === "inStock" || k === "onSale") F[k] = false;
  else F[k] = "";
  if (route.name === "shop" && route.arg) { history.replaceState(null, "", "#shop"); route.arg = ""; render(true); }
  else render(true);
}
function setField(el, ok) { el.closest(".field").classList.toggle("invalid", !ok); el.setAttribute("aria-invalid", String(!ok)); return ok; }
const okPhone = v => /^(\+?234|0)[789][01]\d{8}$/.test(v.replace(/[\s-]/g, ""));
const okEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const CHECKS = { name: v => v.trim().length > 1, sName: v => v.trim().length > 1, phone: okPhone, sPhone: okPhone, email: okEmail, sEmail: okEmail, street: v => v.trim().length > 3, rvName: v => v.trim().length > 0, rvText: v => v.trim().length > 9 };

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button, a"); if (!t) return;
  if (t.dataset.add) { e.preventDefault(); addToCart(t.dataset.add, t.hasAttribute("data-withqty") ? detailQty : 1); return; }
  if (t.dataset.wish) { e.preventDefault(); toggleWish(t.dataset.wish, t); return; }
  if (t.dataset.cat) { F.cat = F.cat === t.dataset.cat ? "all" : t.dataset.cat; refreshShop(); return; }
  if (t.dataset.clear) { clearFilter(t.dataset.clear); return; }
  if (t.dataset.dq) { const p = byId(route.arg); detailQty = Math.max(1, Math.min(p.stock || 1, detailQty + +t.dataset.dq)); render(true); return; }
  if (t.dataset.q) { const id = t.dataset.q, p = byId(id); S.cart[id] = Math.max(1, Math.min(p.stock, S.cart[id] + +t.dataset.d)); persist(); render(true); return; }
  if (t.dataset.remove) {
    const id = t.dataset.remove; lastRemoved = [id, S.cart[id]]; delete S.cart[id]; persist(); render(true);
    toast(byId(id).name + " removed", "Undo", () => { S.cart[lastRemoved[0]] = lastRemoved[1]; persist(); render(true); }); return;
  }
  if (t.dataset.notify) { t.disabled = true; t.innerHTML = icon("check") + "We'll let you know"; toast("Noted. In the live store we'd text you when it's back."); return; }
  if (t.dataset.slide) { goSlide(slideIdx + +t.dataset.slide); return; }
  if (t.dataset.goto) { goSlide(+t.dataset.goto); return; }
  if (t.dataset.tab) { accountTab = t.dataset.tab; render(true); return; }
  if (t.dataset.track) { trackNo = t.dataset.track; return; }
  if (t.id === "signOut") { S.account = null; persist(); render(); toast("Signed out"); return; }
  if (t.id === "backToShip") { checkoutStep = 1; render(); return; }
  if (t.id === "menuBtn") { openDrawer("deptDrawer", t); return; }
  if (t.id === "openFilters") { $("filtersMobile").innerHTML = filtersHTML("m"); openDrawer("filterDrawer", t); return; }
  if (t.hasAttribute("data-close")) { closeDrawers(); return; }
  if (t.closest(".drawer") && t.tagName === "A") closeDrawers();
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.f) {
    const k = t.dataset.f;
    if (k === "cat") F.cat = t.value;
    else if (k === "energy") F.energy = t.checked ? [...F.energy, t.value] : F.energy.filter(x => x !== t.value);
    else if (k === "inStock" || k === "onSale") F[k] = t.checked;
    else F[k] = t.value.replace(/\D/g, "");
    if (k === "cat" && route.arg) { history.replaceState(null, "", "#shop"); route.arg = ""; }
    if (route.name === "shop" || route.name === "deals") {
      const keep = t.closest(".drawer") ? null : t.id;
      document.querySelector(".filters").innerHTML = filtersHTML("d");
      refreshShop();
      if (keep && $(keep)) $(keep).focus();
    }
    return;
  }
  if (t.id === "sortSel") { F.sort = t.value; refreshShop(); return; }
  if (t.id === "pdArea") { S.area = t.value; persist(); $("pdEta").innerHTML = etaHTML(byId(route.arg)); return; }
  if (t.id === "bkArea" || t.id === "area") { S.area = t.value; if (!inMinna(S.area)) S.draft.speed = "standard"; persist(); render(true); if ($(t.id)) $(t.id).focus(); return; }
  if (t.name === "speed") { S.draft.speed = t.value; persist(); render(true); document.querySelector('input[name=speed][value="' + t.value + '"]').focus(); return; }
  if (t.name === "pay") { S.draft.pay = t.value; persist(); render(true); document.querySelector('input[name=pay][value="' + t.value + '"]').focus(); return; }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (["name", "phone", "email", "street", "landmark"].includes(t.id)) { S.draft[t.id] = t.value; persist(); if (t.closest(".field").classList.contains("invalid") && CHECKS[t.id]) setField(t, CHECKS[t.id](t.value)); }
  if (t.dataset.f === "min" || t.dataset.f === "max") { clearTimeout(t._d); t._d = setTimeout(() => { F[t.dataset.f] = t.value.replace(/\D/g, ""); refreshShop(); }, 350); }
});
document.addEventListener("focusout", e => {
  const t = e.target;
  if (CHECKS[t.id] && t.value) setField(t, CHECKS[t.id](t.value));
});
document.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "topSearch" || f.id === "shopSearch") {
    const inp = f.querySelector("input"); F.q = inp.value.trim(); inp.blur();
    if (route.name === "shop" || route.name === "deals") refreshShop();
  if (route.name === "home") bindCarousel(); else go("shop");
    if (f.id === "topSearch") inp.value = "";
    return;
  }
  if (f.id === "promoForm") {
    const v = $("promoIn").value.trim().toUpperCase();
    const m = $("promoMsg");
    if (!v) { m.className = "msg err"; m.textContent = "Type a code first."; return; }
    if (v === PROMO.code) { S.promo = true; persist(); render(true); toast("ABBY10 applied: 10% off your items"); }
    else { m.className = "msg err"; m.textContent = v + " isn't a live code. Codes are on our deals page and in-store."; }
    return;
  }
  const check = ids => ids.map(id => { const el = $(id); return setField(el, CHECKS[id](el.value)); }).every(Boolean);
  const firstBad = () => { const b = f.querySelector(".invalid input, .invalid textarea"); if (b) b.focus(); };
  if (f.id === "shipForm") {
    if (!check(["name", "phone", "email", "street"])) { firstBad(); return; }
    checkoutStep = 2; render(); return;
  }
  if (f.id === "payForm") {
    const btn = $("placeBtn"); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>Placing order';
    setTimeout(() => {
      const d = S.draft, speed = d.speed || "standard", t = totals(speed);
      const o = { no: "AB-" + String(Math.floor(100000 + Math.random() * 900000)), at: Date.now(), name: d.name, phone: d.phone, area: S.area,
        lines: cartLines().map(l => ({ id: l.p.id, q: l.q })), total: t.total, eta: etaText(S.area, speed),
        payLabel: { delivery: "pay on delivery", transfer: "bank transfer", card: "card" }[d.pay || "delivery"] };
      S.orders.unshift(o); S.cart = {}; S.promo = false;
      if (!S.account) S.account = { name: d.name, email: d.email, phone: d.phone };
      persist(); checkoutStep = 1; go("done");
    }, 900);
    return;
  }
  if (f.id === "signForm") {
    if (!check(["sName", "sEmail", "sPhone"])) { firstBad(); return; }
    S.account = { name: $("sName").value.trim(), email: $("sEmail").value.trim(), phone: $("sPhone").value.trim() };
    persist(); render(); toast("Welcome, " + S.account.name.split(" ")[0]); return;
  }
  if (f.id === "trackForm") { trackNo = $("trackIn").value; render(true); return; }
  if (f.id === "revForm") {
    if (!check(["rvName", "rvText"])) { firstBad(); return; }
    const id = route.arg; (S.reviews[id] = S.reviews[id] || []).unshift({ name: $("rvName").value.trim(), score: +$("rvScore").value, text: $("rvText").value.trim(), date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) });
    persist(); $("revList").innerHTML = reviewsHTML(S.reviews[id]); f.reset(); toast("Thanks, your review is up"); return;
  }
});

/* ---------- drawers ---------- */
let opener = null;
function openDrawer(id, from) {
  opener = from; const d = $(id);
  d.classList.add("on"); d.setAttribute("aria-hidden", "false"); $("scrim").classList.add("on");
  if (from) from.setAttribute("aria-expanded", "true");
  const f = d.querySelector("button, a, input"); if (f) f.focus();
}
function closeDrawers() {
  document.querySelectorAll(".drawer.on").forEach(d => { d.classList.remove("on"); d.setAttribute("aria-hidden", "true"); });
  $("scrim").classList.remove("on");
  if (opener) { opener.setAttribute("aria-expanded", "false"); opener.focus(); opener = null; }
}
$("scrim").addEventListener("click", closeDrawers);
addEventListener("keydown", e => { if (e.key === "Escape") closeDrawers(); });
$("drawerDepts").innerHTML = '<a class="row" href="#shop"><span class="dot" style="background:var(--yellow)">' + icon("layout-grid") + '</span>Everything</a>'
  + CATS.map(c => '<a class="row" href="#shop-' + c.id + '"><span class="dot" style="background:' + c.tint + '">' + icon(c.icon) + '</span>' + esc(c.label) + '</a>').join("")
  + '<a class="row" href="#deals"><span class="dot" style="background:var(--peach)">' + icon("tag") + '</span>Deals</a>';

/* ---------- static icons ---------- */
document.querySelectorAll("svg[data-i]").forEach(s => { s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.innerHTML = IC[s.dataset.i] || ""; });
$("year").textContent = new Date().getFullYear();

/* ---------- welcome ---------- */
function welcome() {
  const w = $("welcome");
  let seen = false; try { seen = sessionStorage.getItem("abby-welcomed") === "1"; } catch (e) {}
  if (seen || location.hash.length > 1 && location.hash !== "#home") { w.remove(); return; }
  const h = new Date().getHours();
  $("wGreet").textContent = (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + ", Minna.";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const steps = [["35%", "Plugging in"], ["75%", "Setting out today's prices"], ["100%", "Ready for you"]];
  let i = 0, timer;
  const tick = () => { if (i < steps.length) { $("wBar").style.width = steps[i][0]; $("wStep").textContent = steps[i][1]; i++; timer = setTimeout(tick, reduce ? 300 : 650); } else done(); };
  const done = () => {
    clearTimeout(timer); w.classList.add("gone");
    try { sessionStorage.setItem("abby-welcomed", "1"); } catch (e) {}
    setTimeout(() => w.remove(), 450); $("main").focus({ preventScroll: true });
  };
  $("wSkip").addEventListener("click", done);
  $("wSkip").focus({ preventScroll: true });
  setTimeout(tick, 250);
}

/* ---------- shared with the advisor ---------- */
window.STORE = { P, CATS, byId, icon, esc, naira, go, addToCart: (id, q) => addToCart(id, q || 1), cartLines, cartCount, subtotal, area: () => S.area, inMinna, MINNA, OUTSIDE, FREE_OVER, STD, EXPRESS, INSTALL, FAR, PROMO,
  setShop: (cat, q) => { F.cat = cat && catById(cat) ? cat : "all"; F.q = q || ""; if (route.name === "shop") render(true); else go("shop"); }, view: () => route.name + (route.arg ? " " + route.arg : "") };

/* ---------- start ---------- */
render();
welcome();
}
