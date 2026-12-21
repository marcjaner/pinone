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
    player.play().catch(() => { play.textContent = "Play"; });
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
  player.onplay = () => play.textContent = "Pause";
  player.onpause = () => play.textContent = "Play";
  player.onloadedmetadata = () => seek.max = player.duration;
  player.ontimeupdate = () => {
    seek.value = player.currentTime;
    find("time").textContent = time(player.currentTime);
  };
  seek.oninput = () => player.currentTime = seek.valueAsNumber;
  mute.onclick = () => player.muted = !player.muted;
  player.onvolumechange = () => mute.textContent = player.muted ? "Unmute" : "Mute";
  expand.hidden = !screen.requestFullscreen && !player.webkitEnterFullscreen;
  expand.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (screen.requestFullscreen) screen.requestFullscreen();
    else player.webkitEnterFullscreen();
  };
  screen.onfullscreenchange = () => expand.textContent = document.fullscreenElement ? "Exit" : "Full screen";
  return (main, name) => {
    if (modal.open) modal.close();
    watch.remove();
    id = lengths.has(name) && main.querySelector("h1") ? name : null;
    if (!id) return;
    find("#movie-title").textContent = main.querySelector("h1").textContent;
    watch.querySelector("span").textContent = "Watch · " + time(lengths.get(id));
    place();
  };
})();
