function copySnippet(el) {
  function selectCode(code, el) {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.textContent = "Selected for manual copy";
  }
  const code = el.nextElementSibling.querySelector("code");
  if (!navigator.clipboard) return selectCode(code, el);
  navigator.clipboard
    .writeText(code.textContent)
    .then(() => {
      el.textContent = "Copied";
      setTimeout(() => (el.textContent = "Copy"), 1800);
    })
    .catch(() => selectCode(code, el));
}
const boardModes = [
  "Overview",
  "Pinout",
  "Power",
  "Communication",
  "Architecture",
  "Schematic",
  "Practice",
];
function boardSearch(query) {
  const q = query
    .toLowerCase()
    .replace(/i2c/g, "i²c")
    .replace(/^es32/, "esp32")
    .replace(/[\s_-]/g, "");
  if (q.length < 2) return "";
  const overview = `<a class="board-result" href="#devkit">${devkit.title}</a>`;
  const sections = boardModes.slice(1);
  const shortcut = (name) =>
    `<a href="#devkit/${name.toLowerCase()}">${name}</a>`;
  if (/^(es|esp|esp3|esp32|esp32devkitc?v?4?|devkitc?v?4?)$/.test(q))
    return (
      overview +
      '<div class="shortcuts">' +
      sections.map(shortcut).join("") +
      "</div>"
    );
  const topic = q.replace(/^esp32/, "").replace(/^pins?$/, "pinout");
  const section = sections.find((name) => name.toLowerCase() === topic);
  if (section && (q.startsWith("esp32") || topic === "pinout"))
    return shortcut(section) + overview;
  const hits = [];
  const link = (key, title) =>
    hits.push(`<a href="#devkit/${key}">ESP32 · ${title}</a>`);

  const term = q.replace(/esp32|pinout|pins?/g, "");
  if (term.length >= 2 || (/^esp32/.test(q) && /^\d$/.test(term))) {
    for (const p of devkit.pins) {
      const options = [
        p.id,
        p.label,
        p.name,
        "IO" + p.gpio,
        ...p.features,
        ...p.groups,
        ...p.features.flatMap((f) => f.split(" ")),
      ];
      if (options.some((t) => t.toLowerCase().replace(/[\s_-]/g, "") === term))
        link(p.id, p.id + " · " + p.name);
    }
    for (const i of devkit.items)
      if (
        (i.title + " " + i.id)
          .toLowerCase()
          .replace(/[\s_-]/g, "")
          .includes(term)
      )
        link(i.id, i.title);
  }
  if (!hits.length && /esp32|wroom|devkit/.test(q)) return overview;
  return hits.slice(0, 6).join("");
}
function pinExample(pin, cite) {
  const n = pin.gpio;
  if (
    n === null ||
    pin.flash ||
    pin.groups.includes("Boot") ||
    [1, 3].includes(n)
  )
    return "";
  let text, code;
  if (pin.groups.includes("I²C")) {
    text =
      "For a 3.3 V I²C breakout with pull-ups to 3.3 V, connect SDA to IO21, SCL to IO22 and share GND. The scan lists responding addresses.";
    code =
      "from machine import (\n    Pin, SoftI2C\n)\nbus = SoftI2C(\n    sda=Pin(21), scl=Pin(22),\n    freq=100000\n)\nprint(bus.scan())";
  } else if (pin.groups.includes("ADC")) {
    text =
      "Connect this input to GND on the USB-powered board to sample the low end. The result is a scaled count, not a voltage. It may be slightly above zero.";
    code =
      "from machine import Pin, ADC\nsensor = ADC(Pin(" +
      n +
      "))\nprint(sensor.read_u16())";
  } else {
    text =
      "With no peripheral attached, connect a pushbutton between this pin and GND. Run once with the switch open and again while pressed. The internal pull-up gives 1 when open and 0 when pressed.";
    code =
      "from machine import Pin\nkey = Pin(\n    " +
      n +
      ", Pin.IN, Pin.PULL_UP\n)\nprint(key.value())";
  }
  return `<details><summary>MicroPython example</summary><p>${text}${cite("boardCode")}</p><div class="snippet"><button data-option="copy" aria-live="polite">Copy</button><pre><code>${code}</code></pre></div></details>`;
}

