/* ==========================================================================
   16 Days of Activism 2026 — page logic (vanilla JS, no dependencies)
   ========================================================================== */
(function () {
  const CFG = window.GBV_CONFIG;
  const SLOGANS = window.GBV_SLOGANS;
  const QUIZZES = window.GBV_QUIZZES;
  const JOURNEY = window.GBV_JOURNEY;
  const SPACES = window.GBV_CONTINUUM;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const USER_KEY = "gbv16_user";
  const QUEUE_KEY = "gbv16_queue";
  const BEST_KEY = "gbv16_best";
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const START = new Date(2026, 10, 25); // 25 Nov 2026, local time
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------------- data / backend ---------------- */
  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  }

  /* ---------------- data collection ----------------
     Records go to the Google Apps Script web app in GBV_CONFIG.DATA_ENDPOINT.
     If it isn't set yet, or the visitor is offline, records wait in a small
     local queue and are sent on the next visit. */
  const readQueue = () => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch { return []; } };
  const writeQueue = q => { try { q.length ? localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-50))) : localStorage.removeItem(QUEUE_KEY); } catch {} };

  // text/plain + no-cors avoids a CORS preflight against Google Apps Script.
  // The response is opaque, so only network errors can be detected.
  const post = body => fetch(CFG.DATA_ENDPOINT, {
    method: "POST", mode: "no-cors", keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(body)
  });

  function send(payload) {
    const body = Object.assign({ ts: new Date().toISOString(), page: location.href.split(/[?#]/)[0], lang: navigator.language }, payload);
    if (!CFG.DATA_ENDPOINT) {
      writeQueue([...readQueue(), body]);
      console.info("[GBV] DATA_ENDPOINT not set; stored locally:", body);
      return Promise.resolve();
    }
    return post(body).catch(err => {
      console.warn("[GBV] submit failed, will retry next visit", err);
      writeQueue([...readQueue(), body]);
    });
  }

  // Send anything queued earlier (offline, or before the endpoint was set).
  async function flushQueue() {
    if (!CFG.DATA_ENDPOINT || !navigator.onLine) return;
    const q = readQueue();
    if (!q.length) return;
    writeQueue([]);
    const failed = [];
    for (const body of q) { try { await post(body); } catch { failed.push(body); } }
    if (failed.length) writeQueue([...readQueue(), ...failed]);
  }
  window.addEventListener("load", () => setTimeout(flushQueue, 1500));
  window.addEventListener("online", flushQueue);

  /* ---------------- inline messages (studio) ---------------- */
  function studioMsg(html, kind = "") {
    const m = $("#studio-msg");
    m.className = "studio__msg" + (kind ? " studio__msg--" + kind : "");
    m.innerHTML = html;
  }
  // brief "Copied!" feedback on the button itself
  function flashLabel(btn, text) {
    if (!btn) return;
    if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
    btn.innerHTML = `${icon("i-check")}${esc(text)}`;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.innerHTML = btn.dataset.label; }, 1800);
  }

  /* ---------------- dialogs ---------------- */
  function openDialog(d) {
    if (!d.open) d.showModal();
    document.body.classList.add("modal-open");
  }
  function closeDialog(d) { if (d.open) d.close(); }
  $$("dialog").forEach(d => {
    d.addEventListener("close", () => {
      if (!$$("dialog").some(x => x.open)) document.body.classList.remove("modal-open");
      d.dispatchEvent(new CustomEvent("closed"));
    });
    d.addEventListener("click", e => { if (e.target === d) closeDialog(d); });
    $$("[data-close]", d).forEach(b => b.addEventListener("click", () => closeDialog(d)));
  });

  /* generic keyboard support for role="tablist" */
  function tabKeys(list, onSelect) {
    list.addEventListener("keydown", e => {
      const tabs = $$('[role="tab"]', list);
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      onSelect(j, true);
    });
  }

  /* ======================================================================
     Header: shadow on scroll + scrollspy
     ====================================================================== */
  const header = $("#site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    const nav = $(".site-nav");
    const links = $$(".site-nav a");
    const byId = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const a = byId.get(e.target.id);
        if (!a) return;
        links.forEach(l => l.removeAttribute("aria-current"));
        a.setAttribute("aria-current", "true");
        if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 16, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    byId.forEach((a, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ======================================================================
     Slogan tapes
     ====================================================================== */
  $$("[data-tape]").forEach(el => {
    const half = SLOGANS[el.dataset.tape].map(s => `<span>${esc(s)}</span>${icon("i-ribbon", "sep")}`).join("");
    el.innerHTML = half + half;
  });

  /* ======================================================================
     16 Days journey
     ====================================================================== */
  function campaignDay() {
    const q = new URLSearchParams(location.search).get("day"); // ?day=N to preview any day
    if (q && /^-?\d+$/.test(q)) return +q;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((today - START) / 864e5) + 1;
  }
  const dayDate = i => new Date(2026, 10, 25 + i);
  const TODAY = campaignDay();               // <1 before, 1–16 during, >16 after
  const track = $("#journey-track");
  const jPanel = $("#journey-panel");
  const jScroller = $(".journey__scroller");
  const dayState = n => (n < TODAY ? "past" : n === TODAY ? "today" : "future");
  const stateLabel = { past: "Done", today: "Today", future: "Coming up" };

  // hero chip (works with or without the journey section)
  const chipTxt = $("#today-chip-txt");
  if (chipTxt) {
    if (TODAY < 1) { const left = 1 - TODAY; chipTxt.textContent = `Starts 25 November · ${left} day${left === 1 ? "" : "s"} to go`; }
    else if (TODAY > 16) chipTxt.textContent = "Thank you for joining the 16 Days";
    else chipTxt.textContent = `Today · Day ${TODAY} of 16 of Activism`;
  }

  // the journey section is optional (it may be commented out in index.html)
  window.__journeyReveal = () => {};
  if (track) {
    track.innerHTML = JOURNEY.map((d, i) => {
      const n = i + 1;
      const dt = dayDate(i);
      const st = dayState(n);
      const label = `Day ${n}, ${dt.getDate()} ${MONTH[dt.getMonth()]}${st === "today" ? ", today" : ""}: ${d.title}`;
      return `<button class="day is-${st}${d.obs ? " has-obs" : ""}" role="tab" id="day-${n}" aria-controls="journey-panel" aria-selected="false" tabindex="-1" aria-label="${esc(label)}" data-i="${i}">
        <span class="day__dot">${n}</span><span class="day__date">${dt.getDate()} ${MON[dt.getMonth()]}</span></button>`;
    }).join("");
    const beads = $$(".day", track);

    function selectDay(i, focus) {
      i = Math.max(0, Math.min(15, i));
      beads.forEach((b, k) => {
        b.setAttribute("aria-selected", k === i ? "true" : "false");
        b.tabIndex = k === i ? 0 : -1;
      });
      jPanel.setAttribute("aria-labelledby", `day-${i + 1}`);
      const d = JOURNEY[i];
      const n = i + 1;
      const dt = dayDate(i);
      const st = dayState(n);
      jPanel.innerHTML = `
        <div class="jp">
          <div class="jp__date">
            <svg viewBox="0 0 190 170" preserveAspectRatio="none" aria-hidden="true"><path d="M10 16C44 5 118 10 178 7c7 34 6 96 1 150-52 7-122 9-170 4C3 126 4 62 10 16z"/></svg>
            <span class="jp__day">Day ${n}</span>
            <span class="jp__num">${dt.getDate()}</span>
            <span class="jp__mon">${MONTH[dt.getMonth()]}</span>
            <span class="jp__status">${stateLabel[st]}</span>
          </div>
          <div class="jp__body">
            ${d.obs ? `<p class="jp__obs">${icon("i-calendar")}${esc(d.obs)}</p>` : ""}
            <h3>${esc(d.title)}</h3>
            <p>${esc(d.text)}</p>
            ${d.link ? `<a class="btn btn--primary btn--sm" href="${esc(d.link.href)}">${esc(d.link.label)} ${icon("i-arrow")}</a>` : ""}
          </div>
          <div class="jp__nav">
            <button class="round-btn" data-step="-1" aria-label="Previous day" ${i === 0 ? "disabled" : ""}>${icon("i-prev")}</button>
            <button class="round-btn" data-step="1" aria-label="Next day" ${i === 15 ? "disabled" : ""}>${icon("i-next")}</button>
          </div>
        </div>`;
      if (jScroller.scrollWidth > jScroller.clientWidth) {
        const b = beads[i];
        jScroller.scrollTo({ left: b.offsetLeft - jScroller.clientWidth / 2 + b.offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
      }
      if (focus) beads[i].focus({ preventScroll: true });
      current = i;
    }
    let current = 0;
    track.addEventListener("click", e => { const b = e.target.closest(".day"); if (b) selectDay(+b.dataset.i); });
    tabKeys(track, selectDay);
    jPanel.addEventListener("click", e => {
      const b = e.target.closest("[data-step]");
      if (b) selectDay(current + +b.dataset.step, true);
    });
    selectDay(TODAY < 1 ? 0 : TODAY > 16 ? 15 : TODAY - 1);

    // status ring + hero chip
    (function journeyStatus() {
      const done = Math.max(0, Math.min(16, TODAY));
      const title = $("#journey-status"), sub = $("#journey-sub");
      if (TODAY < 1) {
        const left = 1 - TODAY;
        $("#ring-num").textContent = left; $("#ring-of").textContent = left === 1 ? "day to go" : "days to go";
        title.textContent = "Starting soon";
        sub.textContent = "The campaign starts on 25 November with the International Day for the Elimination of Violence against Women.";
      } else if (TODAY > 16) {
        $("#ring-num").textContent = 16; $("#ring-of").textContent = "of 16";
        title.textContent = "The 16 Days are complete";
        sub.textContent = "Thank you for taking part. Keep going, 365 days a year.";
      } else {
        const left = 16 - TODAY;
        $("#ring-num").textContent = TODAY; $("#ring-of").textContent = "of 16";
        title.textContent = `We're on Day ${TODAY} of 16`;
        sub.textContent = left ? `${left} day${left === 1 ? "" : "s"} to go until Human Rights Day on 10 December.` : "Today is Human Rights Day, the final day of the campaign.";
      }
      window.__journeyReveal = () => {
        $("#ring-fg").style.strokeDashoffset = 326.73 * (1 - (TODAY < 1 ? 0 : done) / 16);
        track.style.setProperty("--fill", TODAY <= 1 ? 0 : (Math.min(16, TODAY) - 1) / 15);
      };
    })();
  }

  /* ======================================================================
     Videos with SVG posters
     ====================================================================== */
  function posterSVG(v, i) {
    const dark = i % 2 === 1;
    const words = v.palm || (dark ? ["END", "GBV"] : ["STOP", "VIOLENCE"]);
    const handX = dark ? 40 : 392;
    const sun = dark ? { x: 150, c: "#F26A1B", o: .55 } : { x: 500, c: "#F26A1B", o: .32 };
    const script = dark ? { x: 470, t1: "Men", t2: "as allies", fill: "#FFB27A" } : { x: 150, t1: "UNiTE", t2: "for her", fill: "#C2410C" };
    const crowd = [[-20, 250, 80, .45], [40, 228, 92, .35], [110, 262, 70, .5], [520, 250, 84, .4], [585, 230, 96, .3]]
      .map(([x, y, w, o]) => `<use href="#s-hand" x="${dark ? 640 - x - w : x}" y="${y}" width="${w}" height="${w * 1.36}" fill="${dark ? "#F26A1B" : "#E0560C"}" opacity="${o}"/>`).join("");
    return `<svg class="poster" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pg${i}" x1="0" y1="0" x2="1" y2="1">
          ${dark ? '<stop offset="0" stop-color="#3A2418"/><stop offset="1" stop-color="#8C2E08"/>' : '<stop offset="0" stop-color="#FFF1E4"/><stop offset="1" stop-color="#FFB27A"/>'}
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#pg${i})"/>
      <circle cx="${sun.x}" cy="178" r="148" fill="${sun.c}" opacity="${sun.o}"/>
      <path d="M${sun.x - 160} 150c20-90 120-140 210-120" fill="none" stroke="${dark ? "#FFB27A" : "#F26A1B"}" stroke-width="10" stroke-linecap="round" opacity=".55"/>
      ${crowd}
      <g transform="translate(${handX} 26) rotate(${dark ? 6 : -6} 110 160)">
        <use href="#s-hand" width="210" height="286" fill="#5A1E04" stroke="#5A1E04" stroke-width="14" stroke-linejoin="round"/>
        <use href="#s-hand" width="210" height="286" fill="${dark ? "#F2C29B" : "#E9A57A"}"/>
        <rect x="72" y="270" width="90" height="80" rx="10" fill="#F26A1B" stroke="#5A1E04" stroke-width="6"/>
        <path d="M74 284h86" stroke="#5A1E04" stroke-width="4" opacity=".5"/>
        <text x="113" y="170" text-anchor="middle" font-size="31" fill="#5A1E04" transform="rotate(-7 113 170)">${esc(words[0])}</text>
        <text x="113" y="205" text-anchor="middle" font-size="${words[1].length > 5 ? 23 : 33}" fill="#5A1E04" transform="rotate(-7 113 205)">${esc(words[1])}</text>
      </g>
      <text x="${script.x}" y="150" text-anchor="middle" font-size="64" fill="${script.fill}" transform="rotate(-6 ${script.x} 150)">${script.t1}</text>
      <text x="${script.x}" y="196" text-anchor="middle" font-size="34" fill="${script.fill}" opacity=".85" transform="rotate(-6 ${script.x} 196)">${script.t2}</text>
    </svg>`;
  }

  $("#videos").innerHTML = CFG.VIDEOS.map((v, i) => {
    const has = !!(v.youtubeId || v.src);
    return `<figure class="video" data-reveal style="--d:${i + 1}">
      <div class="video__frame" data-video="${i}">
        ${v.poster ? `<img class="poster" src="${esc(v.poster)}" alt="" loading="lazy" style="object-fit:cover">` : posterSVG(v, i)}
        <span class="video__chip">${has ? (v.duration ? "Watch · " + esc(v.duration) : "Watch now") : "Coming soon"}</span>
        <button class="video__play" ${has ? "" : "disabled"} aria-label="${has ? "Play video: " : ""}${esc(v.title)}${has ? "" : " (coming soon)"}">
          <span class="video__play-btn">${icon("i-play")}</span>
        </button>
        <div class="video__bar">${esc(v.title)}</div>
      </div>
    </figure>`;
  }).join("");
  $("#videos").addEventListener("click", e => {
    const b = e.target.closest(".video__play:not([disabled])");
    if (!b) return;
    const frame = b.closest(".video__frame");
    const v = CFG.VIDEOS[+frame.dataset.video];
    if (v.youtubeId) {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtubeId)}?autoplay=1&rel=0${v.start ? `&start=${parseInt(v.start, 10) || 0}` : ""}`;
      f.title = v.title;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      frame.replaceChildren(f);
    } else {
      const vid = document.createElement("video");
      vid.src = v.src; vid.controls = true; vid.autoplay = true; vid.playsInline = true;
      frame.replaceChildren(vid);
    }
  });

  /* ======================================================================
     Online & offline continuum
     ====================================================================== */
  const SPACE_ICON = { home: "i-home", work: "i-work", public: "i-public", online: "i-online" };
  const cNodes = $("#continuum-nodes");
  const cPanel = $("#continuum-panel");
  if (cNodes && cPanel) {
    cNodes.innerHTML = SPACES.map((s, i) => `
      <button class="cnode" role="tab" id="cn-${s.id}" aria-controls="continuum-panel" aria-selected="false" tabindex="-1" data-i="${i}">
        <span class="cnode__icon">${icon(SPACE_ICON[s.id])}</span><span>${esc(s.label)}</span>
      </button>`).join("");
    function selectSpace(i, focus) {
      const nodes = $$(".cnode", cNodes);
      nodes.forEach((n, k) => { n.setAttribute("aria-selected", k === i ? "true" : "false"); n.tabIndex = k === i ? 0 : -1; });
      const s = SPACES[i];
      cPanel.setAttribute("aria-labelledby", `cn-${s.id}`);
      cPanel.innerHTML = `
        <div class="cpanel cpanel--look"><h4>${esc(s.title)}: what it can look like</h4><ul>${s.looks.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="cpanel cpanel--act"><h4>What you can do</h4><ul>${s.act.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
      if (focus) nodes[i].focus();
    }
    cNodes.addEventListener("click", e => { const b = e.target.closest(".cnode"); if (b) selectSpace(+b.dataset.i); });
    tabKeys(cNodes, selectSpace);
    selectSpace(0);
  }

  /* ======================================================================
     Frame + slogan maker: pick a frame, pick a slogan (live preview),
     then add a photo, or just copy the slogan
     ====================================================================== */
  const PREVIEW_IMG = { generic: "assets/preview-woman.webp", men: "assets/preview-man.webp" };
  const TAGS = { generic: "#16Days #OrangeTheWorld #EndGBV #UNiTE", men: "#16Days #MenAsAllies #EndGBV #UNiTE" };
  const MAKER_TAG = { generic: "For everyone", men: "Men as allies" };
  const M = { type: "generic", idx: 0, imgs: {} };
  const mCanvas = $("#maker-canvas");
  const mList = $("#slogan-list");
  const mCtx = mCanvas.getContext("2d");

  function drawMaker() {
    if (!GBVFrames.W) return;
    mCtx.setTransform(mCanvas.width / GBVFrames.W, 0, 0, mCanvas.height / GBVFrames.H, 0, 0);
    GBVFrames.draw(mCtx, { type: M.type, image: M.imgs[M.type] || null, slogan: SLOGANS[M.type][M.idx] });
  }
  function loadPreviewImg(type) {
    if (M.imgs[type] !== undefined) return;
    M.imgs[type] = null;
    const img = new Image();
    img.onload = () => { M.imgs[type] = img; if (M.type === type) drawMaker(); };
    img.src = PREVIEW_IMG[type];
  }
  function renderSlogans() {
    mList.setAttribute("aria-label", "Slogans");
    mList.innerHTML = SLOGANS[M.type].map((s, i) => `
      <li class="slogan${i === M.idx ? " is-on" : ""}">
        <button type="button" class="slogan__pick" data-pick="${i}" aria-pressed="${i === M.idx}">
          <span class="slogan__dot" aria-hidden="true"></span><span class="slogan__txt">${esc(s)}</span>
        </button>
        <button type="button" class="slogan__copy" data-copy="${i}" aria-label="Copy slogan ${i + 1}">${icon("i-copy")}<span>Copy</span></button>
      </li>`).join("");
  }
  function pickSlogan(i) {
    M.idx = i;
    $$(".slogan", mList).forEach((li, k) => {
      li.classList.toggle("is-on", k === i);
      $(".slogan__pick", li).setAttribute("aria-pressed", String(k === i));
    });
    drawMaker();
  }
  function selectGroup(i, focus) {
    const tabs = $$('.seg [role="tab"]');
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i ? "true" : "false"); t.tabIndex = k === i ? 0 : -1; });
    M.type = tabs[i].dataset.group;
    M.idx = 0;
    $("#maker").setAttribute("aria-labelledby", tabs[i].id);
    $("#maker").classList.toggle("maker--men", M.type === "men");
    $("#maker-tag").textContent = MAKER_TAG[M.type];
    renderSlogans();
    loadPreviewImg(M.type);
    drawMaker();
    if (focus) tabs[i].focus();
  }
  $(".seg").addEventListener("click", e => { const t = e.target.closest('[role="tab"]'); if (t) selectGroup($$('.seg [role="tab"]').indexOf(t)); });
  tabKeys($(".seg"), selectGroup);
  mList.addEventListener("click", async e => {
    const p = e.target.closest("[data-pick]");
    const c = e.target.closest("[data-copy]");
    if (p) pickSlogan(+p.dataset.pick);
    else if (c) {
      const text = SLOGANS[M.type][+c.dataset.copy] + "\n" + TAGS[M.type];
      try { await navigator.clipboard.writeText(text); flashLabel(c, "Copied"); }
      catch { flashLabel(c, "Copy failed"); }
    }
  });
  $("#maker-go").addEventListener("click", () => requireUser(M.type, M.idx));
  renderSlogans();
  loadPreviewImg("generic");
  GBVFrames.ready.then(drawMaker);

  /* ======================================================================
     Reveal on scroll + count-up
     ====================================================================== */
  function countUp(el) {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const t0 = performance.now(), dur = 1500;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function revealed(el) {
    el.classList.add("is-visible");
    $$("[data-count]", el).forEach(countUp);
    if (el.matches(".journey__status, .journey__scroller")) window.__journeyReveal();
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    $$("[data-count]").forEach(el => { el.textContent = "0"; });
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      revealed(e.target);
    }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    $$("[data-reveal]").forEach(el => io.observe(el));
  } else {
    $$("[data-reveal]").forEach(revealed);
  }

  /* ======================================================================
     Registration
     ====================================================================== */
  const regDialog = $("#reg-dialog");
  const regForm = $("#reg-form");
  // What to open once the visitor has registered
  let pending = { kind: "frame", type: "generic", slogan: 0 };
  const proceed = () => pending.kind === "quiz" ? openQuiz(pending.quiz) : openStudio(pending.type, pending.slogan);

  /* ---- searchable country field (combobox) ---- */
  const COUNTRIES = window.GBV_COUNTRIES || [];
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const countryOf = v => COUNTRIES.find(c => fold(c) === fold(v)) || "";
  const cInput = $("#reg-country"), cList = $("#country-list");
  let cMatches = [], cActive = -1;
  function comboOpen(open) {
    cList.hidden = !open;
    cInput.setAttribute("aria-expanded", String(open));
    if (!open) { cActive = -1; cInput.removeAttribute("aria-activedescendant"); }
  }
  function comboRender() {
    const q = fold(cInput.value);
    cMatches = !q ? COUNTRIES.slice() : [
      ...COUNTRIES.filter(c => fold(c).startsWith(q)),
      ...COUNTRIES.filter(c => !fold(c).startsWith(q) && fold(c).includes(q))
    ];
    cActive = cMatches.length ? 0 : -1;
    cList.innerHTML = cMatches.length ? cMatches.map((c, i) => {
      const at = q ? fold(c).indexOf(q) : -1;
      const label = at >= 0 ? esc(c.slice(0, at)) + "<mark>" + esc(c.slice(at, at + q.length)) + "</mark>" + esc(c.slice(at + q.length)) : esc(c);
      return `<li role="option" id="co-${i}" data-i="${i}" aria-selected="${i === cActive}">${label}</li>`;
    }).join("") : `<li class="combo__none" role="option" aria-disabled="true">No match. Try another spelling, or choose "Other / not listed".</li>`;
    comboOpen(true);
    comboMark();
  }
  function comboMark() {
    $$("li[data-i]", cList).forEach(li => li.setAttribute("aria-selected", String(+li.dataset.i === cActive)));
    const li = cActive >= 0 && $("#co-" + cActive);
    if (li) { cInput.setAttribute("aria-activedescendant", li.id); li.scrollIntoView({ block: "nearest" }); }
  }
  function comboPick(i) {
    if (i < 0 || !cMatches[i]) return;
    cInput.value = cMatches[i];
    cInput.closest(".field").classList.remove("is-invalid");
    comboOpen(false);
  }
  cInput.addEventListener("input", comboRender);
  cInput.addEventListener("focus", comboRender);
  cInput.addEventListener("click", () => { if (cList.hidden) comboRender(); });
  cInput.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (cList.hidden) return comboRender();
      if (!cMatches.length) return;
      cActive = (cActive + (e.key === "ArrowDown" ? 1 : -1) + cMatches.length) % cMatches.length;
      comboMark();
    } else if (e.key === "Enter" && !cList.hidden && cActive >= 0) {
      e.preventDefault();
      comboPick(cActive);
    } else if (e.key === "Escape" && !cList.hidden) {
      e.preventDefault(); e.stopPropagation();   // close the list, not the dialog
      comboOpen(false);
    } else if (e.key === "Tab" && !cList.hidden && cActive >= 0 && cInput.value.trim() && !countryOf(cInput.value)) {
      comboPick(cActive);
    }
  });
  cList.addEventListener("mousedown", e => e.preventDefault());   // keep focus in the input
  cList.addEventListener("click", e => { const li = e.target.closest("li[data-i]"); if (li) comboPick(+li.dataset.i); });
  cInput.addEventListener("blur", () => {
    comboOpen(false);
    const c = countryOf(cInput.value);
    if (c) cInput.value = c;   // tidy capitalisation/accents
  });

  function askDetails() {
    const known = getUser();
    if (known && known.country) return proceed();
    $("#reg-submit-txt").textContent = pending.kind === "quiz" ? "Start the quiz" : "Continue to the frame";
    $("#reg-lead").textContent = pending.kind === "quiz"
      ? "Tell us a little about you before you start. Your answers help us measure what people know. You only need to do this once."
      : "Tell us a little about you so we can count everyone standing with the campaign. You only need to do this once.";
    regForm.reset();
    comboOpen(false);
    // people who signed up before the country field: keep what we have, ask for the rest
    if (known) {
      regForm.name.value = known.name || "";
      regForm.email.value = known.email || "";
      const g = $$("input[name=gender]", regForm).find(r => r.value === known.gender);
      if (g) g.checked = true;
    }
    $$(".is-invalid", regForm).forEach(el => el.classList.remove("is-invalid"));
    $$(".field__err.show", regForm).forEach(el => el.classList.remove("show"));
    openDialog(regDialog);
    setTimeout(() => (known ? cInput : regForm.name).focus(), 50);
  }
  function requireUser(type, sloganIdx = 0) { pending = { kind: "frame", type, slogan: sloganIdx }; askDetails(); }
  function requireUserForQuiz(key) { pending = { kind: "quiz", quiz: key }; askDetails(); }

  regForm.addEventListener("submit", e => {
    e.preventDefault();
    const f = regForm;
    const name = f.name.value.trim().replace(/\s+/g, " ");
    const email = f.email.value.trim();
    const gender = (f.querySelector("input[name=gender]:checked") || {}).value;
    const country = countryOf(f.country.value);
    const errs = {
      name: name.length < 2,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),
      country: !country,
      gender: !gender,
      consent: !f.consent.checked
    };
    f.name.closest(".field").classList.toggle("is-invalid", errs.name);
    f.email.closest(".field").classList.toggle("is-invalid", errs.email);
    f.country.closest(".field").classList.toggle("is-invalid", errs.country);
    f.querySelector(".field--radios").classList.toggle("is-invalid", errs.gender);
    f.querySelector('[data-err="consent"]').classList.toggle("show", errs.consent);
    const firstBad = Object.keys(errs).find(k => errs[k]);
    if (firstBad) {
      (firstBad === "gender" ? f.querySelector("input[name=gender]") : f[firstBad]).focus();
      return;
    }
    const user = { name, email, gender, country };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    send({ type: "registration", ...user, filter: pending.kind === "quiz" ? "quiz-" + pending.quiz : pending.type, consent: true });
    closeDialog(regDialog);
    proceed();
  });

  $$("[data-open-filter]").forEach(b => b.addEventListener("click", () => requireUser(b.dataset.openFilter)));

  /* ======================================================================
     Frame studio
     ====================================================================== */
  const studio = $("#studio");
  const canvas = $("#studio-canvas");
  const ctx = canvas.getContext("2d");
  const video = $("#studio-video");
  const S = { type: "generic", image: null, zoom: 1, offX: 0, offY: 0, sloganIdx: 0, showName: false, stream: null, facing: "user", bounds: { maxX: 0, maxY: 0 } };

  const firstName = () => { const u = getUser(); return u ? u.name.split(" ")[0].slice(0, 20) : ""; };

  function render() {
    S.bounds = GBVFrames.draw(ctx, {
      type: S.type, image: S.image, zoom: S.zoom, offX: S.offX, offY: S.offY,
      slogan: SLOGANS[S.type][S.sloganIdx], name: S.showName ? firstName() : ""
    }) || S.bounds;
    S.offX = Math.max(-S.bounds.maxX, Math.min(S.bounds.maxX, S.offX));
    S.offY = Math.max(-S.bounds.maxY, Math.min(S.bounds.maxY, S.offY));
  }

  function openStudio(type, sloganIdx = 0) {
    S.type = type;
    S.sloganIdx = sloganIdx;
    $("#studio-h").textContent = type === "men" ? "Men Stand Up Frame" : "UNiTE Frame";
    $("#slogan-options").innerHTML = SLOGANS[type].map((s, i) =>
      `<label><input type="radio" name="slogan" value="${i}" ${i === sloganIdx ? "checked" : ""}><span>${esc(s)}</span></label>`).join("");
    resetStudio();
    GBVFrames.ready.then(render);
    openDialog(studio);
  }

  $("#slogan-options").addEventListener("change", e => { S.sloganIdx = +e.target.value; render(); });
  $("#show-name").addEventListener("change", e => { S.showName = e.target.checked; render(); });
  $("#zoom").addEventListener("input", e => { S.zoom = +e.target.value; render(); });

  // every open starts clean: no photo from last time, editor visible again
  function resetStudio() {
    stopCamera();
    S.image = null; S.zoom = 1; S.offX = 0; S.offY = 0; S.showName = false;
    $("#zoom").value = 1;
    $("#show-name").checked = false;
    $("#adjust").hidden = true;
    $("#btn-download").disabled = true;
    $("#btn-share").hidden = true; $("#btn-share").disabled = true;
    $("#studio-empty").hidden = false;
    studio.classList.remove("is-done");
    studioMsg("");
  }

  function setImage(img) {
    S.image = img; S.zoom = 1; S.offX = 0; S.offY = 0;
    $("#zoom").value = 1;
    $("#studio-empty").hidden = true;
    $("#adjust").hidden = false;
    $("#btn-download").disabled = false;
    const shareBtn = $("#btn-share");
    try {
      if (navigator.canShare && navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })) {
        shareBtn.hidden = false; shareBtn.disabled = false;
      }
    } catch {}
    render();
  }

  $("#file-input").addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return studioMsg("Please choose an image file.", "error");
    stopCamera();
    const img = new Image();
    img.onload = () => setImage(img);
    img.onerror = () => studioMsg("Sorry, that image couldn't be opened. Try a JPG or PNG.", "error");
    img.src = URL.createObjectURL(file);
  });

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      studioMsg("Camera isn't available here. Please upload a photo instead.", "error");
      return;
    }
    stopCamera();
    try {
      S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: S.facing, width: { ideal: 1440 }, height: { ideal: 1800 } }, audio: false });
    } catch (err) {
      studioMsg(err && err.name === "NotAllowedError" ? "Camera permission was denied. You can upload a photo instead." : "Couldn't start the camera. Please upload a photo instead.", "error");
      return;
    }
    video.srcObject = S.stream;
    video.classList.toggle("no-mirror", S.facing !== "user");
    video.hidden = false;
    $("#shutter-bar").hidden = false;
    $("#studio-empty").hidden = true;
    await video.play().catch(() => {});
  }
  function stopCamera() {
    if (S.stream) S.stream.getTracks().forEach(t => t.stop());
    S.stream = null;
    video.hidden = true;
    video.srcObject = null;
    $("#shutter-bar").hidden = true;
    if (!S.image) $("#studio-empty").hidden = false;
  }
  $("#btn-camera").addEventListener("click", startCamera);
  $("#cam-cancel").addEventListener("click", stopCamera);
  $("#cam-flip").addEventListener("click", () => { S.facing = S.facing === "user" ? "environment" : "user"; startCamera(); });
  $("#cam-shoot").addEventListener("click", () => {
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw) return;
    const snap = document.createElement("canvas");
    snap.width = vw; snap.height = vh;
    const sctx = snap.getContext("2d");
    if (S.facing === "user") { sctx.translate(vw, 0); sctx.scale(-1, 1); }
    sctx.drawImage(video, 0, 0, vw, vh);
    stopCamera();
    setImage(snap);
  });

  let drag = null;
  canvas.addEventListener("pointerdown", e => {
    if (!S.image) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, ox: S.offX, oy: S.offY, k: GBVFrames.W / canvas.getBoundingClientRect().width };
    canvas.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", e => {
    if (!drag) return;
    S.offX = drag.ox + (e.clientX - drag.x) * drag.k;
    S.offY = drag.oy + (e.clientY - drag.y) * drag.k;
    render();
  });
  const endDrag = () => { drag = null; canvas.classList.remove("dragging"); };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("wheel", e => {
    if (!S.image) return;
    e.preventDefault();
    S.zoom = Math.max(1, Math.min(3, S.zoom - e.deltaY * 0.0015));
    $("#zoom").value = S.zoom;
    render();
  }, { passive: false });

  const exportBlob = () => new Promise(res => canvas.toBlob(res, "image/png"));
  function thankFrame(lead) {
    const u = getUser() || {};
    const first = (u.name || "").split(" ")[0];
    $("#studio-done-h").textContent = `Thank you${first ? ", " + first : ""}, for your participation!`;
    $("#studio-done-txt").innerHTML = `${esc(lead)} Post it with <b>#16Days #OrangeTheWorld #EndGBV</b> and invite a friend to join the 16 Days of Activism.`;
    stopCamera();
    studio.classList.add("is-done");
    studio.scrollTop = 0;
  }
  function logUse(action) {
    const u = getUser() || {};
    send({ type: "filter_" + action, email: u.email || "", name: u.name || "", gender: u.gender || "", country: u.country || "", filter: S.type, slogan: SLOGANS[S.type][S.sloganIdx] });
  }

  $("#btn-download").addEventListener("click", async () => {
    const blob = await exportBlob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `16days-${S.type === "men" ? "men-as-allies" : "unite"}-2026.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    thankFrame("Your photo is saved.");
    logUse("download");
  });

  $("#btn-share").addEventListener("click", async () => {
    const blob = await exportBlob();
    const file = new File([blob], "16days-unite-2026.png", { type: "image/png" });
    try {
      await navigator.share({ files: [file], title: "16 Days of Activism", text: SLOGANS[S.type][S.sloganIdx] + " " + CFG.HASHTAGS });
      logUse("share");
      thankFrame("Thanks for sharing your photo.");
    } catch { /* cancelled */ }
  });

  studio.addEventListener("closed", stopCamera);

  /* ======================================================================
     Quizzes
     ====================================================================== */
  const quizDialog = $("#quiz-dialog");
  const Q = { key: null, i: 0, answers: [], order: [] };
  // Options are shown in a random order (the documents list most correct answers as B).
  // Answers are still stored as the option's index in data.js, so scoring is unchanged.
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const letterOf = (qi, k) => "ABCD"[Q.order[qi].indexOf(k)];
  const getBest = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch { return {}; } };

  function renderBest() {
    const best = getBest();
    $$("[data-best]").forEach(el => {
      const k = el.dataset.best;
      if (best[k] == null) return;
      el.hidden = false;
      el.textContent = `Your best: ${best[k]}/${QUIZZES[k].questions.length}`;
    });
  }
  renderBest();

  function openQuiz(key) {
    Q.key = key; Q.i = 0; Q.answers = [];
    Q.order = QUIZZES[key].questions.map(q => shuffle(q.options.map((_, k) => k)));
    $("#quiz-kicker").textContent = "Test your knowledge";
    $("#quiz-title").textContent = QUIZZES[key].title;
    renderQuestion();
    openDialog(quizDialog);
  }

  function renderQuestion() {
    const quiz = QUIZZES[Q.key];
    const item = quiz.questions[Q.i];
    const n = quiz.questions.length;
    $("#quiz-progress").style.width = (Q.i / n * 100) + "%";
    $("#quiz-body").innerHTML = `
      <p class="quiz__count">Question ${Q.i + 1} of ${n}</p>
      <p class="quiz__q" id="qtext" tabindex="-1">${esc(item.q)}</p>
      <div class="quiz__opts" role="group" aria-labelledby="qtext">
        ${Q.order[Q.i].map((k, pos) => `<button class="opt" data-k="${k}"><span class="opt__key">${"ABCD"[pos]}</span><span>${esc(item.options[k])}</span></button>`).join("")}
      </div>
      <div id="qfeedback" aria-live="polite"></div>`;
    $("#qtext").focus();
  }

  $("#quiz-body").addEventListener("click", e => {
    const opt = e.target.closest(".opt");
    if (opt && !opt.disabled) return choose(+opt.dataset.k);
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const a = act.dataset.act;
    if (a === "next") { Q.i++; Q.i < QUIZZES[Q.key].questions.length ? renderQuestion() : renderResult(); }
    if (a === "retake") openQuiz(Q.key);
    if (a === "pdf") downloadSummary(act);
    if (a === "share") shareScore();
  });

  function choose(k) {
    const quiz = QUIZZES[Q.key];
    const item = quiz.questions[Q.i];
    const correct = k === item.answer;
    Q.answers[Q.i] = k;
    $$(".opt", $("#quiz-body")).forEach(b => {
      const bk = +b.dataset.k;
      b.disabled = true;
      if (bk === item.answer) { b.classList.add("is-correct"); b.insertAdjacentHTML("beforeend", '<span class="opt__tag">Correct</span>'); }
      else if (bk === k) { b.classList.add("is-wrong"); b.insertAdjacentHTML("beforeend", '<span class="opt__tag">Your answer</span>'); }
    });
    const last = Q.i === quiz.questions.length - 1;
    $("#qfeedback").innerHTML = `
      <div class="quiz__why"><strong>${correct ? "That's right!" : "Not quite."}</strong>${esc(item.why)}</div>
      <div class="quiz__nav"><button class="btn btn--primary" data-act="next">${last ? "See my results" : "Next question"} ${icon("i-arrow")}</button></div>`;
    $("#quiz-progress").style.width = ((Q.i + 1) / quiz.questions.length * 100) + "%";
    $('[data-act="next"]').focus();
  }

  const score = () => QUIZZES[Q.key].questions.reduce((s, q, i) => s + (Q.answers[i] === q.answer ? 1 : 0), 0);

  function renderResult() {
    const quiz = QUIZZES[Q.key];
    const total = quiz.questions.length;
    const s = score();
    const pct = Math.round(s / total * 100);
    $("#quiz-progress").style.width = "100%";
    const u = getUser() || {};
    const first = (u.name || "").split(" ")[0];
    const msg = pct === 100 ? "Outstanding! You're ready to help others spot and stop violence."
      : pct >= 70 ? "Great work! Share what you learned and keep the conversation going."
      : pct >= 40 ? "Good effort. Review the answers below. Every bit of awareness helps."
      : "Thanks for taking part. Review the answers below to learn more.";
    $("#quiz-body").innerHTML = `
      <div class="quiz__result">
        <div class="score-ring" style="--p:${pct}"><div><strong>${s}/${total}</strong><span>${pct}%</span></div></div>
        <h3 tabindex="-1" id="result-h">You scored ${s} out of ${total}</h3>
        <p>${msg}</p>
        <div class="thanks-card">
          <strong>Thank you${first ? ", " + esc(first) : ""}, for your participation!</strong>
          <span>Every person who learns to recognise violence helps end it. Go through the answers below${CFG.EMAIL_RESULTS ? `, and check your inbox: we've emailed them to <b>${esc(u.email || "")}</b>` : ""}.</span>
        </div>
        <div class="quiz__actions">
          <button class="btn btn--primary" data-act="pdf">${icon("i-download")} Download quiz summary (PDF)</button>
          <button class="btn btn--ghost" data-act="retake">Retake</button>
          ${navigator.share || navigator.clipboard ? '<button class="btn btn--ghost" data-act="share">Share score</button>' : ""}
        </div>
        <section class="review" aria-labelledby="review-h">
          <h4 id="review-h">Questions and answers</h4>
          <ol>${quiz.questions.map((q, i) => {
            const a = Q.answers[i], ok = a === q.answer;
            return `<li class="${ok ? "is-ok" : "is-no"}"><p class="review__q">${esc(q.q)}</p>
              <p class="${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} Your answer: ${letterOf(i, a)}) ${esc(q.options[a])}</p>
              ${ok ? "" : `<p class="ok">Correct answer: ${letterOf(i, q.answer)}) ${esc(q.options[q.answer])}</p>`}
              <p class="review__why">${esc(q.why)}</p></li>`;
          }).join("")}</ol>
        </section>
      </div>`;
    $("#result-h").focus();
    const best = getBest();
    if (best[Q.key] == null || s > best[Q.key]) {
      best[Q.key] = s;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch {}
      renderBest();
    }
    send({ type: "quiz", quiz: Q.key, score: s, total, answers: Q.answers.map(a => "ABCD"[a]).join(""), email: u.email || "", name: u.name || "", gender: u.gender || "", country: u.country || "" });
  }

  async function downloadSummary(btn) {
    const quiz = QUIZZES[Q.key];
    const u = getUser() || {};
    btn.disabled = true;
    try {
      const blob = await GBVPdf.quizSummary({
        name: u.name || "Participant", email: u.email || "", gender: u.gender || "", country: u.country || "",
        quizTitle: quiz.title, score: score(), total: quiz.questions.length,
        date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
        items: quiz.questions.map((q, i) => ({
          q: q.q, ok: Q.answers[i] === q.answer, why: q.why,
          yours: q.options[Q.answers[i]] ?? "(no answer)", correct: q.options[q.answer]
        }))
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `16days-quiz-summary-${Q.key}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      flashLabel(btn, "Downloaded");
    } catch (err) {
      console.error(err);
      flashLabel(btn, "Couldn't create the PDF");
    } finally { btn.disabled = false; }
  }

  async function shareScore() {
    const quiz = QUIZZES[Q.key];
    const text = `I scored ${score()}/${quiz.questions.length} on the ${quiz.short} for #16Days of Activism. Can you beat me? #OrangeTheWorld #EndGBV`;
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: "16 Days of Activism quiz", text, url });
      else { await navigator.clipboard.writeText(text + " " + url); flashLabel($('[data-act="share"]'), "Copied"); }
    } catch {}
  }

  $$("[data-open-quiz]").forEach(b => b.addEventListener("click", () => requireUserForQuiz(b.dataset.openQuiz)));

  /* ======================================================================
     Deep links: #quiz-awareness, #quiz-subtle, #frame-generic, #frame-men
     ====================================================================== */
  function openFromHash(h) {
    if (h === "#quiz-awareness") requireUserForQuiz("awareness");
    else if (h === "#quiz-subtle") requireUserForQuiz("subtle");
    else if (h === "#frame-generic") requireUser("generic");
    else if (h === "#frame-men") requireUser("men");
    else return false;
    return true;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#quiz-"], a[href^="#frame-"]');
    if (a && openFromHash(a.getAttribute("href"))) e.preventDefault();
  });
  openFromHash(location.hash);
  window.addEventListener("hashchange", () => openFromHash(location.hash));
})();
