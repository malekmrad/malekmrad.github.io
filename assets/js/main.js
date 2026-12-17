/* Portfolio runtime — nav, scroll progress, hero stagger, spotlight cards,
   screenshot slots, lightbox. Vanilla JS only. */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- mobile navigation ---- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-locked", open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-locked");
      }
    });
  }

  /* ---- scroll progress bar ---- */
  var bar = document.querySelector(".scroll-progress");
  if (bar) {
    var updateBar = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    };
    updateBar();
    window.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
  }

  /* ---- footer year ---- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---- scroll reveal (project cards, capability cards, section heads) ---- */
  var revealables = document.querySelectorAll("[data-reveal], .reveal");
  if (revealables.length && "IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in-view"); el.classList.add("visible"); });
  }

  /* ---- spotlight mouse-follow sheen on cards ---- */
  if (!reduced && window.matchMedia && window.matchMedia("(hover:hover)").matches) {
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest(".work-row, .cap, .hero-meta, .case-facts, .arch-notes");
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", ((e.clientX - r.left) / r.width * 100).toFixed(2) + "%");
      card.style.setProperty("--mouse-y", ((e.clientY - r.top) / r.height * 100).toFixed(2) + "%");
    }, { passive: true });
  }

  /* ---- screenshot slots ---- */
  function activate(fig, img) {
    var frame = fig.querySelector(".shot__frame");
    var hit = fig.querySelector(".shot__hit");
    var ph = fig.querySelector(".shot__ph");
    if (ph) ph.remove();
    var note = fig.querySelector(".shot__phnote");
    if (note) note.remove();
    img.className = "shot__img";
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
    img.alt = fig.getAttribute("data-alt") || fig.getAttribute("data-caption") || "";
    frame.appendChild(img);
    fig.classList.add("is-loaded");
    if (hit) { hit.setAttribute("tabindex", "0"); hit.setAttribute("aria-disabled", "false"); }
  }
  document.querySelectorAll(".shot[data-src]").forEach(function (fig) {
    var probe = new Image();
    probe.onload = function () { activate(fig, probe); };
    probe.src = fig.getAttribute("data-src");
  });

  /* ---- lightbox ---- */
  var box = null, current = [], index = -1;

  function collect(root) {
    return Array.prototype.slice.call(root.querySelectorAll(".shot.is-loaded .shot__hit"));
  }
  function render() {
    var hit = current[index];
    var fig = hit.closest(".shot");
    var img = fig.querySelector(".shot__img");
    box.querySelector("img").src = img.currentSrc || img.src;
    box.querySelector("img").alt = img.alt;
    box.querySelector(".lb-caption").textContent = fig.getAttribute("data-caption") || "";
    box.querySelector(".lb-count").textContent = (index + 1) + " / " + current.length;
  }
  function move(delta) {
    if (!current.length) return;
    index = (index + delta + current.length) % current.length;
    render();
  }
  function close() {
    if (!box) return;
    var last = current[index];
    box.classList.remove("is-open");
    document.body.classList.remove("nav-locked");
    box.addEventListener("transitionend", function () { box.remove(); box = null; });
    if (last) try { last.focus(); } catch (e) {}
  }
  function open(fig) {
    var root = fig.closest("[data-gallery-root]") || document;
    current = collect(root);
    if (!current.length) return;
    var hit = fig.querySelector(".shot__hit");
    index = Math.max(0, current.indexOf(hit));
    box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Screenshot viewer");
    box.innerHTML =
      '<button class="lb-close" aria-label="Close viewer">Close ×</button>' +
      '<div class="lb-stage"><img alt=""></div>' +
      '<p class="lb-caption"></p>' +
      '<button class="lb-prev" aria-label="Previous screenshot">←</button>' +
      '<button class="lb-next" aria-label="Next screenshot">→</button>' +
      '<p class="lb-count mono"></p>';
    document.body.appendChild(box);
    document.body.classList.add("nav-locked");
    box.querySelector(".lb-close").addEventListener("click", close);
    box.querySelector(".lb-prev").addEventListener("click", function () { move(-1); });
    box.querySelector(".lb-next").addEventListener("click", function () { move(1); });
    box.querySelector(".lb-stage").addEventListener("click", close);
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    });
    requestAnimationFrame(function () { box.classList.add("is-open"); render(); box.querySelector(".lb-close").focus(); });
  }
  document.addEventListener("click", function (e) {
    var hit = e.target.closest(".shot__hit");
    if (!hit || hit.getAttribute("aria-disabled") === "true") return;
    open(hit.closest(".shot"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var hit = e.target.closest ? e.target.closest(".shot__hit") : null;
    if (!hit || hit.getAttribute("aria-disabled") === "true") return;
    e.preventDefault();
    open(hit.closest(".shot"));
  });

  /* ---- hero/work preview images: graceful fallback ---- */
  document.querySelectorAll("img[data-slot]").forEach(function (img) {
    img.addEventListener("error", function () {
      if (img.dataset.guarded) return;
      img.dataset.guarded = "1";
      var ph = document.createElement("div");
      ph.className = "ph";
      ph.textContent = img.getAttribute("data-slot");
      ph.setAttribute("role", "img");
      ph.setAttribute("aria-label", "Screenshot pending: " + img.getAttribute("data-slot"));
      img.replaceWith(ph);
    });
  });
})();
