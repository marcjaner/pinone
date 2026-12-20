const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const app = require("node:fs").readFileSync(__dirname + "/app.js", "utf8");

function device() {
  const calls = [];
  const context = {
    calls, navigator: { vibrate: ms => calls.push(ms) },
    document: { hidden: false }, performance: { now: () => 0 },
    matchMedia: query => ({ matches: query === "(pointer: coarse)" }),
  };
  vm.runInNewContext(app.slice(app.indexOf("const maxSliderStops"), app.indexOf("function featuredHardware")), context);
  return context;
}

test("switches click and rapid slider changes coalesce", () => {
  const d = device();
  d.rangeFeedback({ min: "0", max: "1", step: "1", valueAsNumber: 1 });
  d.pulse();
  d.performance.now = () => 70;
  d.rangeFeedback({ min: "0", max: "5", step: "1", valueAsNumber: 3 });
  assert.deepEqual(d.calls, [14, 8]);
});

test("fine sliders tick only at the ends", () => {
  const d = device();
  const slider = { min: "2", max: "400", step: "1" };
  d.rangeFeedback({ ...slider, valueAsNumber: 85 });
  assert.deepEqual(d.calls, []);
  d.rangeFeedback({ ...slider, valueAsNumber: 2 });
  assert.deepEqual(d.calls, [8]);
});

test("unsupported, fine pointer, reduced motion and hidden pages stay quiet", () => {
  const d = device();
  d.matchMedia = () => ({ matches: false });
  d.pulse();
  d.matchMedia = () => ({ matches: true });
  d.pulse();
  d.matchMedia = query => ({ matches: query === "(pointer: coarse)" });
  d.document.hidden = true;
  d.pulse();
  d.document.hidden = false;
  delete d.navigator.vibrate;
  d.pulse();
  assert.deepEqual(d.calls, []);
});
