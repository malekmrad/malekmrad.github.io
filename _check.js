const fs = require("fs");
const files = ["index.html","about.html","404.html","projects/orbit.html","projects/qisma.html","projects/parto.html","projects/sentinel.html","projects/soc-lab.html"];
let bad = 0;
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  const tags = ["section","div","figure","figcaption","aside","ul","dl","article","nav","header","main","a","p","h1","h2","h3","span","button"];
  const report = [];
  for (const t of tags) {
    const open = (s.match(new RegExp("<" + t + "[\\s>]", "g")) || []).length;
    const close = (s.match(new RegExp("</" + t + ">", "g")) || []).length;
    if (open !== close) { report.push(t + " " + open + "/" + close); bad++; }
  }
  console.log(f, report.length ? "MISMATCH: " + report.join(", ") : "balanced");
}
// internal link targets
const path = require("path");
for (const f of files) {
  const base = path.dirname(f);
  const s = fs.readFileSync(f, "utf8");
  const refs = [...s.matchAll(/(?:href|src)="([^"#]+?)(?:#[^"]*)?"/g)].map(m => m[1]).filter(r => r && !/^(https?:|mailto:)/.test(r) && r !== "");
  const missing = refs.filter(r => { const target = path.join(base, r); return !fs.existsSync(target); });
  const uniq = [...new Set(missing)];
  if (uniq.length) console.log("MISSING in " + f + ":", uniq.join(" | "));
}
process.exit(bad ? 1 : 0);
