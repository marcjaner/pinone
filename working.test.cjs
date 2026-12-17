const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { lessons, controls, working, draw, diodeValues, voltageLoop } = Function(
  ["lessons", "advanced", "figures", "advanced-figures", "working"]
    .map((file) => fs.readFileSync(__dirname + "/" + file + ".js", "utf8"))
    .join("\n") +
    ";return {lessons,controls,working,draw,diodeValues,voltageLoop}",
)();
test("Every lesson has a readable equation example for every slider setting", () => {
  for (const { figure } of lessons) {
    function visit(values) {
      const field = controls[figure][values.length];
      if (!field) {
        const line = working(figure, values);
        assert.ok(line, figure);
        assert.doesNotMatch(line, /undefined|NaN|Infinity|\.\d{5}/, figure);
        return;
      }
      const [, min, max, step] = field;
      for (let i = 0; i <= Math.round((max - min) / step); i++)
        visit([...values, Number((min + i * step).toFixed(6))]);
    }
    visit([]);
  }
});
test("Diode voltage drops sum to the input and the equation respects cutoff", () => {
  for (let i = 0; i <= 50; i++) {
    const input = i / 10;
    const { current, drop, resistor } = diodeValues(input);
    assert.ok(Math.abs(drop + resistor - input) < 1e-12);
    assert.ok(Math.abs(current - Math.max(0, i - 7) / 10) < 1e-12);
    const line = working("diodeDrop", [input]);
    if (i <= 7) assert.match(line, /I = 0 mA/);
    else assert.ok(line.endsWith("= " + (i - 7) / 10 + " mA"));
    const image = draw("diodeDrop", [input]);
    for (const label of ["Vᵢ = ", "Vᴅ = ", "Vᵣ = ", "R = "])
      assert.ok(image.includes(label));
  }
});
test("Different quantities stay distinct across the examples", () => {
  assert.match(working("holeSteps", [4]), /n = 1/);
  assert.match(working("probes", [1, 0]), /= -3 V/);
  assert.match(working("faultPath", [2]), /= 0 V/);
  assert.match(working("scopeTrace", [0.5]), /4 divisions/);
  assert.match(working("parallel", [1, 2]), /0.667 kΩ/);
  assert.match(working("latchTime", [4]), /1·1 = 1/);
  assert.match(voltageLoop(), /9 V − 4 V − 5 V = 0 V/);
});
