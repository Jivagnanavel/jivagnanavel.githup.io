/* Hero figure: mouse parallax (desktop only), periodic light sweep, and pausing when off screen.
   The entrance itself is pure CSS (hero-figure.css).
   Parallax writes each layer's transform directly: no CSS-variable cascade, no style recalc of the subtree. */
(function () {
  "use strict";
  var stage = document.getElementById("heroStage");
  var hero = document.getElementById("home");
  if (!stage || !hero) return;
  var vis = stage.parentNode;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- pause every looping animation while the hero is not on screen ---- */
  var onScreen = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      onScreen = en[0].isIntersecting;
      hero.classList.toggle("is-off", !onScreen);
    }, { threshold: 0 }).observe(hero);
  }

  /* ---- light sweep across the figure: plays for ~1.9s every 8s ---- */
  if (!reduce) {
    var timer = 0;
    var sweep = function () {
      if (!onScreen || document.hidden) return;
      vis.classList.add("sweeping");
      setTimeout(function () { vis.classList.remove("sweeping"); }, 1900);
    };
    var begin = function () {
      if (timer) return;
      setTimeout(sweep, 2500);
      timer = setInterval(sweep, 8000);
    };
    if (vis.classList.contains("in")) begin();
    else new MutationObserver(function (_, mo) {
      if (vis.classList.contains("in")) { mo.disconnect(); begin(); }
    }).observe(vis, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---- mouse parallax ---- */
  if (!fine || reduce) return;
  var layers = [
    { el: stage.querySelector(".l-back"),  kx: -16, ky: -16 },
    { el: stage.querySelector(".l-fig"),   kx: 14,  ky: 8.4 },
    { el: stage.querySelector(".l-fx"),    kx: 30,  ky: 30 },
    { el: stage.querySelector(".l-chips"), kx: 40,  ky: 40 }
  ].filter(function (l) { return l.el; });

  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, box = null;

  function paint() {
    cx += (tx - cx) * 0.085;
    cy += (ty - cy) * 0.085;
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      l.el.style.transform = "translate3d(" + (cx * l.kx).toFixed(2) + "px," + (cy * l.ky).toFixed(2) + "px,0)";
    }
    if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(paint);
    else raf = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(paint); }
  function measure() { box = hero.getBoundingClientRect(); }

  measure();
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("scroll", measure, { passive: true });

  hero.addEventListener("mousemove", function (e) {
    if (!onScreen) return;
    tx = ((e.clientX - box.left) / box.width) * 2 - 1;
    ty = ((e.clientY - box.top) / box.height) * 2 - 1;
    kick();
  }, { passive: true });
  hero.addEventListener("mouseleave", function () { tx = ty = 0; kick(); });
})();
