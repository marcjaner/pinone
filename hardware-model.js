// Perspective teaching models. Board coordinates use the same origin as board-art.js.
function hardwareModel(host, part, shape = componentShape) {
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    if (part.initial) host.innerHTML = `<img width="340" height="270" src="files/models/${part.id}.svg" alt="${part.title}">`;
    else host.hidden = true;
    return null;
  }
  const board = part.id === "devkit";
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.PerspectiveCamera(26, 1, 10, 3000);
  camera.position.z = 1150;
  scene.add(root, new T.HemisphereLight(0xffffff, 0x999999, 1.55));
  for (const [x, y, z, strength] of [
    [-2, 4, 5, 1.55],
    [4, -2, 1, 1.2],
    [1, 1, -4, 2],
  ]) {
    const key = new T.DirectionalLight(0xffffff, strength);
    key.position.set(x, y, z);
    scene.add(key);
  }
  const metal = 0xbcbcbc,
    black = 0x252525,
    pcb = 0x393939;
  const labels = [];
  function mesh(shape, x, y, z, color, parent = root) {
    const m = new T.Mesh(
      shape,
      new T.MeshStandardMaterial({
        color,
        metalness: color === metal ? 0.55 : 0.12,
        roughness: 0.43,
      }),
    );
    m.position.set(x - 200, 220 - y, z);
    parent.add(m);
    return m;
  }
  function box(x, y, z, w, h, d, c = black, parent) {
    return mesh(new T.BoxGeometry(w, h, d), x, y, z, c, parent);
  }
  function rod(x, y, z, r, h, c = metal, axis = "y") {
    const m = mesh(new T.CylinderGeometry(r, r, h, 40), x, y, z, c);
    if (axis === "x") m.rotation.z = Math.PI / 2;
    if (axis === "z") m.rotation.x = Math.PI / 2;
    return m;
  }
  function print(text, x, y, z, w, h, dark = false, parent = root) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(50 * text.length);
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = dark ? "#333" : "#eee";
    ctx.font = "bold 80px monospace";
    ctx.textAlign = "center";
    ctx.fillText(text, canvas.width / 2, 76, canvas.width);
    const m = mesh(new T.PlaneGeometry(w, h), x, y, z, 0xffffff, parent);
    m.material.transparent = true;
    m.material.map = new T.CanvasTexture(canvas);
    m.material.map.anisotropy = 4;
  }
  function label(title, x, y, z, side, id, layer = "all") {
    const point = new T.Vector3(x - 200, 220 - y, z);
    labels.push({
      title,
      point,
      side,
      id,
      layer,
    });
    return point;
  }

  // Parts built before this call form the shell. Later parts stay solid.
  let setXray;
  function xray(description, build) {
    const shell = root.children.filter(m => m.isMesh);
    const start = root.children.length;
    build((title, x, y, z, side) => label(title, x, y, z, side, null, "xray"));
    const internals = root.children.slice(start);
    setXray = enabled => {
      for (const m of shell) {
        const mat = m.material;
        if (mat.map) {
          m.visible = !enabled;
          continue;
        }
        mat.transparent = enabled;
        mat.depthWrite = !enabled;
        mat.opacity = enabled ? 0.085 : 1;
        mat.needsUpdate = true;
      }
      for (const m of internals) m.visible = enabled;
      tool("xray").setAttribute("aria-pressed", enabled);
      canvas.setAttribute("aria-label", part.title +
        (enabled ? " simplified X-ray. " + description : " 3D model.") +
        " Drag or use arrow keys to rotate.");
    };
  }
  const lid = new T.Group(),
    demo = new T.Group();
  root.add(lid, demo);
  let bulb, button, updatePart;
  if (board) {
    box(200, 238, -6, 212, 365, 12, pcb);
    for (let i = 0; i < 19; i++)
      for (const x of [103, 297]) {
        const y = 66 + 19.2 * i;
        box(x, y, -21, 17, 18, 18);
        box(x, y, -32, 5, 5, 86, metal);
        rod(x, y, 1, 7, 3, metal, "z");
        box(x, y, 11, 5, 5, 1, 0xeeeeee);
        box(x < 200 ? 118 : 282, y, 0.2, 15, 1, 0.4, 0x777777);
      }
    box(200, 127, 5, 148, 238, 9, black);
    for (let i = 0; i < 14; i++)
      for (const x of [128, 272]) box(x, 62 + i * 13, 8, 7, 7, 6, metal);
    for (let i = 0; i < 10; i++) {
      box(141 + i * 13, 240, 9, 7, 10, 5, metal);
      box(141 + i * 13, 216, 10, 1, 37, 1, 0x808080);
    }
    for (let i = 0; i < 6; i++) {
      box(147 + i * 18, 32, 10, 3, 22, 1, metal);
      box(156 + i * 18, i % 2 ? 42 : 22, 10, 20, 3, 1, metal);
    }
    box(255, 35, 10, 3, 29, 1, metal);
    box(200, 127, 20, 132, 137, 19, metal, lid);
    box(200, 127, 30, 127, 132, 2, 0xd1d1d1, lid);
    print("ESPRESSIF", 200, 92, 32, 100, 16, true, lid);
    print("ESP32-WROOM-32E", 200, 116, 32, 112, 12, true, lid);
    print("Wi-Fi    BT", 200, 167, 32, 86, 12, true, lid);
    box(200, 135, 32, 109, 1, 1, 0x777777, lid);
    function chip(x, y, z, w, h, name) {
      for (let side of [-1, 1])
        for (let i = -3; i <= 3; i++) {
          box(x + (side * w) / 2, y + (i * h) / 8, z - 3, 10, 3, 4, metal);
          box(x + (i * w) / 8, y + (side * h) / 2, z - 3, 3, 10, 4, metal);
        }
      box(x, y, z, w, h, 10);
      print(name, x, y, z + 6, w * 0.9, 9);
    }
    chip(178, 106, 16, 56, 56, "ESP32");
    chip(231, 156, 16, 41, 33, "FLASH");
    chip(200, 345, 6, 39, 39, "CP2102");
    box(200, 296, 4, 60, 35, 5, metal);
    box(200, 296, 12, 38, 44, 14);
    print("3.3", 200, 296, 20, 30, 13);
    for (const x of [140, 260]) {
      box(x, 396, 7, 27, 34, 13, metal);
      box(x, 396, 14, 22, 29, 3);
      rod(x, 396, 20, 9, 11, 0x555555, "z");
      print(x === 140 ? "EN" : "BOOT", x, 371, 1, 29, 10);
    }
    for (const y of [273, 330]) {
      box(250, y, 4, 34, 16, 5, metal);
      box(250, y, 9, 15, 24, 12);
    }
    for (let i = 0; i < 12; i++) {
      let x = 139 + (i % 3) * 12,
        y = 260 + Math.floor(i / 3) * 22;
      box(x, y, 3, 8, 16, 5, metal);
      box(x, y, 4, 8, 10, 6, 0x636363);
    }
    box(143, 345, 4, 13, 23, 7, metal);
    box(143, 345, 9, 10, 14, 5, 0xffffff);
    box(200, 407, 12, 58, 46, 24, metal);
    box(200, 430, 12, 51, 2, 17);
    box(200, 432, 9, 39, 2, 5, metal);
    for (const x of [187, 213]) box(x, 408, 25, 6, 14, 1);
    for (const [id, title, x, y, z, side] of [
      ["antenna", "Antenna", 220, 30, 11, 1],
      ["module", "Module", 141, 107, 32, -1],
      ["regulator", "Regulator", 184, 289, 20, -1],
      ["bridge", "USB bridge", 217, 342, 12, 1],
      ["auto", "Auto reset", 250, 273, 15, 1],
      ["led", "Power LED", 143, 345, 12, -1],
      ["reset", "EN", 140, 396, 26, -1],
      ["boot", "BOOT", 260, 396, 26, 1],
      ["usb", "Micro-USB", 200, 413, 26, 1],
    ])
      label(title, x, y, z, side, id, id === "module" ? "closed" : "parts");
    label("Processor", 178, 106, 22, -1, null, "inside");
    label("Flash", 231, 156, 22, 1, null, "inside");
    label("ESP32", 141, 107, 32, -1, "module", "demo");
    box(47, 258, 5, 42, 42, 10, metal, demo);
    button = mesh(
      new T.CylinderGeometry(15, 15, 13, 32),
      47,
      258,
      17,
      0x555555,
      demo,
    );
    button.rotation.x = Math.PI / 2;
    const flange = mesh(
      new T.CylinderGeometry(21, 21, 5, 48),
      354,
      85,
      6,
      metal,
      demo,
    );
    flange.rotation.x = Math.PI / 2;
    bulb = mesh(new T.SphereGeometry(17, 48, 32), 354, 85, 13, 0x777777, demo);
    bulb.material.roughness = 0.22;
    for (const x of [32, 62])
      for (const y of [243, 273]) {
        const rivet = mesh(
          new T.CylinderGeometry(2.5, 2.5, 2, 16),
          x,
          y,
          11,
          black,
          demo,
        );
        rivet.rotation.x = Math.PI / 2;
      }
    for (const [x, y, end, ey] of [
      [47, 257, 103, 258],
      [47, 276, 103, 315.6],
      [354, 85, 297, 85.2],
      [354, 102, 297, 181.2],
    ]) {
      const v = new T.Vector3(x - 200, 220 - y, 6),
        u = new T.Vector3(end - 200, 220 - ey, 6);
      const wire = new T.Mesh(
        new T.TubeGeometry(
          new T.CubicBezierCurve3(v, v.clone(), new T.Vector3(v.x, u.y, 6), u),
          24,
          1.8,
          12,
        ),
        new T.MeshStandardMaterial({ color: 0x747474 }),
      );
      demo.add(wire);
    }
    const resistor = mesh(
      new T.CylinderGeometry(5, 5, 20, 24),
      324,
      85,
      6,
      0xbababa,
      demo,
    );
    resistor.rotation.z = Math.PI / 2;
    for (const x of [317, 321, 325, 331])
      mesh(
        new T.CylinderGeometry(5.2, 5.2, 1.5, 24),
        x,
        85,
        6,
        black,
        demo,
      ).rotation.z = Math.PI / 2;
    label("Button", 47, 258, 24, -1, "switch", "demo");
    label("Light", 354, 85, 28, 1, null, "demo");
  } else if (part.initial) {
    updatePart = newHardwareShape(part.id, { xray, T, mesh, rod, box, print, label, metal, black });
    updatePart(part.initial);
  } else
    shape(part.id, { T, mesh, rod, box, print, label, metal, black });
  const iconButton = (key, title, d) =>
    `<button data-tool="${key}" aria-label="${title}" title="${title}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  host.innerHTML = `<div class="model-tools">
    <div role="group" aria-label="View">${["Angled", "Front", "Profile"].map((name) => `<button data-view="${name}">${name}</button>`).join("")}</div>
    <div>${setXray ? '<button data-tool="xray" aria-pressed="false">X-ray</button>' : ""}
    <button data-tool="labels" aria-pressed="true">Labels</button>
    ${iconButton("home", "Reset view", "M4 10a8 8 0 1 1 2 8 M4 4v6h6")}</div>
    </div>
    <div class="stage"><svg aria-hidden="true"></svg></div>
    <div class="model-tools">
    <div role="group" aria-label="Zoom">
      ${iconButton("minus", "Zoom out", "M5 12h14")}
      <button data-tool="scale" title="Reset zoom" aria-label="Reset zoom">100%</button>
      ${iconButton("plus", "Zoom in", "M5 12h14 M12 5v14")}
    </div>
    </div>`;
  const stage = host.querySelector(".stage"),
    canvas = renderer.domElement,
    lines = stage.firstChild;
  const tool = (name) => host.querySelector(`[data-tool="${name}"]`);
  const presets = host.querySelectorAll("[data-view]");
  let preset = "Angled",
    panX = 0,
    panY = 0,
    panning = false;
  stage.prepend(canvas);
  canvas.tabIndex = 0;
  canvas.setAttribute(
    "aria-label",
    part.title + " 3D model. Drag or use arrow keys to rotate.",
  );
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  for (const l of labels) {
    const el = (l.el = document.createElement(l.id ? "button" : "span"));
    el.textContent = l.title;
    el.className = "callout";
    if (l.id) el.dataset[l.id === "switch" ? "option" : "pick"] = l.id;
    stage.append(el);
  }
  let zoom = 1,
    visible = true,
    showingXray = false,
    mode = "Overview",
    inside = false,
    selected,
    on = false;
  function render() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false);
    tool("scale").textContent = Math.round(zoom * 100) + "%";
    tool("minus").disabled = zoom <= 0.6;
    tool("plus").disabled = zoom >= 2.4;
    tool("labels").setAttribute("aria-pressed", visible);
    presets.forEach((b) =>
      b.setAttribute("aria-pressed", preset === b.dataset.view),
    );
    const limit = Math.max(0, zoom - 1) / 2;
    panX = T.MathUtils.clamp(panX, -w * limit, w * limit);
    panY = T.MathUtils.clamp(panY, -h * limit, h * limit);
    camera.setViewOffset(w, h, -panX, -panY, w, h);
    const overview = board && mode === "Overview";
    const size = board ? (overview ? 445 : w < 380 ? 520 : 468) : 525;
    const scale = Math.min(w / size, h / (board ? 490 : 424));
    camera.aspect = w / h;
    camera.fov =
      (360 / Math.PI) * Math.atan(h / (2 * camera.position.z * scale));
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const layers = overview
      ? ["demo"]
      : board
        ? ["parts", inside ? "inside" : "closed"]
        : [showingXray ? "xray" : "all"];
    const columns = [[], []];
    let markup = "";
    // At grazing angles a front-face label would point through another part.
    if (!showingXray && (Math.abs(root.rotation.x) > 1.02 || Math.abs(root.rotation.y) > 1.04)) {
      lines.replaceChildren();
      for (const l of labels) l.el.hidden = true;
      tool("labels").disabled = true;
      return;
    }
    tool("labels").disabled = false;
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    function place(l, left, y, xEnd, yEnd) {
      l.el.style.left = left + "px";
      l.el.style.top = y + "px";
      markup += `<path d="M${xEnd} ${yEnd} L${l.x} ${l.y}"/><circle cx="${l.x}" cy="${l.y}" r="2.8"/>`;
    }
    for (const l of labels) {
      const el = l.el;
      const p = l.point.clone().applyMatrix4(root.matrixWorld).project(camera);
      l.x = ((1 + p.x) * w) / 2;
      l.y = ((1 - p.y) * h) / 2;
      el.hidden =
        !visible ||
        !layers.includes(l.layer) ||
        Math.abs(p.x) > 0.98 ||
        Math.abs(p.y) > 0.98;
      if (el.hidden) continue;
      if (l.title === "Light") el.textContent = on ? "Light on" : "Light off";
      const chosen = l.id === "switch" ? on : !!l.id && l.id === selected;
      if (l.id) el.setAttribute("aria-pressed", String(chosen));
      el.classList.toggle("chosen", chosen);
      const width = el.offsetWidth;
      // External parts and the USB port get short vertical leaders.
      if (
        (overview && l.id !== "module") ||
        l.id === "usb" ||
        ["diode", "resistor"].includes(part.id)
      ) {
        const sign = l.title === "Light" || (!board && l.side < 0) ? -1 : 1;
        const y = clamp(l.y + sign * (board ? 62 : 80), 17, h - 17);
        if (Math.abs(y - l.y) < 26) {
          el.hidden = true;
          continue;
        }
        const offset = l.id === "switch" ? -15 : l.title === "Light" ? 12 : 0;
        const left = clamp(l.x - width / 2 + offset, 0, w - width);
        place(l, left, y, left + width / 2, y - sign * 16);
      } else columns[l.side === 1 ? 1 : 0].push(l);
    }
    // Preserve the vertical order of the targets on each margin.
    columns.forEach((column, right) => {
      column.sort((a, b) => a.y - b.y);
      let last = -18;
      column.forEach((l, i) => {
        const width = l.el.offsetWidth;
        const y = clamp(l.y, last + 35, h - 18 - 35 * (column.length - i - 1));
        const x = right ? w - width - 4 : width + 4;
        if ((right ? x - l.x : l.x - x) < 5) {
          l.el.hidden = true;
          return;
        }
        place(l, right ? w - width : 0, y, x, y);
        last = y;
      });
    });
    lines.innerHTML = markup;
  }
  function setView(name) {
    preset = name;
    if (name === "Angled")
      root.rotation.set(
        board ? -0.52 : -0.42,
        board ? 0.28 : 0.32,
        board ? -0.055 : -0.14,
      );
    else if (name === "Front") root.rotation.set(0, 0, 0);
    else root.rotation.set(-0.18, 1.27, 0);
    panX = panY = 0;
    render();
  }
  presets.forEach((b) => (b.onclick = () => setView(b.dataset.view)));
  function reset() {
    showingXray = false;
    setXray?.(false);
    zoom = 1;
    visible = true;
    setView("Angled");
  }
  function orbit(dx, dy) {
    preset = "";
    root.rotation.x = T.MathUtils.clamp(root.rotation.x + dy, -1.28, 1.28);
    root.rotation.y = T.MathUtils.clamp(root.rotation.y + dx, -1.38, 1.38);
    render();
  }
  function magnify(value, x = 0, y = 0) {
    const previous = zoom;
    zoom = T.MathUtils.clamp(value, 0.6, 2.4);
    // Keep the point under the cursor stationary as the model scales.
    panX = x + (panX - x) * (zoom / previous);
    panY = y + (panY - y) * (zoom / previous);
    render();
  }
  const pointers = new Map();
  const distance = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };
  let start;
  const ray = new T.Raycaster();
  canvas.onpointerup = (e) => {
    if (
      !board ||
      !start ||
      Math.hypot(start.clientX - e.clientX, start.clientY - e.clientY) > 5
    )
      return;
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - bounds.left)) / bounds.width - 1,
        y: 1 - (2 * (e.clientY - bounds.top)) / bounds.height,
      },
      camera,
    );
    if (demo.visible && ray.intersectObject(button).length)
      host.querySelector("[data-option=switch]").click();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    start = pointers.size === 1 ? e : null;
    panning = zoom > 1 && !e.shiftKey;
  };
  canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
  canvas.onpointermove = (e) => {
    const prior = pointers.get(e.pointerId);
    if (!prior) return;
    const pinch = pointers.size === 2 ? distance() : 0;
    pointers.set(e.pointerId, e);
    if (pinch) return magnify((zoom * distance()) / pinch);
    const dx = e.clientX - prior.clientX,
      dy = e.clientY - prior.clientY;
    if (panning) {
      panX += dx;
      panY += dy;
      render();
    } else orbit(dx * 0.008, dy * 0.008);
  };
  const steps = {
    left: [-0.17, 0],
    up: [0, -0.17],
    down: [0, 0.17],
    right: [0.17, 0],
  };
  canvas.onkeydown = (e) => {
    const key = e.key.replace("Arrow", "").toLowerCase();
    if (Object.hasOwn(steps, key)) orbit(...steps[key]);
    else if (["+", "=", "-"].includes(key))
      magnify(zoom + (key === "-" ? -0.2 : 0.2));
    else if (key === "0" || key === "home") reset();
    else return;
    e.preventDefault();
  };
  stage.addEventListener(
    "wheel",
    (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const bounds = stage.getBoundingClientRect();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? bounds.height : 1;
      const delta = T.MathUtils.clamp(e.deltaY * unit, -100, 100);
      magnify(
        zoom * Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0025)),
        e.clientX - bounds.left - bounds.width / 2,
        e.clientY - bounds.top - bounds.height / 2,
      );
    },
    { passive: false },
  );
  canvas.ondblclick = reset;
  tool("minus").onclick = () => magnify(Math.round((zoom - 0.2) * 100) / 100);
  tool("plus").onclick = () => magnify(Math.round((zoom + 0.2) * 100) / 100);
  tool("scale").onclick = () => magnify(1);
  tool("home").onclick = reset;
  if (setXray) tool("xray").onclick = () => {
    showingXray = !showingXray;
    setXray(showingXray);
    render();
  };
  tool("labels").onclick = () => {
    visible = !visible;
    render();
  };
  const observer = new ResizeObserver(render);
  observer.observe(stage);
  main.disposeModel = () => {
    observer.disconnect();
    root.traverse((m) => {
      m.geometry?.dispose();
      m.material?.map?.dispose();
      m.material?.dispose();
    });
    renderer.dispose();
  };
  reset();
  if (updatePart) return state => {
    updatePart(state);
    render();
  };
  return (view, id, cut, lit) => {
    mode = view;
    selected = id;
    inside = cut;
    on = lit;
    lid.visible = !cut;
    demo.visible = view === "Overview";
    button.position.z = lit ? 10 : 17;
    bulb.material.emissive.setHex(lit ? 0xffffff : 0);
    render();
  };
}

// Examples of common packages, independent of the cited data-sheet variant.
function componentShape(id, { T, mesh, rod, box, print, label, metal, black }) {
  if (["diode", "resistor"].includes(id)) {
    const diode = id === "diode";
    rod(200, 220, 0, 5, 390, metal, "x");
    rod(200, 220, 0, 40, 190, diode ? 0x666666 : 0xcacaca, "x");
    for (const x of [115, 285])
      rod(x, 220, 0, 43, 27, diode ? metal : 0xaaaaaa, "x");
    for (const x of diode ? [260] : [139, 165, 191, 254])
      rod(x, 220, 0, 41, 12, black, "x");
    label(diode ? "Anode" : "Lead", 67, 220, 4, -1);
    label(diode ? "Cathode band" : "Bands", 259, 220, 42, 1);
  } else if (id === "inductor") {
    const points = [];
    for (let i = 0; i <= 480; i++) {
      const a = (i / 480) * Math.PI * 2,
        r = 96 + 28 * Math.cos(20 * a);
      points.push(
        new T.Vector3(r * Math.sin(a), r * Math.cos(a), 28 * Math.sin(20 * a)),
      );
    }
    mesh(new T.TorusGeometry(96, 22, 32, 96), 200, 220, 0, black);
    mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 540, 7, 10),
      200,
      220,
      0,
      metal,
    );
    for (const x of [163, 237]) rod(x, 350, 0, 6, 95);
    label("Core", 108, 221, 22, -1);
    label("Winding", 270, 150, 30, 1);
  } else if (["bjt", "mosfet", "capacitor", "led"].includes(id)) {
    const transistor = id === "bjt" || id === "mosfet";
    for (const x of transistor ? [147, 200, 253] : [165, 235])
      rod(x, x === 165 ? 308 : 293, 0, 5, x === 165 ? 190 : 160);
    if (transistor) {
      if (id === "mosfet") {
        box(200, 135, -21, 167, 134, 11, metal);
        rod(200, 97, -14, 16, 5, black, "z");
      } else rod(200, 165, -5, 83, 115, black);
      box(200, 172, 26, 166, 116, 60);
      print(id === "bjt" ? "NPN" : "MOSFET", 200, 172, 57, 120, 25);
      label("Case", 137, 145, 56, -1);
      label("Leads", 253, 310, 4, 1);
    } else if (id === "led") {
      const dome = mesh(new T.SphereGeometry(64, 48, 32), 200, 151, 0, metal);
      const lens = rod(200, 191, 0, 64, 80);
      for (const m of [dome, lens]) {
        m.material.transparent = true;
        m.material.opacity = 0.58;
      }
      rod(200, 230, 0, 73, 14);
      label("Lens", 194, 126, 56, -1);
      label("Anode +", 165, 365, 4, -1);
      label("Cathode −", 235, 322, 4, 1);
    } else {
      rod(200, 151, 0, 76, 185, black);
      rod(200, 59, 0, 72, 5);
      rod(200, 232, 0, 77, 5);
      box(235, 152, 67, 22, 170, 3, metal);
      for (let y = 90; y < 220; y += 40) box(235, y, 70, 12, 3, 1);
      label("Sleeve", 155, 128, 63, -1);
      label("Negative stripe", 235, 164, 71, 1);
    }
  } else {
    const names = {
      "op-amp": "OP AMP",
      comparator: "COMPARATOR",
      timer: "555",
      nand: "NAND",
      xor: "XOR",
      "flip-flop": "D FLIP-FLOP",
    };
    const count = ["nand", "xor", "flip-flop"].includes(id) ? 7 : 4;
    const length = count * 42;
    box(200, 220, 0, 140, length, 48);
    for (let i = 0; i < count; i++)
      for (const d of [-1, 1]) {
        const y = 220 - length / 2 + 21 + i * 42;
        box(200 + d * 83, y, 0, 28, 15, 5, metal);
        box(200 + d * 96, y, -21, 5, 15, 45, metal);
        box(200 + d * 96, y, -62, 5, 7, 39, metal);
      }
    rod(149, 240 - length / 2, 25, 7, 2, 0x888888, "z");
    rod(200, 225 - length / 2, 25, 12, 2, 0x555555, "z");
    print(names[id], 200, 220, 25, 122, 21);
    label("Pin 1", 104, 241 - length / 2, 1, -1);
    label("Index mark", 149, 240 - length / 2, 26, 1);
    label("Leads", 296, 199 + length / 2, 1, 1);
  }
}
