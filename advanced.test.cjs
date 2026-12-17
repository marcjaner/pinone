const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const code = [
  "lessons",
  "advanced",
  "advanced-sources",
  "figures",
  "advanced-figures",
]
  .map((name) => fs.readFileSync(__dirname + "/" + name + ".js", "utf8"))
  .join("\n");
const { chapters, lessons, sources, controls, drawAdvanced, latchStates } =
  Function(
    "const sources={};" +
      code +
      ";return {chapters,lessons,sources,controls,drawAdvanced,latchStates}",
  )();

test("Each advanced lesson has a derivation and a resolvable source", () => {
  assert.equal(chapters.length, 8);
  assert.equal(lessons.length, 40);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 40);
  for (const lesson of lessons.slice(25)) {
    assert.ok(lesson.derivation && lesson.refs.definition.length);
    for (const [field, ids] of Object.entries(lesson.refs)) {
      assert.ok(lesson[field]);
      for (const id of ids)
        assert.equal(new URL(sources[id].url).protocol, "https:");
    }
  }
});

test("Every control setting gives a labelled diagram", () => {
  for (const lesson of lessons.slice(25)) {
    const kind = lesson.figure;
    const ranges = controls[kind].map(([, min, max, step]) =>
      Array.from(
        { length: 1 + Math.round((max - min) / step) },
        (_, i) => min + i * step,
      ),
    );
    for (const a of ranges[0])
      for (const b of ranges[1] || [0]) {
        const html = drawAdvanced(kind, [a, b]);
        assert.match(html, /<svg role="img" aria-label="[^"]+"/);
        assert.doesNotMatch(html, /undefined|NaN|Infinity/);
      }
  }
});
test("Semiconductor models", () => {
  for (let n = 0; n < 5; n++) {
    const html = drawAdvanced("holeSteps", [n]);
    assert.ok(html.includes("Hole at site " + (n + 1)));
    assert.equal(
      (html.match(/<circle r="9" fill="currentColor"/g) || []).length,
      8,
    );
  }
  const width = (mode) =>
    Number(drawAdvanced("pnBias", [mode]).match(/<rect [^>]+width="(\d+)"/)[1]);
  assert.ok(width(0) > width(1) && width(1) > width(2));
  assert.match(drawAdvanced("diodeDrop", [0.5]), /Current = 0 mA/);
  assert.match(drawAdvanced("diodeDrop", [3]), /Current = 2.3 mA/);
  assert.match(drawAdvanced("npnCurrents", [20, 100]), /2.02 mA/);
  assert.match(drawAdvanced("fetPull", [3]), /Closed · 3 mA/);
  assert.match(drawAdvanced("fetPull", [0]), /Open · 0 mA/);
});
test("Analog models", () => {
  assert.match(drawAdvanced("ampSignal", [4]), /peak = 2 V/);
  assert.match(drawAdvanced("ampLimit", [1.5]), /peak = 3 V/);
  assert.match(drawAdvanced("ampLimit", [0.5]), /peak = 1.5 V/);
  assert.match(drawAdvanced("ampBuffer", [2]), /Load current = 1 mA/);
  assert.match(drawAdvanced("ampPositive", [3]), /Gain = 4 · Output = 2 V/);
  assert.match(
    drawAdvanced("ampNegative", [0.5, 3]),
    /Gain = -3 · Output = -1.5 V/,
  );
});
test("Digital models", () => {
  for (let n = 0; n < 16; n++)
    assert.ok(
      drawAdvanced("binaryPlaces", [n]).includes(
        n.toString(2).padStart(4, "0"),
      ),
    );
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++) {
      assert.ok(
        drawAdvanced("logicPair", [a, b]).includes(
          "AND = " + a * b + " · OR = " + Math.max(a, b),
        ),
      );
      assert.ok(
        drawAdvanced("logicXor", [a, b]).includes("XOR = " + Math.abs(a - b)),
      );
      assert.ok(
        drawAdvanced("logicSum", [a, b]).includes(
          "= " + (a + b).toString(2).padStart(2, "0") + "₂",
        ),
      );
    }
  assert.deepEqual(latchStates()[2], [0, 1, 1, 1, 0, 1, 1, 1]);
});
