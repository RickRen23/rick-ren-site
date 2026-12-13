import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? 4173);
const host = process.argv[4] ?? "127.0.0.1";
// Preview both root builds and GitHub Pages builds from the same command.
const indexFile = path.join(root, "index.html");
const indexHtml = fs.existsSync(indexFile) ? fs.readFileSync(indexFile, "utf8") : "";
const mountPath = indexHtml.match(/(?:src|href)="([^"\s]*)\/_next\//)?.[1] ?? "";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
};

function send(res, status, file, head = false) {
  const type = mime[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
  });
  if (head) {
    res.end();
    return;
  }
  fs.createReadStream(file)
    .on("error", () => {
      res.destroy();
    })
    .pipe(res);
}

const server = http.createServer((req, res) => {
  const head = req.method === "HEAD";
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  } catch {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  if (mountPath && pathname === "/") {
    res.writeHead(302, { Location: `${mountPath}/` });
    res.end();
    return;
  }
  if (mountPath && (pathname === mountPath || pathname.startsWith(`${mountPath}/`))) {
    pathname = pathname.slice(mountPath.length) || "/";
  }
  const relative = pathname.replace(/^\/+/, "");
  let file = path.resolve(root, relative);
  if (pathname.endsWith("/")) file = path.join(file, "index.html");

  const relation = path.relative(root, file);
  if (relation.startsWith("..") || path.isAbsolute(relation)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, "index.html");
  }

  if (!fs.existsSync(file)) {
    const withoutSlash = file.replace(/[\\/]$/, "");
    if (fs.existsSync(`${withoutSlash}.html`)) {
      file = `${withoutSlash}.html`;
    } else if (fs.existsSync(path.join(withoutSlash, "index.html"))) {
      file = path.join(withoutSlash, "index.html");
    }
  }

  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    send(res, 200, file, head);
    return;
  }

  const notFound = path.join(root, "404.html");
  if (fs.existsSync(notFound)) {
    send(res, 404, notFound, head);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}${mountPath}/`);
});
