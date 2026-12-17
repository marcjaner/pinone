const sources = Object.create(null);
const sourceIds = (item) => [...new Set(Object.values(item.refs || {}).flat())];

function externalIcon(){return `<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>`}
function sourceText(key) {
  const { author, title, section, url } = sources[key];
  return `<a href="${url}" rel="noopener noreferrer" target="_blank">${title}</a> <span>${author}${section ? " · " + section : ""}</span>`;
}
function bibliography(item) {
  const ids = sourceIds(item);
  function cite(field) {
    return (item.refs?.[field] || [])
      .map((key) => {
        const n = ids.indexOf(key) + 1;
        return `<sup><button type="button" class="cite" data-source="${key}" aria-label="Reference ${n}" aria-expanded="false">[${n}]</button></sup>`;
      })
      .join("");
  }
  function list() {
    if (!ids.length) return "";
    const entries = `<ol>${ids.map((key) => `<li id="ref-${key}" tabindex="-1">${sourceText(key)}</li>`).join("")}</ol>`;
    return `<details class="references"><summary>References (${ids.length})</summary>${entries}</details>`;
  }
  function annotate(field, text = item[field]) {
    const notes = cite(field);
    return notes ? text.replace(/\S+$/, word => `<span class="cited-word">${word}${notes}</span>`) : text;
  }
  return { cite, list, annotate };
}

function revealReference(row) {
  const container = row?.closest("details.references");
  if (container) container.open = true;
}
let openNote;
function closeNote(restore = false) {
  if (!openNote) return;
  const { button, preview } = openNote;
  openNote = null;
  button.setAttribute("aria-expanded", "false");
  button.removeAttribute("aria-controls");
  preview.remove();
  if (restore) {
    button.focus({ preventScroll: true });
    if (openNote) closeNote();
  }
}
function previewNote(button, pin) {
  if (openNote?.button === button) {
    if (pin && openNote.pinned) closeNote();
    else if (pin) openNote.pinned = true;
    return;
  }
  if (openNote?.pinned && !pin) return;
  closeNote();
  const key = button.dataset.source;
  const preview = document.createElement("span");
  preview.className = "note";
  preview.id = "note-preview";
  preview.setAttribute("role", "group");
  preview.setAttribute("aria-label", button.getAttribute("aria-label"));
  const {author,title,section,url}=sources[key];
  const heading = section && section.length < 65 ? section : title;
  const detail = heading === title ? section : title;
  preview.innerHTML = `
    <span class="note-body">
      <a href="${url}" rel="noopener noreferrer" target="_blank">${heading}${externalIcon()}</a>
      <span class="publication">${detail || author}</span>
      <span class="credit">${detail ? author : ""}<button class="jump">References ↓</button></span>
    </span>
    <button class="dismiss" aria-label="Close reference"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>`;
  button.after(preview);
  button.setAttribute("aria-expanded", "true");
  button.setAttribute("aria-controls", preview.id);
  openNote = { button, preview, pinned: pin };
  preview.querySelector(".dismiss").onclick = () => closeNote(true);
  preview.querySelector(".jump").onclick = () => {
    closeNote();
    const row = document.getElementById("ref-" + key);
    revealReference(row);
    row.scrollIntoView({ block: "center" });
    row.focus({ preventScroll: true });
  };
  const anchor = button.getBoundingClientRect();
  const { width, height } = preview.getBoundingClientRect();
  const center=anchor.left+anchor.width/2;
  const left=Math.max(12, Math.min(document.documentElement.clientWidth-width-12,center-width/2));
  const above=anchor.top-height>68;
  preview.dataset.side=above?"above":"below";
  preview.style.setProperty("--pointer",Math.min(width-15,Math.max(15,center-left))+"px");
  preview.style.left=left+"px";
  preview.style.top=(above?anchor.top-height-11:anchor.bottom+11)+"px";
}
document.addEventListener("pointerover", (e) => {
  if (e.pointerType === "mouse" && e.target.matches(".cite"))
    previewNote(e.target, false);
});
document.addEventListener("focusin", (e) => {
  if (
    e.target.matches(".cite") &&
    e.target.matches(":focus-visible") &&
    !openNote
  )
    previewNote(e.target, false);
  if (openNote && !e.target.closest(".note,.cite")) closeNote();
});
document.addEventListener("pointerout", (e) => {
  if (!e.target.closest(".note,.cite") || !openNote) return;
  const current = openNote;
  setTimeout(() => {
    if (
      openNote === current &&
      !current.pinned &&
      !current.preview.matches(":hover,:focus-within") &&
      !current.button.matches(":hover,:focus-visible")
    )
      closeNote();
  }, 200);
});
document.addEventListener("click", (e) => {
  if (e.target.matches(".cite")) previewNote(e.target, true);
  else if (!e.target.closest(".note")) closeNote();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && openNote) {
    e.preventDefault();
    closeNote(true);
  }
});
window.addEventListener("scroll", () => closeNote(), { passive: true });
window.addEventListener("resize", () => closeNote());
