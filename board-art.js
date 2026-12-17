// Orthographic teaching drawing. Coordinates follow the carrier photograph
// in Espressif's V4 guide with USB below the two rows of 19 contacts.
function drawDevkit(board, back) {
  const rect = (x, y, w, h, fill = "#fff", stroke = "#555", r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const ink = (x, y, t, size = 9, color = "#ddd") =>
    `<text x="${x}" y="${y}" style="font:${size}px monospace;fill:${color}">${t}</text>`;
  const line = (d, s = "#bbb", width = 1) =>
    `<path d="${d}" stroke="${s}" stroke-width="${width}" fill="none"/>`;
  const chip = (x, y, w, h) =>
    rect(x, y, w, h, "#333", "#aaa", 2) +
    rect(x + 3, y + 3, w - 6, h - 6, "none", "#555", 1);
  const pad = (x, y, w, h) => rect(x, y, w, h, "#d6d6d6", "#666", 1);
  const passive = (x, y) =>
    pad(x, y, 9, 17) + rect(x, y + 4, 9, 9, "#7b7b7b", "#444");
  const region = (id, x, y, w, h, drawing) =>
    `<g class="device" data-target="${id}" role="button" aria-label="${board.items.find((it) => it.id === id).title}" tabindex="0">${drawing}<rect class="target" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/></g>`;
  const button = (x, id, t) =>
    region(
      id,
      x - 15,
      366,
      30,
      51,
      ink(x, 375, t, 8) +
        pad(x - 14, 380, 28, 32) +
        rect(x - 9, 378, 18, 36, "#888", "#aaa", 2) +
        rect(x - 8, 382, 16, 28, "#333", "#ddd", 3) +
        `<circle cx="${x}" cy="396" r="6" fill="#222" stroke="#aaa"/>`,
    );
  const antenna =
    rect(131, 8, 138, 49, "#414141", "#222") +
    line(
      "M146 56V19H252V42H236V27H220V42H204V27H188V42H172V27H156V56",
      "#ababab",
      3,
    );
  const moduleArt =
    rect(126, 56, 148, 190, "#303030", "#aaa") +
    repeat(
      14,
      (i) => pad(126, 61 + i * 12.7, 7, 7) + pad(267, 61 + i * 12.7, 7, 7),
    ) +
    repeat(10, (i) => pad(139 + i * 13, 236, 6, 9)) +
    repeat(10, (i) =>
      line(`M${142 + i * 13} 235v-12l${i < 5 ? 12 : -12} -12v-19`, "#666", 0.8),
    ) +
    rect(134, 58, 132, 137, "#bcbcbc", "#111", 5) +
    rect(137, 61, 126, 131, "#dedede", "#fff", 4) +
    rect(140, 64, 120, 125, "none", "#999", 3) +
    ink(200, 88, "ESPRESSIF", 12, "#555") +
    ink(200, 110, "ESP32-WROOM-32E", 11, "#333") +
    line("M151 120H249", "#aaa") +
    ink(179, 147, "Wi-Fi", 10, "#666") +
    ink(179, 161, "Bluetooth", 8, "#666") +
    repeat(13, (i) =>
      repeat(13, (j) =>
        (i * 3 + j * 5 + i * j) % 7 < 3
          ? rect(217 + i * 2.35, 139 + j * 2.35, 2.4, 2.4, "#777", "none")
          : "",
      ),
    );
  const reg =
    pad(169, 274, 13, 16) +
    pad(169, 293, 13, 16) +
    pad(169, 312, 13, 16) +
    pad(218, 282, 15, 37) +
    chip(184, 276, 36, 49) +
    `<g transform="translate(202 301) rotate(-90)">${ink(0, -1, "1117", 9)}${ink(0, 9, "3.3", 8)}</g>`;
  const bridge =
    repeat(
      4,
      (i) =>
        `<g transform="rotate(${i * 90} 200 343)">${repeat(7, (j) => pad(184 + j * 5, 317, 3, 7))}</g>`,
    ) +
    chip(180, 323, 40, 40) +
    ink(200, 342, "CP2102", 8) +
    ink(200, 352, "N", 8) +
    dot(186, 329, 1);
  const usb =
    repeat(5, (i) => pad(186 + i * 6, 372, 4, 12)) +
    rect(171, 381, 58, 49, "#aaa", "#333", 3) +
    rect(175, 382, 50, 45, "#e5e5e5", "#666", 2) +
    repeat(
      2,
      (i) =>
        rect(182 + i * 25, 390, 10, 17, "#444", "#999", 1) +
        line(`M${187 + i * 25} 394v8`, "#eee", 2),
    ) +
    rect(170, 422, 60, 8, "#ddd", "#333", 2) +
    rect(176, 424, 48, 4, "#333", "#555", 1);
  const auto = repeat(2, (i) => {
    const y = 259 + i * 57;
    return (
      pad(229, y, 11, 8) +
      pad(229, y + 17, 11, 8) +
      pad(253, y + 8, 11, 8) +
      chip(239, y - 1, 15, 27)
    );
  });
  const face =
    region("antenna", 131, 8, 138, 48, antenna) +
    region("module", 126, 56, 148, 190, moduleArt) +
    repeat(
      3,
      (i) =>
        passive(136 + i * 12, 253) +
        passive(136 + i * 12, 278) +
        passive(136 + i * 12, 303),
    ) +
    passive(169, 251) +
    passive(185, 251) +
    passive(201, 251) +
    passive(217, 251) +
    repeat(2, (i) => passive(162 + i * 67, 344) + passive(162 + i * 67, 365)) +
    region("regulator", 168, 273, 66, 47, reg) +
    region("bridge", 174, 318, 52, 51, bridge) +
    region("auto", 235, 256, 32, 89, auto) +
    region(
      "led",
      132,
      322,
      25,
      40,
      pad(135, 326, 16, 26) +
        rect(138, 330, 10, 17, "#fff", "#888") +
        ink(143, 362, "5V", 8),
    ) +
    button(140, "reset", "EN") +
    button(260, "boot", "BOOT") +
    region("usb", 169, 374, 62, 56, usb);
  const underside =
    rect(131, 8, 138, 48, "#444", "#333") +
    ink(200, 144, "ESP32-DevKitC", 13) +
    ink(200, 163, "V4", 11) +
    ink(200, 283, "ESPRESSIF", 12) +
    rect(171, 421, 58, 9, "#bbb", "#333");
  const pins = board.pins
    .map((p) => {
      const left = (p.header === "J2") !== back;
      const x = left ? 103 : 297,
        y = 66 + p.index * 19.2,
        d = left ? 1 : -1;
      const label =
        p.gpio === null
          ? p.label
          : /^\d+$/.test(p.label)
            ? "IO" + p.label
            : p.label;
      return `<g class="contact" role="button" tabindex="0" data-target="${p.id}" aria-label="${p.id}, ${p.label}, ${p.name}, ${p.mode}">
  <rect class="target" x="${left ? 8 : 289}" y="${y - 9.6}" width="103" height="19.2" rx="2"/>
  ${ink(x + 14 * d, y + 2, p.label, 6.6)}
  <circle cx="${x}" cy="${y}" r="6.4" fill="#d0d0d0" stroke="#222"/>
  ${rect(x - 2.8, y - 2.8, 5.6, 5.6, back ? "#555" : "#999", "#222")}
  ${line(`M${x - 10 * d} ${y}h${-22 * d}`, "#989898")}
  <text class="pin-name" x="${left ? 40 : 360}" y="${y + 5}">${label}</text>
  </g>`;
    })
    .join("");
  return `<svg class="board" viewBox="0 0 400 450" aria-label="ESP32 DevKitC V4 ${back ? "rear header view" : "component side"}, antenna at top, USB at bottom" role="group">
 <defs><linearGradient id="pin-halo" x2="0" y2="100%"><stop stop-color="#eee"/><stop offset="1" stop-color="#e6e6e6"/></linearGradient></defs>
 ${rect(94, 56, 212, 365, "#424242", "#242424", 6)}
 ${back ? underside : face}
 ${ink(42, 43, back ? "J3" : "J2", 12, "#656565")}${ink(358, 43, back ? "J2" : "J3", 12, "#656565")}
 ${pins}</svg>`;
}
