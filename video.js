const mountVideo = (() => {
  const lengths = new Map(Object.entries({
    charge: 70, current: 87, voltage: 87, capacitors: 123,
    breadboard: 167, uno: 120, servo: 102,
  }));
  const modal = document.querySelector("#movie");
  const find = selector => modal.querySelector(selector);
  const player = find("video");
  const screen = find("#screen");
  const article = find("article");
  const toggle = find("#try-film");
  const seek = find("#seek-film");
  const play = find("#play-film");
  const mute = find("#mute-film");
  const expand = find("#expand-film");
  const mobile = matchMedia("(max-width:760px)");
  const time = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  const watch = document.createElement("button");
  watch.id = "watch";
  watch.setAttribute("aria-haspopup", "dialog");
  watch.innerHTML = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12"/><path fill="white" d="M9 6.8 17.5 12 9 17.2Z"/></svg><span></span>';
  const icons = {
    Play: "M6.5 4 19.5 12 6.5 20Z",
    Pause: "M6 4.5h3.5v15H6z M14.5 4.5H18v15h-3.5z",
    Mute: "M3 9h4l5-4v14l-5-4H3Z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9.2 9.2 0 0 1 0 13",
    Unmute: "M3 9h4l5-4v14l-5-4H3Z M16 9.5l5 5m0-5-5 5",
    "Full screen": "M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6",
    "Exit full screen": "M10 4v6H4 M20 10h-6V4 M14 20v-6h6 M4 14h6v6",
    Close: "M5 5l14 14M19 5 5 19",
  };
  function icon(button, action) {
    button.setAttribute("aria-label", action);
    button.title = action;
    button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[action] + '"/></svg>';
  }
  icon(find("#close-film"), "Close");
  icon(play, "Play");
  icon(mute, "Mute");
  icon(expand, "Full screen");
  let id, active;
  function place() {
    if (!id) return;
    const tabs = document.querySelector("main .modebar");
    const host = (!mobile.matches && tabs) || document.querySelector("main .meta");
    host?.append(watch);
  }
  mobile.addEventListener("change", place);
  function showExercise(show) {
    if (show) player.pause();
    article.hidden = !show;
    screen.hidden = show;
    toggle.textContent = show ? "Video" : "Try it";
    modal.scrollTop = 0;
  }
  watch.onclick = () => {
    if (active !== id) {
      active = id;
      player.src = (document.querySelector("base") ? "videos/" : "pilots/") + id + ".mp4";
      player.setAttribute("aria-label", find("#movie-title").textContent);
      videoExperiment(article, id);
    }
    showExercise(false);
    modal.showModal();
    player.play().catch(() => { icon(play, "Play"); });
  };
  toggle.onclick = () => showExercise(article.hidden);
  find("#close-film").onclick = () => modal.close();
  modal.onclose = () => player.pause();
  modal.onclick = e => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close();
  };
  play.onclick = player.onclick = () => player.paused ? player.play() : player.pause();
  player.onplay = () => icon(play, "Pause");
  player.onpause = () => icon(play, "Play");
  player.onloadedmetadata = () => seek.max = player.duration;
  player.ontimeupdate = () => {
    seek.value = player.currentTime;
    find("time").textContent = time(player.currentTime);
  };
  seek.oninput = () => player.currentTime = seek.valueAsNumber;
  mute.onclick = () => player.muted = !player.muted;
  player.onvolumechange = () => icon(mute, player.muted ? "Unmute" : "Mute");
  expand.hidden = !screen.requestFullscreen && !player.webkitEnterFullscreen;
  expand.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (screen.requestFullscreen) screen.requestFullscreen();
    else player.webkitEnterFullscreen();
  };
  screen.onfullscreenchange = () => icon(expand, document.fullscreenElement ? "Exit full screen" : "Full screen");
  return (main, name) => {
    if (modal.open) modal.close();
    watch.remove();
    id = lengths.has(name) && main.querySelector("h1") ? name : null;
    if (!id) return;
    find("#movie-title").textContent = main.querySelector("h1").textContent;
    find("#film-duration").textContent = time(lengths.get(id));
    watch.querySelector("span").textContent = "Watch · " + time(lengths.get(id));
    place();
  };
})();
