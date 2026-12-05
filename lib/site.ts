/*
 * Client-side behaviour for the Dried Flower International site.
 * Ported verbatim from the original single-file build (index.html): a hash router
 * renders each view into <main id="app">, plus the enquiry list, search, lightbox,
 * theme toggle and scroll effects. Markup strings are unchanged so the UI is identical.
 */
import { PRODUCTS } from "./products";
import type { Collection, Product } from "./types";

type Opts = { finish: string; colour: string; custom: string; stick: string; length: string; bunch: string; qty: string; note: string };
type Entry = { k: string; id: string; o: Opts | null };
type Finish = { k: string; n: string; colours?: [string, string][]; pine?: boolean };

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

let started = false;

export function initSite(): void {
  if (started) return; // guard against React StrictMode double-invoking effects
  started = true;

  const COLS: Collection[] = [
    {id:"bouquet-decor", name:"Bouquet & Decor", cover:"lata-ball-natural",
     intro:"Woven balls, spirals and ready bouquets in lata, kambu, reed, palm and shola. The structural pieces that give an arrangement its rhythm."},
    {id:"curls-cones", name:"Curls & Cones", cover:"curly-ting-ting-red",
     intro:"Hand-curled springs, coils and cones in cane, palm, kambu and browny. Line and movement, in natural tones or eco-dyed."},
    {id:"exotics", name:"Exotics", cover:"lotus-pod",
     intro:"Pods, spears, seed heads and stems from India's forests and coasts. The statement pieces of a dried arrangement."},
    {id:"potpourri", name:"Potpourri", cover:"amra-pod-2",
     intro:"Slices, petals, pods and small cones, sized for bowls, sachets and fragrance blends."},
    {id:"shola", name:"Shola Flowers & Balls", cover:"shola-hard-rose",
     intro:"Roses, lotuses, dahlias and spheres hand-carved from shola pith, a feather-light, biodegradable wood that holds its shape for years."}
  ];
  const HERO = ["blue-pine","lotus-pod","shola-hard-rose","curly-ting-ting-red","palm-sun-spear","lata-ball-natural","cedar-rose"];
  const SIGNATURE = ["blue-pine","browny-arrow","palm-spear","lotus-pod","shola-protea","golden-stick-roll","jacaranda-petal","curly-ting-ting-yellow","cedar-rose","lata-ball-stripe-natural"];
  const EMAIL = "info@driedflowersintl.com";
  const byId: Record<string, Product> = Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
  PRODUCTS.forEach(p=>(p.aliases||[]).forEach(a=>byId[a]=p));
  const colById: Record<string, Collection> = Object.fromEntries(COLS.map(c=>[c.id,c]));
  const inCol = (id: string) => PRODUCTS.filter(p=>p.cat===id);
  const esc = (s: unknown) => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"} as Record<string, string>)[c]);
  const img = (slug: string) => `/img/${slug}.webp`;
  const tone = (p: Product) => {
    const s=(p.name+" "+p.spec).toLowerCase();
    if(/bleach|white wash|whitewash|white|cream|ivory/.test(s)) return "light";
    if(/red|orange|yellow|blue|gold|lavender|purple|pink/.test(s)) return "colour";
    return "natural";
  };
  const TONES: Record<string, string> = {all:"All", natural:"Natural", light:"White & bleached", colour:"Coloured & gilded"};
  const plate = (slug: string, name: string, cls="") => `<div class="plate ${cls}"><img src="${img(slug)}" alt="${esc(name)}" loading="lazy" decoding="async" onload="this.parentNode.classList.add('ld')" onerror="this.parentNode.classList.add('noimg')"><span class="ph">${esc(name)}</span></div>`;
  const photo = (key: string, cap: string, cls="", group="g", alt?: string) => `<figure class="photo ${cls}" data-lb="${group}" data-src="${img(key)}" data-cap="${esc(alt||cap)}" tabindex="0" role="button" aria-label="Enlarge photo: ${esc(alt||cap)}"><div class="fr"><img src="${img(key)}" alt="${esc(alt||cap)}" loading="lazy" decoding="async" onload="this.parentNode.classList.add('ld')"></div>${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`;
  /* ---------- customisation options (edit here to change what buyers can choose) ---------- */
  const PINE = ["blue-pine","pepe-cone","pepe-cone-2","pepe-cone-possy"];
  const FINISHES: Finish[] = [
    {k:"natural", n:"Natural"},
    {k:"bleached", n:"Bleached"},
    {k:"flocked", n:"Flocked", colours:[["Snow-white","#F2F0EA"],["Sand","#E2CC8E"],["Scarlet","#C8262E"],["Magenta","#A4166A"],["Royal blue","#1F2E9C"],["Emerald","#1F7A44"]]},

  ];
  const STICKS = ["Loose, no stick","Natural bamboo stick","White-wrapped stick","Stick coloured to match"];
  const LENGTHS = ["20 cm","30 cm","45 cm","60 cm","Custom length"];
  const BUNCHES = ["Single stems","Bunches of 6","Bunches of 10"];
  /* photo shown for a finish + colour on pine products */
  const PINE_PREVIEW: Record<string, string> = {"natural":"blue-pine","bleached":"studio/bleached-cones-packed","dyed:Scarlet":"studio/red-cones-drying",
    "flocked:Snow-white":"studio/cone-flocked-white","flocked:Sand":"studio/cone-ball-flocked-sand","frosted:Frosted blue":"studio/cones-frosted-blue-2","frosted:Frosted white":"studio/cones-white-wrapped-stems"};
  const hasStick = (p: Product) => p.cat!=="potpourri";
  const finishesFor = (p: Product) => FINISHES.filter(f=>!f.pine || PINE.includes(p.id));
  const defaultOpts = (p: Product): Opts => ({finish:"natural", colour:"", custom:"", stick: hasStick(p)?STICKS[0]:"", length:LENGTHS[1], bunch:BUNCHES[0], qty:"", note:""});
  function summary(o: Opts | null){
    if(!o) return "Standard, options to discuss";
    const f=FINISHES.find(x=>x.k===o.finish);
    const parts=[ (f?f.n:(({dyed:"Dyed",frosted:"Frosted tips"} as Record<string, string>)[o.finish]||"Natural")) + (o.colour ? (o.colour==="Custom" ? (o.custom?": "+o.custom:": custom colour") : ": "+o.colour) : "") ];
    if(o.stick){ parts.push(o.stick); if(o.stick!==STICKS[0]) { parts.push(o.length); parts.push(o.bunch); } }
    if(o.qty) parts.push(o.qty+" pcs");
    if(o.note) parts.push("Note: "+o.note);
    return parts.join(" · ");
  }
  let presetFinish: string | null = null; // set by finish links before opening a product
  const colourOf = (p: Product) => (p.spec.match(/(?:Colour|Finish|Accent):\s*(.+)/)||[])[1] || "";

  /* ---------- enquiry list ---------- */
  let bag: Entry[] = [];
  try { bag = JSON.parse(localStorage.getItem("dfi-enquiry")||"[]").map((e: string | Entry, i: number)=>typeof e==="string"?{k:e+"-"+i,id:e,o:null}:e).filter((e: Entry)=>e&&byId[e.id]); } catch(e) { bag = []; }
  const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const hasId = (id: string) => bag.some(e=>e.id===id);
  function bump(){ const n=$("bagN"); n.classList.add("pop"); setTimeout(()=>n.classList.remove("pop"),250); }
  function addConfigured(id: string, o: Opts){ bag.push({k:uid(), id, o}); saveBag(); bump(); toast(`Added ${byId[id].name} to your enquiry list`); refreshAdds(id); }
  function removeEntry(k: string){ const e=bag.find(x=>x.k===k); bag=bag.filter(x=>x.k!==k); saveBag(); if(e){ toast(`Removed ${byId[e.id].name}`); refreshAdds(e.id); } }
  function refreshAdds(id: string){ document.querySelectorAll<HTMLElement>(`[data-add="${id}"]`).forEach(b=>setAddState(b,id)); const n=$("inlist"); if(n&&n.dataset.id===id) n.textContent=inListText(id); }
  const inListText = (id: string) => { const c=bag.filter(e=>e.id===id).length; return c?`${c} configuration${c>1?"s":""} of this piece in your enquiry list`:""; };
  const saveBag = () => { try { localStorage.setItem("dfi-enquiry", JSON.stringify(bag)); } catch(e){} renderBag(); };
  function toggleBag(id: string){
    if(hasId(id)){ bag=bag.filter(e=>e.id!==id); toast(`Removed ${byId[id].name}`); saveBag(); }
    else { bag.push({k:uid(), id, o:null}); toast(`Added ${byId[id].name} to your enquiry list`); saveBag(); bump(); }
    refreshAdds(id);
  }
  function setAddState(b: HTMLElement, id: string){
    const on = hasId(id);
    b.classList.toggle("in", on);
    if(b.dataset.kind==="btn") b.innerHTML = on ? `In enquiry list ✓` : `Add to enquiry list <span class="arr">+</span>`;
    else { b.textContent = on ? "✓" : "+"; b.setAttribute("aria-label", (on?"Remove ":"Add ")+byId[id].name+(on?" from":" to")+" enquiry list"); }
  }
  function renderBag(){
    $("bagN").textContent = String(bag.length);
    const box = $("drawerItems");
    box.innerHTML = bag.length ? bag.map(e=>{const p=byId[e.id];return `<div class="it">${plate(p.imgs[0],p.name)}<div><h4><a href="#p-${p.id}">${esc(p.name)}</a></h4><small>${esc(summary(e.o))}</small></div><button data-rm="${e.k}">Remove</button></div>`}).join("")
      : `<p class="note" style="padding:24px 0">Your list is empty. Tap <b>+</b> on any piece to add it.</p>`;
    const picked = $("picked");
    if(picked) renderPicked();
  }
  document.addEventListener("click", e=>{
    const a=(e.target as HTMLElement).closest<HTMLElement>("[data-add]"); if(a){ e.preventDefault(); e.stopPropagation(); toggleBag(a.dataset.add!); return; }
    const r=(e.target as HTMLElement).closest<HTMLElement>("[data-rm]"); if(r){ removeEntry(r.dataset.rm!); return; }
    const pf=(e.target as HTMLElement).closest<HTMLElement>("[data-preset]"); if(pf){ presetFinish=pf.dataset.preset!; }
    const c=(e.target as HTMLElement).closest<HTMLElement>("[data-copy]"); if(c){ copy(c.dataset.copy!, c); return; }
  });
  const openDrawer = ()=>document.body.classList.add("drawer-open");
  const closeDrawer = ()=>document.body.classList.remove("drawer-open");
  $("bagBtn").onclick = openDrawer;
  $("drawerX").onclick = closeDrawer;
  $("scrim").onclick = closeDrawer;
  $("drawerGo").onclick = closeDrawer;
  document.addEventListener("keydown", e=>{ if(e.key==="Escape"){ closeDrawer(); document.body.classList.remove("menu-open"); }});

  let tt: ReturnType<typeof setTimeout> | undefined; function toast(m: string){ const t=$("toast"); t.textContent=m; t.classList.add("on"); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove("on"),2200); }
  function copy(text: string, el: HTMLElement){
    const done=()=>{ toast("Copied"); };
    try { navigator.clipboard.writeText(text).then(done, ()=>fallback()); } catch(e){ fallback(); }
    function fallback(){ const r=document.createRange(); const n=el.closest<HTMLElement>(".copyable")?.querySelector(".v")||el; r.selectNodeContents(n); const s=getSelection()!; s.removeAllRanges(); s.addRange(r); toast("Selected — press Ctrl/Cmd + C"); }
  }

  /* ---------- shared bits ---------- */
  const card = (p: Product) => `<a class="card" href="#p-${p.id}">
    <div class="cimg">${plate(p.imgs[0], p.name)}${p.extra?`<img class="alt" src="${img(p.extra[0].f)}" alt="" loading="lazy" decoding="async">`:""}</div>${p.featured?`<span class="badge">Signature</span>`:""}
    <button class="add" data-add="${p.id}" aria-label="Add ${esc(p.name)} to enquiry list">+</button>
    <div class="meta"><div><h3>${esc(p.name)}</h3><div class="sub">${esc(colourOf(p) || colById[p.cat].name)}${p.extra?` · <span class="fin">${p.extra.length} finish photo${p.extra.length>1?"s":""}</span>`:""}</div></div></div>
  </a>`;
  const marquee = (words: string[]) => `<div class="marq" aria-hidden="true"><div class="track">${[...words,...words].map(w=>`<span>${esc(w)}</span>`).join("")}</div></div>`;
  const band = (title: string, sub: string) => `<section class="band"><div class="wrap">
    <h2 class="display h2">${title}</h2>
    <div class="side"><span class="eyebrow">${sub}</span><a class="btn" href="#contact">Start an enquiry <span class="arr">→</span></a></div>
  </div></section>`;
  const STEPS = [
    ["Procuring","Fresh flowers and botanicals from trusted farms and suppliers, selected for size, shape and colour to international standards."],
    ["Drying & preservation","Air drying, oven and dehydrator drying, and silica-gel preservation for the most delicate blooms."],
    ["Customisation","Colours, shapes and finishes tailored to each client, with retail-ready packaging and branding."],
    ["Quality assurance","Every piece inspected for damage, graded by size, shape and colour, and fumigated to phytosanitary standards."],
    ["Packaging","Wrapped in soft tissue and packed in sturdy, moisture-resistant, eco-friendly cartons. Bespoke labelling on request."],
    ["Documentation","Phytosanitary certificates, certificates of origin and commercial invoices prepared for smooth customs clearance."],
    ["Shipping","Air freight for speed or sea freight for volume, with shipment updates until delivery."]
  ];

  /* ---------- views ---------- */
  function vHome(){
    const total = PRODUCTS.length;
    return `<section class="hero"><div class="wrap grid">
      <div class="copy">
        <span class="eyebrow">Natural dried flowers · Kolkata, India</span>
        <h1 class="display h1"><span>Nature is</span><span class="l2"><em>forever.</em></span></h1>
        <p class="lead">Dried botanicals, exotics, potpourri and hand-carved shola flowers, made in Kolkata since 1997 and shipped to florists, designers and wholesalers worldwide.</p>
        <div class="ctas"><a class="btn solid" href="#collections">Explore the collections <span class="arr">→</span></a><a class="link" href="#contact">Request a quote</a></div>
      </div>
      <div class="stage" id="stage">
        <div class="frame">${HERO.map((s,i)=>`<img src="${img(s)}" alt="${esc(byId[s].name)}" class="${i?"":"on"}" onerror="this.style.display='none'">`).join("")}</div>
        <div class="tick">${HERO.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>
        <div class="cap"><b id="heroName">${esc(byId[HERO[0]].name)}</b><span id="heroCol">${esc(colById[byId[HERO[0]].cat].name)}</span></div>
      </div>
    </div></section>

    ${marquee(["Blue Pine","Lotus Pod","Shola Rose","Curly Ting Ting","Palm Sun Spear","Cedar Rose","Jacaranda Petal","Lata Ball","Golden Mushroom","Browny Arrow"])}

    <section class="sec"><div class="wrap feat">
      <div class="vis">
        <a class="main" id="featMain" href="#p-blue-pine" style="display:block">${plate("blue-pine","Blue Pine")}</a>
      </div>
      <div class="txt"><span class="eyebrow">Signature product</span>
        <h2 class="display h2" style="margin:16px 0 22px">Blue <em>Pine.</em></h2>
        <p class="prose">Whole pine cones, dried in our open-air beds and graded by hand. Our most requested piece, supplied loose or on sticks, and finished to order.</p>
        <div class="swrow">
          <a href="#p-blue-pine" data-preset="natural" data-img="blue-pine"><i style="background:#6B4A33"></i>Natural</a>
          <a href="#p-blue-pine" data-preset="bleached" data-img="studio/bleached-cones-packed"><i style="background:#E9DFC9"></i>Bleached</a>
          <a href="#p-blue-pine" data-preset="flocked:Snow-white" data-img="studio/cone-flocked-white"><i style="background:#F2F0EA"></i>Snow-white</a>
          <a href="#p-blue-pine" data-preset="flocked:Sand" data-img="studio/cone-ball-flocked-sand"><i style="background:#E2CC8E"></i>Flocked sand</a>
        </div>
        <div class="ctas" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center"><a class="btn solid" href="#p-blue-pine">Customise Blue Pine <span class="arr">→</span></a><a class="link" href="#pine">See every pine finish</a></div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">The house</span><h2 class="display h2" style="margin-top:16px">From a small Kolkata workshop to a <em>6,000&nbsp;m²</em> atelier.</h2></div>
        <p class="d">What began in 1997 as a tiny office-cum-workshop is now a production facility of more than 6,000 square metres, supplying natural dried flowers and handmade décor to clients around the world.</p></div>
      <div class="figs">
        <div><b>1997</b><span>Founded in Kolkata, West Bengal</span></div>
        <div><b>6,000+</b><span>Square metres of production space</span></div>
        <div><b>${total}</b><span>Natural products in the catalogue</span></div>
        <div><b>5</b><span>Collections, from exotics to shola</span></div>
        <div><b>Air &amp; sea</b><span>Export shipping, documentation included</span></div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">Collections</span><h2 class="display h2" style="margin-top:16px">Five families of <em>dried</em> botanicals.</h2></div>
        <p class="d">Every piece is dried, graded and finished by hand. Browse a collection to see each product, its finish and its uses.</p></div>
      <div class="cidx" id="cidx">${COLS.map((c,i)=>`<a href="#c-${c.id}" data-cover="${c.cover}">
        <span class="no">0${i+1}</span>
        <span class="th">${plate(c.cover,c.name)}</span>
        <span class="nm">${esc(c.name)}</span>
        <span class="cc">${inCol(c.id).length} pieces</span>
        <span class="ar">→</span></a>`).join("")}</div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="rail-h"><div><span class="eyebrow">Signature pieces</span><h2 class="display h2" style="margin-top:16px">Most asked for.</h2></div>
        <div class="rail-ctl"><button data-rail="-1" aria-label="Previous">←</button><button data-rail="1" aria-label="Next">→</button></div></div>
      <div class="rail" id="rail">${SIGNATURE.map(s=>card(byId[s])).join("")}</div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap split">
      <div class="img"><div class="duo">${photo("studio/stem-set-white","Bleached stem set","","home-c")}${photo("studio/pods-flocked-magenta","Flocked pods, magenta","","home-c")}</div></div>
      <div class="txt"><span class="eyebrow">Customisation</span>
        <h2 class="display h2" style="margin:16px 0 22px">Bleached, coloured, <em>flocked.</em></h2>
        <p class="prose">We soften natural pigment to a pale, neutral palette, hand-dye in batches with water-based colours, and flock surfaces to a velvet finish, matched to your brand, event or season.</p>
        <div style="display:flex;gap:28px;flex-wrap:wrap;margin-top:30px"><a class="link" href="#pine">Pine cones</a><a class="link" href="#bleaching">Bleaching &amp; colouring</a><a class="link" href="#flocking">Flocking</a></div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">Our process</span><h2 class="display h2" style="margin-top:16px">Seven steps from field to <em>freight.</em></h2></div>
        <p class="d"><a class="link" href="#process">See the full process</a></p></div>
      <div class="steps">${STEPS.map((s,i)=>`<div><b>${i+1}</b><h4>${s[0]}</h4><p>${s[1]}</p></div>`).join("")}</div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">Inside the atelier</span><h2 class="display h2" style="margin-top:16px">Dried in the open, <em>finished</em> by hand.</h2></div>
        <p class="d">Stems are laid out to dry in our yard on the edge of Kolkata, then dyed, flocked or bleached in small batches before they are graded and packed.</p></div>
      <div class="strip">
        ${photo("studio/drying-yard","Drying beds in our yard","tall","home-a")}
        ${photo("studio/red-cones-drying","Dyed cones setting on racks","sq","home-a")}
        ${photo("studio/bleached-cones-packed","Bleached cones, packed for export","tall","home-a")}
      </div>
    </div></section>

    <section class="sec quote"><div class="wrap"><p class="display">“Nature is the best art.”</p><span class="eyebrow">The belief behind every piece we make</span></div></section>
    ${band("Building a range, a store or an event? <em>Let's talk.</em>","Wholesale · Export · Custom finishes")}`;
  }

  function vCollections(colId?: string){
    const c = colId ? colById[colId] : null;
    const list = c ? inCol(c.id) : PRODUCTS;
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i>${c?`<a href="#collections">Collections</a><i>/</i><span>${esc(c.name)}</span>`:`<span>Collections</span>`}</div>
      <div class="row"><div class="t"><span class="eyebrow">${c?`Collection · ${list.length} pieces`:`All collections · ${PRODUCTS.length} pieces`}</span>
        <h1 class="display h1" style="margin-top:18px">${c?esc(c.name).replace("&amp;","<em>&amp;</em>"):"The <em>catalogue</em>"}</h1></div>
        <p class="d">${c?c.intro:"Natural dried flowers and handmade décor in five collections. Filter by finish, search by name, and add pieces to your enquiry list as you go."}</p></div>
    </div></section>
    <div class="tools-bar"><div class="wrap">
      <div class="tabs" role="tablist" id="colTabs">
        <button data-col="" class="${c?"":"on"}">All<span>${PRODUCTS.length}</span></button>
        ${COLS.map(x=>`<button data-col="${x.id}" class="${c&&c.id===x.id?"on":""}">${esc(x.name)}<span>${inCol(x.id).length}</span></button>`).join("")}
      </div>
      <div class="tb2">
        <div class="tabs" id="toneTabs">${Object.entries(TONES).map(([k,v],i)=>`<button data-tone="${k}" class="${i?"":"on"}">${v}</button>`).join("")}</div>
        <label class="srch"><span aria-hidden="true">⌕</span><input id="q" type="search" placeholder="Search pieces" aria-label="Search pieces"></label>
        <select class="sortsel" id="sortSel" aria-label="Sort pieces"><option value="sig">Signature first</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select>
      </div>
    </div></div>
    <section class="wrap" style="padding-bottom:clamp(64px,10vw,140px)">
      <p class="count" id="count"></p>
      <div class="grid-p" id="grid" style="margin-top:24px"></div>
    </section>
    ${band("Can't see the size or finish you need? <em>Ask us.</em>","Custom colours · Packing · Private label")}`;
  }
  function wireCollections(colId?: string){
    let tone_="all", q="", sort_="sig";
    const grid=$("grid"), count=$("count");
    const draw=()=>{
      const base = colId ? inCol(colId) : PRODUCTS;
      const ql=q.trim().toLowerCase();
      let list = base.filter(p=>(tone_==="all"||tone(p)===tone_) && (!ql || (p.name+" "+p.desc+" "+p.spec).toLowerCase().includes(ql)));
      if(sort_!=="sig"){ list=[...list].sort((a,b)=>a.name.localeCompare(b.name)); if(sort_==="za") list.reverse(); }
      count.textContent = `Showing ${list.length} of ${base.length} pieces`;
      grid.innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1">No pieces match “${esc(q)}”. Try another name or clear the filter.</div>`;
      grid.querySelectorAll<HTMLElement>("[data-add]").forEach(b=>setAddState(b,b.dataset.add!));
    };
    $("colTabs").onclick=e=>{const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return; location.hash = b.dataset.col ? "c-"+b.dataset.col : "collections";};
    $("toneTabs").onclick=e=>{const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return; tone_=b.dataset.tone!; document.querySelectorAll("#toneTabs button").forEach(x=>x.classList.toggle("on",x===b)); draw();};
    $("q").oninput=e=>{q=(e.target as HTMLInputElement).value; draw();};
    $("sortSel").onchange=e=>{sort_=(e.target as HTMLInputElement).value; draw();};
    draw();
  }

  const galOf = (p: Product) => [...p.imgs.map(f=>({f,c:"",pic:false})), ...(p.extra||[]).map(e=>({f:e.f,c:e.c,pic:true}))];
  function cfgHTML(p: Product){
    const fins = finishesFor(p);
    return `<div class="cfg" id="cfg">
      <h4>Customise this piece</h4>
      <fieldset class="grp"><legend>Finish</legend><div class="opts">${fins.map(f=>`<button type="button" class="pill" data-finish="${f.k}" aria-pressed="false">${f.n}</button>`).join("")}</div></fieldset>
      <fieldset class="grp" id="g-colour" hidden><legend>Colour</legend><div class="opts" id="swatches"></div><div class="swname" id="swname"></div>
        <div id="customWrap" hidden><input type="text" id="cfg-custom" placeholder="Describe your colour, or give a Pantone reference" aria-label="Custom colour"></div></fieldset>
      ${hasStick(p)?`<fieldset class="grp"><legend>Stick</legend><div class="opts">${STICKS.map(x=>`<button type="button" class="pill" data-stick="${x}" aria-pressed="false">${x}</button>`).join("")}</div></fieldset>
      <div class="two" id="g-stickdet" hidden>
        <fieldset class="grp"><legend>Stick length</legend><div class="opts">${LENGTHS.map(x=>`<button type="button" class="pill" data-length="${x}" aria-pressed="false">${x}</button>`).join("")}</div></fieldset>
        <fieldset class="grp"><legend>Packed as</legend><div class="opts">${BUNCHES.map(x=>`<button type="button" class="pill" data-bunch="${x}" aria-pressed="false">${x}</button>`).join("")}</div></fieldset>
      </div>`:""}
      <div class="two">
        <div class="grp"><label for="cfg-qty">Quantity (pieces)</label><input type="number" id="cfg-qty" min="1" step="1" inputmode="numeric" placeholder="e.g. 5,000"></div>
        <div class="grp"><label for="cfg-note">Notes</label><input type="text" id="cfg-note" placeholder="Sizes, packing, destination…"></div>
      </div>
      <p class="sum" id="cfg-sum"></p>
      <div class="acts"><button type="button" class="btn solid" id="cfg-add">Add to enquiry list <span class="arr">+</span></button><a class="btn" href="#contact" id="cfg-quote">Request a quote</a></div>
      <p class="inlist" id="inlist" data-id="${p.id}">${inListText(p.id)}</p>
    </div>`;
  }
  function vProduct(p: Product){
    const c = colById[p.cat], list = inCol(p.cat), i = list.indexOf(p);
    const prev = list[(i-1+list.length)%list.length], next = list[(i+1)%list.length];
    const rel = [1,2,3,4].map(k=>list[(i+k)%list.length]).filter(x=>x!==p);
    const col = colourOf(p);
    const gal = galOf(p);
    return `<section class="wrap"><div class="crumbs" style="margin-top:clamp(24px,3vw,40px)"><a href="#home">Home</a><i>/</i><a href="#collections">Collections</a><i>/</i><a href="#c-${c.id}">${esc(c.name)}</a><i>/</i><span>${esc(p.name)}</span></div>
    <div class="pd">
      <div class="gal">
        <div id="mainPlate">${plate(p.imgs[0], p.name)}</div>
        <p class="gcap" id="gcap"></p>
        ${gal.length>1?`<p class="hint" id="galHint"></p>`:""}
        ${gal.length>1?`<div class="th">${gal.map((g,k)=>`<button data-k="${k}" class="${k?"":"on"}" aria-label="View ${esc(g.c||"product photo")}">${plate(g.f,p.name,g.pic?"pic":"")}</button>`).join("")}</div>`:""}
      </div>
      <div class="info">
        <span class="eyebrow">${p.featured?"Signature product · ":""}${esc(c.name)} · ${String(i+1).padStart(2,"0")} / ${String(list.length).padStart(2,"0")}</span>
        <h1 class="display h1">${esc(p.name)}</h1>
        <p class="desc">${esc(p.desc)}</p>
        ${cfgHTML(p)}
        <dl class="spec">
          <div><dt>Collection</dt><dd><a href="#c-${c.id}">${esc(c.name)}</a></dd></div>
          ${col?`<div><dt>Colour / finish</dt><dd>${esc(col)}</dd></div>`:`<div><dt>Colour / finish</dt><dd>Natural · custom dyeing on request</dd></div>`}
          ${(p.extra||[]).length?`<div><dt>Finishes shown</dt><dd>${[...new Set(p.extra!.map(e=>e.c.split(",")[0]))].map(esc).join(" · ")}</dd></div>`:""}
          <div><dt>Supply</dt><dd>Wholesale &amp; export. Sizes, packing and minimum order on request.</dd></div>
        </dl>
        <div class="lists">
          ${p.feats.length?`<div><h4>Characteristics</h4><ul>${p.feats.map(f=>`<li>${esc(f)}</li>`).join("")}</ul></div>`:""}
          ${p.uses.length?`<div><h4>Made for</h4><ul>${p.uses.map(f=>`<li>${esc(f)}</li>`).join("")}</ul></div>`:""}
        </div>

        <div class="pn"><a href="#p-${prev.id}"><small>← Previous</small><span>${esc(prev.name)}</span></a><a href="#p-${next.id}"><small>Next →</small><span>${esc(next.name)}</span></a></div>
      </div>
    </div></section>
    <section class="sec"><div class="wrap">
      <div class="rail-h"><div><span class="eyebrow">Also in ${esc(c.name)}</span><h2 class="display h2" style="margin-top:16px">Pairs well with.</h2></div><a class="link" href="#c-${c.id}">View all ${list.length}</a></div>
      <div class="grid-p">${rel.map(card).join("")}</div>
    </div></section>`;
  }
  function wireProduct(p: Product){
    const gal = galOf(p);
    const showImg = (key: string, pic: boolean, cap?: string) => {
      $("mainPlate").innerHTML = plate(key, p.name, pic?"pic":"");
      $("gcap").textContent = cap||"";
      document.querySelectorAll<HTMLElement>(".gal .th button").forEach(x=>x.classList.toggle("on", gal[+x.dataset.k!].f===key));
    };
    document.querySelectorAll<HTMLElement>(".gal .th button").forEach(b=>b.onclick=()=>{ const g=gal[+b.dataset.k!]; showImg(g.f,g.pic,g.c); });
    /* configurator */
    const o = defaultOpts(p);
    if(presetFinish){ const [f,c]=presetFinish.split(":"); if(finishesFor(p).some(x=>x.k===f)){ o.finish=f; o.colour=c||""; } presetFinish=null; }
    const cfg = $("cfg");
    const fin = () => FINISHES.find(x=>x.k===o.finish)!;
    function preview(){
      let key: string | null = null, cap="";
      if(PINE.includes(p.id)){
        key = PINE_PREVIEW[o.finish+":"+o.colour] || PINE_PREVIEW[o.finish] || null;
        if(o.stick===STICKS[2] && o.finish!=="natural" && !key) key="studio/cones-white-wrapped-stems";
      }
      if(!key){ const word=({dyed:"dyed",flocked:"flocked",bleached:"bleached",frosted:"frosted"} as Record<string, string>)[o.finish];
        const e=(p.extra||[]).find(e=>word && e.c.toLowerCase().includes(word) && (!o.colour || e.c.toLowerCase().includes(o.colour.toLowerCase())));
        if(e){ key=e.f; cap=e.c; } }
      if(!key && o.finish==="natural") key=p.imgs[0];
      if(key){ const g=gal.find(x=>x.f===key); showImg(key, g?g.pic:key.startsWith("studio/"), g?g.c:cap); }
    }
    function paint(){
      cfg.querySelectorAll<HTMLElement>("[data-finish]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.finish===o.finish)));
      const f=fin(), gc=$("g-colour");
      gc.hidden = !f.colours;
      if(f.colours){
        if(!o.colour || (o.colour!=="Custom" && !f.colours.some(c=>c[0]===o.colour))) o.colour=f.colours[0][0];
        $("swatches").innerHTML = f.colours.map(([n,h])=>`<button type="button" class="sw" style="background:${h}" data-colour="${n}" aria-pressed="${o.colour===n}" aria-label="${n}" title="${n}"></button>`).join("")
          + `<button type="button" class="sw custom" data-colour="Custom" aria-pressed="${o.colour==="Custom"}" aria-label="Custom colour" title="Custom colour"></button>`;
        $("swname").textContent = o.colour==="Custom" ? "Custom colour" : o.colour;
        $("customWrap").hidden = o.colour!=="Custom";
      } else o.colour="";
      cfg.querySelectorAll<HTMLElement>("[data-stick]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.stick===o.stick)));
      cfg.querySelectorAll<HTMLElement>("[data-length]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.length===o.length)));
      cfg.querySelectorAll<HTMLElement>("[data-bunch]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.bunch===o.bunch)));
      const sd=$("g-stickdet"); if(sd) sd.hidden = !o.stick || o.stick===STICKS[0];
      o.qty=$<HTMLInputElement>("cfg-qty").value.trim(); o.note=$<HTMLInputElement>("cfg-note").value.trim(); o.custom=($<HTMLInputElement>("cfg-custom") as HTMLInputElement | null)?.value?.trim()||"";
      $("cfg-sum").innerHTML = `<b>Your selection:</b> ${esc(summary(o))}`;
      const mb=$("mbarSum"); if(mb) mb.textContent=summary(o);
    }
    cfg.addEventListener("click", e=>{
      const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return;
      if(b.dataset.finish){ o.finish=b.dataset.finish; o.colour=""; paint(); preview(); }
      else if(b.dataset.colour){ o.colour=b.dataset.colour; paint(); preview(); }
      else if(b.dataset.stick){ o.stick=b.dataset.stick; paint(); preview(); }
      else if(b.dataset.length){ o.length=b.dataset.length; paint(); }
      else if(b.dataset.bunch){ o.bunch=b.dataset.bunch; paint(); }
    });
    cfg.addEventListener("input", paint);
    $("cfg-add").onclick=()=>{ paint(); addConfigured(p.id, {...o}); };
    $("cfg-quote").onclick=()=>{ paint(); addConfigured(p.id, {...o}); };
    paint(); if(o.finish!=="natural") preview();
    enhanceProduct();
  }

  function vAbout(){
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i><span>About</span></div>
      <div class="row"><div class="t"><span class="eyebrow">About us</span><h1 class="display h1" style="margin-top:18px">Rooted in <em>Kolkata</em>, grown for the world.</h1></div>
      <p class="d">A producer and exporter of natural dried flowers that has spent more than two decades growing into home decoration.</p></div>
    </div></section>
    <section class="sec tight" style="padding-top:0"><div class="wrap split">
      <div class="img"><div class="duo">${photo("studio/drying-yard","Our drying yard","","about")}${photo("studio/warehouse","Raw botanicals in store","","about")}</div></div>
      <div class="txt">
        <p class="pull">Our journey began in 1997, in a tiny office-cum-workshop in Kolkata, West Bengal.</p>
        <div class="prose" style="margin-top:26px"><p>From that small space we have grown into a production facility of more than 6,000 square metres. In just over two decades we have become a producer and exporter of natural dried flowers, and diversified into home decoration.</p>
        <p>“Nature is forever” is how we think about our products: natural, eco-friendly and handcrafted for the home. Our raw materials are mostly sourced sustainably from local natural resources, and the diverse crafts of our region give us an edge few can match.</p>
        <p>Buying handmade supports independent designers and artisans. We believe innovation across the value chain is the key to lasting success, and that commitment, integrity and perseverance are what give our craftsmanship its range.</p></div>
      </div>
    </div></section>

    <section class="sec"><div class="wrap founder">
      <figure class="fphoto"><img src="/founder.webp" alt="Karan Goyal, founder of Dried Flower International" loading="lazy" decoding="async"><figcaption>Karan Goyal · Founder</figcaption></figure>
      <div class="txt"><span class="eyebrow">About the owner</span>
        <h2 class="display h2" style="margin:16px 0 24px">Karan <em>Goyal</em></h2>
        <div class="prose"><p>Karan Goyal founded the business in 1997, while still a college student in Kolkata. Inspired by the beauty of flowers, he set out to build a company that combines artistry, sustainability and quality.</p>
        <p>Under his leadership the company has blended traditional craftsmanship with modern technology, earning industry recognition and the trust of florists, decorators and wholesalers around the world.</p></div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">The facility</span><h2 class="display h2" style="margin-top:16px">More than 6,000&nbsp;m² of <em>craft.</em></h2></div>
        <p class="d">Drying beds, finishing rooms and a packing floor in Madhyamgram, on the edge of Kolkata.</p></div>
      <div class="strip">
        ${photo("studio/cones-drying-field","Thousands of stems drying at once","tall","about-f")}
        ${photo("studio/cones-drying-racks","Finished cones on drying racks","sq","about-f")}
        ${photo("studio/balls-on-sticks-packed","Natural balls, wired and packed","tall","about-f")}
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">Vision &amp; goals</span><h2 class="display h2" style="margin-top:16px">Where we are <em>going.</em></h2></div></div>
      <div class="goals">
        <div><h4>Domestic excellence</h4><p>To be India's go-to dried flower brand, with a diverse, high-quality range.</p></div>
        <div><h4>International expansion</h4><p>To become a leading exporter and a trusted global supplier that showcases India's flora.</p></div>
        <div><h4>Sustainability &amp; ethics</h4><p>Responsible sourcing and sustainable drying methods at every stage.</p></div>
        <div><h4>Customer first</h4><p>Personalised service and long-term relationships with florists, decorators and wholesalers.</p></div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap vm">
      <div><span class="eyebrow">Our vision</span><p class="display">To be a global leader in dried flowers customised to each client's needs, without compromising on quality, so that dried flowers are associated with our name.</p></div>
      <div><span class="eyebrow">Our mission</span><p class="display">To work closely with inspired designers, turn their ideas into real products, and share that beauty with the world.</p></div>
    </div></section>
    ${band("See what two decades of craft <em>looks like.</em>","172 pieces · 5 collections")}`;
  }

  function vProcess(){
    const extra: Record<number, string[]> = {
      1:["Air drying","Oven and dehydrator drying","Silica-gel preservation for delicate flowers","Colour enhancement or flocking where required"],
      3:["Inspection for damage","Grading by size, shape and colour","Fumigation to phytosanitary standards"],
      5:["Phytosanitary certificates","Certificates of origin","Commercial invoices"]
    };
    const figs: Record<number, string[]> = {
      0:["studio/warehouse","Raw botanicals in store","sq"],
      1:["studio/drying-yard","Open-air drying beds"],
      2:["studio/red-cones-drying","Hand-dyed cones setting on racks"],
      3:["studio/cones-graded-racks","Cones graded and set out for inspection"],
      4:["studio/dfi-export-carton","Packed in our branded export cartons, ready to ship"],
      5:["studio/export-documents","Phytosanitary, origin and invoice paperwork prepared in-house"],
      6:["studio/dfi-air-sea-freight","Air freight for speed, sea freight for volume"]
    };
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i><span>Our process</span></div>
      <div class="row"><div class="t"><span class="eyebrow">Our process</span><h1 class="display h1" style="margin-top:18px">Quality, customisation, <em>reliability.</em></h1></div>
      <p class="d">Exporting dried flowers well means getting seven things right, in order. This is how every shipment leaves our facility.</p></div>
    </div></section>
    <section class="wrap" style="padding-bottom:clamp(64px,10vw,140px)"><div class="plist">
      ${STEPS.map((s,i)=>`<article class="${figs[i]?"hasfig":""}"><span class="n">${String(i+1).padStart(2,"0")}</span><h3>${s[0]}</h3><div class="b"><p>${s[1]}</p>${extra[i]?`<ul>${extra[i].map(x=>`<li>${x}</li>`).join("")}</ul>`:""}</div>${figs[i]?`<div class="fig">${photo(figs[i][0],figs[i][1],figs[i][2]||"land","proc")}</div>`:""}</article>`).join("")}
    </div>
    <p class="prose" style="margin-top:40px">Together with our customisation services, this process is built to meet or exceed expectations for retail, décor and personal use.</p>
    </section>
    ${band("Ready to plan a <em>shipment?</em>","Air freight · Sea freight · Full documentation")}`;
  }

  function vBleaching(){
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i><span>Customisation</span><i>/</i><span>Bleaching &amp; colouring</span></div>
      <div class="row"><div class="t"><span class="eyebrow">Customisation</span><h1 class="display h1" style="margin-top:18px">Bleaching &amp; <em>colouring.</em></h1></div>
      <p class="d">Two ways to take a natural botanical somewhere new: lift its colour to a soft neutral, or give it a lasting hue of your choosing.</p></div>
    </div></section>
    <section class="sec tight" style="padding-top:0"><div class="wrap">
      <div class="head" style="margin-bottom:36px"><div class="t"><span class="eyebrow">The palette</span><h2 class="display h2" style="margin-top:16px">One stem set, <em>six</em> finishes.</h2></div>
        <p class="d">The same set of stems (palm spear, palm curl, pine cone, ball and pods) in our standard bleached and dyed shades. Custom colours are matched on request.</p></div>
      <div class="palette">
        ${[["stem-set-white","Bleached white","Bleached"],["stem-set-grey","Dove grey","Dyed"],["stem-set-lilac","Lilac","Dyed"],["stem-set-blush","Blush pink","Dyed"],["stem-set-peach","Peach","Dyed"],["stem-set-scarlet","Scarlet","Dyed"]]
          .map(([k,n,t])=>photo("studio/"+k,`<b>${n}</b>${t}`,"tall","palette","Stem set, "+n)).join("")}
      </div>
    </div></section>
    <section class="sec"><div class="wrap method">
      <div class="l"><span class="eyebrow">Bleaching</span><h2 class="display h2" style="margin:16px 0 22px">A soft, <em>neutral</em> palette.</h2>
        <p class="prose">Bleaching removes natural pigment from dried flowers, leaving pale, understated tones that sit easily in minimalist, modern, rustic or vintage designs.</p>
        <div class="duo" style="margin-top:34px">${photo("studio/whitewash-cones-drying","White-washed cones drying","","bleach")}${photo("studio/bleached-cones-packed","Bleached cones, packed","","bleach")}</div></div>
      <div class="r"><ol class="olist">
        <li><div><b>Select</b><span>Only high-quality flowers go forward for bleaching.</span></div></li>
        <li><div><b>Clean</b><span>Each piece is gently cleaned to remove dust and debris.</span></div></li>
        <li><div><b>Bleach</b><span>Eco-friendly agents lighten the colour while we monitor the flower's structure.</span></div></li>
        <li><div><b>Neutralise</b><span>Residual chemicals are neutralised so the finish is safe and stable.</span></div></li>
        <li><div><b>Dry &amp; inspect</b><span>Flowers are dried and checked for a uniform finish.</span></div></li>
      </ol></div>
    </div></section>
    <section class="wrap"><div class="bens">
      <div><h4>A versatile base</h4><p>Neutral tones suit minimalist, modern, rustic and vintage designs alike.</p></div>
      <div><h4>Better texture &amp; life</h4><p>The process refines texture and helps pieces last longer.</p></div>
      <div><h4>Pairs with anything</h4><p>Subtle shades sit comfortably beside other décor and colours.</p></div>
    </div></section>
    <section class="sec"><div class="wrap method">
      <div class="l"><span class="eyebrow">Colouring</span><h2 class="display h2" style="margin:16px 0 22px">Colour that <em>lasts.</em></h2>
        <p class="prose">Eco-friendly dyes give dried flowers long-lasting hues across a wide range of shades, matched to a theme, a brand or an event, while keeping their natural texture.</p>
        <div class="duo" style="margin-top:34px">${photo("studio/red-cones-drying","Dyed cones setting on racks","","colour")}${photo("studio/springs-dyed-red","Dyed springs on sticks","","colour")}</div></div>
      <div class="r"><ol class="olist">
        <li><div><b>Prepare</b><span>Flowers are cleaned and prepared for even dye absorption.</span></div></li>
        <li><div><b>Hand-dye</b><span>Small batches are dyed by hand with water-based, non-toxic dyes.</span></div></li>
        <li><div><b>Controlled drying</b><span>Pieces dry in a controlled environment to prevent fading.</span></div></li>
        <li><div><b>Colour check</b><span>Every flower is checked for consistency of colour.</span></div></li>
      </ol>
      <p class="prose" style="margin-top:30px">Bold looks for weddings, events and home décor, in shades chosen to match your brand.</p></div>
    </div></section>
    ${band("Have a palette in mind? <em>Send it to us.</em>","Bleached · Dyed · Gilded")}`;
  }

  const FLOCKED = [
    ["pods-flocked-crimson","Crimson pods and lotus pod","red"],["lotus-pod-flocked-blue","Lotus pod, royal blue","blue"],["leaves-flocked-green","Leaves, emerald","green"],
    ["cone-flocked-white","Pine cone, snow-white","white"],["pods-flocked-red","Assorted pods, scarlet","red"],["twigs-flocked-blue","Twigs, royal blue","blue"],
    ["sprig-flocked-green-2","Sprig, forest green","green"],["ball-flocked-magenta","Ball, magenta","red"],["petals-flocked-blue","Petals, royal blue","blue"],
    ["rose-flocked-white","Rose, snow-white","white"],["heart-flocked-red","Heart pods on sticks, scarlet","red"],["coral-flocked-blue-red","Coral stems, blue and red","blue"],
    ["sprig-flocked-green","Leaf sprig, green","green"],["cone-ball-flocked-sand","Cone and ball, sand","white"],["springs-flocked-blue","Springs, royal blue","blue"],
    ["rope-ball-flocked-red","Rope ball, scarlet","red"],["flower-flocked-white","Open flower, snow-white","white"],["twig-flocked-blue","Branch, royal blue","blue"],
    ["coil-flocked-white","Coil, snow-white","white"],["garland-flocked-blue","Garland, royal blue","blue"],["curl-flocked-blue","Curl, royal blue","blue"],
    ["cones-frosted-blue","Pine cones with frosted tips","blue"],["pods-flocked-magenta","Assorted pods, magenta","red"]
  ];
  function wireFlocking(){
    const chips=$("fchips"); if(!chips) return;
    chips.onclick=e=>{ const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return;
      chips.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
      document.querySelectorAll<HTMLElement>("#masonry .photo").forEach(f=>f.hidden = b.dataset.f!=="all" && f.dataset.t!==b.dataset.f); };
  }
  function vPine(){
    const fins=[
      ["pepe-cone-posy-natural","Natural","Dried whole and left as nature made it.","natural"],
      ["bleached-cones-packed","Bleached","Lifted to a pale, even cream.","bleached"],
      ["cone-flocked-white","Flocked snow-white","A soft velvet pile, like fresh snow.","flocked:Snow-white"],
      ["cone-ball-flocked-sand","Flocked colours","Sand, scarlet, magenta, royal blue, emerald.","flocked:Sand"]];
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i><span>Customisation</span><i>/</i><span>Pine cones</span></div>
      <div class="row"><div class="t"><span class="eyebrow">Customisation</span><h1 class="display h1" style="margin-top:18px">Pine, <em>your way.</em></h1></div>
      <p class="d">Blue Pine is the piece we are asked for most. Choose the finish, the colour and how the cones are mounted, and we produce them to order.</p></div>
    </div></section>
    <section class="sec tight" style="padding-top:0"><div class="wrap">
      <div class="head" style="margin-bottom:36px"><div class="t"><span class="eyebrow">01 · Finish</span><h2 class="display h2" style="margin-top:16px">Four ways to <em>finish</em> a cone.</h2></div>
        <p class="d">Tap a finish to open Blue Pine with it already selected.</p></div>
      <div class="fins four">${fins.map(([k,n,d,pre])=>`<div>${photo("studio/"+k,`<b>${n}</b><span>${d}</span>`,"tall","pine-f","Blue Pine, "+n)}<a class="link go" href="#p-blue-pine" data-preset="${pre}">Choose ${n.toLowerCase()}</a></div>`).join("")}</div>
    </div></section>
    <section class="sec"><div class="wrap split">
      <div class="img"><div class="duo">${photo("studio/pepe-cones-natural-sticks","Natural bamboo sticks","","pine-s")}${photo("studio/cones-white-wrapped-stems","White-wrapped sticks","","pine-s")}</div></div>
      <div class="txt"><span class="eyebrow">02 · Stick</span><h2 class="display h2" style="margin:16px 0 22px">Loose, or on a <em>stick.</em></h2>
        <p class="prose">Cones can be supplied loose for bowls and potpourri, or wired onto sticks ready for bouquets and vases.</p>
        <ol class="olist" style="margin-top:26px">
          <li><div><b>Stick type</b><span>${STICKS.join(" · ")}</span></div></li>
          <li><div><b>Stick length</b><span>${LENGTHS.join(" · ")}</span></div></li>
          <li><div><b>Packed as</b><span>${BUNCHES.join(" · ")}</span></div></li>
        </ol></div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">03 · Made to order</span><h2 class="display h2" style="margin-top:16px">From the drying yard to the <em>carton.</em></h2></div>
        <p class="d">Every order is dried, finished, graded and packed in our own facility.</p></div>
      <div class="strip">
        ${photo("studio/cones-drying-field","Cones on sticks, drying in the yard","tall","pine-m")}
        ${photo("studio/cones-graded-racks","Frosted cones graded on racks","sq","pine-m")}
        ${photo("studio/dfi-export-carton","Boxed in our export cartons, ready to ship","sq","pine-m")}
      </div>
    </div></section>
    <section class="band"><div class="wrap">
      <h2 class="display h2">Configure your <em>Blue Pine.</em></h2>
      <div class="side"><span class="eyebrow">Finish · Colour · Stick · Quantity</span><a class="btn" href="#p-blue-pine">Open the configurator <span class="arr">→</span></a></div>
    </div></section>`;
  }
  function vFlocking(){
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i><span>Customisation</span><i>/</i><span>Flocking</span></div>
      <div class="row"><div class="t"><span class="eyebrow">Customisation</span><h1 class="display h1" style="margin-top:18px">A <em>velvet</em> finish.</h1></div>
      <p class="d">Flocking gives dried flowers and products a soft, velvety texture by applying fine fibres to the surface.</p></div>
    </div></section>
    <section class="sec tight" style="padding-top:0"><div class="wrap split">
      <div class="img"><div class="duo">${photo("studio/pods-flocked-magenta","Flocked pods, magenta","","flk-top")}${photo("studio/lotus-pod-flocked-blue","Flocked lotus pod, royal blue","","flk-top")}</div></div>
      <div class="txt"><span class="eyebrow">How it's done</span><h2 class="display h2" style="margin:16px 0 26px">Four careful <em>stages.</em></h2>
        <ol class="olist">
          <li><div><b>Surface preparation</b><span>Each piece is cleaned and prepared to take the adhesive evenly.</span></div></li>
          <li><div><b>Adhesive</b><span>A fine adhesive layer is applied to the surface.</span></div></li>
          <li><div><b>Fibre application</b><span>Fibres are sprayed on or applied electrostatically for an even pile.</span></div></li>
          <li><div><b>Finishing inspection</b><span>Every piece is checked for coverage and texture.</span></div></li>
        </ol></div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head"><div class="t"><span class="eyebrow">Our flocking line</span><h2 class="display h2" style="margin-top:16px">Fibres set by <em>static.</em></h2></div>
        <p class="d">Pieces pass through an electrostatic flocking unit, where charged fibres stand upright on the adhesive and settle into an even, dense pile.</p></div>
      <div class="machines">${photo("studio/flocking-machine","Electrostatic flocking unit","land","flk-m")}${photo("studio/flocking-chamber","Flocking chamber with finished samples","land","flk-m")}</div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="head" style="margin-bottom:28px"><div class="t"><span class="eyebrow">Flocked finishes</span><h2 class="display h2" style="margin-top:16px">Pods, cones, stems and <em>leaves.</em></h2></div>
        <p class="d">A selection of pieces we have flocked for clients. Tap any photo to see it larger.</p></div>
      <div class="fchips" id="fchips">${[["all","All"],["red","Red & pink"],["blue","Blue"],["green","Green"],["white","White & neutral"]].map(([k,v],i)=>`<button data-f="${k}" class="${i?"":"on"}">${v}</button>`).join("")}</div>
      <div class="masonry" id="masonry">${FLOCKED.map(([k,c,t])=>photo("studio/"+k,c,"","flk").replace("<figure ",`<figure data-t="${t}" `)).join("")}</div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap"><div class="bens">
      <div><h4>Visual depth</h4><p>A soft pile catches light differently, adding depth to every piece.</p></div>
      <div><h4>A premium look</h4><p>Suited to luxury décor, weddings and special occasions.</p></div>
      <div><h4>Your colours</h4><p>Available in a range of colours and textures, made to order for each client.</p></div>
    </div></div></section>
    ${band("Want to see flocked samples? <em>Get in touch.</em>","Custom flocking on request")}`;
  }

  function vContact(){
    return `<section class="phead"><div class="wrap">
      <div class="crumbs"><a href="#home">Home</a><i>/</i><span>Contact</span></div>
      <div class="row"><div class="t"><span class="eyebrow">Contact</span><h1 class="display h1" style="margin-top:18px">Let's make something <em>lasting.</em></h1></div>
      <p class="d">Tell us what you need: pieces, quantities, colours, destination. We'll come back with sizes, packing and pricing.</p></div>
    </div></section>
    <section class="wrap ct" style="padding-bottom:clamp(64px,10vw,140px)">
      <dl class="l">
        <div class="cblock"><dt>Karan Goyal</dt><dd><span class="copyable"><span class="v">+91 98310 19188</span><button class="cpy" data-copy="+91 98310 19188">Copy</button></span></dd></div>
        <div class="cblock"><dt>Rajveer Goyal</dt><dd><span class="copyable"><span class="v">+91 93303 55214</span><button class="cpy" data-copy="+91 93303 55214">Copy</button></span></dd></div>
        <div class="cblock"><dt>WhatsApp</dt><dd><a href="https://wa.me/919330355214?text=Hello%20Dried%20Flower%20International%2C%20I%27d%20like%20to%20enquire%20about%20your%20products." target="_blank" rel="noopener">+91 93303 55214 ↗</a></dd></div>
        <div class="cblock"><dt>Email</dt><dd><span class="copyable"><span class="v">${EMAIL}</span><button class="cpy" data-copy="${EMAIL}">Copy</button></span></dd></div>
        <div class="cblock"><dt>Visit</dt><dd>226, Badu Road, Nirala Garden, Digberia, Madhyamgram<small>Kolkata 700128, West Bengal, India</small></dd></div>
        <div class="cblock"><dt>Follow</dt><dd><a href="https://www.instagram.com/shapremexim" target="_blank" rel="noopener">Instagram ↗</a></dd></div>
      </dl>
      <div class="r">
        <span class="eyebrow">Send an enquiry</span>
        <form class="form" id="form" novalidate style="margin-top:26px">
          <div class="fld"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required><span class="err"></span></div>
          <div class="fld"><label for="f-company">Company</label><input id="f-company" name="company" autocomplete="organization"><span class="err"></span></div>
          <div class="fld"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="err"></span></div>
          <div class="fld"><label for="f-phone">Phone / WhatsApp</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"><span class="err"></span></div>
          <div class="fld"><label for="f-country">Country</label><input id="f-country" name="country" autocomplete="country-name"><span class="err"></span></div>
          <div class="fld"><label for="f-type">I am a</label><select id="f-type" name="type"><option>Wholesaler / importer</option><option>Florist</option><option>Interior or event designer</option><option>Retailer</option><option>Other</option></select><span class="err"></span></div>
          <div class="fld full"><label>Pieces of interest</label><div class="picked" id="picked"></div></div>
          <div class="fld full"><label for="f-msg">Message</label><textarea id="f-msg" name="message" placeholder="Quantities, colours, finishes, destination port, timelines…" required></textarea><span class="err"></span></div>
          <div class="full"><button class="btn solid" type="submit">Prepare enquiry <span class="arr">→</span></button></div>
        </form>
        <div id="done" hidden></div>
      </div>
    </section>`;
  }
  function renderPicked(){
    const el=$("picked"); if(!el) return;
    el.innerHTML = bag.length ? bag.map(e=>`<span class="chip">${esc(byId[e.id].name)}${e.o?` <small style="color:var(--muted)">(${esc(summary(e.o))})</small>`:""}<button type="button" data-rm="${e.k}" aria-label="Remove ${esc(byId[e.id].name)}">×</button></span>`).join("")
      : `<span style="color:var(--muted);font-size:.92rem">None yet. <a class="link" href="#collections" style="margin-left:6px">Browse the collections</a></span>`;
  }
  function wireContact(){
    renderPicked();
    const f=$<HTMLFormElement>("form");
    f.onsubmit=e=>{
      e.preventDefault();
      let ok=true;
      f.querySelectorAll(".err").forEach(x=>x.textContent="");
      const fe=(n: string)=>f.elements.namedItem(n) as HTMLInputElement;
    const v=(n: string)=>fe(n).value.trim();
      const need=(n: string,m: string)=>{ if(!v(n)){ ok=false; fe(n).parentNode!.querySelector(".err")!.textContent=m; } };
      need("name","Please add your name."); need("message","Tell us a little about what you need.");
      if(!/^\S+@\S+\.\S+$/.test(v("email"))){ ok=false; fe("email").parentNode!.querySelector(".err")!.textContent="Please add a valid email so we can reply."; }
      if(!ok) return;
      const text=`Enquiry — Dried Flower International
  Name: ${v("name")}${v("company")?`\nCompany: ${v("company")}`:""}
  Email: ${v("email")}${v("phone")?`\nPhone: ${v("phone")}`:""}${v("country")?`\nCountry: ${v("country")}`:""}
  Type: ${v("type")}
  ${bag.length?`\nPieces of interest:\n${bag.map(e=>"• "+byId[e.id].name+" ("+colById[byId[e.id].cat].name+") — "+summary(e.o)).join("\n")}\n`:""}
  Message:
  ${v("message")}`;
      const d=$("done");
      d.innerHTML=`<div class="done"><span class="eyebrow">Your enquiry is ready</span>
        <h3 class="display" style="font-size:2rem">Thank you, ${esc(v("name").split(" ")[0])}.</h3>
        <p class="prose">Copy the enquiry below and email it to <b>${EMAIL}</b>, or send it on WhatsApp to +91 93303 55214.</p>
        <pre class="v">${esc(text)}</pre>
        <div class="copyable" style="gap:14px"><button class="btn solid" data-copy="${esc(text)}">Copy enquiry</button><button class="btn" type="button" id="editAgain">Edit</button></div></div>`;
      f.hidden=true; d.hidden=false;
      $("editAgain").onclick=()=>{ f.hidden=false; d.hidden=true; };
    };
  }

  function v404(){ return `<section class="phead"><div class="wrap"><h1 class="display h1">Page not <em>found.</em></h1><p class="lead" style="margin-top:20px"><a class="link" href="#home">Return home</a></p></div></section>`; }

  /* ---------- router ---------- */
  const app=$("app");
  /* React hydrates the server-rendered <title> after the first route() has run and would
     reset it to the default; keep whatever title the router last chose. */
  let wantTitle=document.title;
  const setTitle=(t: string)=>{ wantTitle=t; document.title=t; };
  new MutationObserver(()=>{ if(document.title!==wantTitle) document.title=wantTitle; }).observe(document.head,{subtree:true,childList:true,characterData:true});
  let heroTimer: ReturnType<typeof setInterval> | undefined;
  function route(){
    const h=(location.hash||"#home").slice(1)||"home";
    clearInterval(heroTimer);
    document.body.classList.remove("menu-open");
    let html: string, after: () => void = ()=>{}, title="Dried Flower International";
    if(h==="home"){ html=vHome(); after=wireHome; }
    else if(h==="collections"){ html=vCollections(); after=()=>wireCollections(); title="Collections — "+title; }
    else if(h.startsWith("c-") && colById[h.slice(2)]){ const id=h.slice(2); html=vCollections(id); after=()=>wireCollections(id); title=colById[id].name+" — "+title; }
    else if(h.startsWith("p-") && byId[h.slice(2)]){ const p=byId[h.slice(2)]; html=vProduct(p); after=()=>wireProduct(p); title=p.name+" — "+title; }
    else if(h==="about"){ html=vAbout(); title="About — "+title; }
    else if(h==="process"){ html=vProcess(); title="Our Process — "+title; }
    else if(h==="bleaching"){ html=vBleaching(); title="Bleaching & Colouring — "+title; }
    else if(h==="pine"){ html=vPine(); title="Pine Cones — "+title; }
    else if(h==="flocking"){ html=vFlocking(); after=wireFlocking; title="Flocking — "+title; }
    else if(h==="contact"){ html=vContact(); after=wireContact; title="Contact — "+title; }
    else html=v404();
    app.innerHTML=`<div class="view">${html}</div>`;
    setTitle(title);
    after();
    app.querySelectorAll<HTMLElement>("[data-add]").forEach(b=>setAddState(b,b.dataset.add!));
    document.querySelectorAll<HTMLElement>(".nav [data-r]").forEach(a=>a.classList.toggle("on",a.dataset.r===h));
    document.querySelectorAll<HTMLElement>("#mnav [data-m]").forEach(a=>a.classList.toggle("on",a.dataset.m===h));
    $("nav-col").classList.toggle("on", h==="collections"||h.startsWith("c-")||(h.startsWith("p-")&&h!=="p-blue-pine"));
    $("nav-cus").classList.toggle("on", h==="bleaching"||h==="flocking"||h==="pine");
    window.scrollTo({top:0,behavior:"instant"});
    document.body.classList.remove("has-bar");
    reveal();
    onScroll();
  }
  function wireHome(){
    const st=$("stage"); if(!st) return;
    const imgs=[...st.querySelectorAll(".frame img")], ticks=[...st.querySelectorAll(".tick i")];
    let k=0;
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches) heroTimer=setInterval(()=>{
      imgs[k].classList.remove("on"); ticks[k].classList.remove("on");
      k=(k+1)%imgs.length;
      imgs[k].classList.add("on"); ticks[k].classList.add("on");
      const p=byId[HERO[k]]; $("heroName").textContent=p.name; $("heroCol").textContent=colById[p.cat].name;
    },4200);
    const rail=$("rail");
    document.querySelectorAll<HTMLElement>("[data-rail]").forEach(b=>b.onclick=()=>rail.scrollBy({left:rail.clientWidth*.8*+b.dataset.rail!,behavior:"smooth"}));
    // feature: preview a finish on hover
    const fm=$("featMain");
    if(fm && FINE){
      const orig=fm.innerHTML;
      document.querySelectorAll<HTMLElement>(".swrow a[data-img]").forEach(a=>{
        a.onmouseenter=()=>{ const k=a.dataset.img!; fm.innerHTML=plate(k,"Blue Pine, "+a.textContent.trim(),k.startsWith("studio/")?"pic":""); document.querySelectorAll(".swrow a").forEach(x=>x.classList.toggle("on",x===a)); };
      });
      document.querySelector<HTMLElement>(".swrow")!.onmouseleave=()=>{ fm.innerHTML=orig; document.querySelectorAll(".swrow a").forEach(x=>x.classList.remove("on")); };
    }
    // cursor peek on collection index
    const peek=$("peek"), pimg=peek.querySelector("img")!;
    if(matchMedia("(hover:hover) and (pointer:fine)").matches){
      document.querySelectorAll<HTMLElement>("#cidx a").forEach(a=>{
        a.onmouseenter=()=>{ pimg.src=img(a.dataset.cover!); peek.classList.add("on"); };
        a.onmouseleave=()=>peek.classList.remove("on");
        a.onmousemove=e=>{ peek.style.left=(e.clientX+170)+"px"; peek.style.top=e.clientY+"px"; };
      });
    }
  }
  window.addEventListener("hashchange",()=>{ $("peek").classList.remove("on"); route(); });
  /* ===== enhancement pass: scroll, reveal, parallax ===== */
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  let ticking=false;
  function onScroll(){
    const y=scrollY, max=Math.max(1,document.documentElement.scrollHeight-innerHeight), pr=Math.min(1,y/max);
    $("hdr").classList.toggle("scrolled",y>8);
    $("prog").style.transform=`scaleX(${pr})`;
    const tt=$("totop"); tt.classList.toggle("on",y>700);
    $("totopRing").style.strokeDashoffset=String(138.2*(1-pr));
    if(!REDUCE && FINE){
      const fr=document.querySelector<HTMLElement>(".stage .frame"), mi=document.querySelector<HTMLElement>(".stage .mini");
      if(fr && y<1200){ fr.style.transform=`translateY(${y*0.06}px)`; if(mi) mi.style.transform=`translateY(${-y*0.12}px)`; }
      document.querySelectorAll<HTMLElement>(".feat .f2,.feat .f3").forEach((el,i)=>{ const r=(el.parentNode as HTMLElement).getBoundingClientRect(); el.style.transform=`translateY(${(r.top+r.height/2-innerHeight/2)*(i?0.08:-0.06)}px)`; });
    }
  }
  window.addEventListener("scroll",()=>{ if(!ticking){ ticking=true; requestAnimationFrame(()=>{ onScroll(); ticking=false; }); } },{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  $("totop").onclick=()=>window.scrollTo({top:0,behavior:REDUCE?"auto":"smooth"});
  const RV_SEL = ".head,.figs>div,.cidx a,.grid-p>.card,.strip>.photo,.palette>.photo,.fins>div,.duo>*,.steps>div,.plist article,.goals>div,.bens>div,.vm>div,.machines>.photo,.masonry>.photo,.feat .txt,.founder>*,.olist li,.quote .display,.band .h2,.cblock,.split .txt";
  let rvIO: IntersectionObserver | null = null;
  function reveal(){
    if(REDUCE || !("IntersectionObserver" in window)) return;
    if(rvIO) rvIO.disconnect();
    rvIO=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); rvIO!.unobserve(e.target); } }),{rootMargin:"0px 0px -6% 0px"});
    $("app").querySelectorAll<HTMLElement>(RV_SEL).forEach(el=>{
      if(el.closest<HTMLElement>(".rail")) return;
      const sib=[...el.parentNode!.children].indexOf(el)%6;
      el.style.setProperty("--d",(sib*70)+"ms"); el.classList.add("rv"); rvIO!.observe(el);
    });
  }
  /* product page: hover zoom, swipe, mobile bar */
  function enhanceProduct(){
    const mp=$("mainPlate"); if(!mp) return;
    const thumbs=()=>[...document.querySelectorAll<HTMLElement>(".gal .th button")];
    const hint=$("galHint");
    if(hint) hint.textContent = FINE ? `${thumbs().length} photos · hover to zoom` : `${thumbs().length} photos · swipe to browse`;
    if(FINE){
      mp.addEventListener("mousemove",e=>{ const r=mp.getBoundingClientRect(), im=mp.querySelector("img"); if(!im) return;
        im.style.transformOrigin=`${((e.clientX-r.left)/r.width*100).toFixed(1)}% ${((e.clientY-r.top)/r.height*100).toFixed(1)}%`; mp.classList.add("zoom"); });
      mp.addEventListener("mouseleave",()=>mp.classList.remove("zoom"));
    }
    let sx: number | null = null;
    mp.addEventListener("touchstart",e=>{ sx=e.touches[0].clientX; },{passive:true});
    mp.addEventListener("touchend",e=>{ if(sx===null) return; const dx=e.changedTouches[0].clientX-sx; sx=null; const t=thumbs(); if(Math.abs(dx)<40||t.length<2) return;
      const k=t.findIndex(b=>b.classList.contains("on")); t[(k+(dx<0?1:-1)+t.length)%t.length].click(); },{passive:true});
    const add=$("cfg-add"), mb=$("mbarAdd");
    if(mb) mb.onclick=()=>add.click();
    if(add && "IntersectionObserver" in window){
      const io=new IntersectionObserver(es=>{ const e=es[0], on=!e.isIntersecting && location.hash.startsWith("#p-"); document.body.classList.toggle("has-bar", on);
        const bar=$("mbar"); bar.setAttribute("aria-hidden", String(!on)); $("mbarAdd").tabIndex = on?0:-1; });
      io.observe(add);
      window.addEventListener("hashchange",()=>io.disconnect(),{once:true});
    }
  }
  /* site search */
  (function(){
    const so=$("so"), q=$<HTMLInputElement>("soq"), res=$("soRes");
    const PAGES=[["Blue Pine","Signature product","p-blue-pine","B"],["Pine cones","Customisation","pine","P"],["Bleaching & Colouring","Customisation","bleaching","C"],
      ["Flocking","Customisation","flocking","F"],["All collections","Catalogue","collections","A"],["Our Process","Company","process","7"],["About","Company","about","K"],["Contact","Enquiries","contact","@"]]
      .concat(COLS.map(c=>[c.name,"Collection","c-"+c.id,c.name[0]]));
    let sel=0, items: string[]=[];
    const norm=(t: string)=>t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
    function run(){
      const t=norm(q.value.trim()), words=t.split(/\s+/).filter(Boolean);
      let prods: Product[], pages: string[][];
      if(!words.length){ prods=SIGNATURE.slice(0,6).map(id=>byId[id]); pages=PAGES.slice(0,4); }
      else{
        const sc=(p: Product)=>{ const n=norm(p.name), h=n+" "+norm(colById[p.cat].name)+" "+norm(p.spec)+" "+norm(p.desc);
          if(!words.every(w=>h.includes(w))) return -1; return (n.startsWith(t)?3:0)+(words.every(w=>n.includes(w))?2:0)+(p.featured?1:0); };
        prods=PRODUCTS.map(p=>[p,sc(p)] as [Product, number]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
        pages=PAGES.filter(g=>words.every(w=>norm(g[0]+" "+g[1]).includes(w))).slice(0,4);
      }
      items=[...prods.map(p=>"p-"+p.id), ...pages.map(g=>g[2])]; sel=0;
      res.innerHTML = (prods.length?`<div class="meta"><span>${words.length?"Products":"Signature pieces"}</span><span>${words.length?prods.length+" shown":""}</span></div><ul>${prods.map(p=>`<li><a href="#p-${p.id}">${plate(p.imgs[0],p.name)}<span><b>${esc(p.name)}</b><small>${esc(colById[p.cat].name)}${p.featured?" · Signature":""}</small></span><span class="go">Open →</span></a></li>`).join("")}</ul>`:"")
        + (pages.length?`<div class="meta"><span>Pages</span></div><ul class="pg">${pages.map(g=>`<li><a href="#${g[2]}"><span class="ic">${esc(g[3])}</span><span><b>${esc(g[0])}</b><small>${esc(g[1])}</small></span><span class="go">Go →</span></a></li>`).join("")}</ul>`:"")
        + (!prods.length&&!pages.length?`<p class="none">Nothing matches “${esc(q.value)}”. Try a shorter word, such as “pine”, “lotus” or “rose”.</p>`:"");
      mark();
    }
    function mark(){ res.querySelectorAll("li a").forEach((a,i)=>a.classList.toggle("sel",i===sel)); const s=res.querySelectorAll("li a")[sel]; if(s) s.scrollIntoView({block:"nearest"}); }
    const open=()=>{ so.classList.add("on"); document.body.classList.add("so-open"); q.value=""; run(); setTimeout(()=>q.focus(),50); };
    const close=()=>{ so.classList.remove("on"); document.body.classList.remove("so-open"); };
    $("srchBtn").onclick=open;
    $("soX").onclick=close;
    so.addEventListener("click",e=>{ if(e.target===so) close(); if((e.target as HTMLElement).closest<HTMLElement>("li a")) close(); });
    q.addEventListener("input",run);
    q.addEventListener("keydown",e=>{
      const n=res.querySelectorAll("li a").length;
      if(e.key==="ArrowDown"){ e.preventDefault(); sel=Math.min(n-1,sel+1); mark(); }
      else if(e.key==="ArrowUp"){ e.preventDefault(); sel=Math.max(0,sel-1); mark(); }
      else if(e.key==="Enter"){ e.preventDefault(); if(items[sel]){ location.hash=items[sel]; close(); } }
    });
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape" && so.classList.contains("on")) { close(); return; }
      const typing=/input|textarea|select/i.test(((e.target as HTMLElement).tagName||"")) || (e.target as HTMLElement).isContentEditable;
      if((e.key==="/" && !typing) || ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==="k")){ e.preventDefault(); open(); }
    });
    window.addEventListener("hashchange",close);
  })();

  /* menus */
  $("menu-col").innerHTML = `<a href="#collections">All collections<span>${PRODUCTS.length}</span></a>`+COLS.map(c=>`<a href="#c-${c.id}">${esc(c.name)}<span>${inCol(c.id).length}</span></a>`).join("");
  $("fcols").innerHTML = COLS.map(c=>`<li><a href="#c-${c.id}">${esc(c.name)}</a></li>`).join("");
  const mrow=(h: string,t: string,n?: number)=>`<a class="row" href="#${h}" data-m="${h}"><span>${t}</span>${n!=null?`<span class="n">${n}</span>`:`<span class="ar">→</span>`}</a>`;
  $("mnav").innerHTML = `<div class="mi">
    <div class="grp"><h6>Signature product</h6>
      <a class="feat-m" href="#p-blue-pine" data-m="p-blue-pine">${plate("blue-pine","Blue Pine")}<span><b>Blue Pine</b><small>Natural, bleached or flocked</small></span><span class="ar">→</span></a></div>
    <div class="grp"><h6>Collections</h6>${mrow("collections","All collections",PRODUCTS.length)}${COLS.map(c=>mrow("c-"+c.id,esc(c.name),inCol(c.id).length)).join("")}</div>
    <div class="grp"><h6>Customisation</h6>${mrow("pine","Pine cones")}${mrow("bleaching","Bleaching &amp; Colouring")}${mrow("flocking","Flocking")}</div>
    <div class="grp"><h6>Company</h6>${mrow("home","Home")}${mrow("process","Our Process")}${mrow("about","About")}${mrow("contact","Contact")}</div>
    <div class="grp"><h6>Talk to us</h6>
      <div class="cta"><a class="wa-m" href="https://wa.me/919330355214?text=Hello%20Dried%20Flower%20International%2C%20I%27d%20like%20to%20enquire%20about%20your%20products." target="_blank" rel="noopener"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.5L3 29l6.7-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-4 1 1.1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.6h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.5 4.8 2.6 1.1 3.2.8 3.8.7.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.1-.3-.2-.6-.4z"/></svg>WhatsApp</a><a href="#contact" data-m="contact-cta">Send enquiry</a></div>
      <p class="addr">+91 98310 19188 · +91 93303 55214<br>${EMAIL}<br>Madhyamgram, Kolkata 700128</p></div>
  </div>`;
  const burger=$("burger");
  burger.setAttribute("aria-expanded","false"); burger.setAttribute("aria-controls","mnav");
  burger.onclick=()=>{ const on=document.body.classList.toggle("menu-open"); burger.setAttribute("aria-expanded",String(on)); burger.setAttribute("aria-label",on?"Close menu":"Menu"); };
  new MutationObserver(()=>{ if(!document.body.classList.contains("menu-open")){ burger.setAttribute("aria-expanded","false"); burger.setAttribute("aria-label","Menu"); } }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  $("mnav").onclick=e=>{ if((e.target as HTMLElement).closest<HTMLElement>("a")) document.body.classList.remove("menu-open"); };

  function syncMode(){
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const b = $("modeBtn"), l = dark ? "Switch to light mode" : "Switch to dark mode";
    b.setAttribute("aria-label", l); b.title = l;
  }
  $("modeBtn").onclick = () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("dfi-theme", next); } catch(e) {}
    syncMode();
  };
  syncMode();
  /* lightbox for studio photographs */
  (function(){
    const lb=$("lb"), im=lb.querySelector("img")!, cap=lb.querySelector<HTMLElement>(".cap")!;
    let set: HTMLElement[]=[], k=0;
    const show=()=>{ const f=set[k]; im.src=f.dataset.src!; im.alt=f.dataset.cap!; cap.textContent=f.dataset.cap!; lb.querySelector<HTMLElement>(".pv")!.hidden=lb.querySelector<HTMLElement>(".nx")!.hidden=set.length<2; };
    const open=(f: HTMLElement)=>{ set=[...document.querySelectorAll<HTMLElement>(`.photo[data-lb="${f.dataset.lb}"]:not([hidden])`)]; k=Math.max(0,set.indexOf(f)); show(); lb.classList.add("on"); lb.querySelector<HTMLElement>(".x")!.focus(); };
    const close=()=>lb.classList.remove("on");
    const step=(d: number)=>{ k=(k+d+set.length)%set.length; show(); };
    document.addEventListener("click",e=>{ const f=(e.target as HTMLElement).closest<HTMLElement>(".photo[data-lb]"); if(f && !(e.target as HTMLElement).closest<HTMLElement>("a")) open(f); });
    document.addEventListener("keydown",e=>{ const f=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>(".photo[data-lb]"); if(f&&(e.key==="Enter"||e.key===" ")){e.preventDefault();open(f);return;}
      if(!lb.classList.contains("on")) return; if(e.key==="Escape") close(); if(e.key==="ArrowRight") step(1); if(e.key==="ArrowLeft") step(-1); });
    lb.querySelector<HTMLElement>(".x")!.onclick=close; lb.querySelector<HTMLElement>(".pv")!.onclick=()=>step(-1); lb.querySelector<HTMLElement>(".nx")!.onclick=()=>step(1);
    lb.addEventListener("click",e=>{ if(e.target===lb) close(); });
    window.addEventListener("hashchange",close);
  })();
  renderBag();
  route();
}
