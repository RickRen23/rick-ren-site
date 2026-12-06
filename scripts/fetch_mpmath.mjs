// Fetch the pure-Python mpmath wheel without pip's temp-directory extraction.
// Usage: node scripts/fetch_mpmath.mjs && Expand-Archive .tmp/mpmath.zip .pydeps
import { writeFileSync, mkdirSync } from "node:fs";

const response = await fetch("https://pypi.org/pypi/mpmath/json");
if (!response.ok) throw new Error(`PyPI metadata: ${response.status}`);
const metadata = await response.json();
const wheel = metadata.urls.find((item) => item.filename.endsWith(".whl"));
if (!wheel) throw new Error("No wheel found for mpmath");

const download = await fetch(wheel.url);
if (!download.ok) throw new Error(`Wheel download: ${download.status}`);
const bytes = Buffer.from(await download.arrayBuffer());
mkdirSync(".tmp", { recursive: true });
writeFileSync(".tmp/mpmath.zip", bytes);
console.log(`saved .tmp/mpmath.zip (${bytes.length} bytes) from ${wheel.filename}`);
