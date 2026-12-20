// Run from the project root and open the printed URL in a WebGL browser.
const fs = require("node:fs");
const http = require("node:http");
const {pages, data} = require("./social.cjs");
const files = [
  ...data, "files/three/build/three.min", "new-models", "hardware-model", "scripts/guide-models", "scripts/cards",
].map(name => name + ".js");
const assets = new Set([...files, "style.css", "files/source-sans-3-latin-wght-normal.woff2"]);
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css">
<style>.stage{width:800px;height:680px}main{position:absolute;left:-2000px}</style>
<main></main><output></output>
<script>const sources={}, cards=${JSON.stringify(pages)}</script>
${files.map(file => `<script src="/${file}"></script>`).join("")}`;
const pending = new Set(pages.map(page => "/" + page.key));
fs.mkdirSync("files/social", {recursive:true});
const server = http.createServer((req,res) => {
  const file = req.url.slice(1);
  if (req.method === "GET" && !file) return res.end(html);
  if (req.method === "GET" && assets.has(file)) return fs.createReadStream(file).pipe(res);
  if (req.method !== "POST" || req.headers.origin !== origin || !pending.has(req.url))
    return res.writeHead(404).end();
  const chunks = [];
  req.on("data", chunk => chunks.push(chunk));
  req.on("end", () => {
    fs.writeFileSync("files/social/" + file + ".png", Buffer.concat(chunks));
    pending.delete(req.url);
    res.end("OK");
    if (!pending.size) server.close();
  });
});
const origin = "http://127.0.0.1:4189";
server.listen(4189, "127.0.0.1", () => console.log(origin));
