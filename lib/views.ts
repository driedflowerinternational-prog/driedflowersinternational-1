/*
 * Page templates for the Dried Flower International site. Pure functions that return HTML
 * strings, so the same markup is rendered on the server (for search engines and first paint)
 * and on the client. Markup is unchanged from the original single-file build.
 */
import { PRODUCTS } from "./products";
import { linkify } from "./routes";
import type { Collection, Finish, Opts, Product } from "./types";

export { PRODUCTS };
export const COLS: Collection[] = [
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
export const HERO = ["blue-pine","lotus-pod","shola-hard-rose","curly-ting-ting-red","palm-sun-spear","lata-ball-natural","cedar-rose"];
export const SIGNATURE = ["blue-pine","browny-arrow","palm-spear","lotus-pod","shola-protea","golden-stick-roll","jacaranda-petal","curly-ting-ting-yellow","cedar-rose","lata-ball-stripe-natural"];
export const EMAIL = "info@driedflowersintl.com";
export const byId: Record<string, Product> = Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
PRODUCTS.forEach(p=>(p.aliases||[]).forEach(a=>byId[a]=p));
export const colById: Record<string, Collection> = Object.fromEntries(COLS.map(c=>[c.id,c]));
export const inCol = (id: string) => PRODUCTS.filter(p=>p.cat===id);
export const esc = (s: unknown) => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"} as Record<string, string>)[c]);
export const img = (slug: string) => `/img/${slug}.webp`;
export const tone = (p: Product) => {
  const s=(p.name+" "+p.spec).toLowerCase();
  if(/bleach|white wash|whitewash|white|cream|ivory/.test(s)) return "light";
  if(/red|orange|yellow|blue|gold|lavender|purple|pink/.test(s)) return "colour";
  return "natural";
};
export const TONES: Record<string, string> = {all:"All", natural:"Natural", light:"White & bleached", colour:"Coloured & gilded"};
export const plate = (slug: string, name: string, cls="") => `<div class="plate ${cls}"><img src="${img(slug)}" alt="${esc(name)}" loading="lazy" decoding="async" onload="this.parentNode.classList.add('ld')" onerror="this.parentNode.classList.add('noimg')"><span class="ph">${esc(name)}</span></div>`;
export const photo = (key: string, cap: string, cls="", group="g", alt?: string) => `<figure class="photo ${cls}" data-lb="${group}" data-src="${img(key)}" data-cap="${esc(alt||cap)}" tabindex="0" role="button" aria-label="Enlarge photo: ${esc(alt||cap)}"><div class="fr"><img src="${img(key)}" alt="${esc(alt||cap)}" loading="lazy" decoding="async" onload="this.parentNode.classList.add('ld')"></div>${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`;
/* ---------- customisation options (edit here to change what buyers can choose) ---------- */
export const PINE = ["blue-pine","pepe-cone","pepe-cone-2","pepe-cone-possy"];
export const FINISHES: Finish[] = [
  {k:"natural", n:"Natural"},
  {k:"bleached", n:"Bleached"},
  {k:"flocked", n:"Flocked", colours:[["Snow-white","#F2F0EA"],["Sand","#E2CC8E"],["Scarlet","#C8262E"],["Magenta","#A4166A"],["Royal blue","#1F2E9C"],["Emerald","#1F7A44"]]},

];
export const STICKS = ["Loose, no stick","Natural bamboo stick","White-wrapped stick","Stick coloured to match"];
export const LENGTHS = ["20 cm","30 cm","45 cm","60 cm","Custom length"];
export const BUNCHES = ["Single stems","Bunches of 6","Bunches of 10"];
/* photo shown for a finish + colour on pine products */
export const PINE_PREVIEW: Record<string, string> = {"natural":"blue-pine","bleached":"studio/bleached-cones-packed","dyed:Scarlet":"studio/red-cones-drying",
  "flocked:Snow-white":"studio/cone-flocked-white","flocked:Sand":"studio/cone-ball-flocked-sand","frosted:Frosted blue":"studio/cones-frosted-blue-2","frosted:Frosted white":"studio/cones-white-wrapped-stems"};
export const hasStick = (p: Product) => p.cat!=="potpourri";
export const finishesFor = (p: Product) => FINISHES.filter(f=>!f.pine || PINE.includes(p.id));
export const defaultOpts = (p: Product): Opts => ({finish:"natural", colour:"", custom:"", stick: hasStick(p)?STICKS[0]:"", length:LENGTHS[1], bunch:BUNCHES[0], qty:"", note:""});
export function summary(o: Opts | null){
  if(!o) return "Standard, options to discuss";
  const f=FINISHES.find(x=>x.k===o.finish);
  const parts=[ (f?f.n:(({dyed:"Dyed",frosted:"Frosted tips"} as Record<string, string>)[o.finish]||"Natural")) + (o.colour ? (o.colour==="Custom" ? (o.custom?": "+o.custom:": custom colour") : ": "+o.colour) : "") ];
  if(o.stick){ parts.push(o.stick); if(o.stick!==STICKS[0]) { parts.push(o.length); parts.push(o.bunch); } }
  if(o.qty) parts.push(o.qty+" pcs");
  if(o.note) parts.push("Note: "+o.note);
  return parts.join(" · ");
}

export const colourOf = (p: Product) => (p.spec.match(/(?:Colour|Finish|Accent):\s*(.+)/)||[])[1] || "";

/* ---------- shared bits ---------- */
export const card = (p: Product) => `<a class="card" href="#p-${p.id}">
  <div class="cimg">${plate(p.imgs[0], p.name)}${p.extra?`<img class="alt" src="${img(p.extra[0].f)}" alt="" loading="lazy" decoding="async">`:""}</div>${p.featured?`<span class="badge">Signature</span>`:""}
  <button class="add" data-add="${p.id}" aria-label="Add ${esc(p.name)} to enquiry list">+</button>
  <div class="meta"><div><h3>${esc(p.name)}</h3><div class="sub">${esc(colourOf(p) || colById[p.cat].name)}${p.extra?` · <span class="fin">${p.extra.length} finish photo${p.extra.length>1?"s":""}</span>`:""}</div></div></div>
</a>`;
export const marquee = (words: string[]) => `<div class="marq" aria-hidden="true"><div class="track">${[...words,...words].map(w=>`<span>${esc(w)}</span>`).join("")}</div></div>`;
export const band = (title: string, sub: string) => `<section class="band"><div class="wrap">
  <h2 class="display h2">${title}</h2>
  <div class="side"><span class="eyebrow">${sub}</span><a class="btn" href="#contact">Start an enquiry <span class="arr">→</span></a></div>
</div></section>`;
export const STEPS = [
  ["Procuring","Fresh flowers and botanicals from trusted farms and suppliers, selected for size, shape and colour to international standards."],
  ["Drying & preservation","Air drying, oven and dehydrator drying, and silica-gel preservation for the most delicate blooms."],
  ["Customisation","Colours, shapes and finishes tailored to each client, with retail-ready packaging and branding."],
  ["Quality assurance","Every piece inspected for damage, graded by size, shape and colour, and fumigated to phytosanitary standards."],
  ["Packaging","Wrapped in soft tissue and packed in sturdy, moisture-resistant, eco-friendly cartons. Bespoke labelling on request."],
  ["Documentation","Phytosanitary certificates, certificates of origin and commercial invoices prepared for smooth customs clearance."],
  ["Shipping","Air freight for speed or sea freight for volume, with shipment updates until delivery."]
];

/* ---------- views ---------- */
export function vHome(){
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

export function vCollections(colId?: string){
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
    <p class="count" id="count">Showing ${list.length} of ${list.length} pieces</p>
    <div class="grid-p" id="grid" style="margin-top:24px">${list.map(card).join("")}</div>
  </section>
  ${band("Can't see the size or finish you need? <em>Ask us.</em>","Custom colours · Packing · Private label")}`;
}

export const galOf = (p: Product) => [...p.imgs.map(f=>({f,c:"",pic:false})), ...(p.extra||[]).map(e=>({f:e.f,c:e.c,pic:true}))];
export function cfgHTML(p: Product){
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
    <p class="inlist" id="inlist" data-id="${p.id}"></p>
  </div>`;
}
export function vProduct(p: Product){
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

export function vAbout(){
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

export function vProcess(){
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

export function vBleaching(){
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

export const FLOCKED = [
  ["pods-flocked-crimson","Crimson pods and lotus pod","red"],["lotus-pod-flocked-blue","Lotus pod, royal blue","blue"],["leaves-flocked-green","Leaves, emerald","green"],
  ["cone-flocked-white","Pine cone, snow-white","white"],["pods-flocked-red","Assorted pods, scarlet","red"],["twigs-flocked-blue","Twigs, royal blue","blue"],
  ["sprig-flocked-green-2","Sprig, forest green","green"],["ball-flocked-magenta","Ball, magenta","red"],["petals-flocked-blue","Petals, royal blue","blue"],
  ["rose-flocked-white","Rose, snow-white","white"],["heart-flocked-red","Heart pods on sticks, scarlet","red"],["coral-flocked-blue-red","Coral stems, blue and red","blue"],
  ["sprig-flocked-green","Leaf sprig, green","green"],["cone-ball-flocked-sand","Cone and ball, sand","white"],["springs-flocked-blue","Springs, royal blue","blue"],
  ["rope-ball-flocked-red","Rope ball, scarlet","red"],["flower-flocked-white","Open flower, snow-white","white"],["twig-flocked-blue","Branch, royal blue","blue"],
  ["coil-flocked-white","Coil, snow-white","white"],["garland-flocked-blue","Garland, royal blue","blue"],["curl-flocked-blue","Curl, royal blue","blue"],
  ["cones-frosted-blue","Pine cones with frosted tips","blue"],["pods-flocked-magenta","Assorted pods, magenta","red"]
];

export function vPine(){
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
export function vFlocking(){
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

export function vContact(){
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

export function v404(){ return `<section class="phead"><div class="wrap"><h1 class="display h1">Page not <em>found.</em></h1><p class="lead" style="margin-top:20px"><a class="link" href="#home">Return home</a></p></div></section>`; }

/* menus */
export const menuColHTML = () => linkify(`<a href="#collections">All collections<span>${PRODUCTS.length}</span></a>`+COLS.map(c=>`<a href="#c-${c.id}">${esc(c.name)}<span>${inCol(c.id).length}</span></a>`).join(""));
export const fcolsHTML = () => linkify(COLS.map(c=>`<li><a href="#c-${c.id}">${esc(c.name)}</a></li>`).join(""));
const mrow=(h: string,t: string,n?: number)=>`<a class="row" href="#${h}" data-m="${h}"><span>${t}</span>${n!=null?`<span class="n">${n}</span>`:`<span class="ar">→</span>`}</a>`;
export const mnavHTML = () => linkify(`<div class="mi">
  <div class="grp"><h6>Signature product</h6>
    <a class="feat-m" href="#p-blue-pine" data-m="p-blue-pine">${plate("blue-pine","Blue Pine")}<span><b>Blue Pine</b><small>Natural, bleached or flocked</small></span><span class="ar">→</span></a></div>
  <div class="grp"><h6>Collections</h6>${mrow("collections","All collections",PRODUCTS.length)}${COLS.map(c=>mrow("c-"+c.id,esc(c.name),inCol(c.id).length)).join("")}</div>
  <div class="grp"><h6>Customisation</h6>${mrow("pine","Pine cones")}${mrow("bleaching","Bleaching &amp; Colouring")}${mrow("flocking","Flocking")}</div>
  <div class="grp"><h6>Company</h6>${mrow("home","Home")}${mrow("process","Our Process")}${mrow("about","About")}${mrow("contact","Contact")}</div>
  <div class="grp"><h6>Talk to us</h6>
    <div class="cta"><a class="wa-m" href="https://wa.me/919330355214?text=Hello%20Dried%20Flower%20International%2C%20I%27d%20like%20to%20enquire%20about%20your%20products." target="_blank" rel="noopener"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.5L3 29l6.7-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-4 1 1.1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.6h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.5 4.8 2.6 1.1 3.2.8 3.8.7.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.1-.3-.2-.6-.4z"/></svg>WhatsApp</a><a href="#contact" data-m="contact-cta">Send enquiry</a></div>
    <p class="addr">+91 98310 19188 · +91 93303 55214<br>${EMAIL}<br>Madhyamgram, Kolkata 700128</p></div>
</div>`);

/** Full HTML for a route key (e.g. "home", "c-shola", "p-blue-pine"), or null if it does not exist. */
export function renderView(key: string): string | null {
  let html: string | null = null;
  if(key==="home") html=vHome();
  else if(key==="collections") html=vCollections();
  else if(key.startsWith("c-") && colById[key.slice(2)]) html=vCollections(key.slice(2));
  else if(key.startsWith("p-") && byId[key.slice(2)]) html=vProduct(byId[key.slice(2)]);
  else if(key==="about") html=vAbout();
  else if(key==="process") html=vProcess();
  else if(key==="bleaching") html=vBleaching();
  else if(key==="pine") html=vPine();
  else if(key==="flocking") html=vFlocking();
  else if(key==="contact") html=vContact();
  else if(key==="404") html=v404();
  return html===null ? null : linkify(`<div class="view">${html}</div>`);
}
