import { PROJECTS } from "./projects.js";
import MEDIA from "./media.js";
import { Crawler } from "./crawler.js";
import { Sound } from "./sound.js";

// Stefan Foster. Black page, small type, the work full screen.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const touch = matchMedia("(hover: none)").matches;
const url = (slug, f) => `media/${slug}/${f}`;
const tc = (t) => { t = Math.max(0, t || 0); const f = Math.floor((t % 1) * 24); return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(Math.floor(t) % 60)}:${pad(f)}`; };

// ---------- sound for the toys (off until switched on) ----------
const sound = new Sound();
{ let off = true; try { off = localStorage.getItem("snd2") !== "on"; } catch (e) {}
  sound.on = !off; window.__soundOff = off;
  addEventListener("pointerdown", () => sound.unlock(), { once: true }); }

// ---------- the work, resolved to files ----------
// the index: six pieces of work, films first, then commissions. Everything else stays reachable by its own link.
const INDEX = ["read", "avatar", "tough-love", "jacquemus", "les-benjamins", "summer-of-sport", "3d-explorations"];
const ORDER = [...INDEX, "archive", "relax", "coca-cola", "gumtree", "ai-experiments", "la-croisiere"];
const LIST = [...PROJECTS].sort((a, b) => (ORDER.indexOf(a.slug) + 1 || 99) - (ORDER.indexOf(b.slug) + 1 || 99));
// full-quality loops made for the index background
const HI = ["ai-experiments", "la-croisiere", "summer-of-sport", "relax", "coca-cola", "gumtree"];
// index loops picked by hand: [folder, loop, poster]
const COVER = { read: ["ai-experiments", "cover-read4.mp4", "cover-read4.webp"], "ai-experiments": ["ai-experiments", "cover-read2.mp4", "cover-read2.webp"],
  avatar: ["ai-experiments", "cover-avatar6.mp4", "cover-avatar6.webp"], "tough-love": ["ai-experiments", "cover-tl4.mp4", "cover-tl4.webp"], jacquemus: ["la-croisiere", "cover.mp4", "cover.webp"] };
const STILL = { "coca-cola": "media/coca-cola/still-1.webp", gumtree: "media/gumtree/hover-1.jpg" };
LIST.forEach((p) => {
  const ms = p.media || p.slug, lib = MEDIA[ms] || {}; let sec = null; p.pieces = [];
  (p.youtube || []).forEach((y) => p.pieces.push({ yt: y, w: 16, h: 9, caption: y.title, stat: y.note, still: y.thumb ? url(p.slug, y.thumb) : `https://i.ytimg.com/vi/${y.id}/maxresdefault.jpg` }));
  p.items.forEach((it) => {
    if (it.head) { sec = it; return; }
    if (it.yt) { p.pieces.push({ sec, yt: it.yt, w: 16, h: 9, caption: it.yt.title, stat: it.yt.note, still: it.still || `https://i.ytimg.com/vi/${it.yt.id}/maxresdefault.jpg` }); return; }
    if (it.strip) { p.pieces.push({ sec, strip: true, w: it.w, h: it.h, still: url(ms, it.strip), smu: url(ms, it.sm) }); return; }
    if (it.play) { p.pieces.push({ sec, play: it.play, w: 16, h: 10, caption: it.caption, stat: it.note, still: url(ms, it.img), smu: it.sm ? url(ms, it.sm) : null }); return; }
    const fs = it.from || ms, m = (it.from ? MEDIA[it.from] || {} : lib)[it.file]; if (!m) return;
    const x = { ...m, ...it, sec };
    x.still = url(fs, m.type === "video" ? m.poster : m.src || m.sm);
    x.smu = m.type !== "video" && m.sm ? url(fs, m.sm) : null;
    x.gif = m.type === "video" && !m.audio && !m.full;   // short silent loops play on their own, like gifs
    if (m.type === "video") { x.loop = url(fs, m.loop); x.film = url(fs, m.full || m.loop); }
    p.pieces.push(x);
  });
  if (COVER[p.slug]) { const [f, v, i] = COVER[p.slug]; p.cover = { v: url(f, v), i: url(f, i), a: 16 / 9 }; }
  else if (HI.includes(p.slug)) p.cover = { v: url(p.slug, "cover.mp4"), i: url(p.slug, "cover.webp"), a: 16 / 9 };
  else if (p.slug === "les-benjamins") p.cover = { v: "media/les-benjamins/banner.mp4", i: "media/les-benjamins/banner-poster.jpg", a: 16 / 9 };
  else if (STILL[p.slug]) p.cover = { i: STILL[p.slug], a: 16 / 9 };
  else { const c = p.pieces.find((x) => x.loop) || p.pieces[0]; if (c) p.cover = { v: c.loop, i: c.still, a: c.w / c.h }; }
  if (p.kind === "Short film") { const f = p.pieces.find((x) => x.film); if (f?.dur) p.runtime = `${pad(Math.floor(f.dur / 60))}:${pad(Math.round(f.dur) % 60)}`; }
});
const FEAT = INDEX.map((s) => LIST.find((p) => p.slug === s)).filter(Boolean);
// every project has its own address: stefanfoster.com/read, /avatar, /archive… (old #links still land in the right place)
const hrefOf = (p) => (p.page ? "/" + p.page : "/" + p.slug);
const slugAt = () => { const h = decodeURIComponent(location.hash.slice(1)), q = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, "")); return h || q; };
const go = (u) => { if (u === location.pathname && !location.hash) return; history.pushState(null, "", u); route(); };
// the homepage: the centred index over the film (the lower-left "director" layout is kept as home-b, off for now)
const HOMEB = false;
document.body.classList.add("home-a");

// pictures fade up once they've arrived, never pop in
document.addEventListener("load", (e) => { if (e.target.tagName === "IMG") e.target.classList.add("in"); }, true);
document.addEventListener("error", (e) => { const i = e.target; if (i.tagName === "IMG" && /maxresdefault/.test(i.src)) i.src = i.src.replace("maxresdefault", "hqdefault"); }, true);
const settle = (root) => $$("img", root).forEach((i) => { if (i.complete && i.naturalWidth) i.classList.add("in"); });

