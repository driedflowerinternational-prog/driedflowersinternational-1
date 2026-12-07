/*
 * Client-side behaviour for the Dried Flower International site: enquiry list, product
 * configurator, collection filters, search, lightbox, theme toggle and scroll effects.
 * Page markup comes from lib/views.ts (rendered on the server by Next.js); this module wires
 * it up after each navigation. Behaviour is unchanged from the original single-file build.
 */
import {
  COLS, HERO, SIGNATURE, EMAIL, FINISHES, PINE, PINE_PREVIEW, STICKS, PRODUCTS,
  byId, colById, inCol, esc, img, plate, tone, card, summary, galOf, finishesFor, defaultOpts,
} from "./views";
import { keyToPath, linkify, pathToKey } from "./routes";
import type { Entry, Opts, Product } from "./types";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const ROUTE_EVENT = "dfi:route";

export type Navigate = { push: (path: string) => void; replace: (path: string) => void; prefetch: (path: string) => void };

let started = false;
let nav: Navigate;
let currentKey = "home";
let routeHook: ((key: string) => void) | null = null;

const go = (path: string) => nav.push(path);

/** Same-origin link to one of the site's pages, as a path; null for anything else. */
function internalLink(target: EventTarget | null): string | null {
  const a = (target as HTMLElement | null)?.closest?.<HTMLAnchorElement>("a[href]");
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || pathToKey(u.pathname) === null) return null;
  return u.pathname + u.search;
}

/** Called by the app shell whenever the URL path changes (including the first load). */
export function onRoute(pathname: string): void {
  currentKey = pathToKey(pathname) ?? "404";
  routeHook?.(currentKey);
}

