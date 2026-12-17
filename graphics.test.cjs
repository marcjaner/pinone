const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const code = ["lessons", "figures"]
  .map((n) => fs.readFileSync(__dirname + "/" + n + ".js", "utf8"))
  .join("\n");
const { lessons, controls, draw, response } = Function(
  code + ";return {lessons,controls,draw,response}",
)();
test("Lesson identifiers stay unique", () =>
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length));
for (const l of lessons)
  test(l.title, () => {
    const fields = controls[l.figure] || [];
    function visit(i, values) {
      if (i === fields.length) {
        const html = draw(l.figure, values);
        assert.match(html, /<svg role="img" aria-label="[^"]+"/);
        assert.doesNotMatch(html, /undefined|NaN|Infinity/);
        return;
      }
      const [, min, max, step] = fields[i];
      for (let x = min; x <= max; x += step) visit(i + 1, [...values, x]);
    }
    visit(0, []);
  });
test("Charge conservation and branch currents", () => {
  for (let n = 0; n <= 5; n++) {
    const html = draw("transfer", [n]);
    assert.equal(
      (html.match(/<circle r="9" fill="currentColor"/g) || []).length,
      10,
    );
    assert.equal((html.match(/translate\(234px/g) || []).length, n);
  }
  assert.match(draw("parallel", [1, 2]), /Total = 9 mA/);
  assert.match(draw("divider", [1, 2]), /2 mA · Vₒ = 4 V/);
  assert.match(draw("rc", [10, 10]), /100 ms/);
});
test("Workbench models", () => {
  assert.match(draw("board", [5]), /F through J/);
  for (let i = 0; i < 3; i++) {
    assert.match(
      draw("branches", [i]),
      new RegExp("Meter = " + [9, 6, 3][i] + " mA"),
    );
    assert.match(
      draw("faultPath", [i]),
      new RegExp("reads " + [3, 0, 6][i] + " V"),
    );
    for (let j = 0; j < 3; j++)
      assert.match(
        draw("probes", [i, j]),
        new RegExp("reads " + 3 * (j - i) + " V"),
      );
  }
  assert.match(draw("scopeTrace", [0.5]), /500 Hz/);
});
test("Signals and cutoff", () => {
  assert.match(draw("periodWave", [500]), /Period = 2 ms/);
  assert.match(draw("phaseWave", [90]), /Delay = 0.5 ms/);
  assert.match(draw("offsetWave", [2]), /Range = 1 to 3 V/);
  assert.match(draw("reactanceCurve", [100]), /1591.549 Ω/);
  const { gain, lag } = response(1000 / (2 * Math.PI));
  assert.ok(Math.abs(gain - Math.SQRT1_2) < 1e-9);
  assert.ok(Math.abs(lag - Math.PI / 4) < 1e-9);
});

test("Every lesson model responds to every control", () => {
  for (const { figure } of lessons) {
    const fields = controls[figure];
    const initial = fields.map((f) => f[4]);
    fields.forEach(([, min, max], i) => {
      assert.ok(initial[i] >= min && initial[i] <= max, figure);
      const at = (v) =>
        draw(
          figure,
          initial.map((value, j) => (j === i ? v : value)),
        );
      assert.notEqual(at(min), at(max), figure);
    });
  }
});
test("Average current scales inversely with the interval", () => {
  for (let t = 1; t <= 6; t++)
    assert.ok(draw("flow", [t]).includes(`6 C / ${t} s = ${6 / t} A`));
});
test("Every junction split conserves current", () => {
  for (let upper = 0; upper <= 5; upper++) {
    assert.ok(
      draw("junction", [upper]).includes(
        `5 mA = ${upper} mA + ${5 - upper} mA`,
      ),
    );
  }
});
test("Both endpoints of a 5% tolerance band are included", () => {
  for (const [ohms, expected] of [
    [945, false],
    [950, true],
    [1000, true],
    [1050, true],
    [1055, false],
  ]) {
    assert.ok(
      draw("bands", [ohms]).includes(
        expected ? "Within tolerance" : "Outside tolerance",
      ),
    );
  }
});
test("Capacitor plates carry equal and opposite charges", () => {
  for (const volts of [0, 1, 3, 5]) {
    const html = draw("plates", [volts]);
    assert.ok(html.includes(`10 µF × ${volts} V = ${10 * volts} µC`));
    for (const fill of ["currentColor", "white"]) {
      assert.equal(
        html.split(`<circle r="9" fill="${fill}"`).length - 1,
        volts,
      );
    }
  }
});
test("An ideal 10 mH inductor has constant slope for each voltage", () => {
  for (const volts of [0, 0.25, 1, 2]) {
    const delta = (volts * 0.001) / 0.01;
    assert.ok(
      draw("ramp", [volts]).includes(
        `ΔI = ${Math.round(delta * 1000)} mA in 1 ms`,
      ),
    );
  }
});
test("Voltage order, resistor loops and square-law heating", () => {
  assert.match(draw("potential", [3, 3]), /A − B = 0 V/);
  assert.match(draw("potential", [2, 6]), /A − B = -4 V/);
  assert.match(draw("ohm", [3, 1]), /I = 3 mA/);
  assert.match(draw("series", [1, 2]), /2 mA · R = 3 kΩ/);
  assert.match(draw("power", [2, 100]), /P = 40 mW/);
  assert.match(draw("power", [4, 100]), /P = 160 mW/);
  assert.match(draw("led", [600]), /I ≈ 5 mA/);
  assert.match(draw("switch", [0]), /Open · 0 mA/);
  assert.match(draw("switch", [1]), /Closed · 3 mA/);
});
