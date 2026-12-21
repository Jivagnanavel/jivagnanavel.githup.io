JIVAGNANAVEL PORTFOLIO — UPDATED
================================
Open index.html to start. This is now a multi-page site:
- index.html (home)
- about.html
- skills.html
- projects.html
- contact.html
- starbucks.html (dedicated animated project case-study page)

The Starbucks page uses extracted panels from your uploaded PDF and presents the cover, palette, product section visuals and closing slide.

YOUR PROFILE PHOTO:
Add your portrait image to this folder and name it exactly:
profile.png
The hero portrait is designed as an organic circular frame with a layered animated background. Use a portrait-oriented image for best results.

Run locally:
Open index.html in a browser. For best results, use a local static server (for example VS Code Live Server).


LATEST UPDATE
--------------
- Expanded footer across every page with quick navigation, phone, email and LinkedIn links.
- Replaced the previous page redirect with a diagonal curtain transition.
- Reduced the transition to 240ms for quicker navigation.


UPDATE — Big Three, boAt, new transition, MIKEY loader, resume
---------------------------------------------------------------
- bigthree.html  : Big Three anime store case study (6 screens from your PDF, click to enlarge).
- boat.html      : boAt poster case study (uses boat-1.jpg). Add boat-2.jpg, boat-3.jpg ... to show more.
- Project cards on Projects page now show the FIRST PAGE of each project and open its page.
- Page transition: green curtain removed. New two-layer blue/navy curved wipe (transition.js + style.css).
- Loader: the word MIKEY appears letter by letter, M to Y, with no logo or box.
- RESUME: put your resume in this folder named exactly  resume.pdf  — the "Download Resume" button on the home page downloads it.

- About / Skills / Projects / Contact pages use a new layout (pages.css). Content is unchanged; the home page is untouched.
- LinkedIn links everywhere now open your profile.
- boat-cover.jpg is the card picture for boAt (built from boat-1.jpg).


UPDATE — New layouts, smoother performance, Travel project
-----------------------------------------------------------
LAYOUTS (Home page unchanged)
- about.html    : sticky intro + tools on the left, animated vertical timeline on the right.
- skills.html   : numbered ledger rows with animated proficiency meters, tools strip below.
- projects.html : bento gallery. Each project "arrives" with a colour curtain lift, picture settle and text rise.
- contact.html  : big email headline, three contact tiles, centred message form.
- Project pages (starbucks, bigthree, boat, travel): new case-study layout with headline,
  floating cover, info strip and sticky-label sections.
- NEW  travel.html : Tourist Travel Package case study (screens, how it is built, roadmap, palette).
  Screens are travel-home.jpg, travel-about.jpg, travel-contact.jpg, travel-cover.jpg.
  To replace them, run the PHP site and save new screenshots under the same names.

SMOOTHNESS
- Images: Starbucks pictures were 4K / 2.4 MB each; now 1800px / ~350 KB. Site is ~3 MB instead of ~12 MB.
- Removed blur filters and backdrop-filter, and the infinite gradient/text animations that repainted every frame.
- Only transform and opacity animate. Particles run only on Home at 30fps; cursor glow stops when idle.
- Each inner page now contains only its own content (before, every page loaded all sections).
- Page transition is shorter and the next page is prefetched on hover/touch.
- MIKEY loader plays once per visit (first time on Home), then is skipped.

boAt page: only boat-1.jpg is shown. To add more posters, copy a <figure> in boat.html inside the .gallery block.


UPDATE — Animated hero portrait
-------------------------------
- hero-jiva.webp  : your illustrated picture, cut out from its background (transparent).
- hero-figure.css : the hero entrance animation + styling (linked in index.html).
- hero-fx.js      : mouse parallax (desktop only).
Animation, after the MIKEY loader: glow disc spins in -> dashed rings expand -> you are "scanned in"
from the chair upwards with a cyan scan line -> light sweep, floating chips, twinkling sparkles.
The figure floats gently and the layers move with the mouse. Reduced-motion users get the finished picture.
To swap the picture: replace hero-jiva.webp with another transparent cut-out (same file name).


UPDATE — New simple layouts + no lag
------------------------------------
HOME PAGE: same look and hero animation. Only made lighter (see below).
OTHER PAGES (About, Skills, Projects, Contact and the 4 project pages): one new simple, professional
layout built from the home page's background, fonts and blue/cyan colours.
  about.html    : intro card + tools card, then Education / Certificates / Internship / Course cards
  skills.html   : 2x2 skill cards with animated proficiency bar, tools row
  projects.html : clean 2-column project cards (image, type, title, role, link)
  contact.html  : contact details card + message form
  project pages : header, cover, info strip, numbered sections, click-to-enlarge gallery, next project
  Project pages now follow the light/dark theme switch like every other page.

FILES
  base.css        shared (fonts, colours, background, nav, buttons, footer, page transition)
  home.css + hero-figure.css + hero-fx.js   home page only
  inner.css       all other pages
  fonts/          Montserrat + Space Grotesk, now hosted with the site
  (style.css, pages.css, detail.css were replaced by the files above)

WHAT REMOVED THE LAG
- Fonts load from your own folder (before: 3 requests to Google, and text stayed invisible until they arrived).
- Background: 3 big drifting blobs + cursor glow replaced by ONE static layer (same look, no per-frame work).
- Hero: mouse parallax writes transforms directly; the light sweep only exists while it plays (every 8s);
  the halo no longer pulses; all hero animations pause when the hero is off screen.
- Page transition is faster (about 0.35s out, 0.4s in).
- Other pages no longer load home-only code or styles.
Measured in a test browser: home page 36ms -> 17ms per frame (smooth 60fps); every other page steady 60fps.


UPDATE — AI x Design page, heading effect, slower and smoother motion
---------------------------------------------------------------------
- ai-design.html : new page (Gemini, ChatGPT, Claude, DeepSeek, Canva AI, Figma AI with a purpose for each). Edit the text in that file.
- Every heading now wipes in and draws a gradient line under it (base.css "Heading effect", script.js "headingFx").
- Page transition is slower: base.css (ptCover / ptUncover durations) and transition.js (LEAVE_MS).
- Mouse-wheel scrolling now glides (script.js "smoothScroll"; lower EASE = slower glide). Touch and keyboard stay native.


UPDATE — bean-bag portrait, word-rise titles, cursor effects on every page
--------------------------------------------------------------------------
- hero-jiva.webp is now the bean-bag picture (background removed, transparent). Same file name; hero-figure.css aspect updated.
- Page titles (About, Skills, AI x Design, Projects, Contact, project pages) now rise word by word, like the home headline (script.js "splitTitles").
- The particle network and the cursor effects now run on every page: glow that follows the mouse, ring + dot, click waves,
  particles that move away from the cursor (script.js "particles" and "cursorFx", styles at the end of base.css). Mouse only; off on touch and reduced motion.
