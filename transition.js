/* =========================================================
   Page transition — loaded in <head> on every page.
   Leaving: two curved panels sweep up (transform only, GPU).
   Arriving: the panels lift away. The next page is prefetched
   on hover / touch so it is already cached when the curtain closes.
   ========================================================= */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var LEAVE_MS = 1250;
  var labels = {
    index: "Home", about: "About me", skills: "Skills", "ai-design": "AI x Design", projects: "Projects", contact: "Contact",
    starbucks: "Starbucks Campaign", bigthree: "Big Three", boat: "boAt Campaign", travel: "Tourist Travel"
  };
  var reduce = false;
  try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function setLabel(text) {
    try { root.style.setProperty("--pt-label", JSON.stringify(text || "")); } catch (e) {}
  }

  /* ---- Arriving on a page ---- */
  var arrivedByTransition = false, navType = "", seen = false;
  try { arrivedByTransition = sessionStorage.getItem("pt") === "1"; } catch (e) {}
  try { seen = sessionStorage.getItem("seen") === "1"; } catch (e) {}
  try { navType = (performance.getEntriesByType("navigation")[0] || {}).type || ""; } catch (e) {}

  if (arrivedByTransition) {
    try { sessionStorage.removeItem("pt"); setLabel(sessionStorage.getItem("pt-label") || ""); } catch (e) {}
    root.classList.add("pt-in");
    setTimeout(function () { root.classList.remove("pt-in"); }, 2300);
  }
  // The MIKEY loader plays once per visit: skip it when moving inside the site, on back/forward, or on a repeat visit.
  if (arrivedByTransition || navType === "back_forward" || seen) root.classList.add("skip-loader");

  window.addEventListener("pageshow", function (e) {
    if (e.persisted) root.classList.remove("pt-leaving", "pt-in");
  });

  /* ---- Prefetch internal pages as soon as the visitor shows intent ---- */
  var prefetched = {};
  function prefetch(a) {
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin || !/\.html?$/i.test(u.pathname) || prefetched[u.href] || u.href === location.href) return;
    prefetched[u.href] = 1;
    var l = d.createElement("link");
    l.rel = "prefetch"; l.href = u.href; l.as = "document";
    d.head.appendChild(l);
  }
  function intent(e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (a) prefetch(a);
  }
  d.addEventListener("pointerover", intent, { passive: true });
  d.addEventListener("touchstart", intent, { passive: true });

  /* ---- Leaving a page ---- */
  var leaving = false;
  d.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;

    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || !/\.html?$/i.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    if (reduce) return;

    e.preventDefault();
    if (leaving) return;
    leaving = true;

    var file = u.pathname.split("/").pop().replace(/\.html?$/i, "");
    var label = labels[file] || "";
    setLabel(label);
    try { sessionStorage.setItem("pt", "1"); sessionStorage.setItem("pt-label", label); } catch (err) {}
    root.classList.add("pt-leaving");
    setTimeout(function () { location.href = u.href; }, LEAVE_MS);
  });
})();
