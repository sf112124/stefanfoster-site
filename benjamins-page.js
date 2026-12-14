
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const M = "media/les-benjamins/";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const icon = { play: '<svg viewBox="0 0 14 14"><path d="M3 1.5v11l9.5-5.5z"/></svg>', pause: '<svg viewBox="0 0 14 14"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z"/></svg>',
  mute: '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z"/><path d="M11 6l4 4M15 6l-4 4" stroke="#fff" stroke-width="1.5"/></svg>',
  sound: '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6.2 6.2 0 0 1 0 8.8" fill="none" stroke="#fff" stroke-width="1.5"/></svg>',
  full: '<svg viewBox="0 0 14 14"><path d="M1.5 5V1.5H5M9 1.5h3.5V5M12.5 9v3.5H9M5 12.5H1.5V9" fill="none" stroke="#fff" stroke-width="1.6"/></svg>' };
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// ---------- the content ----------
const CARS = {
  pink:   ["1.mp4", "2.jpg", "3.mp4", "4.jpg", "5.mp4", "6.mp4", "7.mp4"],
  green:  ["1.jpg", "2.jpg", "3.jpg", "4.jpg", "5.jpg", "6.mp4", "7.mp4"],
  yellow: ["1.mp4", "2.mp4", "3.mp4", "4.mp4", "5.jpg", "6.mp4"],
};
// press, stories and photos from the live show: { src, caption, video? } (placeholders until they arrive)
const GALLERY = [
  { src: "press-wired.jpg", caption: "WIRED", ratio: .7875 },
  { src: "press-complex.jpg", caption: "Complex MENA", ratio: .8 },
  { src: "press-gq.jpg", caption: "GQ Türkiye", ratio: .5875 },
  { src: "press-geccegusto.jpg", caption: "GecceGusto", ratio: .7507 },
  { src: "press-hypebeast.jpg", caption: "Hypebeast", ratio: .5726 },
  { src: "press-culture-archives.jpg", caption: "Culture Archives", ratio: .75 },
  { src: "press-9to5mac.jpg", caption: "9to5Mac", ratio: .5468 },
  { src: "press-common.jpg", caption: "Common Essence", ratio: .7984 },
];