// ---------- the dot ----------
const cur = $("#cur"), curl = $("#curl");
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
if (!touch) {
  document.documentElement.classList.add("dotc");
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener("pointerover", (e) => { const big = e.target.closest?.("[data-cur]"); cur.classList.toggle("big", !!big); curl.textContent = big ? big.dataset.cur : ""; });
  const loop = () => { cx += (mx - cx) * .72; cy += (my - cy) * .72; cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

// ---------- index: the list sits quietly at the edge, the work plays behind it ----------
const home = $("#home"), view = $("#view"), bg = $("#bg"), list = $("#list");
const layers = FEAT.map((p) => {
  const d = document.createElement("div"); d.className = "layer";
  d.style.setProperty("--a", (p.cover?.a || 16 / 9).toFixed(4)); d.classList.toggle("tall", (p.cover?.a || 1.7) < 1);
  d.innerHTML = p.cover?.v ? `<video muted loop playsinline preload="none" poster="${p.cover.i}" data-src="${p.cover.v}"></video>` : `<img src="${p.cover?.i || ""}" alt="" loading="lazy">`;
  bg.appendChild(d); return d;
});
const markSrc = (p) => `/media/titles/b-${p.slug}.webp`;
const h1Of = (p) => MARK[p.slug] ? `<h1 class="mk mk-${p.slug}"><img class="in" src="${markSrc(p)}" alt="${esc(p.title)}"></h1>` : `<h1>${esc(p.title)}</h1>`;
// real title treatments, small, in the list and on each project page; anything without one yet is set in plain type
const MARK = { read: 1, avatar: 1, "tough-love": 1, "les-benjamins": 1, jacquemus: 1, "summer-of-sport": 1, "3d-explorations": 1 };
list.innerHTML = `${FEAT.map((p, i) => `<li><a href="${hrefOf(p)}" data-i="${i}"><span class="n">${pad(i + 1)}</span><span class="t${MARK[p.slug]?" mk mk-"+p.slug:""}">${MARK[p.slug]?`<img class="in" src="${markSrc(p)}" alt="${esc(p.title)}">`:esc(p.title)}</span>${(p.client || "Personal").toLowerCase() === p.title.toLowerCase() ? "" : `<span class="k">${esc(p.client || "Personal")}</span>`}</a></li>`).join("")}<li class="ar"><a href="/archive" class="arch">Archive</a></li>`;
const rows=$$('a[data-i]',list);
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const mark=document.createElement('div');
mark.className='reticle';mark.setAttribute('aria-hidden','true');
mark.innerHTML='<i></i><i></i><i></i><i></i>';
home.append(mark);
const meta=document.createElement('a');meta.className='optics';home.append(meta);

let cueI=-1,still=quiet.matches;
// ---------- the title you're on grows, each with its own weight ----------
// every title is a small spring system; the others get pushed aside by it
const FEEL={
 read:{k:95,c:11,swing:1},                 // a heavy necklace: swings, slowly settles
 avatar:{k:520,c:30,shove:1},              // slams in and knocks the rest out of the way
 "tough-love":{k:300,c:15,barge:1},        // barges in on a tilt
 jacquemus:{k:150,c:23,ky:420,cy:36},      // tall first, then wide, no fuss
 "les-benjamins":{k:46,c:10,float:1},      // lifts off and hangs there
 "summer-of-sport":{k:240,c:19,ball:1},    // bounces
 "3d-explorations":{k:80,c:8,goo:1}        // liquid metal
};
const T=rows.map((a,i)=>({a,el:$('.mk img',a),slug:FEAT[i].slug,f:FEEL[FEAT[i].slug]||{k:200,c:22},w:0,h:0,big:1,sx:1,sy:1,vx:0,vy:0,y:0,yv:0,r:0,rv:0,q:0,qv:0,g:0,gv:0,lift:0,lv:0,t:0}));
const arch=$('.ar',list),AR={y:0,yv:0};
const M={x:0,y:0,w:0,h:0,vx:0,vy:0,vw:0,vh:0,set:false};
let raf=0,last=0,jolt=0,joltV=0,mvx=0,lastX=null;
function measure(){
 if(home.hidden)return;
 const maxW=Math.min(innerWidth*(innerWidth<821?.84:.46),660),maxH=Math.min(innerHeight*.175,150);
 T.forEach(o=>{
  if(!o.el?.naturalWidth)return;
  o.h=o.el.parentElement.offsetHeight;o.w=o.h*o.el.naturalWidth/o.el.naturalHeight;
  o.big=Math.max(1.6,Math.min(maxW/o.w,maxH/o.h));
  o.el.style.width=o.w*o.big+'px';o.el.style.height=o.h*o.big+'px';
  o.a.style.width=o.w+70+'px';o.base=o.a.parentElement.offsetTop+o.a.offsetHeight/2;o.rh=o.a.offsetHeight;
 });
}
const grow=o=>o.h*(o.big-1)/2;            // how far it pushes its neighbours, each way
const shiftOf=k=>k===cueI||cueI<0?0:(k<cueI?-1:1)*grow(T[cueI]);
function aim(){measure();kick()}
function kick(){if(!raf&&!home.hidden){last=performance.now();raf=requestAnimationFrame(tick)}}
function arrive(i,from){
 const o=T[i],d=from<i?1:-1;o.t=0;
 if(quiet.matches)return;
 if(o.f.swing)o.rv+=d*46;
 if(o.f.barge){o.r=-9*d;o.gv+=d*260}
 if(o.f.ball){o.lv=-560;o.qv-=3}
 if(o.f.goo){o.qv+=4.6;o.gv+=d*110}
 if(o.f.float)o.lift=grow(o)*.9;
 if(o.f.shove){joltV=170;T.forEach((n,k)=>{if(k!==i)n.yv+=(k<i?-1:1)*900/(1+Math.abs(k-i)*.55)});AR.yv+=260}
}
function tick(now){
 raf=0;if(home.hidden)return;
 let dt=Math.min(.034,(now-last)/1000);last=now;let busy=false;
 const steps=Math.max(1,Math.ceil(dt/.006)),h=dt/steps,still0=quiet.matches;
 for(let n=0;n<steps;n++){
  T.forEach((o,k)=>{
   const on=k===cueI,f=o.f,to=on?o.big:.94,K=on?f.k:230,C=on?f.c:27,ty=shiftOf(k);
   if(still0){o.sx=o.sy=to;o.y=ty;o.r=o.q=o.g=o.lift=0;return}
   o.vx+=((to-o.sx)*K-o.vx*C)*h;o.sx+=o.vx*h;
   o.vy+=((to-o.sy)*(on&&f.ky||K)-o.vy*(on&&f.cy||C))*h;o.sy+=o.vy*h;
   o.yv+=((ty-o.y)*260-o.yv*25)*h;o.y+=o.yv*h;
   // swing, squash, shear: loose while it has the floor, quickly quiet after
   const l=on?1:4;
   o.rv+=(-o.r*(f.swing?30:190)-o.rv*(f.swing?2.1:13)*l)*h;if(on&&f.swing)o.rv+=mvx*.05*h;o.r+=o.rv*h;
   o.qv+=(-o.q*(f.goo?150:420)-o.qv*(f.goo?3.6:13)*l)*h;o.q+=o.qv*h;
   o.gv+=(-o.g*(f.goo?95:260)-o.gv*(f.goo?3.4:15)*l)*h;if(on&&f.goo)o.gv+=mvx*.11*h;o.g+=o.gv*h;
   if(f.ball&&on){o.lv+=2900*h;o.lift+=o.lv*h;if(o.lift>0){o.lift=0;if(o.lv>90){o.qv+=o.lv*.011;o.lv*=-.52}else o.lv=0}}
   else{o.lv+=(-o.lift*(f.float?22:200)-o.lv*(f.float?6:24))*h;o.lift+=o.lv*h}
   if(on)o.t+=h;
  });
  const at=cueI<0?0:grow(T[cueI]);AR.yv+=((at-AR.y)*260-AR.yv*25)*h;AR.y+=AR.yv*h;
  joltV+=(-jolt*900-joltV*26)*h;jolt+=joltV*h;mvx*=Math.exp(-7*h);
  const o=T[cueI];
  if(o?.base){const tw=o.w*o.big+30,th=o.h*o.big+26,cy=o.base;
   if(!M.set||still0){Object.assign(M,{y:cy,w:tw,h:th,vy:0,vw:0,vh:0,set:true})}
   else{M.vy+=((cy-M.y)*240-M.vy*27)*h;M.y+=M.vy*h;M.vw+=((tw-M.w)*200-M.vw*25)*h;M.w+=M.vw*h;M.vh+=((th-M.h)*200-M.vh*25)*h;M.h+=M.vh*h}}
 }
 T.forEach((o,k)=>{
  const on=k===cueI,f=o.f;let bob=0,tilt=0;
  if(on&&f.float&&!still0){const e=Math.min(1,o.t/1.4);bob=Math.sin(o.t*1.5)*5*e;tilt=Math.sin(o.t*1.05)*.9*e;busy=true}
  o.a.style.transform=`translate3d(0,${o.y.toFixed(2)}px,0)`;
  if(o.el){const sx=o.sx/o.big*(1+o.q),sy=o.sy/o.big*(1-o.q),pv=f.swing?o.h*o.sy*.62:0;   // the necklace hangs from a point above itself
   o.el.style.transform=`translate(-50%,-50%) translate3d(0,${(o.lift+bob).toFixed(2)}px,0) translateY(${(-pv).toFixed(1)}px) rotate(${(o.r+tilt).toFixed(3)}deg) translateY(${pv.toFixed(1)}px) skewX(${(-o.g*.45).toFixed(3)}deg) scale(${Math.max(.01,sx).toFixed(4)},${Math.max(.01,sy).toFixed(4)})`}
  if(Math.abs(o.vx)+Math.abs(o.vy)>.004||Math.abs(o.yv)>.4||Math.abs(o.rv)+Math.abs(o.gv)>.06||Math.abs(o.qv)>.003||Math.abs(o.lv)>.6)busy=true;
 });
 arch.style.transform=`translate3d(0,${AR.y.toFixed(2)}px,0)`;
 bg.style.transform=Math.abs(jolt)>.03?`translate3d(0,${jolt.toFixed(2)}px,0)`:'';
 if(M.set){const L=list.getBoundingClientRect();Object.assign(mark.style,{left:(innerWidth-M.w)/2+'px',width:M.w+'px',top:L.top+M.y-M.h/2+'px',height:M.h+'px'})}
 if(Math.abs(M.vy)+Math.abs(M.vw)+Math.abs(M.vh)>.6||Math.abs(joltV)>.5||Math.abs(AR.yv)>.4)busy=true;
 if(busy)raf=requestAnimationFrame(tick);
}
// which title the pointer is on, worked out from where they'll settle, so nothing flickers mid-move
function under(x,y){
 const L=list.getBoundingClientRect();
 for(let k=0;k<T.length;k++){const o=T[k];if(!o.base)continue;const on=k===cueI,hh=on?o.rh/2+grow(o):o.rh/2+2,hw=on?o.w*o.big/2+30:Math.max(o.w/2+40,130);
  if(Math.abs(y-(L.top+o.base+shiftOf(k)))<=hh&&Math.abs(x-innerWidth/2)<=hw)return k}
 return -1;
}
function preview(){
 layers.forEach((l,k)=>{
  const v=$('video',l);if(!v)return;
  if(k!==cueI||home.hidden||document.hidden||still){v.pause();return}
  if(!v.src)v.src=v.dataset.src;v.muted=true;
  v.play().catch(()=>{});
 });
}
function cue(i){
 if(i===cueI)return;
 const from=cueI;cueI=i;if(from>=0)arrive(i,from);
 const p=FEAT[i];
 layers.forEach((l,k)=>l.classList.toggle('on',k===i));
 rows.forEach((a,k)=>a.classList.toggle('on',k===i));
 meta.href=hrefOf(p);
 meta.textContent=p.runtime?'Short film  /  '+p.runtime:p.client==='Personal'?'Personal  /  3D':p.slug==='jacquemus'?'Jacquemus × Apple':p.client;
 meta.setAttribute('aria-label','Open '+p.title);
 preview();aim();
}
let warmedBenji=false;
function warmBenji(){
 if(warmedBenji||navigator.connection?.saveData)return;
 warmedBenji=true;const link=document.createElement('link');link.rel='prefetch';link.href='/benjamins';link.as='document';document.head.append(link);
}
function choose(i){ cue(i);if(FEAT[i]?.slug==='les-benjamins')warmBenji() }
window.addEventListener('load',()=>{if('requestIdleCallback' in window)requestIdleCallback(warmBenji,{timeout:2200});else setTimeout(warmBenji,1800)},{once:true});
let hold,peeked=false;
bg.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.pointerType!=='mouse')return;
 peeked=false;clearTimeout(hold);hold=setTimeout(()=>{peeked=true;document.body.classList.add('peek')},230)
});
function release(){clearTimeout(hold);document.body.classList.remove('peek')}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);window.addEventListener('blur',release);

