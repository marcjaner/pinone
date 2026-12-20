let reportAccessToken;
const readingCard = document.createElement("aside");
readingCard.className = "reading-card";
readingCard.hidden = true;
readingCard.setAttribute("aria-live","polite");
document.body.append(readingCard);
let trigger, pinned, hideTimer;

function closeReading() {
  clearTimeout(selectionTimer);
  clearTimeout(hideTimer);
  readingCard.hidden = true;
  readingCard.classList.remove("explaining","selection-tools","at-top");
  readingCard.replaceChildren();
  trigger = pinned = null;
  activePassage = null;
}
function placeReading(rect) {
  const card = readingCard;
  card.hidden = false;
  card.classList.toggle("at-top",rect.top > innerHeight - rect.bottom);
  const x = (rect.left + rect.right - card.offsetWidth)/2;
  card.style.setProperty("--card-left",Math.max(10,Math.min(x,innerWidth-card.offsetWidth-10))+"px");
  const above = rect.top-card.offsetHeight-9;
  card.style.setProperty("--card-top",Math.max(8,above>54 ? above : Math.min(rect.bottom+9,innerHeight-card.offsetHeight-8))+"px");
}
function previewTerm(a, pin=false) {
  if (activePassage?.explaining || getSelection().toString() || (pinned && !pin) || main.classList.contains("inking")) return;
  closeReading();
  trigger = a;
  pinned = pin;
  const c = conceptNames.get(a.textContent.toLowerCase());
  readingCard.innerHTML = `<strong>${c.title}</strong><p>${c.quick}</p><a href="${a.hash}">Explore ${c.title} →</a>`;
  placeReading(a.getBoundingClientRect());
}
document.addEventListener("pointerover",e=>{
  if (e.pointerType === "mouse" && !e.buttons && e.target.matches(".term")) previewTerm(e.target);
});
document.addEventListener("pointerout",e=>{
  if (!e.target.closest(".term,.reading-card")) return;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(()=>{
    if (trigger && !pinned && !readingCard.matches(":hover,:focus-within") && !trigger.matches(":hover,:focus-visible")) closeReading();
  },230);
});
document.addEventListener("focusin",e=>{
  if (e.target.matches(".term") && e.target.matches(":focus-visible")) previewTerm(e.target);
  else if (!readingCard.contains(e.target) && trigger) closeReading();
});
document.addEventListener("click",e=>{
  if (activePassage?.explaining) return;
  if (e.target.matches(".term") && !e.metaKey && !e.ctrlKey && e.detail && !(pinned && trigger === e.target)) {
    e.preventDefault();
    previewTerm(e.target,true);
  } else if (!readingCard.contains(e.target) && !getSelection().toString()) closeReading();
});
document.addEventListener("keydown",e=>{
  if (e.key==="Escape") closeReading();
  if (e.key==="Tab" && !e.shiftKey && activePassage && !readingCard.contains(e.target)) {
    const first = readingCard.querySelector("button");
    if (first) { e.preventDefault(); first.focus(); }
  }
});
window.addEventListener("resize",()=>{
  if (activePassage?.explaining) placeReading(activePassage.rect);
  else closeReading();
});
window.addEventListener("scroll",()=>{
  if (!activePassage?.explaining) closeReading();
});
window.addEventListener("hashchange",closeReading);

