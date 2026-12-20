// Teaching models, in the same x-right, y-down, z-out coordinates as hardwareModel.
// Geometry is built once. Each updater only moves parts or repaints a texture.
function newHardwareShape(
  id,
  { xray, T, mesh, rod, box, print, label, metal, black },
) {
  const white = 0xe7e7e7,
    graphite = 0x404040,
    light = 0x999999;
  const disc = (x, y, z, r, h, c = metal) => rod(x, y, z, r, h, c, "z");
  const ring = (x, y, z, r, t, c = metal) =>
    mesh(new T.TorusGeometry(r, t, 10, 64), x, y, z, c);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  function slab(x, y, z, w, h, d, r, c) {
    const s = new T.Shape(),
      a = w / 2,
      b = h / 2;
    s.moveTo(r - a, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, r - b);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(r - a, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, r - b);
    s.quadraticCurveTo(-a, -b, r - a, -b);
    return mesh(
      new T.ExtrudeGeometry(s, {
        depth: d - 2,
        bevelSegments: 2,
        bevelSize: 1,
        bevelThickness: 1,
      }),
      x,
      y,
      z - d / 2 + 1,
      c,
    );
  }
  function face(x, y, z, w, h, pixelWidth, pixelHeight) {
    const canvas = document.createElement("canvas");
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    const ctx = canvas.getContext("2d");
    const panel = mesh(new T.PlaneGeometry(w, h), x, y, z, 0xffffff);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    panel.material.dispose();
    panel.material = new T.MeshBasicMaterial({ map });
    return { ctx, map };
  }
  function cable(points, radius, color) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x - 200, 220 - y, z)),
    );
    return mesh(new T.TubeGeometry(curve, 32, radius, 10), 200, 220, 0, color);
  }
  function bore(x, y, z, r) {
    disc(x, y, z, r, 1, metal);
    disc(x, y, z + 1, 0.72 * r, 1, black);
  }
  if (id === "breadboard") {
    // 30 five-contact clips on each side and two 25-hole rails per edge.
    const pitch = 11,
      row = (n) => 220 + (n - 15.5) * pitch;
    const columns = Array.from(
      { length: 10 },
      (_, i) => 200 + (i - 4.5 + (i < 5 ? -1 : 1)) * pitch,
    );
    slab(200, 220, -9, 231, 350, 18, 4, 0xbfbfbf);
    for (const side of [-1, 1]) {
      slab(200 + side * 95, 220, 4, 38, 348, 8, 2, white);
      slab(200 + side * 40, 220, 4, 65, 348, 8, 2, white);
    }
    const { ctx, map } = face(200, 220, 8.2, 228, 348, 912, 1392);
    ctx.scale(4, 4);
    ctx.translate(-86, -46);
    function hole(x, y, active = false, selected = false) {
      ctx.fillStyle = active ? "#202020" : "#adadad";
      ctx.fillRect(x - 3.1, y - 3.1, 6.2, 6.2);
      ctx.fillStyle = active ? "#f8f8f8" : "#535353";
      ctx.fillRect(x - 2, y - 2, 4, 4);
      if (selected) {
        ctx.beginPath();
        ctx.arc(x, y, 4.6, 0, Math.PI * 2);
        ctx.strokeStyle = "#202020";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    const jumper = cable(
      [
        [columns[4], row(3), 8],
        [columns[4], row(3), 24],
        [200, row(3), 30],
        [columns[5], row(3), 24],
        [columns[5], row(3), 8],
      ],
      1.8,
      black,
    );
    label("Rail", 101, 128, 9, -1);
    label("Gap", 200, 238, 9, 1);
    label("Strip", 159, 303, 9, -1);
    return ({ hole: chosen = "A3", bridge = false }) => {
      jumper.visible = bridge;
      ctx.fillStyle = "#ededed";
      ctx.fillRect(86, 46, 228, 348);
      ctx.fillStyle = "#a5a5a5";
      ctx.fillRect(193, 46, 14, 348);
      ctx.fillStyle = "#c6c6c6";
      ctx.fillRect(194, 46, 12, 348);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "6px monospace";
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#b6b6b6";
        ctx.fillRect(199 + s * 74, 46, 2, 348);
        for (const t of [-1, 1]) {
          const x = 200 + s * 95 + t * 5.5;
          ctx.fillStyle = "#676767";
          ctx.fillRect(x + t * 8, 56, 1, 328);
          for (const y of [55, 385]) ctx.fillText(t < 0 ? "+" : "−", x, y);
          for (let n = 0; n < 25; n++)
            hole(x, row(1.5 + n + Math.floor(n / 5)));
        }
      }
      columns.forEach((x, i) => {
        const key = "ABCDEFGHIJ"[i];
        ctx.fillStyle = "#555";
        for (const y of [52, 388]) ctx.fillText(key, x, y);
        for (let n = 1; n <= 30; n++) {
          const y = row(n),
            selected = chosen === key + n;
          if (i === 0 && (n === 1 || n % 5 === 0)) {
            for (const position of [130, 270])
              ctx.fillText(String(n), position, y);
          }
          if (n === 3 && (i < 5 || bridge)) {
            ctx.fillStyle = "#444";
            ctx.fillRect(x - 5.5, y - 3.6, 11, 7.2);
          }
          hole(x, y, n === 3 && (i < 5 || bridge), selected);
        }
      });
      map.needsUpdate = true;
    };
  }
  if (id === "uno") {
    // UNO R3 DIP package viewed with USB on the left.
    slab(207, 220, -5, 336, 260, 10, 8, graphite);
    for (const [x, y] of [
      [106, 101],
      [110, 339],
      [359, 124],
      [359, 294],
    ])
      bore(x, y, 1, 8);
    function socket(x, y, keys, top) {
      box(x + (keys.length - 1) * 6.25, y, 18, keys.length * 12.5, 13, 35);
      keys.forEach((key, i) => {
        const cx = x + i * 12.5;
        box(cx, y, 36, 7, 7, 1, 0x676767);
        box(cx, y, 37, 5, 5, 1, 0x101010);
        box(cx, y, -18, 3, 3, 22, metal);
        print(
          key,
          cx,
          y + (top ? 15 : -15),
          1,
          Math.min(12, key.length * 4),
          8,
        );
      });
    }
    socket(
      133,
      101,
      ["SCL", "SDA", "AREF", "GND", "13", "12", "11", "10", "9", "8"],
      true,
    );
    socket(266, 101, ["7", "6", "5", "4", "3", "2", "1", "0"], true);
    socket(
      164,
      339,
      ["–", "IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN"],
      false,
    );
    socket(291, 339, ["A0", "A1", "A2", "A3", "A4", "A5"], false);
    print("DIGITAL", 295, 132, 1, 45, 11);
    print("ANALOG IN", 316, 311, 1, 52, 10);
    print("POWER", 201, 311, 1, 36, 10);
    // USB-B socket, reset switch, barrel jack and two filter capacitors.
    box(62, 168, 26, 79, 59, 52, metal);
    box(22, 168, 26, 3, 50, 43, black);
    box(20, 168, 26, 3, 30, 18, white);
    for (const y of [150, 186]) box(55, y, 53, 22, 3, 1, graphite);
    box(66, 111, 8, 29, 25, 16, metal);
    disc(66, 111, 20, 10, 11, black);
    box(65, 305, 16, 67, 46, 32);
    rod(65, 305, 28, 23, 67, black, "x");
    rod(31, 305, 28, 15, 2, 0x101010, "x");
    rod(29, 305, 28, 4, 4, metal, "x");
    for (const x of [114, 141]) {
      disc(x, 273, 16, 12, 32);
      disc(x, 273, 33, 11, 2, 0xdedede);
      box(x, 273, 35, 16, 1, 1, graphite);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const x = 172 + i * 11.3;
        box(x, 267 + s * 22, 10, 4, 13, 5, metal);
        box(x, 267 + s * 20, 18, 5, 6, 14, metal);
      }
    box(245, 267, 7, 165, 44, 14);
    slab(245, 267, 23, 159, 35, 17, 3, black);
    disc(174, 267, 32, 5, 1, 0x555555);
    print("ATmega328P", 244, 267, 32, 92, 14);
    for (const [x, y] of [
      [119, 137],
      [350, 259],
    ]) {
      box(x, y, 7, 21, 32, 14);
      for (const dx of [-5, 5])
        for (const dy of [-10, 0, 10]) box(x + dx, y + dy, 19, 3, 3, 22, metal);
    }
    box(145, 176, 6, 40, 40, 10).rotation.z = Math.PI / 4;
    slab(145, 222, 6, 34, 13, 12, 6, metal);
    for (const y of [144, 158, 172]) {
      box(195, y, 2, 16, 7, 4, metal);
      box(195, y, 5, 10, 7, 4, light);
    }
    const led = box(195, 144, 6, 11, 7, 4, 0x777777);
    print("L", 181, 144, 1, 8, 10);
    print("UNO", 279, 183, 1, 94, 44);
    print("R3", 279, 217, 1, 22, 12);
    label("USB", 77, 170, 54, -1);
    label("D13", 183, 101, 37, 1);
    label("Chip", 224, 256, 33, -1);
    label("A0", 291, 339, 37, 1);
    return ({ pressed = false }) => {
      led.material.emissive.setHex(pressed ? 0xffffff : 0);
      led.scale.setScalar(pressed ? 1.45 : 1);
    };
  }
  if (id === "pushbutton") {
    slab(200, 220, -26, 194, 194, 86, 11, black);
    slab(200, 220, 19, 188, 188, 8, 13, metal);
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const x = 200 + s * 74,
          y = 220 + t * 73;
        disc(x, y, 25, 11, 5, black);
        disc(x, y, 28, 5, 2, graphite);
      }
    disc(200, 220, 24, 64, 3, graphite);
    ring(200, 220, 25, 66, 2);
    const plunger = disc(200, 220, 39, 55, 33, black);
    const cap = disc(200, 220, 56, 52, 4, 0x444444);
    const lip = ring(200, 220, 57, 51, 2, 0x555555);
    let bridge, stem, contact;
    xray("Pressing the cap lowers a metal bridge onto both contacts.", inside => {
      for (const sign of [-1, 1]) {
        box(200, 220 + sign * 73, -46, 184, 14, 9, metal);
        box(200, 220 + sign * 50, -46, 26, 46, 9, graphite);
        disc(200, 220 + sign * 33, -36, 11, 12);
      }
      stem = disc(200, 220, 12, 12, 22, graphite);
      bridge = box(200, 220, -3, 32, 90, 8, 0x888888);
      inside("Pair A", 145, 147, -41, -1);
      inside("Pair B", 255, 293, -41, 1);
      contact = inside("Bridge", 200, 220, 1, 1);
    });
    for (const s of [-1, 1])
      for (const y of [147, 293]) {
        box(200 + s * 99, y, -46, 32, 14, 9, metal);
        box(200 + s * 111, y, -91, 8, 14, 92, metal);
        box(200 + s * 111, y, -143, 6, 9, 15, metal);
      }
    label("Pair A", 90, 147, -45, -1);
    label("Pair B", 310, 293, -45, 1);
    label("Cap", 200, 220, 35, -1);
    return ({ pressed = false }) => {
      const travel = pressed ? 23 : 0;
      stem.position.z = 12 - travel;
      bridge.position.z = -3 - travel;
      contact.z = 1 - travel;
      plunger.position.z = 39 - travel;
      cap.position.z = 56 - travel;
      lip.position.z = 57 - travel;
    };
  }
  if (id === "potentiometer") {
    disc(200, 185, -37, 104, 68, metal);
    disc(200, 185, -2, 101, 12, black);
    disc(200, 185, 7, 93, 9, light);
    ring(200, 185, 11, 89, 3);
    slab(200, 278, -29, 178, 42, 19, 5, graphite);
    for (let i = 0; i < 11; i++) {
      const a = (-0.75 + 0.15 * i) * Math.PI;
      box(
        200 + 81 * Math.sin(a),
        185 - 81 * Math.cos(a),
        13,
        3,
        i % 5 === 0 ? 13 : 7,
        2,
        black,
      ).rotation.z = -a;
    }
    mesh(
      new T.CylinderGeometry(56, 56, 15, 6),
      200,
      185,
      18,
      metal,
    ).rotation.x = Math.PI / 2;
    disc(200, 185, 35, 36, 32, metal);
    disc(200, 185, 63, 59, 48, black);
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      disc(
        200 + 59 * Math.cos(a),
        185 + 59 * Math.sin(a),
        64,
        2.4,
        42,
        graphite,
      );
    }
    disc(200, 185, 87, 56, 4, graphite);
    ring(200, 185, 90, 54, 1, light);
    const pointer = box(200, 185, 91, 6, 42, 2, white);
    let wiper, tip, target;
    xray("Turning the knob slides the wiper along the resistive track.", inside => {
      const track = mesh(new T.TorusGeometry(77, 10, 16, 96, 1.5 * Math.PI),
        200, 185, -27, graphite);
      track.rotation.z = -Math.PI / 4;
      for (const sign of [-1, 1]) {
        box(200 + sign * 61, 265, -27, 14, 62, 7, metal);
        disc(200 + sign * 54.45, 239.45, -27, 11, 14);
      }
      box(200, 240, -27, 13, 110, 7, metal);
      disc(200, 185, -21, 21, 20, graphite);
      wiper = box(200, 185, -13, 15, 77, 8, metal);
      tip = disc(200, 185, -12, 10, 10, 0x888888);
      disc(200, 185, 16, 11, 54);
      inside("Track", 123, 185, -17, -1);
      target = inside("Wiper", 200, 185, -7, 1);
    });
    for (const x of [137, 200, 263]) {
      box(x, 315, -27, 21, 65, 6, metal);
      box(x, 363, -27, 8, 38, 5, metal);
      bore(x, 315, -23, 8);
    }
    label("Knob", 186, 189, 92, -1);
    label("Wiper", 200, 326, -23, 1);
    return ({ percent = 50 }) => {
      const a = (clamp(percent, 0, 100) / 100 - 0.5) * Math.PI * 1.5;
      wiper.rotation.z = pointer.rotation.z = -a;
      const dx = 77 * Math.sin(a), dy = 77 * Math.cos(a);
      wiper.position.set(dx / 2, 35 + dy / 2, -13);
      tip.position.set(dx, 35 + dy, -12);
      target.set(dx, 35 + dy, -7);
      pointer.position.set(33 * Math.sin(a), 35 + 33 * Math.cos(a), 91);
    };
  }
  if (id === "oled") {
    slab(200, 220, -5, 266, 272, 10, 9, graphite);
    for (const x of [83, 317]) for (const y of [100, 340]) bore(x, y, 1, 11);
    for (const [i, key] of ["GND", "VCC", "SCL", "SDA"].entries()) {
      const x = 155 + i * 30;
      box(x, 101, -17, 29, 25, 19);
      disc(x, 101, 2, 9, 5, metal);
      box(x, 101, -36, 6, 6, 88, metal);
      print(key, x, 124, 1, 24, 12);
    }
    slab(200, 231, 5, 254, 182, 10, 4, black);
    slab(200, 228, 11, 247, 170, 7, 5, 0x141414);
    const { ctx, map } = face(200, 225, 15, 230, 115, 128, 64);
    map.magFilter = T.NearestFilter;
    box(200, 333, 2, 78, 22, 4, light);
    for (let i = 0; i < 15; i++) box(165 + i * 5, 333, 5, 2, 21, 1, graphite);
    label("Pins", 155, 101, 9, -1);
    label("OLED", 301, 167, 16, 1);
    label("Flex", 200, 335, 6, -1);
    return ({ text = "Pin One" }) => {
      const message = String(text).slice(0, 16);
      ctx.fillStyle = "#151515";
      ctx.fillRect(0, 0, 128, 64);
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "white";
      ctx.fillText(message, 64, 32, 122);
      map.needsUpdate = true;
    };
  }
  if (id === "servo") {
    // Single-arm horn, rotating about the offset output spline. Cable shortened.
    slab(213, 225, -24, 196, 105, 159, 6, graphite);
    slab(213, 225, -95, 198, 107, 18, 7, black);
    slab(213, 225, 38, 279, 105, 13, 4, graphite);
    for (const x of [91, 335]) bore(x, 225, 45, 11);
    slab(213, 225, 54, 196, 106, 19, 5, black);
    disc(168, 225, 74, 51, 25, graphite);
    disc(222, 225, 74, 27, 25, graphite);
    print("SG90", 266, 225, 65, 50, 16);
    // Illustrative two-stage reduction. Pitch radii sum to each shaft spacing.
    let output, wheel, pinion, drive;
    xray("The motor turns reduction gears. The large output gear and position sensor share the horn shaft.", inside => {
      function gear(x, z, teeth, color) {
        const profile = new T.Shape();
        for (let i = 0; i < teeth; i++) {
          for (const [phase, offset] of [[-0.32, -1.9], [-0.14, 1.7], [0.14, 1.7], [0.32, -1.9]]) {
            const a = (i + phase) * 2 * Math.PI / teeth;
            const r = 1.5 * teeth + offset;
            const method = !i && phase === -0.32 ? "moveTo" : "lineTo";
            profile[method](r * Math.cos(a), r * Math.sin(a));
          }
        }
        if (teeth > 10) for (let i = 0; i < 5; i++) {
          const a = i * 2 * Math.PI / 5;
          const hole = new T.Path();
          hole.absarc(0.86 * teeth * Math.cos(a), 0.86 * teeth * Math.sin(a),
            teeth * 0.22, 0, Math.PI * 2);
          profile.holes.push(hole);
        }
        return mesh(new T.ExtrudeGeometry(profile, {
          depth: 10, bevelSize: 0.45, bevelThickness: 0.6, bevelSegments: 1,
        }), x, 225, z, color);
      }
      disc(270, 225, -19, 34, 96);
      for (const z of [-64, 26]) disc(270, 225, z, 35, 7, graphite);
      disc(270, 225, 42, 6, 28, black);
      disc(168, 225, 0, 33, 38, graphite);
      disc(168, 225, 19, 27, 6);
      disc(168, 225, 54, 10, 66, 0x777777);
      disc(222, 225, 58, 5, 47, black);
      disc(222, 225, 58, 10, 16, graphite);
      slab(213, 225, -79, 177, 88, 6, 5, graphite);
      box(168, 225, -71, 46, 35, 10);
      for (const x of [153, 168, 183]) box(x, 225, -46, 5, 6, 56, metal);
      drive = gear(270, 41, 8, graphite);
      wheel = gear(222, 41, 24, 0xaaaaaa);
      pinion = gear(222, 66, 8, graphite);
      output = gear(168, 66, 28, white);
      inside("Gears", 138, 211, 76, -1);
      inside("Sensor", 146, 225, 10, -1);
      inside("Motor", 280, 225, 18, 1);
      inside("Board", 262, 256, -76, 1);
    });
    disc(168, 225, 90, 23, 11, metal);
    for (let i = 0; i < 3; i++) {
      const dx = i * 7;
      cable(
        [
          [114, 208 + dx, -76],
          [81, 208 + dx, -76],
          [55 + dx, 242, -70],
          [83 + dx, 312, -58],
          [171 + dx, 351, -55],
          [225, 349 + dx, -55],
        ],
        3,
        [black, light, 0x616161][i],
      );
    }
    box(253, 356, -55, 62, 32, 19, black);
    for (const y of [346, 356, 366]) box(248, y, -45, 12, 5, 1, metal);
    const arm = new T.Shape();
    arm.moveTo(-20, 0);
    arm.lineTo(-11, 106);
    arm.quadraticCurveTo(0, 127, 11, 106);
    arm.lineTo(20, 0);
    arm.bezierCurveTo(20, -26, -20, -26, -20, 0);
    for (let h = 32; h <= 104; h += 12) {
      const bore = new T.Path();
      bore.absarc(0, h, 3.8, 0, Math.PI * 2);
      arm.holes.push(bore);
    }
    const horn = mesh(
      new T.ExtrudeGeometry(arm, {
        depth: 9,
        bevelSegments: 2,
        bevelThickness: 1,
        bevelSize: 0.8,
      }),
      168,
      225,
      96,
      0xd3d3d3,
    );
    disc(168, 225, 107, 14, 5, white);
    disc(168, 225, 111, 8, 4, metal);
    for (const a of [0, Math.PI / 2])
      box(168, 225, 113, 11, 2, 1, black).rotation.z = a;
    label("Horn", 168, 225, 113, -1);
    label("Case", 276, 266, 64, 1);
    label("Cable", 158, 347, -55, -1);
    return ({ angle = 90 }) => {
      output.rotation.z = horn.rotation.z = ((90 - clamp(angle, 0, 180)) * Math.PI) / 180;
      wheel.rotation.z = -output.rotation.z * 28 / 8;
      pinion.rotation.z = wheel.rotation.z + Math.PI / 8;
      drive.rotation.z = -wheel.rotation.z * 24 / 8 + Math.PI / 8;
    };
  }
  if (id === "ultrasonic") {
    slab(200, 226, -45, 347, 158, 12, 6, graphite);
    for (const x of [37, 363]) for (const y of [158, 294]) bore(x, y, -38, 7);
    for (const x of [102, 298]) {
      disc(x, 226, 0, 63, 78, metal);
      disc(x, 226, 40, 58, 4, graphite);
      ring(x, 226, 41, 59, 4);
      ring(x, 226, 42, 52, 1, light);
      for (let step = -6; step <= 6; step++) {
        const d = step * 8,
          w = 2 * Math.sqrt(52 * 52 - d * d);
        box(x + d, 226, 43, 1.8, w, 1, light);
        box(x, 226 + d, 44, w, 1.8, 1, light);
      }
    }
    print("HC-SR04", 200, 167, -37, 69, 14);
    slab(200, 219, -32, 41, 14, 12, 6, metal);
    for (const [i, key] of ["VCC", "TRIG", "ECHO", "GND"].entries()) {
      const x = 165.5 + i * 23;
      box(x, 303, -59, 22, 18, 16);
      box(x, 322, -59, 4, 57, 4, metal);
      disc(x, 292, -38, 6, 3, metal);
      print(key, x, 278, -37, 20, 10);
    }
    label("TX", 114, 226, 45, -1);
    label("RX", 286, 226, 45, 1);
    label("Pins", 193, 336, -59, -1);
    // A small open target frame makes the compressed range visible without
    // covering either transducer. Look along the side to compare positions.
    const target = slab(200, 226, 97, 96, 96, 4, 6, 0x888888);
    target.material.transparent = true;
    target.material.opacity = 0.16;
    target.material.depthWrite = false;
    const frame = [];
    for (const sign of [-1, 1]) {
      frame.push(box(200 + sign * 47, 226, 97, 2, 94, 2, graphite));
      frame.push(box(200, 226 + sign * 47, 97, 94, 2, 2, graphite));
    }
    return ({ distance = 100 }) => {
      const z = 62 + (clamp(distance, 2, 400) - 2) * 0.34;
      target.position.z = z;
      for (const edge of frame) edge.position.z = z;
    };
  }
}
