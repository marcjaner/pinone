function enclosedMeasurement(hits, center) {
  // A loose loop around a scientific value often catches the words just
  // before or after it. Only trim when one complete value dominates.
  const multiply = hits.findIndex((r) => r.text === "×");
  if (
    multiply < 1 ||
    !/^10[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/u.test(hits[multiply + 1]?.text || "")
  )
    return;
  let first = multiply - 1;
  while (
    first > 0 &&
    /^\d{3}$/.test(hits[first].text) &&
    /^[−+-]?\d+(?:[.,]\d+)?$/.test(hits[first - 1].text)
  )
    first--;
  if (!/^[−+-]?\d+(?:[.,]\d+)?$/.test(hits[first].text)) return;
  const last = multiply + 2;
  if (
    !/^(?:[fpnumµμkMGT]?(?:A|C|F|H|Hz|J|Ω|V|W|s|m|g|K)|eV)[.,;:]?$/u.test(
      hits[last]?.text || "",
    )
  )
    return;
  const start = hits[first],
    end = hits[last];
  const right = end.x + end.w;
  if (
    first > 2 ||
    hits.length - last > 3 ||
    Math.abs(start.y - end.y) > start.h * 0.5 ||
    center < start.x ||
    center > right ||
    right - start.x < 0.55 * (hits.at(-1).x + hits.at(-1).w - hits[0].x)
  )
    return;
  return { from: start.index, to: end.index };
}

// Points are local CSS pixels. Give a rough loop the benefit of the doubt,
// then use time spent near the edges to distinguish boxes from ellipses.
function inferInk(points, words, draw = false) {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const start = points[0],
    end = points.at(-1);
  const gap = Math.hypot(end.x - start.x, end.y - start.y);
  const tap = Math.hypot(w, h) < 7;
  // Enclosed area distinguishes a loose loop from a retraced underline.
  const area =
    Math.abs(
      points.reduce((sum, p, i) => {
        const q = points[(i + 1) % points.length];
        return sum + p.x * q.y - p.y * q.x;
      }, 0),
    ) / 2;
  const coverage = w * h ? area / (w * h) : 0;
  // An overshot oval can end far from its start even after a full turn.
  let turn = 0,
    previous;
  if (w > 10 && h > 9 && coverage > 0.32) {
    for (const p of points) {
      const angle = Math.atan2((p.y - y) / h - 0.5, (p.x - x) / w - 0.5);
      if (previous != null) {
        const delta = angle - previous;
        turn += Math.atan2(Math.sin(delta), Math.cos(delta));
      }
      previous = angle;
    }
  }
  const loop =
    w > 10 &&
    h > 9 &&
    (Math.abs(turn) > Math.PI * 1.65 ||
      (coverage > 0.42 && gap < Math.max(12, Math.hypot(w, h) * 0.42)));
  if (!tap && draw) return { kind: "ink" };
  if (!tap && !loop && !words.length) return { kind: "ink" };
  // Use the nearest baseline so a low stroke cannot spill into the next line.
  const middle = y + h / 2;
  const distance = (r) => Math.abs(middle - (r.y + r.h * 0.65));
  const nearest = words.reduce(
    (best, r) => (!best || distance(r) < distance(best) ? r : best),
    null,
  );
  const hits = words.filter((r) => {
    const cx = r.x + r.w / 2,
      cy = r.y + r.h / 2;
    if (loop)
      return (
        cx >= x &&
        cx <= x + w &&
        cy >= y + r.h * 0.25 &&
        cy <= y + h - r.h * 0.25
      );
    if (tap)
      return (
        x >= r.x - 2 && x <= r.x + r.w + 2 && Math.abs(y - cy) <= r.h * 0.65
      );
    const overlap = Math.min(x + w, r.x + r.w) - Math.max(x, r.x);
    return (
      overlap >= r.w * 0.45 &&
      distance(r) <= r.h * 0.65 &&
      Math.abs(r.y - nearest.y) < r.h * 0.5
    );
  });
  if (!loop && !hits.length && words.length)
    return tap ? null : { kind: "ink" };
  let kind = "highlight";
  if (loop) {
    const edges = points.filter(
      (p) =>
        Math.min(
          (p.x - x) / w,
          (x + w - p.x) / w,
          (p.y - y) / h,
          (y + h - p.y) / h,
        ) < 0.065,
    );
    kind =
      coverage > 0.88 ||
      (coverage > 0.82 && edges.length / points.length > 0.76)
        ? "box"
        : "circle";
  } else if (!tap && (h > Math.max(14, w * 0.3) || gap < w * 0.65))
    return { kind: "ink" };
  // A loop over parts of several lines is spatial, not a contiguous quote.
  if (loop && hits.some((word, i) => word.index !== hits[0].index + i))
    return { kind, x, y, w, h };
  if (!hits.length) return tap ? null : { kind, x, y, w, h };
  if (
    loop &&
    hits[0].text &&
    Math.abs(hits[0].y - hits.at(-1).y) < hits[0].h * 0.5
  ) {
    const value = enclosedMeasurement(hits, x + w / 2);
    if (value) return { kind, ...value };
  }
  return { kind, from: hits[0].index, to: hits.at(-1).index };
}

// Look for a short angled return from the tip. A second stroke may
// supply the head, but an ordinary outward line is still just ink.
function arrowTip(points, head = []) {
  const start = points[0];
  const distance = (p) => Math.hypot(p.x - start.x, p.y - start.y);
  const tip = points.reduce((a, b) => (distance(a) > distance(b) ? a : b));
  const length = distance(tip);
  if (length < 28 || distance(points.at(-1)) < length * 0.48) return null;
  // Follow the last part of the curve. A straight line from the start
  // would reject a wing parallel to the initial direction of travel.
  const tipIndex = points.indexOf(tip);
  const tail = head.length ? head : points.slice(tipIndex + 1);
  if (!tail.length) return null;
  let base = tipIndex;
  while (
    base > 0 &&
    Math.hypot(points[base].x - tip.x, points[base].y - tip.y) < 30
  )
    base--;
  const angle = Math.atan2(tip.y - points[base].y, tip.x - points[base].x);
  const dx = Math.cos(angle),
    dy = Math.sin(angle);
  // A separately drawn V may straddle the shaft or extend past it.
  // Locate the vertex on the head itself before checking its wings.
  const forward = (p) => (p.x - tip.x) * dx + (p.y - tip.y) * dy;
  const vertex = head.length
    ? head.reduce((a, b) => (forward(a) >= forward(b) ? a : b))
    : tip;
  const offset = Math.hypot(vertex.x - tip.x, vertex.y - tip.y);
  if (offset > Math.min(34, length * 0.35)) return null;
  const limit = Math.min(80, length * 0.78);
  let wing = false;
  for (const p of tail) {
    const x = vertex.x - p.x,
      y = vertex.y - p.y;
    const back = x * dx + y * dy,
      side = Math.abs(x * dy - y * dx);
    const radius = Math.hypot(x, y);
    if (radius > limit || back < -10) return null;
    if (back >= 4 && side >= 2.5 && side < back * 2.5) wing = true;
  }
  return wing ? vertex : null;
}

function distanceToRect(p, r) {
  return Math.hypot(
    Math.max(0, r.left - p.x, p.x - r.right),
    Math.max(0, r.top - p.y, p.y - r.bottom),
  );
}

// The end nearest the subject anchors the arrow. Keep the familiar
// tip placement when neither end clearly points at lesson content.
function pointsAtContent(start, tip, regions) {
  let tailGap = Infinity,
    tipGap = Infinity;
  for (const r of regions) {
    tailGap = Math.min(tailGap, distanceToRect(start, r));
    tipGap = Math.min(tipGap, distanceToRect(tip, r));
  }
  return tipGap <= 44 && tipGap + 12 < tailGap;
}

function arrowTarget(start, tip, regions) {
  let best,
    nearest = Math.min(
      36,
      Math.max(17, Math.hypot(tip.x - start.x, tip.y - start.y) * 0.3),
    );
  for (const r of regions) {
    if (r.connector || (r.mark.kind === "ink" && !r.mark.closed)) continue;
    const a = distanceToRect(start, r),
      b = distanceToRect(tip, r);
    if (Math.max(a, b) < 10 || Math.abs(a - b) < 8) continue;
    const gap = Math.min(a, b);
    if (gap < nearest) {
      nearest = gap;
      best = { mark: r.mark, incoming: b < a };
    }
  }
  return best;
}

// Fit a single quadratic to the shaft, leaving the hand-drawn head out.
// Store the free end relative to the marked line so scrolling and reflow
// do not detach it from the passage.
function fitLink(points, tip, incoming, r, row) {
  const first = points[0];
  const dx = tip.x - first.x,
    dy = tip.y - first.y;
  const length = Math.hypot(dx, dy);
  let sum = 0,
    weight = 0;
  for (const p of points) {
    const t = ((p.x - first.x) * dx + (p.y - first.y) * dy) / (length * length);
    if (t >= 0.96) break;
    if (t <= 0) continue;
    const k = 2 * t * (1 - t);
    sum += (k * ((p.y - first.y) * dx - (p.x - first.x) * dy)) / length;
    weight += k * k;
  }
  const bend = weight
    ? Math.max(-length * 0.65, Math.min(length * 0.65, sum / weight))
    : 0;
  const fixed = incoming ? tip : first;
  return {
    row,
    u: (fixed.x - r.left) / Math.max(1, r.right - r.left),
    v: (fixed.y - r.top) / Math.max(1, r.bottom - r.top),
    dx: incoming ? -dx : dx,
    dy: incoming ? -dy : dy,
    bend,
  };
}
function linkedArrow(link, r, incoming, left, viewport) {
  const x = r.left + link.u * (r.right - r.left),
    y = r.top + link.v * (r.bottom - r.top);
  const free = {
    x: Math.max(8 - left, Math.min(viewport - 8 - left, x + link.dx)),
    y: y + link.dy,
  };
  const fixed = { x, y };
  const [a, b] = incoming ? [free, fixed] : [fixed, free];
  const dx = b.x - a.x,
    dy = b.y - a.y,
    length = Math.hypot(dx, dy) || 1;
  const cx = (a.x + b.x) / 2 - (link.bend * dy) / length,
    cy = (a.y + b.y) / 2 + (link.bend * dx) / length;
  const angle = Math.atan2(b.y - cy, b.x - cx);
  const wing = (offset) =>
    [
      b.x - 9 * Math.cos(angle + offset),
      b.y - 9 * Math.sin(angle + offset),
    ].join(" ");
  return {
    free,
    d: `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y} M${wing(-0.48)} L${b.x} ${b.y} ${wing(0.48)}`,
  };
}
if (typeof module !== "undefined")
  module.exports = {
    pointsAtContent,
    inferInk,
    arrowTip,
    arrowTarget,
    fitLink,
    linkedArrow,
  };

function draggedShape(points, kind) {
  const a = points[0],
    b = points.at(-1);
  return {
    kind,
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y),
  };
}
function outline({ kind, x, y, w, h }) {
  if (kind === "box") return `M${x} ${y} h${w} v${h} h-${w} Z`;
  return `M${x} ${y + h / 2} a${w / 2} ${h / 2} 0 1 0 ${w} 0 a${w / 2} ${h / 2} 0 1 0 -${w} 0`;
}
function mountInk(main, id) {
  const toggle = document.querySelector("#annotate");
  const blocks = [
    ...main.querySelectorAll(
      "main > h1,.lesson-start > :is(p,h2),.lesson-diagram,figcaption,.lesson-end :is(h3,p,.rule)",
    ),
  ];
  const key = "pinone.ink.1." + id;
  let marks = [],
    selected,
    stroke,
    tool = "Smart",
    editing = false,
    temporary = false;
  let pending, incoming, link, eraseTimer;
  const shapeTool = () => tool === "Circle" || tool === "Box";
  const history = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) marks = saved;
  } catch {
    temporary = true;
  }
  const bar = document.createElement("div");
  bar.className = "ink-bar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Annotations");
  document.body.append(bar);
  const observer = new ResizeObserver(() => paint());
  const active = () => toggle.getAttribute("aria-pressed") === "true";

  toggle.onclick = () => {
    toggle.setAttribute("aria-pressed", String(!active()));
    cancel();
    selected = pending = null;
    tool = "Smart";
    editing = false;
    render();
  };

  // Closed disclosures may still report full layout rectangles in Chrome.
  const collapsed = (block) =>
    Boolean(block.closest("details:not([open]),details.closing"));
  function wordsFor(block) {
    if (block.matches(".lesson-diagram")) return [];
    const origin = block.getBoundingClientRect(),
      words = [];
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest("sup,.note,.ink-layer")) continue;
      for (const match of node.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const r = range.getBoundingClientRect();
        words.push({
          index: words.length,
          text: match[0],
          x: r.left - origin.left,
          y: r.top - origin.top,
          w: r.width,
          h: r.height,
        });
      }
    }
    return words;
  }
  function lines(words, mark) {
    const rows = [];
    for (const r of words.slice(mark.from, mark.to + 1)) {
      const last = rows.at(-1);
      if (last && Math.abs(last.y - r.y) < r.h * 0.5)
        last.w = r.x + r.w - last.x;
      else rows.push({ ...r });
    }
    return rows;
  }
  function shape(svg, tag, attrs) {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [name, value] of Object.entries(attrs))
      el.setAttribute(name, value);
    svg.append(el);
    return el;
  }
  const path = (points) =>
    "M" + points.map((p) => [p.x, p.y].join(",")).join(" L");
  // Keep the label next to the free end. Try nearby positions on the
  // same side first, penalizing covered text and previously placed notes.
  function positionNote(note, free, offset, origin, placed) {
    const x = origin.left + free.x,
      y = origin.top + free.y;
    const width = note.offsetWidth,
      height = note.offsetHeight;
    const viewport = document.documentElement.clientWidth;
    const base = main.getBoundingClientRect();
    const right = offset.dx >= 0,
      below = offset.dy >= 0;
    const horizontal = Math.abs(offset.dx) > Math.abs(offset.dy) * 0.7;
    const vertical = [x - width / 2, below ? y + 7 : y - height - 7];
    const side = [right ? x + 8 : x - width - 8, y - height / 2];
    const candidates = [
      vertical,
      [x + 6, vertical[1]],
      [x - width - 6, vertical[1]],
    ];
    if (side[0] >= 6 && side[0] + width <= viewport - 6) {
      if (horizontal) candidates.unshift(side);
      else candidates.push(side);
    }
    const obstacles = [...placed];
    for (const block of blocks) {
      if (collapsed(block)) continue;
      const bounds = block.getBoundingClientRect();
      if (bounds.bottom < y - height - 10 || bounds.top > y + height + 10)
        continue;
      if (block.matches(".lesson-diagram,.rule")) obstacles.push(bounds);
      else {
        const range = document.createRange();
        range.selectNodeContents(block);
        for (const rect of range.getClientRects()) {
          if (rect.width && rect.height && rect.height < 70)
            obstacles.push(rect);
        }
      }
    }
    let best = Infinity;
    for (const [rawLeft, rawTop] of candidates) {
      const left = Math.max(8, Math.min(rawLeft, viewport - width - 8));
      const top = Math.max(base.top, rawTop);
      const score = obstacles.reduce((area, r) => {
        const w = Math.min(r.right, left + width) - Math.max(r.left, left);
        const h = Math.min(r.bottom, top + height) - Math.max(r.top, top);
        return area + Math.max(0, w) * Math.max(0, h);
      }, 0);
      if (score < best) {
        best = score;
        note.style.left = left - base.left + "px";
        note.style.top = top - base.top + "px";
      }
      if (!score) break;
    }
    placed.push(note.getBoundingClientRect());
  }
  function paint() {
    if (!active() || stroke || eraseTimer) return;
    const placed = [];
    blocks.forEach((block, i) => {
      const layer = block.querySelector(".ink-layer");
      layer.replaceChildren();
      const items = marks.filter((m) => m.block === i);

      const hidden = collapsed(block);
      for (const m of items)
        if (markButtons.has(m)) markButtons.get(m).hidden = hidden;
      if (hidden || !items.length || !block.offsetHeight) return;
      const words = wordsFor(block);
      const { width, height } = block.getBoundingClientRect();
      for (const mark of items) {
        const g = shape(layer, "g", { "data-index": marks.indexOf(mark) });
        if (mark === selected) g.classList.add("current");
        if (mark.kind === "arrow") {
          const origin = layer.getBoundingClientRect();
          const bounds = { left: 0, top: 0, right: width, bottom: height };
          const arrow = linkedArrow(
            mark.link,
            bounds,
            mark.incoming,
            origin.left,
            document.documentElement.clientWidth,
          );
          shape(g, "path", { class: "connector", d: arrow.d });
          const note = markButtons.get(mark);
          if (note) positionNote(note, arrow.free, mark.link, origin, placed);
          continue;
        }
        if (mark.kind === "ink") {
          shape(g, "path", {
            d: path(
              mark.points.map(([x, y]) => ({ x: x * width, y: y * height })),
            ),
          });
          if (!mark.closed) continue;
        }
        const rows =
          mark.from != null
            ? lines(words, mark)
            : [
                {
                  x: mark.x * width,
                  y: mark.y * height,
                  w: mark.w * width,
                  h: mark.h * height,
                },
              ];
        if (mark.kind !== "ink")
          for (const { x, y, w, h } of rows) {
            if (mark.from == null)
              shape(g, "path", { d: outline({ kind: mark.kind, x, y, w, h }) });
            else if (mark.kind === "highlight")
              shape(g, "path", {
                class: "wash",
                d: `M${x - 2} ${y + h * 0.2} l${w + 5} -1 -2 ${h * 0.8} -${w + 5} 1z`,
              });
            else if (mark.kind === "circle") {
              const left = x - 2,
                right = x + w + 2,
                mid = y + h / 2;
              shape(g, "path", {
                d: `M${left} ${mid + 3} C${left - 4} ${y - 3} ${left + 8} ${y - 1} ${x + w * 0.48} ${y - 2} S${right + 1} ${y - 1} ${right} ${mid} Q${right + 1} ${y + h + 2} ${right - 14} ${y + h + 1} C${x + w * 0.6} ${y + h + 2} ${left - 6} ${y + h + 6} ${left} ${mid - 2}`,
              });
            } else
              shape(g, "rect", {
                x: x - 4,
                y: y - 1,
                width: w + 8,
                height: h + 2,
                rx: 4,
              });
          }
        if (markButtons.has(mark) && rows.length) {
          const route = editing && mark === selected ? link : mark.link;
          if (route) {
            const strokes = [...g.children];
            const origin = layer.getBoundingClientRect();
            const r =
              strokes[Math.min(route.row, strokes.length - 1)].getBBox();
            const bounds = {
              left: r.x,
              top: r.y,
              right: r.x + r.width,
              bottom: r.y + r.height,
            };
            const arrow = linkedArrow(
              route,
              bounds,
              editing && mark === selected ? incoming : mark.incoming,
              origin.left,
              document.documentElement.clientWidth,
            );
            shape(g, "path", { class: "connector", d: arrow.d });
            positionNote(
              markButtons.get(mark),
              arrow.free,
              route,
              origin,
              placed,
            );
            continue;
          }
          const r = rows.at(-1),
            y = r.y + r.h + 3;
          const note = markButtons.get(mark);
          const top =
            note.getBoundingClientRect().top -
            block.getBoundingClientRect().top;
          const x = r.x + Math.min(20, r.w / 2);
          const end = top + note.offsetHeight / 2;
          const direct = top - y >= 16 && height - y < 10;
          const d = direct
            ? `M${x} ${y} Q${x} ${end} 15 ${end}`
            : `M${x} ${y} Q-10 ${y} -10 ${y + 8} V${end - 10} Q-10 ${end} 15 ${end}`;
          const towardMark =
            editing && mark === selected ? incoming : mark.incoming;
          const head =
            towardMark && direct ? " m-4 6 4 -6 4 6" : " m-6 -4 6 4 -6 4";
          shape(g, "path", {
            class: "connector",
            d: d + (towardMark ? ` M${x} ${y}` : "") + head,
          });
        }
      }
    });
  }
  const markButtons = new Map();
  let editor;
  function submitNote() {
    const note = editor.querySelector("textarea").value.trim();
    if (
      note === (selected.note || "") &&
      (!note || (incoming === selected.incoming && link === selected.link))
    )
      return choose(null);
    commit(
      marks.map((m) =>
        m === selected
          ? {
              ...m,
              note,
              incoming,
              link: note || m.kind === "arrow" ? link : undefined,
            }
          : m,
      ),
    );
  }
  function sizeNote(input) {
    const previous = input.offsetHeight;
    input.style.height = "auto";
    input.style.height = input.scrollHeight + "px";
    if (previous !== input.offsetHeight) paint();
  }
  function noteEditor() {
    const row = document.createElement("div");
    row.className = "ink-note ink-editor";
    const input = document.createElement("textarea");
    input.rows = 1;
    input.oninput = () => sizeNote(input);
    input.placeholder = "Text";
    input.setAttribute("aria-label", "Note");
    input.enterKeyHint = "done";
    input.value = selected.note || "";
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        submitNote();
      }
    };
    row.append(input);
    action("Save", submitNote, null, row);
    if (!link) action("Cancel", () => choose(null), null, row);
    return row;
  }
  function render() {
    clearTimeout(eraseTimer);
    eraseTimer = null;
    const on = active();
    main.classList.toggle("inking", on);

    main.classList.toggle("erasing", tool === "Eraser");
    main.classList.toggle("ink-pan", tool === "Pan");
    toggle.lastChild.textContent = on ? "Done" : "Annotate";
    toggle.title = on ? "Finish annotating" : "Annotate";
    toggle.setAttribute("aria-label", on ? "Done annotating" : "Annotate");
    for (const button of markButtons.values()) button.remove();
    markButtons.clear();
    editor = null;
    blocks.forEach((block, i) => {
      block.classList.toggle("ink-target", on);
      block.querySelector(".ink-layer")?.remove();
      if (!on) return;
      const layer = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg",
      );
      layer.classList.add("ink-layer");
      layer.setAttribute("aria-hidden", "true");
      block.append(layer);
      let after = block;
      if (editing && selected.block === i) {
        editor = noteEditor();
        if (link) {
          editor.classList.add("ink-floating");
          main.append(editor);
        } else {
          after.after(editor);
          after = editor;
        }
        markButtons.set(selected, editor);
      }
      for (const mark of marks.filter((m) => m.block === i && m.note)) {
        if (editing && selected === mark) continue;
        const button = document.createElement("button");
        button.className = "ink-note";
        button.textContent = mark.note;
        button.onclick = (event) => {
          if (tool === "Eraser") {
            // Pointer gestures already commit on release. Only handle keyboard activation here.
            if (!event.detail && marks.includes(mark))
              commit(marks.filter((m) => m !== mark));
          } else if (!editing) choose(mark, true);
        };
        if (mark.link) {
          button.classList.add("ink-floating");
          main.append(button);
        } else {
          after.after(button);
          after = button;
        }
        markButtons.set(mark, button);
      }
    });
    paint();
    toolbar();
    if (editor) {
      const input = editor.querySelector("textarea");
      sizeNote(input);
      input.focus({ preventScroll: true });
      editor.scrollIntoView({ block: "nearest" });
    }
  }
  function commit(next, focus = null, edit = false) {
    history.push(marks);
    marks = next;
    save(focus, edit);
  }
  function save(focus = null, edit = false) {
    try {
      localStorage.setItem(key, JSON.stringify(marks));
    } catch {
      temporary = true;
    }
    pending = null;
    selected = focus;
    editing = edit;
    // A quick tap can end before the first frame. Persist immediately,
    // but let the preview finish before removing the old markup.
    if (eraseTimer) toolbar();
    else render();
  }
  function choose(
    mark,
    edit = false,
    direction = mark?.incoming,
    route = mark?.link,
  ) {
    link = route;
    incoming = direction;
    pending = null;
    selected = mark;
    editing = edit;
    render();
  }
  const icons = {
    Smart:
      "M3 19 14 8l3 3L6 22z M11 11l3 3 M18 2v5m-2.5-2.5h5 M6 4v5M3.5 6.5h5 M19 16v4m-2-2h4",
    Draw: "M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z M14 5l5 5 M4 15l5 5",
    Eraser:
      "M3 14 14 3q1-1 2 0l5 5q1 1 0 2L10 21H8l-5-5q-1-1 0-2z M8 9l8 8 M10 21h11",
    Pan: "M7 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7-4 0-6-4l-3-6q1-2 4 0z",
    Undo: "M9 5 3 11l6 6M4 11h10q7 0 7 8",
    Done: "M5 12l5 5L20 6",
    Save: "M5 12l5 5L20 6",
    Cancel: "M6 6l12 12M6 18 18 6",
    Highlight: "M5 15 16 4l5 5-11 11z M8 12l5 5 M6 16l-3 4h6",
    Circle: "M3 14C0 3 20 1 21 11S4 22 3 13",
    Box: "M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2z",
    Note: "M4 4h16v11l-5 5H4z M15 20v-5h5 M8 9h8 M8 13h4",
    Explore: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M15 15l6 6",
    Delete: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15 M10 10v7m4-7v7",
  };
  function action(label, fn, pressed, parent = bar) {
    const button = document.createElement("button");
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[label]}"/></svg>`;
    button.onclick = fn;
    if (pressed != null) button.setAttribute("aria-pressed", String(pressed));
    parent.append(button);
    return button;
  }
  function toolbar() {
    bar.replaceChildren();
    bar.hidden = !active() || editing;
    if (bar.hidden) return;
    if (temporary) {
      const warning = document.createElement("span");
      warning.textContent = "Unsaved";
      bar.append(warning);
    }
    if (selected) {
      if (selected.kind !== "ink" && selected.kind !== "arrow") {
        for (const [kind, label] of [
          ["highlight", "Highlight"],
          ["circle", "Circle"],
          ["box", "Box"],
        ]) {
          if (!selected.quote && kind === "highlight") continue;
          action(
            label,
            () => {
              const changed = { ...selected, kind };
              commit(
                marks.map((m) => (m === selected ? changed : m)),
                changed,
              );
            },
            selected.kind === kind,
          );
        }
        action("Note", () => choose(selected, true));
        if (selected.quote) action("Explore", () => openSearch(selected.quote));
      }
      if (selected.closed || selected.kind === "arrow")
        action("Note", () => choose(selected, true));
      action("Delete", () => commit(marks.filter((m) => m !== selected)));
      action("Done", () => choose(null));
    } else {
      for (const label of ["Smart", "Draw", "Circle", "Box", "Eraser", "Pan"]) {
        action(
          label,
          () => {
            tool = label;
            pending = null;
            render();
          },
          tool === label,
        );
      }
      action("Undo", () => {
        marks = history.pop();
        save();
      }).disabled = !history.length;
    }
  }
  // Capture the entire stroke in page coordinates, including the margins.
  // Choose its anchor only once the intended region is known.
  function point(e) {
    return { x: e.pageX, y: e.pageY };
  }
  // Cache geometry per gesture. Avoid bounding-box erasure of empty
  // space inside a loop or between the arms of a freehand stroke.
  function geometry(includeNotes = false) {
    return [...main.querySelectorAll(".ink-layer g[data-index]")]
      .reverse()
      .flatMap((g) => {
        const mark = marks[g.dataset.index];
        const note = markButtons.get(mark);
        const parts = [...g.children];
        if (includeNotes && note && !note.hidden) parts.push(note);
        return parts.map((el) => {
          const r = el.getBoundingClientRect();
          const samples = [];
          if (el !== note && !el.matches(".wash")) {
            const origin = el.ownerSVGElement.getBoundingClientRect();
            const length = el.getTotalLength();
            for (let i = 0; i <= length; i += 5) {
              const p = el.getPointAtLength(i);
              samples.push([
                p.x + origin.left + scrollX,
                p.y + origin.top + scrollY,
              ]);
            }
          }
          return {
            mark,
            group: g,
            samples,
            left: r.left + scrollX,
            right: r.right + scrollX,
            top: r.top + scrollY,
            bottom: r.bottom + scrollY,
            connector: el.matches(".connector"),
          };
        });
      });
  }
  function inside(p, r, pad = 0) {
    return (
      p.x >= r.left - pad &&
      p.x <= r.right + pad &&
      p.y >= r.top - pad &&
      p.y <= r.bottom + pad
    );
  }
  function contentNear(start, tip) {
    const regions = [];
    for (const block of blocks) {
      if (collapsed(block)) continue;
      const bounds = block.getBoundingClientRect();
      if (
        Math.min(distanceToRect(start, bounds), distanceToRect(tip, bounds)) >
        60
      )
        continue;
      if (block.matches(".lesson-diagram")) {
        // The SVG includes generous whitespace around the actual parts.
        for (const el of block.querySelectorAll(
          "#drawing :is(rect,circle,ellipse,line,path,polyline,polygon,text)",
        )) {
          if (el.closest("defs,[opacity='0']")) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width || rect.height) regions.push(rect);
        }
      } else {
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        while (walker.nextNode()) {
          if (!walker.currentNode.data.trim()) continue;
          range.selectNodeContents(walker.currentNode);
          regions.push(...range.getClientRects());
        }
      }
    }
    return regions;
  }
  function sourceFor(points, head) {
    const tip = arrowTip(points, head);
    if (!tip) return;
    const regions = geometry().filter((r) => !head || r.mark !== marks.at(-1));
    const target = arrowTarget(points[0], tip, regions);
    if (!target) {
      const client = (p) => ({ x: p.x - scrollX, y: p.y - scrollY });
      const a = client(points[0]),
        b = client(tip);
      const incoming = pointsAtContent(a, b, contentNear(a, b));
      const block = anchor([incoming ? tip : points[0]]);
      if (!block) return;
      const rect = block.getBoundingClientRect();
      const bounds = {
        left: rect.left + scrollX,
        top: rect.top + scrollY,
        right: rect.right + scrollX,
        bottom: rect.bottom + scrollY,
      };
      return {
        standalone: true,
        mark: {
          kind: "arrow",
          block: blocks.indexOf(block),
          incoming,
          link: fitLink(points, tip, incoming, bounds, 0),
        },
      };
    }
    const fixed = target.incoming ? tip : points[0];
    const rows = regions.filter((r) => r.mark === target.mark && !r.connector);
    const distance = (r) =>
      Math.hypot(
        Math.max(0, r.left - fixed.x, fixed.x - r.right),
        Math.max(0, r.top - fixed.y, fixed.y - r.bottom),
      );
    const r = rows.reduce((a, b) => (distance(a) <= distance(b) ? a : b));
    return {
      ...target,
      link: fitLink(points, tip, target.incoming, r, rows.indexOf(r)),
    };
  }
  function eraseSegment(a, b) {
    const count = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
    for (let i = 1; i <= count; i++) {
      const p = {
        x: a.x + ((b.x - a.x) * i) / count,
        y: a.y + ((b.y - a.y) * i) / count,
      };
      for (const r of stroke.geometry) {
        if (!inside(p, r, 8) || stroke.removed.has(r.mark)) continue;
        if (
          !r.samples.length ||
          r.samples.some(([x, y]) => Math.hypot(x - p.x, y - p.y) <= 9)
        ) {
          stroke.removed.add(r.mark);
          stroke.lastHit = performance.now();
          r.group.classList.add("ink-erasing");
          markButtons.get(r.mark)?.classList.add("ink-erasing");
        }
      }
    }
  }
  function start(e) {
    if (eraseTimer && !e.target.closest(".ink-bar")) render();
    if (editing) {
      if (e.target.closest(".ink-editor")) return;
      submitNote();
      if (!e.target.isConnected) return;
    }
    if (
      !active() ||
      tool === "Pan" ||
      stroke ||
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target.closest(
        "header,footer,button,a,input,label,textarea,summary,dialog,.note,.ink-bar,.lesson-actions",
      ) &&
        !(tool === "Eraser" && e.target.closest("button.ink-note")))
    )
      return;
    const area = main.getBoundingClientRect();
    if (e.clientY < area.top || e.clientY > area.bottom) return;
    main.setPointerCapture(e.pointerId);
    if (tool === "Eraser") {
      e.preventDefault();
      stroke = {
        id: e.pointerId,
        geometry: geometry(true),
        points: [point(e)],
        removed: new Set(),
      };
      eraseSegment(point(e), point(e));
      return;
    }
    const preview = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    preview.classList.add("ink-preview");
    preview.setAttribute("aria-hidden", "true");
    document.body.append(preview);
    stroke = {
      id: e.pointerId,
      hit: e.target.closest("g[data-index]")?.dataset.index,
      points: [point(e)],
      preview: shape(preview, "path", {}),
    };
  }
  function anchor(points) {
    const xs = points.map((p) => p.x),
      ys = points.map((p) => p.y);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2 - scrollX;
    const y = (Math.min(...ys) + Math.max(...ys)) / 2 - scrollY;
    let best,
      distance = Infinity;
    for (const target of blocks) {
      if (collapsed(target)) continue;
      const r = target.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const d = Math.hypot(
        Math.max(r.left - x, 0, x - r.right),
        Math.max(r.top - y, 0, y - r.bottom),
      );
      if (d < distance) {
        best = target;
        distance = d;
      }
    }
    return best;
  }
  function move(e) {
    if (stroke?.id !== e.pointerId) return;
    stroke.points.push(point(e));
    if (stroke.removed) return eraseSegment(stroke.points.at(-2), point(e));
    stroke.preview.setAttribute(
      "d",
      shapeTool()
        ? outline(draggedShape(stroke.points, tool.toLowerCase()))
        : path(stroke.points),
    );
  }
  function cancel() {
    if (stroke?.removed)
      main
        .querySelectorAll(".ink-erasing")
        .forEach((el) => el.classList.remove("ink-erasing"));
    stroke?.preview?.parentNode.remove();
    stroke = null;
  }
  function editArrow(source) {
    if (source.standalone) commit([...marks, source.mark]);
    choose(source.mark, true, source.incoming, source.link);
  }
  function finish(e) {
    if (stroke?.id !== e.pointerId) return;
    move(e);
    const { points: pagePoints, hit, removed } = stroke;
    if (removed) {
      const lastHit = stroke.lastHit;
      stroke = null;
      if (!removed.size) return;
      const remaining = 110 - (performance.now() - lastHit);
      if (
        remaining > 0 &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        eraseTimer = setTimeout(render, remaining);
      commit(marks.filter((m) => !removed.has(m)));
      return;
    }
    cancel();
    const bounds = inferInk(pagePoints, []);
    const closed =
      shapeTool() || bounds?.kind === "circle" || bounds?.kind === "box";
    if (!closed && pending && performance.now() - pending.time < 3000) {
      const source = sourceFor(pending.points, pagePoints);
      if (source) {
        marks = history.pop();
        save();
        return editArrow(source);
      }
    }
    pending = null;
    const source = !closed && sourceFor(pagePoints);
    if (source) return editArrow(source);
    const target = anchor(pagePoints);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const points = pagePoints.map((p) => ({
      x: p.x - rect.left - scrollX,
      y: p.y - rect.top - scrollY,
    }));
    const words = wordsFor(target);
    const result = shapeTool()
      ? draggedShape(points, tool.toLowerCase())
      : inferInk(points, words, tool === "Draw");
    const block = blocks.indexOf(target);
    const tap = points.every(
      (p) => Math.hypot(p.x - points[0].x, p.y - points[0].y) < 7,
    );
    if (tap) {
      const existing =
        marks[hit] ||
        marks.findLast(
          (m) =>
            m.block === block && result?.from >= m.from && result.from <= m.to,
        );
      return choose(existing || null);
    }
    if (!result) return choose(null);
    if (shapeTool()) {
      if (result.w < 4 || result.h < 4) return;
      tool = "Smart";
    }
    const mark = { block, ...result };
    const { width, height } = target.getBoundingClientRect();
    if (mark.from != null)
      mark.quote = words
        .slice(mark.from, mark.to + 1)
        .map((w) => w.text)
        .join(" ");
    else if (mark.kind === "ink")
      mark.points = points.map((p) => [p.x / width, p.y / height]);
    else {
      mark.x /= width;
      mark.w /= width;
      mark.y /= height;
      mark.h /= height;
    }
    if (tool === "Draw" && mark.kind === "ink") {
      const bounds = inferInk(points, []);
      if (bounds.kind === "circle" || bounds.kind === "box") {
        mark.closed = true;
        mark.x = bounds.x / width;
        mark.y = bounds.y / height;
        mark.w = bounds.w / width;
        mark.h = bounds.h / height;
      }
    }
    commit([...marks, mark]);
    if (!mark.closed && mark.kind !== "circle" && mark.kind !== "box")
      pending = { points: pagePoints, time: performance.now() };
  }
  function escape(e) {
    if (
      e.defaultPrevented ||
      e.key !== "Escape" ||
      !active() ||
      document.querySelector("dialog[open]")
    )
      return;
    if (stroke) cancel();
    else if (selected) choose(null);
    else if (tool !== "Smart") {
      tool = "Smart";
      render();
    } else toggle.click();
  }
  document.addEventListener("keydown", escape);
  main.addEventListener("toggle", paint, true);
  observer.observe(main);
  window.addEventListener("resize", paint);
  for (const block of blocks) observer.observe(block);
  document.body.addEventListener("pointerdown", start);
  main.onpointermove = move;
  main.onpointerup = finish;
  main.onpointercancel = cancel;
  render();
  return () => {
    clearTimeout(eraseTimer);
    cancel();
    document.body.removeEventListener("pointerdown", start);
    main.onpointermove = main.onpointerup = main.onpointercancel = null;
    main.removeEventListener("toggle", paint, true);
    observer.disconnect();
    window.removeEventListener("resize", paint);
    document.removeEventListener("keydown", escape);
    bar.remove();

    toggle.onclick = null;
    main.classList.remove("inking", "erasing", "ink-pan");
  };
}
