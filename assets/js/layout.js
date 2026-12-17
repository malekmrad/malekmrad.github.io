/* Shared chrome injected per page. Links resolved via <body data-root="...">. */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "";
  var here = location.pathname.split("/").filter(Boolean).pop() || "index.html";

  var links = [
    ["Work", root + "index.html#work"],
    ["Capabilities", root + "index.html#capabilities"],
    ["About", root + "about.html"],
    ["Contact", root + "index.html#contact"]
  ];

  var headerHTML =
    '<div class="scroll-progress" aria-hidden="true"></div>' +
    '<header class="site-header"><div class="header-inner">' +
    '<a class="brand" href="' + root + 'index.html">MALEK<span>/</span>MRAD</a>' +
    '<button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>' +
    '<nav class="site-nav" id="site-nav" aria-label="Primary">';

  links.forEach(function (l) {
    var current = "";
    if (l[1].indexOf(here) !== -1 && l[1].indexOf("#") === -1) current = ' aria-current="page"';
    if (here === "index.html" && (l[1] === root + "index.html#work" || l[1] === root + "index.html#capabilities" || l[1] === root + "index.html#contact")) current = ' aria-current="page"';
    headerHTML += '<a href="' + l[1] + '"' + current + ">" + l[0] + "</a>";
  });
  headerHTML += '<a class="nav-cta" href="' + root + 'assets/docs/cv-malek-mrad.pdf" download>Download CV</a>';
  headerHTML += "</nav></div></header>";

  var footerHTML =
    '<footer class="site-footer"><div class="shell footer-inner">' +
    "<div class=\"col\"><span>© <span data-year></span> Malek Mrad</span>" +
    "<span>Tunisia · Engineering portfolio</span></div>" +
    '<div class="col">' +
    '<a href="mailto:malekmrrad@gmail.com">Email</a>' +
    '<a href="https://github.com/malekmrad" rel="me noopener">GitHub</a>' +
    '<a href="https://linkedin.com/in/malekmrad" rel="me noopener">LinkedIn</a>' +
    '<a href="https://parto.tn/" rel="noopener">Parto.tn</a>' +
    "</div></div></footer>";

  var mountHeader = document.querySelector("[data-header]");
  var mountFooter = document.querySelector("[data-footer]");
  if (mountHeader) mountHeader.outerHTML = headerHTML;
  if (mountFooter) mountFooter.outerHTML = footerHTML;
})();
