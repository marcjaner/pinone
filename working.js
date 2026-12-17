// Use the model's display units. The letter beside each control is the
// same quantity used in the circuit and in the general rule below it.
const controlSymbols = {
  transfer: ["n"],
  flow: ["Δt"],
  potential: ["V(A)", "V(B)"],
  ohm: ["V", "R"],
  power: ["V", "R"],
  junction: ["I₁"],
  plates: ["V"],
  rc: ["R", "C"],
  ramp: ["V"],
  led: ["R"],
  offsetWave: ["Vdc"],
  periodWave: ["f"],
  phaseWave: ["φ"],
  reactanceCurve: ["f"],
  filterWave: ["f"],
  pnBias: ["Vᴅ"],
  diodeDrop: ["Vᵢ"],
  npnCurrents: ["Iʙ"],
  fetPull: ["Vɢ"],
  ampSignal: ["A"],
  ampLimit: ["Vᵢ"],
  ampNegative: ["Vᵢ"],
  binaryPlaces: ["N"],
};
function controlLabel(kind, index, name) {
  const symbol = controlSymbols[kind]?.[index];
  return symbol ? `${name} ${symbol}` : name;
}
function working(kind, [a, b]) {
  const volts = [6, 3, 0];
  const rounded = (x) => (Math.abs(x - fmt(x)) < 1e-10 ? "= " : "≈ ") + fmt(x);
  switch (kind) {
    case "transfer":
      return a ? `Right object · Q = −${a}e` : "Both objects · Q = 0 C";
    case "flow":
      return `I = 6 C / ${a} s ${rounded(6 / a)} A`;
    case "potential":
      return `From B to A with Q = +2 C · ΔE = ${2 * (a - b)} J`;
    case "ohm":
      return `I = ${a} V / ${b} kΩ ${rounded(a / b)} mA`;
    case "power":
      return `P = (${a} V)² / ${b} Ω ${rounded((1000 * a * a) / b)} mW`;
    case "switch":
      return `V(A) = V(B) = ${a ? 0 : 3} V relative to the negative terminal`;
    case "series":
      return `R = ${a} kΩ + ${b} kΩ = ${a + b} kΩ`;
    case "parallel":
      return `1/R = 1/(${a} kΩ) + 1/(${b} kΩ) · R ${rounded((a * b) / (a + b))} kΩ`;
    case "junction":
      return "Iₜ = I₁ + I₂";
    case "divider":
      return `Vₒ = 6 V × ${b} / (${a} + ${b}) ${rounded((6 * b) / (a + b))} V`;
    case "bands":
      return `ΔR = 1,000 Ω × 5% = 50 Ω · Measured error ${Math.abs(a - 1000)} Ω`;
    case "plates":
      return `Q = 10 µF × ${a} V = ${10 * a} µC`;
    case "rc":
      return `τ = ${a} kΩ × ${b} µF = ${a * b} ms`;
    case "ramp":
      return `V = 10 mH × ${100 * a} mA / 1 ms = ${a} V`;
    case "led":
      return `I = (5 V − 2 V) / ${a} Ω ≈ ${fmt(3000 / a)} mA`;
    case "board":
      return a < 5
        ? "V(2A) = V(2E) on the left strip"
        : "V(2F) = V(2J) on the right strip";
    case "probes":
      return `V = ${volts[a]} V − ${volts[b]} V = ${volts[a] - volts[b]} V`;
    case "branches":
      return "Iₜ = 6 mA + 3 mA = 9 mA";
    case "scopeTrace":
      return `N ${rounded(2 / a)} divisions · T = 2 ms`;
    case "faultPath":
      return a
        ? "Intact resistor · V = 0 mA × 1 kΩ = 0 V"
        : "Each resistor · V = 3 mA × 1 kΩ = 3 V";
    case "offsetWave":
      return `At the first peak · v = ${a} V + 1 V = ${a + 1} V`;
    case "periodWave":
      return `f = 1 / T · T ${rounded(1000 / a)} ms · f = ${a} Hz`;
    case "phaseWave":
      return `Δt ${rounded(a / 180)} ms · T = 2 ms · φ = ${a}°`;
    case "reactanceCurve":
      return `Xc = 1 / (2π × ${a} Hz × 1 µF) ≈ ${fmt(1e6 / (2 * Math.PI * a))} Ω`;
    case "filterWave":
      return `fc = 1 / (2π × 1 kΩ × 1 µF) ≈ 159.15 Hz · f ${a < 1e3 / (2 * Math.PI) ? "<" : ">"} fc`;
    case "holeSteps":
      return "One hole at every step · n = 1, Q = +e";
    case "pnBias":
      return ["Vₚ < Vₙ · Vᴅ < 0", "Vₚ = Vₙ · Vᴅ = 0", "Vₚ > Vₙ · Vᴅ > 0"][a];
    case "diodeDrop":
      return a <= 0.7
        ? `${a} V − ${a} V = 0 V across R · I = 0 mA`
        : `I = (${a} V − 0.7 V) / 1 kΩ = ${fmt(diodeValues(a).current)} mA`;
    case "npnCurrents":
      return `I꜀ ≈ ${b} × ${a} µA = ${fmt((b * a) / 1000)} mA`;
    case "fetPull":
      return `Vɢꜱ = ${a} V − 0 V = ${a} V`;
    case "ampSignal":
      return `A = ${a / 2} V / 0.5 V = ${a}`;
    case "ampLimit":
      return `Vᵢ,ₘₐₓ = 3 V / 3 = 1 V · ${a > 1 ? "Clipping" : a === 1 ? "At the limit" : "Below the limit"}`;
    case "ampBuffer":
      return `Vₒ ≈ Vᵢ = 2 V with a ${a} kΩ load`;
    case "ampPositive":
      return `A = 1 + ${a} kΩ / 1 kΩ = ${a + 1}`;
    case "ampNegative":
      return `A = −${b} kΩ / 1 kΩ = −${b}`;
    case "binaryPlaces":
      return `N = ${[8, 4, 2, 1].map((w) => a & w).join(" + ")} = ${a}`;
    case "logicPair":
      return `Inputs A and B · n = 2 · 2² = 4 rows`;
    case "logicXor":
      return `Y = ${a} ⊕ ${b} = ${a ^ b}`;
    case "logicSum":
      return `${a} + ${b} = 2 × ${a & b} + ${a ^ b} = ${a + b}`;
    case "latchTime": {
      const [d, e, q] = latchStates(),
        i = a - 1;
      return `Qₙₑₓₜ = ${e[i]}·${d[i]} + ${1 - e[i]}·${q[i - 1] ?? 0} = ${q[i]}`;
    }
  }
}

// The current split above this section is a different circuit.
function voltageLoop() {
  return `<figure class="loop-example">${svg(
    "Clockwise loop. The source raises voltage by 9 V. Two resistors drop 4 V and 5 V.",
    path(
      "M48 81V38H108V29H160V47H108V38M160 38H288V68H279V110H297V68H288M288 110V144H48V95M30 81H66M37 95H59",
    ) +
      sourcePolarity(16, 88) +
      txt(97, 94, "+9 V") +
      txt(134, 18, "−4 V") +
      txt(240, 94, "−5 V") +
      circuitArrow(225, 38) +
      circuitArrow(159, 144, 180),
    164,
  )}
 <figcaption>Σ ΔV = 9 V − 4 V − 5 V = 0 V</figcaption></figure>`;
}
