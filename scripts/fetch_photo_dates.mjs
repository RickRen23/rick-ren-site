import fs from "node:fs/promises";

const META = "scripts/photo-credits.json";
const credits = JSON.parse(await fs.readFile(META, "utf8"));
const UA = "RickRenSite/0.1 (local static build; contact: hello@rickren.example)";

for (const entry of credits) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", entry.title);
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "extmetadata");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  const response = await fetch(url, { headers: { "User-Agent": UA } });
  const data = await response.json();
  const page = Object.values(data.query?.pages ?? {})[0];
  const md = page?.imageinfo?.[0]?.extmetadata ?? {};
  const date = String(md.DateTimeOriginal?.value ?? md.DateTime?.value ?? "").replace(/<[^>]*>/g, "").trim();
  entry.date = date;
  console.log(`${entry.key}: ${date || "(no date)"}`);
}

await fs.writeFile(META, `${JSON.stringify(credits, null, 2)}\n`, "utf8");
