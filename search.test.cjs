const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = (file) => fs.readFileSync(__dirname + "/" + file, "utf8");
const source = [
  read("lessons.js"),
  read("advanced.js"),
  "const sources={};",
  read("core-sources.js"),
  read("advanced-sources.js"),
  read("components.js"),
  read("app.js").split("const entry =")[0],
  read("search.js").split("function openSearch")[0],
].join("\n");
const box = {},
  search = {};
const { results, questions, lessons, calculate } = Function(
  "document",
  source + ";return {results,questions,lessons,calculate}",
)({ querySelector: (selector) => (selector === "#results" ? box : search) });
function ask(value) {
  search.value = value;
  box.innerHTML = "";
  results();
  return box.innerHTML;
}
test("Direct answers point to their lesson", () => {
  for (const [q, id, text] of questions) {
    const html = ask(q);
    assert.ok(html.startsWith('<a href="#' + id + '">'), q);
    assert.ok(html.includes(text));
  }
  for (const lesson of lessons)
    assert.ok(ask(lesson.question).includes(lesson.answer), lesson.id);
});
test("Find lessons by number, typo and title", () => {
  assert.match(ask("4.2"), /^<a href="#meter"/);
  assert.match(ask("capacitros"), /^<a href="#capacitors"/);
  for (const lesson of lessons)
    assert.ok(
      ask(lesson.title).startsWith('<a href="#' + lesson.id + '">'),
      lesson.title,
    );
});
test("Two positive values for a DC resistor", () => {
  assert.match(ask("5 V and 1 kΩ"), /5 mA/);
  assert.match(ask("voltage with 2 mA and 1000 ohms"), /2 V/);
  assert.match(ask("power at 3 V and 100 ohms"), /0.09 W/);
  assert.match(ask("3 V and 1 mA"), /3000 Ω/);
  for (const prompt of ["5 V 0 Ω", "5 V 1 MΩ", "5 V LED 2 mA", "3 V 2 V 1 kΩ"])
    assert.equal(calculate(prompt), undefined);
});
test("Comparison answers link both source sections", () => {
  const html = ask("Voltage vs current");
  assert.match(html, /#voltage\/ref-corePotential/);
  assert.match(html, /#current\/ref-coreCurrent/);
});
test("Look up a component by part number", () => {
  assert.match(ask("LM358"), /#parts\/op-amp/);
});