document.addEventListener('visibilitychange',preview);
quiet.onchange=()=>{still=quiet.matches;preview()};
rows.forEach((a,i)=>{
 a.addEventListener('focus',()=>choose(i));
 a.addEventListener('click',()=>choose(i));
});
cue(document.referrer.startsWith(location.origin+'/benjamins')?INDEX.indexOf('les-benjamins'):0);document.fonts.ready.then(aim);$$('.mk img',list).forEach(i=>i.complete||i.addEventListener('load',aim,{once:true}));
new ResizeObserver(aim).observe(list);
bg.onclick=()=>{if(!peeked)rows[cueI].click();peeked=false};
let dx=0,dy=0;
home.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 if(lastX!==null)mvx=Math.max(-900,Math.min(900,mvx+(e.clientX-lastX)*9));lastX=e.clientX;
 const k=under(e.clientX,e.clientY);if(k>=0&&k!==cueI)choose(k);else if(k>=0)kick();
 if(quiet.matches||e.pointerType!=='mouse')return;
 dx=(.5-e.clientX/innerWidth)*1.2;dy=(.5-e.clientY/innerHeight)*1.2;
 bg.style.setProperty('--px',dx+'%');bg.style.setProperty('--py',dy+'%');
});
addEventListener('keydown',e=>{
 if(home.hidden||ctOn||!pl.hidden||e.ctrlKey||e.altKey||e.metaKey||document.documentElement.matches('.flying,.devouring,.crawling'))return;
 if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();still=!still;preview();return}
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
 e.preventDefault();document.activeElement?.blur();choose((cueI+rows.length+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))%rows.length)
 }else if(e.key==='Enter'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();rows[cueI].click()}
});
let finger=null;
home.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||e.target.closest('button,.optics,.arch')){finger=null;return}
 finger={y:e.touches[0].clientY,i:cueI}
},{passive:true});
home.addEventListener('touchmove',e=>{
 if(!finger||e.touches.length!==1)return;
 const delta=finger.y-e.touches[0].clientY;
 if(Math.abs(delta)<12)return;
 if(e.cancelable)e.preventDefault();
 const step=Math.round(delta/Math.max(42,rows[0].offsetHeight));
 choose(((finger.i+step)%rows.length+rows.length)%rows.length);
},{passive:false});
home.addEventListener('touchend',()=>finger=null);

