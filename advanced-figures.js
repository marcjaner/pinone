const bitInputs = (a, b) => [
  ["A", 0, 1, 1, a, ""],
  ["B", 0, 1, 1, b, ""],
];
Object.assign(controls, {
  holeSteps: [["Steps", 0, 4, 1, 2, ""]],
  pnBias: [choice("Bias", ["Reverse", "Zero", "Forward"], 1)],
  diodeDrop: [["Input", 0, 5, 0.1, 3, "V"]],
  npnCurrents: [
    ["Base", 5, 40, 5, 20, "µA"],
    ["Gain β", 50, 150, 25, 100, ""],
  ],
  fetPull: [["Gate", 0, 3, 3, 3, "V"]],
  ampSignal: [["Gain", 1, 5, 1, 4, ""]],
  ampLimit: [["Input peak", 0.25, 2, 0.25, 1.5, "V"]],
  ampBuffer: [["Load", 1, 5, 1, 2, "kΩ"]],
  ampPositive: [["Rf", 1, 6, 1, 3, "kΩ"]],
  ampNegative: [
    ["Input", -1, 1, 0.25, 0.5, "V"],
    ["Rf", 1, 4, 1, 3, "kΩ"],
  ],
  binaryPlaces: [["Decimal", 0, 15, 1, 11, ""]],
  logicPair: bitInputs(1, 0),
  logicXor: bitInputs(1, 1),
  logicSum: bitInputs(1, 1),
  latchTime: [["Step", 1, 8, 1, 4, ""]],
});

