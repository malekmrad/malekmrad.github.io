/* Portfolio runtime: navigation, image-slot resolution, lightbox, reveal. */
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

  /* ---- header state ---- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- footer year ---- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---- reveal on scroll ---- */
  var revealables = document.querySelectorAll("[data-reveal]");
  if (revealables.length && "IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in-view"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---- screenshot slots ----
     Every .shot declares data-src. If the referenced file exists, the
     placeholder is replaced by a lazy-loaded <img> and the slot becomes a
     lightbox trigger. Missing files simply keep their designed placeholder,
     so adding a screenshot later is a pure file-drop. */
  var galleries = [];
  function galleryOf(fig) {
    var root = fig.closest("[data-gallery-root]");
    if (root && galleries.indexOf(root) === -1) galleries.push(root);
    return root;
  }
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
    galleryOf(fig);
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
    var caption = fig.getAttribute("data-caption") || "";
    box.querySelector("img").src = img.currentSrc || img.src;
    box.querySelector("img").alt = img.alt;
    box.querySelector(".lb-caption").textContent = caption;
    box.querySelector(".lb-count").textContent = (index + 1) + " / " + current.length;
    var cap = box.querySelector(".lb-caption");
    var slot = fig.querySelector(".shot__file");
    if (slot && cap) cap.setAttribute("data-file", slot.textContent);
  }
  function move(delta) {
    if (!current.length) return;
    index = (index + delta + current.length) % current.length;
    render();
  }
  function close() {
    if (!box) return;
    box.classList.remove("is-open");
    document.body.classList.remove("nav-locked");
    var last = current[index];
    box.addEventListener("transitionend", function te() {
      box.remove(); box = null; last.removeEventListener ? null : null;
      if (last) try { last.focus(); } catch (e) {}
    }, { once: true });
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