let fromFrame;
function transitionStart(p){
 fromFrame=null;
 if(!p||home.hidden||quiet.matches||!FEAT.includes(p))return;
 cue(FEAT.indexOf(p));fromFrame=mark.getBoundingClientRect();
}
function land(){
 if(!fromFrame)return;
 const start=fromFrame;fromFrame=null;
 const media=$('.pc .pm',view);if(!media)return;
 const rect=media.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const clone=mark.cloneNode(true);clone.classList.add('travel');document.body.append(clone);
 const box=(r,pad)=>({left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+2*pad+'px',height:r.height+2*pad+'px'});
 clone.animate([{...box(start,0),opacity:1},{...box(rect,9),opacity:1,offset:.8},{...box(rect,9),opacity:0}],{duration:405,easing:'cubic-bezier(.2,.75,.18,1)',fill:'forwards'}).onfinish=()=>clone.remove();
}
// ---------- project pages ----------
let homeY = 0;
const kindOf = (it) => (it.yt ? "yt" : it.play ? "play" : it.film ? "film" : "img");
const portrait = (it) => it.w / it.h < .9;
const dur = (t) => t ? `${pad(Math.floor(t / 60))}:${pad(Math.round(t) % 60)}` : "";
// these keep their picture layouts: rows of work at their own shapes
const GALLERY = ["summer-of-sport", "3d-explorations", "la-croisiere"];
function screens(p) {
  // tall things that come together sit side by side (phone films, the toys); otherwise one per screen
  const out = []; let run = null;
  p.pieces.forEach((it) => {
    // stills from a film ride along under it as a strip
    if (it.strip) { const last = out[out.length - 1]; if (last) (last.extra ||= []).push(it); return; }
    const together = it.sec?.thumbs || it.sec?.row || (portrait(it) && (it.sec?.carousel || p.pieces.filter((q) => q.sec === it.sec && portrait(q)).length > 1));
    if (together && run && run.sec === it.sec) { run.items.push(it); return; }
    run = together ? { sec: it.sec, items: [it], row: true, thumbs: !!it.sec?.thumbs, strip: !it.sec?.thumbs && (it.sec?.carousel || false) } : null;
    out.push(run || { sec: it.sec, items: [it] });
  });
  out.forEach((s) => { if (s.row && !s.thumbs && s.items.length > 3) s.strip = true; });
  return out;
}
const tag = (it) => { const k = kindOf(it); return k === "film" || k === "yt" ? `<span class="playtag"><i></i>Play</span>` : k === "play" ? `<span class="playtag open">Open →</span>` : ""; };
const curOf = (it) => ((kindOf(it) === "film" && !it.gif) || kindOf(it) === "yt" ? "Play" : "");
function piece(it, cls = "") {
  return `<figure class="pc ${cls} k-${kindOf(it)}" data-k="${it.k}"${curOf(it) ? ` data-cur="${curOf(it)}"` : ""} style="--a:${(it.w / it.h).toFixed(4)}"><i class="cm" aria-hidden="true"></i><div class="pm">${it.gif ? `<video src="${it.loop}" poster="${it.still}" autoplay muted loop playsinline preload="metadata"></video>` : `<img src="${it.still}" alt="" loading="lazy" decoding="async">`}${it.gif ? "" : tag(it)}</div></figure>`;
}
function slate(p, s, it) {
  // a title and a line under it, nothing else
  const head = s.sec?.head && s.sec.head !== p.title ? s.sec.head : "";
  const title = head || it?.caption || p.title;
  const sub = [s.sec?.text, head ? it?.caption : "", it?.stat].filter(Boolean);
  return `<div class="slate"><div class="sl-l"><span>${esc(title)}</span>${sub.map((x) => `<span class="dim${x.length > 46 ? " prose" : ""}">${esc(x)}</span>`).join("")}</div></div>`;
}
function plates(p){
 const fashion=p.slug==='jacquemus'||p.slug==='la-croisiere';
 const poster=(it)=>piece(it,'plate').replace('</figure>',(it.caption||it.stat?'<figcaption><span>'+esc(it.caption||'')+'</span>'+(it.stat?'<span class="metric">'+esc(it.stat)+'</span>':'')+'</figcaption>':'')+'</figure>');
 if(fashion){
  const first=p.pieces.filter(x=>x.sec?.head!=='AI commissions'),commission=p.pieces.filter(x=>x.sec?.head==='AI commissions');
  const section=(arr,n,label,credit)=>'<section data-n="'+n+'" class="edition"><div class="reelset" style="--count:'+arr.length+'">'+arr.map(poster).join('')+'</div><div class="imprint"><h2>'+label+'</h2><span>'+credit+'</span></div></section>';
  return section(first,1,'La Croisière','Jacquemus × Apple. Shot on iPhone. Social films with The Butter Service.')+(commission.length?section(commission,2,'AI commissions','Films for Jacquemus on TikTok.'):'')
 }
 return '<section class="plates" data-n="1">'+p.pieces.map(poster).join('')+'</section>'
}
function arrangePlates(){
 const wall=$('.plates',view);
 if(!wall)return;
 const tiles=$$('.plate',wall),sport=wall.closest('.pj').dataset.slug==='summer-of-sport',narrow=wall.clientWidth<650;
 const pattern=sport?(narrow?[1,1,1,1,1,1,1,2,1]:[1,2,2,2,3]):(narrow?[2,2,2,2,2]:[3,3,4]);
 const gap=parseFloat(getComputedStyle(wall).columnGap);
 for(let i=0,j=0;i<tiles.length;j++){
   const batch=tiles.slice(i,i+(pattern[j]||2)),ratio=t=>+t.style.getPropertyValue('--a');
   const unit=(wall.getBoundingClientRect().width-gap*(batch.length-1)-.15)/batch.reduce((sum,t)=>sum+ratio(t),0);
   batch.forEach(t=>t.style.width=(unit*ratio(t))+'px');i+=batch.length;
 }
}
function renderProject(p) {
  p.pieces.forEach((it, k) => (it.k = k));
  const total = p.pieces.length, ring = FEAT.includes(p) ? FEAT : LIST.filter((q) => !FEAT.includes(q)), nx = ring[(ring.indexOf(p) + 1) % ring.length], gal = GALLERY.includes(p.slug);
  const isShort=p.kind==="Short film";
  const art=gal||p.slug==='jacquemus',fashion=['jacquemus','la-croisiere'].includes(p.slug);
  const head = art ? `<header class="pj-h">${h1Of(p)}${p.slug==='summer-of-sport'?'<div class="f">Apple · iPad</div>':''}${!fashion&&p.blurb?`<p class="lead">${esc(p.blurb)}</p>`:''}</header>` : `<header class="pj-h">${h1Of(p)}
    ${p.kind === "Short film" ? `<div class="f"><span class="dim">Short film</span><span>${[p.year, p.runtime].filter(Boolean).map(esc).join(" · ")}</span></div>` : p.client && p.client !== "Personal" ? `<div class="f"><span class="dim">Client</span><span>${esc(p.client)}</span></div>` : "<div></div>"}
    <p>${esc(p.blurb || "")}</p></header>`;
  let body;
  if(art)body=plates(p);else {
    const SC = screens(p), NS = SC.length;
    // each section opens with a chapter line: its number, a rule, the project and how far through you are
    const ch = (k) => `<div class="ch"><span>${esc(p.title)}</span><i></i><span>${pad(k + 1)} / ${pad(NS)}</span></div>`;
    body = SC.map((s, k) => {
      if (s.row) {
        const A = s.items.reduce((t, it) => t + it.w / it.h, 0);
        // a run of pieces gets its heading on top, so it's clearly the title of what follows
        const head = s.sec?.head && s.sec.head !== p.title ? s.sec.head : p.title;
        return `<section class="scr row${s.thumbs ? " thumbs" : ""}${s.strip ? " strip" : ""}" style="--sa:${A.toFixed(4)};--n:${s.items.length}" data-n="${k + 1}">${ch(k)}
          ${head !== p.title || s.sec?.text ? `<div class="rh">${head !== p.title ? `<b>${esc(head)}</b>` : ""}${s.sec?.text ? `<span class="dim prose">${esc(s.sec.text)}</span>` : ""}</div>` : ""}
          <div class="track">${s.items.map((it) => piece(it, "cell").replace("</figure>", it.caption || it.stat ? `<figcaption><span>${esc(it.caption || "")}</span><span class="dim">${esc(it.stat || "")}</span></figcaption></figure>` : "</figure>")).join("")}</div>
          </section>`;
      }
      const it = s.items[0];
      const strip = s.extra ? `<div class="stills" role="group" aria-label="${esc(p.title)} stills" style="--c:${s.extra.length}">${s.extra.map((x,j) => `<button type="button" class="pc still k-img" data-k="${x.k}" aria-label="Preview still ${j+1} of ${s.extra.length}" style="--ar:${x.w && x.h ? (x.w / x.h).toFixed(4) : "1.7778"}"><span class="pm"><img src="${x.smu || x.still}" alt="" loading="lazy" decoding="async"></span></button>`).join("")}</div>` : "";
      return `<section class="scr one${portrait(it) ? " tall" : ""}" data-n="${k + 1}">${ch(k)}${piece(it)}${strip && p.kind==="Short film" ? "" : slate(p, s, it, total)}${strip}</section>`;
    }).join("");
  }
  const nxt = `<footer class="nx"><a href="${hrefOf(nx)}" aria-label="Next: ${esc(nx.title)}"><span>Next</span><i aria-hidden="true">→</i></a></footer>`;
  view.innerHTML = `<article class="pj${art ? " portfolio"+(fashion?" fashion":"") : ""}${isShort ? " screening":""}" data-slug="${p.slug}">${head}${body}${nxt}</article>`;
  if(isShort){const film=$('.screening',view);film.querySelector('.nx').before($('.pj-h p',film));}
  view.scrollTop = 0; justify(); wire(p); installPrints(p); settle(view); where(p);
  document.title = `${p.title} — Stefan Foster`;
}
// gallery rows: pictures at their own shapes, edges flush, never taller than most of the screen
function justify(){arrangePlates()}
addEventListener("resize", () => { if (!view.hidden) justify(); else { const i = cueI; cueI = -1; cue(Math.max(0, i)); } });
const tio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("shown"); tio.unobserve(e.target); } }), { threshold: .12 });
// previews: the films whose thumbnails are in the middle of the screen play a few silent seconds of themselves
let pvIO = null; const pvIn = new Set();
const pvRun = (el, on) => {
  const pm = $(".pm", el); let v = $("video.pv", pm);
  if (on) {
    if (!v) { v = document.createElement("video"); v.className = "pv"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto"; v.src = el.dataset.pv;
      v.addEventListener("playing", () => v.classList.add("in")); pm.insertBefore(v, $(".playtag", pm)); }
    v.play().catch(() => {});
  } else if (v) v.pause();
};
function previews(p) {
  pvIO?.disconnect(); pvIn.clear();
  $$(".pc:not(.still)", view).forEach((el) => { const it = p.pieces[+el.dataset.k]; if (it?.film && it.loop && !it.gif) el.dataset.pv = it.loop; });
  if(p.slug==='jacquemus'||p.slug==='la-croisiere'){
    const clips=$$('.plate[data-pv]',view);
    let selected=null;
    function select(el){
      if(el===selected)return;
      if(selected){pvRun(selected,false);pvIn.delete(selected)}
      selected=el;
      if(el){pvIn.add(el);if(pl.hidden&&!quiet.matches)pvRun(el,true)}
    }
    const visible=new Set();
    pvIO=new IntersectionObserver(entries=>{
      entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));
      if(!visible.has(selected))select(clips.find(el=>visible.has(el))||null);
    },{root:view,rootMargin:'-12% 0px -12% 0px'});
    clips.forEach(el=>{pvIO.observe(el);el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')select(el)});el.addEventListener('focus',()=>select(el))});
    return;
  }
  pvIO = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? pvIn.add(e.target) : pvIn.delete(e.target); pvRun(e.target, e.isIntersecting && !document.documentElement.classList.contains("playing")); }), { root: view, rootMargin: "-30% 0px -30% 0px" });
  $$(".pc[data-pv]", view).forEach((el) => pvIO.observe(el));
}
// the theatre has the floor while it's open; previews pick up again when it closes
new MutationObserver(() => { const on = document.documentElement.classList.contains("playing"); pvIn.forEach((el) => pvRun(el, !on)); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
function wire(p) {
  previews(p);
  $$(".tile", view).forEach((t) => tio.observe(t));
  $$(".pc:not(.still)", view).forEach((el) => el.addEventListener("click", () => { const it = p.pieces[+el.dataset.k]; if (!it) return; if (it.play) { location.href = it.play; return; } plOpen(p, it.k); }));
  // strips: the page scrolls on down as normal; arrows (or a sideways swipe) move along the strip
  $$(".strip", view).forEach((st) => { const tr = $(".track", st);
    ["prev", "next"].forEach((d) => { const b = document.createElement("button"); b.type = "button"; b.className = "st-" + d; b.textContent = d === "next" ? "→" : "←"; b.setAttribute("aria-label", d);
      b.addEventListener("click", () => tr.scrollBy({ left: (d === "next" ? 1 : -1) * tr.clientWidth * .7, behavior: "smooth" })); st.appendChild(b); });
    const upd = () => { st.classList.toggle("at-start", tr.scrollLeft < 8); st.classList.toggle("at-end", tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8); };
    tr.addEventListener("scroll", upd, { passive: true }); upd();
    // films running off the edge of the strip sit back, so it's clear there are more
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("out", e.intersectionRatio < .97)), { root: tr, threshold: [0, .5, .97, 1] });
    $$(".cell", tr).forEach((c) => io.observe(c)); });
  fitStills(); vtMeasure();
}
function libraryIndex(p,article){
 if(p.slug!=='archive')return;
 const sections=$$('.scr',article);
 const menu=document.createElement('nav');menu.className='contact-index';menu.setAttribute('aria-label','Archive chapters');
 sections.forEach((section,n)=>{
   const item=p.pieces[+$('.pc',section).dataset.k];
   const jump=document.createElement('button');
   const title=item.sec?.head||item.caption||p.title;
   jump.innerHTML='<span><img alt="" loading="lazy" src="'+esc(item.smu||item.still)+'"></span><small>'+pad(n+1)+'</small><b>'+esc(title)+'</b>';
   jump.onclick=()=>{section.scrollIntoView({block:'start',behavior:quiet.matches?'instant':'smooth'});$('.pc',section).focus({preventScroll:true})};
   menu.append(jump);
   const back=document.createElement('button');back.className='return-archive';back.innerText='Archive ↑';back.onclick=()=>{view.scrollTo({top:0,behavior:quiet.matches?'instant':'smooth'});jump.focus({preventScroll:true})};section.append(back);
 });
 $('.pj-h',article).after(menu);
}
function installPrints(p){
 const article=$('.pj',view);libraryIndex(p,article);
 const lead=$('.pc .pm img',article);
 if(lead){lead.loading='eager';lead.fetchPriority='high'}
 const hero=$('.pj-h + .scr.one > .pc',article);
 if(hero && !article.classList.contains("screening") && !hero.closest('.tall')){
   const align=()=>article.style.setProperty('--movie',hero.getBoundingClientRect().width+'px');
   align();
 }
 $$('.pc:not(.still)',article).forEach(el=>{
   el.tabIndex=0;el.setAttribute('role','button');
   const it=p.pieces[+el.dataset.k];
   el.setAttribute('aria-label',(el.dataset.cur?'Play ':'Open ')+(it?.caption||it?.sec?.head||p.title));
   el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();el.click()}};
 });
 $$('.stills',article).forEach(strip=>{
  const movie=strip.parentElement.querySelector(':scope > .pc'), box=$('.pm',movie);
  let active=null;
  function clear(){
   if(active)active.classList.remove('chosen');active=null;
   box.querySelector('.proof')?.remove();
  }
  function show(el){
   if(!pl.hidden||el===active)return;
   if(active)active.classList.remove('chosen');active=el;el.classList.add('chosen');
   const im=new Image();im.alt='';im.className='proof in';
   im.src=$('img',el).src;
   const old=box.querySelector('.proof');if(old)old.replaceWith(im);else box.append(im);
   const full=new Image();full.decoding="async";full.src=p.pieces[el.dataset.k].still;
   full.decode().then(()=>{if(active===el&&im.isConnected)im.src=full.src}).catch(()=>{});
  }
  $$('.still',strip).forEach(el=>{
   el.onpointerenter=e=>{if(e.pointerType==='mouse')show(el)};
   el.onfocus=()=>{if(el.matches(':focus-visible'))show(el)};
   el.onblur=()=>{if(active===el)clear()};
   el.onclick=e=>{
    if(e.pointerType==='mouse' && e.detail!==0){show(el);return}
    if(active===el)clear();else show(el)
   };
  });
  strip.onpointerleave=e=>{if(e.pointerType==='mouse')clear()};
  movie.addEventListener('click',clear,true);
 });
}
function fitStills() {
 const screen=$('.screening',view);
 if(screen){
  const movie=$('.scr.one > .pc',screen),strip=$('.stills',screen);
  if(!movie || !strip)return;
  const left=screen.getBoundingClientRect().left,frame=movie.getBoundingClientRect(),rail=strip.getBoundingClientRect();
  screen.style.setProperty('--frame-left',(frame.left-left)+'px');
  screen.style.setProperty('--frame-width',frame.width+'px');
  screen.style.setProperty('--strip-centre',(rail.left+rail.width/2-left)+'px');
  return;
 }
 const hero=$('.pj-h + .scr.one:not(.tall) > .pc',view);
 if(hero)hero.closest('.pj').style.setProperty('--movie',hero.getBoundingClientRect().width+'px');
 $$(".stills",view).forEach(strip=>{
  const movie=strip.parentElement.querySelector(':scope > .pc');
  if(movie)strip.style.width=movie.getBoundingClientRect().width+'px';
 });
}
addEventListener("resize", () => { if (!view.hidden) fitStills(); });

