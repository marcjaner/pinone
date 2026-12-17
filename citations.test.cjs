const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = (name) => fs.readFileSync(__dirname + "/" + name + ".js", "utf8");
const {
  sources,
  sourceIds,
  lessons,
  bibliography,
  parts,
  partFigure,
  partPage,
  relatedHardware,
} = Function(
  [
    read("citations").split("let openNote")[0],
    ...[
      "lessons",
      "advanced",
      "core-sources",
      "advanced-sources",
      "components",
      "figures",
    ].map(read),
    "return {sources,sourceIds,lessons,bibliography,parts,partFigure,partPage,relatedHardware}",
  ].join("\n"),
)();
test("Cited statements, source lists and derivations resolve across the curriculum", () => {
  for (const l of lessons) {
    assert.ok(l.derivation && l.refs.definition?.length, l.id);
    const { cite, list } = bibliography(l);
    for (const [field, keys] of Object.entries(l.refs)) {
      assert.ok(l[field]);
      for (const key of keys) {
        assert.ok(cite(field).includes('data-source="' + key + '"'));
        assert.ok(list().includes('id="ref-' + key + '"'));
        assert.ok(
          sources[key].author && sources[key].title && sources[key].section,
        );
        assert.equal(new URL(sources[key].url).protocol, "https:");
      }
    }
    assert.equal((list().match(/<li /g) || []).length, sourceIds(l).length);
  }
});
test("Every component has a figure and valid lesson links", () => {
  for (const part of parts) {
    assert.match(partFigure(part.id), /aria-label=/);
    for (const id of [part.lesson, ...part.links])
      assert.ok(
        lessons.some((l) => l.id === id),
        id,
      );
    if (part.key) assert.ok(sources[part.key]);
  }
});

test("Each lesson links to hardware with an illustrated preview", () => {
  for (const lesson of lessons) {
    const html = relatedHardware(lesson.id);
    assert.match(html, /href="#(?:parts|devkit)\//, lesson.id);
    assert.doesNotMatch(html, /undefined/);
    for (const [, file] of html.matchAll(/src="(files\/models\/[^"]+)"/g))
      assert.ok(fs.existsSync(__dirname + "/" + file), file);
  }
});