function pinLesson(board, p, cite) {
  const { id, gpio, mode, groups } = p;
  const title =
    p.name + (p.gpio !== null && !/^\d+$/.test(p.label) ? " · " + p.label : "");
  const usage =
    board.power[p.label] ||
    (p.flash
      ? "This header is part of the link between the ESP32 and its program memory."
      : groups.includes("I²C")
        ? (gpio === 21
            ? "SDA is the wire that carries the message. Either device can send data over it. GPIO22 carries the clock."
            : "Each tick on SCL tells the receiver when to read one bit. GPIO21 carries the data.") +
          " This is the common Generic ESP32 assignment, configurable in software."
        : groups.includes("SPI")
          ? {
              18: "The controller sets the pace of each bit on the SPI clock.",
              19: "MISO carries data from the peripheral to the controller.",
              23: "MOSI carries data from the controller to the peripheral.",
              5: "Chip select tells a peripheral when to listen.",
            }[gpio] + " This is a conventional VSPI mapping."
          : groups.includes("UART")
            ? [1, 17].includes(gpio)
              ? "TX sends serial data to another device’s RX."
              : "RX receives serial data from another device’s TX."
            : groups.includes("DAC")
              ? "The digital-to-analog converter produces a variable analog output. This pin can also sample a voltage in ADC mode."
              : groups.includes("ADC")
                ? "An analog-to-digital converter samples the voltage here and returns a number. As a digital input the same pin reads a high or low level."
                : "A digital input senses a level. An output drives one.");
  const route =
    p.label === "GND"
      ? "Common ground plane"
      : p.pad
        ? "Module contact " + p.pad
        : "Regulator input rail";
  const source = groups.includes("I²C")
    ? "boardBus"
    : gpio === null
      ? "boardCircuit"
      : "boardModule";
  return `<div class="location">${id} · ${route}${cite("boardHeaders")}${cite("boardCircuit")}</div>
 <h2>${title}</h2><p class="pin-mode">${[mode, gpio !== null ? "3.3 V logic" : null, ...p.features].filter(Boolean).join(" · ")}</p>
 <p>${usage}${cite(source)}</p>
 ${p.warnings.map((t) => `<p class="caution">${t}${cite(p.flash || gpio === null ? "boardGuide" : p.input || t.startsWith("ADC") ? "boardGpio" : "boardModule")}</p>`).join("")}
 ${pinExample(p, cite)}
 ${gpio === 18 ? '<a class="bench-link" href="#parts/servo/wiring">Move a servo →</a>' : [21, 22].includes(gpio) ? '<a class="bench-link" href="#parts/oled/wiring">Display a message →</a>' : [25, 26].includes(gpio) ? '<a class="bench-link" href="#parts/ultrasonic/wiring">Measure distance →</a>' : ""}
 <a class="theory" href="#${gpio === null ? "power" : groups.includes("ADC") ? "voltage" : "binary"}">${gpio === null ? "Power and energy" : groups.includes("ADC") ? "Voltage" : "Binary numbers"} →</a>`;
}
const boardExercises = [
  {
    question: "Which pin carries I²C data on the default Generic ESP32 bus?",
    signal: "Sensor SDA",
    direction: "both",
    answer: [21],
    hint: "Find the data line on J3, just below RX.",
    why: "GPIO21 is SDA. It carries data in both directions. GPIO22 carries the clock.",
    source: "boardBus",
  },
  {
    question: "Which pin receives data from the USB serial bridge?",
    signal: "Bridge TX",
    direction: "in",
    answer: [3],
    hint: "Read the labels from the ESP32’s perspective. A transmitter connects to a receiver.",
    why: "The bridge transmits to RX, which is GPIO3 on the ESP32. GPIO1 carries the reply.",
    source: "boardCircuit",
  },
  {
    question: "Which ADC1 pin can only act as an input?",
    signal: "Sensor output",
    direction: "in",
    answer: [34, 35, 36, 39],
    hint: "Look at the four contacts immediately below EN on J2. All four qualify.",
    why: "GPIO34, GPIO35, VP and VN all sample analog signals but cannot drive an output.",
    source: "boardGpio",
  },
  {
    question: "Which header pin connects to the BOOT button?",
    signal: "BOOT switch",
    direction: "in",
    answer: [0],
    hint: "Look for the number zero on J3. The label D0 belongs to flash memory.",
    why: "Pressing BOOT pulls GPIO0 low. The ESP32 samples that level during reset.",
    source: "boardCircuit",
  },
];