// Keep the browser's selection, including its ordinary keyboard and copy actions.
let selectionTimer, activePassage;
function readSelection() {
  const selection = getSelection();
  if (!selection.rangeCount || selection.isCollapsed || main.classList.contains("inking")) return;
  const range = selection.getRangeAt(0);
  const root = range.startContainer.parentElement?.closest(".lesson-body,.reader,.concept");
  if (!root || !root.contains(range.endContainer) || range.startContainer.parentElement.closest(".ink-layer,textarea,input")) return;
  const passage = selection.toString().trim();
  if (!passage) return;
  const block = range.startContainer.parentElement.closest("p,figcaption,pre,li") || root;
  const local = block.innerText;
  const start = Math.max(0,local.indexOf(passage)-200);
  const definitions = [...new Set([...passage.matchAll(conceptPattern)].map(m=>conceptNames.get(m[0].toLowerCase())))];
  const context = [document.title,root.querySelector("h2")?.innerText,
    local.slice(start,start+1500),block.previousElementSibling?.innerText?.slice(-200),
    block.nextElementSibling?.innerText?.slice(0,200),
    ...definitions.slice(0,2).map(c=>c.title+" — "+c.quick+" "+c.example)].filter(Boolean).join("\n").slice(0,2200);
  return {passage,context,page:location.hash.split("/at-")[0],anchor:passageId(block),rect:range.getBoundingClientRect()};
}
const passageButtons = {
  explain: ["Explain", "M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2v6m-3-3h6"],
  copy: ["Copy", "M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"],
  quote: ["Quote", "M3 6h7v7q0 5-6 6l-1-2q4-1 4-4H3ZM14 6h7v7q0 5-6 6l-1-2q4-1 4-4h-4Z"],
  report: ["Unclear", "M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0"],
  simpler: ["Simpler", "M4 6h16M4 12h12M4 18h8"],
  example: ["Give an example", "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4"],
};
function passageActions(...actions) {
  const buttons = actions.map(action => {
    const [label, path] = passageButtons[action];
    return `<button type="button" data-read="${action}"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>${label}</button>`;
  });
  return `<div class="passage-actions">${buttons.join("")}</div>`;
}
// Keep native selection handles. Only intercept touch menus for readable text.
document.addEventListener("contextmenu",e=>{
  if (e.pointerType ? e.pointerType !== "touch" : !matchMedia("(pointer: coarse)").matches) return;
  if (e.target.closest("input,textarea,button,[contenteditable],img,.ink-layer,.inking") || activePassage?.explaining) return;
  if (!e.target.closest(".lesson-body,.reader,.concept")) return;
  // Some browsers fire contextmenu before the first selectionchange.
  if (!e.target.closest("a") || readSelection()) e.preventDefault();
});
function showActions() {
  if (activePassage?.explaining) return;
  const item = readSelection();
  if (!item) {
    if (activePassage && !readingCard.contains(document.activeElement)) closeReading();
    return;
  }
  closeReading();
  activePassage = item;
  readingCard.classList.add("selection-tools");
  pinned = true;
  readingCard.innerHTML = passageActions("explain", "copy", "quote", "report");
  placeReading(item.rect);
}
document.addEventListener("selectionchange",()=>{
  clearTimeout(selectionTimer);
  if (!readingCard.contains(document.activeElement) && !readingCard.contains(getSelection().anchorNode)) selectionTimer = setTimeout(showActions,240);
});
document.addEventListener("pointerdown",e=>{
  if (!readingCard.contains(e.target) && activePassage && !activePassage.explaining) closeReading();
});
readingCard.addEventListener("mousedown",e=>{
  if (e.target.closest("button")) e.preventDefault();
});
readingCard.addEventListener("click", async e=>{
  const action = e.target.closest("button[data-read]")?.dataset.read;
  const item = activePassage;
  if (!action || !item) return;
  if (action==="close") return closeReading();
  clearTimeout(selectionTimer);
  readingCard.classList.remove("selection-tools");
  if (action==="explain") {
    item.explaining = true;
    readingCard.classList.add("explaining");
    getSelection().removeAllRanges();
  }
  const {passage,context,page,rect} = item;
  const display = (label,message,more=false)=>{
    if (item !== activePassage) return;
    const dismiss = item.explaining ? '<button type="button" class="close-reading" data-read="close" aria-label="Close explanation">×</button>' : "";
    readingCard.innerHTML = dismiss + '<strong></strong><p></p>' +
      (more ? passageActions("simpler", "example") : "");
    readingCard.querySelector("strong").textContent = label;
    readingCard.querySelector("p").textContent = message;
    placeReading(rect);
  };
  if (action==="copy" || action==="quote") {
    const link = location.origin+location.pathname+page+(item.anchor ? "/at-"+item.anchor : "");
    try {
      await navigator.clipboard.writeText(action==="copy" ? passage : "“"+passage+"”\n— "+document.title+"\n"+link);
      display(action==="copy" ? "Copied" : "Quote copied",action==="copy" ? passage.slice(0,100) : document.title+" · "+page);
    } catch { display("Clipboard unavailable","Use your browser’s Copy command."); }
    return;
  }
  const reporting = action==="report";
  if (passage.length>1200) return display("Select a shorter passage","Choose up to 1,200 characters.");
  display(reporting ? "Sending report…" : "Explaining…",passage.slice(0,100));
  try {
    const backend = document.getElementById("account-client")?.dataset;
    if (!backend?.url || !backend.key) throw Error("Backend unavailable");
    const res = await fetch(new URL("/api/reading",backend.url), {
      method:"POST", headers:{"Content-Type":"application/json",apikey:backend.key,
        ...(reporting && reportAccessToken ? {Authorization:"Bearer "+reportAccessToken} : {})},
      signal:AbortSignal.timeout(22000),body:JSON.stringify({action,page,passage,context:reporting ? undefined : context})});
    if (res.status===429) return display("Too many requests","Try again in a minute.");
    if (!res.ok) throw Error();
    const data = await res.json();
    if (reporting && data.saved) return display("Reported as unclear","Thank you for flagging this passage.");
    if (!data.answer) throw Error();
    display("AI explanation",data.answer,true);
  } catch {
    const term = [...passage.matchAll(conceptPattern)][0];
    const c = term && conceptNames.get(term[0].toLowerCase());
    if (!reporting && c) display(c.title+" · AI unavailable",c.quick);
    else display(reporting ? "Report not sent" : "AI unavailable","Please try again later.");
  }
});

// A quote links to a block without embedding the reader's selection in the URL.
function passageId(block) {
  let hash = 0;
  for (const char of block.textContent) hash = (Math.imul(31,hash)+char.charCodeAt(0)) >>> 0;
  return hash.toString(36);
}
document.addEventListener("click",event=>{
  if (!event.target.closest('a[href^="#concepts/"]')) return;
  history.replaceState({...history.state,readingY:scrollY},"");
},true);
function restoreReading() {
  const id = location.hash.split("/at-")[1];
  if (id) {
    const target = [...main.querySelectorAll("p,figcaption,pre,li")].find(el=>passageId(el)===id);
    if (target) {
      const details = target.closest("details");
      if (details) details.open = true;
      target.classList.add("quoted-block");
      target.scrollIntoView({block:"center"});
      return;
    }
  }
  if (history.state?.readingY) window.scrollTo(0,history.state.readingY);
}