// ---------- the theatre: click a piece and it lifts out of the page, the page dims behind it. In a series, the
// neighbours wait at the sides; arrows, keys or a swipe slide the next one up as the last one steps back ----------
const pl = document.createElement("div"); pl.className = "pl"; pl.hidden = true;
pl.innerHTML = `<div class="pl-bg"></div><div class="pl-rail"></div>
  <div class="pl-top"><div class="pl-t"></div><span class="pl-n"></span><button type="button" class="pl-x">Close</button></div>
  <button type="button" class="pl-pv" aria-label="Previous">←</button><button type="button" class="pl-nx" aria-label="Next">→</button>
  <div class="pl-bot"><button type="button" class="pl-pp">Pause</button><span class="pl-tc"></span><div class="pl-bar"><b></b></div><button type="button" class="pl-snd">Sound on</button><button type="button" class="pl-fs">Full screen</button></div>`;
document.body.appendChild(pl);
const thRail = $(".pl-rail", pl); let plP = null, thS = [], thI = 0, plV = null, thIdle = 0, thEls = [], thOrigin = null;
// the series: the other pieces in the same section (or the same run of phone films)
// a film opens on its own (or with its sister films); its stills page through together, separately
const seriesOf = (p, it) => p.pieces.filter((x) => !x.play && ((p.slug==="jacquemus"||p.slug==="la-croisiere") ? (x.sec?.head==="AI commissions")===(it.sec?.head==="AI commissions") : x.sec === it.sec) && !!x.strip === !!it.strip);
// where each piece sits: the current one as big as the screen allows, its neighbours smaller at the sides
function thBox(it) { const W = innerWidth, H = innerHeight, a = it.w / it.h, mw = W * (thS.length > 1 ? .8 : .95), mh = H - 150; let w = mw, h = w / a; if (h > mh) { h = mh; w = h * a; } return { w, h }; }
function thPlace(animate = true) {
  const W = innerWidth, H = innerHeight, b0 = thBox(thS[thI]);
  thEls.forEach((el, i) => {
    const d = i - thI, b = thBox(thS[i]), sc = d === 0 ? 1 : .72;
    let x = W / 2; if (d) x = W / 2 + Math.sign(d) * (b0.w / 2 + 40 + b.w * sc / 2) + (Math.abs(d) - 1) * Math.sign(d) * (b.w * sc + 40);
    el.style.width = b.w + "px"; el.style.height = b.h + "px";
    el.style.transition = animate ? "" : "none";
    el.style.transform = `translate(${(x - b.w / 2).toFixed(1)}px,${(H / 2 - 20 - b.h / 2).toFixed(1)}px) scale(${sc})`;
    el.classList.toggle("on", d === 0); el.classList.toggle("near", Math.abs(d) === 1);
  });
}
function plOpen(p, k) {
  plP = p; const it = p.pieces[k]; thS = seriesOf(p, it); thI = thS.indexOf(it);
  thRail.innerHTML = thS.map((x) => `<div class="pl-it"><img src="${x.still}" alt=""></div>`).join(""); thEls = [...thRail.children]; settle(thRail);
  thEls.forEach((el, i) => el.addEventListener("click", () => { if (i !== thI) thStep(i - thI); else thToggle(); }));
  pl.classList.toggle("series", thS.length > 1);
  pl.hidden = false; document.documentElement.classList.add("playing");
  // lift out from where the piece sits on the page
  const src = $(`.pc[data-k="${k}"] .pm`, view), r = src?.getBoundingClientRect(); thOrigin = k;
  thPlace(false);
  if (r) { const b = thBox(it), el = thEls[thI]; el.style.transform = `translate(${r.left}px,${r.top}px) scale(${r.width / b.w})`; el.style.transformOrigin = "0 0"; }
  requestAnimationFrame(() => requestAnimationFrame(() => { pl.classList.add("open"); thEls.forEach((e) => (e.style.transformOrigin = "")); thPlace(true); }));
  thShow(); history.pushState({ pl: 1 }, "", location.href);
}
function thShow() {
  const it = thS[thI]; clearTimeout(endT); $(".pl-end", pl)?.remove(); thEls.forEach((e) => e.classList.remove("ended"));
  thEls.forEach((el, i) => { if (i !== thI) { const v = $("video,iframe", el); if (v) v.remove(); } });
  const el = thEls[thI]; plV = null;
  pl.classList.toggle("img", kindOf(it) === "img"); pl.classList.toggle("yt", kindOf(it) === "yt");
  if (it.yt && !$("iframe", el)) el.insertAdjacentHTML("beforeend", `<iframe src="https://www.youtube-nocookie.com/embed/${it.yt.id}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`);
  if (it.film) { let v = $("video", el); if (!v) { v = document.createElement("video"); v.src = it.film; v.playsInline = true; v.autoplay = true; el.appendChild(v); }
    plV = v; v.onplay = v.onpause = thUi; v.onended = () => { thUi(); v.parentElement.classList.add("ended"); endCard(it); }; v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); thUi(); }); }
  $(".pl-t", pl).innerHTML = `<span>${esc(it.sec?.head && it.sec.head !== plP.title ? it.sec.head : plP.title)}</span>${it.caption ? `<span class="dim">${esc(it.caption)}</span>` : ""}`;
  $(".pl-n", pl).textContent = thS.length > 1 ? `${pad(thI + 1)} / ${pad(thS.length)}` : "";
  pl.classList.toggle("at-start", thI === 0); pl.classList.toggle("at-end", thI === thS.length - 1);
  thUi(); thWake();
}
// when a film finishes, the last frame and its last sound get a moment to land, then: replay, or the next film
let endT = 0;
function endCard(it) {
  clearTimeout(endT); $(".pl-end", pl)?.remove();
  endT = setTimeout(() => {
    if (pl.hidden || thS[thI] !== it) return;
    const ring = FEAT.includes(plP) ? FEAT : null, nx = ring && plP.kind === "Short film" ? ring[(ring.indexOf(plP) + 1) % ring.length] : null;
    const d = document.createElement("div"); d.className = "pl-end";
    d.innerHTML = `<button type="button" class="re">Replay</button>${nx ? `<a href="${hrefOf(nx)}" class="nf"><span class="dim">Next ${nx.kind === "Short film" ? "film" : ""}</span> ${esc(nx.title)} →</a>` : ""}`;
    pl.appendChild(d); requestAnimationFrame(() => d.classList.add("on"));
    $(".re", d).onclick = () => { d.remove(); plV.parentElement.classList.remove("ended"); plV.currentTime = 0; plV.play(); };
    const a = $(".nf", d); if (a) a.onclick = (e) => { e.preventDefault(); d.remove(); plHide(); setTimeout(() => go(hrefOf(nx)), 450); };
  }, 900);
}
function thStep(d) { const n = Math.max(0, Math.min(thS.length - 1, thI + d)); if (n === thI) return; thI = n; thPlace(true); thShow(); const target=view.querySelector(`.stills [data-k="${thS[n]?.k}"]`); if(target)target.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"}); }
function thUi() { if (!plV) return; $(".pl-pp", pl).textContent = plV.paused ? "Play" : "Pause"; $(".pl-snd", pl).textContent = plV.muted ? "Sound off" : "Sound on"; }
const thToggle = () => { if (!plV) return; plV.paused ? plV.play() : plV.pause(); };
function plHide() {
  if (pl.hidden || pl.dataset.closing) return; pl.dataset.closing="1"; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  $$("video", thRail).forEach((v) => v.pause());
  // settle back into the page where it came from
  const k = thS[thI]?.k, src = $(`.pc[data-k="${k}"] .pm`, view), r = src?.getBoundingClientRect(), el = thEls[thI];
  pl.classList.remove("open");
  if (r && el) { const b = thBox(thS[thI]); el.style.transformOrigin = "0 0"; el.style.transform = `translate(${r.left}px,${r.top}px) scale(${r.width / b.w})`; }
  setTimeout(() => { delete pl.dataset.closing; pl.hidden = true; thRail.innerHTML = ""; thEls = []; plV = null; document.documentElement.classList.remove("playing"); }, 360);
}
const plClose = () => { if (pl.hidden) return; plHide(); if (history.state?.pl) history.back(); };
let playerBack = false;
addEventListener("popstate", () => { if (!pl.hidden) { playerBack = true; plHide(); } });
addEventListener("resize", () => { if (!pl.hidden) thPlace(false); });
$(".pl-bg", pl).onclick = plClose; $(".pl-x", pl).onclick = plClose; $(".pl-pp", pl).onclick = thToggle;
$(".pl-pv", pl).onclick = () => thStep(-1); $(".pl-nx", pl).onclick = () => thStep(1);
$(".pl-snd", pl).onclick = () => { if (!plV) return; plV.muted = !plV.muted; thUi(); };
$(".pl-fs", pl).onclick = () => { const t = plV || $("iframe,img", thEls[thI]); if (!t) return; if (t.requestFullscreen) t.requestFullscreen().catch(() => {}); else t.webkitEnterFullscreen?.(); };
$(".pl-bar", pl).addEventListener("pointerdown", (e) => { if (!plV?.duration) return; const r = e.currentTarget.getBoundingClientRect(), seek = (x) => (plV.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * plV.duration); seek(e.clientX);
  const mv = (ev) => seek(ev.clientX), up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); });
