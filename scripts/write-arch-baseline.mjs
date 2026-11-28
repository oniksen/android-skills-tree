import fs from "node:fs";
import path from "node:path";
// Reuse scan logic by importing? Just duplicate minimal.
const src = "D:/projects/android-skills-tree/src";
function walk(d) {
  let r = [];
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) r = r.concat(walk(p));
    else if (/\.(ts|tsx)$/.test(f.name)) r.push(p.replace(/\\/g, "/"));
  }
  return r;
}
const files = walk(src);
const layer = (p) => p.replace(src + "/", "").split("/")[0];
const forbidden = {
  core: new Set(["adapters", "features", "hooks", "lib", "app", "shared", "data"]),
  ports: new Set(["adapters", "features", "hooks", "lib", "app", "shared", "data", "core"]),
  shared: new Set(["features", "adapters"]),
  features: new Set(["adapters"]),
  hooks: new Set(["adapters"]),
  data: new Set(["features", "adapters", "hooks", "lib", "shared", "app", "core"]),
};
const violations = [];
for (const f of files) {
  const lines = fs.readFileSync(f, "utf8").split(/\n/);
  lines.forEach((line, i) => {
    if (/\bimport\s+type\b/.test(line)) return;
    const m = line.match(/from\s+['"](@\/[^'"]+)['"]/);
    if (!m) return;
    const spec = m[1];
    const srcLayer = layer(f);
    const target = spec.replace("@/", "").split("/")[0];
    let crossFeature = false;
    if (srcLayer === "features") {
      const srcFeature = f.replace(src + "/", "").split("/")[1];
      const m2 = spec.match(/^@\/features\/([^/]+)\/(.+)$/);
      if (m2 && m2[1] !== srcFeature) {
        const seg = m2[2];
        if (seg !== "index" && !seg.startsWith("index.")) crossFeature = true;
      }
    }
    let bad = false;
    if (forbidden[srcLayer] && forbidden[srcLayer].has(target)) bad = true;
    if (crossFeature) bad = true;
    if (bad) violations.push(f.replace(src + "/", "") + ":" + (i + 1) + " -> " + spec);
  });
}
const out = "D:/projects/android-skills-tree/src/architecture.baseline.json";
fs.writeFileSync(out, JSON.stringify(violations.sort(), null, 2) + "\n");
console.log("wrote", violations.length);