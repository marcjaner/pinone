// Each direct answer points to a lesson where the reader can check the reasoning.
const questions = [
  [
    "What’s the difference between voltage and current?",
    "voltage",
    "Voltage measures energy per unit charge between two points. Current measures charge passing a point per second. A disconnected battery can have voltage across its terminals while no current flows through an external circuit.",
    ["current", "voltage"],
  ],
  [
    "Why does an LED need a resistor?",
    "led",
    "An LED’s current can rise sharply with a small increase in voltage. A series resistor drops the remaining supply voltage and limits the current. With a 5 V source, a 2 V LED and 600 Ω, the estimate is 3 V / 600 Ω = 5 mA.",
    ["led", "resistor"],
  ],
  [
    "How do I read an oscilloscope?",
    "scope",
    "Read time horizontally and voltage vertically. Multiply the number of divisions by the scale on each axis. A cycle spanning four divisions at 0.5 ms per division takes 2 ms, so the frequency is 500 Hz.",
    ["oscilloscope", "read"],
  ],
  [
    "What changes in series vs parallel?",
    "series",
    "Series components share a current. Parallel branches share a voltage. Two equal resistors in series give twice the resistance of one. In parallel they give half.",
    ["series", "parallel"],
  ],
  [
    "How does a capacitor charge?",
    "rc",
    "As charge builds up, capacitor voltage rises. That leaves less voltage across the series resistor, so the current falls. After one time constant RC, the capacitor reaches about 63% of the supply voltage.",
    ["capacitor", "charge"],
  ],
  [
    "What happens when resistance increases?",
    "resistance",
    "At fixed voltage, increasing resistance reduces the current. Doubling resistance halves current and halves the power dissipated.",
    ["resistance", "increase"],
  ],
  [
    "Why is current the same in series?",
    "series",
    "In steady operation, charge cannot keep accumulating between components. Every coulomb entering the junction must leave it. With only one path, the current is the same on both sides.",
    ["series", "current"],
  ],
  [
    "How do I measure current?",
    "ammeter",
    "In the simulated circuit, place the meter in series with the branch you want to measure. A meter before a split reads the total current. A meter inside a branch reads only that branch.",
    ["measure", "current"],
  ],
  [
    "How do I measure voltage?",
    "meter",
    "Compare two points with the meter in parallel across the component. The reading is the potential at the positive probe minus the potential at the negative probe.",
    ["measure", "voltage"],
  ],
  [
    "What is the difference between AC and DC?",
    "wave",
    "A DC component is the average level. An AC component varies around that average. A signal can contain both, such as a sine wave centered on 2 V.",
    ["ac", "dc"],
  ],
  [
    "Why is total charge zero?",
    "charge",
    "Both objects start neutral. Each electron moved adds −e to one object and leaves +e on the other. The changes cancel, so the combined charge stays zero.",
    ["charge", "zero"],
  ],
];
function calculate(q) {
  const parts = [
    ...q.matchAll(
      /(\d*\.?\d+)\s*(kΩ|kω|kiloohms?|kohms?|ω|ohms?|mv|volts?|v|ma|amps?|a)(?![a-z])/gi,
    ),
  ];
  if (
    /(?:^|[^a-z])(?:MΩ|MOhm|MA|MV)|[,/]|\d[eE][+-]?\d/.test(q) ||
    parts.length !== 2 ||
    /[-−]\s*\d|\b(leds?|parallel|series|capacitor|diode|ac)\b/i.test(q) ||
    (q.match(/\d*\.?\d+/g) || []).length !== 2
  )
    return;
  const values = {};
  for (const [, n, u] of parts) {
    const unit = u.toLowerCase(),
      key = /v/.test(unit) ? "V" : /a/.test(unit) ? "I" : "R";
    values[key] =
      Number(n) *
      (unit.startsWith("m") ? 0.001 : unit.startsWith("k") ? 1000 : 1);
  }
  const { V, I, R } = values;
  const show = (n, unit) => Number(n.toPrecision(5)) + " " + unit;
  if (
    !Object.values(values).every((v) => isFinite(v) && v >= 1e-15 && v <= 1e15)
  )
    return;
  if (/power|watts?/i.test(q) && ((V && I) || (V && R) || (I && R))) {
    const power = V && I ? V * I : V ? (V * V) / R : I * I * R;
    return [
      "power",
      "For a DC resistor, " +
        (V && I ? "P = VI" : V ? "P = V² / R" : "P = I²R") +
        " = " +
        show(power, "W") +
        ".",
    ];
  }
  if (V && R)
    return [
      "resistance",
      "I = " +
        show(V, "V") +
        " / " +
        show(R, "Ω") +
        " = " +
        show((V / R) * 1000, "mA") +
        ".",
    ];
  if (V && I)
    return [
      "resistance",
      "R = " +
        show(V, "V") +
        " / " +
        show(I, "A") +
        " = " +
        show(V / I, "Ω") +
        ".",
    ];
  if (I && R)
    return [
      "resistance",
      "V = " +
        show(I, "A") +
        " × " +
        show(R, "Ω") +
        " = " +
        show(I * R, "V") +
        ".",
    ];
}
const aliases = {
  amps: "current",
  amp: "current",
  amperage: "current",
  volts: "voltage",
  ohms: "ohm",
  ohmslaw: "ohm",
  scope: "oscilloscope",
  hz: "frequency",
  watt: "power",
  watts: "power",
  charging: "charge",
  charged: "charge",
  increases: "increase",
  increasing: "increase",
  measuring: "measure",
  reading: "read",
  resistors: "resistor",
  capacitors: "capacitor",
  leds: "led",
};
const ignore = new Set(
  "a an the i what why how which where are is was do does can for of to that this in when happens my with and vs between it at on through from find explain about me difference you use".split(
    " ",
  ),
);
function words(text) {
  return (
    text
      .toLowerCase()
      .replace(/[’']s\b/g, "")
      .replaceAll("ω", " ohm ")
      .match(/[a-z0-9]+/g) || []
  )
    .filter((w) => !ignore.has(w))
    .map((w) => aliases[w] || w);
}
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    (a.length === b.length && a.slice(i + 1) === b.slice(i + 1)) ||
    a.slice(i + 1) === b.slice(i) ||
    a.slice(i) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
const index = lessons.map((l) => ({
  l,
  title: words(l.title),
  chapter: words(chapters[group(l)]),
  fields: ["definition", "concept", "explanation", "practical", "answer"].map(
    (key) => ({ key, tokens: words(l[key]) }),
  ),
}));
function results(ranked) {
  const q = search.value.trim(),
    box = $("#results");
  box.scrollTop = 0;
  if (search.style) {
    search.style.height = "auto";
    search.style.height = search.scrollHeight + "px";
  }
  if (!q) {
    box.innerHTML = questions
      .slice(0, 3)
      .map(([title], i) => `<button data-ask="${i}">${title}</button>`)
      .join("");
    return;
  }
  const term = typeof conceptSearch === "function" ? conceptSearch(q) : "";
  const devices = typeof benchSearch === "function" ? benchSearch(q) : "";
  if (devices) {
    box.innerHTML = term + devices + (term && typeof boardSearch === "function" ? boardSearch(q) : "");
    return;
  }
  const hardware = typeof boardSearch === "function" ? boardSearch(q) : "";
  if (hardware && /^(es|esp|esp3|pins?|pinout)$|esp?32|gpio|devkit|wroom|^j[23]|^io[0-9]/i.test(q)) {
    box.innerHTML = term + hardware;
    return;
  }
  const tokens = words(q);
  const keys = [...new Set(tokens)].slice(0, 12);
  const faq = questions.find(
    (item) => item[3].every((k) => keys.includes(k)) || item[0] === q,
  );
  const exercise = lessons.find(
    (l) => words(l.question).join(" ") === tokens.join(" "),
  );
  const answer = exercise
    ? [exercise.id, exercise.answer]
    : calculate(q) || (faq && faq.slice(1, 3));
  const exact = lessons.some(
    (l) => l.title.toLowerCase() === q.toLowerCase() || q === number(l),
  );
  const semantic = !answer && !exact && Array.isArray(ranked) ? ranked : null;
  if (!ranked && !answer && !exact && typeof enhanceSearch === "function")
    enhanceSearch(q);
  const matches = index
    .map(({ l, title, chapter, fields }) => {
      let score = number(l) === q ? 100 : 0;
      for (const k of keys) {
        score += title.includes(k)
          ? 12
          : chapter.includes(k)
            ? 7
            : title.some((w) => w.startsWith(k) && k.length >= 2)
              ? 6
              : title.some(
                    (w) =>
                      near(k, w) ||
                      (k.endsWith("s") && near(k.slice(0, -1), w)),
                  )
                ? 5
                : fields.some((f) => f.tokens.includes(k))
                  ? 2
                  : 0;
      }
      const best = fields
        .map((f) => ({
          ...f,
          n: keys.filter((k) => f.tokens.includes(k)).length,
        }))
        .sort((a, b) => b.n - a.n)[0];
      if (keys.length === 1 && title[0] === keys[0]) score += 4;
      if (title.join(" ") === tokens.join(" ")) score += 50;
      if (answer?.[0] === l.id) score += 1000;
      const match = semantic?.find((p) => p.l === l);
      const use = match?.score >= 0.39;
      if (use) score += Math.round((match.score - 0.36) * 120);
      const field = use ? match.key : best.key;
      return { l, score, excerpt: l[field], hits: best.n, field, use };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  const top = matches[0];
  const relevantParts =
    typeof parts === "undefined"
      ? []
      : parts.filter(
          (p) =>
            q.length > 1 &&
            [p.title, sources[p.key]?.title].some((s) =>
              s?.toLowerCase().includes(q.toLowerCase()),
            ),
        );
  const partLinks = relevantParts
    .map(
      (p) =>
        `<a href="#parts/${p.id}">Components · ${p.title}${p.key ? " · " + sources[p.key].title : ""}</a>`,
    )
    .join("");
  if (!top && (term || partLinks || hardware)) {
    box.innerHTML = term + hardware + partLinks;
    return;
  }
  if (!top) {
    box.textContent = "No matching lesson yet.";
    return;
  }
  const text =
    answer?.[1] ||
    ((top.use ||
      top.hits >= Math.ceil(keys.length / 2) ||
      (keys.length < 3 && top.score >= 5)) &&
    keys.length
      ? top.excerpt
      : "");
  // Link each excerpt to the bibliography entry for the field actually used.
  const sourceKeys = exercise
    ? exercise.refs?.answer || exercise.refs?.definition
    : answer
      ? top.l.id === "resistance"
        ? top.l.refs?.concept
        : top.l.id === "led"
          ? top.l.refs?.explanation
          : top.l.refs?.definition
      : top.l.refs?.[top.field];
  const citations = (sourceKeys || []).map((key) => [top.l.id, key]);
  if (faq && !exercise && faq === questions[0] && answer?.[0] === "voltage")
    citations.push(["current", "coreCurrent"]);
  const link =
    typeof sources !== "undefined" && text
      ? citations
          .map(
            ([id, key]) =>
              `<a class="source-result" href="#${id}/ref-${key}">${sources[key].author} · ${sources[key].section || sources[key].title}</a>`,
          )
          .join("")
      : "";
  box.innerHTML = term + matches
    .map(
      ({ l }, i) =>
        `<a href="#${l.id}"><span class="num">${number(l)}</span><span>${l.title}${i === 0 && text ? `<p>${text}</p>` : ""}</span></a>${i === 0 ? link + hardware + partLinks : ""}`,
    )
    .join("");
}
function openSearch(query = "") {
  search.value = query;
  results();
  dialog.showModal();
  search.style.height = "auto";
  search.focus();
}
$("#find").onclick = () => openSearch();
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openSearch();
  }
});
search.oninput = () => results();
dialog.onkeydown = (e) => {
  if (e.isComposing) return;
  if (e.key === "Escape") {
    e.preventDefault();
    dialog.close();
    return;
  }
  const rows = [...dialog.querySelectorAll("#results a,#results button")];
  if (e.key === "Enter" && e.target === search) {
    e.preventDefault();
    rows[0]?.click();
  }
  if (["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    const i = rows.indexOf(e.target);
    const next =
      e.key === "ArrowDown" ? i + 1 : i === -1 ? rows.length - 1 : i - 1;
    (rows[next] || search).focus();
  }
};
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX >= r.right ||
      e.clientY < r.top ||
      e.clientY >= r.bottom
    )
      dialog.close();
    return;
  }
  const prompt = e.target.closest("[data-ask]");
  if (prompt) {
    search.value = questions[prompt.dataset.ask][0];
    results();
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
  }
  if (e.target.closest("a")) dialog.close();
};
