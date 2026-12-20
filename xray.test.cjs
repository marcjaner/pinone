const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const T = require("./files/three/build/three.min.js");
const shape = vm.runInNewContext(fs.readFileSync("new-models.js", "utf8") + "\nnewHardwareShape");

// Exercise the actual geometry and state updaters without a WebGL context.
function model(id) {
  const parts = [], labels = {};
  function mesh(geometry, x, y, z) {
    const m = new T.Mesh(geometry);
    m.position.set(x - 200, 220 - y, z);
    parts.push(m);
    return m;
  }
  const update = shape(id, {
    T, mesh, print() {}, label() {},
    box: (x, y, z, w, h, d) => mesh(new T.BoxGeometry(w, h, d), x, y, z),
    rod: (x, y, z, r, h) => mesh(new T.CylinderGeometry(r, r, h), x, y, z),
    xray: (_, build) => build((name, x, y, z) =>
      labels[name] = new T.Vector3(x - 200, 220 - y, z)),
  });
  return { update, parts, labels };
}

test("servo output follows the horn and meshing gears reverse direction", () => {
  const { update, parts } = model("servo");
  const [drive, wheel, pinion, output, horn] = parts.filter(m =>
    m.geometry.type === "ExtrudeGeometry").slice(-5);
  for (const angle of [0, 90, 110, 180]) {
    update({ angle });
    assert.equal(output.rotation.z, horn.rotation.z);
    assert.equal(output.rotation.z, (90 - angle) * Math.PI / 180);
    assert.ok(Math.abs(28 * output.rotation.z + 8 * pinion.rotation.z - Math.PI) < 1e-8);
    assert.ok(Math.abs(24 * wheel.rotation.z + 8 * drive.rotation.z - Math.PI) < 1e-8);
  }
});

test("wiper stays on the track from one end to the other", () => {
  const { update, parts, labels } = model("potentiometer");
  const track = parts.find(m => m.geometry.parameters.arc === 1.5 * Math.PI);
  for (const percent of [0, 50, 100]) {
    update({ percent });
    const { x, y } = labels.Wiper.clone().sub(track.position);
    assert.ok(Math.abs(Math.hypot(x, y) - track.geometry.parameters.radius) < 1e-8);
    assert.equal(Math.sign(x), Math.sign(percent - 50));
  }
});

test("button bridge touches both contacts only while pressed", () => {
  const { update, parts } = model("pushbutton");
  const bridge = parts.find(m => m.geometry.parameters.width === 32 && m.geometry.parameters.height === 90);
  const contacts = parts.filter(m => m.geometry.parameters.radiusTop === 11 && m.geometry.parameters.height === 12);
  assert.equal(contacts.length, 2);
  for (const pressed of [false, true, false]) {
    update({ pressed });
    for (const pad of contacts) {
      const gap = bridge.position.z - bridge.geometry.parameters.depth / 2
        - pad.position.z - pad.geometry.parameters.height / 2;
      assert.equal(gap, pressed ? 0 : 23);
    }
  }
});
