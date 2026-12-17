// Run after a change to the client. A single release key prevents mixing
// the current HTML with an older router, lesson database or search handler.
const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const index = path.join(__dirname, "index.html");
const html = fs.readFileSync(index, "utf8");
const assets = /((?:src|href)=")([\w-]+\.(?:js|css))(?:\?v=[\w-]+)?"/g;
const hash = crypto.createHash("sha256");
hash.update(html.replace(assets, '$1$2"'));
for (const [, , file] of html.matchAll(assets)) {
  hash.update(fs.readFileSync(path.join(__dirname, file)));
}
hash.update(fs.readFileSync(path.join(__dirname,"semantic-worker.js")));
const release = hash.digest("hex").slice(0,12);
const updated = html.replace(assets, `$1$2?v=${release}"`);
if (process.argv.includes("--check")) {
  if (updated !== html) throw Error("Run node version-assets.cjs after changing the client.");
} else if (updated !== html) fs.writeFileSync(index, updated);
console.log(release);
