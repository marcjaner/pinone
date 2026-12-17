const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = (file) => fs.readFileSync(__dirname + "/" + file + ".js", "utf8");
const {
  devkit,
  drawDevkit,
  boardSearch,
  pinExample,
  pinLesson,
  sources,
  lessons,
} = Function(
  "const sources={};" +
    ["lessons", "advanced", "figures", "devkit", "board-art", "explorer"]
      .map(read)
      .join("\n") +
    ";return {devkit,drawDevkit,boardSearch,pinExample,pinLesson,sources,lessons}",
)();
const pins = devkit.pins;
test("V4 positions match the two header tables, top to bottom", () => {
  assert.equal(pins.length, 38);
  assert.equal(new Set(pins.map((p) => p.id)).size, 38);
  const positions = [
    "3V3 EN 36 39 34 35 32 33 25 26 27 14 12 GND 13 9 10 11 5V",
    "GND 23 22 1 3 21 GND 19 18 5 17 16 4 0 2 15 8 7 6",
  ];
  positions.forEach((s, i) =>
    s.split(" ").forEach((value, j) => {
      const pin = pins.find((p) => p.id === "J" + (i + 2) + "-" + (j + 1));
      assert.equal(String(pin.gpio ?? pin.label), value);
    }),
  );
});
test("Filtered groups distinguish software examples, shared lines and restricted contacts", () => {
  const group = (k) =>
    pins
      .filter((p) => p.groups.includes(k))
      .map((p) => p.gpio)
      .sort((a, b) => a - b);
  assert.deepEqual(group("Boot"), [0, 2, 5, 12, 15]);
  assert.deepEqual(group("Input only"), [34, 35, 36, 39]);
  assert.deepEqual(group("Flash"), [6, 7, 8, 9, 10, 11]);
  assert.deepEqual(group("I²C"), [21, 22]);
  assert.deepEqual(group("SPI"), [5, 18, 19, 23]);
  assert.deepEqual(group("DAC"), [25, 26]);
  assert.equal(group("ADC").length, 16);
  assert.equal(group("Touch").length, 10);
  for (const p of pins) {
    const example = pinExample(p, () => "");
    if (p.flash || p.gpio === null || p.groups.includes("Boot"))
      assert.equal(example, "");
    if (p.input) assert.doesNotMatch(example, /PULL_UP|Pin.OUT/);
    const html = pinLesson(devkit, p, (k) => {
      assert.ok(sources[k]);
      return "";
    });
    assert.doesNotMatch(html, /undefined|NaN/);
  }
});
test("Front and rear keep contact IDs and reverse left and right", () => {
  for (const rear of [false, true]) {
    const svg = drawDevkit(devkit, rear);
    assert.equal((svg.match(/class="contact"/g) || []).length, 38);
    assert.equal((svg.match(/class="device"/g) || []).length, rear ? 0 : 9);
    assert.match(
      svg,
      new RegExp(
        'data-target="J2-1"[^>]+>\\s*<rect class="target" x="' +
          (rear ? 289 : 8) +
          '"',
      ),
    );
  }
  for (const item of devkit.items) {
    assert.ok(sources[item.source]);
    assert.ok(lessons.find((l) => l.id === item.lesson));
  }
});
test("Search resolves board labels, numeric GPIO and header positions separately", () => {
  assert.match(boardSearch("D2"), /#devkit\/J2-16/);
  assert.match(boardSearch("ESP32 GPIO2"), /#devkit\/J3-15/);
  assert.match(boardSearch("J2-3"), /GPIO36/);
  assert.match(boardSearch("SDA"), /GPIO21/);
  assert.match(boardSearch("esp32"), /DevKitC/);
});
test("Board prefixes and common typo lead with the board and offer destinations", () => {
  for (const term of ["es", "esp", "esp32", "es32", "ESP32-DevKitC V4"]) {
    const results = boardSearch(term);
    assert.match(results, /^<a [^>]*href="#devkit">ESP32-DevKitC V4/);
    for (const tab of [
      "pinout",
      "architecture",
      "practice",
      "communication",
      "power",
      "schematic",
    ])
      assert.ok(results.includes("#devkit/" + tab));
  }
  assert.match(boardSearch("es32 gpio21"), /^<a href="#devkit\/J3-6"/);
  assert.match(
    boardSearch("esp32 architecture"),
    /^<a href="#devkit\/architecture"/,
  );
  assert.match(boardSearch("ESP32 antenna"), /^<a href="#devkit\/antenna"/);
});
test("Each MicroPython example exposes one copy action and fits the narrow column", () => {
  for (const pin of pins) {
    const example = pinExample(pin, () => "");
    if (!example) continue;
    assert.equal(example.match(/data-option="copy"/g).length, 1);
    for (const line of example.match(/<code>([^<]+)<\/code>/)[1].split("\n"))
      assert.ok(line.length <= 32, line);
  }
});