// swipe sideways through a series on a phone or trackpad
{ let sx = null; thRail.addEventListener("pointerdown", (e) => { sx = e.clientX; }); addEventListener("pointerup", (e) => { if (sx == null || pl.hidden) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60 && thS.length > 1) thStep(dx < 0 ? 1 : -1); });
  let wl = 0; pl.addEventListener("wheel", (e) => { if (thS.length < 2 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 20) return; const t = performance.now(); if (t - wl < 600) return; wl = t; thStep(e.deltaX > 0 ? 1 : -1); }, { passive: true }); }
// the controls step back while the film plays and you're not moving
function thWake() { pl.classList.remove("idle"); clearTimeout(thIdle); thIdle = setTimeout(() => { if (plV && !plV.paused) pl.classList.add("idle"); }, 2400); }
pl.addEventListener("pointermove", thWake);
addEventListener("keydown", (e) => {
  if (pl.hidden) return;
  if (e.key === "Escape") { e.stopImmediatePropagation(); if (!document.fullscreenElement) plClose(); return; }
  if (e.key === " ") { e.preventDefault(); thToggle(); thWake(); }
  if (e.key === "ArrowRight") { if (thS.length > 1) thStep(1); else if (plV) plV.currentTime += 5; }
  if (e.key === "ArrowLeft") { if (thS.length > 1) thStep(-1); else if (plV) plV.currentTime -= 5; }
});

