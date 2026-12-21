const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  dialog = $("dialog"),
  search = $("dialog textarea");
const group = (l) => Math.floor(lessons.indexOf(l) / 5);
const number = (l) => group(l) + 1 + "." + ((lessons.indexOf(l) % 5) + 1);
const entry = (l) =>
  `<a class="entry" href="#${l.id}"><span class="num">${number(l)}</span>${l.title}<span>${progress.has(l.id) ? "Completed" : ""}</span></a>`;
// Keep feedback tied to control changes, independent of animation frames.
const maxSliderStops = 12;
let lastPulse = -Infinity;
function pulse(duration = 14) {
  if (
    typeof navigator.vibrate !== "function" ||
    !matchMedia("(pointer: coarse)").matches ||
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.hidden
  ) return;
  const now = performance.now();
  if (now - lastPulse < 60) return;
  lastPulse = now;
  navigator.vibrate(duration);
}

function rangeFeedback(input) {
  const min = Number(input.min), max = Number(input.max);
  const stops = (max - min) / Number(input.step || 1);
  if (stops === 1) pulse();
  else if (stops <= maxSliderStops || input.valueAsNumber === min || input.valueAsNumber === max)
    pulse(8);
}

function featuredHardware() {
  const featured = [["devkit","ESP32-DevKitC V4"],["resistor","Resistor"],["led","LED"],["capacitor","Capacitor"]];
  return `<section class="featured">
    <div class="row"><h2>Hardware</h2><a href="#hardware">View all →</a></div>
    <div class="part-cards">${featured.map(([id,title]) =>
      `<a href="${id === "devkit" ? "#devkit" : "#parts/"+id}">
        <img width="340" height="270" src="files/models/${id}.webp" alt="">
        <span>${title}</span>
      </a>`).join("")}</div>
  </section>`;
}
function chapterContents(name, i, current) {
  const items = lessons.filter(l => group(l) === i);
  const count = items.filter(l => progress.has(l.id)).length;
  return `<details ${i === current ? "open" : ""}>
    <summary>
      <svg width="32" height="28" viewBox="0 0 32 28" aria-hidden="true"><path d="${chapterSymbols[i]}"/></svg>
      <span>${name}</span>
      <small aria-label="${count} of ${items.length} lessons complete">${count} / ${items.length}</small>
    </summary>
    <div class="chapter-rows">${items.map(entry).join("")}</div>
  </details>`;
}
function contents() {
  const last = lessons.find((l) => l.id === progress.last);
  const completed = lessons.filter(l => progress.has(l.id)).length;
  const resume = last && !progress.has(last.id) ? last : lessons.find(l => !progress.has(l.id));
  const action = last || completed ? "Continue with" : "Start with";
  main.innerHTML = `<div class="hero"><div><h1>Electronics<br>&amp; hardware</h1>
   ${resume ? `<a href="#${resume.id}">${action} ${resume.title} →</a>` : `<a href="#${lessons[0].id}">Review ${lessons[0].title} →</a>`}
   </div>${chip()}</div>
 <div class="contents-grid">
   <section class="curriculum">
     <div class="row"><h2>Lessons</h2><button id="expand-all">Expand all</button></div>
     ${chapters.map((name,i) => chapterContents(name,i,group(resume || lessons[0]))).join("")}
   </section>
   ${featuredHardware()}
 </div>
 <footer><button id="backup">Export progress</button><button id="restore">Import progress</button><input hidden type="file" accept=".json" id="file"></footer><p role="status"></p>`;
  const sections = [...main.querySelectorAll(".curriculum details")];
  const expand = $("#expand-all");
  function syncExpansion() {
    expand.textContent = sections.every(d => d.open) ? "Collapse all" : "Expand all";
  }
  for (const section of sections) {
    animateDisclosure(section);
    section.ontoggle = syncExpansion;
  }
  expand.onclick = () => {
    const open = !sections.every(d => d.open);
    for (const section of sections) {
      section.getAnimations().forEach(motion => motion.cancel());
      section.classList.remove("closing");
      section.open = open;
    }
    syncExpansion();
  };
  $("#backup").onclick = progress.export;
  $("#restore").onclick = () => $("#file").click();
  $("#file").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await progress.import(file);
      contents();
      $("[role=status]").textContent = "Progress imported.";
    } catch {
      $("[role=status]").textContent = "Choose a valid Pin One progress file.";
      e.target.value = "";
    }
  };
}
function animateDisclosure(details) {
  const summary = details.querySelector("summary");
  let motion;
  summary.addEventListener("click", (event) => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !details.animate
    )
      return;
    event.preventDefault();
    // Keep native details open through the last frame of a collapse.
    const expand = !details.open || details.classList.contains("closing");
    const start = details.getBoundingClientRect().height;
    motion?.cancel();
    details.open = true;
    details.classList.toggle("closing", !expand);
    const end = expand
      ? details.getBoundingClientRect().height
      : summary.getBoundingClientRect().height;
    motion = details.animate(
      [{ height: start + "px" }, { height: end + "px" }],
      { duration: 210, easing: "cubic-bezier(.25,.8,.25,1)" },
    );
    motion.onfinish = () => {
      details.open = expand;
      details.classList.remove("closing");
      motion = null;
    };
  });
}
function lesson(l) {
  if (!restoringSession) progress.visit(l.id);
  const { cite, list, annotate: content } = bibliography(l);

  const i = lessons.indexOf(l),
    next = lessons[i + 1],
    prev = lessons[i - 1];
  const fields = controls[l.figure] || [];
  main.innerHTML = `<div class="meta"><a href="#learn">${chapters[group(l)]}</a> &nbsp; / &nbsp; ${number(l)}<button id="annotate" aria-pressed="false" aria-label="Annotate" title="Annotate">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 13 14 2q1-1 2 0l2 2q1 1 0 2L7 17l-5 1zM12 4l4 4M3 13l4 4"/>
        </svg>
      Annotate</button></div>
 <h1>${l.title}</h1><div class="lesson-body"><div class="lesson-start"><p>${content("definition")}</p>
 <h2>${l.heading}</h2><p>${content("concept")}</p>
 <figure class="${l.figure}"><div class="lesson-diagram"><div id="drawing"></div></div>
 <div class="controls">${fields.map(([name, min, max, step, value, unit], j) => `<label for="control${j}">${controlLabel(l.figure,j,name)}<input id="control${j}" type="range" aria-label="${controlLabel(l.figure,j,name)}" min="${min}" max="${max}" step="${step}" value="${value}"><output for="control${j}"></output></label>`).join("")}</div>
 <div class="working" aria-live="polite" aria-atomic="true"></div>
 <figcaption>${content("caption")}</figcaption></figure></div>
 ${relatedHardware(l.id)}<div class="lesson-end">
 <h3>${l.theory}</h3>${l.figure === "junction" ? voltageLoop() : ""}<div class="rule">${l.rule}</div>${cite("rule")}
 ${l.derivation ? `<details class="derivation"><summary>Derivation</summary><p>${content("derivation")}</p></details>` : ""}<p>${content("explanation")}</p><p>${content("practical")}</p>
 <div class="knowledge"><h3>Check your understanding</h3><p>${content("question")}</p><details><summary class="answer-toggle">Show answer</summary><p>${content("answer")}</p></details>
 <label class="completion"><input type="checkbox" id="complete"><span>Mark complete</span></label>
 </div></div></div>
 ${list()}
 <footer><a rel="prev" aria-keyshortcuts="ArrowLeft" href="#${prev?.id || "learn"}">← ${prev?.title || "Contents"}</a><a rel="next" aria-keyshortcuts="ArrowRight" href="#${next?.id || "learn"}">${next?.title || "Contents"} →</a></footer>`;
  bindHardwarePreview($(".hardware-links"));
  fields.forEach(([, min, max, step], i) => {
    const stops = (max - min) / step;
    if (stops > maxSliderStops) return;
    const ticks = Array.from(
      { length: stops + 1 },
      (_, j) =>
        `radial-gradient(circle, #888 2px, transparent 2.5px) ${(100 * j) / stops}% center / 14px 14px no-repeat`,
    );
    $("#control" + i).style.setProperty("--ticks", ticks.join(","));
  });
  function update() {
    const values = fields.map((field, j) => {
      const input = $("#control" + j),
        value = Number(input.value);
      const display = field[6]
        ? field[6][value]
        : l.figure === "switch"
          ? value
            ? "Closed"
            : "Open"
          : value + " " + field[5];
      input.nextElementSibling.value = display;
      input.setAttribute("aria-valuetext", display);
      return value;
    });
    const drawing = $("#drawing");
    const previous = [...drawing.querySelectorAll(".electron")];
    drawing.innerHTML = draw(l.figure, values, true);
    $(".working").textContent = working(l.figure, values);
    if (
      previous.length &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      drawing.querySelectorAll(".electron").forEach((electron, i) => {
        const from = previous[i].style.transform;
        const to = electron.style.transform;
        if (from !== to)
          electron.animate([{ transform: from }, { transform: to }], {
            duration: 300,
            easing: "ease-in-out",
          });
      });
    }
  }
  $(".controls").oninput = (event) => {
    update();
    rangeFeedback(event.target);
  };
  update();
  main.querySelectorAll(".lesson-body details").forEach(animateDisclosure);
  const answer = $(".answer-toggle");
  answer.parentElement.ontoggle = () => {
    answer.textContent = answer.parentElement.open
      ? "Hide answer"
      : "Show answer";
  };
  const done = $("#complete");
  function sync() {
    done.checked = progress.has(l.id);
    done.nextElementSibling.textContent = done.checked
      ? "Completed"
      : "Mark complete";
  }
  done.refresh = sync;
  done.onchange = () => {
    progress.toggle(l.id);
    sync();
  };
  sync();
  if (location.hash.endsWith("/experiment"))
    $("figure").scrollIntoView({ block: "center" });
}
function route() {
  main.disposeInk?.();
  main.disposeModel?.();
  main.disposeModel = null;
  main.classList.remove("explorer","library");
  main.onclick = main.onkeydown = null;
  closeNote();
  dialog.close();
  const id = location.hash.slice(1).split("/")[0];
  const l = lessons.find((item) => item.id === id);
  const lab = id === "experiments";
  const directory = ["parts", "hardware", "devkit"].includes(id);
  main.classList.toggle("library",directory);
  const sub = location.hash.split("/")[1];
  document.title =
    (l?.title ||
      (lab
        ? "Experiments"
        : directory
          ? "Components"
          : "Electronics & hardware")) + " · Pin One";
  document.querySelectorAll("nav a:not(.logo)").forEach((a) => {
    if (a.hash === (id === "concepts" ? "#concepts" : directory ? "#hardware" : "#learn"))
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
  if (location.hash) main.focus({ preventScroll: true });
  if (l) {
    lesson(l);
    linkTerms($(".lesson-body"));
    main.disposeInk = mountInk(main, l.id);
    if (sub?.startsWith("ref-")) {
      const target = document.getElementById(sub);
      revealReference(target);
      target?.scrollIntoView({ block: "center" });
      target?.focus({ preventScroll: true });
    }
  } else if (id === "devkit") boardPage(devkit, sub);
  else if (id === "concepts") conceptPage(sub);
  else if (directory) partPage(sub);
  else if (lab)
    main.innerHTML =
      "<h1>Experiments</h1>" +
      chapters
        .map(
          (name, i) =>
            '<section><h2 style="margin-top:0">' +
            name +
            "</h2>" +
            lessons
              .filter((l) => group(l) === i && controls[l.figure])
              .map((l) => entry(l).replace(l.id + '"', l.id + '/experiment"'))
              .join("") +
            "</section>",
        )
        .join("");
  else contents();
  if (typeof mountVideo === "function") mountVideo(main, l?.id || (directory && sub));
  restoreReading();
  const refs = main.querySelector("details.references");
  if(refs) animateDisclosure(refs);
}
// Hardware tabs update the existing model in place. Back and Forward
// restore the selected page through the same hash router as deep links.
function recordPage(hash, replace = false) {
  if (location.hash === hash) return;
  const url = (location.pathname || "") + (location.search || "") + hash;
  if (replace) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
}

function navigateWithArrows(event) {
  const right = event.key === "ArrowRight";
  if (!right && event.key !== "ArrowLeft") return;
  if (
    event.defaultPrevented || event.isComposing || event.repeat ||
    event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
    dialog.open || main.classList.contains("inking") ||
    event.target.isContentEditable ||
    event.target.closest("dialog, input, textarea, select, canvas, [role=slider], .note, .cite, .filterbar, [data-target]") ||
    window.getSelection()?.isCollapsed === false
  ) return;

  const step = right ? 1 : -1;
  const previews = event.target.closest(".preview-controls");
  const tab = main.querySelector('.modebar button[aria-pressed="true"]');
  let target;
  if (previews) target = previews.querySelector(`[data-step="${step}"]`);
  else if (tab) target = right ? tab.nextElementSibling : tab.previousElementSibling;
  else target = main.querySelector(`footer a[rel="${right ? "next" : "prev"}"]`);
  if (!target || target.id === "watch") return;
  event.preventDefault();
  if (tab || previews) target.focus({ preventScroll: true });
  target.click();
}
document.addEventListener("keydown", navigateWithArrows);
// Do not record a signed-in deep link in the guest history during auth startup.
let restoringSession = !!($("#account-client") && window.supabase);
function finishSessionRestore() {
  if (!restoringSession) return;
  restoringSession = false;
  const id = location.hash.slice(1).split("/")[0];
  if (lessons.some(l => l.id === id)) progress.visit(id);
}
window.onhashchange = route;
route();

function setupNavigation() {
  const header = $("header");
  const toggle = $("#menu-toggle");
  const mobile = matchMedia("(max-width: 620px)");
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const close = () => toggle.setAttribute("aria-expanded", "false");

  toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", !isOpen()));
  document.addEventListener("click", (event) => {
    if (isOpen() && !toggle.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      close();
      toggle.focus();
    }
  });
  document.addEventListener("focusin", (event) => {
    if (header.contains(event.target)) header.classList.remove("nav-hidden");
    if (isOpen() && !event.target.closest("#menu-toggle, #sections")) close();
  });
  window.addEventListener("hashchange", close);

  let lastY, upward;
  function onScroll() {
    const y = Math.max(0, scrollY);
    if (y > lastY) {
      upward = 0;
      close();
      header.classList.add("nav-hidden");
    } else {
      upward += lastY - y;
      if (y === 0 || upward >= 36) header.classList.remove("nav-hidden");
    }
    lastY = y;
  }
  function reset() {
    close();
    header.classList.remove("nav-hidden");
    lastY = Math.max(0, scrollY);
    upward = 0;
    if (mobile.matches) window.addEventListener("scroll", onScroll, { passive: true });
    else window.removeEventListener("scroll", onScroll);
  }
  mobile.addEventListener("change", reset);
  reset();
}
setupNavigation();