function pinFeedback(pin) {
  if (!pin.header)
    return (
      pin.title +
      " is on the board. Select a contact on one of the two outer headers."
    );
  if (pin.flash)
    return (
      pin.label + " carries flash traffic. Leave it free for program memory."
    );
  if (pin.gpio === null)
    return pin.label + " is a " + pin.mode.toLowerCase() + " connection.";
  const bus = pin.features.find((t) => /SPI|UART|I²C/.test(t));
  if (bus) return pin.name + " is " + bus + " in this mapping.";
  return (
    pin.name +
    " supports " +
    [pin.mode.toLowerCase(), ...pin.features].join(" · ") +
    "."
  );
}

function practiceView(state, cite) {
  const { step, solved, attempt, hint } = state;
  const task = boardExercises[step];
  if (!task) {
    const missed = boardExercises.filter((_, i) => !solved.has(i));
    return `<h2>${solved.size} of ${boardExercises.length} solved</h2>
   ${missed.map((t) => `<p>${t.why}${cite(t.source)}</p>`).join("")}
   <button data-option="restart">Practice again ↻</button>`;
  }
  const correct = solved.has(step);
  const shown = correct ? attempt.name : "?";
  const arrow = path(
    "M144 32H204l-7-5m7 5-7 5" +
      (task.direction === "both" ? "M144 32l7-5m-7 5 7 5" : ""),
  );
  const diagram = svg(
    task.signal +
      (task.direction === "both" ? " exchanges data with " : " connects to ") +
      shown,
    path("M4 10H144V54H4ZM204 10H336V54H204Z", 'stroke="#aaa"') +
      arrow +
      txt(74, 38, task.signal) +
      txt(270, 38, shown),
    64,
  );
  const response = correct
    ? `<strong>Correct · ${attempt.id}</strong><p>${task.why}${cite(task.source)}</p>`
    : (attempt ? `<p>${pinFeedback(attempt)}</p>` : "") +
      (hint || attempt ? `<p>${task.hint}</p>` : "");
  const last = step === boardExercises.length - 1;
  return `<div class="exercise">
 <div class="location">Find a pin · ${step + 1} / ${boardExercises.length}</div>
 <h2>${task.question}</h2>${diagram}
 <div id="response">${response}</div>
 <div class="exercise-actions">
 ${!correct && !hint && !attempt ? '<button data-option="hint">Hint</button>' : ""}
 <button data-option="next">${correct ? (last ? "See results" : "Next question") : last ? "Skip to results" : "Skip"} →</button>
 </div></div>`;
}