// timecodes run off the films themselves
function ticker() {
  if (!pl.hidden && plV) { $(".pl-tc", pl).innerHTML = `${tc(plV.currentTime)} <span class="dim">/ ${tc(plV.duration)}</span>`; if (plV.duration) $(".pl-bar b", pl).style.transform = `scaleX(${(plV.currentTime / plV.duration).toFixed(4)})`; }
  requestAnimationFrame(ticker);
}
requestAnimationFrame(ticker);

// ---------- reactive type: letters thicken a little as the pointer passes, then thin back ----------
let VT = [];
function vtWrap(el) { if (el.dataset.vtDone) return; el.dataset.vtDone = 1; const t = el.textContent; el.setAttribute("aria-label", t);
  el.innerHTML = t.split(" ").map((w) => `<span class="vw">${[...w].map((c) => `<span class="vl">${esc(c)}</span>`).join("")}</span>`).join(" "); }
function vtMeasure() {
  VT = []; $$("[data-vt]").forEach((el) => { if (el.closest("[hidden]")) return; vtWrap(el);
    $$(".vl", el).forEach((l) => { l.style.fontVariationSettings = ""; l._w = null; }); });
  const sy = view.hidden ? 0 : view.scrollTop;
  $$("[data-vt] .vl").forEach((l) => { if (l.closest("[hidden]")) return; const r = l.getBoundingClientRect(); VT.push({ l, x: r.left + r.width / 2, y: r.top + r.height / 2 + sy, fixed: !l.closest("#view"), k: 0 }); });
}
if (!touch) {
  document.fonts.ready.then(vtMeasure); addEventListener("resize", () => vtMeasure());
  const vtLoop = () => {
    const sy = view.hidden ? 0 : view.scrollTop, R = 150;
    for (const L of VT) { const y = L.fixed ? L.y : L.y - sy, d = Math.hypot(L.x - cx, y - cy), t = Math.max(0, 1 - d / R), e = t * t * (3 - 2 * t);
      // in the menu the name you're on runs heavy and the rest run light; elsewhere titles sit at regular
      if (L.a === undefined) L.a = L.l.closest(".list a") || null;
      if (L.a) continue;   // the menu has its own engine below
      const base = L.a ? (L.a.classList.contains("on") ? 780 : 300) : 400; L.b = L.b == null ? base : L.b + (base - L.b) * .18;
      L.k += (e - L.k) * .2; const w = Math.round(L.b + L.k * (L.a ? 120 : 190)); if (L._w !== w) { L._w = w; L.l.style.fontVariationSettings = `"wght" ${w}`; } }
    requestAnimationFrame(vtLoop);
  };
  requestAnimationFrame(vtLoop);

}
// ---------- where you are: the project and section show small in the header once the title has scrolled away ----------
const whereEl = document.createElement("div"); whereEl.className = "where"; $(".top").insertBefore(whereEl, $(".nav"));
let whereIO = null;
function where(p) {
  whereIO?.disconnect(); whereEl.innerHTML = ""; document.body.classList.remove("past");
  const secs = $$("[data-n]", view), N = secs.length, head = $(".pj-h", view); let n = 1;
  const paint = () => { whereEl.innerHTML = `<span>${esc(p.title)}</span>${N > 1 ? `<span class="dim">${pad(n)} / ${pad(N)}</span>` : ""}`; };
  whereIO = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.target === head) document.body.classList.toggle("past", !e.isIntersecting); else if (e.isIntersecting) { n = +e.target.dataset.n; paint(); } });
  }, { root: view, rootMargin: "-45% 0px -45% 0px" });
  if (head) new IntersectionObserver(([e]) => document.body.classList.toggle("past", !e.isIntersecting), { root: view }).observe(head);
  secs.forEach((x) => whereIO.observe(x)); paint();
}
// the header steps aside while you scroll down through the work, and comes back as soon as you scroll up
{ let ly = 0; view.addEventListener("scroll", () => { const y = view.scrollTop, dy = y - ly; ly = y;
    if (y < 120 || dy < -3) document.body.classList.remove("hdr-off"); else if (dy > 3) document.body.classList.add("hdr-off"); }, { passive: true }); }

