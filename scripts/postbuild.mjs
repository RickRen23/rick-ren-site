import fs from "node:fs";
import path from "node:path";

const out = path.resolve("out");
let count = 0;

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const child = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(child);
      continue;
    }
    if (entry.name !== "__PAGE__.txt") continue;

    const parts = path.relative(out, child).split(path.sep);
    const payloadIndex = parts.findIndex((part) => part.startsWith("__next."));
    if (payloadIndex === -1) continue;

    const baseDir = path.join(out, ...parts.slice(0, payloadIndex));
    const aliasName = `${parts.slice(payloadIndex, -1).join(".")}.__PAGE__.txt`;
    const alias = path.join(baseDir, aliasName);

    if (path.resolve(alias) === path.resolve(child)) continue;
    fs.copyFileSync(child, alias);
    count += 1;
  }
}

if (!fs.existsSync(out)) {
  throw new Error("out/ does not exist; run next build first.");
}

walk(out);
console.log(`[postbuild] created ${count} static RSC payload aliases.`);
