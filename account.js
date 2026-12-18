(() => {
  const config = $("#account-client");
  if (!config || !window.supabase) return;
  const client = window.supabase.createClient(config.dataset.url, config.dataset.key, {
    auth: { flowType: "pkce" },
  });
  const button = $("#account"), panel = $("#account-panel");
  const message = text => { $("#account-message").textContent = text; };
  const redirectTo = location.origin + location.pathname;
  let user, timer, generation = 0, busy = false, again = false;
  function refresh() {
    $("#complete")?.refresh();
    if ($("#expand-all")) contents();
  }
  function schedule(delay = 350) {
    clearTimeout(timer);
    if (user) timer = setTimeout(sync, delay);
  }
  async function sync() {
    if (!user) return;
    if (busy) { again = true; return; }
    busy = true;
    const run = generation;
    const before = JSON.stringify(progress.snapshot());
    message("Syncing…");
    try {
      if (!await progress.sync(client) || run !== generation) return;
      if (before !== JSON.stringify(progress.snapshot())) refresh();
      message("Progress synced");
      if (progress.offerMerge) {
        $("#merge").hidden = false;
        if (!panel.open && !dialog.open) panel.showModal();
      }
    } catch {
      if (run !== generation) return;
      message("Sync failed. Retrying in one minute.");
      schedule(60000);
    } finally {
      if (run === generation) {
        busy = false;
        if (again) { again = false; schedule(); }
      }
    }
  }
  function sessionChanged(session) {
    const next = session?.user || null;
    if (next?.id === user?.id && user !== undefined) return;
    generation++;
    busy = again = false;
    user = next;
    progress.select(user?.id || null);
    finishSessionRestore();
    $("#email-login").reset();
    button.hidden = false;
    button.textContent = $("#account-title").textContent = user ? "Account" : "Sign in";
    $("#signed-in").hidden = !user;
    $("#signed-out").hidden = !!user;
    $("#identity").textContent = user?.email || "";
    $("#merge").hidden = true;
    message("");
    refresh();
    schedule(0);
  }
  async function authenticate(action, success = "") {
    message("Please wait…");
    try {
      const { error } = await action();
      if (error) throw error;
      message(success);
    } catch {
      message("Account request failed. Please try again.");
    }
  }
  button.onclick = () => panel.showModal();
  $("#account-close").onclick = () => panel.close();
  $("#google").onclick = () => authenticate(() =>
    client.auth.signInWithOAuth({ provider: "google", options: { redirectTo } }));
  $("#email-login").onsubmit = event => {
    event.preventDefault();
    authenticate(() => client.auth.signInWithOtp({
      email: $("#email-login input").value.trim(), options: { emailRedirectTo: redirectTo },
    }), "Open the link from your email in this browser.");
  };
  $("#logout").onclick = () => authenticate(() => client.auth.signOut({ scope: "local" }));
  $("#retry").onclick = sync;
  for (const id of ["combine", "skip"]) {
    $("#" + id).onclick = () => {
      progress.decideMerge(id === "combine");
      $("#merge").hidden = true;
      refresh();
      panel.close();
    };
  }
  window.addEventListener("progress-edit", () => { message("Changes pending"); schedule(); });
  window.addEventListener("online", () => schedule(0));
  window.addEventListener("focus", () => schedule(0));
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => sessionChanged(session), 0);
  });
})();