// The final line of each drawing gives the result in text and in the SVG description.
function annotatedFigure(label, body, reading, height = 180) {
  return svg(
    label + ". " + reading,
    body + txt(170, height - 8, reading),
    height,
  );
}
function holeTransfer(n) {
  const row = (slot, y) =>
    repeat(5, (i) => particle(46 + i * 62, y, i === slot));
  const x = 46 + 62 * n;
  return annotatedFigure(
    "Five sites with four electrons and one vacancy",
    txt(170, 18, "Initially") +
      row(0, 40) +
      (n ? path(`M46 69H${x}l-8-4m8 4-8 4`) : "") +
      txt(170, 96, "After " + n + (n === 1 ? " step" : " steps")) +
      row(n, 119),
    "Hole at site " + (n + 1) + " of 5",
    158,
  );
}
function junctionBias(mode) {
  const width = [124, 84, 44][mode];
  const sign = ["−", "0", "+"][mode];
  const left = 170 - width / 2;
  return annotatedFigure(
    ["Reverse bias", "Equilibrium", "Forward bias"][mode],
    txt(170, 18, "Depletion region") +
      path(`M${left} 43V34h${width}v9`) +
      `<rect x="${left}" y="51" width="${width}" height="79" fill="#e2e2e2" stroke="none"/>` +
      path("M28 51H312V130H28Z") +
      path("M170 51V130", dashed) +
      txt(68, 76, "p-type Vₚ") +
      txt(272, 76, "n-type Vₙ") +
      particle(54, 104, true) +
      particle(82, 104, true) +
      particle(258, 104, false) +
      particle(286, 104, false) +
      txt(13, 96, sign) +
      txt(327, 96, ["+", "0", "−"][mode]),
    [
      "Wider depletion region",
      "Equilibrium width",
      "Narrower depletion region",
    ][mode],
    166,
  );
}
function diodeValues(input) {
  const drop = Math.min(input, 0.7);
  const resistor = input - drop,
    resistance = 1;
  return { drop, resistor, resistance, current: resistor / resistance }; // V / kΩ gives mA
}
function diodeModel(v) {
  const { drop, resistor, resistance, current } = diodeValues(v);
  return annotatedFigure(
    "Diode anode at " + v + " V with a 1 kΩ resistor to ground",
    txt(37, 37, "Vᵢ = " + v + " V") +
      dot(34, 54) +
      path(
        "M34 54H94M94 39V69L121 54ZM121 39V69M121 54H208M208 44H268V64H208ZM268 54H308V82M295 82H321M300 88H316M305 94H311",
      ) +
      txt(74, 91, "Anode") +
      txt(148, 91, "Cathode") +
      txt(238, 29, "R = " + resistance + " kΩ") +
      txt(120, 18, "Vᴅ = " + fmt(drop) + " V") +
      txt(246, 91, "Vᵣ = " + fmt(resistor) + " V") +
      (current > 0
        ? path("M130 113h80l-8-4m8 4-8 4") + txt(117, 118, "I")
        : ""),
    "Current = " + fmt(current) + " mA",
    149,
  );
}
function transistorCurrents(base, beta) {
  const collector = (base * beta) / 1000;
  return annotatedFigure(
    "NPN transistor with base current " +
      base +
      " µA and collector current " +
      fmt(collector) +
      " mA",
    path("M27 89H142M142 49V129M142 72L198 39V12M142 106L198 139V169") +
      path("M188 133l-14-2 5-9Z", black) +
      path("M68 89h21l-7-4m7 4-7 4M198 16v16l-4-7m4 7 4-7") +
      txt(72, 59, "Base Iʙ") +
      txt(72, 78, base + " µA") +
      txt(265, 28, "Collector I꜀") +
      txt(260, 49, fmt(collector) + " mA") +
      txt(260, 137, "Emitter") +
      txt(260, 158, fmt(collector + base / 1000) + " mA"),
    "Current gain = " + beta,
    201,
  );
}
function switchModel(gate) {
  const on = gate > 0;
  return annotatedFigure(
    "Equivalent switch controlled by a " + gate + " V gate",
    txt(176, 17, "3 V") +
      path(
        "M157 26H195M176 26V38h-9v35h18V38h-9m0 35v42M176 155v11m-13 0h26m-21 6h16m-11 6h6",
      ) +
      txt(219, 61, "1 kΩ") +
      path("M176 94H259") +
      dot(176, 94) +
      dot(259, 94) +
      txt(286, 100, (on ? 0 : 3) + " V") +
      txt(141, 100, "Drain") +
      txt(114, 163, "Source Vꜱ") +
      txt(67, 121, "Gate Vɢ = " + gate + " V") +
      path("M36 135H140", dashed) +
      dot(176, 115) +
      dot(176, 155) +
      path(on ? "M176 155V115" : "M176 155L150 119"),
    on ? "Closed · 3 mA" : "Open · 0 mA",
    211,
  );
}
function amplifierWave(limited, a) {
  const desired = limited ? 3 * a : 0.5 * a;
  const peak = limited ? Math.min(desired, 3) : desired;
  const range = limited ? 6 : 3;
  const y = (v) => fmt(106 - (72 * v) / range);
  const line = (amplitude, clamp) =>
    repeat(201, (i) => {
      const v = amplitude * Math.sin((Math.PI * 4 * i) / 200);
      return (
        (i ? "L" : "M") +
        (48 + 1.4 * i) +
        " " +
        y(clamp ? Math.max(-3, Math.min(3, v)) : v)
      );
    });
  return annotatedFigure(
    limited
      ? "Requested and limited voltage versus time"
      : "Input and amplified voltage versus time",
    txt(57, 18, "Voltage (V)") +
      txt(232, 18, limited ? "Vₗᵢₘ = 3 V" : "Vᵢ dashed · Vₒ solid") +
      repeat(5, (i) => {
        const v = ((2 - i) * range) / 2;
        return (
          path("M48 " + y(v) + "H328", 'stroke="#d4d4d4" stroke-width="1"') +
          txt(23, y(v) + 5, v)
        );
      }) +
      path("M48 34V178M48 106H328", 'stroke-width="1"') +
      path(line(limited ? desired : 0.5, false), dashed) +
      path(line(desired, limited), 'stroke-width="2.4"') +
      txt(48, 198, "0") +
      txt(188, 198, "1") +
      txt(323, 198, "2") +
      txt(283, 220, "Time (ms)"),
    "Output peak = " + fmt(peak) + " V",
    253,
  );
}
function feedbackCircuit(kind, a, b) {
  const inv = kind === "ampNegative",
    buffer = kind === "ampBuffer";
  const input = inv ? a : buffer ? 2 : 0.5;
  const output = inv ? -a * b : buffer ? 2 : 0.5 * (1 + a);
  const ground = (x, y) => path(`M${x - 12} ${y}h24m-19 6h14m-9 6h4`);
  const signal = (x, y) =>
    dot(x, y) + txt(Math.max(x, 47), y - 18, "Vᵢ = " + fmt(input) + " V");
  const amp =
    path("M139 12L235 65L139 118ZM235 65H293") +
    txt(154, 49, "+") +
    txt(154, 91, "−") +
    dot(259, 65) +
    dot(293, 65) +
    txt(291, 50, "Vₒ = " + fmt(output) + " V");
  const plus = inv
    ? path("M139 44H104V54") + ground(104, 54)
    : path("M139 44H49") + signal(49, 44);
  const minus = buffer
    ? path("M139 86H104V151H259V65M293 65V90h-9v36h18V90h-9m0 36v26") +
      ground(293, 152) +
      txt(228, 118, a + " kΩ")
    : path("M139 86H104V155H162M162 145H216V165H162ZM216 155H259V65") +
      dot(104, 86) +
      txt(189, 137, "Rf = " + (inv ? b : a) + " kΩ") +
      (inv
        ? path("M104 86H82M82 77H48V95H82ZM48 86H24") +
          signal(24, 86) +
          txt(53, 117, "Ri = 1 kΩ")
        : path("M104 86H40V100H31V141H49V100H40M40 141V155") +
          ground(40, 155) +
          txt(77, 118, "Rg") +
          txt(77, 138, "1 kΩ"));
  const reading = buffer
    ? "Load current = " + fmt(2 / a) + " mA"
    : "Gain = " + (inv ? -b : 1 + a) + " · Output = " + fmt(output) + " V";
  return annotatedFigure(
    "Op-amp with feedback, " +
      input +
      " V input and " +
      fmt(output) +
      " V output",
    amp + plus + minus,
    reading,
    208,
  );
}
function bitWeights(value) {
  const weights = [8, 4, 2, 1];
  const bits = weights.map((w) => (value & w ? 1 : 0));
  return annotatedFigure(
    "Four-bit representation " + bits.join(""),
    txt(170, 18, "Place value") +
      repeat(4, (i) => {
        const x = 59 + i * 74;
        return (
          txt(x, 46, "b" + "₃₂₁₀"[i] + " × " + weights[i]) +
          path(
            `M${x - 26} 60h52v48h-52Z`,
            bits[i] ? 'fill="#e1e1e1"' : 'stroke="#aaa"',
          ) +
          txt(x, 89, bits[i]) +
          txt(x, 139, bits[i] * weights[i]) +
          (i < 3 ? txt(x + 37, 139, "+") : "")
        );
      }),
    "Decimal value = " + value,
    179,
  );
}
function gateSymbol(x, y, name) {
  const and = name === "AND",
    xor = name === "XOR";
  return (
    `<g transform="translate(${x} ${y})">` +
    path(
      and
        ? "M0-23H27A23 23 0 0 1 27 23H0Z"
        : "M0-23Q39-23 54 0Q39 23 0 23Q16 0 0-23Z",
    ) +
    (xor ? path("M-6-23Q10 0-6 23") : "") +
    path(
      `M-23-12H${and ? 0 : 5.8}M-23 12H${and ? 0 : 5.8}M${and ? 50 : 54} 0H78`,
    ) +
    "</g>"
  );
}
function logicDiagram(kind, a, b) {
  const gates =
    kind === "logicPair"
      ? ["AND", "OR"]
      : kind === "logicXor"
        ? ["OR", "XOR"]
        : ["AND", "XOR"];
  const names = kind === "logicSum" ? ["Carry", "Sum"] : gates;
  const rows = Array.from({ length: 4 }, (_, i) => {
    const x = i >> 1,
      y = i & 1;
    return [
      x,
      y,
      ...gates.map((name) =>
        name === "AND" ? x & y : name === "OR" ? x | y : x ^ y,
      ),
    ];
  });
  const active = 2 * a + b;
  const reading =
    kind === "logicSum"
      ? a + " + " + b + " = " + rows[active].slice(2).join("") + "₂"
      : names[0] +
        " = " +
        rows[active][2] +
        " · " +
        names[1] +
        " = " +
        rows[active][3];
  const symbols = repeat(2, (i) => {
    const x = 57 + 169 * i;
    return (
      txt(x + 22, 18, gates[i]) +
      gateSymbol(x, 56, gates[i]) +
      txt(x - 36, 49, a) +
      txt(x - 36, 73, b) +
      txt(x + 92, 61, rows[active][2 + i])
    );
  });
  const headings = ["A", "B", ...names];
  const cells = (row, y) => row.map((v, j) => txt(50 + 80 * j, y, v)).join("");
  return annotatedFigure(
    "A = " + a + ", B = " + b + ". " + gates.join(" and ") + " truth table",
    symbols +
      cells(headings, 112) +
      path("M21 123H319", 'stroke="#aaa" stroke-width="1"') +
      `<rect x="21" y="${127 + 25 * active}" width="298" height="25" fill="#e9e9e9" stroke="none"/>` +
      rows.map((row, i) => cells(row, 145 + 25 * i)).join(""),
    reading,
    263,
  );
}
function latchStates() {
  const D = [0, 1, 1, 0, 0, 1, 1, 0],
    E = [1, 1, 0, 0, 1, 1, 0, 0],
    Q = [];
  D.forEach((v, i) => Q.push(E[i] ? v : Q[i - 1]));
  return [D, E, Q];
}
function latchDiagram(step) {
  const rows = latchStates();
  const x = (i) => 52 + i * 34;
  const trace = (row, y) =>
    row
      .map((bit, i) => (i ? "L" : "M") + x(i) + " " + (y - bit * 24) + "h34")
      .join("");
  const s = step - 1;
  const reading =
    "D = " + rows[0][s] + " · E = " + rows[1][s] + " · Q = " + rows[2][s];
  return annotatedFigure(
    "D latch at step " + step,
    repeat(
      8,
      (i) =>
        (rows[1][i]
          ? `<rect x="${x(i)}" y="12" width="34" height="154" fill="#ededed" stroke="none"/>`
          : "") + txt(x(i) + 17, 188, i + 1),
    ) +
      rows
        .map(
          (row, i) =>
            txt(24, 49 + i * 53, "DEQ"[i]) +
            path(trace(row, 55 + i * 53), 'stroke-width="2.2"'),
        )
        .join("") +
      path("M" + (x(s) + 17) + " 6V171", dashed) +
      rows
        .map((row, i) => dot(x(s) + 17, 55 + i * 53 - row[s] * 24, 3))
        .join("") +
      txt(24, 188, "Step"),
    reading,
    230,
  );
}
function drawAdvanced(kind, [a, b]) {
  switch (kind) {
    case "holeSteps":
      return holeTransfer(a);
    case "pnBias":
      return junctionBias(a);
    case "diodeDrop":
      return diodeModel(a);
    case "npnCurrents":
      return transistorCurrents(a, b);
    case "fetPull":
      return switchModel(a);
    case "ampSignal":
    case "ampLimit":
      return amplifierWave(kind === "ampLimit", a);
    case "ampBuffer":
    case "ampPositive":
    case "ampNegative":
      return feedbackCircuit(kind, a, b);
    case "binaryPlaces":
      return bitWeights(a);
    case "logicPair":
    case "logicXor":
    case "logicSum":
      return logicDiagram(kind, a, b);
    case "latchTime":
      return latchDiagram(a);
  }
}
