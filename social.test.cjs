const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { pages, metadata } = require("./scripts/social.cjs");

test("Every share page has a distinct 1200 × 630 PNG and matching Open Graph and X tags", () => {
  const origin = "https://pinone.netlify.app";
  for (const field of ["path", "key", "hash"])
    assert.equal(new Set(pages.map(page => page[field])).size, pages.length);
  for (const page of pages) {
    const file = "/files/social/" + page.key + ".png";
    const png = fs.readFileSync(__dirname + file);
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
    assert.ok(png.length < 5000000);
    if (page.chapter) assert.match(page.description, /\?$/);
    const html = metadata(page, origin);
    assert.ok(html.includes(`property="og:url" content="${origin + page.path}"`));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    for (const tag of ["og:image", "twitter:image"])
      assert.ok(html.includes(`"${tag}" content="${origin + file}"`));
  }
});

test("Deep links, legacy fragments and history retain the correct sharing path", () => {
  const routes = Object.fromEntries(pages.filter(p => p.hash).map(p => [p.hash,p.path]));
  const location = {pathname: "/learn/charge/", search: "?via=test", hash: ""};
  const events = {};
  const history = {
    replaceState(_, unused, url) {
      const next = new URL(url, "https://example.com");
      location.pathname = next.pathname;
      location.hash = next.hash;
      assert.equal(next.search, location.search);
    },
  };
  const window = {
    addEventListener(type, fn) { events[type] = fn; },
    dispatchEvent(event) { events[event.type](); },
  };
  const install = Function("window", "location", "history", "document", "MutationObserver", "HashChangeEvent",
    fs.readFileSync(__dirname + "/scripts/routes.js","utf8") + ";return installRoutes");
  install(window, location, history, {}, class { observe() {} }, Event)(routes, "#charge");
  assert.equal(location.hash, "#charge");
  for (const [hash, path] of [
    ["#charge/at-abc", "/learn/charge/"],
    ["#parts/led", "/hardware/led/"],
    ["#hardware/uno/pinout", "/hardware/uno/"],
    ["#devkit/J2-1", "/hardware/devkit/"],
    ["#led/experiment", "/learn/led/"],
    ["#concepts/current", "/"],
    ["#constructor", "/"],
  ]) {
    location.hash = hash;
    events.hashchange();
    assert.equal(location.pathname,path);
    assert.equal(location.hash,hash);
  }
  location.pathname = "/learn/charge/";
  location.hash = "#charge";
  let restored = false;
  window.dispatchEvent = event => { restored = event.type === "hashchange"; };
  events.popstate();
  assert.ok(restored);
});
