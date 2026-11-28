import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import baseline from "./architecture.baseline.json";

const SRC = path.resolve(__dirname);

const FORBIDDEN: Record<string, Set<string>> = {
  core: new Set(["adapters", "features", "hooks", "lib", "app", "shared", "data"]),
  ports: new Set(["adapters", "features", "hooks", "lib", "app", "shared", "data", "core"]),
  shared: new Set(["features", "adapters"]),
  features: new Set(["adapters"]),
  hooks: new Set(["adapters"]),
  data: new Set(["features", "adapters", "hooks", "lib", "shared", "app", "core"]),
};

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(p);
  }
  return out;
}

function layerOf(rel: string): string {
  return rel.split("/")[0];
}

function scan(): string[] {
  const violations: string[] = [];
  for (const file of walk(SRC)) {
    const rel = path.relative(SRC, file).replace(/\\/g, "/");
    if (rel === "architecture.baseline.json") continue;
    const lines = fs.readFileSync(file, "utf8").split(/\n/);
    lines.forEach((line, idx) => {
      if (/\bimport\s+type\b/.test(line)) return;
      const m = line.match(/from\s+['"](@\/[^'"]+)['"]/);
      if (!m) return;
      const spec = m[1];
      const srcLayer = layerOf(rel);
      const target = spec.replace("@/", "").split("/")[0];
      let crossFeature = false;
      if (srcLayer === "features") {
        const srcFeature = rel.split("/")[1];
        const m2 = spec.match(/^@\/features\/([^/]+)\/(.+)$/);
        if (m2 && m2[1] !== srcFeature) {
          const seg = m2[2];
          if (seg !== "index" && !seg.startsWith("index.")) crossFeature = true;
        }
      }
      let bad = false;
      if (FORBIDDEN[srcLayer]?.has(target)) bad = true;
      if (crossFeature) bad = true;
      if (bad) violations.push(`${rel}:${idx + 1} -> ${spec}`);
    });
  }
  return violations.sort();
}

describe("architecture boundaries", () => {
  it("does not introduce new layer violations beyond the baseline", () => {
    const current = scan();
    const allowed = new Set(baseline as string[]);
    const newViolations = current.filter((v) => !allowed.has(v));
    expect(newViolations, `New architectural violations:\n${newViolations.join("\n")}`).toEqual([]);
  });
});
