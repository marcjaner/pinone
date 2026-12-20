const main = document.querySelector("main");
const statusLine = document.querySelector("output");
const sheet = document.createElement("canvas");
sheet.width = 1200;
sheet.height = 630;
const ctx = sheet.getContext("2d");
const color = name => getComputedStyle(document.documentElement).getPropertyValue("--" + name);
const ink = color("ink"), secondary = color("secondary");

function font(size, weight = 400) {
  ctx.font = weight + " " + size + "px Source";
}
function wrap(text, width) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const next = (lines.at(-1) + " " + word).trim();
    if (ctx.measureText(next).width > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
function model(id) {
  const part = [devkit, ...parts, ...benchBasics, ...benchDevices, ...hardwareGuides].find(p => p.id === id);
  const update = hardwareModel(main, part, hardwareGuides.includes(part) ? guideShape : undefined);
  if (!update) throw Error("WebGL unavailable");
  if (id === "devkit") update("Pinout");
  const source = main.querySelector("canvas");
  const copy = document.createElement("canvas");
  copy.width = source.width;
  copy.height = source.height;
  const paint = copy.getContext("2d");
  paint.drawImage(source, 0, 0);
  main.disposeModel();
  // Fit the visible silhouette, including thin leads.
  const pixels = paint.getImageData(0, 0, copy.width, copy.height).data;
  let left = copy.width, top = copy.height, right = 0, bottom = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (!pixels[i]) continue;
    const x = (i >> 2) % copy.width, y = Math.floor((i >> 2) / copy.width);
    left = Math.min(left,x); right = Math.max(right,x);
    top = Math.min(top,y); bottom = Math.max(bottom,y);
  }
  if (right <= left) throw Error("Empty model " + id);
  const w = right-left+1, h = bottom-top+1;
  return (x,y,width,height) => {
    const scale = Math.min(width/w, height/h);
    ctx.drawImage(copy,left,top,w,h,x-w*scale/2,y-h*scale/2,w*scale,h*scale);
  };
}
function wordmark() {
  ctx.save();
  ctx.fillStyle = secondary;
  ctx.globalAlpha = 0.56;
  ctx.beginPath();
  ctx.arc(80, 562, 8, 0, Math.PI * 2);
  ctx.fill();
  font(27, 550);
  ctx.letterSpacing = "3px";
  ctx.fillText("PIN ONE", 103, 571);
  ctx.restore();
}

function draw(page) {
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  wordmark();
  ctx.fillStyle = ink;
  if (!page.hash) {
    font(72, 520);
    ctx.fillText("Learn", 72, 299);
    ctx.fillText("electronics", 72, 374);
    model("devkit")(714, 315, 344, 532);
    model("resistor")(1026, 126, 202, 115);
    model("led")(1026, 314, 188, 170);
    model("inductor")(1026, 504, 190, 146);
    return;
  }

  if (page.id) {
    // Keep short model suffixes like V4 on the same line as the name.
    const width = 504;
    let size = 62;
    font(size, 520);
    while (size > 54 && ctx.measureText(page.title).width > width)
      font(--size, 520);
    const lines = wrap(page.title, width);
    if (lines.some(line => ctx.measureText(line).width > width) || lines.length > 3)
      throw Error("Title overflow " + page.key);
    const first = 315 + size * 0.33 - (lines.length - 1) * size * 0.55;
    lines.forEach((line, i) => ctx.fillText(line, 72, first + i * size * 1.1));
    model(page.id)(870, 315, 580, 532);
    return;
  }

  font(62, 520);
  const title = wrap(page.title, 1040);
  font(40, 380);
  const body = wrap(page.description, 1000);
  let y = 310 - (title.length * 68 + body.length * 50 + 24) / 2;
  ctx.save();
  ctx.translate(70, y - 100);
  ctx.scale(3.2, 3.2);
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 1.35;
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(chapterSymbols[chapters.indexOf(page.chapter)]));
  ctx.restore();
  font(62, 520);
  for (const line of title) ctx.fillText(line, 72, y += 68);
  ctx.fillStyle = secondary;
  font(40, 380);
  y += 24;
  for (const line of body) ctx.fillText(line, 72, y += 50);
  if (y > 510) throw Error("Overflow " + page.key);
}
async function renderCards() {
  await document.fonts.load("520 78px Source");
  for (const page of cards) {
    statusLine.textContent = page.key;
    draw(page);
    const body = await new Promise(resolve => sheet.toBlob(resolve));
    const result = await fetch("/" + page.key, {method:"POST",body});
    if (!result.ok) throw Error(result.status);
  }
  statusLine.textContent = "Rendered " + cards.length + " cards";
}
renderCards().catch(error => statusLine.textContent += " " + error.stack);
