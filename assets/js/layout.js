/* Shared chrome (header/footer) injected per page.
   Keeps seven static pages free of duplicated navigation markup while
   remaining a no-build, GitHub-Pages-compatible setup. Links are resolved
   relative to each page through <body data-root="...">. */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "";
  var here = location.pathname.split("/").filter(Boolean).pop() || "index.html";

  var links = [
    ["Work", root + "index.html#work"],
    ["About", root + "about.html"],
    ["Contact", root + "index.html#contact"],
    ["CV", null]
  ];

  var headerHTML =
    '<header class="site-header"><div class="shell header-inner">' +
    '<a class="brand" href="' + root + 'index.html">MALEK<span>/</span>MRAD</a>' +
    '<button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>' +
    '<nav class="site-nav" id="site-nav" aria-label="Primary">';

  links.forEach(function (l) {
    if (l[0] === "CV") {
      headerHTML += '<a class="nav-cta" href="' + root + 'assets/docs/cv-malek-mrad.pdf" download>CV</a>';
    } else {
      var current = "";
      if (l[1].indexOf(here) !== -1 && l[1].indexOf("#") === -1) current = ' aria-current="page"';
      if (here === "index.html" && l[1] === root + "index.html#work") current = ' aria-current="page"';
      headerHTML += '<a href="' + l[1] + '"' + current + ">" + l[0] + "</a>";
    }
  });
  headerHTML += "</nav></div></header>";

  var footerHTML =
    '<footer class="site-footer"><div class="shell footer-inner">' +
    "<div class=\"col\"><span>© <span data-year></span> Malek Mrad</span>" +
    '<span>Tunisia · Engineering portfolio</span></div>' +
    '<div class="col">' +
    '<a href="https://github.com/malekmrad" rel="me noopener">GitHub</a>' +
    '<a href="https://linkedin.com/in/malekmrad" rel="me noopener">LinkedIn</a>' +
    '<a href="https://parto.tn/" rel="noopener">Parto.tn</a>' +
    '<a href="' + root + 'assets/docs/cv-malek-mrad.pdf" download>CV (PDF)</a>' +
    "</div></div></footer>";

  var mountHeader = document.querySelector("[data-header]");
  var mountFooter = document.querySelector("[data-footer]");
  if (mountHeader) mountHeader.outerHTML = headerHTML;
  if (mountFooter) mountFooter.outerHTML = footerHTML;
})();