export function initSite(navigate: Navigate): void {
  if (started) return; // guard against React StrictMode double-invoking effects
  started = true;
  nav = navigate;

  /* links from the old single-page site (/#p-blue-pine) go to the page's real address */
  const legacy = location.pathname === "/" && location.hash.length > 1 ? keyToPath(location.hash.slice(1)) : null;
  if (legacy) nav.replace(legacy);

  /* warm up pages before they are clicked */
  const warmed = new Set<string>();
  const warm = (e: Event) => { const p = internalLink(e.target); if (p && !warmed.has(p)) { warmed.add(p); nav.prefetch(p); } };
  document.addEventListener("mouseover", warm, { passive: true });
  document.addEventListener("touchstart", warm, { passive: true });
  document.addEventListener("focusin", warm);

  let presetFinish: string | null = null; // set by finish links before opening a product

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
    box.innerHTML = linkify(bag.length ? bag.map(e=>{const p=byId[e.id];return `<div class="it">${plate(p.imgs[0],p.name)}<div><h4><a href="#p-${p.id}">${esc(p.name)}</a></h4><small>${esc(summary(e.o))}</small></div><button data-rm="${e.k}">Remove</button></div>`}).join("")
      : `<p class="note" style="padding:24px 0">Your list is empty. Tap <b>+</b> on any piece to add it.</p>`);
    const picked = $("picked");
    if(picked) renderPicked();
  }
  document.addEventListener("click", e=>{
    const a=(e.target as HTMLElement).closest<HTMLElement>("[data-add]"); if(a){ e.preventDefault(); e.stopPropagation(); toggleBag(a.dataset.add!); return; }
    const r=(e.target as HTMLElement).closest<HTMLElement>("[data-rm]"); if(r){ removeEntry(r.dataset.rm!); return; }
    const pf=(e.target as HTMLElement).closest<HTMLElement>("[data-preset]"); if(pf){ presetFinish=pf.dataset.preset!; }
    const c=(e.target as HTMLElement).closest<HTMLElement>("[data-copy]"); if(c){ copy(c.dataset.copy!, c); return; }
    const l=internalLink(e.target); if(l && !e.defaultPrevented && e.button===0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){ e.preventDefault(); go(l); }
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


  function wireCollections(colId?: string){
    let tone_="all", q="", sort_="sig";
    const grid=$("grid"), count=$("count");
    const draw=()=>{
      const base = colId ? inCol(colId) : PRODUCTS;
      const ql=q.trim().toLowerCase();
      let list = base.filter(p=>(tone_==="all"||tone(p)===tone_) && (!ql || (p.name+" "+p.desc+" "+p.spec).toLowerCase().includes(ql)));
      if(sort_!=="sig"){ list=[...list].sort((a,b)=>a.name.localeCompare(b.name)); if(sort_==="za") list.reverse(); }
      count.textContent = `Showing ${list.length} of ${base.length} pieces`;
      grid.innerHTML = linkify(list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1">No pieces match “${esc(q)}”. Try another name or clear the filter.</div>`);
      grid.querySelectorAll<HTMLElement>("[data-add]").forEach(b=>setAddState(b,b.dataset.add!));
    };
    $("colTabs").onclick=e=>{const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return; go(keyToPath(b.dataset.col ? "c-"+b.dataset.col : "collections")!);};
    $("toneTabs").onclick=e=>{const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return; tone_=b.dataset.tone!; document.querySelectorAll("#toneTabs button").forEach(x=>x.classList.toggle("on",x===b)); draw();};
    $("q").oninput=e=>{q=(e.target as HTMLInputElement).value; draw();};
    $("sortSel").onchange=e=>{sort_=(e.target as HTMLInputElement).value; draw();};
    draw();
  }


  function wireProduct(p: Product){
    $("inlist").textContent=inListText(p.id);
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


  function wireFlocking(){
    const chips=$("fchips"); if(!chips) return;
    chips.onclick=e=>{ const b=(e.target as HTMLElement).closest<HTMLElement>("button"); if(!b) return;
      chips.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
      document.querySelectorAll<HTMLElement>("#masonry .photo").forEach(f=>f.hidden = b.dataset.f!=="all" && f.dataset.t!==b.dataset.f); };
  }

  function renderPicked(){
    const el=$("picked"); if(!el) return;
    el.innerHTML = linkify(bag.length ? bag.map(e=>`<span class="chip">${esc(byId[e.id].name)}${e.o?` <small style="color:var(--muted)">(${esc(summary(e.o))})</small>`:""}<button type="button" data-rm="${e.k}" aria-label="Remove ${esc(byId[e.id].name)}">×</button></span>`).join("")
      : `<span style="color:var(--muted);font-size:.92rem">None yet. <a class="link" href="#collections" style="margin-left:6px">Browse the collections</a></span>`);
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


  /* ---------- router ----------
     Next.js renders each view on the server; on every navigation the view is re-wired here. */
  let heroTimer: ReturnType<typeof setInterval> | undefined;
  routeHook=(h: string)=>{
    window.dispatchEvent(new Event(ROUTE_EVENT)); // close overlays, stop observers of the previous view
    clearInterval(heroTimer);
    document.body.classList.remove("menu-open");
    let after: () => void = ()=>{};
    if(h==="home") after=wireHome;
    else if(h==="collections") after=()=>wireCollections();
    else if(h.startsWith("c-") && colById[h.slice(2)]){ const id=h.slice(2); after=()=>wireCollections(id); }
    else if(h.startsWith("p-") && byId[h.slice(2)]){ const p=byId[h.slice(2)]; after=()=>wireProduct(p); }
    else if(h==="flocking") after=wireFlocking;
    else if(h==="contact") after=wireContact;
    after();
    $("app")?.querySelectorAll<HTMLElement>("[data-add]").forEach(b=>setAddState(b,b.dataset.add!));
    document.querySelectorAll<HTMLElement>(".nav [data-r]").forEach(a=>a.classList.toggle("on",a.dataset.r===h));
    document.querySelectorAll<HTMLElement>("#mnav [data-m]").forEach(a=>a.classList.toggle("on",a.dataset.m===h));
    $("nav-col").classList.toggle("on", h==="collections"||h.startsWith("c-")||(h.startsWith("p-")&&h!=="p-blue-pine"));
    $("nav-cus").classList.toggle("on", h==="bleaching"||h==="flocking"||h==="pine");
    window.scrollTo({top:0,behavior:"instant"});
    document.body.classList.remove("has-bar");
    reveal();
    onScroll();
  };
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
  window.addEventListener(ROUTE_EVENT,()=>{ $("peek").classList.remove("on"); });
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
      const io=new IntersectionObserver(es=>{ const e=es[0], on=!e.isIntersecting && currentKey.startsWith("p-"); document.body.classList.toggle("has-bar", on);
        const bar=$("mbar"); bar.setAttribute("aria-hidden", String(!on)); $("mbarAdd").tabIndex = on?0:-1; });
      io.observe(add);
      window.addEventListener(ROUTE_EVENT,()=>io.disconnect(),{once:true});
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
      res.innerHTML = linkify((prods.length?`<div class="meta"><span>${words.length?"Products":"Signature pieces"}</span><span>${words.length?prods.length+" shown":""}</span></div><ul>${prods.map(p=>`<li><a href="#p-${p.id}">${plate(p.imgs[0],p.name)}<span><b>${esc(p.name)}</b><small>${esc(colById[p.cat].name)}${p.featured?" · Signature":""}</small></span><span class="go">Open →</span></a></li>`).join("")}</ul>`:"")
        + (pages.length?`<div class="meta"><span>Pages</span></div><ul class="pg">${pages.map(g=>`<li><a href="#${g[2]}"><span class="ic">${esc(g[3])}</span><span><b>${esc(g[0])}</b><small>${esc(g[1])}</small></span><span class="go">Go →</span></a></li>`).join("")}</ul>`:"")
        + (!prods.length&&!pages.length?`<p class="none">Nothing matches “${esc(q.value)}”. Try a shorter word, such as “pine”, “lotus” or “rose”.</p>`:""));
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
      else if(e.key==="Enter"){ e.preventDefault(); if(items[sel]){ go(keyToPath(items[sel])!); close(); } }
    });
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape" && so.classList.contains("on")) { close(); return; }
      const typing=/input|textarea|select/i.test(((e.target as HTMLElement).tagName||"")) || (e.target as HTMLElement).isContentEditable;
      if((e.key==="/" && !typing) || ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==="k")){ e.preventDefault(); open(); }
    });
    window.addEventListener(ROUTE_EVENT,close);
  })();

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
    window.addEventListener(ROUTE_EVENT,close);
  })();
  renderBag();
}