// ---------- routes ----------
function route() {
  let h = slugAt();
  if (h === "ai-commissions") h = "ai-experiments";
  if (h === "playground") h = "archive";
  if (h === "index.html") h = "";
  // old #links become proper addresses
  if (location.hash && LIST.some((q) => q.slug === h)) history.replaceState(null, "", "/" + h);
  const p = LIST.find((q) => q.slug === h);
  if (p && p.page) { location.href = p.page; return; }
  if (h === "about") { history.replaceState(null, "", "/"); ctOpen(); h = ""; }
  if (!pl.hidden) plHide();
  // one short fade carries you between the index and a project, both ways
  if (booted) { transitionStart(p); document.body.classList.add("swap"); clearTimeout(swapT); swapT = setTimeout(() => { apply(p); requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("swap"))); }, 240); }
  else { booted = true; apply(p); }
}
let booted = false, swapT = 0;
function apply(p) {
  document.body.classList.remove("hdr-off");
  if (p) {
    if (!home.hidden) homeY = scrollY;
    home.hidden = true; view.hidden = false; document.body.classList.add("viewing");
    $$("video", bg).forEach((v) => v.pause());
    renderProject(p); requestAnimationFrame(land);
  } else {
    view.hidden = true; view.innerHTML = ""; home.hidden = false; document.body.classList.remove("viewing");
    { const i = cueI; cueI = -1; cue(Math.max(0, i)); } vtMeasure();
    document.title = "Stefan Foster";
  }
  dispatchEvent(new Event("routed"));
}
addEventListener("hashchange", route);
// links to projects move within the page instead of reloading it
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]"); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute("data-home")) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
  const s = u.pathname.replace(/^\/+|\/+$/g, ""); if (!LIST.some((q) => q.slug === s && !q.page)) return;
  e.preventDefault(); go("/" + s);
});
addEventListener("popstate", () => { if (pl.hidden && !playerBack) route(); playerBack = false; });
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-home]"); if (!a) return; e.preventDefault(); if (location.hash || location.pathname !== "/") { history.pushState(null, "", "/"); route(); } });
// keys: up and down step through the screens, space plays with sound
addEventListener("keydown", (e) => {
  if ((view.hidden && !document.body.classList.contains("swap")) || !pl.hidden || document.documentElement.classList.contains("playing") || e.metaKey || e.ctrlKey || document.documentElement.matches(".flying,.devouring")) return;
  if (e.key === "Escape" && !ctOn) { history.pushState(null, "", "/"); route(); }
});

// ---------- about ----------
const ct = $("#ct"); let ctOn = false;
function ctOpen() { ct.hidden = false; requestAnimationFrame(() => ct.classList.add("on")); ctOn = true; }
function ctClose() { ct.classList.remove("on"); ctOn = false; setTimeout(() => { if (!ctOn) ct.hidden = true; }, 350); }
$("#ctBtn").onclick = ctOpen; $("#whoBtn").onclick = ctOpen; $("#ctX").onclick = ctClose;
ct.addEventListener("click", (e) => { if (e.target === ct || e.target.classList.contains("ct-in")) ctClose(); });
ct.addEventListener("click", (e) => { if (e.target.closest('a[href^="/"]')) ctClose(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && ctOn) ctClose(); });

// ---------- the spider, the ship and the creature ----------
const crawler = new Crawler({
  holes: [$("#hole")], pads: [$("#pad")], eats: [$("#eat")], reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  sfx: (k, a, b) => sound.critter(k, a, b),
  sel: ".list a .t,.list a .n,.who,.nav a,.nav button,.brand,.slate span,.pj-h h1,.pj-h p,.pc,.gh h2,.nx b,.rh b",
  letter: ".list a .n",
  loose: ",.slate span",
  gentle: true,
  anchors: () => { const out = []; $$(".list a .t,.pj-h h1,.pc").forEach((el) => { const q = el.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight || !q.width) return; out.push([q.left, q.top], [q.right, q.top], [q.left, q.bottom], [q.right, q.bottom]); }); return out; },
});
{ let ly = 0; view.addEventListener("scroll", () => { const dy = view.scrollTop - ly; ly = view.scrollTop; if (dy) crawler.shift(0, -dy); }, { passive: true }); }
addEventListener("routed", () => { if (!touch) setTimeout(() => crawler.leap("bottom"), 60); });

// ---------- the logo: spinning chrome, its white lifted out; hover and it loses control ----------
{ const v = $("#logoV"), c = $("#logoC"), g = c.getContext("2d", { willReadFrequently: true });
  const W = 128; let H = 64;
  const still = new Image(); still.src = "media/reel-poster.webp";
  let rate = 1, want = 1, sc = 1, sv = 0;
  const draw = () => {
    const live = v.readyState >= 2 && v.videoWidth, src = live ? v : still.complete && still.naturalWidth ? still : null;
    if (src) {
      const sw = live ? v.videoWidth : still.naturalWidth, sh = live ? v.videoHeight : still.naturalHeight;
      H = Math.round(W * sh / sw); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      g.drawImage(src, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), q = d.data;
      for (let i = 0; i < q.length; i += 4) { const m = Math.min(q[i], q[i + 1], q[i + 2]); if (m > 200) q[i + 3] = Math.max(0, 255 - (m - 200) * 4.7); }
      g.putImageData(d, 0, 0);
    }
    rate += (want - rate) * (want > rate ? .5 : .03); const pr = Math.min(16, Math.max(.1, rate)); if (Math.abs(v.playbackRate - pr) > .02) v.playbackRate = pr;
    sv += ((want > 1 ? 1.6 : 1) - sc) * .18; sv *= .72; sc += sv;
    const wild = Math.max(0, (rate - 2) / 14), jx = (Math.random() - .5) * 2.4 * wild, jy = (Math.random() - .5) * 2.4 * wild, jr = (Math.random() - .5) * 6 * wild;
    c.style.transform = Math.abs(sc - 1) < .001 && !wild ? "" : `translate(${jx.toFixed(2)}px,${jy.toFixed(2)}px) rotate(${jr.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    requestAnimationFrame(draw);
  };
  const brand = c.closest(".brand");
  brand.addEventListener("mouseenter", () => (want = 16)); brand.addEventListener("mouseleave", () => (want = 1));
  v.play().catch(() => {}); draw(); }

// the toys live behind one quiet "Play"
{ const pb = $("#playBtn"), ty = $("#toys"); pb?.addEventListener("click", () => { const on = ty.hidden; ty.hidden = !on; pb.classList.toggle("open", on); pb.setAttribute("aria-expanded", on); }); }
// the game
{ const b = $("#pball"); b?.addEventListener("click", () => { sound.tick?.(.9, .04); const f = document.createElement("div"); f.className = "flash"; document.body.appendChild(f); setTimeout(() => (location.href = "rpg"), 420); }); }

route();
settle(document);

