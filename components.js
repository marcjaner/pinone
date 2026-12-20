// Each entry pairs a physical part with a lesson model. Part specifications
// are kept separate from the idealized numerical example.
const parts = [
  [
    "Passive components",
    "resistor",
    "Resistor",
    "resistors",
    "A resistor limits the flow of electric charge. Put one in the path to a light and increasing the resistance makes the light dimmer. Its two wire ends are interchangeable.",
    "Check resistance, tolerance and rated power. For a divider, compare the ratio of the two values. For a current limiter, calculate how much power the resistor will dissipate.",
    "With 3 V across 1 kΩ the current is 3 mA. The resistor converts 9 mW to heat.",
    ["resistance", "power", "divider"],
  ],
  [
    "Passive components",
    "capacitor",
    "Capacitor",
    "capacitors",
    "A capacitor stores energy as opposite charges build up on two surfaces separated by an insulator. After the supply is disconnected it can briefly keep a small light on.",
    "Check capacitance, working voltage and polarity. For timing, consider how the tolerance affects the delay.",
    "A 10 µF capacitor in series with 10 kΩ gives a time constant of 100 ms. Doubling either value doubles the delay to the same fraction of the final voltage.",
    ["rc", "reactance", "filter"],
  ],
  [
    "Passive components",
    "inductor",
    "Inductor",
    "inductors",
    "An inductor is a coil that resists sudden changes in current. As current builds up, the coil stores energy in a magnetic field.",
    "Look for inductance, winding resistance and the conditions used for the current rating. Coilcraft’s XAL40xx family lists separate saturation and heating limits.",
    "In the ideal model, 1 V across 10 mH changes the current by 100 mA in 1 ms. Winding resistance reduces the rate of rise as current grows.",
    ["current", "power"],
    [
      "XAL40xx",
      "Coilcraft",
      "https://www.coilcraft.com/en-us/products/power/shielded-inductors/molded-inductor/xal/xal40xx/",
      "Electrical specifications",
    ],
  ],
  [
    "Semiconductors",
    "diode",
    "Switching diode",
    "diode",
    "A diode acts like a one-way valve for current. The bar in its circuit symbol marks the end where current normally leaves, called the cathode.",
    "Compare forward voltage at a stated current, reverse voltage and switching time. On the Vishay 1N4148 the band identifies the cathode.",
    "In a constant-drop model with a 0.7 V forward drop, a 3 V source and 1 kΩ in series give about 2.3 mA. The actual drop depends on current and temperature.",
    ["junction", "led"],
    [
      "1N4148",
      "Vishay",
      "https://www.vishay.com/docs/81857/1n4148.pdf",
      "Small Signal Fast Switching Diodes",
    ],
  ],
  [
    "Semiconductors",
    "led",
    "Light-emitting diode",
    "led",
    "An LED is a diode that lights up when current flows through it from the anode to the cathode. A resistor can keep that current small enough to protect it.",
    "Compare forward voltage and light output at the same test current. Check the viewing angle when comparing apparent brightness.",
    "With a 5 V source and an estimated 2 V forward drop, a 600 Ω series resistor leaves about 5 mA through the LED.",
    ["diode", "series", "resistance"],
  ],
  [
    "Semiconductors",
    "bjt",
    "Bipolar transistor",
    "bjt",
    "A bipolar junction transistor lets a small current at one connection, the base, control a larger current between two others, the collector and emitter. This lets a weak signal switch a light.",
    "Check the gain range at the intended collector current. For a switching example, look at the base current used to specify saturation voltage. The 2N3904 is an NPN example.",
    "With a current gain of 100, a base current of 20 µA predicts 2 mA of collector current in the active region. A load that limits the current below this value changes the operating region.",
    ["junction", "mosfet"],
    [
      "2N3904",
      "onsemi",
      "https://www.onsemi.com/pdf/datasheet/2n3903-d.pdf",
      "General Purpose Transistors · Electrical characteristics",
    ],
  ],
  [
    "Semiconductors",
    "mosfet",
    "MOSFET",
    "mosfet",
    "A MOSFET can act as an electrically controlled switch. Two connections, the drain and source, carry the current. The voltage between a third connection, the gate, and the source controls the switch.",
    "Read the gate voltage used for the on-resistance specification. Threshold describes the onset of conduction at a specified current. The CSD17318Q2 is an N-channel example.",
    "If the source sits at 2 V and the gate at 5 V, the gate-to-source voltage is 3 V. The data sheet specifies a maximum on-resistance of 30 mΩ at 2.5 V gate drive and 16.9 mΩ at 4.5 V. Neither row gives an exact value at 3 V.",
    ["voltage", "bjt"],
    "CSD17318Q2",
  ],
  [
    "Analog devices",
    "op-amp",
    "Operational amplifier",
    "follower",
    "An op-amp turns a tiny difference between two input voltages into a much larger output change. Feeding part of the output back to the negative input lets you set how much the signal grows.",
    "Check the allowed input range and output swing for the chosen supply and load. The LM358 contains two amplifiers.",
    "For an ideal noninverting stage with 9 kΩ in the feedback path and 1 kΩ to the reference, gain is 10. A 100 mV input gives 1 V if the output can reach it.",
    ["noninverting", "inverting", "clipping"],
    "LM358",
  ],
  [
    "Analog devices",
    "comparator",
    "Comparator",
    "clipping",
    "A comparator answers a yes-or-no question. Is one voltage higher than the other? One input can come from a light sensor and the other can set the level that counts as dusk.",
    "Check the permitted input range and the output type. The LM393 has open-collector outputs. A pull-up provides the high level when the output transistor switches off.",
    "An ideal comparator with a 2 V reference at its inverting input changes state as its other input rises from 1.9 V to 2.1 V.",
    ["voltage", "divider"],
    "LM393",
  ],
  [
    "Analog devices",
    "timer",
    "555 timer",
    "rc",
    "A 555 timer can keep a light on briefly after a button press or make it blink repeatedly. It switches as a capacitor charges and discharges past set voltage levels.",
    "Read the timing diagrams for the chosen mode. The NE555 uses trigger and threshold inputs to control the start and end of an interval.",
    "In a single-pulse model the capacitor starts at zero and charges toward the supply. Reaching two thirds of the supply takes about 1.1 time constants, or 110 ms for 10 kΩ and 10 µF.",
    ["capacitors", "frequency"],
    "NE555",
  ],
  [
    "Digital devices",
    "nand",
    "NAND gate",
    "gates",
    "Think of two switches. A NAND gate gives a high output unless both inputs are high. On the diagram, 1 means high and 0 means low.",
    "Check the input thresholds and output drive at the selected supply. The SN74HC00 contains four independent two-input NAND gates.",
    "Connect both inputs to the same logic signal. When that signal is low the output is high. When high the output is low. The result is an inverter.",
    ["binary", "xor"],
    "SN74HC00",
  ],
  [
    "Digital devices",
    "xor",
    "Exclusive OR gate",
    "xor",
    "An XOR gate detects a difference. Its output is 1 when exactly one of its two inputs is 1. When the inputs match, the output is 0.",
    "The SN74HC86 contains four XOR gates. Compare propagation delay under the same supply and load conditions.",
    "For 1 + 1 the sum bit is zero and the carry bit is one. An XOR gate produces the sum and an AND gate produces the carry.",
    ["gates", "adder"],
    "SN74HC86",
  ],
  [
    "Digital devices",
    "flip-flop",
    "D flip-flop",
    "latch",
    "A D flip-flop remembers a single 0 or 1. The rising edge is the instant the clock changes from low to high. This part copies the value at D at that instant and keeps it until the next rising edge.",
    "The SN74HC74 has two rising-edge flip-flops. Check setup and hold times, and the behavior of the separate preset and clear inputs.",
    "With preset and clear inactive, a stable high D at the rising edge makes Q high after a propagation delay. Changing D later leaves Q unchanged until the next rising edge.",
    ["binary", "frequency"],
    "SN74HC74",
  ],
].map(
  ([
    category,
    id,
    title,
    lesson,
    definition,
    selection,
    example,
    links,
    device,
  ]) => {
    let key;
    if (device) {
      const [name, author, url, section] =
        typeof device === "string"
          ? [
              device,
              "Texas Instruments",
              "https://www.ti.com/product/" + device,
              "Product details and data sheet",
            ]
          : device;
      key = "part-" + id;
      sources[key] = { title: name, author, url, section };
    }
    return {
      category,
      id,
      title,
      lesson,
      definition,
      selection,
      example,
      links,
      key,
    };
  },
);
// Supplement the data sheet's related lessons with concrete uses in the course.
const lessonExamples = {
  charge: ["capacitor"],
  parallel: ["resistor"],
  kirchhoff: ["resistor"],
  breadboard: ["led", "resistor"],
  meter: ["resistor"],
  ammeter: ["led"],
  scope: ["timer"],
  fault: ["led", "resistor"],
  wave: ["timer"],
  phase: ["capacitor"],
  reactance: ["inductor"],
  filter: ["resistor"],
  carriers: ["diode"],
  gain: ["op-amp"],
};
const partIntroductions = {
  resistor:
    "A resistor limits the current in a circuit. Its resistance is measured in ohms (Ω).",
  capacitor:
    "A capacitor stores energy in the electric field between two conductors carrying opposite charges.",
  inductor:
    "A coil of wire stores energy in a magnetic field. The faster its current changes, the greater the voltage across it.",
  led: "An LED turns electrical energy into light when current flows through it in the forward direction.",
  diode: "A diode conducts much more easily in one direction than the other.",
  bjt: "A small current at the base controls a larger current through the collector.",
  mosfet:
    "The voltage between gate and source controls how easily current flows through the channel.",
  "op-amp":
    "An amplifier responds to the voltage difference between two inputs. Feedback sets the gain in many circuits.",
  comparator:
    "A comparator changes its output according to which input has the higher voltage.",
  timer:
    "This chip can produce a timed pulse. A resistor and capacitor can set the pulse length.",
  nand: "A NAND gate gives a low output only when every input is high.",
  xor: "A two-input XOR gate gives a high output when its inputs differ.",
  "flip-flop":
    "A D flip-flop remembers one bit. It samples its input at a clock edge.",
};
function relatedHardware(id) {
  const links = parts
    .filter(
      (p) =>
        p.lesson === id ||
        p.links.includes(id) ||
        lessonExamples[id]?.includes(p.id),
    )
    .sort((a, b) => Number(b.lesson === id) - Number(a.lesson === id))
    .map((p) => [`#parts/${p.id}`, p.title, p.id, partIntroductions[p.id]]);
  const boardExamples = {
    schematics: [
      "schematic",
      "Schematic",
      "Follow the two data lines between the USB interface and the ESP32.",
    ],
    power: [
      "power",
      "Power",
      "Follow power from the USB port to the regulator that supplies the ESP32.",
    ],
    breadboard: [
      "pinout",
      "Pinout",
      "Find the metal contacts that connect the board to a breadboard.",
    ],
    fault: [
      "led",
      "Power LED",
      "The power light can turn on even if the program never starts.",
    ],
    binary: [
      "architecture",
      "Architecture",
      "The chip runs instructions stored as bits in flash memory.",
    ],
    frequency: [
      "antenna",
      "Antenna",
      "The zigzag copper trace sends and receives radio waves.",
    ],
    voltage: [
      "regulator",
      "Regulator",
      "The regulator takes the USB supply down from 5 V to 3.3 V.",
    ],
    bjt: [
      "auto",
      "Automatic reset",
      "Two transistors help the computer restart the ESP32 when you upload a program.",
    ],
  };
  if (boardExamples[id]) {
    const [target, title, description] = boardExamples[id];
    links.push([
      "#devkit/" + target,
      "ESP32 · " + title,
      "devkit",
      description,
    ]);
  }
  if (typeof benchParts !== "undefined") {
    for (const p of benchParts) {
      if (!p.lessons.includes(id)) continue;
      const preview = [
        "#parts/" + p.id,
        p.title,
        p.id,
        p.summary.split(". ")[0].replace(/\.$/, "") + ".",
        "svg",
      ];
      if (p.id === id) links.unshift(preview);
      else links.push(preview);
    }
  }
  if (!links.length) return "";
  const controls =
    links.length > 1
      ? `<div class="preview-controls"><button aria-label="Previous part" data-step="-1">‹</button><span>1 / ${links.length}</span><button aria-label="Next part" data-step="1">›</button></div>`
      : "";
  return `<aside class="hardware-links" aria-label="Related hardware">
    <div class="preview-title"><a href="#hardware">Hardware</a>${controls}</div>
    <div aria-live="polite">${links
      .map(
        (
          [href, title, model, description, extension = "webp"],
          i,
        ) => `<div class="part-preview" ${i ? "hidden" : ""}>
      <a href="${href}"><img width="340" height="270" src="files/models/${model}.${extension}" alt=""><strong>${title} <span aria-hidden="true">→</span></strong></a>
      <p>${description}</p>
    </div>`,
      )
      .join("")}</div></aside>`;
}
function bindHardwarePreview(aside) {
  if (!aside) return;
  const items = aside.querySelectorAll(".part-preview");
  let current = 0;
  aside.querySelectorAll("[data-step]").forEach((button) => {
    button.onclick = () => {
      items[current].hidden = true;
      current =
        (current + Number(button.dataset.step) + items.length) % items.length;
      items[current].hidden = false;
      aside.querySelector(".preview-controls span").textContent =
        `${current + 1} / ${items.length}`;
    };
  });
}

