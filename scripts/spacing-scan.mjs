// Lists Tailwind spacing classes that the Viola theme doesn't define (they silently produce no CSS).
// The theme has steps 0, 1–6, 8, 12, px, icon, icon-lg, control, control-lg. Use px values otherwise: h-[40px].
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const OK = new Set(["0", "1", "2", "3", "4", "5", "6", "8", "12", "px", "full", "auto", "screen", "dvh", "svh", "fit", "min", "max", "icon", "icon-lg", "control", "control-lg"]);
const re = /(?<![\w\[-])-?(?:[a-z]+:)*-?(p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y|w|h|size|min-w|min-h|top|left|right|bottom|inset|inset-x|inset-y|translate-x|translate-y|scroll-mt|scroll-pt)-([0-9]+(?:\.[0-9]+)?|[a-z-]+)(?![\w\[\/-])/g;
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === "node_modules" || f.startsWith(".")) continue; statSync(p).isDirectory() ? walk(p) : /\.(tsx|ts)$/.test(f) && files.push(p); } };
["app", "components", "starter", "lib"].forEach(walk);
let n = 0;
for (const f of files) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/className=\{?["`'][^"`']*["`']|cn\([^)]*\)/g)) {
      for (const c of m[0].matchAll(re)) {
        const v = c[2];
        if (/^[0-9.]+$/.test(v) && !OK.has(v)) { n++; console.log(`${f}:${i + 1}  ${c[0]}`); }
      }
    }
  });
}
console.log(n ? `\n${n} class(es) produce no CSS` : "No off-scale spacing classes.");
process.exit(n ? 1 : 0);
