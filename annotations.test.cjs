const test = require("node:test");
const assert = require("node:assert/strict");
const { inferInk } = require("./annotations.js");
const words = [0, 1, 2, 3].map((index) => ({
  index,
  x: (index % 3) * 50,
  y: index < 3 ? 0 : 30,
  w: 45,
  h: 22,
}));
const swipe = [
  { x: 91, y: 10 },
  { x: 61, y: 13 },
  { x: 12, y: 9 },
];
const loop = Array.from({ length: 41 }, (_, i) => {
  const a = (i * Math.PI) / 20;
  return { x: 50 + 51 * Math.cos(a), y: 11 + 15 * Math.sin(a) };
});
const box = [
  { x: 0, y: 0 },
  { x: 95, y: 1 },
  { x: 94, y: 25 },
  { x: 1, y: 25 },
  { x: 0, y: 4 },
];
test("A backwards sweep snaps to whole words on one line", () => {
  assert.deepEqual(inferInk(swipe, words), {
    kind: "highlight",
    from: 0,
    to: 1,
  });
});
test("A tap finds the intended word or ignores blank space", () => {
  assert.deepEqual(inferInk([{ x: 12, y: 40 }], words), {
    kind: "highlight",
    from: 3,
    to: 3,
  });
  assert.equal(inferInk([{ x: 200, y: 40 }], words), null);
});
test("Rough loops and boxes enclose the same phrase", () => {
  assert.deepEqual(inferInk(loop.slice(0, -2), words), {
    kind: "circle",
    from: 0,
    to: 1,
  });
  assert.deepEqual(inferInk(box, words), { kind: "box", from: 0, to: 1 });
});
test("Draw preserves strokes, including closed ones", () => {
  for (const points of [swipe, loop, box])
    assert.deepEqual(inferInk(points, words, true), { kind: "ink" });
});
test("On figures smart shapes retain their bounds, open strokes stay freehand", () => {
  assert.deepEqual(inferInk(box, []), {
    kind: "box",
    x: 0,
    y: 0,
    w: 95,
    h: 25,
  });
  assert.deepEqual(inferInk(swipe, []), { kind: "ink" });
});
test("Highlight requires 45% of each word, in either direction", () => {
  const row = [
    { x: 0, y: 0, w: 100, h: 22, index: 0 },
    { x: 105, y: 0, w: 20, h: 22, index: 1 },
    { x: 130, y: 0, w: 80, h: 22, index: 2 },
  ];
  const sweep = (a, b) =>
    inferInk(
      [
        { x: a, y: 15 },
        { x: b, y: 15 },
      ],
      row,
    );
  assert.deepEqual(sweep(56, 165), { kind: "highlight", from: 1, to: 1 });
  assert.deepEqual(sweep(166, 55), { kind: "highlight", from: 0, to: 2 });
  assert.deepEqual(sweep(0, 113), { kind: "highlight", from: 0, to: 0 });
  assert.deepEqual(sweep(0, 114), { kind: "highlight", from: 0, to: 1 });
  assert.deepEqual(sweep(0, 44), { kind: "ink" });
});
test("A low underline stays on one line even with a little vertical drift", () => {
  assert.deepEqual(
    inferInk(
      [
        { x: 0, y: 20 },
        { x: 85, y: 30 },
      ],
      words,
    ),
    { kind: "highlight", from: 0, to: 1 },
  );
});
test("A loose loop starting above a word ignores a skimmed second line", () => {
  const points = [
    { x: -6, y: -16 },
    { x: 48, y: -16 },
    { x: 48, y: 43 },
    { x: -6, y: 43 },
    { x: -6, y: -16 },
  ];
  assert.deepEqual(inferInk(points, words), { kind: "box", from: 0, to: 0 });
});
test("A box across noncontiguous words keeps its own bounds", () => {
  const points = [
    { x: -6, y: -16 },
    { x: 48, y: -16 },
    { x: 48, y: 55 },
    { x: -6, y: 55 },
    { x: -6, y: -16 },
  ];
  assert.deepEqual(inferInk(points, words), {
    kind: "box",
    x: -6,
    y: -16,
    w: 54,
    h: 71,
  });
});
const { arrowTip } = require("./annotations.js");
test("An arrowhead can be drawn continuously or separately", () => {
  const shaft = [
    { x: 0, y: 0 },
    { x: 85, y: 0 },
  ];
  const head = [{ x: 73, y: -9 }, shaft[1], { x: 73, y: 9 }];
  assert.equal(arrowTip(shaft), null);
  assert.equal(arrowTip([...shaft, ...head]), shaft[1]);
  assert.equal(arrowTip(shaft, head), shaft[1]);
  assert.equal(arrowTip(loop), null);
  assert.equal(arrowTip(box), null);
  assert.equal(arrowTip(shaft, box), null);
});
test("A vertically started box and a loose oval remain shapes", () => {
  assert.equal(
    inferInk(
      [
        { x: 0, y: 10 },
        { x: 0, y: 28 },
        { x: 90, y: 28 },
        { x: 90, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 10 },
      ],
      words,
    ).kind,
    "box",
  );
  assert.equal(inferInk(loop.slice(0, -7), words).kind, "circle");
});
const { arrowTarget } = require("./annotations.js");
test("Curved arrow pointing just above a circled heading opens the matching mark", () => {
  const shaft = [
    { x: 222, y: 75 },
    { x: 204, y: 78 },
    { x: 173, y: 80 },
    { x: 142, y: 88 },
    { x: 129, y: 96 },
    { x: 124, y: 108 },
  ];
  const head = [{ x: 126, y: 83 }, shaft.at(-1), { x: 139, y: 100 }];
  const region = {
    mark: { kind: "circle" },
    left: 65,
    top: 113,
    right: 179,
    bottom: 161,
  };
  for (const tip of [arrowTip(shaft, head), arrowTip([...shaft, ...head])]) {
    assert.deepEqual(tip, shaft.at(-1));
    assert.deepEqual(arrowTarget(shaft[0], tip, [region]), {
      mark: region.mark,
      incoming: true,
    });
    assert.deepEqual(arrowTarget(tip, shaft[0], [region]), {
      mark: region.mark,
      incoming: false,
    });
  }
  assert.equal(arrowTarget(shaft[0], shaft[1], [region]), undefined);
});
const trace = (coords) => coords.map(([x, y]) => ({ x: x / 2, y: y / 2 }));
test("A loop that passes its starting point around the equation still snaps", () => {
  const points = trace([
    [496, 270],
    [400, 270],
    [379, 275],
    [338, 296],
    [328, 310],
    [326, 331],
    [332, 358],
    [350, 387],
    [393, 426],
    [434, 453],
    [480, 477],
    [538, 493],
    [585, 491],
    [635, 472],
    [701, 419],
    [746, 387],
    [766, 360],
    [769, 340],
    [761, 322],
    [738, 305],
    [643, 264],
    [511, 214],
    [387, 178],
    [304, 166],
    [270, 164],
    [222, 171],
    [195, 186],
    [181, 201],
  ]);
  assert.equal(inferInk(points, []).kind, "circle");
  assert.equal(inferInk(points.reverse(), []).kind, "circle");
  assert.equal(inferInk(points, [], true).kind, "ink");
});
test("A separate, offset arrowhead attaches to the nearby shape", () => {
  const examples = [
    [
      [
        [281, 175],
        [330, 149],
        [353, 140],
        [371, 139],
        [446, 139],
      ],
      [
        [446, 133],
        [405, 91],
        [466, 157],
        [441, 156],
        [425, 167],
      ],
      [74, 189, 412, 247],
      false,
    ],
    [
      [
        [588, 311],
        [549, 320],
        [521, 331],
        [460, 366],
        [377, 414],
      ],
      [
        [378, 415],
        [378, 356],
        [383, 336],
        [367, 377],
        [357, 424],
        [461, 400],
        [477, 399],
      ],
      [104, 472, 423, 529],
      true,
    ],
    [
      [
        [406, 472],
        [423, 469],
        [507, 429],
        [568, 408],
        [610, 400],
      ],
      [
        [534, 400],
        [581, 402],
        [648, 417],
        [658, 423],
        [633, 421],
        [581, 460],
      ],
      [104, 472, 423, 529],
      false,
    ],
  ];
  for (const [line, head, box, incoming] of examples) {
    const shaft = trace(line);
    const [left, top, right, bottom] = box.map((v) => v / 2);
    const region = { mark: { kind: "circle" }, left, top, right, bottom };
    for (const tip of [
      arrowTip(shaft, trace(head)),
      arrowTip([...shaft, ...trace(head)]),
    ]) {
      assert.ok(tip);
      assert.deepEqual(arrowTarget(shaft[0], tip, [region]), {
        mark: region.mark,
        incoming,
      });
    }
  }
});
const { fitLink, linkedArrow } = require("./annotations.js");
test("The free end of an upward arrow stays above its mark after reflow", () => {
  const bounds = { left: 10, right: 110, top: 200, bottom: 225 };
  const points = [
    { x: 60, y: 200 },
    { x: 80, y: 150 },
    { x: 60, y: 100 },
  ];
  const link = fitLink(points, points[2], false, bounds, 0);
  const arrow = linkedArrow(link, bounds, false, 0, 375);
  assert.deepEqual(arrow.free, points[2]);
  assert.match(arrow.d, /^M60 200 Q100 150 60 100 /);
  const moved = linkedArrow(
    JSON.parse(JSON.stringify(link)),
    { ...bounds, top: 300, bottom: 325 },
    false,
    0,
    375,
  );
  assert.deepEqual(moved.free, { x: 60, y: 200 });
});
test("A note on an incoming arrow stays at the tail and follows the viewport edges", () => {
  const bounds = { left: 5, right: 35, top: 40, bottom: 60 };
  const points = [
    { x: 245, y: 20 },
    { x: 35, y: 50 },
  ];
  const link = fitLink(points, points[1], true, bounds, 0);
  assert.deepEqual(linkedArrow(link, bounds, true, 0, 375).free, points[0]);
  assert.deepEqual(linkedArrow(link, bounds, true, 130, 320).free, {
    x: 182,
    y: 20,
  });
});
test("A standalone diagram arrow places the text field at its upper right tip", () => {
  const shaft = trace([
    [986, 219],
    [1032, 185],
    [1081, 147],
    [1150, 83],
  ]);
  const head = trace([
    [1107, 95],
    [1150, 83],
    [1126, 136],
  ]);
  const bounds = { left: 45, top: 0, right: 505, bottom: 289 };
  for (const tip of [arrowTip(shaft, head), arrowTip([...shaft, ...head])]) {
    assert.deepEqual(tip, shaft.at(-1));
    const link = fitLink(shaft, tip, false, bounds, 0);
    assert.deepEqual(linkedArrow(link, bounds, false, 0, 1280).free, tip);
  }
});
test("An overshot oval around a scientific measurement trims adjacent prose", () => {
  const points = trace([
    [427, 119],
    [321, 119],
    [311, 121],
    [289, 131],
    [268, 151],
    [260, 163],
    [257, 180],
    [260, 198],
    [266, 210],
    [286, 223],
    [310, 230],
    [370, 237],
    [423, 239],
    [470, 237],
    [525, 228],
    [601, 212],
    [642, 205],
    [690, 200],
    [725, 198],
    [780, 197],
    [795, 195],
    [803, 192],
    [795, 181],
    [771, 167],
    [744, 155],
    [708, 142],
    [664, 131],
    [563, 111],
    [484, 99],
    [428, 93],
    [351, 92],
    [335, 93],
    [310, 103],
    [294, 112],
    [270, 136],
  ]);
  const row = [
    "exactly",
    "1.602",
    "176",
    "634",
    "×",
    "10⁻¹⁹",
    "C.",
    "If",
    "an",
  ].map((text, index) => {
    const edges = [207, 313, 394, 452, 506, 533, 598, 634, 659, 696];
    return {
      text,
      index,
      x: edges[index] / 2,
      y: 76,
      w: (edges[index + 1] - edges[index] - 6) / 2,
      h: 24,
    };
  });
  assert.deepEqual(inferInk(points, row), { kind: "circle", from: 1, to: 6 });
  assert.equal(inferInk(points, row, true).kind, "ink");
  const wider = [
    { x: 0, y: 65 },
    { x: 421, y: 65 },
    { x: 421, y: 104 },
    { x: 0, y: 104 },
    { x: 0, y: 65 },
  ];
  assert.deepEqual(
    inferInk(wider, [
      { index: 0, x: 0, w: 95, y: 76, h: 24, text: "approximately" },
      ...row.map((r) => ({ ...r, index: r.index + 1 })),
    ]),
    { kind: "box", from: 0, to: 9 },
  );
});
const { pointsAtContent } = require("./annotations.js");
test("An arrow pointing toward the negative object leaves the note at the tail", () => {
  const object = { left: 93, top: 86, right: 249, bottom: 186 };
  const tail = { x: 372, y: 247 },
    tip = { x: 276, y: 196 };
  assert.equal(pointsAtContent(tail, tip, [object]), true);
  assert.equal(pointsAtContent(tip, tail, [object]), false);
  const link = fitLink([tail, tip], tip, true, object, 0);
  const arrow = linkedArrow(link, object, true, 0, 600);
  assert.deepEqual(arrow.free, tail);
  assert.match(arrow.d, /276 196 M/);
});
test("An isolated or ambiguous arrow keeps the note at the tip", () => {
  const start = { x: 10, y: 20 },
    tip = { x: 150, y: 30 };
  assert.equal(pointsAtContent(start, tip, []), false);
  assert.equal(
    pointsAtContent(start, tip, [{ left: 0, right: 180, top: 35, bottom: 55 }]),
    false,
  );
  assert.equal(
    pointsAtContent(start, tip, [
      { left: 210, right: 350, top: 0, bottom: 90 },
    ]),
    false,
  );
});
