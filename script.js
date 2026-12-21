/* =========================================================
   Jivagnanavel Arunachalam – Portfolio
   Performance notes:
   - every feature runs only on the pages that contain it
   - scroll handling is rAF-throttled and never reads layout twice
   - the particle loop (home only) runs at 30fps and stops when the tab is hidden
   - only transform / opacity are animated
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const page = document.body.dataset.page || "home";

  root.classList.add("js");

  /* ---------- Theme toggle ---------- */
  const themeBtn = $("#themeToggle");
  const metaTheme = $('meta[name="theme-color"]');

  function applyTheme(theme, animate) {
    if (animate) {
      root.classList.add("theme-fade");
      setTimeout(() => root.classList.remove("theme-fade"), 650);
    }
    root.setAttribute("data-theme", theme);
    if (themeBtn) themeBtn.setAttribute("aria-pressed", theme === "dark");
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#02040a" : "#f2f6fe");
    try { localStorage.setItem("theme", theme); } catch (e) {}
    window.dispatchEvent(new Event("themechange"));
  }

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    applyTheme(saved === "light" || saved === "dark" ? saved : "dark", false);
  })();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
  }

  /* ---------- Heading effect: wipe + underline bar on every heading ---------- */
  (function headingFx() {
    const heads = $$("h2, h3, .label").filter((h) => !h.closest(".page-head, .hero"));
    if (!heads.length) return;
    heads.forEach((h) => h.classList.add("hx"));
    if (reduceMotion) { heads.forEach((h) => h.classList.add("hx-in")); return; }
    // plain scroll check (an IntersectionObserver ignores a target that is clipped by its own clip-path)
    let pending = heads.slice(), queued = false;
    function check() {
      queued = false;
      const limit = window.innerHeight * 0.94;
      pending = pending.filter((h) => {
        const r = h.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) { h.classList.add("hx-in"); return false; }
        return true;
      });
      if (!pending.length) { window.removeEventListener("scroll", onS); window.removeEventListener("resize", onS); }
    }
    function onS() { if (!queued) { queued = true; requestAnimationFrame(check); } }
    window.addEventListener("scroll", onS, { passive: true });
    window.addEventListener("resize", onS, { passive: true });
    setTimeout(check, root.classList.contains("pt-in") ? 650 : 60);
  })();

  /* ---------- Smooth, inertial scrolling (mouse wheel / trackpad) ----------
     The wheel moves a target position and the page glides toward it, so scrolling
     feels slow and fluid instead of stepping. Keyboard, touch, anchors and the
     scrollbar keep working natively. */
  (function smoothScroll() {
    if (reduceMotion || !finePointer) return;
    root.classList.add("smooth-scroll");
    let target = window.scrollY, current = window.scrollY, raf = 0, last = 0;
    const EASE = 0.085; // lower = slower glide
    const maxY = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    function frame(now) {
      const dt = Math.min(48, now - (last || now)); last = now;
      const k = 1 - Math.pow(1 - EASE, dt / 16.67);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.4) { current = target; raf = 0; last = 0; }
      window.scrollTo({ top: current, behavior: "instant" });
      if (raf) raf = requestAnimationFrame(frame);
    }
    window.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || document.body.classList.contains("locked")) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      if (!raf) { target = window.scrollY; current = target; }
      target = Math.min(maxY(), Math.max(0, target + e.deltaY * unit * 0.9));
      if (!raf) { raf = requestAnimationFrame(frame); }
    }, { passive: false });
    // anything else that moves the page (keys, scrollbar, anchors, to-top button) re-syncs us
    window.addEventListener("scroll", () => { if (!raf) { target = current = window.scrollY; } }, { passive: true });
  })();

  /* ---------- Page titles: words rise out of a mask (same effect as the home headline) ---------- */
  (function splitTitles() {
    let i;
    function walk(node, out, cls) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { out.appendChild(document.createTextNode(" ")); return; }
            const outer = document.createElement("span"); outer.className = "word";
            const inner = document.createElement("span"); inner.textContent = w;
            if (cls) inner.className = cls;
            inner.style.setProperty("--i", i++);
            outer.appendChild(inner); out.appendChild(outer);
          });
        } else if (n.nodeType === 1) walk(n, out, n.classList.contains("g") ? "g" : cls);
      });
    }
    $$(".page-title").forEach((t) => {
      const label = t.textContent.replace(/\s+/g, " ").trim();
      const frag = document.createDocumentFragment();
      i = 0; walk(t, frag, "");
      t.textContent = ""; t.appendChild(frag);
      t.setAttribute("aria-label", label);
      Array.from(t.children).forEach((c) => c.setAttribute("aria-hidden", "true"));
    });
  })();

  /* ---------- Cursor effect (every page, mouse only): glow, ring, dot, click waves ---------- */
  (function cursorFx() {
    if (!finePointer || reduceMotion) return;
    const mk = (cls, html) => { const e = document.createElement("div"); e.className = cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
    const glow = mk("cur-glow"), ring = mk("cur-ring", "<i></i>"), dot = mk("cur-dot");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, gx = mx, gy = my, raf = 0, shown = false;
    const hot = "a, button, .card, .tool, .chip, input, textarea, [role=button], label";

    function frame() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      gx += (mx - gx) * 0.07; gy += (my - gy) * 0.07;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      glow.style.transform = "translate3d(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px,0)";
      if (Math.abs(mx - rx) + Math.abs(my - ry) + Math.abs(mx - gx) + Math.abs(my - gy) < 0.6) { raf = 0; return; }
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      if (!shown) { shown = true; rx = gx = mx; ry = gy = my; root.classList.add("cursor-on"); }
      ring.classList.toggle("is-link", !!(e.target.closest && e.target.closest(hot)));
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
    document.addEventListener("mouseleave", () => { shown = false; root.classList.remove("cursor-on"); });
    window.addEventListener("mousedown", (e) => {
      ring.classList.add("is-down");
      const w = document.createElement("span");
      w.className = "cur-wave"; w.style.setProperty("--x", e.clientX + "px"); w.style.setProperty("--y", e.clientY + "px");
      document.body.appendChild(w); setTimeout(() => w.remove(), 950);
    });
    window.addEventListener("mouseup", () => ring.classList.remove("is-down"));
  })();

  /* ---------- Reveals / counters / bars (start once the page is visible) ---------- */
  let started = false;
  function startReveals() {
    if (started) return;
    started = true;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          el.classList.add("in");
          io.unobserve(el);
          // number counters + meters inside the revealed element (or the element itself)
          $$("[data-count]", el).concat(el.matches("[data-count]") ? [el] : []).forEach((n) => animateNumber(n, +n.dataset.count, 1400, ""));
          $$("[data-percent]", el).concat(el.matches("[data-percent]") ? [el] : []).forEach((m) => {
            const pct = +m.dataset.percent;
            m.style.setProperty("--p", pct / 100);
            const b = $(".sk-pct", m);
            if (b) animateNumber(b, pct, 1500, "%");
          });
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    $$(".reveal, [data-fx]").forEach((el) => io.observe(el));
    $$("[data-count]").forEach((el) => { if (!el.closest(".reveal, [data-fx]")) io.observe(el); });

    startTyped();
  }

  function animateNumber(el, target, duration, suffix) {
    if (!el) return;
    suffix = suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  /* ---------- Preloader (home, first visit of the session only) ---------- */
  const preloader = $("#preloader");
  const skipLoader = !preloader || root.classList.contains("skip-loader");
  if (preloader && !skipLoader) {
    const MIN_SHOW = 1900;
    const t0 = performance.now();
    let hidden = false;
    document.body.classList.add("locked");
    const hide = () => {
      if (hidden) return;
      hidden = true;
      setTimeout(() => {
        preloader.classList.add("done");
        document.body.classList.remove("locked");
        try { sessionStorage.setItem("seen", "1"); } catch (e) {}
        startReveals();
      }, Math.max(0, MIN_SHOW - (performance.now() - t0)));
    };
    if (document.readyState === "complete") hide(); else window.addEventListener("load", hide);
    setTimeout(hide, 4000); // safety net
  } else {
    if (preloader) preloader.remove();
    // let the curtain start lifting before the first reveals play
    setTimeout(startReveals, root.classList.contains("pt-in") ? 650 : 0);
  }

  /* ---------- Split hero / page-title words into animated words (home) ---------- */
  (function splitName() {
    let i = 0;
    $$(".hero-name .split").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = "";
      words.forEach((w) => {
        const outer = document.createElement("span");
        outer.className = "word";
        const inner = document.createElement("span");
        inner.textContent = w;
        inner.style.setProperty("--i", i++);
        outer.appendChild(inner);
        el.appendChild(outer);
        el.appendChild(document.createTextNode(" "));
      });
    });
  })();

  /* ---------- Typed roles (home) ---------- */
  function startTyped() {
    const el = $("#typed");
    if (!el) return;
    const roles = ["UI/UX Designer", "Graphic Artist", "Web Developer", "Logo Designer"];
    if (reduceMotion) { el.textContent = roles[0]; return; }
    let r = 0, c = 0, deleting = false;
    (function loop() {
      const word = roles[r];
      el.textContent = word.slice(0, c);
      let delay = deleting ? 45 : 95;
      if (!deleting && c === word.length) { delay = 1700; deleting = true; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
      else c += deleting ? -1 : 1;
      setTimeout(loop, delay);
    })();
  }

  /* ---------- Nav: scroll state, progress, to-top (one rAF-throttled handler) ---------- */
  const nav = $("#nav");
  const progress = $("#progress");
  const toTop = $("#toTop");
  let maxScroll = 1, ticking = false, lastY = -1;

  function measure() { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }
  function paintScroll() {
    ticking = false;
    const y = window.scrollY;
    if (y === lastY) return;
    lastY = y;
    if (progress) progress.style.transform = "scaleX(" + Math.min(1, y / maxScroll).toFixed(4) + ")";
    if (nav) nav.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > 700);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(paintScroll); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { measure(); onScroll(); }, { passive: true });
  window.addEventListener("load", measure);
  measure(); paintScroll();

  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* Mobile menu */
  const burger = $("#burger");
  const links = $("#links");
  if (burger && links) {
    const setMenu = (open) => {
      links.classList.toggle("open", open);
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open);
    };
    burger.addEventListener("click", () => setMenu(!links.classList.contains("open")));
    $$("#links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- Magnetic buttons (home only) ---------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
        el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      }, { passive: true });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- Particle network (home only): 30fps, squared distances, one path per layer ---------- */
  (function particles() {
    let canvas = $("#particles");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "particles";
      canvas.setAttribute("aria-hidden", "true");
      document.body.insertBefore(canvas, document.body.firstChild);
    }
    const ctx = canvas.getContext("2d", { alpha: true });
    let w, h, dpr, pts = [], rgb = "110,160,255", last = 0, raf = 0;
    const mouse = { x: -9999, y: -9999 };

    function readColor() { rgb = getComputedStyle(root).getPropertyValue("--particle").trim() || rgb; }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.width = Math.floor(innerWidth * dpr);
      h = canvas.height = Math.floor(innerHeight * dpr);
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      const n = Math.min(46, Math.floor((innerWidth * innerHeight) / 24000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4 * dpr, vy: (Math.random() - 0.5) * 0.4 * dpr,
        r: (Math.random() * 1.4 + 0.7) * dpr,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const link = 135 * dpr, link2 = link * link;
      ctx.fillStyle = "rgba(" + rgb + ",.6)";
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduceMotion) {
          const rx = p.x - mouse.x * dpr, ry = p.y - mouse.y * dpr, rd = rx * rx + ry * ry, R = 110 * dpr;
          if (rd < R * R && rd > 1) { const d = Math.sqrt(rd), f = (1 - d / R) * 1.6 * dpr; p.x += (rx / d) * f; p.y += (ry / d) * f; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      }
      ctx.fill();

      ctx.strokeStyle = "rgba(" + rgb + ",.13)";
      ctx.lineWidth = dpr * 0.8;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const dx = p.x - pts[j].x, dy = p.y - pts[j].y;
          if (dx * dx + dy * dy < link2) { ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); }
        }
      }
      ctx.stroke();

      const mx = mouse.x * dpr, my = mouse.y * dpr, m2 = (link * 1.3) * (link * 1.3);
      ctx.strokeStyle = "rgba(" + rgb + ",.3)";
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const dx = pts[i].x - mx, dy = pts[i].y - my;
        if (dx * dx + dy * dy < m2) { ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mx, my); }
      }
      ctx.stroke();
    }

    function loop(t) {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return; // ~30fps is plenty for a background
      last = t;
      draw();
    }
    function play() { if (!raf && !reduceMotion) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener("mouseout", () => { mouse.x = mouse.y = -9999; });
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduceMotion) draw(); }, 150); });
    window.addEventListener("themechange", () => { readColor(); if (reduceMotion) draw(); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));

    readColor(); resize();
    reduceMotion ? draw() : play();
  })();

  /* ---------- Contact form ---------- */
  (function form() {
    const f = $("#contactForm");
    if (!f) return;
    const note = $("#formNote");
    const EMAIL_TO = "jivagnanavel007@gmail.com";
    const rules = {
      name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email."),
      message: (v) => (v.trim().length < 10 ? "Message should be at least 10 characters." : ""),
    };
    function check(input) {
      const msg = rules[input.name](input.value);
      const field = input.closest(".field");
      field.classList.toggle("invalid", !!msg);
      $(".err", field).textContent = msg;
      return !msg;
    }
    $$("input, textarea", f).forEach((i) => {
      i.addEventListener("blur", () => check(i));
      i.addEventListener("input", () => { if (i.closest(".field").classList.contains("invalid")) check(i); });
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = $$("input, textarea", f).map(check).every(Boolean);
      if (!ok) { note.style.color = "#ef4444"; note.textContent = "Please fix the highlighted fields."; return; }
      const data = new FormData(f);
      const subject = encodeURIComponent("Portfolio enquiry from " + data.get("name"));
      const body = encodeURIComponent(data.get("message") + "\n\n— " + data.get("name") + " (" + data.get("email") + ")");
      /* Opens the visitor's email app with the message filled in.
         To send without an email app, connect a service such as Formspree or EmailJS here. */
      window.location.href = "mailto:" + EMAIL_TO + "?subject=" + subject + "&body=" + body;
      note.style.color = "";
      note.textContent = "Thanks! Your email app should open with the message ready to send.";
      f.reset();
      $$(".field", f).forEach((x) => x.classList.remove("invalid"));
    });
  })();

  /* ---------- Resume viewer (home): built on first open, image warmed on hover ---------- */
  (function resume() {
    const btn = $("#resumeBtn");
    if (!btn) return;
    let m = null;
    const warm = () => { const i = new Image(); i.src = "resume-preview.jpg"; btn.removeEventListener("pointerenter", warm); };
    btn.addEventListener("pointerenter", warm);

    function build() {
      m = document.createElement("div");
      m.className = "resume-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.setAttribute("aria-label", "Resume");
      m.innerHTML =
        '<div class="rm-bar"><strong>Resume · Jivagnanavel R. A.</strong><span>' +
        '<a class="btn primary rm-dl" href="resume.pdf" download="Jivagnanavel-Resume.pdf"><span>Download PDF</span>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg></a>' +
        '<button class="rm-close" aria-label="Close">&times;</button></span></div>' +
        '<div class="rm-body"><img src="resume-preview.jpg" alt="Resume of Jivagnanavel R. A., UI and UX Designer" decoding="async"></div>';
      document.body.appendChild(m);
      m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".rm-close") || e.target.classList.contains("rm-body")) close(); });
    }
    const open = (e) => {
      e.preventDefault();
      if (!m) build();
      requestAnimationFrame(() => m.classList.add("open"));
      document.body.style.overflow = "hidden";
    };
    const close = () => { if (m) m.classList.remove("open"); document.body.style.overflow = ""; };
    btn.addEventListener("click", open);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  })();

  /* ---------- Footer year ---------- */
  const yr = $("#year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
