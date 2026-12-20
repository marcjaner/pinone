const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = (name) => fs.readFileSync(__dirname + "/" + name + ".js", "utf8");
const {
  hardwareGuides,
  guideFigure,
  benchSearch,
  sources,
  lessons,
  benchParts,
} = Function(
  [
    read("citations").split("let openNote")[0],
    ...[
      "core-sources",
      "lessons",
      "advanced",
      "figures",
      "bench-basics",
      "bench-devices",
      "hardware-guides",
      "bench",
    ].map(read),
    "return {hardwareGuides, guideFigure, benchSearch, sources, lessons, benchParts}",
  ].join("\n"),
)();

test("Every hardware guide has a searchable route, diagram, sources and working links", () => {
  const ids = [...benchParts, ...hardwareGuides].map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(hardwareGuides.length, 16);
  for (const p of hardwareGuides) {
    for (const name of [p.title, p.id, ...p.aliases]) {
      assert.ok(benchSearch(name).includes('href="#parts/' + p.id + '"'), name);
    }
    const drawing = guideFigure(p);
    assert.match(drawing, /<svg role="img" aria-label=".+"/);
    assert.doesNotMatch(drawing, /undefined|NaN|Infinity/);
    for (const key of Object.values(p.refs).flat())
      assert.match(sources[key].url, /^https:\/\//);
    for (const id of p.related)
      assert.ok(hardwareGuides.some((q) => q.id === id));
    assert.ok(lessons.some((l) => l.id === p.lesson));
  }
  assert.equal(benchSearch("es"), "");
  assert.equal(benchSearch("PCA9685"), "");
  assert.equal(benchSearch("18650 holder"), "");
});
test("Illustrations preserve contact counts, series totals and conversion direction", () => {
  const item = (id) => hardwareGuides.find((p) => p.id === id);
  assert.equal(
    guideFigure(item("mini-breadboard")).match(/<circle/g).length,
    170,
  );
  assert.equal(guideFigure(item("lu9685")).match(/<path/g).length, 16);
  assert.match(guideFigure(item("xl4015")), /12 V DC.*5 V DC/);
  assert.ok(guideFigure(item("lipo")).includes(2 * 3.7 + " V"));
});