// ---------- one sound at a time ----------
const players = [];
const hushOthers = (me) => players.forEach((p) => p !== me && p.mute(true));
// sound plays automatically; if the browser hasn't been touched yet it starts muted and the sound comes in on the first tap or key
let soundOn = true, owner = null;
const playWithSound = (me) => { const v = me.v; v.preload = "auto";
  if (soundOn) { hushOthers(me); owner = me; v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else v.play().catch(() => {}); };
const wakeSound = (e) => { if (e.target.closest?.(".snd")) return; if (soundOn && owner && owner.v.muted && !owner.v.paused) owner.v.muted = false; };
["pointerdown", "keydown", "touchend"].forEach((e) => addEventListener(e, wakeSound, { capture: true }));

// ---------- big film player ----------
class Film {
  constructor(box) {
    this.box = box; const small = innerWidth < 1100;
    const src = M + box.dataset.src + "-1080.mp4";   // 1080p for everyone
    box.innerHTML = `<video muted playsinline preload="none" poster="${M + box.dataset.poster}" src="${src}"></video>
      <button class="big" aria-label="Play">${icon.play}</button>
      <div class="ui"><button class="pp" aria-label="Play">${icon.play}</button><span class="time">0:00</span><div class="bar" role="slider" aria-label="Seek" tabindex="0"><i><b></b></i></div><span class="time dur"></span><button class="snd" aria-label="Sound on">${icon.mute}</button><button class="fs" aria-label="Full screen">${icon.full}</button></div>`;
    const v = this.v = $("video", box), pp = $(".pp", box), bar = $(".bar", box), fill = $(".bar b", box), t0 = $(".time", box), dur = $(".dur", box), snd = $(".snd", box);
    box.classList.add("paused");
    const sync = () => { box.classList.toggle("paused", v.paused); pp.innerHTML = v.paused ? icon.play : icon.pause; pp.setAttribute("aria-label", v.paused ? "Play" : "Pause");
      snd.innerHTML = v.muted ? icon.mute : icon.sound; snd.setAttribute("aria-label", v.muted ? "Sound on" : "Sound off"); };
    ["play", "pause", "volumechange"].forEach((e) => v.addEventListener(e, sync));
    v.addEventListener("loadedmetadata", () => { dur.textContent = fmt(v.duration); box.classList.add("ready"); });
    v.addEventListener("timeupdate", () => { t0.textContent = fmt(v.currentTime); fill.style.width = `${(v.currentTime / (v.duration || 1)) * 100}%`; });
    const toggle = () => { if (v.paused) { this.held = false; v.play(); } else { this.held = true; v.pause(); } };
    pp.onclick = toggle; $(".big", box).onclick = () => { this.held = false; v.play(); };
    v.addEventListener("click", toggle);
    snd.onclick = () => { if (v.muted) { soundOn = true; owner = this; hushOthers(this); v.muted = false; if (v.paused) { this.held = false; v.play(); } } else { soundOn = false; v.muted = true; } };
    $(".fs", box).onclick = () => { const el = v; (el.requestFullscreen || el.webkitEnterFullscreen || el.webkitRequestFullscreen)?.call(el); };
    const seek = (e) => { const r = bar.getBoundingClientRect(); v.currentTime = clamp((e.clientX - r.left) / r.width) * (v.duration || 0); };
    bar.addEventListener("pointerdown", (e) => { bar.setPointerCapture(e.pointerId); seek(e); bar.onpointermove = seek; });
    bar.addEventListener("pointerup", () => (bar.onpointermove = null));
    bar.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") v.currentTime += 5; if (e.key === "ArrowLeft") v.currentTime -= 5; });
    let hide; const wake = () => { box.classList.add("show"); clearTimeout(hide); hide = setTimeout(() => box.classList.remove("show"), 2200); };
    box.addEventListener("pointermove", wake); box.addEventListener("pointerdown", wake);
    players.push(this);
  }
  mute(on) { this.v.muted = on; }
  // plays only once it has grown to fill the screen, and stops when it leaves
  want(on) { const v = this.v; if (on && !this.held && v.paused) playWithSound(this); else if (!on && !v.paused) v.pause(); }
}

// ---------- carousels ----------
const arrow = (d) => `<svg viewBox="0 0 14 14"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
$("#cars").innerHTML = Object.entries(CARS).map(([c, files]) => `<div class="car" style="--c:var(--${c})"><div class="bar"><i></i><h3>${c[0].toUpperCase() + c.slice(1)}</h3><span class="n"></span></div>
  <div class="track">${files.map((f) => { const n = f.split(".")[0];
    return f.endsWith(".mp4") ? `<div class="m clip"><video muted loop playsinline preload="none" poster="${M}car-${c}-${n}-poster.jpg" src="${M}car-${c}-${f}"></video><div class="mini"><button class="pp" aria-label="Pause">${icon.pause}</button></div></div>`
      : `<div class="m"><img src="${M}car-${c}-${f}" alt="" loading="lazy" draggable="false"></div>`; }).join("")}</div>
  <div class="ctl"><button class="pv" aria-label="Previous">${arrow("M9 2 4 7l5 5")}</button><button class="nx" aria-label="Next">${arrow("m5 2 5 5-5 5")}</button></div></div>`).join("");

$$(".clip").forEach((box) => {
  const v = $("video", box), pp = $(".pp", box), me = { v, held: false };
  const sync = () => { pp.innerHTML = v.paused ? icon.play : icon.pause; pp.setAttribute("aria-label", v.paused ? "Play" : "Pause"); };
  ["play", "pause"].forEach((e) => v.addEventListener(e, sync)); sync();
  pp.onclick = (e) => { e.stopPropagation(); if (v.paused) { me.held = false; v.play(); } else { me.held = true; v.pause(); } };
  // play only when the whole clip is on screen
  new IntersectionObserver(([e]) => { if (e.intersectionRatio > .92 && !me.held && v.paused) { v.muted = true; v.play().catch(() => {}); } else if (e.intersectionRatio < .92) v.pause(); }, { threshold: [0, .5, .92, 1] }).observe(box);
});

$$(".car").forEach((c) => {
  const t = $(".track", c), cnt = $(".n", c), pv = $(".pv", c), nx = $(".nx", c), S = [...t.children], x0 = () => S[0].offsetLeft;
  const at = () => { let k = 0, b = 1e9; S.forEach((s, i) => { const d = Math.abs(s.offsetLeft - x0() - t.scrollLeft); if (d < b) { b = d; k = i; } }); return k; };
  const upd = () => { const k = at(); cnt.textContent = `${k + 1} of ${S.length}`; pv.disabled = t.scrollLeft < 4; nx.disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4; };
  const go = (d) => { const s = S[clamp(at() + d, 0, S.length - 1)]; t.scrollTo({ left: s.offsetLeft - x0(), behavior: reduce ? "auto" : "smooth" }); };
  pv.onclick = () => go(-1); nx.onclick = () => go(1);
  t.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); c.upd = upd;
  let down = null;
  t.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.target.closest("button")) return; down = { x: e.clientX, s: t.scrollLeft, v: 0, lx: e.clientX, moved: false }; });
  addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - down.x; down.v = e.clientX - down.lx; down.lx = e.clientX; if (Math.abs(dx) > 4 && !down.moved) { down.moved = true; t.classList.add("drag"); } if (down.moved) t.scrollLeft = down.s - dx; });
  addEventListener("pointerup", () => { if (!down) return; const { moved, v } = down; down = null; t.classList.remove("drag"); if (moved) go(v < -3 ? 1 : v > 3 ? -1 : 0); });
});

// ---------- gallery with a pop-out viewer ----------
const gal = $("#gal"), lb = $("#lb"), lbs = $("#lbs"); let gi = 0, LIST = GALLERY;
gal.innerHTML = GALLERY.map((g, i) => `<button data-i="${i}" aria-label="Open ${g.caption}"><div class="m" style="aspect-ratio:${g.ratio || (4 / 5)}">${g.src ? (g.video ? `<video muted loop playsinline preload="none" src="${M + g.src}"></video>` : `<img src="${M + g.src}" alt="${g.caption} coverage of the show" loading="lazy">`) : "<span>Press or story</span>"}</div><span class="pub">${g.caption}</span></button>`).join("");
const pressVideoObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.play().catch(()=>{})}else e.target.pause()})},{threshold:.2});
$$("video",gal).forEach(v=>pressVideoObserver.observe(v));
const show = (i) => { gi = (i + LIST.length) % LIST.length; const g = LIST[gi];
  lbs.innerHTML = g.src ? (g.video ? `<video controls autoplay playsinline src="${M + g.src}"></video>` : `<img src="${M + g.src}" alt="">`) : `<div class="m"><span>Press or story</span></div>`;
  $("#lbc").textContent = `${g.caption || ""}  ${gi + 1} of ${LIST.length}`.trim(); };
const lbOpen = (i) => { show(i); lb.classList.add("on"); lenis?.stop(); $(".x", lb).focus(); };
const lbClose = () => { lb.classList.remove("on"); lbs.innerHTML = ""; lenis?.start(); };
gal.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { LIST = GALLERY; lbOpen(+b.dataset.i); } });
// ---------- along the way ----------
const FILM = Array.from({ length: 15 }, (_, i) => ({ src: `film/f${String(i + 1).padStart(2, "0")}.jpg`, sm: `film/f${String(i + 1).padStart(2, "0")}-sm.jpg`, caption: "" }));
const rows = $$(".sr");
const half = [FILM.slice(0, 8), FILM.slice(8)];
rows.forEach((r, k) => { const set = half[k].map((g) => `<button data-i="${FILM.indexOf(g)}" aria-label="Open photo"><img src="${M + g.sm}" alt="" loading="lazy"></button>`).join(""); r.innerHTML = set + set; });
$("#strip").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { LIST = FILM; lbOpen(+b.dataset.i); } });
// each row drifts on its own; swipe or drag to scroll through, and it carries on drifting from wherever you leave it
{ const st = rows.map((r, k) => ({ r, k, x: 0, hold: 0 }));
  st.forEach((o) => {
    const r = o.r; o.x = r.scrollLeft = o.k ? r.scrollWidth / 4 : 0;
    r.addEventListener("pointerenter", () => (o.hover = true)); r.addEventListener("pointerleave", () => (o.hover = false));
    r.addEventListener("touchstart", () => (o.hold = performance.now() + 2500), { passive: true });
    r.addEventListener("wheel", () => (o.hold = performance.now() + 1500), { passive: true });
    let d = null;
    r.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; d = { x: e.clientX, s: r.scrollLeft, moved: false }; });
    addEventListener("pointermove", (e) => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) { d.moved = true; r.classList.add("drag"); } r.scrollLeft = d.s - dx; o.hold = performance.now() + 1500; });
    addEventListener("pointerup", () => { if (!d) return; setTimeout(() => r.classList.remove("drag"), 0); d = null; });
  });
  let ly = scrollY, v = 0;
  const run = (now) => { const dy = scrollY - ly; ly = scrollY; v += (dy - v) * .1;
    st.forEach((o) => { const r = o.r, half = r.scrollWidth / 2; if (!half) return;
      if (now < o.hold || r.classList.contains("drag")) { o.x = r.scrollLeft; }
      else if (!reduce) { o.x += (o.hover ? .15 : .5 + Math.abs(v) * .4) * (o.k ? -1 : 1); r.scrollLeft = o.x; }
      if (r.scrollLeft >= half) { r.scrollLeft -= half; o.x = r.scrollLeft; } else if (r.scrollLeft <= 0 && o.k) { r.scrollLeft += half; o.x = r.scrollLeft; } });
    requestAnimationFrame(run); };
  requestAnimationFrame(run); }
$(".x", lb).onclick = lbClose; $(".p", lb).onclick = () => show(gi - 1); $(".n", lb).onclick = () => show(gi + 1);
lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
addEventListener("keydown", (e) => { if (!lb.classList.contains("on")) return; if (e.key === "Escape") lbClose(); if (e.key === "ArrowLeft") show(gi - 1); if (e.key === "ArrowRight") show(gi + 1); });
// Esc with nothing open goes back to the index
addEventListener("keydown", (e) => { if (e.key !== "Escape" || lb.classList.contains("on") || document.fullscreenElement || e.defaultPrevented) return; location.href = "/"; });
{ let x0 = null; lb.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true }); lb.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(gi + (dx < 0 ? 1 : -1)); x0 = null; }); }

// ---------- the show, played right here ----------
$("#start").onclick = () => { const f = $("#frame"); f.innerHTML = `<iframe src="show3d" title="The show in 3D" allow="fullscreen; autoplay" allowfullscreen></iframe>`; $("iframe", f).focus(); };

// ---------- motion: smooth scrolling, with every movement tied to it ----------
let lenis = null, inlines = [];
const flower = $(".flower"), flowerM = $(".flower .m"), flowerI = $(".flower video");
const open = $("#open"), row = open && $(".row", open), kvs = open ? $$(".kv", open) : [];
const scrubs = $$("[data-s]").map((el) => ({ el, m: $(".m", el), tall: !!el.closest(".tall"), film: null }));
const duo = $$(".duo .d1, .duo .d2");
const storyW = $$(".story p").map((p) => { p.innerHTML = p.textContent.split(" ").map((w) => `<span class="w">${w}</span>`).join(" "); return { p, ws: $$(".w", p) }; });
const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
let phone = innerWidth <= 820;

function layout() {
  phone = innerWidth <= 820;
  if (!open) return;
  row.style.transform = ""; kvs.forEach((k) => { k.style.transform = ""; k.style.borderRadius = ""; }); open.style.marginBottom = "";
  if (phone) return;
  // the three key visuals at their own 3:4, filling the screen edge to edge once grown
  const gap = 6, cw = Math.floor(Math.min((innerWidth - 2 * gap) / 3, innerHeight * .75));
  row.style.setProperty("--cw", `${cw}px`); row.style.setProperty("--gap", `${gap}px`);
  // the pinned stage is a full screen tall but the row is shorter: pull what follows up so there is no dead space under it
  open.style.marginBottom = `${-Math.max(0, (innerHeight - cw * 4 / 3) / 2)}px`;
}

let lastY = 0, navEl = null;
function update() {
  const H = innerHeight;
  // top bar slides away while you scroll down into the work, comes back when you scroll up
  navEl = navEl || $(".nav"); const y = scrollY;

  // opening: the title lifts away as the three key visuals rise into a row, each at its own pace, the pictures drifting inside their frames
  // key visuals: grow into the screen like the films do, corners going square at full size
  if (!open) {}
  else if (!phone) {
    const e = reduce ? 1 : ease(clamp(prog(open) / .38)), sc = lerp(.66, 1, e);
    row.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(4)})`;
    kvs.forEach((kv) => (kv.style.borderRadius = `${((1 - e) * 28 / sc).toFixed(1)}px`));
  } else if (!reduce) {
    // phones: scroll sideways through them
    const t = prog(open), a = easeIO(clamp((t - .06) / .88)), travel = Math.max(0, row.scrollWidth - innerWidth);
    row.style.transform = `translate3d(${(-a * travel).toFixed(1)}px, 0, 0)`;
  }

  // films grow until they fill the screen; corners go square at full size; they play only then
  scrubs.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (phone && !s.tall) {   // wide films on phones: no growing, they play once fully on screen
      s.m.style.transform = ""; s.m.style.borderRadius = "";
      if (s.film) s.film.want(r.top > -r.height * .1 && r.bottom < H + r.height * .1);
      return;
    }
    const t = prog(s.el), e = reduce ? 1 : ease(clamp(t / .38));
    s.m.style.transform = `scale(${(lerp(s.tall ? .84 : .66, 1, e)).toFixed(4)})`;
    s.m.style.borderRadius = `${((1 - e) * 28).toFixed(1)}px`;
    if (s.film) s.film.want(e > .995 && r.top < H * .5 && r.bottom > H * .5);
  });

  // the flower: settles into place as you start to scroll
  if (flower && !reduce) { const r = flower.getBoundingClientRect(), p = clamp(1 - (r.top - 52) / (H * .6));
    flowerM.style.transform = `scale(${lerp(1, .94, clamp(-(r.top - 52) / r.height * 1.4)).toFixed(4)})`;
    flowerI.style.transform = `translate3d(0, ${(clamp((H - r.top) / (H + r.height)) * 8 - 4).toFixed(2)}%, 0) scale(1.1)`; }

  inlines.forEach((x) => { const r = x.m.getBoundingClientRect(); x.film.want(r.top > -r.height * .06 && r.bottom < H + r.height * .06); });

  // duo: the two photos drift at different speeds, pictures easing inside their frames
  if (!reduce) duo.forEach((f, i) => { const r = f.getBoundingClientRect(), t = clamp((H - r.top) / (H + r.height)) - .5;
    f.firstElementChild.firstElementChild.style.transform = `translate3d(0, ${(t * -6).toFixed(2)}%, 0) scale(1.08)`; });

  // story: the words light up along a reading line
  storyW.forEach((s) => {
    const r = s.p.getBoundingClientRect(), t = clamp((H * .82 - r.top) / (r.height + H * .3)), n = s.ws.length;
    s.ws.forEach((w, i) => { const v = clamp((t * (n + 8) - i) / 8); w.style.opacity = (.16 + v * .84).toFixed(3); });
  });
}

