// decID pitch deck controller: navigation (keys, clicks, swipes, #hash), scaling, Present mode,
// and a presenter view (N) that shows the talking points and stays in sync through a BroadcastChannel.
(() => {
  const deck = document.getElementById("deck");
  const slides = [...deck.querySelectorAll(".slide")];
  const N = slides.length;
  const params = new URLSearchParams(location.search);
  const channel = "BroadcastChannel" in window ? new BroadcastChannel("decid-deck") : null;
  let index = 0;

  slides.forEach((s, i) => s.setAttribute("data-num", `${i + 1} / ${N}`));

  const fromHash = () => {
    const n = parseInt(location.hash.replace("#", ""), 10);
    return Number.isFinite(n) && n >= 1 && n <= N ? n - 1 : 0;
  };

  // ---------- presenter window ----------
  if (params.has("presenter")) return presenter();

  const bar = document.getElementById("bar");
  const count = document.getElementById("count");
  const drawer = document.getElementById("drawer");
  const live = document.getElementById("live");

  function render(silent) {
    slides.forEach((s, i) => {
      s.classList.toggle("active", i === index);
      s.classList.toggle("before", i < index);
      s.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    count.textContent = `${index + 1} / ${N}`;
    drawer.innerHTML = notesHtml(index);
    live.textContent = `Slide ${index + 1} of ${N}: ${slides[index].dataset.title}`;
    if (location.hash !== `#${index + 1}`) history.replaceState(null, "", `#${index + 1}`);
    if (!silent && channel) channel.postMessage({ type: "at", index });
  }
  const go = (i, silent) => { index = Math.max(0, Math.min(N - 1, i)); render(silent); };
  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  function fit() {
    const stacked = window.innerWidth < 760 && window.innerHeight > window.innerWidth && !document.fullscreenElement;
    document.body.classList.toggle("stacked", stacked);
    if (stacked) return stack();
    unstack();
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    deck.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  // Phones in portrait: every slide scaled to the screen width, one under the other.
  function stack() {
    const w = Math.min(window.innerWidth - 32, 900);
    slides.forEach((s) => {
      let wrap = s.parentElement.classList.contains("slide-wrap") ? s.parentElement : null;
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "slide-wrap"; s.before(wrap); wrap.append(s); }
      wrap.style.width = `${w}px`; wrap.style.height = `${(w * 1080) / 1920}px`;
      s.style.transform = `scale(${w / 1920})`;
    });
  }
  function unstack() {
    slides.forEach((s) => {
      const wrap = s.parentElement;
      if (wrap.classList.contains("slide-wrap")) { wrap.before(s); wrap.remove(); }
      s.style.transform = "";
    });
  }

  function present() {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener("fullscreenchange", () => { document.body.classList.toggle("presenting", !!document.fullscreenElement); fit(); });

  let presenterWin = null;
  function openPresenter() {
    const url = `${location.pathname}?presenter#${index + 1}`;
    presenterWin = window.open(url, "decid-presenter", "width=1200,height=760");
    if (!presenterWin) document.body.classList.toggle("notes-open"); // pop-up blocked: notes drawer instead
  }

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(N - 1);
    else if (k === "n" || k === "N") openPresenter();
    else if (k === "f" || k === "F" || k === "p" || k === "P") present();
    else if (k === "d" || k === "D") document.body.classList.toggle("notes-open");
  });
  document.getElementById("stage").addEventListener("click", (e) => {
    if (document.body.classList.contains("stacked") || e.target.closest("a")) return;
    (e.clientX < window.innerWidth / 3 ? prev : next)();
  });
  let tx = null;
  document.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (tx === null || document.body.classList.contains("stacked")) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
  });
  bar.querySelector("[data-act=prev]").onclick = (e) => { e.stopPropagation(); prev(); };
  bar.querySelector("[data-act=next]").onclick = (e) => { e.stopPropagation(); next(); };
  bar.querySelector("[data-act=present]").onclick = (e) => { e.stopPropagation(); present(); };
  bar.querySelector("[data-act=notes]").onclick = (e) => { e.stopPropagation(); openPresenter(); };
  bar.querySelector("[data-act=pdf]").onclick = (e) => { e.stopPropagation(); };
  bar.addEventListener("click", (e) => e.stopPropagation());

  let idle;
  const wake = () => { document.body.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add("idle"), 2500); };
  document.addEventListener("mousemove", wake);

  if (channel) channel.onmessage = (m) => {
    if (m.data.type === "go") go(m.data.index);
    if (m.data.type === "hello") channel.postMessage({ type: "at", index });
  };
  window.addEventListener("hashchange", () => go(fromHash(), false));
  window.addEventListener("resize", fit);
  window.decidDeck = { go, count: N, get index() { return index; } };
  fit(); go(fromHash()); wake();

  // ---------- helpers ----------
  function notesHtml(i) {
    const s = slides[i];
    const n = s.querySelector(".notes");
    return `<h4>Slide ${i + 1} · ${s.dataset.title} · ${s.dataset.time}</h4>${n ? n.innerHTML : ""}`;
  }

  function presenter() {
    document.title = "decID deck · presenter view";
    document.body.className = "presenter";
    const style = document.createElement("style");
    style.textContent = `
      body.presenter{background:#1d1d1f;color:#f5f5f7;overflow:auto;font-family:Inter,system-ui,sans-serif}
      body.presenter #stage,body.presenter #bar,body.presenter #drawer,body.presenter .stack-head{display:none}
      .pv{display:grid;grid-template-columns:minmax(0,0.85fr) minmax(0,1.4fr);gap:28px;padding:24px;min-height:100vh}
      .pv h1{font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#a1a1a6;font-weight:600;margin-bottom:10px}
      .pv .frame{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:10px;background:#fbfbfd}
      .pv .frame .slide{position:absolute;left:0;top:0;opacity:1;visibility:visible;transform-origin:0 0;transition:none}
      .pv .next{margin-top:22px;opacity:.85}
      .pv .notes-pane{font-size:20px;line-height:1.5}
      .pv .notes-pane .script{font-size:30px;line-height:1.5;color:#fff;margin-bottom:20px}
      .pv .notes-pane .script p{margin:0 0 18px}
      .pv .notes-pane .script table{border-collapse:collapse;font-size:22px;line-height:1.4;margin:6px 0 18px;width:100%}
      .pv .notes-pane .script th,.pv .notes-pane .script td{border-top:1px solid #3a3a3c;padding:8px 6px;text-align:left;vertical-align:top}
      .pv .notes-pane .script th{font-size:15px;color:#a1a1a6;text-transform:uppercase;letter-spacing:.05em}
      .pv .notes-pane .script code{font-size:.75em;color:#d1d1d6}
      .pv .cue{color:#ff7a66;font-weight:750;letter-spacing:.04em;font-size:.8em}
      .pv .notes-pane ul{margin:0 0 12px 22px;color:#a1a1a6;font-size:17px}
      .pv .notes-pane .nums{color:#8ec5ff;font-size:17px}
      .pv .clock{display:flex;gap:18px;align-items:baseline;font-variant-numeric:tabular-nums;margin:14px 0}
      .pv .clock b{font-size:44px} .pv .clock span{color:#a1a1a6;font-size:16px}
      .pv button{background:#2c2c2e;color:#fff;border:0;border-radius:8px;padding:10px 16px;font:inherit;font-size:15px;cursor:pointer;margin-right:8px}
    `;
    document.head.append(style);
    const root = document.createElement("div");
    root.className = "pv";
    root.innerHTML = `
      <div><h1>Now · <span id="pv-title"></span></h1><div class="frame" id="pv-now"></div>
        <div class="clock"><b id="pv-timer">0:00</b><span>elapsed · target about 8:15 · this slide <span id="pv-slot"></span></span></div>
        <button id="pv-prev">← Previous</button><button id="pv-next">Next →</button><button id="pv-reset">Reset timer</button>
        <div class="next"><h1>Next</h1><div class="frame" id="pv-next-frame"></div></div></div>
      <div><h1>Script</h1><div class="notes-pane" id="pv-notes"></div></div>`;
    document.body.append(root);
    let at = fromHash();
    let t0 = Date.now();
    const put = (el, i) => {
      el.innerHTML = "";
      if (i >= N) { el.style.background = "#2c2c2e"; return; }
      el.style.background = "";
      const c = slides[i].cloneNode(true);
      c.classList.add("active"); c.classList.remove("before");
      el.append(c);
      const scale = () => { c.style.transform = `scale(${el.clientWidth / 1920})`; };
      scale(); new ResizeObserver(scale).observe(el);
    };
    const show = () => {
      put(document.getElementById("pv-now"), at);
      put(document.getElementById("pv-next-frame"), at + 1);
      document.getElementById("pv-title").textContent = `${at + 1} / ${N} · ${slides[at].dataset.title}`;
      document.getElementById("pv-slot").textContent = slides[at].dataset.time;
      document.getElementById("pv-notes").innerHTML = slides[at].querySelector(".notes").innerHTML;
    };
    const send = (i) => { at = Math.max(0, Math.min(N - 1, i)); show(); channel && channel.postMessage({ type: "go", index: at }); };
    document.getElementById("pv-prev").onclick = () => send(at - 1);
    document.getElementById("pv-next").onclick = () => send(at + 1);
    document.getElementById("pv-reset").onclick = () => { t0 = Date.now(); };
    document.addEventListener("keydown", (e) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); send(at + 1); }
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); send(at - 1); }
    });
    setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      document.getElementById("pv-timer").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }, 500);
    if (channel) { channel.onmessage = (m) => { if (m.data.type === "at") { at = m.data.index; show(); } }; channel.postMessage({ type: "hello" }); }
    show();
  }
})();
