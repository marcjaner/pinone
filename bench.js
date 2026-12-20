// Device lessons use the same search, reader, model and bibliography as the rest of Pin One.
const benchParts = [...benchBasics, ...benchDevices];
const benchNames = {
  breadboard: ["breadboard", "protoboard", "solderless"],
  uno: ["arduino", "uno", "arduino uno", "uno r3", "atmega328p"],
  pushbutton: ["push button", "tactile switch", "button", "switch"],
  potentiometer: ["pot", "potentiometer", "variable resistor"],
  servo: ["servo", "sg90", "servo motor", "micro servo", "motor"],
  oled: ["oled", "display", "ssd1306", "screen"],
  ultrasonic: [
    "hc-sr04",
    "ultrasonic",
    "distance sensor",
    "rangefinder",
    "sonar",
  ],
};
function benchSearch(query) {
  const normalize = (s) => s.toLowerCase().replace(/²/g, "2").replace(/[^a-z0-9]/g, "");
  const term = normalize(
    query.replace(/esp32|es32|micropython|wiring|pinout|example|code/gi, ""),
  );
  if (term.length < 2 || /^esp?3?$/.test(term)) return "";
  const results = benchParts.filter((part) =>
    [part.title, ...benchNames[part.id]].some((name) =>
      normalize(name).startsWith(term),
    ),
  );
  const queryKey = normalize(query.replace(/wiring|pinout|example|code/gi, ""));
  const matches = hardwareGuides.filter((part) =>
    [part.title, part.id, ...part.aliases].some((name) =>
      normalize(name).startsWith(queryKey) ||
      (term.length >= 3 && normalize(name).startsWith(term)),
    ),
  );
  const links = matches.map((part) =>
    `<a class="board-result" href="#parts/${part.id}">${part.title}</a>`
  ).join("");
  if (!results.length) return links;
  const intent = /code|micropython/i.test(query)
    ? "code"
    : /pinout/i.test(query)
      ? "pinout"
      : /wir(ing|e)|esp32|es32/i.test(query)
        ? "wiring"
        : "overview";
  return results
    .map((part) => {
      const tabs = benchTabs(part);
      const target = tabs.includes(intent) ? intent : "overview";
      const href = "#parts/" + part.id;
      return (
        `<a class="board-result" href="${href}${target === "overview" ? "" : "/" + target}">${part.title}</a>` +
        (results.length > 1
          ? ""
          : `<div class="shortcuts">${tabs
              .filter((t) => t !== target)
              .map((t) => `<a href="${href}/${t}">${benchTabName(t)}</a>`)
              .join(
                "",
              )}${part.id === "breadboard" ? '<a href="#breadboard">Lesson</a>' : ""}</div>`)
      );
    })
    .join("") + links;
}
function benchTabs(part) {
  return [
    "overview",
    "pinout",
    "wiring",
    ...(part.code ? ["code"] : []),
    "practice",
  ];
}
function benchTabName(id) {
  return id[0].toUpperCase() + id.slice(1);
}
function benchBibliography(part) {
  const keys = part.refs.map((source, i) => {
    const key = "bench-" + part.id + "-" + i;
    sources[key] = source;
    return key;
  });
  const refs = { all: keys };
  for (const field of [
    "summary",
    "anatomy",
    "wiring",
    "answer",
    "code",
    "pins",
  ]) {
    refs[field] = (part.refFields?.[field] || [0]).map((i) => keys[i]);
  }
  return bibliography({ refs });
}
function benchPage(part, initial) {
  const { cite, list } = benchBibliography(part);
  const tabs = benchTabs(part);
  const state = { ...part.initial };
  const routes = part.lessons
    .map((id) => lessons.find((l) => l.id === id))
    .filter(Boolean);
  const micro = ["servo", "oled", "ultrasonic"].includes(part.id);
  const pins =
    { servo: [18], oled: [21, 22], ultrasonic: [25, 26] }[part.id] || [];
  const pinLinks = pins
    .map(
      (n) =>
        `<a class="bench-link" href="#devkit/${devkit.pins.find((p) => p.gpio === n).id}">ESP32 GPIO${n} →</a>`,
    )
    .join("");
  const base = "#parts/" + part.id;
  document.title = part.title + " · Pin One";
  main.classList.add("explorer");
  main.innerHTML = `<div class="meta"><a href="#hardware">Hardware</a> / ${part.category}</div>
 <h1>${part.title}</h1>
 <div class="modebar" role="group" aria-label="Explore ${part.title}">${tabs.map((id) => `<button data-tab="${id}">${benchTabName(id)}</button>`).join("")}</div>
 <div class="worktop bench">
  <div class="plate">
    <div class="model"></div>
    <div class="bench-controls">${part.controls}</div>
  </div>
  <div class="reader"></div>
 </div>
 <section class="bench-lessons"><h2>Related lessons</h2>${routes.map(entry).join("")}</section>
 ${list()}`;
  const work = $(".bench"),
    reader = work.querySelector(".reader");
  const update = hardwareModel(work.querySelector(".model"), part);
  const controls = work.querySelector(".bench-controls");
  function refresh() {
    update?.(state);
    controls.querySelectorAll("[data-field]").forEach((input) => {
      const value = state[input.dataset.field];
      if (value != null && input.value !== String(value)) input.value = value;
    });
    const press = controls.querySelector("[data-toggle=pressed]");
    if (press)
      press.textContent = state.pressed ? "Release button" : "Press button";
    controls
      .querySelectorAll("[data-toggle]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(state[b.dataset.toggle])),
      );
    work
      .querySelectorAll("[data-set]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(state[b.dataset.set]) === b.dataset.value,
        ),
      );
    const slider = controls.querySelector("input[type=range]");
    if (slider) {
      const output =
        controls.querySelector("output") || document.createElement("output");
      output.textContent =
        slider.value +
        ({ angle: "°", percent: "%", distance: " cm" }[slider.dataset.field] ||
          "");
      if (!output.parentNode) slider.after(output);
    }
    const illustration = reader.querySelector(".bench-figure");
    if (illustration) {
      const focus = illustration.contains(document.activeElement)
        ? document.activeElement.dataset.value
        : null;
      illustration.innerHTML = part.draw(state);
      if (focus != null)
        Array.from(illustration.querySelectorAll("[data-value]"))
          .find((el) => el.dataset.value === focus)
          ?.focus({ preventScroll: true });
    }
    const wiring = reader.querySelector(".bench-wiring");
    if (wiring)
      wiring.innerHTML =
        typeof part.diagram === "function" ? part.diagram(state) : part.diagram;
    const code = reader.querySelector("code");
    if (code)
      code.textContent =
        typeof part.code === "function" ? part.code(state) : part.code;
    const result = reader.querySelector(".bench-result");
    if (result)
      result.textContent =
        typeof part.expected === "function"
          ? part.expected(state)
          : part.expected;
  }
  function show(tab) {
    closeNote();
    main
      .querySelectorAll("[data-tab]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(tab === b.dataset.tab)),
      );
    const plot = '<div class="bench-figure"></div>';
    switch (tab) {
      case "overview":
        reader.innerHTML = `<p>${part.summary}${cite("summary")}</p>${plot}<h2>How it works</h2><p>${part.anatomy}${cite("anatomy")}</p>`;
        break;
      case "pinout":
        reader.innerHTML = `<h2>${part.id === "breadboard" ? "Contact groups" : "Pin functions"}</h2>
      <div class="bench-pins">${part.pins.map(([name, detail], i) => `<details ${i === 0 ? "open" : ""}><summary>${name}</summary><p>${detail}${cite("pins")}</p></details>`).join("")}</div>`;
        break;
      case "wiring":
        reader.innerHTML = `<h2>${micro ? "Connect to an ESP32" : part.id === "uno" ? "Set up the Uno" : part.id === "breadboard" ? "Make a connection" : "Connect to an Arduino Uno"}</h2>
      ${part.diagram ? '<div class="bench-wiring"></div>' : plot}
      <p>${part.wiring}${cite("wiring")}</p>
      ${micro ? pinLinks : ["pushbutton", "potentiometer"].includes(part.id) ? '<a class="bench-link" href="#parts/uno/pinout">Arduino Uno pinout →</a>' : ""}
      ${part.code ? '<button class="bench-next" data-next="code">See the code →</button>' : ""}`;
        break;
      case "code":
        reader.innerHTML = `<h2>${micro ? "MicroPython · ESP32" : "Arduino · Uno R3"}</h2>
      <button class="bench-next" data-next="wiring">Check the wiring →</button>
      <div class="snippet"><button data-copy aria-live="polite">Copy</button><pre><code></code></pre></div>
      <p><span class="bench-result"></span>${cite("code")}</p>`;
        break;
      case "practice":
        reader.innerHTML = `<h2>Check your understanding</h2><p>${part.question}</p>${plot}
      <details><summary>Show answer</summary><p>${part.answer}${cite("answer")}</p></details>`;
    }
    linkTerms(reader);
    reader.querySelectorAll("details").forEach(animateDisclosure);
    refresh();
  }
  function navigate(tab) {
    recordPage(base + (tab === "overview" ? "" : "/" + tab));
    show(tab);
    if (matchMedia("(max-width:760px)").matches && tab !== "overview")
      reader.scrollIntoView({ block: "start" });
  }
  controls.oninput = (e) => {
    const input = e.target,
      field = input.dataset.field;
    if (!field) return;
    state[field] =
      input.type === "range"
        ? Number(input.value)
        : field === "text" && part.normalizeText
          ? part.normalizeText(input.value)
          : input.value;
    refresh();
    if (input.type === "range") rangeFeedback(input);
  };
  main.onclick = (e) => {
    const b = e.target.closest(
      "[data-tab],[data-next],[data-toggle],[data-set],[data-copy]",
    );
    if (!b) return;
    const { tab, next, toggle, set, value } = b.dataset;
    if (tab || next) return navigate(tab || next);
    if (b.hasAttribute("data-copy")) return copySnippet(b);
    const previous = state[toggle || set];
    if (toggle) state[toggle] = !state[toggle];
    if (set)
      state[set] = typeof state[set] === "number" ? Number(value) : value;
    refresh();
    if (previous !== state[toggle || set]) pulse();
  };
  show(tabs.includes(initial) ? initial : "overview");
}