function startMotion() {
  scrubs.forEach((s) => { if (s.m.classList.contains("player")) s.film = new Film(s.m); });
  inlines = $$(".inline .player, .duo .player").map((m) => ({ m, film: new Film(m) }));
  layout(); addEventListener("resize", () => { layout(); update(); });
  if (!reduce && typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: .16, wheelMultiplier: 1.1, smoothWheel: true });
    lenis.on("scroll", update);
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  } else addEventListener("scroll", update, { passive: true });
  update();
  $$('.nav a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const el = $(a.getAttribute("href")); lenis ? lenis.scrollTo(el, { offset: -52, duration: 1.6 }) : el.scrollIntoView(); }));
}

// ---------- start ----------
$("#page").hidden = false; $$(".car").forEach((c) => c.upd()); startMotion();
if (location.hash && $(location.hash)) $(location.hash).scrollIntoView();

// the dot: the site's cursor, a beat behind you
if (!matchMedia("(hover: none)").matches) {
  document.documentElement.classList.add("dotc");
  const cur = document.getElementById("cur"); let mx = -50, my = -50, cx = -50, cy = -50;
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener("pointerover", (e) => cur.classList.toggle("link", !!e.target.closest?.("a,button,.player,.clip")));
  (function f() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; requestAnimationFrame(f); })();
}
