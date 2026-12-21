/* Project pages: lightbox for gallery images (reveals/year are handled by script.js) */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");

  /* Lightbox for gallery images */
  var imgs = [].slice.call(d.querySelectorAll(".gallery img"));
  if (!imgs.length) return;

  var box = d.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<button class="lb-close" aria-label="Close">&times;</button>' +
    '<button class="lb-nav lb-prev" aria-label="Previous">&#8249;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="lb-nav lb-next" aria-label="Next">&#8250;</button>';
  d.body.appendChild(box);

  var big = box.querySelector("img"), cap = box.querySelector("figcaption"), cur = 0;

  function visible() { return imgs.filter(function (i) { return i.isConnected; }); }
  function show(n) {
    var list = visible();
    if (!list.length) return close();
    cur = (n + list.length) % list.length;
    var im = list[cur], fc = im.parentNode.querySelector("figcaption");
    big.src = im.currentSrc || im.src;
    big.alt = im.alt;
    cap.textContent = fc ? fc.textContent : "";
  }
  function open(n) { show(n); box.classList.add("open"); d.body.style.overflow = "hidden"; }
  function close() { box.classList.remove("open"); d.body.style.overflow = ""; }

  imgs.forEach(function (im) {
    im.style.cursor = "zoom-in";
    im.addEventListener("click", function () { open(visible().indexOf(im)); });
  });
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.classList.contains("lb-close")) close();
    else if (e.target.classList.contains("lb-prev")) show(cur - 1);
    else if (e.target.classList.contains("lb-next")) show(cur + 1);
  });
  d.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });
})();