function partPage(id) {
  const item = hardwareGuides.find((p) => p.id === id);
  if (item) return hardwareGuidePage(item);
  const device = benchParts.find((p) => p.id === id);
  if (device) return benchPage(device, location.hash.split("/")[2]);
  const part = parts.find((p) => p.id === id);
  if (!part) {
    document.title = "Hardware · Pin One";
    const catalog = [
      { id: "devkit", category: "Development boards", title: devkit.title },
      ...benchParts,
      ...hardwareGuides,
      ...parts,
    ];
    main.innerHTML =
      "<h1>Hardware</h1>" +
      [...new Set(catalog.map((p) => p.category))]
        .map(
          (group) =>
            `<section><div class="row"><h2>${group}</h2></div>${catalog
              .filter((p) => p.category === group)
              .map(
                (p) =>
                  `<a class="entry" href="${p.id === "devkit" ? "#devkit" : "#parts/" + p.id}">${p.title}<span>${p.id === "devkit" ? "Espressif" : sources[p.key]?.title || ""}</span></a>`,
              )
              .join("")}</section>`,
        )
        .join("");
    return;
  }
  const topic = lessons.find((l) => l.id === part.lesson);
  const reference =
    {
      resistor: "coreResistance",
      capacitor: "coreCapacitance",
      inductor: "coreMagnetic",
      diode: "advDiode",
      bjt: "advBjt",
      mosfet: "advSwitch",
      "op-amp": "advOpamps",
      nand: "advGates",
      xor: "advGates",
    }[part.id] ||
    part.key ||
    sourceIds(topic)[0];
  const { annotate, list } = bibliography({
    refs: { definition: [reference], selection: part.key ? [part.key] : [] },
  });
  document.title = part.title + " · Pin One";
  main.innerHTML = `<div class="meta"><a href="#hardware">Hardware</a> / ${part.category}</div>
 <h1>${part.title}</h1><div class="worktop"><div class="plate"><div class="model"></div><figure>${partFigure(part.id)}</figure></div><div class="reader"><p>${annotate("definition", part.definition)}</p>
 <h2>Reading the data sheet</h2><p>The model illustrates a common package. Check the exact shape and pin order in the data sheet for your part.</p><p>${annotate("selection", part.selection)}</p>
 <h2>Worked example</h2><p>${part.example}</p>
 <h2>Related lessons</h2>${[part.lesson, ...part.links].map((k) => entry(lessons.find((l) => l.id === k))).join("")}
 </div></div>${list()}`;
  linkTerms($(".reader"));
  hardwareModel($(".model"), part);
}

// Small device-level views keep the terminals or timing relationship visible.
function partFigure(id) {
  const wire = path("M42 56H125M215 56H298");
  switch (id) {
    case "resistor":
      return svg(
        "A resistor between two interchangeable leads",
        wire +
          path("M125 43H215V69H125Z") +
          txt(170, 30, "1 kΩ") +
          txt(170, 96, "3 V across the resistor"),
        105,
      );
    case "capacitor":
      return svg(
        "Two separate plates with equal and opposite charges",
        path("M36 56H151M189 56H304M151 14V98M189 14V98") +
          repeat(
            3,
            (i) =>
              particle(132, 28 + i * 28, true) +
              particle(208, 28 + i * 28, false),
          ),
        112,
      );
    case "inductor":
      return svg(
        "Inductor symbol with four loops",
        path("M38 60H106" + "a16 16 0 0 1 32 0".repeat(4) + "H302") +
          txt(170, 95, "10 mH"),
        110,
      );
    case "diode":
    case "led":
      return svg(
        "Anode at left and cathode bar at right" +
          (id === "led" ? ", with two outgoing light arrows" : ""),
        path("M38 65H148M192 65H302M148 41V89L192 65ZM192 41V89") +
          (id === "led"
            ? path("M175 37l27-26h-10m10 0v10M205 40l27-26h-10m10 0v10")
            : "") +
          txt(80, 94, "Anode") +
          txt(260, 94, "Cathode"),
        108,
      );
    case "bjt":
    case "mosfet": {
      const fet = id === "mosfet";
      return svg(
        fet
          ? "The gate is isolated from the drain-source channel"
          : "Base, collector and emitter of an NPN transistor",
        (fet
          ? path(
              "M60 70H148M148 34V104M160 34V104M160 39H197V12M160 99H197V127",
            )
          : path(
              "M60 70H150M150 31V109M150 50L197 25V12M150 90L197 115V127M197 115l-12-1m12 1-7-10",
            )) +
          txt(93, 56, fet ? "Gate" : "Base") +
          txt(245, 22, fet ? "Drain" : "Collector") +
          txt(245, 127, fet ? "Source" : "Emitter"),
        140,
      );
    }
    case "op-amp":
    case "comparator":
      return svg(
        "The upper input is noninverting and the lower input is inverting. Power connections omitted.",
        path("M65 45H122M65 95H122M122 10V130L236 70ZM236 70H300") +
          txt(139, 50, "+") +
          txt(139, 100, "−") +
          txt(271, 55, "Output"),
        140,
      );
    case "timer":
      return svg(
        "The capacitor voltage reaches two thirds of the supply after about 1.1 time constants",
        path("M44 28V133H302") +
          path("M44 63H302", dashed) +
          path("M154 63V133", dashed) +
          path(
            repeat(
              121,
              (i) =>
                (i ? "L" : "M") +
                fmt(44 + i * 2.1) +
                " " +
                fmt(28 + 105 * Math.exp(-i * 0.021)),
            ),
          ) +
          dot(44 + 100 * Math.log(3), 63) +
          txt(111, 51, "⅔ supply") +
          txt(154, 154, "1.1 RC"),
        165,
      );
    case "flip-flop":
      return svg(
        "At the rising clock edge Q takes the value of D. The diagram ignores delay.",
        txt(26, 30, "D") +
          txt(26, 75, "CLK") +
          txt(26, 120, "Q") +
          path(
            "M52 38H95V14H218V38H310M52 83H150V59H241V83H310M52 128H150V104H310",
          ) +
          path("M150 7V137", dashed),
        145,
      );
    case "xor":
    case "nand": {
      const nand = id === "nand";
      const out = nand ? [1, 1, 1, 0] : [0, 1, 1, 0];
      return svg(
        (nand ? "NAND" : "XOR") +
          " outputs " +
          out.join(", ") +
          " for inputs 00, 01, 10, 11",
        txt(87, 20, "A") +
          txt(158, 20, "B") +
          txt(253, 20, nand ? "NAND" : "XOR") +
          path("M49 32H291M202 5V154", 'stroke="#aaa"') +
          repeat(
            4,
            (i) =>
              txt(87, 56 + i * 30, Math.floor(i / 2)) +
              txt(158, 56 + i * 30, i % 2) +
              txt(253, 56 + i * 30, out[i]),
          ),
        165,
      );
    }
  }
}
