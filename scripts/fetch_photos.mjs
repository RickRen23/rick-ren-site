import fs from "node:fs/promises";
import path from "node:path";

const API = "https://commons.wikimedia.org/w/api.php";
const UA = "RickRenSite/0.1 (local static build; contact: hello@rickren.example)";
const OUT = path.resolve("public/images/photos");
const RAW = path.resolve(".tmp/photos");
const META = path.resolve("scripts/photo-credits.json");

const queries = [
  { key: "aurora", search: "aurora borealis Norway coast" },
  { key: "stars", search: "Milky Way Atacama desert" },
  { key: "moon", search: "full moon night sky" },
  { key: "sea", search: "North Atlantic ocean dusk" },
  { key: "mountain", search: "Lofoten mountains winter" },
  { key: "snow", search: "Lapland snow forest winter" },
];

const allowed = /^(CC0|Public domain|CC BY(-SA)? [0-9]\.[0-9])/i;

async function api(params) {
  const url = new URL(API);
  for (const [key, value] of Object.entries({ format: "json", origin: "*", ...params })) {
    url.searchParams.set(key, value);
  }
  const response = await fetch(url, { headers: { "User-Agent": UA } });
  if (!response.ok) throw new Error(`Commons API ${response.status} for ${params.gsrsearch}`);
  return response.json();
}

function stripHtml(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function pickPage(pages) {
  const list = Object.values(pages ?? {}).sort(
    (a, b) => (a.index ?? 999) - (b.index ?? 999),
  );
  for (const page of list) {
    const info = page.imageinfo?.[0];
    if (!info) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(info.mime ?? "")) continue;
    if ((info.width ?? 0) < 1200) continue;
    const title = page.title ?? "";
    if (/\b(map|diagram|chart|logo|drawing|painting|poster|cover|sign|icon)\b/i.test(title)) continue;
    const license = info.extmetadata?.LicenseShortName?.value ?? "";
    if (!allowed.test(license)) continue;
    return { page, info, license };
  }
  return null;
}

await fs.mkdir(OUT, { recursive: true });
await fs.mkdir(RAW, { recursive: true });

const credits = [];
for (const query of queries) {
  const json = await api({
    action: "query",
    generator: "search",
    gsrsearch: `${query.search} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "30",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1800",
  });
  const picked = pickPage(json.query?.pages);
  if (!picked) throw new Error(`No suitable Commons image for ${query.key}`);

  const { page, info, license } = picked;
  const md = info.extmetadata ?? {};
  const sourceUrl = info.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`;
  const artist = stripHtml(md.Artist?.value) || stripHtml(md.Credit?.value) || "Wikimedia Commons contributor";
  const ext = (info.thumburl?.match(/\.(jpe?g|png|webp)(?:$|\?)/i)?.[1] ?? "jpg").toLowerCase();
  const rawPath = path.join(RAW, `${query.key}.${ext}`);
  const image = await fetch(info.thumburl, { headers: { "User-Agent": UA } });
  if (!image.ok) throw new Error(`Image download ${image.status} for ${query.key}`);
  await fs.writeFile(rawPath, Buffer.from(await image.arrayBuffer()));

  credits.push({
    key: query.key,
    title: page.title,
    artist,
    license,
    licenseUrl: md.LicenseUrl?.value ?? "",
    sourceUrl,
    rawPath,
    sourceWidth: info.thumbwidth ?? info.width,
    sourceHeight: info.thumbheight ?? info.height,
  });
  console.log(`${query.key}: ${page.title} — ${license} — ${artist}`);
}

await fs.writeFile(META, `${JSON.stringify(credits, null, 2)}\n`, "utf8");
console.log(`\nWrote ${META}`);
