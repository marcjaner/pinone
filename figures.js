const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
const dot = (x, y, r = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
const txt = (x, y, s) => `<text x="${x}" y="${y}">${s}</text>`;
const svg = (label, body, h = 160, w = 340) =>
  `<svg role="img" aria-label="${label}" width="${w}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const white = 'fill="white"',
  black = 'fill="currentColor"',
  dashed = 'stroke-dasharray="4 5"';
function chip() {
  const pins = repeat(
    8,
    (i) => `<g transform="translate(${i * 21} ${-i * 10.5})">
 <path fill="white" d="M92 159l11 6q4 2 4 7v12l-3 3v16l-5 2-3-2v-17l-3-2v-13l-10-6Z"/>
 <path d="M99 205v-19l-3-2v-12q0-3-4-5l-8-4M96 184l11-6M99 186l5-2"/></g>`,
  );
  return svg(
    "Sixteen-pin integrated circuit with a circular pin-one marker",
    `<g stroke-width="1.6">${'<g transform="translate(-79 -39)">' + pins}</g>
 <path d="M18 117L190 31l83 42v26l-172 86-83-42Z" fill="white"/>
 ${repeat(85, (i) => path("M" + (102 + i * 2) + " " + (159 - i) + "v25", 'stroke-width=".7"'))}
 ${path("M18 117l83 42 172-86M101 159v26M18 136l83 42 172-86")}
 <g transform="matrix(1 -.5 1 .5 18 117)">
 ${path("M0 0H172V83H0V55a14 14 0 0 0 0-28Z", white)}
 ${path("M0 27v8m0 20a14 14 0 0 1 11-15")}
 <circle cx="16" cy="68" r="6" fill="currentColor"/>
 ${repeat(4, (i) => path("M" + (63 + i * 5) + " 31h52", 'stroke-width="1"'))}
 ${path("M78 56h24m4 0h9m4 0h8")}
 </g>${pins}</g>`,
    216,
    280,
  );
}
const controls = {
  flow: [["Interval", 1, 6, 1, 3, "s"]],
  junction: [["Upper path", 0, 5, 1, 2, "mA"]],
  bands: [["Measured", 900, 1100, 5, 1000, "Ω"]],
  plates: [["Voltage", 0, 5, 1, 3, "V"]],
  ramp: [["Voltage", 0, 2, 0.25, 1, "V"]],
  transfer: [["Electrons", 0, 5, 1, 2, ""]],
  potential: [
    ["Point A", 0, 9, 1, 5, "V"],
    ["Point B", 0, 9, 1, 2, "V"],
  ],
  ohm: [
    ["Voltage", 0, 6, 0.5, 3, "V"],
    ["Resistance", 1, 5, 1, 1, "kΩ"],
  ],
  power: [
    ["Voltage", 0, 6, 0.5, 3, "V"],
    ["Resistance", 100, 500, 100, 100, "Ω"],
  ],
  switch: [["Switch", 0, 1, 1, 0, ""]],
  series: [
    ["R₁", 1, 5, 1, 1, "kΩ"],
    ["R₂", 1, 5, 1, 2, "kΩ"],
  ],
  rc: [
    ["Resistance", 5, 20, 5, 10, "kΩ"],
    ["Capacitance", 5, 20, 5, 10, "µF"],
  ],
  led: [["Resistance", 300, 1500, 10, 600, "Ω"]],
};
controls.parallel = controls.divider = controls.series;
const lightGuide = 'stroke="#ddd" stroke-width="1"';
const circuitArrow = (x, y, rotation = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation})">${path("M-8 -4L0 0L-8 4")}</g>`;
const sourcePolarity = (x, y) => txt(x, y - 6, "+") + txt(x, y + 18, "−");

function plot(xmax, ymax, xlabel, ylabel, fn, x, xmin = 0) {
  const X = (t) => fmt(50 + (256 * (t - xmin)) / (xmax - xmin));
  const Y = (t) => fmt(164 - (128 * t) / ymax);
  const y = fn(x);
  const trace = repeat(161, (i) => {
    const t = xmin + ((xmax - xmin) * i) / 160;
    return (i ? "L" : "M") + X(t) + " " + Y(fn(t));
  });
  const grid = repeat(4, (i) => {
    const axisX = X(xmin + ((xmax - xmin) * (i + 1)) / 4),
      axisY = Y((ymax * (i + 1)) / 4);
    return path(`M50 ${axisY}H306M${axisX} 36V164`, lightGuide);
  });
  return svg(
    `${ylabel} versus ${xlabel}. At ${fmt(x)}, the value is ${fmt(y)}.`,
    grid +
      path("M50 30V164H312") +
      txt(75, 17, ylabel) +
      txt(253, 208, xlabel) +
      repeat(3, (i) =>
        txt(50 + 128 * i, 183, fmt(xmin + ((xmax - xmin) * i) / 2)),
      ) +
      repeat(3, (i) => txt(23, 169 - 64 * i, fmt((ymax * i) / 2))) +
      path(`M50 ${Y(y)}H${X(x)}V164`, dashed) +
      path(trace, 'stroke-width="2.3"') +
      `<circle cx="${X(x)}" cy="${Y(y)}" r="5" stroke="white" fill="currentColor"/>`,
    220,
  );
}

// Each packet carries one coulomb. Time changes the spacing between crossings.
function chargeFlow(seconds) {
  const flow = 6 / seconds;
  return svg(
    `Six packets of 1 C cross the wire in ${seconds} seconds. Average current ${fmt(flow)} A.`,
    txt(170, 16, "Conventional current I") +
      path("M74 32H266") +
      circuitArrow(266, 32) +
      path("M12 48H328M12 78H328") +
      repeat(6, (i) => particle(60 + 44 * i, 63, true)) +
      path("M170 40V86", dashed) +
      txt(170, 108, "ΔQ = 6 C · 1 C per crossing") +
      repeat(6, (i) =>
        path(
          `M${38 + (44 * seconds * (i + 1)) / 6} 116v12`,
          'stroke-width="2.5"',
        ),
      ) +
      path("M38 129H302") +
      repeat(
        7,
        (i) => path(`M${38 + i * 44} 126v6`) + txt(38 + i * 44, 151, i),
      ) +
      txt(170, 174, "Interval Δt (s)"),
    185,
  );
}
function potentialDifference(a, b) {
  const level = (v) => 157 - v * 14;
  const guides = repeat(
    4,
    (i) =>
      path(`M36 ${level(i * 3)}H317`, lightGuide) +
      txt(16, level(i * 3) + 5, i * 3),
  );
  const span =
    a === b
      ? ""
      : path(
          `M159 ${level(a)}H181M159 ${level(b)}H181M170 ${level(a)}V${level(b)}`,
        ) + circuitArrow(170, level(a), a > b ? -90 : 90);
  const points = [a, b]
    .map((v, i) => {
      const x = i ? 256 : 84,
        y = level(v);
      return (
        path(`M${x} ${y}H170`, dashed) +
        dot(x, y, 4) +
        txt(x, y - 12, `${i ? "B" : "A"}  ${v} V`)
      );
    })
    .join("");
  return svg(
    `A is at ${a} volts, B is at ${b} volts. A minus B is ${a - b} volts.`,
    guides +
      path("M36 28V157H317") +
      points +
      span +
      txt(170, 183, "Common reference · 0 V"),
    195,
  );
}

function junctionFlow(upper) {
  const lower = 5 - upper;
  return svg(
    `5 mA enters the node. ${upper} mA flows through the upper path and ${lower} mA through the lower path.`,
    path("M16 87H148V38H322M148 87V136H322") +
      circuitArrow(92, 87) +
      dot(148, 87, 4) +
      txt(80, 70, "Iₜ = 5 mA") +
      [upper, lower]
        .map((value, i) => {
          const y = i ? 136 : 38;
          return (
            (value ? circuitArrow(233, y) : "") +
            txt(232, y - 15, (i ? "I₂ = " : "I₁ = ") + value + " mA")
          );
        })
        .join(""),
    156,
  );
}

function toleranceBands(measured) {
  const marker = 170 + 1.32 * (measured - 1000);
  const labels = ["Brown", "Black", "Red", "Gold"];
  const values = ["1", "0", "×100", "±5%"];
  const positions = [70, 125, 179, 270];
  const shell =
    path("M8 57H332") +
    path(
      "M50 33H86Q98 39 110 39H229Q241 39 253 33H290Q302 33 302 45V69Q302 81 290 81H253Q241 75 229 75H110Q98 75 86 81H50Q38 81 38 69V45Q38 33 50 33Z",
      white,
    );
  return svg(
    `Brown, black, red, gold. Nominal 1000 Ω, tolerance 950 to 1050 Ω. Measured ${measured} Ω.`,
    shell +
      positions
        .map((x, i) => {
          const y = i === 0 || i === 3 ? 34 : 40;
          return (
            path(
              `M${x} ${y}V${114 - y}`,
              `stroke-width="10" stroke="${["#888", "#333", "#666", "#aaa"][i]}"`,
            ) +
            path(`M${x} 21V${y - 4}M${x} ${118 - y}V93`, 'stroke="#aaa"') +
            txt(x, 15, labels[i]) +
            txt(x, 110, values[i])
          );
        })
        .join("") +
      path(
        "M104 149H236",
        'stroke="#ddd" stroke-width="15" stroke-linecap="butt"',
      ) +
      path("M38 149H302M104 139V159M236 139V159") +
      txt(104, 179, "950 Ω") +
      txt(236, 179, "1050 Ω") +
      path(`M${marker} 127v19`) +
      circuitArrow(marker, 146, 90),
    191,
  );
}

function capacitorPlates(volts) {
  const charge = 10 * volts;
  return svg(
    `A 10 microfarad capacitor at ${volts} volts has ${charge} microcoulombs on the left plate and ${-charge} microcoulombs on the right.`,
    path("M20 94H91M249 94H320M91 23V165M249 23V165") +
      txt(91, 15, "Q = " + (volts ? "+" : "") + charge + " µC") +
      txt(249, 15, (volts ? "−" : "") + charge + " µC") +
      repeat(volts, (i) => {
        const y = 94 + (i - (volts - 1) / 2) * 27;
        return (
          particle(107, y, true) +
          particle(233, y, false) +
          path(`M122 ${y}H218`) +
          circuitArrow(218, y)
        );
      }),
    178,
  );
}
function seriesLoop(r1, r2, divider) {
  const current = 6 / (r1 + r2),
    v1 = fmt(current * r1),
    v2 = fmt(current * r2);
  const body =
    path(
      "M48 85V16H174V38h-9v36h18V38h-9M174 74V110h-9v36h18V110h-9M174 146V168H48V99M30 85h36M38 99h20",
    ) +
    sourcePolarity(17, 92) +
    txt(99, 98, divider ? "Vᵢ = 6 V" : "6 V") +
    circuitArrow(116, 16) +
    txt(112, 60, `R₁  ${r1} kΩ`) +
    txt(112, 132, `R₂  ${r2} kΩ`) +
    txt(226, 60, v1 + " V") +
    txt(226, 132, v2 + " V") +
    (divider
      ? path("M174 92H287M174 168H287") +
        dot(174, 92) +
        dot(287, 92) +
        dot(287, 168) +
        txt(305, 97, "+") +
        txt(305, 173, "−") +
        txt(304, 132, "Vₒ")
      : path("M274 38H284V146H274") + txt(308, 98, "6 V"));
  return svg(
    `Series current ${fmt(current)} mA. The ${r1} kΩ resistor drops ${v1} V and the ${r2} kΩ resistor drops ${v2} V.`,
    body,
    190,
  );
}
function parallelLoop(r1, r2) {
  const branch = (x, r, i) =>
    path("M" + x + " 17v49h-9v42h18V66h-9m0 42v49") +
    circuitArrow(x, 52, 90) +
    txt(x + 45, 48, fmt(6 / r) + " mA") +
    txt(x + 38, 93, "R" + (i ? "₂" : "₁")) +
    txt(x + 38, 116, r + " kΩ");
  return svg(
    `6 V across each branch. The ${r1} kΩ branch carries ${fmt(6 / r1)} mA and the ${r2} kΩ branch carries ${fmt(6 / r2)} mA.`,
    path("M38 80V17H249M38 94V157H249M20 80h36M28 94h20") +
      sourcePolarity(10, 87) +
      txt(72, 92, "6 V") +
      dot(123, 17) +
      dot(123, 157) +
      branch(123, r1, 0) +
      branch(249, r2, 1),
    173,
  );
}
function rcCircuit(r, c, source) {
  return svg(
    `${source} through ${r} kΩ, output across ${c} µF.`,
    path(
      "M46 69V23H99V14H157V32H99V23M157 23H274M199 23V72M180 72H218M180 84H218M199 84V131M46 85V131H274",
    ) +
      (source === "5 V"
        ? path("M28 69H64M36 85H56") + sourcePolarity(17, 77)
        : '<circle cx="46" cy="77" r="20" fill="white"/>' +
          path("M33 77q6.5-16 13 0t13 0")) +
      txt(102, 82, source) +
      txt(128, 54, "R = " + r + " kΩ") +
      txt(138, 105, "C = " + c + " µF") +
      dot(199, 23) +
      dot(199, 131) +
      dot(274, 23) +
      dot(274, 131) +
      txt(292, 29, "+") +
      txt(292, 136, "−") +
      txt(292, 83, "Vₒ"),
    151,
  );
}
const cell =
  path("M52 73V26H136M204 26H288V130H52V87M34 73H70M42 87H62") +
  sourcePolarity(24, 80);
const resistor = path("M136 17H204V35H136Z");
const fmt = (v) => Number(v.toFixed(3));
function particle(x, y, positive) {
  const sign = positive ? "M-4 0H4M0-4V4" : "M-4 0H4";
  return `<g transform="translate(${x} ${y})">
    <circle r="9" fill="${positive ? "white" : "currentColor"}"/>
    ${path(sign, positive ? "" : 'stroke="white"')}
  </g>`;
}

function transferFigure(count) {
  const x = (i) => 27 + 28 * i;
  const objects = [0, 234]
    .map(
      (offset) =>
        `<g transform="translate(${offset} 0)">
      <rect x="5" y="58" width="156" height="100" stroke="#999" fill="#fafafa"/>
      ${repeat(5, (i) => particle(x(i), 108, true))}
      ${offset ? repeat(5, (i) => particle(x(i), 136, false)) : ""}
    </g>`,
    )
    .join("");
  const gaps = repeat(
    5,
    (i) =>
      `<circle cx="${x(i)}" cy="136" r="9" stroke="#aaa" stroke-dasharray="2 3"/>`,
  );
  const moving = repeat(
    5,
    (i) =>
      `<g class="electron" style="transform:translate(${i < count ? 234 : 0}px,${i < count ? -56 : 0}px)">
      ${particle(x(i), 136, false)}
    </g>`,
  );
  const left = count ? "+" + count + "e" : "0";
  const right = count ? "−" + count + "e" : "0";
  const label = count === 1 ? "1 electron" : count + " electrons";
  return svg(
    `${label} transferred from left to right. Left charge ${left}, right charge ${right}. Total charge zero.`,
    `<g stroke-width="1.35">
      ${txt(200, 17, "n = " + label)}
      ${path("M83 47Q200 6 317 47l-11 2m11-2-7-8", count ? "" : 'opacity="0"')}
      ${objects}${gaps}${moving}
      ${txt(83, 183, count ? "Positive" : "Neutral")}
      ${txt(317, 183, count ? "Negative" : "Neutral")}
      <g class="balance">${txt(83, 217, left)}${txt(200, 217, "+")}${txt(317, 217, right)}</g>
      ${path("M54 229H346", 'stroke="#ccc" stroke-width="1"')}
      ${txt(200, 254, "Total charge = 0 C")}
    </g>`,
    262,
    400,
  );
}
function draw(kind, values, withWorking = false) {
  const [a, b] = values;
  const result = (body, s) =>
    withWorking && ["ohm","power","flow","plates","reactanceCurve","periodWave","led"].includes(kind) ? body :
    body + '<div style="text-align:center"><strong>' + s + "</strong></div>";
  switch (kind) {
    case "board":
      return board(a);
    case "probes":
      return terminals(a, b, false);
    case "faultPath":
      return terminals(a, b, true);
    case "branches":
      return result(branchMeter(a), "Meter = " + [9, 6, 3][a] + " mA");
    case "scopeTrace":
    case "offsetWave":
    case "periodWave":
    case "phaseWave":
    case "filterWave":
      return result(...waveform(kind, a));
    case "reactanceCurve": {
      const xc = (f) => 1e6 / (2 * Math.PI * f);
      return result(
        plot(1000, 1600, "Frequency f (Hz)", "Reactance Xc (Ω)", xc, a, 100),
        "Reactance = " + fmt(xc(a)) + " Ω",
      );
    }
    case "transfer":
      return transferFigure(a);
    case "flow":
      return result(chargeFlow(a), `6 C / ${a} s = ${fmt(6 / a)} A`);
    case "potential":
      return result(potentialDifference(a, b), `A − B = ${a - b} V`);
    case "ohm":
      return result(
        svg(
          `${a} V across ${b} kΩ gives ${fmt(a / b)} mA.`,
          cell +
            resistor +
            txt(170, 59, "R = " + b + " kΩ") +
            (a ? circuitArrow(100, 26) : "") +
            txt(195, 105, "I = " + fmt(a / b) + " mA") +
            txt(108, 82, "V = " + a + " V"),
        ) + plot(6, 6, "Voltage (V)", "Current (mA)", (v) => v / b, a),
        "I = " + fmt(a / b) + " mA",
      );
    case "power":
      return result(
        plot(6, 360, "Voltage (V)", "Power (mW)", (v) => (1000 * v * v) / b, a),
        "P = " + fmt((1000 * a * a) / b) + " mW",
      );
    case "switch":
      return result(
        svg(
          "Switch " + (a ? "closed" : "open") + " in a series loop",
          cell +
            resistor +
            path("M126 130H214", 'stroke="white" stroke-width="5"') +
            dot(126, 130) +
            dot(214, 130) +
            path(
              a ? "M126 130H214M80 26H112l-7-5m7 5-7 5" : "M126 130L207 97",
            ) +
            dot(288, 50) +
            dot(288, 103) +
            txt(307, 55, "A") +
            txt(307, 108, "B") +
            txt(170, 58, "1 kΩ") +
            txt(88, 85, "3 V"),
        ),
        a ? "Closed · 3 mA" : "Open · 0 mA",
      );
    case "series":
    case "divider":
      return result(
        seriesLoop(a, b, kind === "divider"),
        "I = " +
          fmt(6 / (a + b)) +
          " mA" +
          (kind === "divider"
            ? " · Vₒ = " + fmt((6 * b) / (a + b)) + " V"
            : " · R = " + (a + b) + " kΩ"),
      );
    case "parallel":
      return result(
        parallelLoop(a, b),
        "Total = " + fmt(6 / a + 6 / b) + " mA",
      );
    case "junction":
      return result(junctionFlow(a), `5 mA = ${a} mA + ${5 - a} mA`);
    case "bands":
      return result(
        toleranceBands(a),
        `${a} Ω · ${Math.abs(a - 1000) <= 50 ? "Within tolerance" : "Outside tolerance"}`,
      );
    case "plates":
      return result(capacitorPlates(a), `10 µF × ${a} V = ${10 * a} µC`);
    case "rc":
      return result(
        rcCircuit(a, b, "5 V") +
          plot(
            1000,
            5,
            "Time (ms)",
            "Voltage (V)",
            (t) => 5 * (1 - Math.exp(-t / (a * b))),
            a * b,
          ),
        "τ = " + a * b + " ms · V(τ) ≈ 3.16 V",
      );
    case "ramp":
      return result(
        plot(1, 200, "Time (ms)", "Current (mA)", (t) => 100 * a * t, 1),
        `ΔI = ${100 * a} mA in 1 ms`,
      );
    case "led":
      return result(
        svg(
          `5 V supply. A ${a} Ω resistor drops 3 V. The LED drops 2 V and carries about ${fmt(3000 / a)} mA.`,
          cell +
            resistor +
            txt(170, 60, "R = " + a + " Ω") +
            txt(170, 88, "3 V") +
            circuitArrow(100, 26) +
            txt(108, 85, "Vs = 5 V") +
            path("M275 68h26l-13 22Z", white) +
            path("M275 90h26M308 71l18-16h-7m7 0v7M308 89l18-16h-7m7 0v7") +
            txt(239, 85, "Vf = 2 V"),
        ),
        "I ≈ " + fmt(3000 / a) + " mA",
      );
    default:
      return drawAdvanced(kind, values);
  }
}

const choice = (name, labels, value = 0) => [
  name,
  0,
  labels.length - 1,
  1,
  value,
  "",
  labels,
];
Object.assign(controls, {
  board: [choice("Hole", [..."ABCDEFGHIJ"], 4)],
  probes: [choice("Positive", [..."ABC"], 1), choice("Common", [..."ABC"], 2)],
  branches: [choice("Meter", ["Total", "Branch 1", "Branch 2"])],
  faultPath: [choice("Open path", ["None", "Upper", "Lower"])],
  scopeTrace: [["Time / div", 0.25, 1, 0.25, 0.5, "ms"]],
  offsetWave: [["DC offset", -2, 2, 0.5, 1, "V"]],
  periodWave: [["Frequency", 125, 1000, 125, 500, "Hz"]],
  phaseWave: [["Lag", 0, 180, 15, 90, "°"]],
  reactanceCurve: [["Frequency", 100, 1000, 100, 100, "Hz"]],
  filterWave: [["Frequency", 10, 500, 1, 159, "Hz"]],
});

function terminals(a, b, fault) {
  const nodes = [6, 3, 0];
  const mid = fault ? [3, 0, 6][a] : 3;
  const reading = fault ? mid : nodes[a] - nodes[b];
  const tap = (i) => [22, 102, 182][i];
  const probe = (i, y, common) => {
    // A white gap at a crossover distinguishes it from a joined conductor.
    const wire = `M132 ${tap(i)}C164 ${tap(i)} 189 ${y} 230 ${y}`;
    return (
      path(wire, 'stroke="white" stroke-width="5"') +
      path(wire, common ? dashed : "") +
      dot(230, y)
    );
  };
  const leg = (y, open) =>
    path(
      `M132 ${y}v20` +
        (open ? "l18 37m-18 3" : "h-10v40h20v-40h-10m0 40") +
        "v20",
    ) + (open ? dot(132, y + 20) + dot(132, y + 60) : "");
  const meter =
    path("M230 58H330V146H230Z", white) +
    path("M260 102H320", lightGuide) +
    txt(290, 95, reading + " V") +
    txt(248, 82, "+") +
    txt(261, 132, "COM") +
    probe(a, 77, false) +
    probe(b, 127, true);
  const midProbe =
    path("M132 102H220") + dot(220, 102) + txt(260, 107, mid + " V");
  const body =
    path("M38 94V22H132M38 110V182H132M21 94H55M29 110H47") +
    sourcePolarity(10, 102) +
    txt(72, 107, "6 V") +
    leg(22, fault && a === 1) +
    leg(102, fault && a === 2) +
    txt(85, 67, fault && a === 1 ? "Open" : "1 kΩ") +
    txt(85, 147, fault && a === 2 ? "Open" : "1 kΩ") +
    (fault ? midProbe : meter) +
    nodes
      .map((_, i) => dot(132, tap(i)) + txt(114, tap(i) - 6, "ABC"[i]))
      .join("");
  const detail = fault
    ? ["Both paths closed", "Upper path open", "Lower path open"][a]
    : `Positive probe at ${"ABC"[a]}, common at ${"ABC"[b]}`;
  return svg(
    `${detail}. ${fault ? "Midpoint" : "Meter"} reads ${reading} V relative to ${fault ? "C" : "the common probe"}.`,
    body,
    205,
  );
}
function board(hole) {
  const x = (i) => 24 + 30 * i + (i >= 5 ? 22 : 0);
  return svg(
    "Row 2, hole " +
      "ABCDEFGHIJ"[hole] +
      ", " +
      (hole < 5 ? "A through E" : "F through J") +
      " connected",
    repeat(3, (r) =>
      repeat(2, (g) => {
        const y = 55 + r * 40,
          active = r === 1 && g === Math.floor(hole / 5);
        return (
          `<rect x="${x(g * 5) - 12}" y="${y - 12}" width="144" height="24" rx="12" fill="${active ? "#ccc" : "#f6f6f6"}" stroke="${active ? "#555" : "#ddd"}"/>` +
          repeat(
            5,
            (j) =>
              `<circle cx="${x(g * 5 + j)}" cy="${y}" r="5" fill="${active ? "#555" : "white"}"/>`,
          )
        );
      }),
    ) +
      repeat(10, (i) => txt(x(i), 24, "ABCDEFGHIJ"[i])) +
      repeat(3, (i) => txt(170, 60 + i * 40, i + 1)) +
      `<circle cx="${x(hole)}" cy="95" r="10"/>`,
    170,
  );
}
function branchMeter(a) {
  const current = [9, 6, 3][a];
  return svg(
    "Meter reads " +
      current +
      " mA in " +
      ["the common path", "branch one", "branch two"][a],
    path(
      "M38 88V28H265V78h-10v42h20V78h-10M265 120V167H38V102M20 88H56M28 102H48M150 28V78h-10v42h20V78h-10M150 120V167",
    ) +
      dot(150, 28) +
      dot(150, 167) +
      sourcePolarity(10, 95) +
      txt(73, 100, "6 V") +
      txt(107, 105, "1 kΩ") +
      txt(222, 105, "2 kΩ") +
      circuitArrow(150, 145, 90) +
      circuitArrow(265, 145, 90) +
      circuitArrow(121, 28) +
      txt(197, 147, "I₁  6 mA") +
      txt(302, 147, "I₂  3 mA") +
      `<circle cx="${[85, 150, 265][a]}" cy="${a ? 53 : 28}" r="17" fill="white"/>` +
      txt([85, 150, 265][a], a ? 58 : 33, "A"),
    190,
  );
}
function response(f) {
  const ratio = 2 * Math.PI * f * 0.001;
  return { gain: 1 / Math.hypot(1, ratio), lag: Math.atan(ratio) };
}
function waveform(kind, a) {
  const scope = kind === "scopeTrace",
    filter = kind === "filterWave",
    phase = kind === "phaseWave";
  const period = kind === "periodWave" ? 1000 / a : filter ? 1000 / a : 2;
  const span = scope
    ? 8 * a
    : filter
      ? 2 * period
      : kind === "periodWave"
        ? 8
        : 4;
  const offset = kind === "offsetWave" ? a : 0;
  const { gain, lag } = filter
    ? response(a)
    : { gain: scope ? 2 : 1, lag: phase ? (a * Math.PI) / 180 : 0 };
  const scale = scope || kind === "offsetWave" ? 24 : 56;
  const X = (t) => fmt(44 + (260 * t) / span);
  const Y = (v) => fmt(114 - scale * v);
  const trace = (amp, angle, dc) =>
    repeat(321, (i) => {
      const t = (i * span) / 320;
      return (
        (i ? "L" : "M") +
        X(t) +
        " " +
        Y(dc + amp * Math.sin((2 * Math.PI * t) / period - angle))
      );
    });
  const result = scope
    ? "500 Hz · 4 V peak to peak"
    : filter
      ? "Output peak = " + fmt(gain) + " V"
      : phase
        ? "Delay = " + fmt((period * a) / 360) + " ms"
        : kind === "periodWave"
          ? "Period = " + fmt(period) + " ms"
          : "Range = " + (offset - 1) + " to " + (offset + 1) + " V";
  const comparison = phase || filter;
  const peak = period * (0.25 + lag / (2 * Math.PI));
  const axis =
    repeat(9, (i) => path(`M${X((i * span) / 8)} 42V186`, lightGuide)) +
    repeat(scale === 24 ? 7 : 3, (i) =>
      path(`M44 ${scale === 24 ? 42 + i * 24 : 58 + i * 56}H304`, lightGuide),
    ) +
    path("M44 42V186M44 114H304", 'stroke-width="1"') +
    txt(53, 18, "Voltage (V)") +
    repeat(3, (i) => {
      const level = (1 - i) * (scale === 24 ? 2 : 1);
      return txt(20, Y(level) + 5, level);
    }) +
    repeat(3, (i) => txt(X((span * i) / 2), 207, fmt((span * i) / 2))) +
    txt(253, 234, "Time (ms)");
  const reference = comparison
    ? path(trace(1, 0, 0), dashed)
    : kind === "offsetWave"
      ? path(`M44 ${Y(offset)}H304`, dashed)
      : "";
  const traceLine = path(trace(gain, lag, offset), 'stroke-width="2.3"');
  const bracket = (start, end) => path(`M${X(start)} 39V31H${X(end)}V39`);
  let marks = "";
  if (scope || kind === "periodWave") {
    marks =
      bracket(0, period) +
      txt(257, 18, "T = " + fmt(period) + " ms") +
      dot(X(0), 114) +
      dot(X(period), 114);
  } else if (comparison) {
    // At zero phase both peaks coincide, so a single dot is sufficient.
    marks =
      (lag ? bracket(period / 4, peak) + dot(X(period / 4), Y(1), 3) : "") +
      dot(X(peak), Y(gain), 4) +
      txt(252, 18, (phase ? "φ = " : "") + fmt((lag * 180) / Math.PI) + "° lag");
  }
  const description = comparison
    ? `Solid wave lags the dashed reference by ${fmt((lag * 180) / Math.PI)} degrees.`
    : scope
      ? `${a} milliseconds per division.`
      : kind === "periodWave"
        ? `${a} hertz.`
        : `Average ${offset} V.`;
  const figure = svg(
    `${description} ${result} over ${fmt(span)} milliseconds.`,
    axis + reference + traceLine + marks,
    245,
  );
  return [filter ? rcCircuit(1, 1, "1 V peak") + figure : figure, result];
}