function boardPage(board, initial) {
  const { cite, list } = bibliography(board);
  const modes = boardModes;
  const filters = [
    "All",
    "I/O",
    "Input only",
    "ADC",
    "DAC",
    "Touch",
    "Boot",
    "Flash",
    "Power",
    "Reset",
  ];
  const buses = ["I²C", "SPI", "UART"];
  const groupNotes = {
    All: "Each metal pin connects the board to a wire. IO means input or output. An input reads a signal and an output sends one. On this version each side has 19 pins, counted from the antenna toward USB. Other ESP32 boards can have a different layout.",
    "I/O":
      "Use the same pin to read a button in one project or switch a light in another. Your program sets the direction. Some also set boot options or carry serial data. Check the selected pin before wiring.",
    "Input only":
      "GPIO34, 35, 36 and 39 can sense a signal but cannot drive one. They have no internal pull resistors.",
    ADC: "ADC inputs turn a voltage into a number. Use ADC1 when Wi-Fi is active. The attenuation setting scales the voltage down inside the chip and changes the range it can measure.",
    DAC: "GPIO25 and GPIO26 have dedicated analog outputs. A DAC sets a voltage level directly, while PWM switches a digital output on and off.",
    Touch:
      "A touch channel senses a change in capacitance. The touch channel number and GPIO number are different.",
    Boot: "The chip reads these pins as it starts to decide how to load its program. External pull resistors can change how it starts.",
    Flash:
      "The module uses six contacts for program memory. Keep them free even though they are exposed on the headers.",
    Power:
      "The three GND contacts share a return. Choose only one supply input. GPIO uses 3.3 V logic.",
    Reset: "EN is a dedicated enable input. A low pulse resets the processor.",
    "I²C":
      "A screen and a sensor can share the same two signal wires. Together these wires form a bus. I²C is the set of rules the devices use to talk. The ESP32 sends an address to choose which device should answer.</p><p>In this example, SDA on GPIO21 carries the message. SCL on GPIO22 carries the clock, a steady beat that tells the receiver when to read each bit. Both wires need pull-up resistors to 3.3 V so they return high between messages.",
    SPI: "SPI gives each device a separate signal that tells it when to listen. The ESP32 can send and receive at the same time. A conventional VSPI bus uses GPIO18 for clock, GPIO23 for controller output, GPIO19 for controller input and GPIO5 for chip select. GPIO5 also affects boot settings.",
    UART: "A UART sends a message one bit at a time. Connect the sender’s TX to the receiver’s RX and use the same speed at both ends. UART0 connects GPIO1 and GPIO3 to the USB bridge. GPIO17 and GPIO16 form a second TX and RX pair on this module.",
  };
  const getPin = (id) => board.pins.find((p) => p.id === id);
  const getItem = (id) => board.items.find((d) => d.id === id);
  let selected = getPin(initial) || getItem(initial);
  let mode = getPin(initial)
      ? "Pinout"
      : getItem(initial)
        ? "Architecture"
        : modes.find((m) => m.toLowerCase() === initial) || "Overview",
    filter = mode === "Communication" ? buses.find(bus => bus.toLowerCase() === location.hash.split("/")[2]) || "I²C" : "All",
    pressed = false,
    cut = false,
    back = false,
    zoom = false;
  document.title = board.title + " · Pin One";
  main.classList.add("explorer");
  const option = (value, label = value) =>
    `<button data-option="${value}">${label}</button>`;
  const target = (id, label) =>
    `<button data-pick="${id}">${label || getItem(id)?.title || getPin(id)?.name}</button>`;
  main.innerHTML = `<div class="meta"><a href="#hardware">Hardware</a> / Espressif</div>
 <h1>${board.title}</h1>
 <div class="modebar" aria-label="Inspection mode">${modes.map((m) => option(m)).join("")}</div>
 <div class="worktop">
 <div class="plate"><div class="model"></div><div class="plate-tools">${option("flip", "Rear view")}<output class="readout"></output>${option("zoom", "Zoom in")}</div>
 <div class="viewport"><div class="art"></div></div></div>
 <div class="reader"><div class="context"></div><div class="inspection" aria-live="polite"></div></div>
 </div>
 ${list()}`;
  const model = $(".model");
  let viewer;
  function refreshModel() {
    const use3d = ["Overview", "Architecture"].includes(mode);
    if (use3d && viewer === undefined) viewer = hardwareModel(model, board);
    model.hidden = !(viewer && use3d);
    $(".viewport").hidden = $(".plate-tools").hidden = !model.hidden;
    if (!model.hidden)
      viewer(mode, selected?.id, mode === "Architecture" && cut, pressed);
  }
  const practice = { step: 0, solved: new Set(), attempt: null, hint: false };
  function renderPractice() {
    paint();
    $(".inspection").innerHTML = practiceView(practice, cite);
  }
  function drawBoard() {
    $(".readout").textContent = "";
    $(".art").innerHTML = drawDevkit(board, back);
    $(".art").classList.toggle("zoomed", zoom);
    $("[data-option=flip]").textContent = back ? "Front view" : "Rear view";
    $("[data-option=zoom]").textContent = zoom ? "Zoom out" : "Zoom in";
    const view = $(".viewport");
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    view.scrollTop = 0;
    if (zoom && selected) {
      const focus = $(
        '.art [aria-label][data-target="' + selected.id + '"]',
      )?.getBoundingClientRect();
      if (focus) {
        const area = view.getBoundingClientRect();
        view.scrollLeft +=
          focus.left + focus.width / 2 - area.left - area.width / 2;
        view.scrollTop +=
          focus.top + focus.height / 2 - area.top - area.height / 2;
      }
    }
  }
  const chain = (...nodes) =>
    `<div class="chain">${nodes.map((n) => target(...n)).join("<span>→</span>")}</div>`;
  function context() {
    $(".worktop").classList.toggle("practicing", mode === "Practice");
    const tabs =
      mode === "Communication" ? buses : mode === "Pinout" ? filters : [];
    let html = tabs.length
      ? `<div class="filterbar">${tabs.map((v) => option(v)).join("")}</div>`
      : "";
    if (mode === "Power")
      html += chain(
        ["usb", "USB"],
        ["J2-19", "5 V rail"],
        ["regulator", "Regulator"],
        ["J2-1", "3V3"],
        ["module", "Module"],
      );
    if (mode === "Schematic")
      html += chain(
        ["usb", "D+ / D−"],
        ["bridge", "CP2102N"],
        ["J3-5", "RX"],
        ["module", "ESP32"],
      );
    $(".context").innerHTML = html;
    main
      .querySelectorAll(".modebar button,.filterbar button")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          [mode, filter].includes(b.dataset.option),
        ),
      );
  }
  function intro() {
    if (mode === "Pinout" || mode === "Communication") {
      const active = board.pins.filter(
        (p) => filter === "All" || p.groups.includes(filter),
      );
      return `<h2>${filter === "All" ? "Header map" : filter} · ${active.length}</h2><p>${groupNotes[filter]}${cite(filter === "I²C" ? "boardBus" : filter === "All" || filter === "Flash" ? "boardHeaders" : filter === "Boot" || filter === "SPI" ? "boardModule" : "boardGpio")}</p>
    <p>${mode === "Communication" ? "Your program can assign these signals to other suitable pins. " : ""}Never apply 5 V to a GPIO.${cite("boardGpio")}</p>
    <div class="index-links">${active.length <= 10 ? active.map((p) => target(p.id, p.id + " · " + p.name)).join("") : ""}</div>`;
    }
    if (mode === "Power")
      return `<h2>From USB to 3.3 V</h2><p>USB supplies 5 V. The regulator feeds the module at 3.3 V. The indicator monitors the 5 V rail, so a lit LED does not prove that the processor is running.${cite("boardCircuit")}</p>
   <p class="caution">Use one power input only. Choose Micro-USB, 5V with GND, or regulated 3V3 with GND. Combining supplies can damage the board.${cite("boardGuide")}</p>${target("led", "Inspect the indicator →")}`;
    if (mode === "Architecture")
      return `<h2>What’s under the metal cover?</h2>
      <p>The large board gives you places to plug in a cable and connect wires. The smaller board at the top is the module. Its metal cover shields the electronics beneath it.${cite("boardGuide")}</p>
      ${viewer ? option("cut", cut ? "Replace shield" : "Lift shield") : ""}
      <p>The ESP32 chip runs your instructions. A separate memory chip called flash keeps them even when you unplug the board. This ${board.variant} has 4 MB of flash.${cite("boardModule")}</p>
      <p>The zigzag strip above the cover is the antenna. It lets the chip send and receive radio signals over Wi-Fi and Bluetooth.${cite("boardModule")}</p>
      ${cut ? "<p>The cutaway shows the two chips in simplified positions.</p>" : ""}
      ${viewer ? "" : '<div class="index-links">' + board.items.map((i) => target(i.id)).join("") + "</div>"}`;
    if (mode === "Schematic")
      return `<h2>Trace the serial link</h2>
   <svg viewBox="0 0 310 146" role="img" aria-label="Bridge TX to GPIO3 RX, GPIO1 TX to bridge RX, shared ground">
   ${path("M4 8H100V110H4ZM210 8H306V110H210ZM100 48H210l-7-4m7 4-7 4M210 78H100l7-4m-7 4 7 4M52 110V127H258V110M155 127v6m-9 0h18m-14 5h10m-7 5h4")}
   ${txt(52, 30, "CP2102N") + txt(258, 30, "ESP32") + txt(75, 53, "TX") + txt(75, 83, "RX") + txt(258, 53, "RX · IO3") + txt(258, 83, "TX · IO1")}
   </svg><p>The two transmitters face opposite directions. Each drives the other device’s receiver. Both share the same ground.${cite("boardCircuit")}</p>
   <a class="source-link" target="_blank" rel="noopener" href="${sources.boardCircuit.url}">Full schematic ${externalIcon()}</a>`;
    return `<h2>What does this board do?</h2>
    <p>The ESP32 is a tiny computer called a microcontroller. You give it instructions, called a program, to react to things around it. This board lets you plug it into a computer and connect other parts.${cite("boardGuide")}</p>
    <h3>Make a light switch</h3>
    <p>In this simulation we’ve added a button and a small light called an LED. The program has one rule. Keep the light on while the button is down.</p>
    <div class="demo-action" data-on="${pressed}">${option("switch", pressed ? "Release button" : "Press button")}<output>${pressed ? "Light on" : "Light off"}</output></div>
    <p>A pin is a metal contact where you connect a wire. The ESP32 reads the button through ${target("J2-11", "GPIO27")} and controls the light through ${target("J3-2", "GPIO23")}. The board’s own power light stays independent.${cite("boardHeaders")}${cite("boardCircuit")}</p>
    ${option("Architecture", "Explore the board →")}
    <h3>Connect hardware</h3>
    <a class="bench-link" href="#parts/servo/wiring">Move a servo →</a>
    <a class="bench-link" href="#parts/oled/wiring">Display a message →</a>
    <a class="bench-link" href="#parts/ultrasonic/wiring">Measure distance →</a>`;
  }
  function paint() {
    const groups = {
      Power: ["usb", "regulator", "module", "led"],
      Architecture: ["antenna", "module", "bridge", "auto", "boot"],
      Schematic: ["bridge", "usb", "module", "J3-4", "J3-5"],
    };
    main.querySelectorAll("[data-target]").forEach((node) => {
      const id = node.dataset.target,
        p = getPin(id);
      const relevant = groups[mode]
        ? groups[mode].includes(id) ||
          (mode === "Power" && p?.groups.includes("Power"))
        : filter === "All" || p?.groups.includes(filter);
      node.classList.toggle("muted", !relevant && selected?.id !== id);
      node.classList.toggle(
        "highlight",
        !!relevant && (!!groups[mode] || filter !== "All"),
      );
      node.setAttribute("aria-pressed", selected?.id === id);
    });
  }
  function show() {
    closeNote();
    refreshModel();
    const tab = $(".modebar [aria-pressed=true]");
    if (tab)
      $(".modebar").scrollLeft = tab.offsetLeft - $(".modebar").offsetLeft - 10;
    if (mode === "Practice") return renderPractice();
    paint();
    let html;
    if (!selected) html = intro();
    else if (selected.header) html = pinLesson(board, selected, cite);
    else
      html = `<h2>${selected.title}</h2><p>${selected.text}${cite(selected.source)}</p><a href="#${selected.lesson}">${lessons.find((l) => l.id === selected.lesson).title} →</a>`;
    $(".inspection").innerHTML =
      (selected
        ? '<button class="return-mode" data-option="clear">← ' +
          mode +
          "</button>"
        : "") + html;
    linkTerms($(".inspection"));
    $(".inspection").querySelectorAll("details").forEach(animateDisclosure);
  }
  function pick(id) {
    if (mode === "Practice") {
      const task = boardExercises[practice.step];
      if (!task || practice.solved.has(practice.step)) return;
      practice.attempt = selected = getPin(id) || getItem(id);
      if (task.answer.includes(selected.gpio))
        practice.solved.add(practice.step);
      show();
      return;
    }
    selected = getPin(id) || getItem(id);
    if (selected.header && ["Overview", "Architecture"].includes(mode)) {
      mode = "Pinout";
      filter = "All";
      context();
    }
    if (back && !selected.header) {
      back = false;
      drawBoard();
    }
    show();
    recordPage("#devkit/" + id);
    if (
      matchMedia("(max-width:760px)").matches &&
      $(".inspection").getBoundingClientRect().top > innerHeight - 170
    )
      $(".reader").scrollIntoView({ block: "start" });
  }
  function act(el) {
    if (el.dataset.target || el.dataset.pick)
      return pick(el.dataset.target || el.dataset.pick);
    const action = el.dataset.option;
    if (action === "copy") return copySnippet(el);
    if (action === "cut" || action === "switch") {
      if (action === "cut") cut = !cut;
      else pressed = !pressed;
      selected = null;
      history.replaceState(
        null,
        "",
        mode === "Overview" ? "#devkit" : "#devkit/architecture",
      );
      show();
      if (!model.contains(el))
        $(".inspection [data-option=" + action + "]")?.focus({
          preventScroll: true,
        });
      return;
    }
    if (["next", "hint", "restart"].includes(action)) {
      if (action === "hint") practice.hint = true;
      else {
        if (action === "restart") {
          practice.step = 0;
          practice.solved.clear();
        } else practice.step++;
        selected = practice.attempt = null;
        practice.hint = false;
      }
      show();
      return;
    }
    if (action === "zoom" || action === "flip") {
      if (action === "zoom") zoom = !zoom;
      else {
        back = !back;
        if (back && selected && !selected.header) selected = null;
      }
      history.replaceState(
        null,
        "",
        selected && mode !== "Practice"
          ? "#devkit/" + selected.id
          : "#devkit/" + mode.toLowerCase(),
      );
      drawBoard();
      show();
      return;
    }
    selected = null;
    if (modes.includes(action)) {
      mode = action;
      filter = mode === "Communication" ? "I²C" : "All";
    } else if (action !== "clear") filter = action;
    if (mode === "Practice") selected = practice.attempt;
    const busPath = mode === "Communication" && filter !== "I²C" ? "/" + filter.toLowerCase() : "";
    recordPage(mode === "Overview" ? "#devkit" : "#devkit/" + mode.toLowerCase() + busPath);
    context();
    show();
    if (action === "Architecture" && !el.closest(".modebar"))
      $(".plate").scrollIntoView({ block: "nearest" });
    if (!modes.includes(action))
      main
        .querySelector(".filterbar [aria-pressed=true]")
        ?.focus({ preventScroll: true });
  }
  const readout = $(".readout");
  function describe(id) {
    const item = mode === "Practice" ? null : getPin(id) || getItem(id);
    readout.textContent =
      item?.title ||
      (item ? [item.name, item.features[0] || item.mode].join(" · ") : "");
  }
  const art = $(".art");
  art.onpointerover = art.onfocusin = (e) =>
    describe(e.target.closest("[data-target]")?.dataset.target);
  art.onpointerleave = art.onfocusout = () => describe();
  const root = main;
  root.onclick = (e) => {
    const el = e.target.closest("[data-option],[data-target],[data-pick]");
    if (el) act(el);
  };
  root.onkeydown = (e) => {
    if (e.target.matches("[data-target]") && ["Enter", " "].includes(e.key)) {
      e.preventDefault();
      act(e.target);
    }
  };
  drawBoard();
  context();
  show();
}
