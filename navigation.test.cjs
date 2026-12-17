const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("node:fs").readFileSync(__dirname + "/app.js", "utf8");
const navigation = app.slice(
  app.indexOf("function recordPage("),
  app.indexOf('document.addEventListener("keydown", navigateWithArrows)'),
);

function setup() {
  const actions = [];
  const button = (name) => ({ click: () => actions.push(name), focus() {} });
  const main = {
    classList: new Set(),
    querySelector(selector) {
      if (selector.startsWith(".modebar")) return this.tab;
      return button(selector);
    },
  };
  main.classList.contains = main.classList.has;
  const dialog = { open: false };
  const location = { hash: "#devkit" };
  const history = {
    pushState(_, unused, hash) {
      actions.push(hash);
      location.hash = hash;
    },
  };
  const { recordPage, navigateWithArrows } = Function(
    "main",
    "dialog",
    "location",
    "history",
    "window",
    navigation + ";return {recordPage,navigateWithArrows}",
  )(main, dialog, location, history, { getSelection: () => null });
  const press = (key, options = {}) =>
    navigateWithArrows({
      key,
      target: { closest: () => null },
      preventDefault() {},
      ...options,
    });
  return { actions, main, dialog, button, press, recordPage };
}

test("Lesson arrows use footer destinations and preserve control shortcuts", () => {
  const { press, actions, dialog, main } = setup();
  press("ArrowLeft");
  press("ArrowRight");
  press("ArrowRight", { metaKey: true });
  press("ArrowLeft", { target: { closest: () => true } });
  press("ArrowRight", { defaultPrevented: true });
  dialog.open = true;
  press("ArrowLeft");
  dialog.open = false;
  main.classList.add("inking");
  press("ArrowRight");
  assert.deepEqual(actions, ['footer a[rel="prev"]', 'footer a[rel="next"]']);
  for (const selector of actions)
    assert.ok(app.includes(selector.slice(9, -1)));
});
test("Hardware tabs stop at the edge and record each new destination once", () => {
  const { main, button, actions, press, recordPage } = setup();
  main.tab = { nextElementSibling: button("Pinout") };
  press("ArrowLeft");
  press("ArrowRight");
  recordPage("#devkit/pinout");
  recordPage("#devkit/pinout");
  assert.deepEqual(actions, ["Pinout", "#devkit/pinout"]);
});
